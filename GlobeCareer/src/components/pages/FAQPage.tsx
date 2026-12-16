import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';

interface FAQItem {
  q: string;
  category: 'Photos' | 'International Rules' | 'ATS & Formatting' | 'Privacy & Technical' | 'Jobs & Verification';
  a: string;
  related?: { href: string; label: string }[];
}

const FAQS: FAQItem[] = [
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
    a: 'GlobeCareer does not sell resume data. Without an account, resume content, uploaded photographs and generated files stay in your browser’s local storage and memory. If you choose to sign in, only your account email and job-tracker entries sync to our Firebase database; resume drafts and generated letters are not uploaded. Contact-form messages are handled separately as described in the privacy policy.',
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

export const FAQPage: React.FC = () => {
  const [openIndices, setOpenIndices] = useState<number[]>([0, 1]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const toggleIndex = (idx: number) => {
    if (openIndices.includes(idx)) {
      setOpenIndices(openIndices.filter(i => i !== idx));
    } else {
      setOpenIndices([...openIndices, idx]);
    }
  };

  const categories = ['All', 'Photos', 'International Rules', 'ATS & Formatting', 'Privacy & Technical', 'Jobs & Verification'];

  const filtered = FAQS.filter(faq => {
    const matchesCat = activeCategory === 'All' || faq.category === activeCategory;
    const matchesSearch = !search || faq.q.toLowerCase().includes(search.toLowerCase()) || faq.a.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-3">
        <span className="text-xs uppercase font-bold tracking-widest text-blue-600 block">
          Knowledge Base &amp; International Hiring
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-neutral-100 tracking-tight">
          Frequently Asked Questions
        </h1>
        <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
          Clear answers about photo conventions, international formats, ATS parsing, privacy and job verification.
        </p>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {categories.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                activeCategory === cat 
                  ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900' 
                  : 'bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions..."
            aria-label="Search frequently asked questions"
            className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded-xl focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          Questions and answers
        </h2>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          Browse by category or search the questions below. Each answer links to the country guide or tool it
          refers to where that is useful.
        </p>
      </div>

      {/* Accordion List */}
      <div className="space-y-3">
        {filtered.map((faq, idx) => {
          const isOpen = openIndices.includes(idx);
          return (
            <div
              key={idx}
              className="border border-neutral-200 dark:border-neutral-800 rounded-2xl bg-white dark:bg-neutral-900 overflow-hidden transition-all shadow-xs"
            >
              <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                <button
                  type="button"
                  onClick={() => toggleIndex(idx)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${idx}`}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <span className="text-xs font-mono font-bold text-neutral-400">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                      {faq.q}
                    </span>
                  </span>
                  <span className="shrink-0 text-neutral-500">
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </span>
                </button>
              </h2>

              <div
                id={`faq-answer-${idx}`}
                className={`px-5 pb-5 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed border-t border-neutral-100 dark:border-neutral-800/60 pt-3 ${
                  isOpen ? '' : 'hidden'
                }`}
              >
                <p>{faq.a}</p>
                {faq.related?.length ? (
                  <p className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1">
                    {faq.related.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        className="font-semibold text-blue-600 dark:text-blue-400 underline hover:text-blue-700 dark:hover:text-blue-300"
                      >
                        {link.label}
                      </a>
                    ))}
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
        {filtered.length === 0 ? (
          <p className="text-sm text-neutral-600 dark:text-neutral-400 py-4">
            No question matches that search. Try another term or browse all categories.
          </p>
        ) : null}
      </div>

      <div className="p-6 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-2">
        <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
          Did not find your answer?
        </h2>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          If your question is about a specific country, open that country&rsquo;s guide from the{" "}
          <a href="/country-guides" className="text-blue-600 dark:text-blue-400 font-semibold underline hover:text-blue-700 dark:hover:text-blue-300">country guide directory</a>{" "}
          and check the sources panel on the page. For everything else, send us a message through the{" "}
          <a href="/contact" className="text-blue-600 dark:text-blue-400 font-semibold underline hover:text-blue-700 dark:hover:text-blue-300">contact page</a>{" "}
          and we will reply within two business days.
        </p>
      </div>
    </div>
  );
};
