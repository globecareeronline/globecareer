#!/usr/bin/env node
/**
 * Stamp the built output with the identity of the commit that produced it.
 *
 * `dist/BUILD_INFO.json` is fetched after a deployment by `scripts/smoke-test.mjs
 * --expect-commit <sha>` so "the push succeeded" can never be mistaken for "the
 * new build is live". Cloudflare Pages exposes `CF_PAGES_COMMIT_SHA` and
 * `CF_PAGES_BRANCH`; locally the values come from Git.
 *
 * Run automatically by `npm run build`.
 */
import { execFileSync } from 'node:child_process';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

function git(args, fallback = '') {
  try {
    return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
  } catch {
    return fallback;
  }
}

const commit = (process.env.CF_PAGES_COMMIT_SHA || git(['rev-parse', 'HEAD'], 'unknown')).slice(0, 40);
const branch = process.env.CF_PAGES_BRANCH || git(['rev-parse', '--abbrev-ref', 'HEAD'], 'unknown');
const builder = process.env.CF_PAGES ? 'cloudflare-pages' : 'local';

async function countHtml(dir, total = 0) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) total = await countHtml(full, total);
    else if (entry.name.endsWith('.html')) total += 1;
  }
  return total;
}

let sitemapUrls = 0;
try {
  const sitemap = await readFile(path.join(DIST, 'sitemap.xml'), 'utf8');
  sitemapUrls = (sitemap.match(/<loc>/g) || []).length;
} catch {
  console.warn('[build-info] dist/sitemap.xml is missing — run `npm run build` first');
}

const info = {
  commit,
  branch,
  builder,
  builtAt: new Date().toISOString(),
  node: process.version,
  sitemapUrls,
  htmlPages: await countHtml(DIST).catch(() => 0),
};

await writeFile(path.join(DIST, 'BUILD_INFO.json'), `${JSON.stringify(info, null, 2)}\n`);
console.log(`[build-info] ${commit.slice(0, 7)} ${branch} (${builder}) — ${info.htmlPages} HTML pages, ${sitemapUrls} sitemap URLs`);
