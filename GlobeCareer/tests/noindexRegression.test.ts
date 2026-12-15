import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Regression guard for the noindex accident that de-indexed already-indexed
 * pages. Every URL Google had indexed before the incident must stay
 * `index, follow`, keep its self-canonical, and remain in the sitemap. This
 * test reads the built output in dist/, so it runs after `npm run build`.
 */
const DIST = path.resolve(process.cwd(), 'dist');

const PREVIOUSLY_INDEXED = [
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

const distPresent = fs.existsSync(DIST);

test('dist is present for noindex regression checks', () => {
  assert.ok(distPresent, 'dist/ is missing; run npm run build first');
});

if (distPresent) {
  for (const urlPath of PREVIOUSLY_INDEXED) {
    test(`previously indexed ${urlPath} stays indexable and self-canonical`, () => {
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
    for (const urlPath of PREVIOUSLY_INDEXED) {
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
}
