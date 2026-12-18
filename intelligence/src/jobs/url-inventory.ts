// URL inventory population from sitemap.xml

import type { Env } from '../index';
import { fetchWithRetry } from '../google-auth';

const MAX_SITEMAP_BYTES = 5 * 1024 * 1024;
const MAX_CHILD_SITEMAPS = 50;
const MAX_SITEMAP_DEPTH = 2;

function decodeXmlText(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&#x([0-9a-fA-F]+);/g, (match, hex) => {
      const code = parseInt(hex, 16);
      return code <= 0x10FFFF ? String.fromCodePoint(code) : match;
    })
    .replace(/&#(\d+);/g, (match, dec) => {
      const code = parseInt(dec, 10);
      return code <= 0x10FFFF ? String.fromCodePoint(code) : match;
    });
}

function detectRoot(xml: string): 'urlset' | 'sitemapindex' | null {
  const trimmed = xml.trim();
  const hasUrlset = /<urlset\b[^>]*>/i.test(trimmed) && /<\/urlset>\s*$/i.test(trimmed);
  const hasIndex = /<sitemapindex\b[^>]*>/i.test(trimmed) && /<\/sitemapindex>\s*$/i.test(trimmed);
  if (hasUrlset && !hasIndex) return 'urlset';
  if (hasIndex && !hasUrlset) return 'sitemapindex';
  return null;
}

function extractLocs(xml: string): string[] {
  const opens = (xml.match(/<loc\b/gi) || []).length;
  const closes = (xml.match(/<\/loc>/gi) || []).length;
  if (opens !== closes) {
    throw new Error('Malformed sitemap: unclosed loc element');
  }
  const locs: string[] = [];
  for (const match of xml.matchAll(/<loc\b[^>]*>([\s\S]*?)<\/loc>/gi)) {
    const value = decodeXmlText(match[1]).trim();
    if (value) locs.push(value);
  }
  return locs;
}

function normalizeSiteUrl(value: string, siteOrigin: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    if (url.origin !== siteOrigin) return null;
    url.hash = '';
    return url.toString();
  } catch {
    return null;
  }
}

async function fetchSitemapXml(url: string, siteOrigin: string): Promise<string> {
  const res = await fetchWithRetry(url);
  if (!res.ok) {
    throw new Error(`Sitemap request failed (HTTP ${res.status})`);
  }
  if (res.url) {
    let finalUrl: URL;
    try {
      finalUrl = new URL(res.url);
    } catch {
      throw new Error('Sitemap returned an invalid redirect URL');
    }
    if (finalUrl.origin !== siteOrigin) {
      throw new Error('Sitemap redirected to a different origin');
    }
  }
  const contentLength = Number(res.headers.get('content-length') || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_SITEMAP_BYTES) {
    throw new Error('Sitemap is too large');
  }
  const xml = await res.text();
  if (xml.length > MAX_SITEMAP_BYTES) {
    throw new Error('Sitemap is too large');
  }
  return xml;
}

async function readSitemap(
  sitemapUrl: string,
  siteOrigin: string,
  seen: Set<string>,
  depth: number
): Promise<string[]> {
  if (depth > MAX_SITEMAP_DEPTH) {
    throw new Error('Sitemap index nesting is too deep');
  }
  if (seen.has(sitemapUrl)) return [];
  seen.add(sitemapUrl);

  const xml = await fetchSitemapXml(sitemapUrl, siteOrigin);
  const root = detectRoot(xml);
  if (!root) {
    throw new Error('Malformed sitemap XML or missing urlset/sitemapindex root');
  }
  const locs = extractLocs(xml);
  if (root === 'urlset') {
    const urls = new Set<string>();
    for (const loc of locs) {
      const normalized = normalizeSiteUrl(loc, siteOrigin);
      if (!normalized) {
        throw new Error('Sitemap contains an invalid or off-site URL');
      }
      urls.add(normalized);
    }
    if (urls.size === 0) {
      throw new Error('Sitemap contains no URLs');
    }
    return [...urls];
  }

  if (locs.length === 0) {
    throw new Error('Sitemap index contains no child sitemaps');
  }
  if (locs.length > MAX_CHILD_SITEMAPS) {
    throw new Error('Sitemap index contains too many child sitemaps');
  }
  const urls = new Set<string>();
  for (const childLoc of locs) {
    const childUrl = normalizeSiteUrl(childLoc, siteOrigin);
    if (!childUrl) {
      throw new Error('Sitemap index contains an invalid or off-site sitemap URL');
    }
    for (const url of await readSitemap(childUrl, siteOrigin, seen, depth + 1)) {
      urls.add(url);
    }
  }
  if (urls.size === 0) {
    throw new Error('Sitemap index returned no URLs');
  }
  return [...urls];
}

export async function populateUrlInventory(env: Env): Promise<number> {
  const rawSiteUrl = (env.SITE_URL || '').trim();
  if (!rawSiteUrl) {
    throw new Error('SITE_URL not configured');
  }
  let site: URL;
  try {
    site = new URL(rawSiteUrl);
  } catch {
    throw new Error('SITE_URL is invalid');
  }
  if (site.protocol !== 'https:' && site.protocol !== 'http:') {
    throw new Error('SITE_URL must use http or https');
  }

  const base = site.toString().replace(/\/+$/, '');
  const sitemapUrl = `${base}/sitemap.xml`;
  const urls = await readSitemap(sitemapUrl, site.origin, new Set(), 0);

  // Make the run marker strictly greater than any stored last_seen so stale
  // membership clears deterministically even when two runs share a millisecond.
  const existingMax = await env.DB.prepare('SELECT MAX(last_seen) as m FROM urls').first() as any;
  const maxMs = existingMax?.m ? Date.parse(existingMax.m) : NaN;
  const nowMs = Date.now();
  const seenAt = new Date(Math.max(nowMs, Number.isFinite(maxMs) ? maxMs + 1 : nowMs)).toISOString();

  // Only update D1 after the whole sitemap (and any index children) parses cleanly.
  for (const url of urls) {
    await env.DB.prepare(
      `INSERT INTO urls (url, is_indexable, in_sitemap, first_seen, last_seen) VALUES (?, 1, 1, ?, ?)
       ON CONFLICT(url) DO UPDATE SET in_sitemap=1, last_seen=excluded.last_seen`
    ).bind(url, seenAt, seenAt).run();
  }
  await env.DB.prepare(
    'UPDATE urls SET in_sitemap=0 WHERE in_sitemap=1 AND last_seen <> ?'
  ).bind(seenAt).run();

  return urls.length;
}
