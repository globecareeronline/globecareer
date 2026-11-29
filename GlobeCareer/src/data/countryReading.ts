/**
 * Related reading per market. Only entries whose target article genuinely
 * covers that market's question are listed — no sitewide cross-linking.
 *
 * Lives in `src/data` (not in the page component) so the wording can be
 * covered by a regression test: the US note once claimed the ATS guide
 * explains one-page resumes, which that guide does not discuss.
 */
export interface CountryReadingItem {
  href: string;
  title: string;
  note: string;
}

export const COUNTRY_READING: Record<string, CountryReadingItem[]> = {
  de: [
    {
      href: '/blog/cv-photo-europe',
      title: 'CV photos in Europe: when a headshot is expected',
      note: 'why the German Bewerbungsfoto is customary while UK and US guidance discourages one.',
    },
    {
      href: '/blog/european-cv-template',
      title: 'European CV template: structure that survives ATS parsing',
      note: 'how the reverse-chronological European layout is assembled, section by section.',
    },
    {
      href: '/european-cv-format',
      title: 'European CV format guide',
      note: 'A4 paper, CEFR language levels and the conventions shared across EU markets.',
    },
  ],
  uk: [
    {
      href: '/blog/eu-cv-format-vs-us-resume',
      title: 'EU CV format vs US resume: what actually differs',
      note: 'why the UK uses the word CV and where the two-page convention comes from.',
    },
    {
      href: '/blog/cv-photo-europe',
      title: 'CV photos in Europe and the UK exception',
      note: 'UK guidance discourages photos; the article explains the equality-law context.',
    },
    {
      href: '/cv-vs-resume',
      title: 'CV vs resume: terminology by country',
      note: 'which markets say CV, which say resume, and what each reader expects.',
    },
  ],
  us: [
    {
      href: '/blog/eu-cv-format-vs-us-resume',
      title: 'EU CV format vs US resume: what actually changes',
      note: 'a direct comparison if you are converting a European CV for US employers.',
    },
    {
      href: '/blog/cv-photo-europe',
      title: 'Why photos are left off a US resume',
      note: 'the convention within US hiring, compared with photo-customary markets.',
    },
    {
      href: '/ats-guide',
      title: 'ATS resume handbook and checklist',
      note: 'how applicant tracking systems parse a resume, the seven formatting patterns that break them, and the readiness checklist.',
    },
  ],
};
