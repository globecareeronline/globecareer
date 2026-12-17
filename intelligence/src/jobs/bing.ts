// Bing Webmaster Tools data collection

import type { Env } from '../index';
import { fetchWithRetry } from '../google-auth';
import { JobBlockedError } from '../errors';

const BING_API = 'https://ssl.bing.com/webmaster/api.svc/json';
const AUTH_ALERT_WINDOW_MS = 60 * 60 * 1000;

export async function alertAuthFailure(env: Env, endpoint: string, nowMs = Date.now()): Promise<void> {
  const now = new Date(nowMs).toISOString();
  const cutoff = new Date(nowMs - AUTH_ALERT_WINDOW_MS).toISOString();
  try {
    // Single atomic statement: the NOT EXISTS check and the insert run together.
    await env.DB.prepare(
      `INSERT INTO alerts (created_at, severity, category, title, message)
       SELECT ?, 'critical', 'bing', 'Bing API authentication failed', ?
       WHERE NOT EXISTS (
         SELECT 1 FROM alerts
         WHERE category='bing' AND title='Bing API authentication failed'
           AND resolved=0 AND created_at > ?
       )`
    ).bind(now, `${endpoint}: HTTP 401/403`, cutoff).run();
  } catch (e: any) {
    console.error('Failed to create Bing auth alert:', e.message);
  }
}

function getSiteUrl(env: Env): string {
  const raw = (env.SITE_URL || '').trim();
  if (!raw) throw new JobBlockedError('SITE_URL not configured.');
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error('SITE_URL is invalid');
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error('SITE_URL must use http or https');
  }
  // URL.toString() adds the trailing slash, matching Bing's verified site URL form.
  return url.toString();
}

async function safeFetch(env: Env, endpoint: string, query: string): Promise<any> {
  const key = encodeURIComponent(env.BING_API_KEY || '');
  const qs = query ? `${query}&apikey=${key}` : `apikey=${key}`;
  const res = await fetchWithRetry(`${BING_API}/${endpoint}?${qs}`);
  if (res.status === 401 || res.status === 403) {
    await alertAuthFailure(env, endpoint);
    throw new Error(`Bing API authentication failed (HTTP ${res.status}) on ${endpoint}`);
  }
  if (!res.ok) {
    throw new Error(`Bing API request failed (HTTP ${res.status}) on ${endpoint}`);
  }
  return res.json();
}

async function storeMetric(env: Env, metricType: string, data: any): Promise<void> {
  await env.DB.prepare(
    'INSERT INTO bing_daily (recorded_at, metric_type, value, raw_json) VALUES (?, ?, ?, ?)'
  ).bind(new Date().toISOString(), metricType, JSON.stringify(data.d ?? data), JSON.stringify(data)).run();
}

async function storeSitemap(env: Env, feed: any, siteUrl: string): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO bing_sitemaps (recorded_at, sitemap_url, status, urls_submitted, urls_indexed, last_crawled, errors, raw_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    new Date().toISOString(),
    feed.FeedUrl || feed.feedUrl || feed.Url || `${siteUrl}sitemap.xml`,
    feed.Status || feed.status || 'unknown',
    feed.SubmittedUrlCount || feed.submittedUrlCount || feed.UrlCount || 0,
    feed.IndexedUrlCount || feed.indexedUrlCount || 0,
    feed.LastCrawled || feed.lastCrawled || null,
    JSON.stringify(feed.Errors || feed.errors || []),
    JSON.stringify(feed)
  ).run();
}

export async function runBingJob(env: Env): Promise<number | { records: number; status: 'partial'; message: string }> {
  if (!env.BING_API_KEY) {
    throw new JobBlockedError('BING_API_KEY not configured.');
  }

  const siteUrl = getSiteUrl(env);
  const site = `siteUrl=${encodeURIComponent(siteUrl)}`;
  let records = 0;
  let sectionsSucceeded = 0;
  const errors: string[] = [];

  async function section(label: string, fn: () => Promise<void>): Promise<void> {
    try {
      await fn();
      sectionsSucceeded++;
    } catch (e: any) {
      const message = e instanceof Error ? e.message : 'request failed';
      console.error(`Bing ${label} error:`, message);
      errors.push(`${label}: ${message}`);
    }
  }

  await section('GetSiteInfo', async () => {
    const siteInfo = await safeFetch(env, 'GetSiteInfo', site);
    await storeMetric(env, 'site_info', siteInfo);
    records++;
  });

  await section('GetFeeds', async () => {
    const feedsData = await safeFetch(env, 'GetFeeds', site);
    const feeds = feedsData?.d ?? feedsData;
    for (const feed of Array.isArray(feeds) ? feeds : [feeds]) {
      await storeSitemap(env, feed, siteUrl);
      records++;
    }
  });

  await section('GetCrawlStats', async () => {
    const crawlStats = await safeFetch(env, 'GetCrawlStats', site);
    await storeMetric(env, 'crawl_stats', crawlStats);
    records++;
  });

  // GetUrlTrafficInfo requires a url parameter
  await section('GetUrlTrafficInfo', async () => {
    const urlTraffic = await safeFetch(env, 'GetUrlTrafficInfo', `${site}&url=${encodeURIComponent(siteUrl)}`);
    await storeMetric(env, 'url_traffic', urlTraffic);
    records++;
  });

  await section('GetUserSites', async () => {
    const userSites = await safeFetch(env, 'GetUserSites', '');
    await storeMetric(env, 'user_sites', userSites);
    records++;
  });

  if (errors.length > 0) {
    if (sectionsSucceeded === 0) {
      throw new Error(errors.join('; '));
    }
    return { records, status: 'partial', message: errors.join('; ') };
  }
  return records;
}
