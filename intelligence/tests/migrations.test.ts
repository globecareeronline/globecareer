import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';

test('Migrations: apply cleanly, create required tables, and are safe to re-apply', () => {
  const db = new DatabaseSync(':memory:');
  const root = new URL('../migrations/', import.meta.url);
  const files = ['0001_initial.sql', '0002_remediation.sql'];
  try {
    for (let pass = 0; pass < 2; pass++) {
      for (const file of files) {
        db.exec(fs.readFileSync(new URL(file, root), 'utf8'));
      }
    }
    const tables = (db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all() as any[])
      .map(r => r.name)
      .sort();
    for (const expected of [
      'urls', 'indexing_status', 'gsc_daily', 'gsc_sitemaps', 'ga4_daily', 'ga4_landing_pages',
      'psi_results', 'crux_results', 'bing_daily', 'bing_sitemaps', 'execution_log', 'alerts',
      'oauth_tokens', 'opportunities', 'oauth_states', 'dashboard_sessions', 'dashboard_login_attempts',
    ]) {
      assert.ok(tables.includes(expected), `missing table ${expected}`);
    }
    assert.equal(tables.length, 17);

    const ga4Cols = (db.prepare('PRAGMA table_info(ga4_landing_pages)').all() as any[]).map(c => c.name);
    assert.ok(ga4Cols.includes('avg_session_duration'));
    assert.ok(!ga4Cols.includes('avg_engagement_time'));

    const gscCols = (db.prepare('PRAGMA table_info(gsc_daily)').all() as any[]).map(c => c.name);
    assert.ok(gscCols.includes('date'));
    const indexes = (db.prepare("SELECT name FROM sqlite_master WHERE type='index'").all() as any[]).map(r => r.name);
    assert.ok(indexes.includes('idx_login_attempts_ip_time'));
    assert.ok(indexes.includes('idx_dashboard_sessions_expires'));
    assert.ok(indexes.includes('idx_gsc_date'));
  } finally {
    db.close();
  }
});
