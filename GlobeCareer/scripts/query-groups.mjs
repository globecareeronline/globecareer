/**
 * Custom query groups for the Search Intelligence reports.
 *
 * Kept in its own module so the report builder and the regression tests read the
 * same definitions — a pattern that only exists inside a 700-line script cannot
 * be tested, which is how `ats` came to match "formats" in the first place.
 *
 * Rules these patterns follow (F6 in the Phase 2.4 review):
 *   - every term is wrapped in \b word boundaries, so `ats` cannot match
 *     "formats", `usa` cannot match "usage" and `free` cannot match "freedom";
 *   - alternatives are permissive about plurals and inflections, so tightening
 *     the boundary does not silently drop real demand ("cv", "cvs", "cv-maker"
 *     all still match resume-cv-core);
 *   - matching is case-insensitive and runs against the raw query text, so
 *     punctuation and hyphens act as separators for \b;
 *   - multiword phrases ("curriculum vitae", "cover letter") are kept as
 *     phrases rather than split into words that would match on their own.
 *
 * Patterns stay in the RE2 subset Search Console accepts (no look-around, no
 * back-references), so each one can be pasted into the Performance report's
 * filter box unchanged.
 *
 * Groups are NOT mutually exclusive: "free ats cv maker" belongs to the tool,
 * ATS, free and resume-core groups at once. That overlap is intentional — it is
 * demand several pages compete for — and it is why the group impression shares
 * in QUERY-GROUP-FILTERS.csv do not add up to 100%.
 */

export const QUERY_GROUPS = [
  {
    group: 'resume-cv-core',
    intent: 'Informational',
    page: '/resume-writing-guide',
    purpose: 'Baseline demand for resume/CV guidance.',
    pattern: '\\b(resume|resumes|cv|cvs|curriculum vitae)\\b',
  },
  {
    group: 'resume-writing',
    intent: 'Informational',
    page: '/summary-generator',
    purpose: 'Sections of a resume: summary, objective, skills, bullets.',
    pattern: '\\b(summary|summaries|objective|objectives|headline|headlines|skill|skills|bullet|bullets|phrase|phrases|sentence|sentences|achievement|achievements|work experience)\\b',
  },
  {
    group: 'generator-tools',
    intent: 'Tool-seeking',
    page: '/resume-builder',
    purpose: 'Queries asking for a tool that produces the artefact.',
    pattern: '\\b(generator|generators|builder|builders|maker|makers|creator|creators|writer|writers)\\b',
  },
  {
    group: 'template-seeking',
    intent: 'Template-seeking',
    page: '/templates',
    purpose: 'Queries asking for a format, template or example to copy.',
    pattern: '\\b(template|templates|format|formats|example|examples|sample|samples)\\b',
  },
  {
    group: 'country-specific',
    intent: 'Country-specific',
    page: '/country-guides',
    purpose: 'Country or region named in the query.',
    pattern: '\\b(bangladesh|bangladeshi|pakistan|pakistani|india|indian|uk|usa|united states|canada|canadian|australia|australian|germany|german|europe|european|europa|europian|eu|international|abroad)\\b',
  },
  {
    group: 'job-application',
    intent: 'Job application',
    page: '/jobs',
    purpose: 'Applying, hiring and interview demand.',
    pattern: '\\b(job|jobs|apply|applying|application|applications|interview|interviews|career|careers|hiring|recruit|recruiter|recruiters|recruiting|recruitment)\\b',
  },
  {
    group: 'question-based',
    intent: 'Question',
    page: '',
    purpose: 'Natural-language questions, usually answered directly in a paragraph.',
    pattern: '^(how|what|should|do|does|is|are|can|why|when|where|which)\\b',
  },
  {
    group: 'references',
    intent: 'Question',
    page: '/references-on-resume',
    purpose: 'The references-on-a-resume question family.',
    pattern: '\\breferences?\\b',
  },
  {
    group: 'letters',
    intent: 'Informational',
    page: '/resignation-letter',
    purpose: 'Resignation, recommendation and cover letters.',
    // "regain letter", "region later" and "regeneration" are spellings that
    // appear in the export for resignation demand. They are anchored to the
    // letter context on purpose: a bare "regain" also matches "how to regain
    // confidence", which has nothing to do with resignation letters.
    pattern: '\\b(resignation|resignations|resign|recommendation|recommendations|cover letter|cover letters|regain letter|region later|regeneration)\\b',
  },
  {
    group: 'ats',
    intent: 'Tool-seeking',
    page: '/ats-resume-maker',
    purpose: 'Applicant tracking system demand.',
    pattern: '\\bats\\b',
  },
  {
    group: 'free-tools',
    intent: 'Tool-seeking',
    page: '/resume-builder',
    purpose: 'Price-qualified demand — the strongest commercial signal in this data set.',
    pattern: '\\bfree\\b',
  },
];

/**
 * True when the query matches the group's pattern.
 * A pattern that fails to compile matches nothing rather than throwing inside a
 * report run.
 */
export const matchesGroup = (pattern, text) => {
  try {
    return new RegExp(pattern, 'i').test(String(text));
  } catch {
    return false;
  }
};

/** Every group whose pattern matches, in definition order. */
export const groupsFor = (text) => QUERY_GROUPS.filter((g) => matchesGroup(g.pattern, text));
