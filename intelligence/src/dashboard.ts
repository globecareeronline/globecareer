// Dashboard HTML rendering with secure session-based auth

import type { Env } from './index';
import { constantTimeEqual, escapeHtml, randomHex } from './utils';

const SESSION_COOKIE = 'gc_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_LOGINS = 5;

export async function handleDashboard(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const cookieHeader = request.headers.get('Cookie') || '';
  const sessionToken = parseCookie(cookieHeader, SESSION_COOKIE);

  if (url.pathname === '/dashboard/logout' && request.method === 'POST') {
    if (sessionToken) {
      await env.DB.prepare('DELETE FROM dashboard_sessions WHERE token = ?').bind(sessionToken).run();
    }
    return new Response(null, {
      status: 302,
      headers: {
        'Location': '/dashboard',
        'Set-Cookie': `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`,
        ...securityHeaders(),
      },
    });
  }

  // Check existing session
  if (sessionToken) {
    const session = await env.DB.prepare(
      'SELECT token, expires_at FROM dashboard_sessions WHERE token = ?'
    ).bind(sessionToken).first() as any;
    if (session && new Date(session.expires_at).getTime() > Date.now()) {
      return new Response(dashboardPage(), {
        headers: {
          'Content-Type': 'text/html',
          ...securityHeaders(),
        },
      });
    }
  }

  // Handle login POST
  if (request.method === 'POST' && url.pathname === '/dashboard/login') {
    if (!env.DASHBOARD_PASSWORD) {
      return new Response(loginPage('Dashboard login is not configured'), {
        status: 503,
        headers: { 'Content-Type': 'text/html', ...securityHeaders() },
      });
    }
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const nowMs = Date.now();
    const now = new Date(nowMs).toISOString();
    const cutoff = new Date(nowMs - LOGIN_WINDOW_MS).toISOString();
    await env.DB.prepare('DELETE FROM dashboard_login_attempts WHERE attempted_at <= ?').bind(cutoff).run();
    const failed = await env.DB.prepare(
      'SELECT COUNT(*) as c FROM dashboard_login_attempts WHERE ip = ? AND attempted_at > ?'
    ).bind(ip, cutoff).first() as any;
    if ((failed?.c || 0) >= MAX_FAILED_LOGINS) {
      return new Response(loginPage('Too many failed login attempts. Try again later.'), {
        status: 429,
        headers: { 'Content-Type': 'text/html', 'Retry-After': '900', ...securityHeaders() },
      });
    }

    const formData = await request.formData();
    const pw = formData.get('pw')?.toString() || '';
    if (constantTimeEqual(pw, env.DASHBOARD_PASSWORD)) {
      const token = randomHex();
      const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
      await env.DB.prepare(
        'INSERT INTO dashboard_sessions (token, created_at, expires_at, ip) VALUES (?, ?, ?, ?)'
      ).bind(token, new Date().toISOString(), expiresAt, ip).run();
      await env.DB.prepare('DELETE FROM dashboard_login_attempts WHERE ip = ?').bind(ip).run();

      return new Response(null, {
        status: 302,
        headers: {
          'Location': '/dashboard',
          'Set-Cookie': `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_TTL_MS / 1000}`,
          ...securityHeaders(),
        },
      });
    }
    await env.DB.prepare(
      'INSERT INTO dashboard_login_attempts (ip, attempted_at) VALUES (?, ?)'
    ).bind(ip, now).run();
    // Wrong password
    return new Response(loginPage('Invalid password'), {
      status: 401,
      headers: { 'Content-Type': 'text/html', ...securityHeaders() },
    });
  }

  // Show login page
  return new Response(loginPage(), {
    headers: { 'Content-Type': 'text/html', ...securityHeaders() },
  });
}

function parseCookie(cookieHeader: string, name: string): string | null {
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return match ? match[1] : null;
}

function securityHeaders(): Record<string, string> {
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:;",
  };
}

function loginPage(error?: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>GlobeCareer Intelligence - Login</title>
<style>body{font-family:system-ui;display:flex;justify-content:center;align-items:center;height:100vh;margin:0;background:#0f172a;color:#e2e8f0}
.card{background:#1e293b;padding:2rem;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.3)}
input{padding:.75rem 1rem;border:1px solid #334155;border-radius:8px;background:#0f172a;color:#e2e8f0;width:100%;margin:.5rem 0}
button{padding:.75rem 1.5rem;background:#3b82f6;color:#fff;border:none;border-radius:8px;cursor:pointer;width:100%;font-size:1rem}
button:hover{background:#2563eb}
.err{color:#f87171;margin:.5rem 0}</style></head>
<body><div class="card"><h2>GlobeCareer Intelligence</h2>
${error ? `<p class="err">${error}</p>` : ''}
<form method="POST" action="/dashboard/login">
<input type="password" name="pw" placeholder="Dashboard password" autofocus>
<button type="submit">Login</button></form></div></body></html>`;
}

export function dashboardPage(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>GlobeCareer Intelligence Dashboard</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:system-ui;background:#0f172a;color:#e2e8f0;padding:1rem}
h1{color:#60a5fa;margin-bottom:1rem}
h2{color:#94a3b8;margin:1.5rem 0 .5rem;font-size:1.1rem}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1rem;margin-bottom:1.5rem}
.card{background:#1e293b;padding:1rem;border-radius:8px}
.card .label{color:#94a3b8;font-size:.85rem}
.card .value{font-size:1.8rem;font-weight:700;color:#60a5fa}
table{width:100%;border-collapse:collapse;background:#1e293b;border-radius:8px;overflow:hidden}
th,td{padding:.6rem .8rem;text-align:left;border-bottom:1px solid #334155;font-size:.85rem}
th{background:#334155;color:#94a3b8}
tr:hover{background:#273549}
.section{margin-bottom:2rem}
.btn{padding:.5rem 1rem;background:#3b82f6;color:#fff;border:none;border-radius:6px;cursor:pointer;margin:.25rem}
.btn:hover{background:#2563eb}
</style></head>
<body>
<h1>GlobeCareer Growth Intelligence</h1>
<p style="color:#94a3b8;margin-bottom:1.5rem">Independent cloud monitoring for globecareer.online</p>

<div class="section">
<h2>Overview</h2>
<div class="grid" id="overview"></div>
</div>

<div class="section">
<h2>Actions</h2>
<button class="btn" onclick="trigger('daily')">Run Daily Job</button>
<button class="btn" onclick="trigger('weekly')">Run Weekly Job</button>
<button class="btn" onclick="trigger('monthly')">Run Monthly Job</button>
<button class="btn" onclick="logout()">Logout</button>
<span id="trigger-status" style="margin-left:1rem;color:#94a3b8"></span>
</div>

<div class="section">
<h2>Google Search Console - Indexing</h2>
<table id="indexing"><thead><tr><th>URL</th><th>Coverage</th><th>Verdict</th><th>Last Crawl</th></tr></thead><tbody></tbody></table>
</div>

<div class="section">
<h2>Top Opportunities</h2>
<table id="opps"><thead><tr><th>Type</th><th>URL</th><th>Detail</th><th>Priority</th></tr></thead><tbody></tbody></table>
</div>

<div class="section">
<h2>Alerts</h2>
<table id="alerts"><thead><tr><th>Time</th><th>Severity</th><th>Title</th><th>Message</th></tr></thead><tbody></tbody></table>
</div>

<div class="section">
<h2>Recent Executions</h2>
<table id="execs"><thead><tr><th>Job</th><th>Status</th><th>Started</th><th>Records</th><th>Errors</th></tr></thead><tbody></tbody></table>
</div>

<div class="section">
<h2>Export</h2>
<select id="export-table">
<option value="gsc_daily">GSC Daily</option>
<option value="ga4_daily">GA4 Daily</option>
<option value="ga4_landing_pages">GA4 Landing Pages</option>
<option value="psi_results">PSI Results</option>
<option value="crux_results">CrUX Results</option>
<option value="indexing_status">Indexing Status</option>
<option value="opportunities">Opportunities</option>
<option value="alerts">Alerts</option>
</select>
<button class="btn" onclick="exportCsv()">Download CSV</button>
</div>

<script>
const API = location.origin;
const esc = (${escapeHtml.toString()});
function fill(selector, rows, cols) {
  document.querySelector(selector).innerHTML = (rows||[]).map(r =>
    '<tr>' + cols.map(c => '<td>'+esc(r[c])+'</td>').join('') + '</tr>'
  ).join('');
}

async function load(path) {
  const r = await fetch(API + path, { credentials: 'same-origin' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}

async function init() {
  try {
    const ov = await load('/api/overview');
    document.getElementById('overview').innerHTML = [
      ['Total URLs', ov.totalUrls],
      ['Indexable', ov.indexableUrls],
      ['GSC Clicks (7d)', ov.gscClicks7d],
      ['GA4 Users (7d)', ov.ga4Users7d],
      ['PSI Tests', ov.psiTests],
      ['CrUX Available', ov.cruxAvailable],
      ['Unresolved Alerts', ov.unresolvedAlerts],
    ].map(([l,v]) => '<div class="card"><div class="label">'+esc(l)+'</div><div class="value">'+esc(v)+'</div></div>').join('');

    fill('#indexing tbody', (await load('/api/gsc/indexing')).results?.slice(0,50), ['url','coverage_state','verdict','last_crawl_time']);
    fill('#opps tbody', (await load('/api/opportunities')).results?.slice(0,30), ['type','url','detail','priority']);
    fill('#alerts tbody', (await load('/api/alerts')).results?.slice(0,20), ['created_at','severity','title','message']);
    fill('#execs tbody', (await load('/api/executions')).results?.slice(0,20), ['job_name','status','started_at','records_processed','error_message']);
  } catch (e) {
    document.getElementById('overview').textContent = 'Failed to load dashboard data';
  }
}

async function trigger(job) {
  try {
    const r = await fetch(API + '/api/trigger', { method:'POST', headers:{'Content-Type':'application/json'}, credentials:'same-origin', body:JSON.stringify({job}) });
    const d = await r.json();
    document.getElementById('trigger-status').textContent = d.status || d.error;
  } catch (e) {
    document.getElementById('trigger-status').textContent = 'Request failed';
  }
}

function exportCsv() {
  window.open(API + '/api/export?table=' + document.getElementById('export-table').value);
}

async function logout() {
  await fetch(API + '/dashboard/logout', { method: 'POST', credentials: 'same-origin' });
  location.href = '/dashboard';
}

init();
</script>
</body></html>`;
}
