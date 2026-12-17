import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runOpportunitiesJob } from '../src/jobs/opportunities';
import { createTestDb, createEnv } from './helpers.ts';

function dateAgo(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
}

test('Opportunities: full replace is idempotent and covers every produced type', async () => {
  const { d1, raw, close } = createTestDb();
  try {
    const today = dateAgo(0);
    const insertGsc = raw.prepare(
      'INSERT INTO gsc_daily (date, query, page, clicks, impressions, ctr, position, device, country) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    insertGsc.run(today, 'q', 'https://globecareer.online/a', 1, 200, 0.005, 5, 'DESKTOP', 'usa');
    insertGsc.run(dateAgo(10), 'q2', 'https://globecareer.online/b', 10, 100, 0.1, 5, 'DESKTOP', 'usa');
    insertGsc.run(dateAgo(2), 'q2', 'https://globecareer.online/b', 1, 100, 0.01, 8, 'DESKTOP', 'usa');
    raw.prepare(
      'INSERT INTO psi_results (url, tested_at, strategy, performance_score, lcp, cls, tbt, raw_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run('https://globecareer.online/a', new Date().toISOString(), 'mobile', 30, 5000, 0.2, 300, '{}');
    raw.prepare(
      'INSERT INTO ga4_landing_pages (date, landing_page, sessions, users, new_users, engaged_sessions, engagement_rate, avg_session_duration, views) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(today, '/c', 20, 15, 5, 5, 0.2, 30, 40);
    raw.prepare(
      "INSERT INTO opportunities (computed_at, type, url, metric_value, detail, priority) VALUES (?, 'striking_distance', '/legacy', 1, 'old', 'low')"
    ).run(new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString());

    const env = createEnv(d1);
    const first = await runOpportunitiesJob(env);
    const rowsAfterFirst = raw.prepare('SELECT type, url FROM opportunities ORDER BY type, url').all() as any[];
    assert.equal(first, 4);
    assert.equal(rowsAfterFirst.length, 4);
    assert.equal(rowsAfterFirst.some(r => r.type === 'striking_distance'), false);
    assert.ok(rowsAfterFirst.some(r => r.type === 'high_impressions_low_ctr'));
    assert.ok(rowsAfterFirst.some(r => r.type === 'traffic_loss'));
    assert.ok(rowsAfterFirst.some(r => r.type === 'poor_cwv'));
    assert.ok(rowsAfterFirst.some(r => r.type === 'weak_engagement'));

    const second = await runOpportunitiesJob(env);
    assert.equal(second, 4);
    const rowsAfterSecond = raw.prepare('SELECT type, url FROM opportunities ORDER BY type, url').all() as any[];
    assert.deepEqual(rowsAfterSecond, rowsAfterFirst);
  } finally {
    close();
  }
});
