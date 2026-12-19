// Google OAuth2 flow helpers for initial authorization

import type { Env } from './index';
import { fetchWithRetry } from './google-auth';
import { randomHex } from './utils';
import { JobBlockedError } from './errors';

const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const SCOPES = [
  'https://www.googleapis.com/auth/webmasters.readonly',
  'https://www.googleapis.com/auth/analytics.readonly',
];

export async function getAuthUrl(env: Env, redirectUri: string): Promise<string> {
  if (!env.GOOGLE_CLIENT_ID) {
    throw new JobBlockedError('GOOGLE_CLIENT_ID not configured.');
  }
  const state = randomHex();
  const nowMs = Date.now();
  const now = new Date(nowMs).toISOString();
  const expiresAt = new Date(nowMs + 10 * 60 * 1000).toISOString();
  // Bound the state table: remove expired rows and keep only the newest 5 pending states.
  await env.DB.prepare('DELETE FROM oauth_states WHERE expires_at <= ?').bind(now).run();
  await env.DB.prepare(
    'DELETE FROM oauth_states WHERE state IN (SELECT state FROM oauth_states ORDER BY created_at DESC LIMIT -1 OFFSET 5)'
  ).run();
  await env.DB.prepare(
    'INSERT INTO oauth_states (state, created_at, expires_at, used) VALUES (?, ?, ?, 0)'
  ).bind(state, now, expiresAt).run();

  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: SCOPES.join(' '),
    access_type: 'offline',
    prompt: 'consent',
    state,
  });
  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
}

export async function handleOAuthCallback(request: Request, env: Env): Promise<Response> {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return new Response('OAuth is not configured', { status: 503 });
  }

  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const error = url.searchParams.get('error');

  if (error) {
    return new Response('Authorization was denied', { status: 400 });
  }
  if (!code) {
    return new Response('Missing authorization code', { status: 400 });
  }
  if (!state || !/^[0-9a-f]{64}$/.test(state)) {
    return new Response('Invalid or expired state', { status: 400 });
  }

  // Atomically consume the state: only one callback can flip used 0->1.
  const consumeRes = await env.DB.prepare(
    "UPDATE oauth_states SET used = 1 WHERE state = ? AND used = 0 AND expires_at > ?"
  ).bind(state, new Date().toISOString()).run() as any;
  if (!consumeRes?.meta?.changes) {
    return new Response('Invalid or expired state', { status: 400 });
  }

  const redirectUri = `${url.origin}/oauth/callback`;
  const tokenRes = await fetchWithRetry('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }).toString(),
  });

  if (!tokenRes.ok) {
    // Log only the HTTP status; never log the provider error body.
    console.error(`OAuth token exchange failed (HTTP ${tokenRes.status})`);
    return new Response('Token exchange failed. Check server logs.', { status: 500 });
  }

  const tokens = await tokenRes.json() as any;
  if (!tokens?.access_token) {
    console.error('OAuth token exchange returned no access token');
    return new Response('Token exchange failed. Check server logs.', { status: 500 });
  }

  await env.DB.prepare(
    `INSERT INTO oauth_tokens (provider, access_token, refresh_token, expires_at, scope, updated_at)
     VALUES ('google', ?, ?, ?, ?, ?)
     ON CONFLICT(provider) DO UPDATE SET
       access_token=excluded.access_token,
       refresh_token=COALESCE(excluded.refresh_token, oauth_tokens.refresh_token),
       expires_at=excluded.expires_at,
       scope=excluded.scope,
       updated_at=excluded.updated_at`
  ).bind(
    tokens.access_token,
    tokens.refresh_token || null,
    new Date(Date.now() + (tokens.expires_in || 3600) * 1000).toISOString(),
    SCOPES.join(' '),
    new Date().toISOString()
  ).run();

  return new Response(
    `<html><body><h1>Authorization successful</h1>
     <p>Authorization complete. Tokens are stored in D1. You can close this window.</p>
     <p><strong>Next step:</strong> retrieve the refresh token from D1 and store it as a secret:</p>
     <pre>wrangler d1 execute globecareer-intelligence --command "SELECT refresh_token FROM oauth_tokens WHERE provider='google'"</pre>
     <p>Then run: <code>wrangler secret put GOOGLE_REFRESH_TOKEN</code></p>
     </body></html>`,
    { headers: { 'Content-Type': 'text/html' } }
  );
}
