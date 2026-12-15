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
  ae: {
    intro:
      'UAE applications are shaped by two different questions that are easy to confuse: what the labour law and the Wage Protection System require, and what recruiters in Dubai and Abu Dhabi expect on the page. The points below separate the two, with the public source behind each.',
    points: [
      {
        heading: 'No legal minimum wage, but WPS governs how pay is paid',
        detail:
          'The UAE government states that no minimum salary is stipulated in the UAE Labour Law. What is regulated is payment: MoHRE-registered establishments must pay wages through the Wage Protection System on the due date, and the prior month\'s salary is due on the first day of each Gregorian month under Ministerial Resolution 340 of 2026. The WPS compliance threshold is at least 85% of total wages due on time, where lawful deductions apply. A salary figure on a CV is therefore a market expectation, not a legal floor; state a range you can evidence rather than a number copied from a job board.',
        source: {
          label: 'Payment of salaries/wages',
          institution: 'UAE Government (u.ae)',
          url: 'https://u.ae/en/information-and-services/jobs/Sector-of-employment/employment-in-the-private-sector/payment-of-wages',
        },
      },
      {
        heading: 'Work permit status is a legal gate, not a formality',
        detail:
          'Working in the UAE without a valid MoHRE-issued work permit is illegal, and employers may not employ a worker without a permit issued under MoHRE procedures. The government lists several permit types, including permits for overseas hires, transfers and family-sponsored residents. State your status plainly in the header (for example "UAE residence visa, transferable" or "requires employer-sponsored work permit") so the recruiter can place you in the right process before investing interview time.',
        source: {
          label: 'Work permits',
          institution: 'UAE Government (u.ae)',
          url: 'https://u.ae/en/information-and-services/jobs/Sector-of-employment/employment-in-the-private-sector/work-permits',
        },
      },
      {
        heading: 'Photo and nationality are market conventions, not legal rules',
        detail:
          'The two main Dubai recruitment guides disagree on how expected a photo is: Bayt says it depends on the role and is unnecessary for most positions, while GulfTalent says most Dubai companies prefer one, especially in customer-facing roles, and that photos are less common at multinationals and for senior roles. Both agree that nationality and, where relevant, visa status belong on the page, and that the CV should run to one or two pages. Because the sources differ, follow the vacancy\'s instruction and the employer\'s sector rather than assuming a universal rule. For ATS screening, both guides favour a simple, text-based layout without tables or graphics.',
        source: {
          label: 'What Is a Good CV Format for UAE Jobs in 2025?',
          institution: 'Bayt.com',
          url: 'https://www.bayt.com/en/blog/32302/what-is-a-good-cv-format-for-uae-jobs-in-2025',
        },
      },
      {
        heading: 'Salary figures are market benchmarks, not offers',
        detail:
          'Hays defines its GCC salary figures as total fixed monthly salary packages in AED, as of Q4 2025, drawn from recruitment data and employer and professional survey input. That makes the guide a market benchmark for positioning your expectation, not a quote of what any employer will pay. Use it to set a defensible range and to check that your ask is in line with the market for your level and sector; do not present a Hays figure as an entitlement.',
        source: {
          label: 'Hays GCC Salary Guide 2026',
          institution: 'Hays',
          url: 'https://www.hays.ae/salary-guide',
        },
      },
    ],
  },

  jp: {
    intro:
      'Japanese applications use two different documents that are easy to conflate: the rirekisho, which is the standard form, and the shokumu-keirekisho, which expands on work history and skills. The points below set out what the official guidance actually requires and what it leaves to the employer.',
    points: [
      {
        heading: 'rirekisho and shokumu-keirekisho are different documents',
        detail:
          'Hello Work describes the rirekisho as the standard application document, covering education, work history, licences and qualifications, and the shokumu-keirekisho as a fuller account of work experience and relevant skills or achievements, commonly requested alongside it. The current Hello Work guide recommends a free-form work-history document of one to two A4 pages, tailored to the employer. Treat the rirekisho as the fixed record and the shokumu-keirekisho as the place to show results.',
        source: {
          label: 'Application documents guide',
          institution: 'Hello Work / Ministry of Health, Labour and Welfare',
          url: 'https://www.hellowork.mhlw.go.jp/doc/oubosyorui_pamphlet_070531.pdf',
        },
      },
      {
        heading: 'Photo size and recency are specified; a hanko is not',
        detail:
          'The Hello Work sample rirekisho specifies a photo of 36 to 40 mm high by 24 to 30 mm wide, recent and clear, taken within about six months, and front-facing. Follow the photo box or the employer\'s instruction if it specifies a different size. The same guide does not require a seal on the rirekisho, and for the cover letter it states that adding a seal beside the name is optional. Handwritten and typed documents are both acceptable unless the employer specifies; typed is the norm for IT and foreign-affiliated companies.',
        source: {
          label: 'Application documents guide',
          institution: 'Hello Work / Ministry of Health, Labour and Welfare',
          url: 'https://www.hellowork.mhlw.go.jp/doc/oubosyorui_pamphlet_070531.pdf',
        },
      },
      {
        heading: 'Business Japanese expectations come from employer surveys, not rules',
        detail:
          'Hello Work advises consistent desu/masu style, accurate formal names and careful, readable writing, and it distinguishes kisha (your company, in writing) from onsha (spoken usage). MHLW\'s foreign-student job-support material stresses understanding questions, asking politely when something is unclear, and answering the point asked; it sets no universal proficiency threshold. JETRO\'s FY2025 survey found that more than 70% of firms citing multilingual staffing as a reason to hire highly skilled foreign talent sought business-advanced Japanese, rising to 80% among large firms. That is demand evidence from one survey, not a rule for every role or a CV requirement.',
        source: {
          label: 'FY2025 survey on Japanese firms\' international operations',
          institution: 'Japan External Trade Organization (JETRO)',
          url: 'https://www.jetro.go.jp/ext_images/_Reports/01/23f5d9f6472b5c0d/20250042.pdf',
        },
      },
    ],
  },

  fr: {
    intro:
      'French applications are governed by official guidance on what a CV may contain and by employer expectations on length and language. The points below quote those sources and keep the claims they actually support.',
    points: [
      {
        heading: 'Photo is optional, not a legal requirement',
        detail:
          'Service-Public states that no legal details are mandatory on a CV and lists an identity photo only as something that may be included. EURES France sets the practical ceiling at two pages maximum. Europass is usable but not required: Euroguidance France states there is no obligation to use the Europass CV, while Europass itself confirms its CV can be used to apply for a job. Choose the format the vacancy or sector expects rather than assuming Europass is the French standard.',
        source: {
          label: 'Curriculum vitae (CV)',
          institution: 'Service-Public (France)',
          url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F33336?lang=fr',
        },
      },
      {
        heading: 'Adapt the wording to the vacancy',
        detail:
          'EURES France advises using the terms in the vacancy and adapting the CV and cover letter to it. That is the supported claim: mirror the advert\'s language where it is accurate, and tailor the content to the role. The sources reviewed do not establish a separate rule that the CV must be written in the same language as the vacancy; treat language choice as a vacancy-level question.',
        source: {
          label: 'Living and working conditions: France',
          institution: 'EURES',
          url: 'https://eures.europa.eu/living-and-working/living-and-working-conditions-europe/living-and-working-conditions-france_fr',
        },
      },
      {
        heading: 'Sector figures are hiring intentions, not guarantees',
        detail:
          'France Travail\'s 2026 BMO survey, published 21 April 2026, reports 2.275 million planned recruitments and 43.8% of projects considered difficult to fill, with the largest recruiting sectors listed as health and social services, hospitality and catering, and retail and distribution. These are employer intentions from a public survey, not confirmed hires or promises of availability. Use them to choose where to apply and to set realistic expectations, not to claim a job is guaranteed.',
        source: {
          label: 'BMO 2026 results',
          institution: 'France Travail',
          url: 'https://statistiques.francetravail.org/bmo/bmopub/228435',
        },
      },
    ],
  },

  br: {
    intro:
      'Brazilian CV conventions are set by practical guidance rather than a single national standard. The points below separate what the sources actually say about content from the formal-employment data they also publish.',
    points: [
      {
        heading: 'Keep it to one or two pages and leave document numbers off',
        detail:
          'IFSC recommends an objective CV of one to two pages and lists document numbers such as RG or CPF among the items to avoid. Vagas.com agrees that document numbers and other private information are unnecessary on the CV. A platform registration form may ask for a CPF; that is a registration step, not CV content. Keep identifiers off the document and supply them only through the employer\'s or platform\'s official process.',
        source: {
          label: 'Como mandar bem no curriculo e na entrevista de emprego',
          institution: 'IFSC (Instituto Federal de Santa Catarina)',
          url: 'https://www.ifsc.edu.br/web/blog/w/como-mandar-bem-no-curriculo-e-na-entrevista-de-emprego-',
        },
      },
      {
        heading: 'A photo is only for when the employer asks',
        detail:
          'IFSC states that a photo should be sent only when the employer requests it. Vagas.com notes that whether to include one depends on the role and employer. The clearest rule is therefore to omit the photo unless the vacancy asks for it, and to follow the advert when it does.',
        source: {
          label: 'Como mandar bem no curriculo e na entrevista de emprego',
          institution: 'IFSC (Instituto Federal de Santa Catarina)',
          url: 'https://www.ifsc.edu.br/web/blog/w/como-mandar-bem-no-curriculo-e-na-entrevista-de-emprego-',
        },
      },
      {
        heading: 'Use Portuguese for Brazilian vacancies',
        detail:
          'The Vagas-ACNUR guide advises filling in platform information in Portuguese so the CV appears in Brazilian employers\' vacancy searches, even when the platform interface is set to English or Spanish. For domestic postings, write the CV in Brazilian Portuguese and keep the terminology consistent with the advert. The guide does not specify a Brazilian versus European Portuguese variant.',
        source: {
          label: 'Guia Vagas e ACNUR',
          institution: 'Vagas.com and UNHCR Brazil',
          url: 'https://help.unhcr.org/brazil/wp-content/uploads/sites/8/2025/02/Guia-Vagas-e-ACNUR-2.pdf',
        },
      },
      {
        heading: 'Formal job-creation figures are sector balances, not hiring promises',
        detail:
          'The Ministry of Labour\'s Novo Caged report for January to December 2025 records positive net balances across all five broad activity groups: services +758,355, commerce +247,097, industry +144,319, construction +87,878 and agriculture +41,870. These are formal-job balances by economic activity group. They describe where formal employment grew, not how many vacancies exist for a given profile or how easy it is to be hired.',
        source: {
          label: 'Sumario executivo - acumulado e dezembro 2025',
          institution: 'Ministerio do Trabalho e Emprego (MTE)',
          url: 'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/acoes-e-programas/programas-projetos-acoes-obras-e-atividades/estatisticas-trabalho/novo-caged/2025/dezembro/sumario-executivo_-acumulado-e-dezembro-2025.pdf/@@download/file',
        },
      },
    ],
  },

  nl: {
    intro:
      'Dutch CV advice is consistent on length and photo but differs on how widely Europass is known. The points below quote the sources that support each claim and mark where the evidence stops.',
    points: [
      {
        heading: 'Two A4 pages is the normal ceiling',
        detail:
          'EURES states that a Dutch CV should normally be no more than two A4 pages, and Leiden University\'s Netherlands-specific dos and don\'ts set the same maximum. Keep the document concise and factual; Dutch hiring culture values directness over self-promotion.',
        source: {
          label: 'Living and working conditions: Netherlands',
          institution: 'EURES',
          url: 'https://eures.europa.eu/living-and-working/living-and-working-conditions-europe/living-and-working-conditions-netherlands_en',
        },
      },
      {
        heading: 'A photo is optional, not expected',
        detail:
          'WUR\'s guide makes the photo optional: include one only if you are comfortable, noting that photos are often preferred in the Netherlands while personal preference comes first. Leiden\'s guidance is consistent with keeping the CV focused on content. Omit the photo if you prefer, and include one only when the vacancy or sector expects it.',
        source: {
          label: 'How to write a CV',
          institution: 'Wageningen University & Research (WUR)',
          url: 'https://support.wur.nl/esc?id=kb_article&sysparm_article=KB0017218',
        },
      },
      {
        heading: 'Europass is not yet widely known among Dutch employers',
        detail:
          'EURES states that the Europass CV is not yet widely known or established among Dutch employers, and that a customary Dutch CV is preferable for unsolicited applications, with Europass possibly suiting agricultural and lower-skilled applications. The Dutch Government\'s page describes Europass as a European CV tool but does not claim wide employer adoption. Use Europass when applying across borders; use a Dutch-style CV for the domestic market unless the vacancy says otherwise.',
        source: {
          label: 'Living and working conditions: Netherlands',
          institution: 'EURES',
          url: 'https://eures.europa.eu/living-and-working/living-and-working-conditions-europe/living-and-working-conditions-netherlands_en',
        },
      },
      {
        heading: 'Vacancy rates are not sector employment shares',
        detail:
          'EURES reports vacancy rates, not the share of workers employed in each sector. It defines the vacancy rate as vacancies divided by occupied posts plus vacancies, and gives an overall rate of 4.5% in 2023 for industry, construction and services. Its sector figures are vacancy rates by sector. Do not read them as statements about how many people work in each sector or where the jobs are.',
        source: {
          label: 'Living and working conditions: Netherlands',
          institution: 'EURES',
          url: 'https://eures.europa.eu/living-and-working/living-and-working-conditions-europe/living-and-working-conditions-netherlands_en',
        },
      },
      {
        heading: 'Dutch language preference is stated for letters, not CVs',
        detail:
          'EURES says application letters are more appreciated in Dutch unless indicated otherwise. The same page does not extend that rule to CVs, so treat language choice for the CV as a vacancy-level question and follow the advert. Do not assume a Dutch-language CV is required for every Dutch vacancy.',
        source: {
          label: 'Living and working conditions: Netherlands',
          institution: 'EURES',
          url: 'https://eures.europa.eu/living-and-working/living-and-working-conditions-europe/living-and-working-conditions-netherlands_en',
        },
      },
    ],
  },

  bd: {
    intro:
      'Bangladesh has no single national CV standard in the sources reviewed. Private-sector hiring follows the vacancy, while government recruitment follows the circular and its application form. The points below reflect that split and cite the sources behind each claim.',
    points: [
      {
        heading: 'Fresher CVs should stay to one or two pages',
        detail:
          'Bdjobs recommends a CV of one to two pages for fresh or inexperienced applicants and advises keeping it clear and relevant. A concise structure could include name and contact details, a targeted career objective, education, relevant skills, projects or training, achievements and references if requested. Bdjobs identifies a career objective as more applicable to fresh applicants. Treat the length as guidance from a job portal, not a national rule.',
        source: {
          label: 'Tips for creating a good resume',
          institution: 'Bdjobs',
          url: 'https://www.bdjobs.com/career/resume1.htm',
        },
      },
      {
        heading: 'Photo and personal details follow the vacancy',
        detail:
          'Keep the CV to relevant contact information and include a photo or sensitive details such as date of birth or national ID only when the vacancy or application instructions ask for them. For government recruitment, BPSC instructions for a specific 2025 recruitment prescribe personal details and photo and signature upload requirements. Follow the circular and the form for that recruitment rather than copying a generic template.',
        source: {
          label: 'Online instruction for a 2025 non-cadre recruitment advertisement',
          institution: 'Bangladesh Public Service Commission (BPSC)',
          url: 'https://bpsc.gov.bd/sites/default/files/files/bpsc.portal.gov.bd/psc_exam/ff7dd6be_98df_46e9_827e_b14aac6c9adb/Online%20Instruction%20(Advertisement)%20%20Diploma%20&,%20Bachelor%20Code%20August%202025.pdf',
        },
      },
      {
        heading: 'Private and government routes differ',
        detail:
          'Private-sector applications go to specific vacancies, and Bdjobs describes the CV as the way employers assess candidates, with a complete and relevant resume helping employers identify applicants. Government recruitment runs through the circular: BPSC describes recruitment examinations for BCS cadre posts and publishes application instructions for particular recruitments, with required documents and formats varying by notice. Tailor the CV to the vacancy in the first case and to the circular in the second.',
        source: {
          label: 'BCS examinations',
          institution: 'Bangladesh Public Service Commission (BPSC)',
          url: 'https://bpsc.gov.bd/site/page/4bc95017-18d6-412b-8c4f-76d3e1599d8e/BCS-Examinations',
        },
      },
      {
        heading: 'Sector and employment figures are context, not hiring promises',
        detail:
          'BBS\'s Statistical Pocketbook 2023 reports employment by broad sector as agriculture 44.4%, industry 17.2% and services 38.4%. These describe the distribution of employment, not the share of vacancies available to fresh graduates. GED\'s Task Force report identifies ICT, pharmaceuticals, agro-processing and light engineering as sectors with potential for stronger global value-chain integration, alongside RMG and renewable-energy manufacturing. These are policy and economic prospects, not a guarantee of entry-level hiring. Use them to target a search, then tailor each application to the actual vacancy.',
        source: {
          label: 'Statistical Pocketbook 2023',
          institution: 'Bangladesh Bureau of Statistics (BBS)',
          url: 'https://bbs.portal.gov.bd/sites/default/files/files/bbs.portal.gov.bd/page/d6556cd1_dc6f_41f5_a766_042b69cb1687/2024-11-28-11-45-1fbcf1e191dec858946777b67b43cdae.pdf',
        },
      },
      {
        heading: 'Proofread carefully; errors create a negative impression',
        detail:
          'Bdjobs warns that spelling and grammar errors can create a negative impression and recommends rereading the CV and having it checked by someone with good English. Keep spelling and terminology consistent and mirror the vacancy\'s wording where it is accurate. This is practical advice from a job portal, not a formal standard.',
        source: {
          label: 'Tips for creating a good resume',
          institution: 'Bdjobs',
          url: 'https://www.bdjobs.com/career/resume1.htm',
        },
      },
    ],
  },
};

export function getCountryDeepDive(countryId?: string | null): CountryDeepDive | null {
  if (!countryId) return null;
  return COUNTRY_DEEP_DIVE[countryId] ?? null;
}
