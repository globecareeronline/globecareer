// Chrome UX Report (CrUX) data collection

import type { Env } from '../index';
import { fetchWithRetry } from '../google-auth';
import { rateMetric } from '../utils';
import { JobBlockedError } from '../errors';

const CRUX_API = 'https://chromeuxreport.googleapis.com/v1/records:queryRecord';

// Origins and specific URLs to monitor
const PRIORITY_ORIGINS = ['https://globecareer.online'];
const PRIORITY_URLS = [
  'https://globecareer.online/',
  'https://globecareer.online/ats-checker',
];

export async function runCruxJob(env: Env): Promise<number | { records: number; status: 'partial'; message: string }> {
  if (!env.GOOGLE_API_KEY) {
    throw new JobBlockedError('GOOGLE_API_KEY not configured. CrUX requires a Google API key.');
  }
  let records = 0;
  let successes = 0;
  const errors: string[] = [];

  async function collectTarget(target: string, formFactor: string, isOrigin: boolean): Promise<void> {
    try {
      records += await collectCrux(env, target, formFactor, isOrigin);
      successes++;
    } catch (e: any) {
      const message = e instanceof Error ? e.message : 'request failed';
      console.error(`CrUX error for ${target} ${formFactor}:`, message);
      errors.push(`${target} ${formFactor}: ${message}`);
    }
  }

  // Collect origin-level data
  for (const origin of PRIORITY_ORIGINS) {
    for (const formFactor of ['PHONE', 'DESKTOP']) {
      await collectTarget(origin, formFactor, true);
    }
  }

  // Collect URL-level data
  for (const url of PRIORITY_URLS) {
    for (const formFactor of ['PHONE', 'DESKTOP']) {
      await collectTarget(url, formFactor, false);
    }
  }

  if (errors.length > 0) {
    if (successes === 0) {
      throw new Error(errors.join('; '));
    }
    return { records, status: 'partial', message: errors.join('; ') };
  }
  return records;
}

async function collectCrux(env: Env, target: string, formFactor: string, isOrigin: boolean): Promise<number> {
  const body: any = {
    formFactor,
    metrics: ['largest_contentful_paint', 'interaction_to_next_paint', 'cumulative_layout_shift'],
  };
  if (isOrigin) {
    body.origin = target;
  } else {
    body.url = target;
  }

  let res: Response;
  try {
    res = await fetchWithRetry(`${CRUX_API}?key=${encodeURIComponent(env.GOOGLE_API_KEY)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    console.error(`CrUX network error for ${target} ${formFactor}`);
    throw new Error('CrUX network request failed');
  }

  const recordedAt = new Date().toISOString();
  const testDate = recordedAt.split('T')[0];

  if (!res.ok) {
    if (res.status === 404) {
      // No data available — record as unavailable
      await env.DB.prepare(
        "DELETE FROM crux_results WHERE url_or_origin = ? AND form_factor = ? AND date(recorded_at) = ?"
      ).bind(target, formFactor, testDate).run();
      await env.DB.prepare(
        `INSERT INTO crux_results (url_or_origin, recorded_at, form_factor, data_available, raw_json)
         VALUES (?, ?, ?, 0, ?)`
      ).bind(target, recordedAt, formFactor, JSON.stringify({ status: res.status, message: 'No data available' })).run();
      return 1;
    }
    console.error(`CrUX ${res.status} for ${target} ${formFactor}`);
    throw new Error(`CrUX API request failed (HTTP ${res.status})`);
  }

  const data = await res.json() as any;
  const record = data.record;
  const metrics = record?.metrics || {};

  const lcp = metrics.largest_contentful_paint?.percentiles?.p75;
  const inp = metrics.interaction_to_next_paint?.percentiles?.p75;
  const cls = metrics.cumulative_layout_shift?.percentiles?.p75;

  const lcpRating = rateMetric(metrics.largest_contentful_paint);
  const inpRating = rateMetric(metrics.interaction_to_next_paint);
  const clsRating = rateMetric(metrics.cumulative_layout_shift);

  // Idempotent: delete existing record for same target+formFactor+date
  await env.DB.prepare(
    "DELETE FROM crux_results WHERE url_or_origin = ? AND form_factor = ? AND date(recorded_at) = ?"
  ).bind(target, formFactor, testDate).run();

  await env.DB.prepare(
    `INSERT INTO crux_results (url_or_origin, recorded_at, form_factor, lcp_p75, inp_p75, cls_p75, lcp_rating, inp_rating, cls_rating, data_available, raw_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
  ).bind(
    target, recordedAt, formFactor,
    lcp || null, inp || null, cls || null,
    lcpRating, inpRating, clsRating,
    JSON.stringify(metrics)
  ).run();
  return 1;
}
