import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pruneGscSitemaps } from '../src/jobs/gsc';
import { alertAuthFailure } from '../src/jobs/bing';
import { createTestDb, createEnv } from './helpers.ts';

const DAY = 24 * 60 * 60 * 1000;

test('D1 retention: removes only gsc_sitemaps rows older than 30 days, boundary text-safe and repeat-safe', async () => {
  const { d1, raw, close } = createTestDb();
  try {
    const now = Date.parse('2026-12-17T12:00:00.000Z');
    const insert = raw.prepare('INSERT INTO gsc_sitemaps (recorded_at, sitemap_url) VALUES (?, ?)');
    insert.run(new Date(now - 30 * DAY - 1000).toISOString(), 'old');
    insert.run(new Date(now - 30 * DAY).toISOString(), 'boundary');
    insert.run(new Date(now - 30 * DAY + 1000).toISOString(), 'recent');
    insert.run(new Date(now - 29 * DAY).toISOString(), 'newer');
    raw.prepare("INSERT INTO alerts (created_at, severity, category, title, message) VALUES (?, 'info', 'x', 'keep', 'keep')")
      .run(new Date(now - 365 * DAY).toISOString());

    const env = createEnv(d1);
    await pruneGscSitemaps(env, now);
    const remaining = (raw.prepare('SELECT sitemap_url FROM gsc_sitemaps ORDER BY sitemap_url').all() as any[])
      .map(r => r.sitemap_url);
    assert.deepEqual(remaining, ['boundary', 'newer', 'recent']);
    assert.equal((raw.prepare('SELECT COUNT(*) c FROM alerts').get() as any).c, 1);

    await pruneGscSitemaps(env, now); // repeat is safe
    assert.equal((raw.prepare('SELECT COUNT(*) c FROM gsc_sitemaps').get() as any).c, 3);
  } finally {
    close();
  }
});

function alertCount(raw: any): number {
  return (raw.prepare('SELECT COUNT(*) c FROM alerts').get() as any).c;
}

function seedAlert(raw: any, createdAt: string) {
  raw.prepare(
    "INSERT INTO alerts (created_at, severity, category, title, message, resolved) VALUES (?, 'critical', 'bing', 'Bing API authentication failed', 'existing', 0)"
  ).run(createdAt);
}

test('Bing alerts: one-hour dedup boundary (before, at, after), day rollover, and concurrent calls', async () => {
  const now = Date.parse('2026-12-17T12:00:00.000Z');

  // Concurrent calls on an empty table create one alert.
  {
    const { d1, raw, close } = createTestDb();
    try {
      const env = createEnv(d1);
      await Promise.all([
        alertAuthFailure(env, 'GetSiteInfo', now),
        alertAuthFailure(env, 'GetFeeds', now),
      ]);
      assert.equal(alertCount(raw), 1);
    } finally {
      close();
    }
  }

  // Before the one-hour boundary: still deduplicated.
  {
    const { d1, raw, close } = createTestDb();
    try {
      const env = createEnv(d1);
      seedAlert(raw, new Date(now - 3600_000 + 1000).toISOString());
      await alertAuthFailure(env, 'GetSiteInfo', now);
      assert.equal(alertCount(raw), 1);
    } finally {
      close();
    }
  }

  // Exactly at the boundary: old alert is outside the window, new alert allowed.
  {
    const { d1, raw, close } = createTestDb();
    try {
      const env = createEnv(d1);
      seedAlert(raw, new Date(now - 3600_000).toISOString());
      await alertAuthFailure(env, 'GetSiteInfo', now);
      assert.equal(alertCount(raw), 2);
    } finally {
      close();
    }
  }

  // After the boundary: new alert allowed.
  {
    const { d1, raw, close } = createTestDb();
    try {
      const env = createEnv(d1);
      seedAlert(raw, new Date(now - 3600_000 - 1000).toISOString());
      await alertAuthFailure(env, 'GetSiteInfo', now);
      assert.equal(alertCount(raw), 2);
    } finally {
      close();
    }
  }

  // UTC date rollover: 45 minutes apart is deduplicated, 61 minutes apart is allowed.
  {
    const { d1, raw, close } = createTestDb();
    try {
      const env = createEnv(d1);
      seedAlert(raw, '2026-12-17T23:45:00.000Z');
      await alertAuthFailure(env, 'GetSiteInfo', Date.parse('2026-12-18T00:30:00.000Z'));
      assert.equal(alertCount(raw), 1);

      raw.prepare('DELETE FROM alerts').run();
      seedAlert(raw, '2026-12-17T23:30:00.000Z');
      await alertAuthFailure(env, 'GetSiteInfo', Date.parse('2026-12-18T00:31:00.000Z'));
      assert.equal(alertCount(raw), 2);
    } finally {
      close();
    }
  }
});
