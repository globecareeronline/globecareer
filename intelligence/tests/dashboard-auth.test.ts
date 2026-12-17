import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleRequest } from '../src/router';
import { createTestDb, createEnv, mockFetch, captureConsole } from './helpers.ts';

function makeCtx() {
  const pending: Promise<any>[] = [];
  const ctx = {
    waitUntil(promise: Promise<any>) { pending.push(promise); },
    passThroughOnException() {},
  } as any;
  return { ctx, pending };
}

function seedSession(raw: any, token: string, expiresAt: string) {
  raw.prepare(
    'INSERT INTO dashboard_sessions (token, created_at, expires_at, ip) VALUES (?, ?, ?, ?)'
  ).run(token, new Date().toISOString(), expiresAt, '203.0.113.1');
}

function triggerRequest(headers: Record<string, string>, body = '{"job":"daily"}') {
  return new Request('https://worker.example/api/trigger', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body,
  });
}

test('API auth: unauthenticated and invalid-token requests are rejected', async () => {
  const { d1, close } = createTestDb();
  try {
    const env = createEnv(d1);
    const { ctx } = makeCtx();
    let res = await handleRequest(new Request('https://worker.example/api/overview'), env, ctx);
    assert.equal(res.status, 401);
    res = await handleRequest(new Request('https://worker.example/api/overview', { headers: { Authorization: 'Bearer wrong' } }), env, ctx);
    assert.equal(res.status, 401);
    res = await handleRequest(new Request('https://worker.example/api/overview', { headers: { Authorization: 'Bearer admin-token' } }), env, ctx);
    assert.equal(res.status, 200);
    const body = await res.json() as any;
    assert.equal(body.totalUrls, 0);
  } finally {
    close();
  }
});

test('B1: authenticated dashboard session can trigger a same-origin job', async () => {
  const { d1, raw, close } = createTestDb();
  const fetchMock = mockFetch(() => new Response('not found', { status: 404 }));
  const consoleMock = captureConsole();
  try {
    seedSession(raw, 'valid-session', new Date(Date.now() + 3600_000).toISOString());
    const env = createEnv(d1);
    const { ctx, pending } = makeCtx();
    const res = await handleRequest(
      triggerRequest({ Cookie: 'gc_session=valid-session', Origin: 'https://worker.example' }),
      env,
      ctx
    );
    assert.equal(res.status, 200);
    const body = await res.json() as any;
    assert.equal(body.status, 'triggered');
    assert.equal(body.job, 'daily');
    assert.equal(pending.length, 1);
    await Promise.all(pending);
    const rows = raw.prepare('SELECT * FROM execution_log').all() as any[];
    assert.equal(rows.length, 1);
    assert.equal(rows[0].status, 'failed'); // missing credentials must not report success
  } finally {
    consoleMock.restore();
    fetchMock.restore();
    close();
  }
});

test('B1: session trigger from another origin or with no origin is forbidden', async () => {
  const { d1, raw, close } = createTestDb();
  try {
    seedSession(raw, 'valid-session', new Date(Date.now() + 3600_000).toISOString());
    const env = createEnv(d1);
    for (const headers of [
      { Cookie: 'gc_session=valid-session', Origin: 'https://evil.example' },
      { Cookie: 'gc_session=valid-session' },
    ]) {
      const { ctx, pending } = makeCtx();
      const res = await handleRequest(triggerRequest(headers), env, ctx);
      assert.equal(res.status, 403);
      assert.equal(pending.length, 0);
    }
    assert.equal((raw.prepare('SELECT COUNT(*) c FROM execution_log').get() as any).c, 0);
  } finally {
    close();
  }
});

test('B1: expired session cannot trigger or read API', async () => {
  const { d1, raw, close } = createTestDb();
  try {
    seedSession(raw, 'expired-session', new Date(Date.now() - 1000).toISOString());
    const env = createEnv(d1);
    const { ctx } = makeCtx();
    let res = await handleRequest(
      triggerRequest({ Cookie: 'gc_session=expired-session', Origin: 'https://worker.example' }),
      env,
      ctx
    );
    assert.equal(res.status, 401);
    res = await handleRequest(
      new Request('https://worker.example/api/overview', { headers: { Cookie: 'gc_session=expired-session' } }),
      env,
      ctx
    );
    assert.equal(res.status, 401);
  } finally {
    close();
  }
});

test('Admin token can trigger from any client; bad JSON and bad job are rejected', async () => {
  const { d1, raw, close } = createTestDb();
  const fetchMock = mockFetch(() => new Response('not found', { status: 404 }));
  const consoleMock = captureConsole();
  try {
    const env = createEnv(d1);
    const auth = { Authorization: 'Bearer admin-token' };
    const { ctx, pending } = makeCtx();
    let res = await handleRequest(triggerRequest(auth), env, ctx);
    assert.equal(res.status, 200);
    await Promise.all(pending);
    assert.equal(pending.length, 1);

    res = await handleRequest(triggerRequest(auth, '{not-json'), env, ctx);
    assert.equal(res.status, 400);
    res = await handleRequest(triggerRequest(auth, '{"job":"hourly"}'), env, ctx);
    assert.equal(res.status, 400);
    res = await handleRequest(triggerRequest(auth, '[]'), env, ctx);
    assert.equal(res.status, 400);
    res = await handleRequest(new Request('https://worker.example/api/trigger', { method: 'GET', headers: auth }), env, ctx);
    assert.equal(res.status, 405);
  } finally {
    consoleMock.restore();
    fetchMock.restore();
    close();
  }
});

test('Blocked integration returns 503 instead of false success', async () => {
  const { d1, close } = createTestDb();
  try {
    const env = createEnv(d1);
    const { ctx } = makeCtx();
    const res = await handleRequest(
      new Request('https://worker.example/api/ga4/properties', { headers: { Authorization: 'Bearer admin-token' } }),
      env,
      ctx
    );
    assert.equal(res.status, 503);
    const body = await res.json() as any;
    assert.equal(body.error, 'Integration not configured');
  } finally {
    close();
  }
});

test('Health check validates D1 connectivity and returns 503 on failure', async () => {
  const { d1, close } = createTestDb();
  const consoleMock = captureConsole();
  try {
    const env = createEnv(d1);
    const { ctx } = makeCtx();
    let res = await handleRequest(new Request('https://worker.example/health'), env, ctx);
    assert.equal(res.status, 200);
    assert.equal((await res.json() as any).status, 'ok');

    const brokenEnv = createEnv({ prepare() { throw new Error('db down'); } });
    res = await handleRequest(new Request('https://worker.example/health'), brokenEnv, ctx);
    assert.equal(res.status, 503);
    assert.equal((await res.json() as any).status, 'unavailable');
  } finally {
    consoleMock.restore();
    close();
  }
});

test('Dashboard login: rate limits after 5 failures, then accepts a valid login and logout clears session', async () => {
  const { d1, raw, close } = createTestDb();
  try {
    const env = createEnv(d1);
    const { ctx } = makeCtx();
    const login = (pw: string) => new Request('https://worker.example/dashboard/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'CF-Connecting-IP': '203.0.113.55',
      },
      body: `pw=${encodeURIComponent(pw)}`,
    });

    for (let i = 0; i < 5; i++) {
      const res = await handleRequest(login('wrong'), env, ctx);
      assert.equal(res.status, 401);
    }
    let res = await handleRequest(login('test-password'), env, ctx);
    assert.equal(res.status, 429);
    assert.equal((raw.prepare('SELECT COUNT(*) c FROM dashboard_sessions').get() as any).c, 0);

    // Different IP can still log in; successful login clears that IP's failures.
    const otherIp = (body: string) => new Request('https://worker.example/dashboard/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'CF-Connecting-IP': '203.0.113.56' },
      body,
    });
    await handleRequest(otherIp('pw=wrong'), env, ctx);
    res = await handleRequest(otherIp('pw=test-password'), env, ctx);
    assert.equal(res.status, 302);
    const setCookie = res.headers.get('Set-Cookie') || '';
    assert.ok(setCookie.includes('HttpOnly'));
    assert.ok(setCookie.includes('Secure'));
    assert.ok(setCookie.includes('SameSite=Strict'));
    const token = setCookie.match(/gc_session=([0-9a-f]+)/)?.[1];
    assert.ok(token);
    assert.equal((raw.prepare('SELECT COUNT(*) c FROM dashboard_sessions').get() as any).c, 1);
    assert.equal((raw.prepare("SELECT COUNT(*) c FROM dashboard_login_attempts WHERE ip='203.0.113.56'").get() as any).c, 0);

    // Logout deletes the session.
    res = await handleRequest(
      new Request('https://worker.example/dashboard/logout', {
        method: 'POST',
        headers: { Cookie: `gc_session=${token}` },
      }),
      env,
      ctx
    );
    assert.equal(res.status, 302);
    assert.equal((raw.prepare('SELECT COUNT(*) c FROM dashboard_sessions').get() as any).c, 0);
  } finally {
    close();
  }
});
