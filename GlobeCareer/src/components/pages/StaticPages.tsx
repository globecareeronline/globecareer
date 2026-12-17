import React, { useState } from 'react';
import { Mail, Shield, CheckCircle2, Trash2, Send } from 'lucide-react';
import { TurnstileWidget } from '../TurnstileWidget';

export const AboutUsPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="space-y-3">
        <span className="text-xs uppercase font-bold tracking-widest text-blue-600 block">
          Our Mission & Architecture
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-neutral-100 tracking-tight">
          About GlobeCareer
        </h1>
        <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
          GlobeCareer was built on a single observation: talent is global, but hiring conventions are local. An
          outstanding engineer from Europe applying to a US employer should not be discarded because their resume
          carries a photo, and an experienced marketing manager applying in Germany should not be overlooked because
          their application lacks a Tabellarischer Lebenslauf. The site exists to remove that formatting gap.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-6 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-2">
          <span className="text-xs font-bold text-neutral-900 dark:text-neutral-100 block">47 Country Guides</span>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Each profile collects local CV terminology, expected length, photo conventions, personal-data rules and
            ATS notes. Where a public source is available, the page names it and links to it so you can check the
            guidance yourself.
          </p>
        </div>
        <div className="p-6 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-2">
          <span className="text-xs font-bold text-neutral-900 dark:text-neutral-100 block">Privacy by Default</span>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Resume content, letters and generated documents are produced in your browser. The core tools need no
            account, and account sign-in is optional: it syncs the job tracker across devices and governs the internal administrator console.
          </p>
        </div>
        <div className="p-6 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-2">
          <span className="text-xs font-bold text-neutral-900 dark:text-neutral-100 block">Genuine Exports</span>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Selectable-text vector PDFs and native Microsoft Word (.docx) files, produced on your device rather than
            rendered as screenshots of a document.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          Who GlobeCareer is for
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          <li><strong>People applying outside their home country</strong>, who need to know whether a photo, date of birth or nationality belongs on the document at all.</li>
          <li><strong>Relocating professionals</strong> who have one strong CV in one convention and need a credible version in another.</li>
          <li><strong>Students and first-time applicants</strong> who need a defensible structure before they have a long work history to fill it.</li>
          <li><strong>Career changers</strong> who need to reframe existing experience for a different market or sector without inventing anything.</li>
          <li><strong>Recommenders and referees</strong> asked to produce a letter and unsure what a useful one contains.</li>
        </ul>
      </div>

      <div className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          What is inside the site
        </h2>
        <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          The site is a set of free tools plus the reference material needed to use them well:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl space-y-1">
            <span className="font-bold text-neutral-900 dark:text-neutral-100">Document builders</span>
            <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Resume and CV builder, cover letter builder, recommendation letter builder, resignation letter generator,
              and the job application email generator.
            </p>
          </div>
          <div className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl space-y-1">
            <span className="font-bold text-neutral-900 dark:text-neutral-100">Writing helpers</span>
            <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Resume bullet generator, summary and objective generator, professional bio generator, and the resume word
              counter.
            </p>
          </div>
          <div className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl space-y-1">
            <span className="font-bold text-neutral-900 dark:text-neutral-100">Checking and organisation</span>
            <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
              ATS resume checker, interview preparation, and a job application tracker that keeps a search in one board.
            </p>
          </div>
          <div className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl space-y-1">
            <span className="font-bold text-neutral-900 dark:text-neutral-100">Reference material</span>
            <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Country-specific CV guides, resume and role examples, letter and email templates, and ATS and formatting
              guides.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          How the country guidance is put together
        </h2>
        <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          Every country profile answers the same practical questions in a fixed order: what the document is called
          locally, how long it usually runs, whether a photo is customary, which personal details belong on it, which
          paper size and date format to use, and what automated screening typically expects. The profiles try to keep
          three different things apart, because applicants routinely confuse them:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          <li><strong>Legal requirements</strong>, such as data-protection rules that limit what an employer may collect.</li>
          <li><strong>Common conventions</strong>, such as a photo being customary in one market and discouraged in another. These are habits, not laws.</li>
          <li><strong>General recommendations</strong>, which are our editorial judgement and can reasonably be ignored when an employer asks for something specific.</li>
        </ul>
        <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          Where practice varies by industry, employer size or region, the guide says so rather than presenting one
          rule as universal. Each page links the public bodies and university careers services behind its claims so
          you can check them yourself, starting from the{" "}
          <a href="/country-guides" className="text-blue-600 dark:text-blue-400 font-semibold underline hover:text-blue-700 dark:hover:text-blue-300">complete country guide directory</a>.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          Who writes and reviews this site
        </h2>
        <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          The guides, templates and tools are written and maintained by the GlobeCareer editorial team under a house
          name rather than under individual bylines. That is a deliberate choice about accuracy: we will not publish
          an invented author name, a fabricated biography, a list of qualifications nobody can check, or a &ldquo;reviewed
          by&rdquo; credit for an expert who did not review the page. An organisation-only byline is less impressive
          than a named specialist and more honest than a made-up one.
        </p>
        <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          Every page is prepared the same way:
        </p>
        <ol className="list-decimal pl-5 space-y-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          <li>
            The practical question comes first. A page exists because an applicant has to make a decision — whether a
            photo belongs on a German CV, how long a UK CV runs, which paper size a US employer expects — not because a
            keyword needs a landing page.
          </li>
          <li>
            Country guidance is checked against public bodies, regulators and university careers services. Where a
            claim comes from a particular source, the page names it and links to it when a stable public URL exists.
          </li>
          <li>
            Legal requirements, common conventions and our own recommendations are kept apart, because they carry very
            different weight. Where a practice is a habit rather than a rule, the page says so.
          </li>
          <li>
            No statistic, salary, deadline or legal reference is added without a source. Where we could not verify a
            figure, we left it out rather than estimating it.
          </li>
          <li>
            A page&rsquo;s last-updated date changes when its content changes, not on a schedule. A page that still reads
            correctly keeps its old date.
          </li>
        </ol>
        <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          The tools on this site — the CV and cover-letter builders, recommendation and resignation letter generators,
          application email writer, ATS checker, interview preparation and writing helpers such as the bullet, summary
          and word-count tools — are maintained alongside the guides and follow the same rules: no fabricated data, no
          invented statistics, and corrections published when a source changes. They are free to use and do not
          require an account.
        </p>
        <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          When a reader reports that something is out of date, we re-check it against the source, correct the page and
          change its date. If you need to know why a particular statement is on a page, ask through the{" "}
          <a href="/contact" className="text-blue-600 dark:text-blue-400 font-semibold underline">contact page</a>{" "}
          and we will point you at the source behind it.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          What GlobeCareer deliberately does not do
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          <li>It does not guarantee interviews, offers or visa outcomes, and it does not promise that a formatted document will pass every screening system.</li>
          <li>It does not give legal, immigration or tax advice. Country pages describe hiring conventions and cite public sources; they are not a substitute for an official checklist.</li>
          <li>It does not write claims about you that you did not provide, and it does not invent employers, dates, degrees or achievements.</li>
          <li>It does not sell resume data, and the core tools require no payment details.</li>
          <li>It is not a recruiter or staffing agency, and it has no influence over any employer's decision.</li>
        </ul>
      </div>

      <div className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          Corrections and feedback
        </h2>
        <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          Hiring conventions change, and country guidance goes stale faster than most content on a careers site. If a
          page describes a practice that no longer matches what you are seeing in a market, tell us which page and what
          changed: <a href="/contact" className="text-blue-600 dark:text-blue-400 font-semibold underline hover:text-blue-700 dark:hover:text-blue-300">contact GlobeCareer</a>. The{" "}
          <a href="/privacy" className="text-blue-600 dark:text-blue-400 font-semibold underline hover:text-blue-700 dark:hover:text-blue-300">privacy policy</a> explains what the site stores and where, and the{" "}
          <a href="/terms" className="text-blue-600 dark:text-blue-400 font-semibold underline hover:text-blue-700 dark:hover:text-blue-300">terms of service</a> set out the rules for using the tools.
        </p>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [savedWithoutNotice, setSavedWithoutNotice] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;
    setError(null);

    if (!token) {
      setError('Please complete the verification check before sending.');
      return;
    }

    setPending(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message, turnstileToken: token }),
      });

      let payload: { error?: string; notified?: boolean } | null = null;
      try {
        payload = (await response.json()) as { error?: string; notified?: boolean };
      } catch {
        payload = null;
      }

      if (!response.ok) {
        setError(payload?.error || 'We could not send your message right now. Please try again.');
        setToken(null);
        setResetKey((value) => value + 1);
        return;
      }

      setSavedWithoutNotice(payload?.notified === false);
      setSubmitted(true);
    } catch {
      setError('We could not reach the server. Please check your connection and try again.');
      setToken(null);
      setResetKey((value) => value + 1);
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-3">
        <span className="text-xs uppercase font-bold tracking-widest text-blue-600 block">
          Get in Touch
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-neutral-100 tracking-tight">
          Contact GlobeCareer Support
        </h1>
                          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          Have questions about country guidelines, legal compliance, or document exports? Reach out to our team.
        </p>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          New here? Read{" "}
          <a href="/about" className="text-blue-600 dark:text-blue-400 font-semibold underline hover:text-blue-700 dark:hover:text-blue-300">
            about how GlobeCareer is put together
          </a>{" "}
          and the{" "}
          <a href="/terms" className="text-blue-600 dark:text-blue-400 font-semibold underline hover:text-blue-700 dark:hover:text-blue-300">
            terms of service
          </a>{" "}
          that govern the tools.
        </p>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          We typically reply within two business days. To help us respond faster, include the country
          or role you are asking about, the tool or page you were using, and any error message you saw.
          For privacy questions, see our{" "}
          <a href="/privacy" className="text-blue-600 dark:text-blue-400 font-semibold underline hover:text-blue-700 dark:hover:text-blue-300">
            privacy policy
          </a>{" "}
          before sending personal details.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          What we can help with
        </h2>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          GlobeCareer is a small editorial team, so the messages we can act on fastest are specific and
          verifiable. The topics below are the ones we handle directly.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl space-y-1">
            <h3 className="font-bold text-neutral-900 dark:text-neutral-100">Country guideline corrections</h3>
            <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
              A practice that no longer matches what you see in a market, a broken or outdated source link,
              or a rule we described as common that an employer now treats differently.
            </p>
          </div>
          <div className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl space-y-1">
            <h3 className="font-bold text-neutral-900 dark:text-neutral-100">Tool and export issues</h3>
            <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
              A builder that will not load, an export that is blank or clipped, a field that rejects valid
              input, or a page that looks wrong on your device or browser.
            </p>
          </div>
          <div className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl space-y-1">
            <h3 className="font-bold text-neutral-900 dark:text-neutral-100">Privacy and data requests</h3>
            <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Questions about what the site stores, a request to remove a synced copy of your tracker data,
              or a report of something that looks like a data leak. See the{" "}
              <a href="/privacy" className="text-blue-600 dark:text-blue-400 font-semibold underline hover:text-blue-700 dark:hover:text-blue-300">privacy policy</a>{" "}
              first.
            </p>
          </div>
          <div className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl space-y-1">
            <h3 className="font-bold text-neutral-900 dark:text-neutral-100">Accessibility and language</h3>
            <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
              A page that does not work with a keyboard or screen reader, text that is hard to read, or a
              translation or country name that is wrong.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          Before you send a message
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          <li>Include the country or role you are asking about and the exact page or tool you were using.</li>
          <li>For a bug, include your browser and device, and copy any error message you saw.</li>
          <li>For a guideline correction, link the public source you are relying on, if you have one.</li>
          <li>Do not send CVs, identity documents, passwords, or other sensitive personal data through this form.</li>
        </ul>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          We cannot give legal, immigration, tax, or recruitment advice, and we cannot influence any
          employer&rsquo;s hiring decision. Messages asking for those are read but cannot be answered with the
          specific guidance you would need.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          Other ways to reach us
        </h2>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          If the form does not work for you, or you prefer email, write to{" "}
          <span className="font-mono">info@globecareer.online</span>. Messages sent to that address are read by
          the same team and answered on the same schedule.
        </p>
      </div>

      <div className="p-8 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl shadow-sm">
        {submitted ? (
          <div className="p-6 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
              Message Received
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 max-w-sm mx-auto">
              Thank you for contacting GlobeCareer. Your message has been received and saved, and our team
              reviews all inquiries promptly.
            </p>
            {savedWithoutNotice && (
              <p className="text-xs text-neutral-600 dark:text-neutral-400 max-w-sm mx-auto">
                Our email notification is delayed right now, but your message is stored safely and will be
                reviewed. If you need a reply sooner, write to info@globecareer.online.
              </p>
            )}
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="text-xs font-semibold text-blue-600 hover:underline pt-2"
            >
              Send another message
            </button>
          </div>
        ) : (
          <>
            <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 mb-4">
              Send us a message
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Your Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-700 rounded-xl focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@example.com"
                className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-700 rounded-xl focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Inquiry or Message <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your inquiry or suggested country guideline update..."
                className="w-full p-3 bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-700 rounded-xl focus:outline-none leading-relaxed"
              />
            </div>
            <div className="pt-1">
              <TurnstileWidget onToken={setToken} resetKey={resetKey} />
            </div>
            {error ? (
              <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 leading-relaxed">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={pending}
              className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 rounded-xl hover:bg-neutral-800 transition-colors flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Send className="w-3.5 h-3.5" />
              Send Message
            </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export const PrivacyPolicyPage: React.FC = () => {
  const [cleared, setCleared] = useState(false);

  const handleClearData = () => {
    // Purge every key this app owns (current "globecareer_*" and legacy "globecv_*"
    // prefixes: resume draft, tracker applications, interview answers, preferences),
    // leaving data owned by other origins/apps untouched.
    Object.keys(localStorage)
      .filter((key) => key.startsWith('globecareer_') || key.startsWith('globecv_'))
      .forEach((key) => localStorage.removeItem(key));
    setCleared(true);
    setTimeout(() => setCleared(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-3">
        <span className="text-xs uppercase font-bold tracking-widest text-blue-600 block">
          Client-Side Privacy Guarantee
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-neutral-100 tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Last updated: December 2026.
        </p>
      </div>

      <div className="p-8 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl shadow-sm space-y-5 text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed">
        <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
          1. Data Minimization & Local Storage Architecture
        </h2>
        <p>
          GlobeCareer operates under strict privacy-by-design standards. We do not require registration or personal account creation. Any information you input into the resume or cover letter builder—including your full name, contact information, work history, education, and uploaded photos—is stored in your browser’s local client storage (<code className="font-mono bg-neutral-100 dark:bg-neutral-800 px-1 py-0.5 rounded">window.localStorage</code>) unless you choose to sign in and save a resume to Cloud Resumes, which uploads that saved resume content to your Firebase account as described in section 5.
        </p>

        <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
          2. No Third-Party Sales or Brokerage
        </h2>
        <p>
          We never sell, rent, or monetize your resume data, employment credentials, or contact details with data brokers, recruiters, or advertisers.
        </p>

        <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
          3. Document Generation
        </h2>
        <p>
          Both PDF print output and Microsoft Word (.docx) generation occur directly in-memory on your device using client-side JavaScript libraries. Generated files are not stored on remote web servers. If you choose to save a resume to Cloud Resumes, the saved resume content is stored in Firebase as described in section 5.
        </p>

        <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
          4. What is stored on your device
        </h2>
        <p>
          Local storage is used for the documents and preferences you create, not for advertising profiles. The keys
          currently in use are <code className="font-mono bg-neutral-100 dark:bg-neutral-800 px-1 py-0.5 rounded">globecareer_resume_data</code> for the
          resume draft (a legacy <code className="font-mono bg-neutral-100 dark:bg-neutral-800 px-1 py-0.5 rounded">globecv_resume_data</code> key may
          also exist from an earlier version), <code className="font-mono bg-neutral-100 dark:bg-neutral-800 px-1 py-0.5 rounded">globecareer_applications</code> for
          the job application tracker, <code className="font-mono bg-neutral-100 dark:bg-neutral-800 px-1 py-0.5 rounded">globecareer_interview_answers</code> for
          saved interview practice answers, <code className="font-mono bg-neutral-100 dark:bg-neutral-800 px-1 py-0.5 rounded">globecareer_offline_reports</code> for
          reports queued while you are offline, and small preference keys for language, output language, theme and cookie choices. Because this data lives
          in your browser, it is available to anyone who uses the same browser profile on this device. Clearing site
          data, or using the purge control below, removes it permanently.
        </p>

        <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
          5. Optional account and cross-device sync
        </h2>
        <p>
          Account sign-in is optional. It synchronises the job application tracker between devices and stores basic
          account profile information in our Firebase (Google Cloud) database under your user ID. This includes your
          email address, display name and, for Google sign-in, profile photo URL, plus timestamps and subscription or
          usage status. If you use Cloud Resumes, the full resume content you save is stored in Firebase under your user
          ID so it can be opened on your other devices. Signing in does not upload resume drafts unless you save one to
          Cloud Resumes. Generated letters, bios and emails are not uploaded. Administrator accounts additionally control
          access to the internal contact-message console. Signing out stops further synchronisation and leaves the most
          recent copy in your browser. If you never sign in, no account record is created.
        </p>

        <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
          6. The contact form
        </h2>
        <p>
          The contact form collects the name, email address and message you type, plus a Cloudflare Turnstile
          verification token used to distinguish people from automated submissions. The message is stored in our
          Cloudflare KV namespace and a notification is then sent to our support inbox through a Google Apps Script web
          app, so that a person can reply to you. The message is stored before the notification is attempted, which means
          a mail outage does not lose a submission, and accepted messages remain readable to authorised administrators in
          an internal console. Turnstile is operated by Cloudflare and processes technical signals needed to decide
          whether the request looks automated. Do not send sensitive personal data, identity documents or full CVs
          through the contact form.
        </p>

        <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
          7. Advertising and third-party vendors
        </h2>
        <p>
          <strong className="text-neutral-900 dark:text-neutral-100">Today GlobeCareer serves no advertising.</strong>{" "}
          No advertising script is loaded on any page, no ad unit is requested, and no advertising cookie is set by
          this site. The domain has been verified with Google AdSense, but verification only confirms control of the
          domain; it is not an approval and it does not mean that ads are running.
        </p>
        <p>
          The site is built so that advertising can be added later without changing how your documents are handled.
          If ads are enabled, this page will be updated first, and the following would apply:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            Third-party vendors, including Google, may use cookies to serve ads based on your prior visits to this
            website or other websites.
          </li>
          <li>
            Google&rsquo;s use of advertising cookies enables it and its partners to serve ads to you based on your
            visit to this site and/or other sites on the internet. You can opt out of personalised advertising at any
            time in{" "}
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 font-semibold underline"
            >
              Google Ads Settings
            </a>
            , and Google explains the mechanics in its{" "}
            <a
              href="https://policies.google.com/technologies/partner-sites"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 font-semibold underline"
            >
              partner sites policy
            </a>
            .
          </li>
          <li>
            Ads would never be placed inside the resume builder, an editor, a download control or any other
            interaction surface, and each one would be labelled so it cannot be mistaken for a tool control or a
            result.
          </li>
          <li>
            Resume drafts, generated letters, bios, emails and tracker entries would not be sent to an advertiser.
            That content stays in your browser as described in sections 1 and 4 above.
          </li>
        </ul>
        <p>
          The <a href="/cookie-policy" className="text-blue-600 dark:text-blue-400 font-semibold underline">Cookie Policy</a>{" "}
          lists the advertising cookie category and provides the control for changing your choice on this device.
        </p>

        <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
          8. Cookies and similar technologies
        </h2>
        <p>
          Aside from the advertising case described above, GlobeCareer does not run retargeting trackers and does not
          sell audiences. Browser storage is used for the functionality described above, and cookies may be set by the
          infrastructure that serves the site or by the anti-bot check on the contact form. The types of cookies in
          use, and how to control them in your browser, are set out in the{" "}
          <a href="/cookie-policy" className="text-blue-600 dark:text-blue-400 font-semibold underline">Cookie Policy</a>.
        </p>
        <p>
          The companion{" "}
          <a href="/terms" className="text-blue-600 dark:text-blue-400 font-semibold underline">Terms of Service</a>{" "}
          set out the rules for using the tools and the limits on what GlobeCareer promises.
        </p>

        <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
          9. Retention and deletion
        </h2>
        <p>
          Data in your browser remains until you delete it, either through your browser settings or the purge control
          below. Data associated with an optional account remains while the account exists; signing out ends
          synchronisation but does not delete the stored copy. Contact messages accepted from the form remain in our KV store until an administrator removes them. If you want a synced copy removed and cannot do it from
          your account, write to <span className="font-mono">info@globecareer.online</span> from the address associated
          with the account and we will action the request.
        </p>

        <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
          10. Questions about this policy
        </h2>
        <p>
          Questions about how the site handles data, or a request concerning your information, can be sent through the{" "}
          <a href="/contact" className="text-blue-600 dark:text-blue-400 font-semibold underline">contact page</a> or to{" "}
          <span className="font-mono">info@globecareer.online</span>. This policy describes the current implementation of
          the site; when a feature changes how data is handled, this page is updated with it.
        </p>

        {/* Clear Data Control Button */}
        <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800">
          <div className="p-4 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="font-bold text-neutral-900 dark:text-neutral-100 block">
                Manage Your Local Resume Data
              </span>
              <span className="text-[11px] text-neutral-500">
                You can permanently purge all stored draft resumes and preferences from this device at any time.
              </span>
            </div>
            <button
              type="button"
              onClick={handleClearData}
              className="px-4 py-2 text-xs font-semibold bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 rounded-xl transition-colors flex items-center gap-1.5 shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {cleared ? 'All Stored Data Cleared!' : 'Purge All Local Data'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const TermsOfServicePage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-3">
        <span className="text-xs uppercase font-bold tracking-widest text-blue-600 block">
          Legal Agreement
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-neutral-100 tracking-tight">
          Terms of Service
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Last updated: October 2026.
        </p>
      </div>

      <div className="p-8 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl shadow-sm space-y-5 text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed">
        <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
          1. Terms of Acceptance
        </h2>
        <p>
          By accessing or using GlobeCareer, you agree to comply with and be bound by these Terms of Service. If you disagree with any portion of these terms, please discontinue using the service.
        </p>

        <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
          2. Accuracy of Representation
        </h2>
        <p>
          GlobeCareer provides formatting templates, regulatory guidelines, and structural recommendations. Users are solely responsible for ensuring the truthfulness and accuracy of all employment histories, qualifications, degrees, licenses, and achievements entered into their documents. GlobeCareer strictly condemns fabricated resumes.
        </p>

        <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
          3. No Employment Guarantee
        </h2>
        <p>
          GlobeCareer does not warrant or guarantee that utilizing our templates, ATS optimizations, or country-specific recommendations will guarantee job interviews, employment offers, or specific recruitment outcomes.
        </p>

        <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
          4. Intellectual Property
        </h2>
        <p>
          You retain complete ownership of all personal content and text you create. GlobeCareer retains all rights to its application code, formatting algorithms, and design templates.
        </p>

        <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
          5. 100% Free Access & Usage Terms
        </h2>
        <p>
          GlobeCareer provides 100% free access to all core career tools: the Resume Builder, Cover Letter Builder, Recommendation Letter Builder, Job Application Email Generator, Interview Preparation Toolkit, and ATS Resume Checker. No subscriptions, credit cards, or payment credentials are required to generate, edit, or download documents in PDF or Microsoft Word DOCX formats.
        </p>

        <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
          6. Job Listings & Anti-Scam Standards
        </h2>
        <p>
          A vacancy appears in the jobs section only when it has been read on the employer&rsquo;s own vacancy page on
          a stated date. A listing is withdrawn when that page no longer carries the role, returns an error, redirects
          somewhere else, or cannot be reached from outside. Listings are never replaced with invented vacancies,
          employers or salaries to fill the page, and no placement fee is ever charged. GlobeCareer is not an
          employer, recruiter or staffing firm, and cannot guarantee hiring decisions, interviews or employment
          offers.
        </p>

        <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
          7. Responsible Tool Usage
        </h2>
        <p>
          Users agree to provide truthful, accurate career information when generating resumes, letters of recommendation, and application materials. Automated scraping or abusive bot submissions to third-party employer portals are strictly prohibited.
        </p>

        <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
          8. Disclaimers and external links
        </h2>
        <p>
          GlobeCareer describes hiring conventions and provides document tools. It does not give legal, immigration,
          tax or recruitment advice, and its country guides are not a substitute for an official checklist from a
          government, regulator or employer. Where a page cites a public source, the source governs; if the two ever
          disagree, follow the source.
        </p>
        <p>
          Links to employer careers sites, applicant tracking systems and government job portals are provided so you
          can verify a vacancy yourself. Those sites are not under our control: their content, availability and
          application process can change without notice, and we are not responsible for them. Confirm any vacancy on
          the employer&rsquo;s own site before sending documents, and never pay a fee to apply for a job.
        </p>
      </div>
    </div>
  );
};
