/**
 * Sourced, market-specific detail for the countries that carry the site's
 * search demand.
 *
 * The shared country record (`countries.ts`) carries the conventions, and
 * `countryInsights.ts` carries the judgement calls. This file holds only claims
 * that come from a named public source, so each one can be checked by a reader
 * and cannot drift into folklore. Where a practice is a convention rather than
 * a legal requirement, the wording says so — see the US photograph point.
 *
 * Only markets with real search impressions are included. Adding an entry here
 * means writing a new section on that country's page, so it is a deliberate
 * change, not a template fill.
 */

export interface DeepDiveSource {
  /** Title of the cited page. */
  label: string;
  /** Who publishes it. */
  institution: string;
  /** Absolute URL of the cited page. */
  url: string;
}

export interface DeepDivePoint {
  heading: string;
  detail: string;
  source: DeepDiveSource;
}

export interface CountryDeepDive {
  intro: string;
  points: DeepDivePoint[];
}

export const COUNTRY_DEEP_DIVE: Record<string, CountryDeepDive> = {
  us: {
    intro:
      'Three things decide whether a US application reads as competent or as foreign: the federal format, what an employer may lawfully screen on, and how work authorisation is stated. Each is set out below with the public source behind it.',
    points: [
      {
        heading: 'A federal (USAJOBS) resume is two pages, not six',
        detail:
          'The Office of Personnel Management limited federal resumes to two pages from 27 September 2025; USAJOBS will not store or submit a longer one, so older advice describing a four-to-six-page federal resume is out of date. Length is not the only difference. Each job entry still needs the job title and employer, month and year start and end dates, and the hours worked per week, plus the pay plan, series and grade for any federal service. The vacancy announcement decides everything else, so read it before editing the document.',
        source: {
          label: 'Applicant guidance on the two-page resume limit',
          institution: 'US Office of Personnel Management',
          url: 'https://www.opm.gov/policy-data-oversight/hiring-information/merit-hiring-plan-resources/applicant-guidance-on-the-two-page-resume-limit',
        },
      },
      {
        heading: 'What a US employer may not screen on',
        detail:
          'The Equal Employment Opportunity Commission enforces federal laws that make it illegal to discriminate against an applicant because of race, colour, religion, sex (including pregnancy, childbirth and related medical conditions), national origin, age of 40 or older, disability or genetic information. No federal law bans a photograph on a resume: leaving it off, along with date of birth, marital status and nationality, is a hiring convention rather than a statute. Follow it anyway, because a resume carrying those details reads as non-US to the person screening it.',
        source: {
          label: 'Overview of the laws we enforce',
          institution: 'US Equal Employment Opportunity Commission',
          url: 'https://www.eeoc.gov/overview',
        },
      },
      {
        heading: 'Work authorisation: one line, and evidence behind it',
        detail:
          'Every US employer must complete Form I-9 for a new hire to verify identity and permission to work, normally within three business days of the start date, which is why recruiters ask about status early. One factual line in the header, such as "Authorised to work in the US; no sponsorship required" or the visa type with its end date, answers that question before it is asked. State only what you can evidence: a status the employer cannot verify fails at the I-9 stage regardless of how it was worded.',
        source: {
          label: 'Form I-9, Employment Eligibility Verification',
          institution: 'US Citizenship and Immigration Services',
          url: 'https://www.uscis.gov/i-9',
        },
      },
    ],
  },

  uk: {
    intro:
      'UK applications are shaped by one official CV guide and one piece of employment law: what the National Careers Service tells you to include or leave out, and the right-to-work check every employer must complete. Both are quoted below.',
    points: [
      {
        heading: 'What the official UK guidance says to leave off',
        detail:
          'The National Careers Service is explicit that a CV should not include your age, date of birth, marital status or nationality. It asks instead for contact details including a work-network profile such as LinkedIn, a short introduction, education history, work history listed most recent first with two to three lines per role written to the STAR method, and a references section. It also asks for a clear font at 11pt or larger, one consistent style throughout, and headings with bullet points, which is also the layout ATS parsers read most reliably.',
        source: {
          label: 'How to write a CV',
          institution: 'National Careers Service (UK Government)',
          url: 'https://nationalcareers.service.gov.uk/careers-advice/cv-sections',
        },
      },
      {
        heading: 'References: UK guidance recommends the opposite of the US convention',
        detail:
          'UK guidance is to write "references are available on request" rather than to list referees, and specifically not to publish someone else\u2019s contact details on your CV; most employers ask for referees only after an interview. That is the reverse of US practice, where even the phrase is now usually dropped to save space. If you are applying in both markets, keep two versions instead of compromising on one.',
        source: {
          label: 'How to write a CV \u2014 references section',
          institution: 'National Careers Service (UK Government)',
          url: 'https://nationalcareers.service.gov.uk/careers-advice/cv-sections',
        },
      },
      {
        heading: 'Right to work is checked before the first day',
        detail:
          'Employers must check that a new hire has the right to work in the UK before employment starts. British and Irish citizens prove it with original documents such as a passport; most other applicants give an online share code instead, and the employer keeps a copy of the check for two years after employment ends. A line such as "Right to work in the UK: British citizen" or "Skilled Worker visa, share code available" stops that question from becoming a delay.',
        source: {
          label: 'Checking a job applicant\u2019s right to work',
          institution: 'GOV.UK',
          url: 'https://www.gov.uk/check-job-applicant-right-to-work',
        },
      },
    ],
  },

  in: {
    intro:
      'Two things follow an Indian professional from employer to employer and are worth settling before the CV is written: the provident-fund account number, and where government-verified vacancies are actually listed. The notice-period convention is covered in the hiring points above.',
    points: [
      {
        heading: 'The UAN follows you; the PF account does not move itself',
        detail:
          'The Universal Account Number is a twelve-digit number issued by the Employees\u2019 Provident Fund Organisation. It stays with a member for life and links the member IDs issued by different employers, which is why it is quoted on joining rather than replaced. When you change jobs the balance is consolidated by filing a transfer claim (Form 13) through the EPFO member portal. Employees who treat the UAN as an employer-specific number end up with several unlinked accounts and a broken service record.',
        source: {
          label: 'Frequently asked questions \u2014 UAN and transfer',
          institution: 'Employees\u2019 Provident Fund Organisation (Government of India)',
          url: 'https://www.epfo.gov.in/faq-epfo',
        },
      },
      {
        heading: 'Government-verified vacancies have their own portal',
        detail:
          'The National Career Service is the Ministry of Labour and Employment\u2019s job-matching platform. It is free to job seekers and lists vacancies from registered employers alongside career counselling and skilling information. It is not a replacement for the private portals most Indian recruiters actually hire through, but it is the one place where a listing has passed a government registration step, which makes it worth checking before paying any agency for "guaranteed" placements.',
        source: {
          label: 'National Career Service',
          institution: 'Ministry of Labour and Employment, Government of India',
          url: 'https://www.ncs.gov.in/',
        },
      },
    ],
  },

  ca: {
    intro:
      'Canadian applications are shaped by the federal Job Bank, the work-permit rules and the short, skimmable resume convention. Each point below quotes the public source behind it.',
    points: [
      {
        heading: 'Job Bank is the federal portal and it is free',
        detail:
          'Job Bank is the Government of Canada\'s official job board. It lists up to 2,000 new jobs every day and offers a free Resume Builder, a Plus account that matches skills to vacancies, and a stream for newcomers and for temporary foreign workers. A listing on Job Bank has passed a government registration step, which makes it a useful starting point even when most hiring happens through private portals.',
        source: {
          label: 'Look for jobs in Canada',
          institution: 'Government of Canada',
          url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/new-immigrants/prepare-life-canada/prepare-work/look-jobs.html',
        },
      },
      {
        heading: 'A work permit is checked before you can apply or work',
        detail:
          'There are two kinds of work permit, employer-specific and open. Without a valid permit you cannot legally work in Canada and cannot truthfully state on an application that you are allowed to work. Job Bank runs a stream for temporary foreign workers, which is where a vacancy that supports a permit is easiest to find.',
        source: {
          label: 'Employer-specific work permits',
          institution: 'Immigration, Refugees and Citizenship Canada',
          url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada/employer-specific.html',
        },
      },
      {
        heading: 'The resume is a short, skimmable document',
        detail:
          'Job Bank describes a resume as telling an employer who you are, what you have accomplished, your qualifications and why you want the job, and usually includes contact information, an objective, work experience, education and credentials. Alberta government guidance puts the length at one to two pages. Echo the advert\'s wording because many Canadian employers screen against the National Occupational Classification.',
        source: {
          label: 'How to Write a Great Resumé',
          institution: 'Government of Alberta (alis)',
          url: 'https://alis.alberta.ca/look-for-work/resumes-and-references/how-to-write-a-great-resume',
        },
      },
    ],
  },

  au: {
    intro:
      'Australian applications are shaped by the federal Workforce Australia service and the official resume guidance. Each point below quotes the public source behind it.',
    points: [
      {
        heading: 'Workforce Australia is the official job-search service',
        detail:
          'Workforce Australia is the Australian Government service for searching and applying for jobs. It replaced jobactive on 4 July 2022. Its job search tool filters by keyword and location, and a free account lets you save jobs, set alerts and share a resume with employers.',
        source: {
          label: 'Finding a job',
          institution: 'Department of Employment and Workplace Relations, Australian Government',
          url: 'https://www.dewr.gov.au/aii/employment/finding-job',
        },
      },
      {
        heading: 'The official resume guidance sets a two-page target',
        detail:
          'Workforce Australia says a resume should include personal details, skills, work or employment history, education, qualifications and licences, and referee contact details, and should be about two pages long. The What\'s Next guidance puts the limit at one to two pages and asks for an easy-to-read font and a simple layout. Referees are commonly listed with contact details because Australian employers do contact them.',
        source: {
          label: 'Write a resume',
          institution: 'Workforce Australia',
          url: 'https://www.workforceaustralia.gov.au/individuals/coaching/job-applications/resumes',
        },
      },
      {
        heading: 'Work rights are checked through VEVO',
        detail:
          'The Department of Employment and Workplace Relations directs migrants to check their visa details and conditions through Visa Entitlement Verification Online (VEVO) before applying, and to confirm the right visa to work. Stating your work status plainly in the header, rather than leaving it to be asked, matches that screening step.',
        source: {
          label: 'Resources for migrants looking for work in Australia',
          institution: 'Department of Employment and Workplace Relations, Australian Government',
          url: 'https://www.dewr.gov.au/employment/finding-job/resources-migrants-looking-work-australia',
        },
      },
    ],
  },

  de: {
    intro:
      'German applications are shaped by the Federal Employment Agency\'s guidance on the Lebenslauf and on job search. Each point below quotes the public source behind it.',
    points: [
      {
        heading: 'The federal jobs portal and the Make it in Germany portal',
        detail:
          'The Bundesagentur für Arbeit runs one of Germany\'s largest online job boards, with free registration, saved searches and alerts, and the agency is present across the country. Make it in Germany is the federal government portal for skilled workers from abroad. Both are free to job seekers and do not charge a placement fee.',
        source: {
          label: 'Einen Job in Deutschland suchen',
          institution: 'Bundesagentur für Arbeit',
          url: 'https://www.arbeitsagentur.de/arbeiten-in-deutschland/jobs-finden',
        },
      },
      {
        heading: 'The Lebenslauf is tabular and at most two pages',
        detail:
          'The Federal Employment Agency says a Lebenslauf should be tabular and chronological, run to at most two A4 pages, and list personal details, education, vocational training or study, work experience with month and year dates, and skills. Gaps of two or three months need not be explained; longer gaps should be stated briefly and factually. Keywords from the vacancy should appear in the document because many employers run it through an applicant tracking system first.',
        source: {
          label: 'Den perfekten Lebenslauf erstellen',
          institution: 'Bundesagentur für Arbeit',
          url: 'https://www.arbeitsagentur.de/bildung/bewerbung/lebenslauf',
        },
      },
      {
        heading: 'A photo is a convention, not a requirement',
        detail:
          'The Federal Employment Agency states that a Bewerbungsfoto is no longer obligatory and that employers may not require one, while noting that many applicants still include one. A signed, dated tabular CV with copies of Zeugnisse (employment and degree certificates) and a separate Anschreiben remains the standard package for German-speaking employers.',
        source: {
          label: 'Bewerbungsunterlagen: Das gehört rein',
          institution: 'Bundesagentur für Arbeit',
          url: 'https://www.arbeitsagentur.de/bildung/bewerbung/bewerbungsunterlagen',
        },
      },
    ],
  },

  sg: {
    intro:
      'Singapore hiring is shaped by the Ministry of Manpower\'s work-pass framework and the official job-search channels. Each point below quotes the public source behind it.',
    points: [
      {
        heading: 'Work-pass eligibility is checked against a two-stage framework',
        detail:
          'For an Employment Pass, the Ministry of Manpower applies a two-stage eligibility framework: first the candidate must earn at least the EP qualifying salary, benchmarked to the top third of local PMET salaries by age; then, unless exempted, the candidate must pass the points-based COMPASS assessment. Candidates who fail the first stage are not eligible regardless of COMPASS points.',
        source: {
          label: 'Eligibility for Employment Pass',
          institution: 'Ministry of Manpower, Singapore',
          url: 'https://www.mom.gov.sg/passes-and-permits/employment-pass/eligibility',
        },
      },
      {
        heading: 'MyCareersFuture is the government job portal',
        detail:
          'MyCareersFuture is Singapore\'s government job portal and lists vacancies from employers who are registered with the portal. It is free to job seekers and is the place to check that a vacancy has passed a government registration step, which is useful when weighing offers from agencies.',
        source: {
          label: 'MyCareersFuture',
          institution: 'Government of Singapore',
          url: 'https://www.mycareersfuture.gov.sg/',
        },
      },
    ],
  },

  pk: {
    intro:
      'Pakistani government hiring runs through the NEXT portal, which sets out exactly what a profile must contain. Each point below quotes that portal.',
    points: [
      {
        heading: 'The NEXT portal is the national government job board',
        detail:
          'The NEXT Portal is the Government of Pakistan\'s national platform for job seekers and employers. It lists government, overseas and a small number of private vacancies, and it is free to job seekers. A profile must include personal details (including date of birth) and at least one qualification before an application can be submitted; experience is required only when the vacancy asks for it.',
        source: {
          label: 'How to apply for a job',
          institution: 'NEXT Portal, Government of Pakistan',
          url: 'https://jobs.gov.pk/JobSeeker/HowToApply',
        },
      },
      {
        heading: 'Profile completeness is scored, not just checked',
        detail:
          'The portal weights a profile as 35% personal details, 30% qualifications, 30% experience and 5% questionnaire. That is a useful checklist for any Pakistani application: personal details and qualifications first, then experience, with the questionnaire optional but helpful for age relaxation.',
        source: {
          label: 'How to apply for a job',
          institution: 'NEXT Portal, Government of Pakistan',
          url: 'https://jobs.gov.pk/JobSeeker/HowToApply',
        },
      },
      {
        heading: 'CNIC and photo belong to the official process, not the CV',
        detail:
          'The NEXT portal asks for CNIC and a photo inside the verified profile, and employers in banking, teaching and government-linked sectors often expect a photo on the CV. For private-sector and multinational applications a photo is usually not expected. Keeping the CNIC off the CV and supplying it only through an official hiring process reduces identity-theft risk.',
        source: {
          label: 'How to apply for a job',
          institution: 'NEXT Portal, Government of Pakistan',
          url: 'https://jobs.gov.pk/JobSeeker/HowToApply',
        },
      },
    ],
  },
};

export function getCountryDeepDive(countryId?: string | null): CountryDeepDive | null {
  if (!countryId) return null;
  return COUNTRY_DEEP_DIVE[countryId] ?? null;
}
