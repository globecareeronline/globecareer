import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runGa4Job } from '../src/jobs/ga4';
import { createTestDb, createEnv, mockFetch, jsonResponse, captureConsole } from './helpers.ts';

function seedToken(db: any) {
  db.d1.prepare(
    "INSERT INTO oauth_tokens (provider, access_token, refresh_token, expires_at, scope, updated_at) VALUES ('google', 'tok', 'ref', ?, '', ?)"
  ).bind(new Date(Date.now() + 3600_000).toISOString(), new Date().toISOString()).run();
}

function landingRows(start: number, count: number) {
  return Array.from({ length: count }, (_, i) => ({
    dimensionValues: [{ value: `/page-${start + i}` }],
    metricValues: ['1', '1', '1', '1', '0.5', '12.5', '3'].map(value => ({ value })),
  }));
}

function ga4Mock(landingHandler: (offset: number) => Response) {
  return mockFetch(async call => {
    if (call.url.includes('analyticsadmin.googleapis.com')) {
      return jsonResponse({ accountSummaries: [] });
    }
    const body = JSON.parse(call.body || '{}');
    const dims = (body.dimensions || []).map((d: any) => d.name);
    if (dims.includes('landingPage')) return landingHandler(body.offset || 0);
    if (dims.includes('sessionDefaultChannelGroup')) return jsonResponse({ rows: [] });
    return jsonResponse({ rows: [] });
  });
}

test('GA4 pagination: multiple pages plus final partial page, no missing or duplicate rows', async () => {
  const { d1, raw, close } = createTestDb();
  seedToken({ d1 });
  const pages = new Map<number, Response>([
    [0, jsonResponse({ rows: landingRows(0, 200), rowCount: 203 })],
    [200, jsonResponse({ rows: landingRows(200, 3), rowCount: 203 })],
  ]);
  const landingCalls: number[] = [];
  const fetchMock = ga4Mock(offset => {
    landingCalls.push(offset);
    return pages.get(offset) || jsonResponse({ rows: [], rowCount: 203 });
  });
  try {
    const env = createEnv(d1, { GA4_PROPERTY_ID: '12345' });
    await runGa4Job(env);
    assert.deepEqual(landingCalls, [0, 200]);
    const rows = raw.prepare('SELECT landing_page FROM ga4_landing_pages ORDER BY landing_page').all() as any[];
    assert.equal(rows.length, 203);
    assert.equal(new Set(rows.map(r => r.landing_page)).size, 203);
    assert.equal(rows[0].landing_page, '/page-0');
    assert.ok(rows.some(r => r.landing_page === '/page-202'));
    assert.ok(rows.some(r => r.landing_page === '/page-200'));
  } finally {
    fetchMock.restore();
    close();
  }
});

test('GA4 pagination: zero-row response stops immediately', async () => {
  const { d1, raw, close } = createTestDb();
  seedToken({ d1 });
  const landingCalls: number[] = [];
  const fetchMock = ga4Mock(offset => {
    landingCalls.push(offset);
    return jsonResponse({ rows: [], rowCount: 0 });
  });
  try {
    await runGa4Job(createEnv(d1, { GA4_PROPERTY_ID: '12345' }));
    assert.deepEqual(landingCalls, [0]);
    const count = (raw.prepare('SELECT COUNT(*) c FROM ga4_landing_pages').get() as any).c;
    assert.equal(count, 0);
  } finally {
    fetchMock.restore();
    close();
  }
});

test('GA4 pagination: exact page-size response stops without another request', async () => {
  const { d1, raw, close } = createTestDb();
  seedToken({ d1 });
  const landingCalls: number[] = [];
  const fetchMock = ga4Mock(offset => {
    landingCalls.push(offset);
    return jsonResponse({ rows: landingRows(0, 200), rowCount: 200 });
  });
  try {
    await runGa4Job(createEnv(d1, { GA4_PROPERTY_ID: '12345' }));
    assert.deepEqual(landingCalls, [0]);
    const count = (raw.prepare('SELECT COUNT(*) c FROM ga4_landing_pages').get() as any).c;
    assert.equal(count, 200);
  } finally {
    fetchMock.restore();
    close();
  }
});

test('GA4 pagination: API error mid-pagination keeps earlier pages and does not log provider body', async () => {
  const { d1, raw, close } = createTestDb();
  seedToken({ d1 });
  const landingCalls: number[] = [];
  const fetchMock = ga4Mock(offset => {
    landingCalls.push(offset);
    if (offset === 0) return jsonResponse({ rows: landingRows(0, 200), rowCount: 203 });
    return new Response('provider-secret-detail', { status: 400 });
  });
  const consoleMock = captureConsole();
  try {
    const result = await runGa4Job(createEnv(d1, { GA4_PROPERTY_ID: '12345' }));
    assert.deepEqual(landingCalls, [0, 200]);
    assert.equal((raw.prepare('SELECT COUNT(*) c FROM ga4_landing_pages').get() as any).c, 200);
    assert.equal(typeof result, 'object');
    assert.equal(result.records, 208); // 8 zero daily metrics + 200 landing rows
    assert.equal(result.status, 'partial');
    assert.ok(result.message.includes('landing pages'));
    assert.ok(consoleMock.errors.some(e => e.includes('GA4 landing pages error')));
    assert.ok(!consoleMock.errors.join('\n').includes('provider-secret-detail'));
  } finally {
    consoleMock.restore();
    fetchMock.restore();
    close();
  }
});

test('B6: averageSessionDuration is stored in avg_session_duration with correct value', async () => {
  const { d1, raw, close } = createTestDb();
  seedToken({ d1 });
  const fetchMock = ga4Mock(() => jsonResponse({ rows: landingRows(0, 1), rowCount: 1 }));
  try {
    await runGa4Job(createEnv(d1, { GA4_PROPERTY_ID: '12345' }));
    const row = raw.prepare('SELECT landing_page, avg_session_duration FROM ga4_landing_pages').get() as any;
    assert.equal(row.landing_page, '/page-0');
    assert.equal(row.avg_session_duration, 12.5);
    const cols = raw.prepare('PRAGMA table_info(ga4_landing_pages)').all() as any[];
    assert.ok(cols.some(c => c.name === 'avg_session_duration'));
    assert.ok(!cols.some(c => c.name === 'avg_engagement_time'));
  } finally {
    fetchMock.restore();
    close();
  }
});

test('B6: missing GA4_PROPERTY_ID is blocked', async () => {
  const { d1, close } = createTestDb();
  try {
    await assert.rejects(
      () => runGa4Job(createEnv(d1)),
      (e: any) => e.code === 'BLOCKED' && /GA4_PROPERTY_ID/.test(e.message)
    );
  } finally {
    close();
  }
});
