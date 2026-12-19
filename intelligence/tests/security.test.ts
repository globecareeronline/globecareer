import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleRequest } from '../src/router';
import { googleFetch, getGoogleAccessToken } from '../src/google-auth';
import { createTestDb, createEnv, mockFetch, captureConsole } from './helpers.ts';

test('CORS: preflight allows only listed origins and never returns a wildcard', async () => {
  const { d1, close } = createTestDb();
  try {
    const env = createEnv(d1);
    const url = 'https://worker.example/api/overview';

    let res = await handleRequest(new Request(url, {
      method: 'OPTIONS',
      headers: { Origin: 'https://globecareer.online' },
    }), env, {} as ExecutionContext);
    assert.equal(res.status, 204);
    assert.equal(res.headers.get('access-control-allow-origin'), 'https://globecareer.online');
    assert.notEqual(res.headers.get('access-control-allow-origin'), '*');
    assert.equal(res.headers.get('vary'), 'Origin');
    assert.ok(res.headers.get('access-control-allow-methods')?.includes('POST'));

    res = await handleRequest(new Request(url, {
      method: 'OPTIONS',
      headers: { Origin: 'https://evil.example' },
    }), env, {} as ExecutionContext);
    assert.equal(res.status, 204);
    assert.equal(res.headers.get('access-control-allow-origin'), null);

    res = await handleRequest(new Request(url, {
      method: 'OPTIONS',
      headers: { Origin: 'https://worker.example' },
    }), env, {} as ExecutionContext);
    assert.equal(res.headers.get('access-control-allow-origin'), 'https://worker.example');
  } finally {
    close();
  }
});

test('CORS: allowed API responses carry the exact origin; disallowed origins do not', async () => {
  const { d1, close } = createTestDb();
  try {
    const env = createEnv(d1);
    const allowed = await handleRequest(new Request('https://worker.example/api/overview', {
      headers: { Origin: 'https://globecareer.online', Authorization: 'Bearer admin-token' },
    }), env, {} as ExecutionContext);
    assert.equal(allowed.status, 200);
    assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://globecareer.online');
    const body = await allowed.json() as any;
    assert.equal(body.totalUrls, 0);

    const disallowed = await handleRequest(new Request('https://worker.example/api/overview', {
      headers: { Origin: 'https://evil.example', Authorization: 'Bearer admin-token' },
    }), env, {} as ExecutionContext);
    assert.equal(disallowed.status, 200);
    assert.equal(disallowed.headers.get('access-control-allow-origin'), null);
    assert.equal((await disallowed.json() as any).totalUrls, 0);
  } finally {
    close();
  }
});

test('API errors return a generic message and keep raw details out of the response', async () => {
  const { d1, close } = createTestDb();
  const wrappedDb = {
    prepare(sql: string) {
      if (sql.includes('FROM urls')) {
        return {
          bind() { return this; },
          async first() { throw new Error('raw-secret-db-error'); },
          async all() { throw new Error('raw-secret-db-error'); },
          async run() { throw new Error('raw-secret-db-error'); },
        };
      }
      return d1.prepare(sql);
    },
  };
  const consoleMock = captureConsole();
  try {
    const env = createEnv(wrappedDb);
    const res = await handleRequest(new Request('https://worker.example/api/overview', {
      headers: { Authorization: 'Bearer admin-token' },
    }), env, {} as ExecutionContext);
    assert.equal(res.status, 500);
    const text = await res.text();
    assert.deepEqual(JSON.parse(text), { error: 'Internal server error' });
    assert.ok(!text.includes('raw-secret-db-error'));
    assert.ok(consoleMock.errors.some(e => e.includes('API error on /api/overview')));
  } finally {
    consoleMock.restore();
    close();
  }
});

test('googleFetch and token refresh throw sanitized errors without provider bodies or tokens', async () => {
  const { d1, close } = createTestDb();
  const fetchMock = mockFetch(() => new Response('provider-secret-body', { status: 403 }));
  try {
    await assert.rejects(
      () => googleFetch('https://www.googleapis.com/example', 'access-token-value'),
      (err: any) => {
        assert.ok(err.message.includes('HTTP 403'));
        assert.ok(!err.message.includes('provider-secret-body'));
        assert.ok(!err.message.includes('access-token-value'));
        return true;
      }
    );

    const env = createEnv(d1, { GOOGLE_REFRESH_TOKEN: 'refresh-token-value' });
    await assert.rejects(
      () => getGoogleAccessToken(env),
      (err: any) => {
        assert.ok(err.message.includes('HTTP 403'));
        assert.ok(!err.message.includes('provider-secret-body'));
        assert.ok(!err.message.includes('refresh-token-value'));
        return true;
      }
    );
  } finally {
    fetchMock.restore();
    close();
  }
});
