import React from 'react';

export interface FaqItem {
  q: string;
  a: string;
}

interface FaqSectionProps {
  title: string;
  eyebrow?: string;
  intro?: string;
  items: FaqItem[];
}

/**
 * Shared FAQ band used by tool pages and guides.
 * Alignment matches the site footer (max-w-7xl, px-4 sm:px-6 lg:px-8).
 * Questions sit in two balanced columns (left half / right half).
 * Typography inherits the site fonts: headings use --font-heading, body uses --font-sans.
 */
export const FaqSection: React.FC<FaqSectionProps> = ({
  title,
  eyebrow = 'Frequently asked questions',
  intro,
  items
}) => {
  const mid = Math.ceil(items.length / 2);
  const left = items.slice(0, mid);
  const right = items.slice(mid);

  const renderItem = (item: FaqItem) => (
    <details
      key={item.q}
      className="group rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/40 open:bg-white dark:open:bg-neutral-900 px-5 py-4 transition-colors"
    >
      <summary className="cursor-pointer list-none flex items-start justify-between gap-3 text-sm sm:text-base font-bold text-neutral-900 dark:text-neutral-100">
        <h3 className="font-bold">{item.q}</h3>
        <span
          aria-hidden="true"
          className="mt-0.5 shrink-0 inline-flex h-5 w-5 items-center justify-center rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 text-sm leading-none group-open:rotate-45 transition-transform"
        >
          +
        </span>
      </summary>
      <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
        {item.a}
      </p>
    </details>
  );

  return (
    <section className="w-full bg-white dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-2xl">
          <span className="block text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
            {eyebrow}
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            {title}
          </h2>
          {intro && (
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              {intro}
            </p>
          )}
        </div>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div className="space-y-4">{left.map(renderItem)}</div>
          <div className="space-y-4">{right.map(renderItem)}</div>
        </div>
      </div>
    </section>
  );
};
