// Google Search Console data collection

import type { Env } from '../index';
import { getGoogleAccessToken, googleFetch } from '../google-auth';
import { isoTimeBefore } from '../utils';
import { JobBlockedError } from '../errors';

const GSC_API = 'https://www.googleapis.com/webmasters/v3';
const SEARCH_ANALYTICS = 'https://searchconsole.googleapis.com/webmasters/v3';
const SITEMAP_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

export async function pruneGscSitemaps(env: Env, nowMs = Date.now()): Promise<void> {
  const cutoff = isoTimeBefore(SITEMAP_RETENTION_MS, nowMs);
  await env.DB.prepare('DELETE FROM gsc_sitemaps WHERE recorded_at < ?').bind(cutoff).run();
}

export async function runGscJob(env: Env): Promise<number | { records: number; status: 'partial'; message: string }> {
  if (!env.GSC_PROPERTY) {
    throw new JobBlockedError('GSC_PROPERTY not configured.');
  }
  const token = await getGoogleAccessToken(env);
  const property = encodeURIComponent(env.GSC_PROPERTY);
  let records = 0;
  let sectionsSucceeded = 0;
  const errors: string[] = [];

  // 1. Sitemap status
  try {
    const sitemaps = await googleFetch(`${GSC_API}/sites/${property}/sitemaps`, token);
    if (sitemaps.sitemap) {
      for (const sm of sitemaps.sitemap) {
        await env.DB.prepare(
          `INSERT INTO gsc_sitemaps (recorded_at, sitemap_url, type, last_submitted, last_downloaded, errors, warnings, urls_submitted, urls_indexed, is_pending)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          new Date().toISOString(), sm.path, sm.type || 'sitemap',
          sm.lastSubmitted || null, sm.lastDownloaded || null,
          sm.errors || 0, sm.warnings || 0,
          sm.contents?.[0]?.submitted || null,
          sm.contents?.[0]?.indexed || null,
          sm.isPending ? 1 : 0
        ).run();
        records++;
      }
    }
    sectionsSucceeded++;
  } catch (e: any) {
    console.error('GSC sitemaps error:', e.message);
    errors.push(`sitemaps: ${e.message}`);
  }

  // 2. Search analytics (last 3 days to be safe with data delay)
  const endDate = new Date();
  endDate.setUTCDate(endDate.getUTCDate() - 3);
  const startDate = new Date(endDate);
  startDate.setUTCDate(startDate.getUTCDate() - 7);

  const fmt = (d: Date) => d.toISOString().split('T')[0];

  try {
    let startRow = 0;
    const rowLimit = 5000;
    let hasMore = true;
    while (hasMore) {
      const body = {
        startDate: fmt(startDate),
        endDate: fmt(endDate),
        dimensions: ['date', 'query', 'page', 'device', 'country'],
        rowLimit,
        startRow,
        dataState: 'final',
      };
      const res = await googleFetch(
        `${SEARCH_ANALYTICS}/sites/${property}/searchAnalytics/query`,
        token,
        { method: 'POST', body: JSON.stringify(body) }
      );

      if (res.rows && res.rows.length > 0) {
        for (const row of res.rows) {
          const dims = row.keys || [];
          const rowDate = dims[0] || '';
          if (!/^\d{4}-\d{2}-\d{2}$/.test(rowDate)) {
            throw new Error('Search analytics row is missing a valid date dimension');
          }
          await env.DB.prepare(
            `INSERT INTO gsc_daily (date, query, page, clicks, impressions, ctr, position, device, country)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(date, query, page, device, country) DO UPDATE SET
               clicks=excluded.clicks, impressions=excluded.impressions,
               ctr=excluded.ctr, position=excluded.position`
          ).bind(
            rowDate, dims[1] || '', dims[2] || '', row.clicks || 0,
            row.impressions || 0, row.ctr || 0, row.position || 0,
            dims[3] || '', dims[4] || ''
          ).run();
          records++;
        }
        startRow += res.rows.length;
        hasMore = res.rows.length === rowLimit;
      } else {
        hasMore = false;
      }
    }
    sectionsSucceeded++;
  } catch (e: any) {
    console.error('GSC search analytics error:', e.message);
    errors.push(`search analytics: ${e.message}`);
  }

  // Retention: keep 30 days of sitemap history (not a provider data section)
  try {
    await pruneGscSitemaps(env);
  } catch (e: any) {
    console.error('GSC sitemaps retention error:', e.message);
    errors.push(`sitemap retention: ${e.message}`);
  }

  if (errors.length > 0) {
    if (sectionsSucceeded === 0) {
      throw new Error(errors.join('; '));
    }
    return { records, status: 'partial', message: errors.join('; ') };
  }
  return records;
}
