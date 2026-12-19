import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runGscJob } from '../src/jobs/gsc';
import { createTestDb, createEnv, mockFetch, jsonResponse, captureConsole } from './helpers.ts';

function seedToken(d1: any) {
  return d1.prepare(
    "INSERT INTO oauth_tokens (provider, access_token, refresh_token, expires_at, scope, updated_at) VALUES ('google', 'tok', 'ref', ?, '', ?)"
  ).bind(new Date(Date.now() + 3600_000).toISOString(), new Date().toISOString()).run();
}

function searchRow(date: string, query: string, page: string, clicks: number, impressions: number, ctr: number, position: number) {
  return {
    keys: [date, query, page, 'MOBILE', 'usa'],
    clicks,
    impressions,
    ctr,
    position,
  };
}

test('GSC: stores true per-date rows, preserves metrics, and upserts duplicates', async () => {
  const { d1, raw, close } = createTestDb();
  seedToken(d1);
  const bodies: any[] = [];
  const fetchMock = mockFetch(call => {
    if (call.url.includes('/sitemaps')) return jsonResponse({ sitemap: [] });
    if (call.url.includes('/searchAnalytics/query')) {
      bodies.push(JSON.parse(call.body || '{}'));
      return jsonResponse({
        rows: [
          searchRow('2026-12-10', 'query a', 'https://globecareer.online/a', 3, 10, 0.3, 4.2),
          searchRow('2026-12-11', 'query b', 'https://globecareer.online/b', 5, 20, 0.25, 2.5),
        ],
      });
    }
    return jsonResponse({}, 404);
  });
  try {
    const env = createEnv(d1);
    const result = await runGscJob(env);
    assert.equal(result, 2);
    assert.ok(bodies[0].dimensions.includes('date'));
    assert.equal(bodies[0].dimensions[0], 'date');
    const rows = raw.prepare('SELECT date, query, page, clicks, impressions, ctr, position, device, country FROM gsc_daily ORDER BY date').all() as any[];
    assert.equal(rows.length, 2);
    assert.equal(rows[0].date, '2026-12-10');
    assert.equal(rows[0].query, 'query a');
    assert.equal(rows[0].clicks, 3);
    assert.equal(rows[0].impressions, 10);
    assert.equal(rows[0].ctr, 0.3);
    assert.equal(rows[0].position, 4.2);
    assert.equal(rows[1].date, '2026-12-11');
    assert.equal(rows[1].query, 'query b');
    assert.notEqual(rows[0].date, rows[1].date);

    await runGscJob(env);
    assert.equal((raw.prepare('SELECT COUNT(*) c FROM gsc_daily').get() as any).c, 2);
  } finally {
    fetchMock.restore();
    close();
  }
});

test('GSC: provider failure in one section returns partial, not success', async () => {
  const { d1, close } = createTestDb();
  seedToken(d1);
  const fetchMock = mockFetch(call => {
    if (call.url.includes('/sitemaps')) return jsonResponse({ error: 'denied' }, 403);
    if (call.url.includes('/searchAnalytics/query')) {
      return jsonResponse({ rows: [searchRow('2026-12-10', 'q', 'https://globecareer.online/a', 1, 2, 0.5, 1)] });
    }
    return jsonResponse({}, 404);
  });
  const consoleMock = captureConsole();
  try {
    const result = await runGscJob(createEnv(d1));
    assert.equal(typeof result, 'object');
    assert.equal(result.status, 'partial');
    assert.equal(result.records, 1);
    assert.ok(result.message.includes('sitemaps'));
    assert.ok(!result.message.includes('denied'));
  } finally {
    consoleMock.restore();
    fetchMock.restore();
    close();
  }
});

test('GSC: total provider failure throws', async () => {
  const { d1, close } = createTestDb();
  seedToken(d1);
  const fetchMock = mockFetch(() => jsonResponse({ error: 'denied' }, 403));
  const consoleMock = captureConsole();
  try {
    await assert.rejects(() => runGscJob(createEnv(d1)), /sitemaps.*search analytics/);
  } finally {
    consoleMock.restore();
    fetchMock.restore();
    close();
  }
});

test('GSC: missing refresh token is blocked without a request', async () => {
  const { d1, close } = createTestDb();
  try {
    await assert.rejects(
      () => runGscJob(createEnv(d1)),
      (err: any) => err.code === 'BLOCKED' && /GOOGLE_REFRESH_TOKEN/.test(err.message)
    );
  } finally {
    close();
  }
});
