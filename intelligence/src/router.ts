// HTTP router for the intelligence dashboard and API

import type { Env } from './index';
import { handleDashboard } from './dashboard';
import { handleApi } from './api';

function allowedOrigins(request: Request, env: Env, url: URL): string[] {
  const origins = new Set<string>([url.origin]);
  try {
    if (env.SITE_URL) origins.add(new URL(env.SITE_URL).origin);
  } catch {
    // Ignore a malformed SITE_URL; same-origin remains allowed.
  }
  return [...origins];
}

function corsHeaders(request: Request, env: Env, url: URL): Record<string, string> {
  const origin = request.headers.get('Origin');
  if (!origin || !allowedOrigins(request, env, url).includes(origin)) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Vary': 'Origin',
  };
}

function withCors(res: Response, request: Request, env: Env, url: URL): Response {
  const extra = corsHeaders(request, env, url);
  if (Object.keys(extra).length === 0) return res;
  const headers = new Headers(res.headers);
  for (const [key, value] of Object.entries(extra)) headers.set(key, value);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

export async function handleRequest(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;

  // CORS preflight: only allow listed origins, never a wildcard.
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(request, env, url) });
  }

  // OAuth flow (for initial Google authorization)
  if (path === '/oauth/start') {
    try {
      const { getAuthUrl } = await import('./oauth');
      const redirectUri = `${url.origin}/oauth/callback`;
      const authUrl = await getAuthUrl(env, redirectUri);
      return Response.redirect(authUrl, 302);
    } catch (e: any) {
      console.error('OAuth start error:', e.message);
      return new Response('OAuth is not configured', { status: 503 });
    }
  }
  if (path === '/oauth/callback') {
    try {
      const { handleOAuthCallback } = await import('./oauth');
      return await handleOAuthCallback(request, env);
    } catch (e: any) {
      console.error('OAuth callback error:', e.message);
      return new Response('OAuth is not configured', { status: 503 });
    }
  }

  // Health check (public, dependency-aware)
  if (path === '/health') {
    const time = new Date().toISOString();
    try {
      await env.DB.prepare('SELECT 1').first();
      return new Response(JSON.stringify({ status: 'ok', time }), {
        headers: { 'Content-Type': 'application/json' },
      });
    } catch (e: any) {
      console.error('Health check failed:', e.message);
      return new Response(JSON.stringify({ status: 'unavailable', time }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  // Dashboard (password-protected)
  if (path === '/' || path.startsWith('/dashboard')) {
    try {
      return await handleDashboard(request, env);
    } catch (e: any) {
      console.error('Dashboard error:', e.message);
      return new Response('Dashboard unavailable', { status: 503 });
    }
  }

  // API routes (token/session-protected)
  if (path.startsWith('/api/')) {
    const res = await handleApi(request, env, ctx);
    return withCors(res, request, env, url);
  }

  return new Response('Not Found', { status: 404 });
}
