export interface FAQItem {
  q: string;
  category: 'Photos' | 'International Rules' | 'ATS & Formatting' | 'Privacy & Technical' | 'Jobs & Verification';
  a: string;
  related?: { href: string; label: string }[];
}

export const FAQS: FAQItem[] = [
  {
    q: 'Why are photographs discouraged in the United States and United Kingdom, but expected in Germany and Japan?',
    category: 'Photos',
    a: 'In the US, Canada, the UK and Australia, careers guidance advises leaving photographs off a CV so that screening focuses on skills rather than appearance, and many large employers run image-heavy documents through parsers that handle them poorly. Anti-discrimination law in these countries governs hiring decisions but does not ban a CV photo. In Germany, Austria, Switzerland, Japan and the UAE, a formal professional headshot is a long-standing convention rather than a legal requirement.',
    related: [
      { href: '/blog/cv-photo-europe', label: 'CV photo conventions in Europe' },
      { href: '/country-guides', label: 'All 47 country CV guides' },
    ],
  },
  {
    q: 'What is the Polish RODO clause and do I need one?',
    category: 'International Rules',
    a: 'RODO is the Polish name for the GDPR. Polish labour-law provisions set the data an employer may collect from a candidate (name, contact details, qualifications and employment history), and anything beyond that needs a lawful basis such as consent. Poland’s data protection authority (UODO) states that a blanket recruitment-consent clause attached to every CV is not appropriate, because consent must be freely given for a specific purpose. A short privacy clause is therefore a common convention that you can adapt or leave out, not a statutory condition for your application being read.',
    related: [
      { href: '/country/pl', label: 'Poland CV and privacy guide' },
      { href: '/privacy', label: 'GlobeCareer privacy policy' },
    ],
  },
  {
    q: 'What is the actual difference between a "Resume" and a "Curriculum Vitae" (CV)?',
    category: 'International Rules',
    a: 'Terminology varies by geography. In the United States and Canada, a "Resume" is a concise 1-page (maximum 2 pages for senior executives) summary of relevant skills, whereas a "CV" refers strictly to an exhaustive multi-page academic dossier. In the United Kingdom, Ireland, New Zealand, and South Africa, "CV" is the universal everyday term for what Americans call a resume. In Germany, it is termed "Lebenslauf", and in Japan "Rirekisho".',
    related: [
      { href: '/cv-vs-resume', label: 'CV vs resume: the full comparison' },
      { href: '/blog/eu-cv-format-vs-us-resume', label: 'EU CV vs US resume' },
    ],
  },
  {
    q: 'Should I use US Letter or International A4 paper format?',
    category: 'ATS & Formatting',
    a: 'If you are applying in the United States or Canada, US Letter (8.5 × 11 inches) is the usual format. In the UK, most of Europe, Australia, Singapore, India and the Middle East, A4 (210 × 297 mm) is the standard. Some employers accept either, so follow the vacancy or portal instructions. GlobeCareer defaults to the paper size stored for your selected target country.',
    related: [
      { href: '/european-cv-format', label: 'European CV format guide' },
      { href: '/country-guides', label: 'Country CV guides' },
    ],
  },
  {
    q: 'How long should an international resume be?',
    category: 'ATS & Formatting',
    a: 'In the US and Canada, 1 page is usually preferred for anyone with under 8–10 years of experience. In the UK and Ireland, 2 pages is the standard norm (a 1-page CV is often viewed as sparse). In Australia, South Africa, and the Middle East, 2 to 3 pages with comprehensive project descriptions is customary. Academic and federal resumes have their own rules, so check the specific application instructions.',
    related: [
      { href: '/resume-writing-guide', label: 'Resume writing guide' },
      { href: '/resume-word-counter', label: 'Resume word counter' },
    ],
  },
  {
    q: 'Does an ATS score guarantee that I will get an interview?',
    category: 'ATS & Formatting',
    a: 'No. No automated algorithm can guarantee an interview. Applicant Tracking Systems parse text and assist recruiters with initial filtering, but final screening is performed by human hiring managers evaluating cultural fit, portfolio depth, and team requirements. GlobeCareer ensures your document parses cleanly without formatting glitches.',
    related: [
      { href: '/ats-checker', label: 'ATS resume checker' },
      { href: '/ats-guide', label: 'ATS guide and checklist' },
    ],
  },
  {
    q: 'Does GlobeCareer store or sell my private resume data?',
    category: 'Privacy & Technical',
    a: 'GlobeCareer does not sell resume data. Without an account, resume content, uploaded photographs and generated files stay in your browser’s local storage and memory. If you choose to sign in, your account profile information (such as email address, display name and, where provided, profile photo URL), subscription or usage status, and your job-tracker entries sync to our Firebase database. Signing in does not upload resume drafts by itself. If you choose to save a resume to Cloud Resumes, the full resume content you save is uploaded to your Firebase account so it can be opened on another device. Generated letters, bios and emails are not uploaded. Contact-form messages are handled separately as described in the privacy policy.',
    related: [
      { href: '/privacy', label: 'Read the privacy policy' },
    ],
  },
  {
    q: 'Can I export both PDF and Microsoft Word DOCX formats?',
    category: 'Privacy & Technical',
    a: 'Yes. GlobeCareer provides genuine vector PDF generation (with 100% selectable text, correct margins, and zero clipping) as well as genuine native Microsoft Word (.docx) file export via the official docx document packaging specification.',
    related: [
      { href: '/resume-builder', label: 'Open the resume builder' },
      { href: '/templates', label: 'Browse resume templates' },
    ],
  },
  {
    q: 'Does GlobeCareer publish live job listings?',
    category: 'Jobs & Verification',
    a: 'Only when a vacancy can be confirmed open on the employer’s own page for that exact role. All 16 previously published listings were re-checked on 29 November 2026 and none could be confirmed, so no listings are shown right now. The jobs page explains the four checks and links official public employment portals instead. GlobeCareer does not invent vacancies or charge placement fees.',
    related: [
      { href: '/jobs', label: 'Job verification policy and official portals' },
      { href: '/job-tracker', label: 'Job application tracker' },
    ],
  },
];
