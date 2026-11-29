#!/usr/bin/env node
/**
 * Post-deployment smoke test for GlobeCareer.online.
 *
 * Verifies that a *deployed* origin actually serves the build that is in this
 * checkout — not a stale deployment, not an empty SPA shell, not a soft 404.
 * `audit-routes.mjs` checks the local build through a Pages-analogue server;
 * this script checks a real origin over HTTP, including host redirects, the
 * build identity stamp and Googlebot-visible HTML.
 *
 * Usage
 *   node scripts/smoke-test.mjs                       # local serve:dist on :4173
 *   node scripts/smoke-test.mjs --base https://globecareer.online
 *   node scripts/smoke-test.mjs --base https://globecareer.online --expect-commit $(git rev-parse HEAD)
 *   node scripts/smoke-test.mjs --base https://globecareer.online --ua all --out smoke.json
 *   node scripts/smoke-test.mjs --base http://127.0.0.1:4173 --canonical-origin https://globecareer.online
 *
 * Exit codes: 0 = every expected behaviour held; 1 = an unexpected failure.
 * Intentional redirects, intentional `noindex` pages and real 404s are validated
 * against the documented contract and never counted as failures.
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

const args = process.argv.slice(2);
const argOf = (name, fallback = null) => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? fallback : args[index + 1];
};
const flag = (name) => args.includes(`--${name}`);

const BASE = (argOf('base', 'http://127.0.0.1:4173') || '').replace(/\/$/, '');
const EXPECT_COMMIT = argOf('expect-commit', null);
const UA_MODE = argOf('ua', 'browser'); // browser | googlebot | googlebot-desktop | all
const OUT = argOf('out', null);
const MAX_PAGES = Number(argOf('max', '0')) || 0;
// Pages are canonicalised to the production host even when the smoke test runs
// against a preview origin or a local Pages-analogue server.
const CANONICAL_ORIGIN = (argOf('canonical-origin', 'https://globecareer.online') || '').replace(/\/$/, '');

const UAS = {
  browser:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  googlebot:
    'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  'googlebot-desktop':
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Googlebot/2.1; +http://www.google.com/bot.html) Chrome/131.0.0.0 Safari/537.36',
};

const PRIVATE_NOINDEX_PATHS = ['/admin', '/owner/messages', '/404'];
const BOGUS_PATHS = [
  '/this-page-does-not-exist',
  '/pricing',
  '/plans',
  '/resume-examples/not-a-real-role',
  '/blog/not-a-real-guide',
  '/country/zz',
  '/resume-builder/extra/segment',
];

const rows = [];
const failures = [];
const warnings = [];

const record = (kind, url, status, note, expected = '') => {
  rows.push({ kind, url, status, note, expected });
};

function textOf(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parse(html, response) {
  const first = (re) => (html.match(re) || [])[1] || '';
  const markup = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ');
  const rootMatch = html.match(/<div id="root"[^>]*>([\s\S]*?)<\/div>\s*<script/i);
  return {
    title: first(/<title[^>]*>([\s\S]*?)<\/title>/i).replace(/\s+/g, ' ').trim(),
    description: first(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i),
    canonical: first(/<link[^>]+rel="canonical"[^>]+href="([^"]*)"/i),
    robots: first(/<meta[^>]+name="robots"[^>]+content="([^"]*)"/i) || response.headers.get('x-robots-tag') || '',
    h1Count: (markup.match(/<h1[\s>]/gi) || []).length,
    hasBundle: /<script[^>]+type="module"[^>]+src="\/assets\/[^"]+\.js"/i.test(html),
    spinner: /Loading module\.\.\./i.test(html),
    rootEmpty: rootMatch ? textOf(rootMatch[1]).length < 40 : false,
    textChars: textOf(html).length,
    challenge: /Just a moment|cf-chl|Attention Required|Enable JavaScript and cookies/i.test(html),
  };
}

async function get(target, ua, redirect = 'follow') {
  const started = Date.now();
  try {
    const response = await fetch(target, {
      redirect,
      headers: { 'user-agent': ua, accept: 'text/html,application/xhtml+xml' },
      signal: AbortSignal.timeout(30000),
    });
    const html = redirect === 'manual' ? '' : await response.text();
    return { response, html, ms: Date.now() - started };
  } catch (error) {
    return { error: String(error?.message || error), ms: Date.now() - started };
  }
}

// ---------------------------------------------------------------------------
// Contract: what this build says the origin must do.
// ---------------------------------------------------------------------------
const sitemapXml = await readFile(path.join(DIST, 'sitemap.xml'), 'utf8').catch(() => null);
if (!sitemapXml) {
  console.error('[smoke] dist/sitemap.xml is missing — run `npm run build` first');
  process.exit(1);
}
const sitemapPaths = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
  decodeURIComponent(new URL(m[1].trim()).pathname).replace(/\/$/, '') || '/',
);

const redirectsText = await readFile(path.join(DIST, '_redirects'), 'utf8').catch(() => '');
const aliasRules = redirectsText
  .split('\n')
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith('#'))
  .map((line) => line.split(/\s+/))
  .filter((parts) => parts.length >= 3 && parts[2] === '301')
  .map(([source, destination]) => ({ source, destination }));
const sitemapSet = new Set(sitemapPaths);
const aliases = aliasRules.filter((rule) => !sitemapSet.has(rule.source.replace(/\/$/, '')));

const pageBudget = MAX_PAGES > 0 ? sitemapPaths.slice(0, MAX_PAGES) : sitemapPaths;

// ---------------------------------------------------------------------------
// 1. Every sitemap URL: 200, self-canonical, indexable, real content.
// ---------------------------------------------------------------------------
for (const pagePath of pageBudget) {
  const url = `${BASE}${pagePath === '/' ? '/' : pagePath}`;
  const { response, html, error } = await get(url, UAS.browser);
  if (error) {
    failures.push(`${pagePath}: request failed (${error})`);
    record('sitemap', pagePath, 0, error, '200');
    continue;
  }
  const page = parse(html, response);
  const finalPath = new URL(response.url).pathname.replace(/\/$/, '') || '/';
  const problems = [];
  if (response.status !== 200) problems.push(`HTTP ${response.status}`);
  if (finalPath !== (pagePath === '/' ? '/' : pagePath)) problems.push(`ended at ${finalPath}`);
  if (!page.title) problems.push('no <title>');
  if (!page.description) problems.push('no meta description');
  if (!page.canonical) {
    problems.push('no canonical');
  } else {
    let canonicalUrl = null;
    try {
      canonicalUrl = new URL(page.canonical);
    } catch {
      problems.push(`canonical is not absolute (${page.canonical})`);
    }
    if (canonicalUrl) {
      const canonicalPath = canonicalUrl.pathname.replace(/\/$/, '') || '/';
      if (canonicalPath !== (pagePath === '/' ? '/' : pagePath)) problems.push(`canonical path ${canonicalPath}`);
      if (canonicalUrl.origin !== CANONICAL_ORIGIN)
        problems.push(`canonical host ${canonicalUrl.origin}, expected ${CANONICAL_ORIGIN}`);
    }
  }
  if (/noindex/i.test(page.robots)) problems.push(`robots "${page.robots}"`);
  if (page.h1Count !== 1) problems.push(`${page.h1Count} <h1>`);
  if (page.textChars < 400) problems.push(`${page.textChars} chars of text`);
  if (!page.hasBundle) problems.push('no hydration bundle');
  if (page.spinner) problems.push('shows the loading spinner');
  if (page.rootEmpty) problems.push('empty #root (SPA shell)');
  if (problems.length) failures.push(`${pagePath}: ${problems.join(', ')}`);
  record('sitemap', pagePath, response.status, problems.join(', ') || 'ok', '200 + full HTML');
}

// ---------------------------------------------------------------------------
// 2. Alias URLs: one 301 hop to the documented destination, then 200.
// ---------------------------------------------------------------------------
for (const rule of aliases) {
  const url = `${BASE}${rule.source}`;
  const first = await get(url, UAS.browser, 'manual');
  if (first.error) {
    failures.push(`${rule.source} (alias): request failed (${first.error})`);
    record('alias', rule.source, 0, first.error, '301');
    continue;
  }
  const location = first.response.headers.get('location') || '';
  const status = first.response.status;
  const problems = [];
  if (![301, 308].includes(status)) problems.push(`HTTP ${status}`);
  if (location) {
    const targetPath = new URL(location, BASE).pathname.replace(/\/$/, '') || '/';
    if (targetPath !== rule.destination.replace(/\/$/, '')) problems.push(`went to ${targetPath}`);
    const second = await get(new URL(location, BASE).href, UAS.browser);
    if (second.response?.status !== 200) problems.push(`destination HTTP ${second.response?.status}`);
  } else {
    problems.push('no Location header');
  }
  if (problems.length) failures.push(`${rule.source} (alias): ${problems.join(', ')}`);
  record('alias', rule.source, status, problems.join(', ') || `→ ${rule.destination}`, `301 → ${rule.destination}`);
}

// ---------------------------------------------------------------------------
// 3. Private pages must stay `noindex`; unknown URLs must be real 404s.
// ---------------------------------------------------------------------------
for (const privatePath of PRIVATE_NOINDEX_PATHS) {
  const { response, html, error } = await get(`${BASE}${privatePath}`, UAS.browser);
  if (error) {
    warnings.push(`${privatePath}: could not be fetched (${error})`);
    record('private', privatePath, 0, error, 'noindex');
    continue;
  }
  const page = parse(html, response);
  // `/404` is the error document served at its own path (200, noindex); real
  // 404 behaviour is proved by the BOGUS_PATHS checks below.
  const okStatus = response.status === 200;
  const problems = [];
  if (!okStatus) problems.push(`HTTP ${response.status}`);
  if (!/noindex/i.test(page.robots)) problems.push(`robots "${page.robots || 'none'}"`);
  if (problems.length) failures.push(`${privatePath} (private): ${problems.join(', ')}`);
  record('private', privatePath, response.status, problems.join(', ') || 'noindex, as designed', 'noindex');
}

for (const bogus of BOGUS_PATHS) {
  const { response, html, error } = await get(`${BASE}${bogus}`, UAS.browser);
  if (error) {
    failures.push(`${bogus}: request failed (${error})`);
    record('404', bogus, 0, error, '404');
    continue;
  }
  const page = parse(html, response);
  const problems = [];
  if (response.status !== 404) problems.push(`HTTP ${response.status} (soft 404?)`);
  if (!/noindex/i.test(page.robots)) problems.push('404 document is indexable');
  if (problems.length) failures.push(`${bogus}: ${problems.join(', ')}`);
  record('404', bogus, response.status, problems.join(', ') || 'real 404, noindex', '404 + noindex');
}

// ---------------------------------------------------------------------------
// 4. Host and slash normalisation (one hop each).
// ---------------------------------------------------------------------------
const host = new URL(BASE).host;
const hostChecks = [];
if (!host.startsWith('127.0.0.1') && !host.startsWith('localhost') && !host.endsWith('.pages.dev')) {
  hostChecks.push({ label: `www.${host} → ${host}`, url: `https://www.${host}/`, from: `https://www.${host}/` });
  hostChecks.push({ label: `http://${host} → https://${host}`, url: `http://${host}/`, from: `http://${host}/` });
}
for (const check of hostChecks) {
  const { response, error } = await get(check.url, UAS.browser, 'manual');
  if (error) {
    warnings.push(`${check.label}: could not be fetched (${error})`);
    record('host', check.label, 0, error, '301');
    continue;
  }
  const location = response.headers.get('location') || '';
  const problems = [];
  if (![301, 308].includes(response.status)) problems.push(`HTTP ${response.status}`);
  if (!location.startsWith(`https://${host}`)) problems.push(`Location ${location || 'missing'}`);
  if (problems.length) failures.push(`${check.label}: ${problems.join(', ')}`);
  record('host', check.label, response.status, problems.join(', ') || `→ ${location}`, '301');
}

const slashProbe = `${BASE}/about/`;
{
  const { response, error } = await get(slashProbe, UAS.browser);
  if (!error) {
    const finalPath = new URL(response.url).pathname.replace(/\/$/, '');
    const ok = response.status === 200 && finalPath === '/about';
    if (!ok) failures.push(`/about/: trailing-slash variant ended at ${response.status} ${finalPath}`);
    record('slash', '/about/', response.status, ok ? 'one hop to /about' : `ended at ${finalPath}`, '200 at /about');
  }
}

// ---------------------------------------------------------------------------
// 5. Build identity: is the deployed build the one in this checkout?
// ---------------------------------------------------------------------------
let buildInfo = null;
{
  const { response, html, error } = await get(`${BASE}/BUILD_INFO.json`, UAS.browser);
  if (error || response.status !== 200) {
    warnings.push(
      `no /BUILD_INFO.json on this origin (${error || `HTTP ${response?.status}`}) — deployment identity cannot be confirmed; older builds do not carry it`,
    );
    record('identity', '/BUILD_INFO.json', response?.status || 0, error || 'missing', '200');
  } else {
    try {
      buildInfo = JSON.parse(html);
    } catch {
      warnings.push('/BUILD_INFO.json is not valid JSON');
    }
    if (buildInfo) {
      const short = (buildInfo.commit || '').slice(0, 7);
      const problems = [];
      if (EXPECT_COMMIT) {
        const wanted = EXPECT_COMMIT.slice(0, 40);
        const actual = (buildInfo.commit || '').slice(0, 40);
        if (!actual.startsWith(wanted.slice(0, actual.length)) && !wanted.startsWith(actual)) {
          problems.push(`expected ${wanted.slice(0, 7)}, origin serves ${short || 'unknown'} (STALE DEPLOYMENT)`);
        }
      }
      if (problems.length) failures.push(`deployment identity: ${problems.join(', ')}`);
      record(
        'identity',
        '/BUILD_INFO.json',
        200,
        problems.join(', ') || `commit ${short} on ${buildInfo.branch} (${buildInfo.builder})`,
        EXPECT_COMMIT ? `commit ${EXPECT_COMMIT.slice(0, 7)}` : 'informational',
      );
    }
  }
}

// ---------------------------------------------------------------------------
// 6. Googlebot-visible HTML must match what visitors receive.
// ---------------------------------------------------------------------------
if (UA_MODE !== 'browser') {
  const samplePaths = ['/', '/jobs', '/country/us', '/country/de', '/summary-generator', '/blog', '/privacy'].filter(
    (pagePath) => !MAX_PAGES || sitemapSet.has(pagePath) || pagePath === '/',
  );
  const agents = UA_MODE === 'all' ? ['googlebot', 'googlebot-desktop'] : [UA_MODE];
  for (const agent of agents) {
    for (const pagePath of samplePaths) {
      const url = `${BASE}${pagePath === '/' ? '/' : pagePath}`;
      const crawler = await get(url, UAS[agent] || UAS.browser);
      if (crawler.error) {
        warnings.push(`${pagePath} as ${agent}: request failed (${crawler.error})`);
        record('crawler', `${agent} ${pagePath}`, 0, crawler.error, 'same HTML');
        continue;
      }
      const crawlerPage = parse(crawler.html, crawler.response);
      const problems = [];
      if (crawler.response.status !== 200) problems.push(`HTTP ${crawler.response.status}`);
      if (crawlerPage.challenge) problems.push('response is a bot challenge, not the page');
      if (crawlerPage.textChars < 400) problems.push(`${crawlerPage.textChars} chars of text`);
      if (crawlerPage.h1Count !== 1) problems.push(`${crawlerPage.h1Count} <h1>`);
      if (crawlerPage.spinner || crawlerPage.rootEmpty) problems.push('empty shell');

      const visitor = await get(url, UAS.browser);
      if (!visitor.error) {
        const visitorPage = parse(visitor.html, visitor.response);
        if (Math.abs(visitorPage.textChars - crawlerPage.textChars) > Math.max(200, visitorPage.textChars * 0.1)) {
          problems.push(`text differs from the visitor response (${visitorPage.textChars} vs ${crawlerPage.textChars})`);
        }
        if (visitorPage.canonical !== crawlerPage.canonical) problems.push('canonical differs from the visitor response');
      }
      if (crawlerPage.challenge) {
        warnings.push(`${pagePath} as ${agent}: bot challenge served — rendering not verifiable from this network`);
      } else if (problems.length) {
        failures.push(`${pagePath} as ${agent}: ${problems.join(', ')}`);
      }
      record('crawler', `${agent} ${pagePath}`, crawler.response.status, problems.join(', ') || 'same HTML as a visitor', 'same HTML');
    }
  }
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------
const byKind = rows.reduce((acc, row) => {
  acc[row.kind] = (acc[row.kind] || 0) + 1;
  return acc;
}, {});

console.log(`\n[smoke] ${BASE} — ${Object.entries(byKind).map(([kind, n]) => `${kind}: ${n}`).join(', ')}`);
if (buildInfo) {
  console.log(
    `[smoke] deployed build: ${(buildInfo.commit || '').slice(0, 7)} on ${buildInfo.branch} ` +
      `(${buildInfo.builder}, ${buildInfo.builtAt}), ${buildInfo.htmlPages} pages, ${buildInfo.sitemapUrls} sitemap URLs`,
  );
} else {
  console.log('[smoke] deployed build identity: unknown (no /BUILD_INFO.json)');
}

if (warnings.length) {
  console.log(`\nWARN ${warnings.length}`);
  for (const warning of warnings) console.log(`  - ${warning}`);
}
if (failures.length) {
  console.log(`\nFAIL ${failures.length}`);
  for (const failure of failures) console.log(`  - ${failure}`);
} else {
  console.log('\nFAIL none');
}

const summary = {
  base: BASE,
  ranAt: new Date().toISOString(),
  uaMode: UA_MODE,
  expectedCommit: EXPECT_COMMIT,
  deployedBuild: buildInfo,
  counts: byKind,
  failures,
  warnings,
  rows,
};
if (OUT) {
  await writeFile(OUT, `${JSON.stringify(summary, null, 2)}\n`);
  console.log(`\n[smoke] machine-readable result: ${OUT}`);
}

process.exit(failures.length ? 1 : 0);
