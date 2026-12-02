import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COUNTRIES } from '../src/data/countries';
import {
  COUNTRY_DESCRIPTION_LEADS,
  MAX_DESCRIPTION_LENGTH,
  MIN_DESCRIPTION_LENGTH,
  buildCountryDescription,
} from '../src/utils/countryDescription';

/**
 * F3 in the Phase 2.4 review: 18 of the 47 country descriptions were generated
 * from one template, so 28 pairs of pages read as near-identical snippets.
 * These assertions protect the two properties that fix depends on — one
 * grounded lead per country, and a factual tail that never contradicts the data.
 */
test('every country has its own description lead', () => {
  assert.equal(COUNTRIES.length, 47);
  assert.equal(Object.keys(COUNTRY_DESCRIPTION_LEADS).length, 47);

  const ids = new Set(COUNTRIES.map((c) => c.id));
  for (const id of Object.keys(COUNTRY_DESCRIPTION_LEADS)) {
    assert.ok(ids.has(id), `description lead for unknown country: ${id}`);
  }
  for (const c of COUNTRIES) {
    assert.ok(COUNTRY_DESCRIPTION_LEADS[c.id]?.trim(), `missing description lead for ${c.id}`);
  }

  const leads = COUNTRIES.map((c) => COUNTRY_DESCRIPTION_LEADS[c.id]);
  assert.equal(new Set(leads).size, leads.length, 'two countries share a description lead');
});

test('descriptions are unique, complete and within the snippet window', () => {
  const descriptions = COUNTRIES.map((c) => ({ id: c.id, text: buildCountryDescription(c) }));

  assert.equal(new Set(descriptions.map((d) => d.text)).size, 47, 'duplicate country description');

  for (const { id, text } of descriptions) {
    assert.ok(text.length >= MIN_DESCRIPTION_LENGTH, `${id} is only ${text.length} chars`);
    assert.ok(text.length <= MAX_DESCRIPTION_LENGTH, `${id} is ${text.length} chars, over the limit`);
    assert.ok(text.endsWith('.'), `${id} does not end on a full stop: "${text}"`);
    assert.doesNotMatch(text, /\s{2,}/, `${id} has a double space`);
    assert.doesNotMatch(text, /undefined|NaN|\[object/, `${id} leaked a value: "${text}"`);
    assert.doesNotMatch(text, /\(\s*\)/, `${id} has empty parentheses`);
    // The old generated template that caused F3 must not come back.
    assert.doesNotMatch(text, /CV rules:/, `${id} uses the retired template: "${text}"`);
  }
});

test('the factual tail agrees with the country record', () => {
  let withPaper = 0;

  for (const c of COUNTRIES) {
    const text = buildCountryDescription(c);
    assert.ok(
      text.includes(c.cvTerminology),
      `${c.id} description omits its own document name: "${text}"`
    );
    // The tail drops the least important facts rather than truncating one, so
    // paper size is present only where it still fits inside 160 characters.
    if (text.includes(c.paperSize === 'letter' ? 'US Letter' : 'A4')) withPaper += 1;
    assert.doesNotMatch(text, /,\s*$/, `${c.id} ends on a dangling comma`);

    // A country that discourages photos must never be described as expecting one.
    if (c.photoRule === 'discouraged') {
      assert.doesNotMatch(text, /photo (customary|optional|expected)/i, `${c.id}: ${text}`);
    }
    if (c.photoRule === 'recommended') {
      assert.doesNotMatch(text, /photo (customary|optional)|no photo/i, `${c.id}: ${text}`);
    }
  }

  // 9 guides run out of room once the document name, length, photo rule and
  // date convention are stated; paper size is the least useful of the five.
  assert.ok(withPaper >= 30, `only ${withPaper} of 47 descriptions state a paper size`);
});
