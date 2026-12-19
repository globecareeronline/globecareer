import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runBingJob } from '../src/jobs/bing';
import { runPsiJob } from '../src/jobs/psi';
import { runCruxJob } from '../src/jobs/crux';
import { fetchWithRetry } from '../src/google-auth';
import { createTestDb, createEnv, mockFetch, jsonResponse, captureConsole } from './helpers.ts';

test('Providers: Bing, PSI and CrUX report blocked when required configuration is missing', async () => {
  const { d1, close } = createTestDb();
  try {
    const env = createEnv(d1);
    await assert.rejects(() => runBingJob(env), (e: any) => e.code === 'BLOCKED' && /BING_API_KEY/.test(e.message));
    await assert.rejects(() => runPsiJob(env), (e: any) => e.code === 'BLOCKED' && /GOOGLE_API_KEY/.test(e.message));
    await assert.rejects(() => runCruxJob(env), (e: any) => e.code === 'BLOCKED' && /GOOGLE_API_KEY/.test(e.message));
  } finally {
    close();
  }
});

test('Bing: uses SITE_URL with trailing slash and reports partial success on one failed endpoint', async () => {
  const { d1, raw, close } = createTestDb();
  const fetchMock = mockFetch(call => {
    const u = new URL(call.url);
    if (u.pathname.endsWith('/GetUserSites')) return jsonResponse({ message: 'unauthorized' }, 401);
    if (u.pathname.endsWith('/GetFeeds')) return jsonResponse({ d: [] });
    return jsonResponse({ d: { ok: true } });
  });
  const consoleMock = captureConsole();
  try {
    const env = createEnv(d1, { BING_API_KEY: 'test-bing-key', SITE_URL: 'https://globecareer.online' });
    const result = await runBingJob(env);
    assert.equal(typeof result, 'object');
    assert.equal(result.status, 'partial');
    assert.equal(result.records, 3); // site info, crawl stats, url traffic
    assert.ok(result.message.includes('GetUserSites'));
    assert.ok(result.message.includes('HTTP 401'));
    assert.ok(!result.message.includes('test-bing-key'));

    const sites = fetchMock.calls
      .map(c => new URL(c.url))
      .filter(u => u.searchParams.has('siteUrl'))
      .map(u => u.searchParams.get('siteUrl'));
    assert.ok(sites.length >= 4);
    assert.ok(sites.every(s => s === 'https://globecareer.online/'));

    const alerts = raw.prepare('SELECT * FROM alerts').all() as any[];
    assert.equal(alerts.length, 1);
    assert.equal(alerts[0].category, 'bing');
    assert.equal(alerts[0].severity, 'critical');
  } finally {
    consoleMock.restore();
    fetchMock.restore();
    close();
  }
});

test('Bing: all endpoints failing throws instead of reporting success', async () => {
  const { d1, raw, close } = createTestDb();
  const fetchMock = mockFetch(() => jsonResponse({ message: 'forbidden' }, 403));
  const consoleMock = captureConsole();
  try {
    const env = createEnv(d1, { BING_API_KEY: 'test-bing-key' });
    await assert.rejects(() => runBingJob(env), /GetSiteInfo/);
    const alerts = raw.prepare('SELECT * FROM alerts').all() as any[];
    assert.ok(alerts.some(a => a.category === 'bing'));
  } finally {
    consoleMock.restore();
    fetchMock.restore();
    close();
  }
});

test('Retry: exhausted retries return the final response instead of throwing a generic error', async () => {
  const fetchMock = mockFetch(() => new Response('rate limited', { status: 429, headers: { 'Retry-After': '0' } }));
  try {
    const res = await fetchWithRetry('https://example.test/api', {}, 0);
    assert.equal(res.status, 429);
  } finally {
    fetchMock.restore();
  }
});
