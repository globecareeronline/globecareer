import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import { FAQS } from '../../data/faq';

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
