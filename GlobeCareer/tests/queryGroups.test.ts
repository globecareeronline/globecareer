import { test } from 'node:test';
import assert from 'node:assert/strict';
// Plain ESM module, shared with the report script so both read the same patterns.
import { QUERY_GROUPS, groupsFor, matchesGroup } from '../scripts/query-groups.mjs';

const patternFor = (group: string) => {
  const found = QUERY_GROUPS.find((g: { group: string }) => g.group === group);
  assert.ok(found, `missing query group: ${group}`);
  return found.pattern as string;
};

const matched = (group: string, query: string) => matchesGroup(patternFor(group), query);

/**
 * The F6 defect: `ats`, `usa` and `free` were unanchored, so "formats" matched
 * the ATS group and "usage" matched the country group. These cases pin the
 * boundary behaviour so the same class of false positive cannot return.
 */
test('anchored patterns reject words that merely contain the token', () => {
  const negatives: Array<[string, string]> = [
    ['ats', 'formats'],
    ['ats', 'whatsapp'],
    ['country-specific', 'usage'],
    ['country-specific', 'usable templates'],
    ['free-tools', 'freedom'],
    ['free-tools', 'freelance photographer'],
    ['letters', 'how to regain confidence after a setback'],
    ['resume-cv-core', 'cover letter'],
  ];

  for (const [group, query] of negatives) {
    assert.equal(matched(group, query), false, `${group} must not match "${query}"`);
  }
});

/**
 * Tightening boundaries must not cost real demand: inflections, plurals,
 * hyphenated compounds and punctuation are all still matched.
 */
test('anchored patterns keep genuine matches, including plurals and hyphens', () => {
  const positives: Array<[string, string]> = [
    ['ats', 'ats resume maker'],
    ['ats', 'cv ats maker'],
    ['ats', 'ATS-friendly CV'],
    ['country-specific', 'usa resume format'],
    ['country-specific', 'uk cv template'],
    ['country-specific', 'european cv format'],
    ['free-tools', 'free resume builder'],
    ['free-tools', 'cv maker free'],
    ['resume-cv-core', 'cv-maker'],
    ['resume-cv-core', 'curriculum vitae format'],
    ['resume-cv-core', 'resumes for freshers'],
    ['generator-tools', 'resume summary generator'],
    ['template-seeking', 'resume templates'],
    ['references', 'references on a resume'],
    ['references', 'reference sheet'],
    ['letters', 'cover letter example'],
    ['letters', 'regain letter format'],
    ['letters', 'letter of recommendation'],
    ['job-application', 'apply online for jobs'],
  ];

  for (const [group, query] of positives) {
    assert.equal(matched(group, query), true, `${group} must match "${query}"`);
  }
});

test('question group only matches the start of the query', () => {
  assert.equal(matched('question-based', 'how do i write a cv'), true);
  assert.equal(matched('question-based', 'when should i send references'), true);
  assert.equal(matched('question-based', 'cv how to write'), false);
  assert.equal(matched('question-based', 'show me how to write a cv'), false);
});

test('groups remain non-exclusive and every pattern compiles', () => {
  const groups = groupsFor('free ats cv maker').map((g: { group: string }) => g.group);
  assert.deepEqual(groups, ['resume-cv-core', 'generator-tools', 'ats', 'free-tools']);

  for (const g of QUERY_GROUPS as Array<{ group: string; pattern: string }>) {
    assert.doesNotThrow(() => new RegExp(g.pattern, 'i'), `${g.group} pattern must compile`);
    // RE2 compatibility: no look-around or back-references in the pattern.
    assert.doesNotMatch(g.pattern, /\(\?<?[=!]/, `${g.group} must stay RE2-compatible`);
    assert.doesNotMatch(g.pattern, /\\[1-9]/, `${g.group} must not use back-references`);
  }
});
