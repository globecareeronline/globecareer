import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COUNTRIES } from '../src/data/countries';
import { COUNTRY_READING } from '../src/data/countryReading';
import { sectionOrderHeading } from '../src/utils/countryHeading';

/**
 * Regression guard: the heading used to interpolate the country name after a
 * hardcoded "a", which read as "Section order for a Germany Lebenslauf" on 28
 * of 47 country pages.
 */
test('every country section-order heading reads naturally', () => {
  assert.equal(COUNTRIES.length, 47);

  const headings = COUNTRIES.map(sectionOrderHeading);

  for (const heading of headings) {
    assert.match(heading, /^Section order for your /, heading);
    assert.doesNotMatch(heading, /\bfor a\b/i, heading);
    assert.doesNotMatch(heading, /\b(\w+)\s+\1\b/i, `doubled word: ${heading}`);
    assert.ok(!/\s{2,}/.test(heading), `double space: ${heading}`);
    assert.ok(!heading.endsWith(' '), `trailing space: ${heading}`);
  }

  // The wording must still be country-specific — no generic fallback that
  // would quietly flatten all 47 headings to the same string.
  assert.equal(new Set(headings).size, headings.length);
});

test('the US reading list describes the ATS guide without claiming page-length advice', () => {
  const us = COUNTRY_READING.us ?? [];
  const atsLinks = us.filter((item) => item.href === '/ats-guide');

  assert.equal(atsLinks.length, 1, 'the ATS guide link is still present exactly once');

  const [ats] = atsLinks;
  // The defect: the note said the guide covers a "one-page" resume.
  assert.doesNotMatch(`${ats.title} ${ats.note}`, /one[-\s]?page/i);
  // What the guide actually covers: parsing behaviour and formatting errors.
  assert.match(ats.note, /pars/i);
  assert.match(ats.note, /formatting|checklist/i);
});
