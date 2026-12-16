import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COUNTRIES, getRelatedCountries } from '../src/data/countries';

/**
 * Country pages used to link only to the first four entries of their region,
 * so markets later in the list had no inbound contextual links from other
 * country guides. These tests hold the ring rotation and deep-dive fallback in
 * place so every market keeps at least one country-page inbound link.
 */

test('related countries are four distinct markets and never the page itself', () => {
  for (const country of COUNTRIES) {
    const related = getRelatedCountries(country.id);
    assert.equal(related.length, 4, `${country.id} should have four related markets`);
    assert.ok(related.every((c) => c.id !== country.id), `${country.id} links to itself`);
    assert.equal(new Set(related.map((c) => c.id)).size, related.length, `${country.id} repeats a related market`);
  }
});

test('every country receives at least one contextual link from another country page', () => {
  const inbound = new Map(COUNTRIES.map((c) => [c.id, 0]));
  for (const country of COUNTRIES) {
    for (const related of getRelatedCountries(country.id)) {
      inbound.set(related.id, (inbound.get(related.id) ?? 0) + 1);
    }
  }
  const orphans = COUNTRIES.filter((c) => (inbound.get(c.id) ?? 0) === 0).map((c) => c.id);
  assert.deepEqual(orphans, [], `country pages without inbound contextual links: ${orphans.join(', ')}`);
});

test('the six recovered deep-dive markets all have country-page inbound links', () => {
  const inbound = new Map(COUNTRIES.map((c) => [c.id, 0]));
  for (const country of COUNTRIES) {
    for (const related of getRelatedCountries(country.id)) {
      inbound.set(related.id, (inbound.get(related.id) ?? 0) + 1);
    }
  }
  for (const id of ['ae', 'jp', 'fr', 'nl', 'br', 'bd']) {
    assert.ok((inbound.get(id) ?? 0) > 0, `${id} has no inbound country-page link`);
  }
});

test('regions with enough members link only within the region', () => {
  const asia = COUNTRIES.filter((c) => c.region === 'Asia-Pacific');
  const related = getRelatedCountries('bd');
  assert.ok(related.every((c) => c.region === 'Asia-Pacific'), 'Bangladesh should link to Asia-Pacific markets');
  assert.equal(related.length, 4);
  assert.ok(asia.some((c) => c.id === 'bd'));
});
