// Cron scheduler - orchestrates all data collection jobs

import type { Env } from './index';
import { runGscJob } from './jobs/gsc';
import { runGa4Job } from './jobs/ga4';
import { runPsiJob } from './jobs/psi';
import { runCruxJob } from './jobs/crux';
import { runBingJob } from './jobs/bing';
import { runIndexingJob } from './jobs/indexing';
import { runOpportunitiesJob } from './jobs/opportunities';
import { createAlert, beginExecution, logExecution } from './db';
import { populateUrlInventory } from './jobs/url-inventory';
import { validateJobName, isoTimeBefore } from './utils';
import { isJobBlockedError } from './errors';

const STALE_JOB_MS = 10 * 60 * 1000;

export type StepStatus = 'success' | 'partial' | 'blocked' | 'failed';
export type JobRunStatus = 'success' | 'partial' | 'blocked' | 'failed';

export interface StepOutcome {
  records: number;
  status: StepStatus;
  message?: string;
}

export type JobRunResult = number | StepOutcome;
export type JobStep = [name: string, run: (env: Env) => Promise<JobRunResult>, options?: StepOptions];

export interface StepOptions {
  dependsOn?: string[];
}

export async function cleanupStaleExecutions(env: Env, nowMs = Date.now()): Promise<void> {
  const now = new Date(nowMs).toISOString();
  const staleCutoff = isoTimeBefore(STALE_JOB_MS, nowMs);
  // Mark executions stuck in 'running' for more than 10 minutes as failed.
  await env.DB.prepare(
    "UPDATE execution_log SET status='failed', finished_at=?, error_message='Timed out (stale running job)' WHERE status='running' AND started_at < ?"
  ).bind(now, staleCutoff).run();
  // Clean up expired sessions.
  await env.DB.prepare('DELETE FROM dashboard_sessions WHERE expires_at < ?').bind(now).run();
  // Clean up expired oauth states.
  await env.DB.prepare('DELETE FROM oauth_states WHERE expires_at < ?').bind(now).run();
}

export function defaultSteps(jobName: string): JobStep[] {
  const steps: JobStep[] = [
    ['url_inventory', populateUrlInventory],
    ['gsc', runGscJob],
    ['ga4', runGa4Job],
    ['bing', runBingJob],
    ['indexing', runIndexingJob],
  ];
  if (jobName !== 'daily') steps.push(['psi', runPsiJob], ['crux', runCruxJob]);
  // Opportunities need valid GSC data. PSI is needed for CWV opportunities on non-daily runs.
  // GA4 is optional: when blocked, only the GA4-based opportunity type is absent.
  const opportunityDeps = ['gsc'];
  if (jobName !== 'daily') opportunityDeps.push('psi');
  steps.push(['opportunities', runOpportunitiesJob, { dependsOn: opportunityDeps }]);
  return steps;
}

async function sendAlertSafely(env: Env, severity: string, title: string, message: string): Promise<void> {
  try {
    await createAlert(env, severity, 'scheduler', title, message);
  } catch (e: any) {
    // Alert delivery must never change the recorded job outcome.
    console.error('Scheduler alert delivery failed:', e.message);
  }
}

function normalizeStepResult(result: JobRunResult): StepOutcome {
  if (typeof result === 'number') {
    return { records: Number.isFinite(result) ? result : 0, status: 'success' };
  }
  if (result && typeof result === 'object') {
    const records = typeof result.records === 'number' && Number.isFinite(result.records) ? result.records : 0;
    const status = result.status === 'partial' || result.status === 'blocked' ? result.status : 'success';
    return { records, status, message: result.message };
  }
  return { records: 0, status: 'success' };
}

function summarizeOutcomes(outcomes: StepOutcome[]): JobRunStatus {
  if (outcomes.length === 0) return 'success';
  const statuses = outcomes.map(o => o.status);
  if (statuses.every(s => s === 'success')) return 'success';
  if (statuses.every(s => s === 'blocked')) return 'blocked';
  if (statuses.every(s => s === 'failed' || s === 'blocked')) return 'failed';
  return 'partial';
}

export async function runJob(jobName: string, env: Env, stepsOverride?: JobStep[]): Promise<void> {
  if (!validateJobName(jobName)) {
    console.error(`Invalid job name: ${jobName}`);
    return;
  }

  await cleanupStaleExecutions(env);

  const startedAt = new Date().toISOString();
  const staleCutoff = isoTimeBefore(STALE_JOB_MS);
  const executionId = await beginExecution(env, jobName, startedAt, staleCutoff);
  if (executionId === null) {
    console.log(`Job ${jobName} already running. Skipping.`);
    return;
  }

  const steps = stepsOverride ?? defaultSteps(jobName);

  let totalRecords = 0;
  let finalized = false;
  const outcomes = new Map<string, StepOutcome>();
  const messages: string[] = [];

  try {
    for (const [name, run, options] of steps) {
      const blockers = (options?.dependsOn ?? []).filter(dep => outcomes.get(dep)?.status !== 'success');
      if (blockers.length > 0) {
        const message = `blocked by dependency: ${blockers.join(', ')}`;
        outcomes.set(name, { records: 0, status: 'blocked', message });
        messages.push(`${name}: ${message}`);
        continue;
      }

      try {
        const outcome = normalizeStepResult(await run(env));
        outcomes.set(name, outcome);
        totalRecords += outcome.records;
        if (outcome.status !== 'success' || outcome.message) {
          messages.push(`${name}: ${outcome.message || outcome.status}`);
        }
      } catch (e: any) {
        if (isJobBlockedError(e)) {
          const outcome: StepOutcome = { records: 0, status: 'blocked', message: e.message };
          outcomes.set(name, outcome);
          messages.push(`${name}: ${e.message}`);
        } else {
          const outcome = { records: 0, status: 'failed' as const, message: e.message };
          outcomes.set(name, outcome);
          messages.push(`${name}: ${e.message}`);
        }
      }
    }

    const status = summarizeOutcomes([...outcomes.values()]);
    const errorMessage = messages.join('; ');
    await logExecution(env, jobName, startedAt, status, totalRecords, errorMessage, executionId);
    finalized = true;

    if (status !== 'success') {
      await sendAlertSafely(
        env,
        status === 'failed' ? 'critical' : 'warning',
        `${jobName} job ${status}`,
        errorMessage || status
      );
    }
  } catch (e: any) {
    console.error(`Scheduler error for ${jobName}:`, e.message);
    if (!finalized) {
      try {
        await logExecution(env, jobName, startedAt, 'failed', totalRecords, e.message, executionId);
      } catch (logErr: any) {
        console.error('Failed to record scheduler failure:', logErr.message);
      }
      await sendAlertSafely(env, 'critical', `${jobName} job failed`, e.message);
    }
  }
}

export async function handleScheduled(event: ScheduledEvent, env: Env): Promise<void> {
  const cron = event.cron;
  let jobName = 'daily';
  if (cron === '0 4 * * 1') jobName = 'weekly';
  else if (cron === '0 6 1 * *') jobName = 'monthly';
  await runJob(jobName, env);
}
