import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const readSource = (relativePath: string): string =>
  readFileSync(fileURLToPath(new URL(`../${relativePath}`, import.meta.url)), 'utf8');

test('header has no language selector and keeps light/dark controls', () => {
  const header = readSource('src/components/layout/Header.tsx');
  assert.doesNotMatch(header, /LanguageSelector/, 'Header must not render or import LanguageSelector');
  assert.doesNotMatch(header, /common\.language/, 'Header must not show the language label');
  assert.match(header, /aria-label="Toggle theme"/, 'Header must keep the theme control');
  assert.match(header, /title="Toggle Light \/ Dark Mode"/, 'Header theme tooltip must stay unchanged');
});

test('footer keeps its language selector and exact copyright line', () => {
  const footer = readSource('src/components/layout/Footer.tsx');
  assert.match(footer, /<LanguageSelector variant="footer" \/>/, 'Footer must keep the language selector');
  assert.ok(
    footer.includes('© 2026 GlobeCareer.online All rights reserved. Free International Career Platform'),
    'Footer copyright text must match exactly',
  );
  assert.doesNotMatch(footer, /new Date\(\)\.getFullYear\(\)/, 'Copyright year must not be dynamic');
});
