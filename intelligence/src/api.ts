// API handlers for the intelligence platform

import type { Env } from './index';
import { constantTimeEqual, escapeCsvField } from './utils';
import { getGoogleAccessToken, googleFetch } from './google-auth';
import { isSessionValid } from './sessions';
import { isJobBlockedError } from './errors';

export async function handleApi(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;

  // Auth check: admin token for API operations, session for dashboard-originated requests.
  const authHeader = request.headers.get('Authorization');
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const isAdmin = !!env.ADMIN_TOKEN && constantTimeEqual(token, env.ADMIN_TOKEN);
  const hasSession = await isSessionValid(request, env);

  if (!isAdmin && !hasSession) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  try {
    if (path === '/api/overview') return await handleOverview(env);
    if (path === '/api/gsc/indexing') return await handleGscIndexing(env);
    if (path === '/api/gsc/search') return await handleGscSearch(env, url);
    if (path === '/api/gsc/sitemaps') return await handleGscSitemaps(env);
    if (path === '/api/ga4/properties') return await handleGa4Properties(env);
    if (path === '/api/ga4/report') return await handleGa4Report(env, url);
    if (path === '/api/ga4/landing-pages') return await handleGa4LandingPages(env, url);
    if (path === '/api/psi') return await handlePsi(env, url);
    if (path === '/api/crux') return await handleCrux(env, url);
    if (path === '/api/bing') return await handleBing(env);
    if (path === '/api/opportunities') return await handleOpportunities(env);
    if (path === '/api/executions') return await handleExecutions(env);
    if (path === '/api/alerts') return await handleAlerts(env);
    if (path === '/api/export') return await handleExport(env, url);
    if (path === '/api/trigger') {
      // Admin token can trigger from any client. Dashboard sessions can trigger only
      // from the same origin (POST fetch sends Origin/Referer).
      const allowedBySession = hasSession && isSameOriginRequest(request, url);
      if (!isAdmin && !allowedBySession) {
        return jsonResponse({ error: 'Forbidden' }, 403);
      }
      return await handleTrigger(request, env, ctx);
    }
    return jsonResponse({ error: 'Not found' }, 404);
  } catch (e: any) {
    // Keep diagnostics server-side; never return provider bodies or internal details.
    console.error(`API error on ${path}:`, e.message);
    if (isJobBlockedError(e)) {
      return jsonResponse({ error: 'Integration not configured' }, 503);
    }
    return jsonResponse({ error: 'Internal server error' }, 500);
  }
}

function isSameOriginRequest(request: Request, url: URL): boolean {
  const origin = request.headers.get('Origin');
  if (origin) return origin === url.origin;
  const referer = request.headers.get('Referer');
  if (referer) {
    try {
      return new URL(referer).origin === url.origin;
    } catch {
      return false;
    }
  }
  return false;
}

function jsonResponse(data: any, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...securityHeaders() },
  });
}

function securityHeaders(): Record<string, string> {
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  };
}

async function handleOverview(env: Env): Promise<Response> {
  const db = env.DB;
  const [urls, indexed, gscClicks, ga4Users, psi, crux, exec] = await Promise.all([
    db.prepare('SELECT COUNT(*) as c FROM urls').first(),
    db.prepare('SELECT COUNT(*) as c FROM urls WHERE is_indexable=1').first(),
    db.prepare("SELECT COALESCE(SUM(clicks),0) as c FROM gsc_daily WHERE date >= date('now','-7 days')").first(),
    db.prepare("SELECT COALESCE(SUM(value),0) as c FROM ga4_daily WHERE metric_name='activeUsers' AND date >= date('now','-7 days')").first(),
    db.prepare('SELECT COUNT(*) as c FROM psi_results').first(),
    db.prepare('SELECT COUNT(*) as c FROM crux_results WHERE data_available=1').first(),
    db.prepare('SELECT * FROM execution_log ORDER BY started_at DESC LIMIT 1').first(),
  ]);
  const alerts = await db.prepare('SELECT COUNT(*) as c FROM alerts WHERE resolved=0').first();
  return jsonResponse({
    totalUrls: (urls as any)?.c || 0,
    indexableUrls: (indexed as any)?.c || 0,
    gscClicks7d: (gscClicks as any)?.c || 0,
    ga4Users7d: (ga4Users as any)?.c || 0,
    psiTests: (psi as any)?.c || 0,
    cruxAvailable: (crux as any)?.c || 0,
    unresolvedAlerts: (alerts as any)?.c || 0,
    lastExecution: exec || null,
  });
}

async function handleGscIndexing(env: Env): Promise<Response> {
  const rows = await env.DB.prepare(
    'SELECT url, coverage_state, indexing_state, verdict, last_crawl_time, inspected_at FROM indexing_status ORDER BY inspected_at DESC LIMIT 200'
  ).all();
  return jsonResponse({ results: rows.results || [] });
}

async function handleGscSearch(env: Env, url: URL): Promise<Response> {
  const daysParam = url.searchParams.get('days') || '28';
  const days = parseInt(daysParam, 10);
  if (isNaN(days) || days < 1 || days > 365) {
    return jsonResponse({ error: 'Invalid days parameter (1-365)' }, 400);
  }
  const rows = await env.DB.prepare(
    `SELECT date, query, page, clicks, impressions, ctr, position FROM gsc_daily WHERE date >= date('now', ?) ORDER BY impressions DESC LIMIT 500`
  ).bind(`-${days} days`).all();
  return jsonResponse({ results: rows.results || [] });
}

async function handleGscSitemaps(env: Env): Promise<Response> {
  const rows = await env.DB.prepare('SELECT * FROM gsc_sitemaps ORDER BY recorded_at DESC LIMIT 50').all();
  return jsonResponse({ results: rows.results || [] });
}

async function handleGa4Properties(env: Env): Promise<Response> {
  const token = await getGoogleAccessToken(env);
  const res = await googleFetch('https://analyticsadmin.googleapis.com/v1beta/accountSummaries', token);
  return jsonResponse(res);
}

async function handleGa4Report(env: Env, url: URL): Promise<Response> {
  const daysParam = url.searchParams.get('days') || '28';
  const days = parseInt(daysParam, 10);
  if (isNaN(days) || days < 1 || days > 365) {
    return jsonResponse({ error: 'Invalid days parameter (1-365)' }, 400);
  }
  const rows = await env.DB.prepare(
    `SELECT date, metric_name, dimension_value, value FROM ga4_daily WHERE date >= date('now', ?) ORDER BY date DESC LIMIT 1000`
  ).bind(`-${days} days`).all();
  return jsonResponse({ results: rows.results || [] });
}

async function handleGa4LandingPages(env: Env, url: URL): Promise<Response> {
  const daysParam = url.searchParams.get('days') || '28';
  const days = parseInt(daysParam, 10);
  if (isNaN(days) || days < 1 || days > 365) {
    return jsonResponse({ error: 'Invalid days parameter (1-365)' }, 400);
  }
  const rows = await env.DB.prepare(
    `SELECT * FROM ga4_landing_pages WHERE date >= date('now', ?) ORDER BY sessions DESC LIMIT 200`
  ).bind(`-${days} days`).all();
  return jsonResponse({ results: rows.results || [] });
}

async function handlePsi(env: Env, url: URL): Promise<Response> {
  const target = url.searchParams.get('url');
  let query = 'SELECT * FROM psi_results';
  const params: any[] = [];
  if (target) { query += ' WHERE url = ?'; params.push(target); }
  query += ' ORDER BY tested_at DESC LIMIT 100';
  const stmt = params.length > 0
    ? env.DB.prepare(query).bind(...params)
    : env.DB.prepare(query);
  const rows = await stmt.all();
  return jsonResponse({ results: rows.results || [] });
}

async function handleCrux(env: Env, url: URL): Promise<Response> {
  const target = url.searchParams.get('url');
  let query = 'SELECT * FROM crux_results';
  const params: any[] = [];
  if (target) { query += ' WHERE url_or_origin = ?'; params.push(target); }
  query += ' ORDER BY recorded_at DESC LIMIT 100';
  const stmt = params.length > 0
    ? env.DB.prepare(query).bind(...params)
    : env.DB.prepare(query);
  const rows = await stmt.all();
  return jsonResponse({ results: rows.results || [] });
}

async function handleBing(env: Env): Promise<Response> {
  const rows = await env.DB.prepare('SELECT * FROM bing_daily ORDER BY recorded_at DESC LIMIT 100').all();
  const sitemaps = await env.DB.prepare('SELECT * FROM bing_sitemaps ORDER BY recorded_at DESC LIMIT 50').all();
  return jsonResponse({ metrics: rows.results || [], sitemaps: sitemaps.results || [] });
}

async function handleOpportunities(env: Env): Promise<Response> {
  const rows = await env.DB.prepare('SELECT * FROM opportunities ORDER BY computed_at DESC LIMIT 100').all();
  return jsonResponse({ results: rows.results || [] });
}

async function handleExecutions(env: Env): Promise<Response> {
  const rows = await env.DB.prepare('SELECT * FROM execution_log ORDER BY started_at DESC LIMIT 50').all();
  return jsonResponse({ results: rows.results || [] });
}

async function handleAlerts(env: Env): Promise<Response> {
  const rows = await env.DB.prepare('SELECT * FROM alerts ORDER BY created_at DESC LIMIT 50').all();
  return jsonResponse({ results: rows.results || [] });
}

async function handleExport(env: Env, url: URL): Promise<Response> {
  const table = url.searchParams.get('table') || 'gsc_daily';
  const allowed = ['gsc_daily', 'ga4_daily', 'ga4_landing_pages', 'psi_results', 'crux_results', 'indexing_status', 'urls', 'opportunities', 'alerts', 'execution_log'];
  if (!allowed.includes(table)) return jsonResponse({ error: 'Invalid table' }, 400);
  const rows = await env.DB.prepare(`SELECT * FROM ${table} ORDER BY 1 DESC LIMIT 5000`).all();
  if (!rows.results || rows.results.length === 0) return new Response('', { headers: { 'Content-Type': 'text/csv' } });
  const keys = Object.keys(rows.results[0] as any);
  const csv = [keys.map(escapeCsvField).join(',')].concat(
    (rows.results as any[]).map((r: any) => keys.map(k => escapeCsvField(r[k])).join(','))
  ).join('\r\n');
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${table}.csv"`,
    },
  });
}

async function handleTrigger(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);
  let body: any;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return jsonResponse({ error: 'Invalid JSON body' }, 400);
  }
  const job = body.job ?? 'daily';
  const validJobs = ['daily', 'weekly', 'monthly'];
  if (typeof job !== 'string' || !validJobs.includes(job)) {
    return jsonResponse({ error: `Invalid job. Must be one of: ${validJobs.join(', ')}` }, 400);
  }
  const { runJob } = await import('./scheduler');
  ctx.waitUntil(runJob(job, env));
  return jsonResponse({ status: 'triggered', job });
}
