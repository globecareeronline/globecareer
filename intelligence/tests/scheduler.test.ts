import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runJob, defaultSteps } from '../src/scheduler';
import { JobBlockedError } from '../src/errors';
import { createTestDb, createEnv, captureConsole } from './helpers.ts';

function executionRows(raw: any) {
  return raw.prepare('SELECT * FROM execution_log ORDER BY id').all() as any[];
}

test('scheduler: successful job updates the single running row to success', async () => {
  const { d1, raw, close } = createTestDb();
  try {
    const env = createEnv(d1);
    await runJob('daily', env, [
      ['first', async () => 5],
      ['second', async () => 3],
    ]);
    const rows = executionRows(raw);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].job_name, 'daily');
    assert.equal(rows[0].status, 'success');
    assert.equal(rows[0].records_processed, 8);
    assert.ok(rows[0].finished_at);
    assert.equal((raw.prepare('SELECT COUNT(*) c FROM alerts').get() as any).c, 0);
  } finally {
    close();
  }
});

test('scheduler: completed partial job stays partial when warning alert insert fails', async () => {
  const { d1, raw, close } = createTestDb({
    beforeRun: sql => {
      if (sql.includes('INSERT INTO alerts')) throw new Error('alert store unavailable');
    },
  });
  const consoleMock = captureConsole();
  try {
    const env = createEnv(d1);
    await runJob('daily', env, [
      ['ok', async () => 2],
      ['bad', async () => { throw new Error('step failed'); }],
    ]);
    const rows = executionRows(raw);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].status, 'partial');
    assert.equal(rows[0].records_processed, 2);
    assert.ok(rows[0].error_message.includes('bad: step failed'));
    assert.equal((raw.prepare('SELECT COUNT(*) c FROM alerts').get() as any).c, 0);
    assert.ok(consoleMock.errors.some(e => e.includes('Scheduler alert delivery failed')));
  } finally {
    consoleMock.restore();
    close();
  }
});

test('scheduler: actual job failure is recorded as failed and raises a critical alert', async () => {
  const { d1, raw, close } = createTestDb();
  try {
    const env = createEnv(d1);
    await runJob('daily', env, [
      ['only', async () => { throw new Error('boom'); }],
    ]);
    const rows = executionRows(raw);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].status, 'failed');
    assert.equal(rows[0].records_processed, 0);
    assert.ok(rows[0].error_message.includes('only: boom'));
    const alerts = raw.prepare('SELECT * FROM alerts').all() as any[];
    assert.equal(alerts.length, 1);
    assert.equal(alerts[0].severity, 'critical');
    assert.equal(alerts[0].title, 'daily job failed');
  } finally {
    close();
  }
});

test('scheduler: successful job is not changed to failed if an alert insert would fail', async () => {
  const { d1, raw, close } = createTestDb({
    beforeRun: sql => {
      if (sql.includes('INSERT INTO alerts')) throw new Error('alert store unavailable');
    },
  });
  try {
    const env = createEnv(d1);
    await runJob('daily', env, [['ok', async () => 1]]);
    const rows = executionRows(raw);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].status, 'success');
    assert.equal(rows[0].records_processed, 1);
  } finally {
    close();
  }
});

test('scheduler: same-day stale running row is cleaned and does not block a new run', async () => {
  const { d1, raw, close } = createTestDb();
  try {
    const staleAt = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    raw.prepare(
      "INSERT INTO execution_log (job_name, started_at, status, records_processed, error_message) VALUES ('daily', ?, 'running', 0, '')"
    ).run(staleAt);
    await runJob('daily', createEnv(d1), [['ok', async () => 1]]);
    const rows = executionRows(raw);
    assert.equal(rows.length, 2);
    assert.equal(rows[0].status, 'failed');
    assert.ok(rows[0].error_message.includes('Timed out'));
    assert.equal(rows[1].status, 'success');
  } finally {
    close();
  }
});

test('scheduler: a recent running row blocks a concurrent run', async () => {
  const { d1, raw, close } = createTestDb();
  try {
    raw.prepare(
      "INSERT INTO execution_log (job_name, started_at, status, records_processed, error_message) VALUES ('daily', ?, 'running', 0, '')"
    ).run(new Date(Date.now() - 5 * 60 * 1000).toISOString());
    let called = false;
    await runJob('daily', createEnv(d1), [['ok', async () => { called = true; return 1; }]]);
    assert.equal(called, false);
    assert.equal(executionRows(raw).length, 1);
  } finally {
    close();
  }
});

test('scheduler: all blocked steps produce blocked status and a warning alert', async () => {
  const { d1, raw, close } = createTestDb();
  try {
    await runJob('daily', createEnv(d1), [
      ['gsc', async () => { throw new JobBlockedError('GOOGLE_REFRESH_TOKEN not configured'); }],
      ['bing', async () => { throw new JobBlockedError('BING_API_KEY not configured'); }],
    ]);
    const rows = executionRows(raw);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].status, 'blocked');
    assert.ok(rows[0].error_message.includes('gsc: GOOGLE_REFRESH_TOKEN not configured'));
    assert.ok(rows[0].error_message.includes('bing: BING_API_KEY not configured'));
    const alerts = raw.prepare('SELECT * FROM alerts').all() as any[];
    assert.equal(alerts.length, 1);
    assert.equal(alerts[0].severity, 'warning');
    assert.equal(alerts[0].title, 'daily job blocked');
  } finally {
    close();
  }
});

test('scheduler: mixed success and blocked steps produce partial status with records', async () => {
  const { d1, raw, close } = createTestDb();
  try {
    await runJob('daily', createEnv(d1), [
      ['ok', async () => 2],
      ['blocked', async () => { throw new JobBlockedError('BING_API_KEY not configured'); }],
    ]);
    const rows = executionRows(raw);
    assert.equal(rows[0].status, 'partial');
    assert.equal(rows[0].records_processed, 2);
    assert.ok(rows[0].error_message.includes('blocked: BING_API_KEY not configured'));
  } finally {
    close();
  }
});

test('scheduler: a step returning partial is recorded as partial and blocks its dependants', async () => {
  const { d1, raw, close } = createTestDb();
  try {
    let dependentCalled = false;
    await runJob('daily', createEnv(d1), [
      ['gsc', async () => ({ records: 4, status: 'partial', message: 'sitemaps down' })],
      ['opportunities', async () => { dependentCalled = true; return 1; }, { dependsOn: ['gsc'] }],
    ]);
    assert.equal(dependentCalled, false);
    const row = executionRows(raw)[0];
    assert.equal(row.status, 'partial');
    assert.equal(row.records_processed, 4);
    assert.ok(row.error_message.includes('opportunities: blocked by dependency: gsc'));
  } finally {
    close();
  }
});

test('scheduler: dependent step runs when all dependencies succeed', async () => {
  const { d1, raw, close } = createTestDb();
  try {
    let dependentCalled = false;
    await runJob('daily', createEnv(d1), [
      ['gsc', async () => 1],
      ['opportunities', async () => { dependentCalled = true; return 2; }, { dependsOn: ['gsc'] }],
    ]);
    assert.equal(dependentCalled, true);
    const row = executionRows(raw)[0];
    assert.equal(row.status, 'success');
    assert.equal(row.records_processed, 3);
  } finally {
    close();
  }
});

test('scheduler: default steps recompute opportunities daily and include PSI/CrUX only outside daily', () => {
  const daily = defaultSteps('daily');
  const weekly = defaultSteps('weekly');
  const monthly = defaultSteps('monthly');
  assert.ok(daily.some(([name]) => name === 'opportunities'));
  assert.ok(!daily.some(([name]) => name === 'psi'));
  assert.ok(weekly.some(([name]) => name === 'psi'));
  assert.ok(weekly.some(([name]) => name === 'crux'));
  assert.ok(monthly.some(([name]) => name === 'opportunities'));
  const dailyOpp = daily.find(([name]) => name === 'opportunities')!;
  assert.deepEqual(dailyOpp[2]?.dependsOn, ['gsc']);
  const weeklyOpp = weekly.find(([name]) => name === 'opportunities')!;
  assert.deepEqual(weeklyOpp[2]?.dependsOn, ['gsc', 'psi']);
});
