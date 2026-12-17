// URL indexing status via GSC URL Inspection API

import type { Env } from '../index';
import { getGoogleAccessToken, googleFetch } from '../google-auth';
import { JobBlockedError } from '../errors';

const INSPECTION_API = 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect';

// Important URLs to inspect (subset to respect quotas)
const PRIORITY_URLS = [
  'https://globecareer.online/',
  'https://globecareer.online/ats-checker',
  'https://globecareer.online/resume-builder',
  'https://globecareer.online/blog',
  'https://globecareer.online/country/us',
  'https://globecareer.online/country/uk',
  'https://globecareer.online/resume-examples',
];

export async function runIndexingJob(env: Env): Promise<number | { records: number; status: 'partial'; message: string }> {
  if (!env.GSC_PROPERTY) {
    throw new JobBlockedError('GSC_PROPERTY not configured.');
  }
  const token = await getGoogleAccessToken(env);
  let records = 0;
  let successes = 0;
  const errors: string[] = [];

  for (const url of PRIORITY_URLS) {
    try {
      const body = {
        inspectionUrl: url,
        siteUrl: env.GSC_PROPERTY,
      };
      const res = await googleFetch(INSPECTION_API, token, {
        method: 'POST',
        body: JSON.stringify(body),
      });

      const result = res.inspectionResult || {};
      const indexStatus = result.indexStatusResult || {};

      await env.DB.prepare(
        `INSERT INTO indexing_status (url, inspected_at, coverage_state, indexing_state, page_fetch_state, robots_txt_state, google_canonical, user_canonical, last_crawl_time, verdict, raw_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        url, new Date().toISOString(),
        indexStatus.coverageState || null,
        indexStatus.indexingState || null,
        indexStatus.pageFetchState || null,
        indexStatus.robotsTxtState || null,
        indexStatus.googleCanonical || null,
        indexStatus.userCanonical || null,
        indexStatus.lastCrawlTime || null,
        result.verdict || null,
        JSON.stringify(result)
      ).run();
      records++;
      successes++;
    } catch (e: any) {
      console.error(`Indexing inspection error for ${url}:`, e.message);
      errors.push(`${url}: ${e.message}`);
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
