import React, { useState } from 'react';
import { COUNTRIES, searchCountries, getCountriesByRegion } from '../../data/countries';
import { CountryConfig, CountryRegion } from '../../types/country';
import { Search, Globe2, ArrowRight, ShieldCheck, AlertTriangle, FileText, CheckCircle2 } from 'lucide-react';

interface CountryGuidesPageProps {
  onSelectCountry: (countryId: string) => void;
  onStartResumeForCountry: (countryId: string) => void;
  onNavigate?: (page: string) => void;
}

const REGIONS: (CountryRegion | 'All')[] = [
  'All',
  'North America',
  'Europe',
  'Asia-Pacific',
  'Middle East',
  'Africa',
  'Latin America'
];

export const CountryGuidesPage: React.FC<CountryGuidesPageProps> = ({
  onSelectCountry,
  onStartResumeForCountry,
  onNavigate
}) => {
  const [selectedRegion, setSelectedRegion] = useState<CountryRegion | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = (selectedRegion === 'All' ? COUNTRIES : getCountriesByRegion(selectedRegion))
    .filter(c => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.cvTerminology.toLowerCase().includes(q)
      );
    });

  const getPhotoBadge = (rule: CountryConfig['photoRule']) => {
    switch (rule) {
      case 'discouraged':
        return <span className="text-[11px] font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 px-2 py-0.5 rounded">Photo Discouraged</span>;
      case 'standard':
        return <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900 px-2 py-0.5 rounded">Photo Standard</span>;
      case 'recommended':
        return <span className="text-[11px] font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-900 px-2 py-0.5 rounded">Photo Recommended</span>;
      case 'optional':
      default:
        return <span className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-300 bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 px-2 py-0.5 rounded">Photo Optional</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Page Header */}
      <div className="space-y-3">
        <span className="text-xs uppercase font-bold tracking-widest text-blue-600 block">
          Country-by-Country Hiring Guidance
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-neutral-100 tracking-tight">
          Country-Specific CV & Resume Guides (47 Countries)
        </h1>
        <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 max-w-3xl leading-relaxed">
          Hiring practices differ by country and by employer. Careers guidance in the US, UK, Canada and Australia generally advises leaving photos and personal details off a CV; in Germany, Austria, Switzerland, Japan and parts of the Gulf, a professional photo is often customary. These are conventions, not universal laws. Each guide separates common practice from legal requirements and names the public sources used where available.
        </p>
      </div>

      {/* Global Regional Differences Summary Strip with Topical Pillar Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-2 shadow-2xs">
          <div className="text-xs font-bold text-neutral-900 dark:text-neutral-100 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500"></span>
              North America &amp; Commonwealth
            </span>
            <span className="text-[10px] text-neutral-400 font-mono">1–2 pages (varies)</span>
          </div>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
            US and Canada usually use US Letter and 1–2 pages; UK CVs usually run 2 pages and Australian resumes 2–3. Photos and personal details are generally left off; anti-discrimination law governs hiring decisions but does not ban a CV photo. Learn the standard <a href="/reverse-chronological-resume-format" onClick={(e) => { e.preventDefault(); onNavigate?.('reverse-chronological'); }} className="text-blue-600 dark:text-blue-400 font-bold underline hover:text-blue-700">Reverse Chronological Resume Format</a> and verify 1-page fit using our <a href="/resume-word-counter" onClick={(e) => { e.preventDefault(); onNavigate?.('resume-word-counter'); }} className="text-blue-600 dark:text-blue-400 font-bold underline hover:text-blue-700">Resume Word Counter</a>.
          </p>
        </div>

        <div className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-2 shadow-2xs">
          <div className="text-xs font-bold text-neutral-900 dark:text-neutral-100 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              Continental Europe (EU &amp; DACH)
            </span>
            <span className="text-[10px] text-neutral-400 font-mono">1–2 pages</span>
          </div>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Germany, France, Switzerland, Netherlands: A4 paper and a one-to-two-page CV, from the tabular Lebenslauf to the French CV. Consult our <a href="/european-cv-format" onClick={(e) => { e.preventDefault(); onNavigate?.('european-cv-format'); }} className="text-blue-600 dark:text-blue-400 font-bold underline hover:text-blue-700">European CV Format Guide</a> and explore <a href="/cv-vs-resume" onClick={(e) => { e.preventDefault(); onNavigate?.('cv-vs-resume'); }} className="text-blue-600 dark:text-blue-400 font-bold underline hover:text-blue-700">CV vs Resume Differences</a>.
          </p>
        </div>

        <div className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-2 shadow-2xs">
          <div className="text-xs font-bold text-neutral-900 dark:text-neutral-100 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-500"></span>
              Middle East, Gulf &amp; APAC
            </span>
            <span className="text-[10px] text-neutral-400 font-mono">Varies by market</span>
          </div>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
            UAE, Saudi Arabia, Qatar, Japan: A professional headshot is often requested in some sectors, while visa status and notice period are practical screening questions. Scan requirements with our <a href="/ats-checker" onClick={(e) => { e.preventDefault(); onNavigate?.('ats-checker'); }} className="text-blue-600 dark:text-blue-400 font-bold underline hover:text-blue-700">ATS Resume Checker</a> and read the <a href="/ats-guide" onClick={(e) => { e.preventDefault(); onNavigate?.('ats-guide'); }} className="text-blue-600 dark:text-blue-400 font-bold underline hover:text-blue-700">ATS Guide</a>.
          </p>
        </div>
      </div>

      {/* How to read the guides */}
      <section className="p-6 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-3">
        <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
          How to read these country guides
        </h2>
        <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-4xl">
          Each guide separates three things that are easy to confuse: what the law requires, what local
          employers usually expect, and our own practical recommendation. A photo being customary in one
          market is not a legal rule there, and a law that protects candidates from discrimination does not
          automatically ban a CV photo. Where a guide relies on a public body, regulator or university
          careers service, the source is named on the page.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
            <span className="font-bold text-neutral-900 dark:text-neutral-100 block">Legal requirements</span>
            <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed mt-1">Data-protection and anti-discrimination rules that limit what an employer may collect or consider.</p>
          </div>
          <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
            <span className="font-bold text-neutral-900 dark:text-neutral-100 block">Common conventions</span>
            <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed mt-1">Local habits such as a photo, page length or personal details. They vary by sector and employer.</p>
          </div>
          <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
            <span className="font-bold text-neutral-900 dark:text-neutral-100 block">Our recommendation</span>
            <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed mt-1">Editorial advice you can adapt. Follow the vacancy when an employer asks for something specific.</p>
          </div>
        </div>
        <p className="text-xs text-neutral-500 leading-relaxed">
          Still unsure whether a photo or date of birth belongs on your CV? Read the{" "}
          <a href="/faq" className="text-blue-600 dark:text-blue-400 font-semibold underline">FAQ</a>, compare{" "}
          <a href="/blog/eu-cv-format-vs-us-resume" className="text-blue-600 dark:text-blue-400 font-semibold underline">EU and US resume formats</a>, or check{" "}
          <a href="/about" className="text-blue-600 dark:text-blue-400 font-semibold underline">how this site is researched</a>.
        </p>
      </section>

      {/* Search & Region Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search country or term (e.g. Germany, Lebenslauf)..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded-xl focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
          {REGIONS.map((region) => (
            <button
              key={region}
              type="button"
              onClick={() => setSelectedRegion(region)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                selectedRegion === region
                  ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 shadow-xs'
                  : 'bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100'
              }`}
            >
              {region}
            </button>
          ))}
        </div>
      </div>

      {/* 47 Countries Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((country) => (
          <div
            key={country.id}
            className="p-5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl hover:border-neutral-400 dark:hover:border-neutral-600 transition-all flex flex-col justify-between space-y-4 shadow-xs"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{country.flag}</span>
                  <div>
                    <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                      {country.name}
                    </h2>
                    <span className="text-xs text-neutral-500 font-mono">
                      {country.cvTerminology} · {country.paperSize.toUpperCase()}
                    </span>
                  </div>
                </div>
                {getPhotoBadge(country.photoRule)}
              </div>

              <div className="space-y-1.5 text-xs text-neutral-600 dark:text-neutral-400">
                <div className="flex justify-between py-1 border-b border-neutral-100 dark:border-neutral-800">
                  <span className="text-neutral-500">Standard Length:</span>
                  <span className="font-medium text-neutral-800 dark:text-neutral-200">{country.standardLength}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-100 dark:border-neutral-800">
                  <span className="text-neutral-500">Date Format:</span>
                  <span className="font-mono text-neutral-800 dark:text-neutral-200">{country.dateConvention}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-100 dark:border-neutral-800">
                  <span className="text-neutral-500">Dialing Code:</span>
                  <span className="font-mono text-neutral-800 dark:text-neutral-200">{country.phonePrefix}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-neutral-500">Spelling Standard:</span>
                  <span className="font-medium text-neutral-800 dark:text-neutral-200">{country.spellingVariant}</span>
                </div>
              </div>

              <p className="text-[11px] text-neutral-500 leading-relaxed line-clamp-2 italic">
                "{country.photoNotice}"
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
              <a
                href={`/country/${country.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectCountry(country.id);
                }}
                aria-label={`${country.name} CV and resume guide`}
                className="flex-1 block py-1.5 px-3 text-xs font-semibold text-neutral-800 dark:text-neutral-200 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-lg transition-colors text-center"
              >
                View {country.name} guide
              </a>
              <button
                type="button"
                onClick={() => onStartResumeForCountry(country.id)}
                className="py-1.5 px-3 text-xs font-semibold bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 hover:bg-neutral-800 rounded-lg flex items-center gap-1 transition-colors"
              >
                Create CV
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
