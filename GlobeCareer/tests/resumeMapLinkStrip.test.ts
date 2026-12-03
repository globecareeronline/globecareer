import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { GlobalResumeMap, RESUME_MAP_LINK_STRIP } from '../src/components/tools/GlobalResumeMap';

/**
 * The /resume-map internal-linking strip used to render its seven destinations as
 * `<button type="button">`. A button carries the wrong role for a navigation control
 * (a screen reader announces "button", there is no middle-click or open-in-new-tab,
 * and a crawler has no anchor to follow), and the "Open Resume Builder" call to action
 * had the same problem.
 *
 * These tests hold the fix in place: every destination is a real `<a href>` pointing at
 * its canonical path, and the `onNavigate` page key is unchanged so client-side routing
 * still behaves exactly as it did before.
 */

const markup = renderToStaticMarkup(
  React.createElement(GlobalResumeMap, { onNavigate: () => {} })
);

test('the strip is a data table of canonical paths and their existing page keys', () => {
  assert.equal(RESUME_MAP_LINK_STRIP.length, 7);

  for (const link of RESUME_MAP_LINK_STRIP) {
    assert.ok(link.href.startsWith('/'), `${link.href} is not a site-absolute path`);
    assert.ok(link.href !== '/resume-map', 'the strip must not link to the page it is on');
    assert.ok(link.page.trim().length > 0, `missing onNavigate page key for ${link.href}`);
    assert.ok(link.label.trim().length > 0, `missing label for ${link.href}`);
  }

  const hrefs = RESUME_MAP_LINK_STRIP.map((l) => l.href);
  assert.equal(new Set(hrefs).size, hrefs.length, 'duplicate destination in the strip');

  // The keys the component passed to onNavigate before this change. If one is renamed the
  // client-side route changes silently, so pin them.
  assert.deepEqual(
    RESUME_MAP_LINK_STRIP.map((l) => l.page),
    [
      'guides',
      'european-cv-format',
      'cv-vs-resume',
      'ats-resume-maker',
      'ats-guide',
      'references-on-resume',
      'ats-checker',
    ]
  );
});

test('every strip destination renders as a crawlable anchor', () => {
  for (const link of RESUME_MAP_LINK_STRIP) {
    assert.ok(
      markup.includes(`<a href="${link.href}"`),
      `${link.href} is not rendered as an <a href>`
    );
  }

  // The builder call to action sits in the same container and had the identical defect.
  assert.ok(markup.includes('<a href="/resume-builder"'), 'the builder CTA is not an anchor');
});

test('no strip destination is still rendered inside a button', () => {
  for (const link of RESUME_MAP_LINK_STRIP) {
    const insideButton = new RegExp(
      `<button[^>]*>(?:(?!</button>)[\\s\\S])*${link.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`
    );
    assert.equal(
      insideButton.test(markup),
      false,
      `${link.label} is still wrapped in a <button>`
    );
  }

  assert.equal(
    /<button[^>]*>(?:(?!<\/button>)[\s\S])*Open Resume Builder/.test(markup),
    false,
    'the builder CTA is still wrapped in a <button>'
  );
});

test('the country index keeps its 47 anchors and the strip adds no duplicates of them', () => {
  const countryAnchors = markup.match(/href="\/country\/[a-z]{2}"/g) ?? [];
  const unique = new Set(countryAnchors);
  assert.equal(unique.size, 47, 'expected 47 distinct country guide anchors on /resume-map');
});
