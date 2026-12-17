// Google PageSpeed Insights data collection

import type { Env } from '../index';
import { fetchWithRetry } from '../google-auth';
import { JobBlockedError } from '../errors';

const PSI_API = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed';

const PRIORITY_URLS = [
  'https://globecareer.online/',
  'https://globecareer.online/ats-checker',
  'https://globecareer.online/resume-builder',
  'https://globecareer.online/cover-letter-builder',
  'https://globecareer.online/blog',
  'https://globecareer.online/country/us',
  'https://globecareer.online/country/uk',
  'https://globecareer.online/resume-examples',
  'https://globecareer.online/interview-prep',
];

export async function runPsiJob(env: Env): Promise<number | { records: number; status: 'partial'; message: string }> {
  if (!env.GOOGLE_API_KEY) {
    throw new JobBlockedError('GOOGLE_API_KEY not configured. PSI requires a Google API key.');
  }
  let records = 0;
  let successes = 0;
  const errors: string[] = [];

  for (const url of PRIORITY_URLS) {
    for (const strategy of ['mobile', 'desktop']) {
      try {
        const params = new URLSearchParams({
          url,
          strategy,
          key: env.GOOGLE_API_KEY,
        });
        // Add categories
        const fullUrl = `${PSI_API}?${params.toString()}&category=performance&category=accessibility&category=best-practices&category=seo`;

        const res = await fetchWithRetry(fullUrl);
        if (!res.ok) {
          console.error(`PSI ${res.status} for ${url} ${strategy}`);
          errors.push(`${url} ${strategy}: HTTP ${res.status}`);
          continue;
        }
        const data = await res.json() as any;
        const lr = data.lighthouseResult;
        if (!lr) {
          errors.push(`${url} ${strategy}: missing lighthouseResult`);
          continue;
        }

        const cats = lr.categories || {};
        const audits = lr.audits || {};

        const testDate = new Date().toISOString().split('T')[0];

        // Idempotent: delete existing record for same url+strategy+date
        await env.DB.prepare(
          "DELETE FROM psi_results WHERE url = ? AND strategy = ? AND date(tested_at) = ?"
        ).bind(url, strategy, testDate).run();

        await env.DB.prepare(
          `INSERT INTO psi_results (url, tested_at, strategy, performance_score, accessibility_score, best_practices_score, seo_score, fcp, lcp, speed_index, tbt, cls, tti, raw_json)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          url, new Date().toISOString(), strategy,
          Math.round((cats.performance?.score || 0) * 100),
          Math.round((cats.accessibility?.score || 0) * 100),
          Math.round((cats['best-practices']?.score || 0) * 100),
          Math.round((cats.seo?.score || 0) * 100),
          audits['first-contentful-paint']?.numericValue || null,
          audits['largest-contentful-paint']?.numericValue || null,
          audits['speed-index']?.numericValue || null,
          audits['total-blocking-time']?.numericValue || null,
          audits['cumulative-layout-shift']?.numericValue || null,
          audits['interactive']?.numericValue || null,
          JSON.stringify({ opportunities: Object.keys(audits).filter(k => audits[k]?.score !== null && audits[k]?.score < 1).slice(0, 10) })
        ).run();
        records++;
        successes++;
      } catch (e: any) {
        const message = e instanceof Error ? e.message : 'request failed';
        console.error(`PSI error for ${url}:`, message);
        errors.push(`${url} ${strategy}: ${message}`);
      }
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
