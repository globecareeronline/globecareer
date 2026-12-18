import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getAuthUrl, handleOAuthCallback } from '../src/oauth';
import { dashboardPage } from '../src/dashboard';
import { escapeHtml } from '../src/utils';
import { createTestDb, createEnv, mockFetch, jsonResponse, captureConsole } from './helpers.ts';

function callbackRequest(query: string) {
  return new Request(`https://worker.example/oauth/callback?${query}`);
}

function stateFromAuthUrl(authUrl: string): { state: string; url: URL } {
  const url = new URL(authUrl);
  return { state: url.searchParams.get('state') || '', url };
}

test('OAuth state generation is random, bounded and expires in 10 minutes', async () => {
  const { d1, raw, close } = createTestDb();
  try {
    const env = createEnv(d1);
    const first = stateFromAuthUrl(await getAuthUrl(env, 'https://worker.example/oauth/callback'));
    const second = stateFromAuthUrl(await getAuthUrl(env, 'https://worker.example/oauth/callback'));
    assert.match(first.state, /^[0-9a-f]{64}$/);
    assert.notEqual(first.state, second.state);

    const row = raw.prepare('SELECT created_at, expires_at FROM oauth_states WHERE state=?').get(first.state) as any;
    assert.equal(Date.parse(row.expires_at) - Date.parse(row.created_at), 10 * 60 * 1000);

    for (let i = 0; i < 8; i++) await getAuthUrl(env, 'https://worker.example/oauth/callback');
    const count = (raw.prepare('SELECT COUNT(*) c FROM oauth_states').get() as any).c;
    assert.ok(count <= 6, `state table should stay bounded, got ${count}`);
  } finally {
    close();
  }
});

test('OAuth callback rejects missing, invalid, denied and expired states', async () => {
  const { d1, raw, close } = createTestDb();
  const consoleMock = captureConsole();
  try {
    const env = createEnv(d1);
    let res = await handleOAuthCallback(callbackRequest('code=x'), env);
    assert.equal(res.status, 400);

    res = await handleOAuthCallback(callbackRequest('error=access_denied'), env);
    assert.equal(res.status, 400);
    assert.ok(!(await res.text()).includes('access_denied'));

    res = await handleOAuthCallback(callbackRequest('code=x&state=unknown'), env);
    assert.equal(res.status, 400);
    assert.equal(await res.text(), 'Invalid or expired state');

    raw.prepare('INSERT INTO oauth_states (state, created_at, expires_at, used) VALUES (?, ?, ?, 0)')
      .run('expired-state', new Date(Date.now() - 20 * 60 * 1000).toISOString(), new Date(Date.now() - 10 * 60 * 1000).toISOString());
    res = await handleOAuthCallback(callbackRequest('code=x&state=expired-state'), env);
    assert.equal(res.status, 400);
    assert.equal(await res.text(), 'Invalid or expired state');
  } finally {
    consoleMock.restore();
    close();
  }
});

test('OAuth callback success hides tokens, stores them, and rejects reuse', async () => {
  const { d1, raw, close } = createTestDb();
  const fetchMock = mockFetch(() => jsonResponse({
    access_token: 'ACCESS_SECRET_VALUE',
    refresh_token: 'REFRESH_SECRET_VALUE',
    expires_in: 3600,
  }));
  try {
    const env = createEnv(d1);
    const { state } = stateFromAuthUrl(await getAuthUrl(env, 'https://worker.example/oauth/callback'));
    const res = await handleOAuthCallback(callbackRequest(`code=ok&state=${state}`), env);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.ok(!html.includes('ACCESS_SECRET_VALUE'));
    assert.ok(!html.includes('REFRESH_SECRET_VALUE'));
    assert.equal(fetchMock.calls.length, 1);

    const stored = raw.prepare("SELECT access_token, refresh_token FROM oauth_tokens WHERE provider='google'").get() as any;
    assert.equal(stored.access_token, 'ACCESS_SECRET_VALUE');
    assert.equal(stored.refresh_token, 'REFRESH_SECRET_VALUE');

    const reuse = await handleOAuthCallback(callbackRequest(`code=ok&state=${state}`), env);
    assert.equal(reuse.status, 400);
    assert.equal(fetchMock.calls.length, 1);
  } finally {
    fetchMock.restore();
    close();
  }
});

test('OAuth callback consumes state atomically under concurrent requests', async () => {
  const { d1, close } = createTestDb();
  const fetchMock = mockFetch(() => jsonResponse({
    access_token: 'ACCESS_SECRET_VALUE',
    refresh_token: 'REFRESH_SECRET_VALUE',
    expires_in: 3600,
  }));
  try {
    const env = createEnv(d1);
    const { state } = stateFromAuthUrl(await getAuthUrl(env, 'https://worker.example/oauth/callback'));
    const responses = await Promise.all([
      handleOAuthCallback(callbackRequest(`code=a&state=${state}`), env),
      handleOAuthCallback(callbackRequest(`code=b&state=${state}`), env),
    ]);
    const statuses = responses.map(r => r.status).sort();
    assert.deepEqual(statuses, [200, 400]);
    assert.equal(fetchMock.calls.length, 1);
  } finally {
    fetchMock.restore();
    close();
  }
});

test('OAuth token exchange failure returns generic error and logs only status', async () => {
  const { d1, close } = createTestDb();
  const fetchMock = mockFetch(() => new Response('secret-provider-detail invalid_grant', { status: 400 }));
  const consoleMock = captureConsole();
  try {
    const env = createEnv(d1);
    const { state } = stateFromAuthUrl(await getAuthUrl(env, 'https://worker.example/oauth/callback'));
    const res = await handleOAuthCallback(callbackRequest(`code=x&state=${state}`), env);
    assert.equal(res.status, 500);
    const text = await res.text();
    assert.ok(!text.includes('secret-provider-detail'));
    assert.ok(!text.includes('invalid_grant'));
    const logs = consoleMock.errors.join('\n');
    assert.ok(logs.includes('HTTP 400'));
    assert.ok(!logs.includes('secret-provider-detail'));
    assert.ok(!logs.includes('invalid_grant'));
  } finally {
    consoleMock.restore();
    fetchMock.restore();
    close();
  }
});

test('dashboard escaping escapes HTML text and embedded client esc matches utility', () => {
  const payload = `<img src=x onerror="alert('x')"> & "q" 's'`;
  const escaped = escapeHtml(payload);
  assert.ok(!escaped.includes('<'));
  assert.ok(!escaped.includes('>'));
  assert.ok(!escaped.includes('"'));
  assert.ok(!escaped.includes("'"));
  assert.equal(escapeHtml(null), '');
  assert.equal(escapeHtml(undefined), '');

  const html = dashboardPage();
  const match = html.match(/const esc = \(([\s\S]*?)\);\nfunction fill/);
  assert.ok(match, 'embedded esc function not found');
  const clientEsc = new Function(`return (${match![1]});`)();
  assert.equal(clientEsc(payload), escaped);

  for (const selector of ['#indexing tbody', '#opps tbody', '#alerts tbody', '#execs tbody']) {
    assert.ok(html.includes(`fill('${selector}'`), `missing fill for ${selector}`);
  }
  assert.ok(html.includes('esc(l)'));
  assert.ok(html.includes('esc(v)'));
  assert.ok(html.includes("getElementById('trigger-status').textContent"));
});
