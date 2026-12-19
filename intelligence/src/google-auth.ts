// Google OAuth2 token management for Cloudflare Workers

import type { Env } from './index';
import { JobBlockedError } from './errors';

const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPES = [
  'https://www.googleapis.com/auth/webmasters.readonly',
  'https://www.googleapis.com/auth/analytics.readonly',
];

export async function getGoogleAccessToken(env: Env): Promise<string> {
  const cached = await env.DB.prepare(
    "SELECT access_token, expires_at FROM oauth_tokens WHERE provider='google'"
  ).first() as any;

  if (cached?.access_token && cached?.expires_at) {
    const expiresAt = new Date(cached.expires_at).getTime();
    if (Date.now() < expiresAt - 60000) {
      return cached.access_token;
    }
  }

  if (!env.GOOGLE_REFRESH_TOKEN) {
    throw new JobBlockedError('GOOGLE_REFRESH_TOKEN not configured. Complete OAuth flow first.');
  }
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    throw new JobBlockedError('Google OAuth client credentials not configured.');
  }

  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    client_secret: env.GOOGLE_CLIENT_SECRET,
    refresh_token: env.GOOGLE_REFRESH_TOKEN,
    grant_type: 'refresh_token',
  });

  const res = await fetchWithRetry(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!res.ok) {
    throw new Error(`Google token refresh failed (HTTP ${res.status})`);
  }

  const data = await res.json() as any;
  if (!data?.access_token) {
    throw new Error('Google token refresh returned no access token');
  }
  const expiresAt = new Date(Date.now() + (data.expires_in || 3600) * 1000).toISOString();

  await env.DB.prepare(
    `INSERT INTO oauth_tokens (provider, access_token, refresh_token, expires_at, scope, updated_at)
     VALUES ('google', ?, ?, ?, ?, ?)
     ON CONFLICT(provider) DO UPDATE SET
       access_token=excluded.access_token,
       expires_at=excluded.expires_at,
       updated_at=excluded.updated_at`
  ).bind(data.access_token, env.GOOGLE_REFRESH_TOKEN, expiresAt, SCOPES.join(' '), new Date().toISOString()).run();

  return data.access_token;
}

export async function googleFetch(url: string, token: string, options: RequestInit = {}): Promise<any> {
  const res = await fetchWithRetry(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  if (!res.ok) {
    throw new Error(`Google API request failed (HTTP ${res.status})`);
  }
  return res.json();
}

export async function fetchWithRetry(url: string, options: RequestInit = {}, maxRetries = 3): Promise<Response> {
  let lastError: Error | null = null;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetch(url, options);
      if (res.status === 429 && attempt < maxRetries) {
        const retryAfter = parseInt(res.headers.get('Retry-After') || '5', 10);
        const waitMs = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 5000;
        await sleep(Math.min(waitMs, 30000));
        continue;
      }
      if (res.status >= 500 && attempt < maxRetries) {
        await sleep(Math.pow(2, attempt) * 1000);
        continue;
      }
      return res;
    } catch (e: any) {
      lastError = e instanceof Error ? e : new Error('Fetch failed');
      if (attempt < maxRetries) {
        await sleep(Math.pow(2, attempt) * 1000);
        continue;
      }
      break;
    }
  }
  throw lastError || new Error('Fetch failed after retries');
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
