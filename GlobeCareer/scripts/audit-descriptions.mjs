#!/usr/bin/env node
/**
 * Country meta-description quality audit.
 *
 * Reads the prerendered HTML in `dist/country/*.html` — the bytes a crawler
 * actually receives — and reports the numbers this project quotes for F3.
 *
 * METHOD (fixed, so before/after figures are comparable):
 *   - the <meta name="description"> content of each country page;
 *   - lowercased, diacritics folded (NFD, marks stripped), apostrophes dropped;
 *   - tokenised as a SET of words on anything that is not a letter or digit, so
 *     word order and repetition do not affect the score;
 *   - the stop word list below is removed (generic English function words plus
 *     the filler this template used to repeat: "guide", "format", "sample");
 *   - similarity = Jaccard index |A ∩ B| / |A ∪ B| over those sets.
 *
 * A high pair count is not automatically a defect: Czechia, Croatia and
 * Slovakia genuinely share the same conventions and the same document name, so
 * their descriptions will stay close. The metric that matters is whether a
 * reader (and a search engine) sees a different reason to click each page.
 *
 * Usage:
 *   node scripts/audit-descriptions.mjs [distDir]
 */

import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const APP = resolve(HERE, '..');
const distDir = resolve(process.argv[2] || join(APP, 'dist', 'country'));

const STOP = new Set(
  ('a an and are as at be been being but by can could did do does for from had has have having how i if in into is it its ' +
    'may might more most much must no nor not of on once only or other our out over own same shall she should so some such ' +
    'than that the their them then there these they this those through to too under until up very was we were what when where ' +
    'which while who whom why will with would you your yours ' +
    'guide format sample page pages cv resume')
    .split(' ')
);

const fold = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '');

const words = (s) =>
  new Set(
    fold(s)
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 1 && !STOP.has(w))
  );

const files = readdirSync(distDir).filter((f) => f.endsWith('.html')).sort();
const rows = [];
for (const file of files) {
  const html = readFileSync(join(distDir, file), 'utf8');
  const m = html.match(/<meta name="description" content="([^"]*)"/i);
  const desc = m
    ? m[1]
        .replace(/&#39;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&')
    : '';
  rows.push({ id: file.replace(/\.html$/, ''), desc });
}

const missing = rows.filter((r) => !r.desc);
const lengths = rows.filter((r) => r.desc).map((r) => r.desc.length);
const sets = rows.filter((r) => r.desc).map((r) => words(r.desc));

let pairs = 0;
let sum = 0;
let ge70 = 0;
let max = 0;
for (let i = 0; i < sets.length; i += 1) {
  for (let j = i + 1; j < sets.length; j += 1) {
    const a = sets[i];
    const b = sets[j];
    let inter = 0;
    for (const w of a) if (b.has(w)) inter += 1;
    const union = a.size + b.size - inter;
    const score = union === 0 ? 0 : inter / union;
    sum += score;
    pairs += 1;
    if (score >= 0.7) ge70 += 1;
    if (score > max) max = score;
  }
}

const duplicateDescriptions = rows.length - new Set(rows.map((r) => r.desc)).size;
const openers = new Map();
for (const r of rows) {
  const first = (r.desc.match(/^[^.]+/) || [r.desc])[0].trim();
  openers.set(first, (openers.get(first) || 0) + 1);
}
const repeatedOpeners = [...openers.values()].filter((n) => n > 1).length;

console.log(`Country pages read:        ${rows.length}`);
console.log(`Missing description:       ${missing.length}${missing.length ? ` (${missing.map((m) => m.id).join(', ')})` : ''}`);
console.log(`Exact duplicate text:      ${duplicateDescriptions}`);
console.log(`Repeated opening sentence: ${repeatedOpeners}`);
console.log(`Length min/mean/max:       ${Math.min(...lengths)} / ${Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length)} / ${Math.max(...lengths)}`);
console.log(`Over 160 characters:       ${lengths.filter((n) => n > 160).length}`);
console.log(`Under 110 characters:      ${lengths.filter((n) => n < 110).length}`);
console.log(`Word-set Jaccard pairs:    ${pairs}`);
console.log(`  mean similarity:         ${(sum / pairs).toFixed(3)}`);
console.log(`  pairs >= 0.70:           ${ge70}`);
console.log(`  highest pair:            ${max.toFixed(3)}`);

const failed = rows.length !== 47 || missing.length || duplicateDescriptions || lengths.some((n) => n < 110 || n > 160);
if (failed) {
  console.error('\nFAIL: one or more country descriptions are missing, duplicated or outside 110-160 characters.');
  process.exit(1);
}
console.log('\nPASS: 47 distinct descriptions, each 110-160 characters.');
