import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COUNTRY_DEEP_DIVE, getCountryDeepDive } from '../src/data/countryDeepDive';
import { COUNTRIES } from '../src/data/countries';

/**
 * The deep-dive layer exists to add sourced detail to the pages that already
 * carry search demand. These tests keep it honest: only the intended markets,
 * every claim tied to a public source, and none of the retired federal-resume
 * length advice that the US entry replaced.
 */

test('deep dives cover exactly the priority markets', () => {
  assert.deepEqual(Object.keys(COUNTRY_DEEP_DIVE).sort(), ['ae', 'au', 'bd', 'br', 'ca', 'de', 'fr', 'in', 'jp', 'nl', 'pk', 'sg', 'uk', 'us']);
});

test('every deep dive belongs to a real country', () => {
  const ids = new Set(COUNTRIES.map((country) => country.id));
  for (const id of Object.keys(COUNTRY_DEEP_DIVE)) {
    assert.ok(ids.has(id), `${id} is not a country in COUNTRIES`);
  }
});

test('every point cites an absolute https source and carries real prose', () => {
  for (const [id, dive] of Object.entries(COUNTRY_DEEP_DIVE)) {
    assert.ok(dive.points.length >= 2, `${id} needs at least two points`);
    assert.ok(dive.intro.length > 80, `${id} intro is too thin`);

    for (const point of dive.points) {
      assert.ok(point.heading.length > 10, `${id}: heading too short`);
      assert.ok(point.detail.length > 200, `${id}: detail too thin for a sourced claim`);
      assert.match(point.source.url, /^https:\/\/\S+$/, `${id}: source must be absolute https`);
      assert.ok(point.source.institution.length > 3, `${id}: source needs an institution`);
      assert.ok(point.source.label.length > 3, `${id}: source needs a label`);
    }
  }
});

test('the deep dives add no duplicate headings', () => {
  for (const [id, dive] of Object.entries(COUNTRY_DEEP_DIVE)) {
    const headings = dive.points.map((point) => point.heading);
    assert.equal(new Set(headings).size, headings.length, `${id} repeats a heading`);
  }
});

test('the retired four-to-six-page federal resume claim is gone', () => {
  const us = COUNTRIES.find((country) => country.id === 'us');
  assert.ok(us, 'US record exists');
  assert.doesNotMatch(us.governmentSectorAdvice ?? '', /4[–-]6 pages/i);
  assert.match(us.governmentSectorAdvice ?? '', /two pages/i);

  const usDive = getCountryDeepDive('us');
  assert.ok(usDive, 'US deep dive exists');
  const text = [usDive.intro, ...usDive.points.map((point) => `${point.heading} ${point.detail}`)].join(' ');
  assert.match(text, /two pages/i);
  assert.doesNotMatch(text, /4[–-]6 pages/i);
});

test('unknown countries get no deep dive', () => {
  assert.equal(getCountryDeepDive('zz'), null);
  assert.equal(getCountryDeepDive(undefined), null);
  assert.equal(getCountryDeepDive(''), null);
});
