import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COUNTRIES } from '../src/data/countries';
import { ARTICLES } from '../src/data/articles';
import { ROLE_EXAMPLES } from '../src/data/roleExamples';
import { ROLE_ONET_REFERENCES, getOnetSummaryUrl } from '../src/data/roleOnet';

/**
 * Guards the 2026-12-16 low-value-content remediation: country records must not
 * contradict their cited sources, factual articles must name their sources,
 * and unsupported promotional claims must not return to key pages.
 */

const readSource = (relativePath: string): string =>
  readFileSync(fileURLToPath(new URL(`../${relativePath}`, import.meta.url)), 'utf8');

const byId = new Map(COUNTRIES.map((country) => [country.id, country]));

test('country records do not contradict their cited guidance', () => {
  const france = byId.get('fr');
  assert.ok(france, 'France record is missing');
  assert.equal(france.standardLength, '1 to 2 pages (2 pages maximum)');

  const bangladesh = byId.get('bd');
  assert.ok(bangladesh, 'Bangladesh record is missing');
  assert.match(bangladesh.standardLength, /1 to 2 pages/i);
  assert.match(bangladesh.photoNotice, /vacancy or circular/i);
  assert.doesNotMatch(bangladesh.photoNotice, /expected at most|universal/i);

  const uae = byId.get('ae');
  assert.ok(uae, 'UAE record is missing');
  assert.match(uae.photoNotice, /preferred by many|practice varies/i);
  assert.doesNotMatch(uae.photoNotice, /standard and recommended/i);
});

test('the ten factual articles have HTTPS institutional sources', () => {
  const expected = [
    'europass-cv-format-explained',
    'european-cv-template',
    'eu-cv-format-vs-us-resume',
    'cv-photo-europe',
    'italian-cv-format',
    'eqf-levels-explained',
    'diploma-supplement-explained',
    'cover-letter-for-european-cv',
    'job-in-switzerland',
    'eu-work-visa-us-citizens',
  ];
  const sourced = ARTICLES.filter((article) => (article.sources?.length ?? 0) > 0);
  assert.deepEqual(sourced.map((article) => article.slug).sort(), [...expected].sort());

  for (const article of sourced) {
    for (const source of article.sources ?? []) {
      assert.ok(source.label.trim().length > 0, `${article.slug} source label is empty`);
      assert.ok(source.institution.trim().length > 0, `${article.slug} source institution is empty`);
      assert.match(source.url, /^https:\/\//, `${article.slug} has a non-HTTPS source URL`);
    }
  }

  const articlePage = readSource('src/components/pages/ArticlePage.tsx');
  assert.match(articlePage, /Sources and further reading/);
  assert.match(articlePage, /rel="noopener noreferrer"/);
});

test('key pages do not contain unsupported or outdated claims', () => {
  const checks: Record<string, RegExp> = {
    'src/components/pages/StaticPages.tsx': /salary converter|tax calculator|Each country guide on this platform lists the public sources behind each point/,
    'src/components/pages/HomePage.tsx': /Stripe, Monzo, Canva, ASML|Subscribers receive|All 9 Career Tools|Verified International Jobs Portal|47 Country legal guidelines/,
    'src/components/pages/CountryGuidesPage.tsx': /immediate rejection due to anti-bias laws|1-Page Strictly|40 Countries Grid/,
    'src/components/pages/FAQPage.tsx': /mandatory standard|within 20 seconds/,
    'src/components/pages/ReverseChronologicalGuidePage.tsx': /Over 95% of recruiters/,
    'src/components/pages/EuropeanCVFormatPage.tsx': /verified ISO A4 standards|European Union Hiring Standard/,
    'src/components/pages/JobExamplesPage.tsx': /battle-tested|18\+ Industry Repertoires/,
    'src/components/pages/CoverLetterTemplatesPage.tsx': /verified cover letter/,
    'src/components/pages/ResumeSkillsGuidePage.tsx': /verified hard skills|high-converting Google/,
    'src/components/tools/ResignationLetterGenerator.tsx': /legally sound/,
  };

  for (const [file, banned] of Object.entries(checks)) {
    assert.doesNotMatch(readSource(file), banned, `${file} still contains an outdated claim`);
  }

  const faq = readSource('src/data/faq.ts');
  assert.match(faq, /href:\s*'\/jobs'/, 'FAQ must link to the jobs page');
  assert.match(faq, /Jobs & Verification/, 'FAQ must explain job verification');
});

test('FAQ structured data is built from the visible FAQ data', () => {
  const seo = readSource('src/utils/seo.ts');
  assert.match(seo, /import \{ FAQS \} from '\.\.\/data\/faq'/);
  assert.match(seo, /mainEntity: FAQS\.map/, 'FAQPage schema must use the visible FAQ list');
  assert.doesNotMatch(seo, /What paper size should I use: A4 or US Letter\?/,
    'stale FAQ schema questions must not return');

  const faq = readSource('src/data/faq.ts');
  assert.match(faq, /Cloud Resumes/, 'FAQ privacy answer must disclose optional Cloud Resumes sync');
  assert.match(faq, /full resume content you save is uploaded/, 'FAQ must describe what Cloud Resumes uploads');
  assert.doesNotMatch(faq, /resume drafts and generated letters are not uploaded/,
    'FAQ must not claim that no resume data is uploaded');
});

test('privacy policy and AI visibility files disclose optional Cloud Resumes sync', () => {
  const privacy = readSource('src/components/pages/StaticPages.tsx');
  assert.match(privacy, /save a resume to Cloud Resumes/, 'privacy policy must disclose Cloud Resumes');
  assert.match(privacy, /full resume content you save is stored in Firebase/,
    'privacy policy must describe the stored Cloud Resumes content');

  const llms = readSource('public/llms.txt');
  const llmsFull = readSource('public/llms-full.txt');
  assert.match(llms, /Cloud Resumes/, 'llms.txt must disclose optional Cloud Resumes sync');
  assert.match(llmsFull, /Cloud Resumes/, 'llms-full.txt must disclose optional Cloud Resumes sync');
});

test('the jobs page lists the additional official public portals', () => {
  const jobs = readSource('src/components/jobs/JobsPage.tsx');
  for (const fragment of [
    'https://www.werk.nl/nl/werk-zoeken',
    'https://www.mhlw.go.jp/hellowork',
    'https://www.gov.br/pt-br/servicos/buscar-emprego-no-sistema-nacional-de-emprego-sine',
    'https://brms.boesl.gov.bd/',
    'https://u.ae/en/information-and-services/jobs/Find-a-job/searching-for-a-job',
  ]) {
    assert.ok(jobs.includes(fragment), `jobs page is missing official portal: ${fragment}`);
  }
});

test('every role guide carries a complete O*NET-SOC reference', () => {
  assert.deepEqual(
    Object.keys(ROLE_ONET_REFERENCES).sort(),
    ROLE_EXAMPLES.map((role) => role.slug).sort(),
    'each role guide must have exactly one O*NET reference',
  );

  for (const [slug, ref] of Object.entries(ROLE_ONET_REFERENCES)) {
    assert.match(ref.code, /^\d{2}-\d{4}\.\d{2}$/, `${slug}: O*NET code format`);
    assert.ok(ref.title.trim().length > 3, `${slug}: O*NET title is empty`);
    assert.ok(ref.jobZone.trim().length > 3, `${slug}: Job Zone is empty`);
    assert.ok(ref.education.trim().length > 3, `${slug}: education line is empty`);
    assert.equal(
      getOnetSummaryUrl(ref.code),
      `https://www.onetonline.org/link/summary/${ref.code}`,
      `${slug}: summary URL must point at its own code`,
    );
  }
});
