import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { applyPageSEO } from '../src/utils/seo';

/**
 * Regression guard for the noindex accident that de-indexed already-indexed
 * pages. The source-level checks run in every environment; the built-output
 * checks run when dist/ is present (after `npm run build`).
 */

const PREVIOUSLY_INDEXED_SOURCE_CASES: { page: string; params?: Record<string, any>; canonical: string }[] = [
  { page: 'home', canonical: '/' },
  { page: 'ats-guide', canonical: '/ats-guide' },
  { page: 'contact', canonical: '/contact' },
  { page: 'country-detail', params: { countryId: 'in' }, canonical: '/country/in' },
  { page: 'guides', canonical: '/country-guides' },
  { page: 'european-cv-format', canonical: '/european-cv-format' },
  { page: 'jobs', canonical: '/jobs' },
  { page: 'resignation-letter', canonical: '/resignation-letter' },
  { page: 'builder', canonical: '/resume-builder' },
  { page: 'phrase-generator', canonical: '/resume-phrase-generator' },
  { page: 'summary-generator', canonical: '/summary-generator' },
  { page: 'summary-templates', canonical: '/summary-templates' },
  { page: 'faq', canonical: '/faq' },
];

for (const { page, params, canonical } of PREVIOUSLY_INDEXED_SOURCE_CASES) {
  test(`source metadata keeps ${canonical} indexable with self-canonical`, () => {
    const meta = applyPageSEO(page, params);
    assert.notEqual(meta.noIndex, true, `${canonical} became noIndex in source metadata`);
    assert.equal(meta.canonicalPath, canonical, `${canonical} canonicalPath changed: ${meta.canonicalPath}`);
  });
}

const DIST = path.resolve(process.cwd(), 'dist');
const distPresent = fs.existsSync(DIST);

const PREVIOUSLY_INDEXED_PATHS = [
  '/',
  '/ats-guide',
  '/contact',
  '/country/in',
  '/country-guides',
  '/european-cv-format',
  '/jobs',
  '/resignation-letter',
  '/resume-builder',
  '/resume-phrase-generator',
  '/summary-generator',
  '/summary-templates',
  '/faq',
];

function distFile(urlPath: string) {
  if (urlPath === '/') return path.join(DIST, 'index.html');
  return path.join(DIST, `${urlPath.replace(/^\//, '')}.html`);
}

if (distPresent) {
  for (const urlPath of PREVIOUSLY_INDEXED_PATHS) {
    test(`built output keeps ${urlPath} indexable and self-canonical`, () => {
      const file = distFile(urlPath);
      assert.ok(fs.existsSync(file), `${urlPath} is missing from the build`);
      const html = fs.readFileSync(file, 'utf8');
      const head = (html.match(/<head[^>]*>([\s\S]*?)<\/head>/i) || ['', ''])[1];
      const robots = (head.match(/<meta[^>]*name=["']robots["'][^>]*>/i) || [''])[0];
      assert.match(robots, /index/i, `${urlPath} robots tag is not indexable: ${robots}`);
      assert.doesNotMatch(robots, /noindex/i, `${urlPath} became noindex`);
      const canonical = (head.match(/<link[^>]*rel=["']canonical["'][^>]*>/i) || [''])[0];
      const href = (canonical.match(/href=["']([^"']*)["']/i) || [])[1];
      const expected = urlPath === '/' ? 'https://globecareer.online/' : `https://globecareer.online${urlPath}`;
      assert.equal(href, expected, `${urlPath} canonical changed: ${href}`);
    });
  }

  test('sitemap still contains every previously indexed URL', () => {
    const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
    for (const urlPath of PREVIOUSLY_INDEXED_PATHS) {
      const loc = urlPath === '/' ? 'https://globecareer.online/' : `https://globecareer.online${urlPath}`;
      assert.ok(sitemap.includes(`<loc>${loc}</loc>`), `missing from sitemap: ${loc}`);
    }
  });

  test('new country deep-dive pages stay indexable', () => {
    for (const id of ['ae', 'jp', 'fr', 'br', 'nl', 'bd']) {
      const urlPath = `/country/${id}`;
      const file = distFile(urlPath);
      assert.ok(fs.existsSync(file), `${urlPath} is missing from the build`);
      const html = fs.readFileSync(file, 'utf8');
      const head = (html.match(/<head[^>]*>([\s\S]*?)<\/head>/i) || ['', ''])[1];
      const robots = (head.match(/<meta[^>]*name=["']robots["'][^>]*>/i) || [''])[0];
      assert.doesNotMatch(robots, /noindex/i, `${urlPath} is noindex`);
    }
  });
} else {
  test('noindex built-output checks skipped (dist missing)', () => {
    // Build runs after tests in CI; audit:seo covers noindex during build.
  });
}
