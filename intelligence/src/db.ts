// D1 database helpers

import type { Env } from './index';

export async function beginExecution(
  env: Env,
  jobName: string,
  startedAt: string,
  staleCutoff: string
): Promise<number | null> {
  // Atomic conditional insert: only one running row per job can be created
  // while a non-stale row exists. SQLite serialises the writes.
  const res = await env.DB.prepare(
    `INSERT INTO execution_log (job_name, started_at, status, records_processed, error_message)
     SELECT ?, ?, 'running', 0, ''
     WHERE NOT EXISTS (
       SELECT 1 FROM execution_log
       WHERE job_name = ? AND status = 'running' AND started_at > ?
     )`
  ).bind(jobName, startedAt, jobName, staleCutoff).run() as any;
  if (!res?.meta?.changes) return null;
  return res.meta.last_row_id || null;
}

export async function logExecution(
  env: Env,
  jobName: string,
  startedAt: string,
  status: string,
  records = 0,
  error = '',
  existingId?: number
): Promise<number> {
  if (existingId) {
    await env.DB.prepare(
      'UPDATE execution_log SET finished_at=?, status=?, records_processed=?, error_message=? WHERE id=?'
    ).bind(new Date().toISOString(), status, records, error, existingId).run();
    return existingId;
  }
  const res = await env.DB.prepare(
    'INSERT INTO execution_log (job_name, started_at, status, records_processed, error_message) VALUES (?, ?, ?, ?, ?)'
  ).bind(jobName, startedAt, status, records, error).run();
  return (res as any).meta?.last_row_id || 0;
}

export async function createAlert(env: Env, severity: string, category: string, title: string, message: string): Promise<void> {
  await env.DB.prepare(
    'INSERT INTO alerts (created_at, severity, category, title, message) VALUES (?, ?, ?, ?, ?)'
  ).bind(new Date().toISOString(), severity, category, title, message).run();
}
