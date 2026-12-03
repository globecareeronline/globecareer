/**
 * Role-level resume example content.
 *
 * Every field here is written for one specific occupation: no shared boilerplate,
 * no keyword stuffing and no invented statistics. Numbers that appear in the
 * example bullets come from the app's own job-category data (JOB_CATEGORIES),
 * and the guidance is qualitative on purpose — we do not publish salary or
 * hiring-rate figures we cannot verify.
 */

export interface RoleFaq {
  q: string;
  a: string;
}

export interface RoleExample {
  slug: string;
  roleName: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  alsoCalled: string[];
  intro: string[];
  responsibilities: string[];
  skills: { core: string[]; tools: string[]; soft: string[] };
  qualifications: string[];
  experience: { level: string; expectation: string }[];
  resumeTips: { title: string; detail: string }[];
  keywords: string[];
  categoryId: string;
  faqs: RoleFaq[];
  related: string[];
}

export const ROLE_EXAMPLES: RoleExample[] = [
  {
    slug: 'customer-service',
    roleName: 'Customer Service Representative',
    h1: 'Customer Service Resume Example & Writing Guide',
    metaTitle: 'Customer Service Resume Example (ATS) | GlobeCareer',
    metaDescription:
      'Customer service resume example with real responsibility statements, the skills recruiters screen for, and the ATS keywords that match support job descriptions.',
    alsoCalled: ['Customer Support Specialist', 'Client Service Representative', 'Contact Centre Agent'],
    intro: [
      'A customer service resume is judged on two things before anyone reads a word of it: whether the reader can see how many customers you handled, and whether they believe you can keep your composure when a conversation goes badly. Hiring managers for support roles screen for volume, channel mix and resolution quality, because those three numbers predict how quickly you will be productive on their queue.',
      'This page breaks the role into the parts a recruiter actually scores — responsibilities, tools, qualifications and the experience level they expect — then shows how to turn that into resume lines that survive an applicant tracking system.'
    ],
    responsibilities: [
      'Respond to customer enquiries by phone, email, live chat or social channels within the team’s published response targets.',
      'Resolve order, billing, delivery and account problems, escalating only the cases that genuinely need a specialist or a supervisor.',
      'Record every interaction accurately in the CRM so the next agent or the account owner has full context.',
      'Process returns, exchanges, refunds and address changes while following policy and fraud checks.',
      'Explain products, pricing, contract terms and self-service options in plain language.',
      'Identify recurring complaint patterns and feed them back to product, operations or the knowledge base.',
      'Meet quality, adherence and customer satisfaction targets without cutting corners on verification.'
    ],
    skills: {
      core: [
        'Complaint de-escalation',
        'Order and billing support',
        'Ticket triage and prioritisation',
        'Policy interpretation',
        'Multi-channel written communication',
        'Data accuracy and verification',
        'Knowledge-base writing'
      ],
      tools: ['Zendesk', 'Freshdesk', 'Salesforce Service Cloud', 'HubSpot Service Hub', 'Intercom', 'Shopify admin', 'LiveChat', 'Google Workspace'],
      soft: ['Patience under pressure', 'Clear written English', 'Active listening', 'Ownership of follow-ups', 'Empathy without over-promising']
    },
    qualifications: [
      'Secondary education is the normal minimum; a customer-facing certificate or apprenticeship helps at entry level.',
      'Demonstrated experience with at least one ticketing or CRM system — specify which, because job descriptions name them.',
      'Typing speed and accuracy sufficient for live chat, usually stated as words per minute on support job ads.',
      'Language ability at the level the market requires, expressed on a recognised scale such as CEFR rather than “fluent”.',
      'Willingness to work shifts or weekends for contact-centre roles — say so explicitly if you can.'
    ],
    experience: [
      { level: 'Entry (0–2 years)', expectation: 'Retail, hospitality or volunteer contact with the public counts. Show volume of people served and any cash, booking or complaint handling.' },
      { level: 'Mid (2–5 years)', expectation: 'Own a channel or product area, handle escalations, and show measurable quality or resolution outcomes.' },
      { level: 'Senior / Team lead', expectation: 'Coaching, queue management, quality assurance, workforce planning and process or knowledge-base ownership.' }
    ],
    resumeTips: [
      { title: 'Lead with volume and channel', detail: '“Handled 60–80 inbound chats per day across chat and email” tells a support manager more than “excellent communication skills”.' },
      { title: 'Name your stack', detail: 'Put the ticketing system, CRM and any help-centre tooling in a Tools line. ATS filters for these exact product names.' },
      { title: 'Quantify resolution, not just activity', detail: 'First-contact resolution, reopen rate, backlog cleared, average handle time and satisfaction scores are the metrics support teams track.' },
      { title: 'Show the difficult cases', detail: 'One line about a billing dispute, a retention save or a policy exception you resolved cleanly is worth five lines about answering phones.' },
      { title: 'Keep the summary short', detail: 'Two sentences: the channels and products you support, then the outcome you are known for.' }
    ],
    keywords: [
      'customer service',
      'front desk receptionist',
      'receptionist',
      'customer support',
      'first contact resolution',
      'crm',
      'zendesk',
      'ticketing',
      'escalation',
      'live chat',
      'average handle time',
      'customer satisfaction',
      'order management',
      'complaint resolution'
    ],
    categoryId: 'customer-service',
    faqs: [
      { q: 'Do I need customer service experience to apply?', a: 'Not always. Retail, hospitality, call-centre and volunteer roles all produce the same evidence — volume of people helped, problems resolved, systems used. Name the transferable part explicitly in your summary rather than hoping the reader infers it.' },
      { q: 'Should I list typing speed?', a: 'Only if the job advert asks for it or you are applying to a live-chat-heavy team. In that case put the number in your skills line, for example “65 WPM with 99% accuracy”.' },
      { q: 'How long should a customer service resume be?', a: 'One page is enough for up to about five years of experience. Two pages is acceptable when you are listing several employers, multiple channels and a promotion into coaching or escalations.' },
      { q: 'What is the strongest single line for this role?', a: 'A line that pairs a workload with a result and a system — for example resolving a set daily volume in a named CRM while keeping reopens low. It proves capacity, tooling and quality at once.' }
    ],
    related: ['sales-representative', 'project-manager', 'registered-nurse']
  },
  {
    slug: 'software-engineer',
    roleName: 'Software Engineer',
    h1: 'Software Engineer Resume Example & Writing Guide',
    metaTitle: 'Software Engineer Resume Example (ATS) | GlobeCareer',
    metaDescription:
      'Software engineer resume example with responsibility statements by level, the tools recruiters search for, and guidance on writing impact-focused bullets.',
    alsoCalled: ['Software Developer', 'Backend Engineer', 'Full-Stack Engineer', 'Application Developer'],
    intro: [
      'Engineering resumes are read by two audiences: a recruiter matching keywords from the job description, and an engineer who wants to know what you actually built. The first audience decides whether you reach the second, so the document has to be technically specific and scannable at the same time.',
      'The most common failure is a list of technologies with no evidence of what was delivered. A stronger resume states the system you worked on, the constraint you were under, and the measured change in behaviour, cost or reliability that followed.'
    ],
    responsibilities: [
      'Design, build and maintain services or user-facing features in the team’s primary language and framework.',
      'Write and review code with tests, documentation and observability built in rather than added later.',
      'Debug production incidents, participate in on-call rotations and write post-incident reviews.',
      'Work with product, design and data colleagues to turn requirements into technical designs.',
      'Improve build, deployment and test pipelines so releases stay small and reversible.',
      'Review architecture and data models for performance, cost and failure behaviour.',
      'Mentor less experienced engineers through pairing and code review.'
    ],
    skills: {
      core: [
        'Data structures and algorithms',
        'API design (REST, gRPC)',
        'Relational and NoSQL data modelling',
        'Testing and test automation',
        'Debugging and profiling',
        'Version control and code review',
        'CI/CD and infrastructure as code',
        'System design and scalability'
      ],
      tools: ['TypeScript', 'Python', 'Java', 'Go', 'React', 'Node.js', 'PostgreSQL', 'Redis', 'Docker', 'Kubernetes', 'AWS or GCP', 'Terraform', 'GitHub Actions'],
      soft: ['Written technical communication', 'Design review participation', 'Pragmatic prioritisation', 'Mentoring', 'Incident ownership']
    },
    qualifications: [
      'A computer science degree is common but not universal; a portfolio, open-source contributions or a credible alternative training route can substitute when the work is demonstrable.',
      'Evidence of shipped software in production, with the scale and the part you personally owned.',
      'Testing discipline — describe how you test, not only that you do.',
      'For senior roles, at least one example of technical leadership: a design you drove, a migration you planned, or a team you unblocked.',
      'Cloud and container familiarity at the level the role requires; state the provider you have actually used.'
    ],
    experience: [
      { level: 'Junior (0–2 years)', expectation: 'Delivers scoped tasks with review, writes tests, fixes bugs, and explains their own code clearly.' },
      { level: 'Mid (2–5 years)', expectation: 'Owns a service or feature area end to end, including design, rollout and on-call.' },
      { level: 'Senior / Staff', expectation: 'Sets technical direction, leads multi-team migrations, and improves reliability or cost across systems they do not personally write.' }
    ],
    resumeTips: [
      { title: 'State the system, then the change', detail: '“Rewrote the pricing service to cache tariff lookups, cutting p95 latency from 900 ms to 120 ms” reads as engineering; “worked on pricing service” does not.' },
      { title: 'Separate languages from outcomes', detail: 'A single compact Skills line for languages, frameworks and infrastructure keeps the experience section free for what you delivered.' },
      { title: 'Show ownership boundaries', detail: 'Say “designed and shipped” only where it is true; otherwise “contributed to” or “maintained”. Interviewers probe this line first.' },
      { title: 'Include one reliability story', detail: 'Incident response, error-budget work or a migration with a rollback plan demonstrates judgement that pure feature work does not.' },
      { title: 'Mirror the job description vocabulary', detail: 'If the posting says “observability” and you wrote “monitoring”, include both once — ATS matching is literal, human readers are not.' }
    ],
    keywords: [
      'software engineer',
      'software developer',
      'typescript',
      'python',
      'rest api',
      'microservices',
      'unit testing',
      'ci/cd',
      'docker',
      'kubernetes',
      'system design',
      'code review'
    ],
    categoryId: 'it-software',
    faqs: [
      { q: 'Should I include a projects section?', a: 'Yes when you have under about three years of professional experience, or when a project demonstrates a skill the job asks for that your paid work does not cover. Two or three substantial projects beat ten tutorials.' },
      { q: 'How technical should the resume be?', a: 'Technical enough that an engineer recognises the work, plain enough that a recruiter can summarise it. Name the technology once, then describe behaviour and impact rather than repeating the stack in every line.' },
      { q: 'Do I need a degree to get past screening?', a: 'Some employers filter on one, and you cannot change that from the resume. Where a degree is not mandatory, a portfolio, contributions to real repositories and clearly described production work carry the same weight in most engineering hiring processes.' },
      { q: 'What belongs in the summary?', a: 'Two sentences: your specialism and scale, then the kind of problem you are known for solving. Avoid listing every language there — that belongs in Skills.' }
    ],
    related: ['data-analyst', 'project-manager', 'customer-service']
  },
  {
    slug: 'registered-nurse',
    roleName: 'Registered Nurse',
    h1: 'Registered Nurse Resume Example & Writing Guide',
    metaTitle: 'Registered Nurse Resume Example (ATS) | GlobeCareer',
    metaDescription:
      'Registered nurse resume example covering clinical responsibilities, licences, specialisms and the screening keywords used in nursing job descriptions.',
    alsoCalled: ['Staff Nurse', 'RN', 'Clinical Nurse', 'Ward Nurse'],
    intro: [
      'Nursing resumes are credential-first documents. Before a hiring manager reads about your clinical judgement, they check licence status, registration body, specialism and the settings you have worked in — because those determine whether you can be rostered at all.',
      'After the credentials, the resume has to show patient volume, acuity, documentation habits and teamwork under pressure. This guide covers what to include for each of those, plus how to describe clinical experience without breaching patient confidentiality.'
    ],
    responsibilities: [
      'Assess, plan, implement and evaluate nursing care for an assigned patient group across a shift.',
      'Administer medication and treatments, checking rights, dosages and allergy status before administration.',
      'Monitor vital signs, deterioration and pain, escalating through the correct clinical pathway.',
      'Maintain accurate, contemporaneous records in the electronic patient record system.',
      'Educate patients and families on condition, medication, wound care and discharge instructions.',
      'Coordinate with doctors, allied health, pharmacy and social work on the care plan.',
      'Supervise and support nursing assistants and students, and contribute to handover.'
    ],
    skills: {
      core: [
        'Patient assessment and triage',
        'Medication administration and safety',
        'IV therapy and cannulation',
        'Wound care and aseptic technique',
        'Clinical documentation',
        'Infection prevention and control',
        'Deteriorating-patient recognition',
        'Shift handover'
      ],
      tools: ['Electronic health records (Epic, Cerner, Meditech)', 'Medication management systems', 'Patient monitoring equipment', 'Infusion pumps', 'Barcode medication administration'],
      soft: ['Calm escalation', 'Prioritisation across competing needs', 'Family communication', 'Team handover clarity', 'Cultural sensitivity']
    },
    qualifications: [
      'Active registration or licensure with the relevant nursing council for the country you are applying in — the number and status belong on page one.',
      'Recognised nursing qualification (diploma, associate degree or bachelor’s, depending on jurisdiction).',
      'Mandatory training certificates the employer will ask for: basic life support, manual handling, safeguarding, infection control.',
      'Specialism certification where relevant — critical care, emergency, paediatric, oncology or theatre.',
      'Language proficiency at the level the regulator requires, evidenced by the accepted test for that country.'
    ],
    experience: [
      { level: 'Newly qualified', expectation: 'Clinical placements, preceptorship and supervised practice; highlight hours, settings and competencies signed off.' },
      { level: 'Experienced staff nurse', expectation: 'Independent patient load, acuity level, ward specialism, and mentoring of juniors or students.' },
      { level: 'Senior / Charge nurse', expectation: 'Shift coordination, rostering, quality improvement, audit participation, incident review and staff development.' }
    ],
    resumeTips: [
      { title: 'Put registration above experience', detail: 'Registration body, licence status and expiry belong in the header area. Recruiters filter on this before reading anything else.' },
      { title: 'Describe the setting, not just the title', detail: '“30-bed acute medical ward, average 6 patients per shift, high-acuity respiratory cohort” is concrete and does not identify patients.' },
      { title: 'Name systems and equipment', detail: 'Electronic record systems, infusion devices and monitoring equipment are frequently listed in nursing job descriptions and screened literally.' },
      { title: 'Quantify safely', detail: 'Bed counts, caseload, shift pattern and training delivered are all shareable. Never include patient identifiers, dates of birth or ward incidents that could identify someone.' },
      { title: 'List mandatory training', detail: 'A compact Training line with current certificates saves the recruiter a question and signals that you are deployment-ready.' }
    ],
    keywords: [
      'registered nurse',
      'nurse practitioner',
      'patient care',
      'clinical assessment',
      'medication administration',
      'electronic health record',
      'infection control',
      'triage',
      'wound care',
      'patient safety',
      'care planning',
      'bls',
      'handover'
    ],
    categoryId: 'healthcare',
    faqs: [
      { q: 'How do I show international nursing experience?', a: 'Give the country, the registration body, the equivalent qualification level and the language test result if the destination regulator requires one. Add a plain-language note on the healthcare system so the reader can map your setting onto theirs.' },
      { q: 'What if my licence is pending?', a: 'State the status honestly: application submitted, exam passed, or registration expected by a specific date. Never imply an active licence you do not hold — it is a verification failure and usually an automatic rejection.' },
      { q: 'Should I include clinical placements?', a: 'Yes for newly qualified nurses, with the ward type, hours and competencies signed off. Once you have a year of post-registration practice, placements can shrink to one line or drop out.' },
      { q: 'Which specialism keywords matter most?', a: 'The ones in the advert. A critical-care role screens for ventilator, vasopressor and monitoring vocabulary; a community role screens for chronic disease management and independent caseload language.' }
    ],
    related: ['teacher', 'customer-service', 'project-manager']
  },
  {
    slug: 'teacher',
    roleName: 'Teacher',
    h1: 'Teacher Resume Example & Writing Guide',
    metaTitle: 'Teacher Resume Example & ATS Keywords | GlobeCareer',
    metaDescription:
      'Teacher resume example with classroom responsibilities, qualification and certification requirements, and the keywords used in teaching job descriptions.',
    alsoCalled: ['Classroom Teacher', 'Subject Teacher', 'Primary Teacher', 'Secondary Teacher'],
    intro: [
      'A teaching resume has to prove three separate things: that you are qualified to be in the room, that you can plan and deliver a curriculum, and that students actually progress under your instruction. Schools read for all three, and international schools add a fourth — whether your qualification and language level transfer.',
      'This guide shows how to present each element, including how to describe class sizes, year groups, curriculum frameworks and outcomes without inflating them.'
    ],
    responsibilities: [
      'Plan and deliver lessons aligned to the relevant curriculum framework and scheme of work.',
      'Differentiate instruction for mixed-ability classes, including students with additional needs and language learners.',
      'Assess learning through formative and summative tasks, and record progress against standards.',
      'Manage classroom behaviour using the school’s policy, keeping a calm and predictable environment.',
      'Communicate with parents and guardians through reports, conferences and routine updates.',
      'Collaborate with department colleagues on planning, moderation and resource development.',
      'Contribute to co-curricular activities, trips and school improvement priorities.'
    ],
    skills: {
      core: [
        'Curriculum planning',
        'Lesson design and sequencing',
        'Formative assessment',
        'Differentiation and scaffolding',
        'Behaviour management',
        'Literacy and numeracy support',
        'Student progress tracking',
        'Parent communication'
      ],
      tools: ['Google Classroom', 'Microsoft Teams for Education', 'Canvas', 'Schoology', 'Seesaw', 'Interactive whiteboards', 'Student information systems (SIMS, PowerSchool)'],
      soft: ['Patience and consistency', 'Clear explanation', 'Collaboration with colleagues', 'Reflective practice', 'Cultural responsiveness']
    },
    qualifications: [
      'A recognised teaching qualification for the jurisdiction — bachelor of education, PGCE, teaching diploma or equivalent.',
      'Teaching licence, registration or certification number where the country requires one.',
      'Subject or phase specialism matching the vacancy, stated plainly in the header.',
      'Safeguarding and child-protection training, plus a clearable background check for the country of employment.',
      'For international schools: evidence of curriculum experience (national curriculum, IB, Cambridge, Common Core) and language proficiency at the required level.'
    ],
    experience: [
      { level: 'Early career (0–2 years)', expectation: 'Teaching practice, supply or assistant roles; show year groups, class sizes and planning responsibilities.' },
      { level: 'Established teacher (2–6 years)', expectation: 'Full class responsibility, assessment ownership, exam classes, and evidence of student progress.' },
      { level: 'Lead / Head of department', expectation: 'Curriculum leadership, mentoring, moderation, inspection preparation and whole-school projects.' }
    ],
    resumeTips: [
      { title: 'Name the curriculum', detail: '“Cambridge IGCSE” or “Grade 6 Common Core” tells a school immediately whether you can teach their programme; “teaching experience” does not.' },
      { title: 'State year groups and class sizes', detail: 'Phase, ages, class size and number of classes per week are the first facts a head of department checks.' },
      { title: 'Show progress, not just activity', detail: 'Assessment outcomes, intervention groups run, or uptake in your subject are stronger than a list of clubs you supervised.' },
      { title: 'Keep safeguarding visible', detail: 'One line for safeguarding training and background-check status prevents an assumption that you have not done it.' },
      { title: 'Tailor the philosophy to the school', detail: 'A two-sentence summary that matches the school’s stated approach is more persuasive than a generic statement about loving teaching.' }
    ],
    keywords: [
      'teacher',
      'lesson planning',
      'curriculum',
      'classroom management',
      'differentiation',
      'formative assessment',
      'student progress',
      'safeguarding',
      'parent communication',
      'igcse',
      'ib',
      'primary education'
    ],
    categoryId: 'education',
    faqs: [
      { q: 'How do I apply for teaching jobs in another country?', a: 'Lead with your qualification’s equivalence, your licence status and your curriculum experience, then add language evidence if the destination requires it. Country guides on this site summarise the document conventions each market expects.' },
      { q: 'Should the resume include a teaching philosophy?', a: 'Keep it to two sentences inside the summary. A separate long philosophy statement is usually requested at application stage, not in the resume itself.' },
      { q: 'Do supply or tutoring roles count as experience?', a: 'Yes, if you describe them properly: year groups, planning responsibility, class size and outcomes. Group them under one heading rather than listing each short assignment separately.' },
      { q: 'What about references?', a: 'Keep them off the resume. Schools request referees through their own safeguarding process, and a separate reference sheet is the right place for the details.' }
    ],
    related: ['registered-nurse', 'customer-service', 'project-manager']
  },
  {
    slug: 'data-analyst',
    roleName: 'Data Analyst',
    h1: 'Data Analyst Resume Example & Writing Guide',
    metaTitle: 'Data Analyst Resume Example & ATS Keywords | GlobeCareer',
    metaDescription:
      'Data analyst resume example with SQL, dashboarding and stakeholder responsibilities, the tools hiring teams screen for, and guidance on proving business impact.',
    alsoCalled: ['Business Analyst (Data)', 'BI Analyst', 'Reporting Analyst', 'Insights Analyst'],
    intro: [
      'Analyst resumes are frequently rejected for the same reason: they list tools but not decisions. A hiring team already assumes you can write SQL; what it cannot assume is that you know which question matters, that your numbers are right, and that someone changed what they were doing because of your work.',
      'This page sets out the responsibilities, skills and qualification evidence that actually get screened, then shows how to phrase results so the business value is visible.'
    ],
    responsibilities: [
      'Write SQL queries against production and warehouse data to answer commercial and operational questions.',
      'Build and maintain dashboards and recurring reports that stakeholders use to run their area.',
      'Clean, validate and reconcile data, documenting assumptions and known quality issues.',
      'Define metrics consistently and check that different reports agree with each other.',
      'Present findings to non-technical stakeholders with a clear recommendation, not just a chart.',
      'Support experiments and A/B tests through sample sizing, analysis and interpretation.',
      'Automate manual reporting so analysis time goes to new questions.'
    ],
    skills: {
      core: [
        'SQL (joins, window functions, aggregation)',
        'Data cleaning and validation',
        'Exploratory analysis',
        'Metric definition',
        'Dashboard design',
        'Statistical literacy (distributions, significance, confidence)',
        'Data storytelling',
        'Spreadsheet modelling'
      ],
      tools: ['SQL', 'Python (pandas)', 'R', 'Excel / Google Sheets', 'Tableau', 'Power BI', 'Looker', 'dbt', 'BigQuery', 'Snowflake', 'Git'],
      soft: ['Question framing', 'Stakeholder expectation management', 'Scepticism about data quality', 'Plain-language explanation', 'Prioritisation']
    },
    qualifications: [
      'A quantitative degree is common but not required; demonstrable projects with real datasets often carry more weight than the subject studied.',
      'Evidence of SQL fluency in a working context, not only a course certificate.',
      'At least one dashboard or report you built that someone else used regularly — describe the audience and the decision it supported.',
      'Statistics literacy sufficient to avoid misreading significance, seasonality and small samples.',
      'Domain knowledge relevant to the employer: finance, marketing, operations or product analytics.'
    ],
    experience: [
      { level: 'Junior (0–2 years)', expectation: 'Writes reliable SQL, maintains reports, answers defined questions, and documents work so it can be checked.' },
      { level: 'Mid (2–5 years)', expectation: 'Owns a metric area or dashboard suite, runs analyses end to end, and influences decisions with findings.' },
      { level: 'Senior / Lead', expectation: 'Sets measurement standards, designs experiments, mentors analysts, and governs data definitions across teams.' }
    ],
    resumeTips: [
      { title: 'Lead with the decision', detail: '“Reframed churn reporting around cohort retention, which changed how the retention team prioritised outreach” shows judgement; “built dashboards” does not.' },
      { title: 'Be specific about SQL depth', detail: 'Window functions, CTEs, query performance tuning and data modelling distinguish an analyst from a report builder.' },
      { title: 'Quantify scope carefully', detail: 'Table counts, rows processed, report audiences and time saved are safe and checkable. Avoid inventing revenue impact you cannot attribute.' },
      { title: 'Show data-quality work', detail: 'Reconciliation, validation rules and documentation are what separate a trusted analyst from a fast one.' },
      { title: 'List the stack once', detail: 'One compact Tools line covering warehouse, BI tool and scripting language keeps the rest of the page for evidence.' }
    ],
    keywords: [
      'data analyst',
      'sql',
      'tableau',
      'power bi',
      'dashboard',
      'data visualization',
      'python',
      'excel',
      'a/b testing',
      'data cleaning',
      'reporting',
      'stakeholder management'
    ],
    categoryId: 'data-analysis',
    faqs: [
      { q: 'Do I need a portfolio as a data analyst?', a: 'It helps most when your paid work is not obviously analytical. Two projects with real, messy data — including how you cleaned it and what you concluded — are far more persuasive than certificates alone.' },
      { q: 'How much statistics do I need on the resume?', a: 'Enough to support the claims you make. If you ran experiments, say so and name the method. If you did not, do not use statistics vocabulary as decoration — it is the first thing an interviewer probes.' },
      { q: 'Is Excel still worth listing?', a: 'Yes. Many analyst roles still run on spreadsheets for ad-hoc work, and finance or operations teams will ask about it directly.' },
      { q: 'How do I show impact without access to revenue figures?', a: 'Describe the change in behaviour: a report that replaced a manual process, a metric that was redefined, a decision that was reversed. That is verifiable and still demonstrates influence.' }
    ],
    related: ['software-engineer', 'project-manager', 'marketing-manager']
  },
  {
    slug: 'project-manager',
    roleName: 'Project Manager',
    h1: 'Project Manager Resume Example & Writing Guide',
    metaTitle: 'Project Manager Resume Example (ATS) | GlobeCareer',
    metaDescription:
      'Project manager resume example with delivery responsibilities, methodology and stakeholder skills, plus how to quantify scope, budget and schedule outcomes.',
    alsoCalled: ['Delivery Manager', 'Programme Manager', 'Project Lead', 'PM'],
    intro: [
      'Project management resumes are screened for scope: how large was the team, how much money was involved, how many dependencies, and what happened to the date when reality intervened. Titles vary wildly between organisations, so the numbers do the work of explaining your seniority.',
      'The guidance below covers the responsibilities employers expect, the methodologies they name in adverts, and how to describe delivery honestly — including projects that slipped.'
    ],
    responsibilities: [
      'Define scope, milestones, deliverables and acceptance criteria with the sponsor and workstream leads.',
      'Build and maintain the delivery plan, tracking dependencies, risks and critical path.',
      'Run ceremonies and reporting: status updates, steering meetings, risk reviews and change control.',
      'Manage budget, forecasts and vendor or contractor purchase orders.',
      'Coordinate cross-functional teams and remove blockers before they become delays.',
      'Manage stakeholder expectations through explicit trade-off conversations about scope, time and cost.',
      'Run closure activities: handover, documentation, lessons learned and benefits tracking.'
    ],
    skills: {
      core: [
        'Scope and change control',
        'Schedule and critical-path management',
        'Risk and issue management',
        'Budget tracking and forecasting',
        'Stakeholder communication',
        'Vendor management',
        'Agile and waterfall delivery',
        'Benefits realisation'
      ],
      tools: ['Jira', 'Azure DevOps', 'Asana', 'Monday.com', 'MS Project', 'Smartsheet', 'Confluence', 'Miro', 'Power BI'],
      soft: ['Negotiation', 'Decision facilitation', 'Written status clarity', 'Conflict resolution', 'Comfort with ambiguity']
    },
    qualifications: [
      'A recognised certification helps where adverts name one: PRINCE2, PMP, AgilePM, Scrum Master or SAFe.',
      'Evidence of end-to-end delivery — from business case through to handover — rather than coordination only.',
      'Budget and headcount scale you have actually managed, stated numerically.',
      'Methodology experience matching the employer: predictive, agile or hybrid.',
      'Sector familiarity, because regulatory and procurement constraints differ sharply between industries.'
    ],
    experience: [
      { level: 'Coordinator / Junior PM (0–3 years)', expectation: 'Runs plans, reporting and meeting cadence for a workstream inside a larger programme.' },
      { level: 'Project Manager (3–7 years)', expectation: 'Owns delivery of a project with a budget, a cross-functional team and external dependencies.' },
      { level: 'Senior PM / Programme Manager', expectation: 'Runs multiple projects or a portfolio, owns governance, and manages senior stakeholders and vendors.' }
    ],
    resumeTips: [
      { title: 'Quantify four things', detail: 'Team size, budget, duration and outcome. Those four numbers communicate seniority faster than any adjective.' },
      { title: 'Separate delivery from coordination', detail: 'If you owned the plan, the budget and the trade-offs, say so. If you supported reporting, describe that accurately — overstating ownership is caught in the first interview.' },
      { title: 'Describe how you recovered a project', detail: 'A re-plan, a scope trade-off or an escalated dependency you resolved demonstrates the actual skill being hired.' },
      { title: 'Name the methodology with context', detail: '“Ran two-week sprints for a 14-person team while maintaining a stage-gated governance plan” is more credible than listing certifications alone.' },
      { title: 'Include the handover', detail: 'Closure, documentation and benefits tracking show you finish projects rather than abandoning them at go-live.' }
    ],
    keywords: [
      'project manager',
      'operations manager',
      'project management',
      'stakeholder management',
      'risk management',
      'budget management',
      'agile',
      'scrum',
      'prince2',
      'pmp',
      'milestones',
      'change control',
      'delivery'
    ],
    categoryId: 'management',
    faqs: [
      { q: 'Which certification should I put first?', a: 'Whichever the advert names. PRINCE2 is common in UK and public-sector hiring, PMP in larger international organisations, and Scrum Master or SAFe where agile delivery is central. Put the credential and its status on one line, not in the summary.' },
      { q: 'How do I move into project management from another role?', a: 'Show delivery evidence from your current job: a migration you coordinated, a vendor you managed, a schedule you owned. Then add the certification the market expects so the reader does not have to guess whether you know the vocabulary.' },
      { q: 'Should I include failed or delayed projects?', a: 'Not as failures, but do not claim flawless delivery either — interviewers ask. Describe the re-plan, what you changed and what the project delivered in the end.' },
      { q: 'What is the difference between project and programme manager?', a: 'A project manager owns one delivery with a defined outcome. A programme manager owns a group of related projects plus the governance, benefits and interdependencies between them. Use the title your employer used, then explain scope in the numbers.' }
    ],
    related: ['software-engineer', 'data-analyst', 'marketing-manager']
  },
  {
    slug: 'marketing-manager',
    roleName: 'Marketing Manager',
    h1: 'Marketing Manager Resume Example & Writing Guide',
    metaTitle: 'Marketing Manager Resume Example (ATS) | GlobeCareer',
    metaDescription:
      'Marketing manager resume example with campaign, channel and budget responsibilities, the metrics hiring teams look for, and the tools they screen for by name.',
    alsoCalled: ['Digital Marketing Manager', 'Growth Manager', 'Brand Manager', 'Campaign Manager'],
    intro: [
      'Marketing resumes are read by people who will ask what the campaign cost and what it returned. Vague claims about “driving awareness” do not survive that conversation, so the resume needs channel, budget, audience and result in the same line.',
      'Below are the responsibilities, tools and qualifications that marketing job descriptions actually screen for, and how to describe performance without cherry-picking numbers.'
    ],
    responsibilities: [
      'Own campaign strategy and execution across the channels in scope — paid, organic, email, social, content or partnerships.',
      'Manage the marketing budget, track spend against plan and reallocate to what performs.',
      'Plan and brief creative work, then review assets against brand and channel requirements.',
      'Run email and lifecycle programmes: segmentation, sequencing, deliverability and list hygiene.',
      'Coordinate SEO, content and paid search so they reinforce rather than compete.',
      'Report on channel performance with attribution caveats stated plainly.',
      'Brief and manage agencies, freelancers and internal contributors.'
    ],
    skills: {
      core: [
        'Campaign planning and execution',
        'Budget management',
        'Channel strategy (paid, organic, email, social)',
        'Audience segmentation',
        'Conversion optimisation',
        'Content and creative briefing',
        'Analytics and attribution literacy',
        'Agency and vendor management'
      ],
      tools: ['Google Ads', 'Meta Ads Manager', 'Google Analytics 4', 'HubSpot', 'Mailchimp / Klaviyo', 'SEMrush / Ahrefs', 'Looker Studio', 'Hootsuite', 'Figma'],
      soft: ['Commercial judgement', 'Cross-team influence', 'Copy judgement', 'Prioritisation under budget limits', 'Clear reporting']
    },
    qualifications: [
      'A marketing, business or communications degree is common; channel certifications and evidence of delivered campaigns matter more at interview.',
      'Demonstrated ownership of a budget and a channel, with the numbers to describe both.',
      'Platform certifications where adverts list them — Google Ads, GA4, Meta Blueprint.',
      'Evidence of working with creative and content teams rather than executing alone.',
      'Sector context: B2B, B2C, e-commerce, SaaS and regulated industries screen very differently.'
    ],
    experience: [
      { level: 'Executive / Coordinator (0–2 years)', expectation: 'Runs defined channel tasks, builds campaigns to brief, and reports results accurately.' },
      { level: 'Manager (2–6 years)', expectation: 'Owns a channel or campaign portfolio with a budget, plus agency and stakeholder management.' },
      { level: 'Senior / Head of Marketing', expectation: 'Owns the marketing plan and total budget, sets positioning, and is accountable for pipeline or revenue contribution.' }
    ],
    resumeTips: [
      { title: 'One line, one campaign', detail: 'Channel, audience, budget and outcome in the same sentence. For example a paid-social programme with a stated spend and a cost-per-acquisition change.' },
      { title: 'Be honest about attribution', detail: 'If results came from a team effort or a blended channel, say so. Marketing interviews test whether you understand attribution, and overclaiming is easy to spot.' },
      { title: 'Name the platforms', detail: 'Google Ads, Meta, GA4, HubSpot and Klaviyo are screened literally by ATS filters and by recruiters scanning for stack fit.' },
      { title: 'Show the creative side too', detail: 'Briefing and reviewing creative is a real skill; a line about a brand refresh or a content programme rounds out a purely performance-led resume.' },
      { title: 'Keep the summary commercial', detail: 'State the channels you own and the type of growth you deliver. Save the descriptive adjectives for the cover letter.' }
    ],
    keywords: [
      'marketing manager',
      'digital marketing',
      'campaign management',
      'google ads',
      'meta ads',
      'google analytics',
      'email marketing',
      'seo',
      'content marketing',
      'conversion rate',
      'budget management',
      'hubspot'
    ],
    categoryId: 'digital-marketing',
    faqs: [
      { q: 'How do I show marketing results without confidential data?', a: 'Use relative and structural figures: percentage change in a metric you owned, budget size, audience size, number of campaigns, or the process you replaced. Avoid attributing revenue you cannot evidence.' },
      { q: 'Is a generalist or specialist resume stronger?', a: 'Specialist for larger teams that hire for one channel; generalist for smaller companies where one person owns the mix. Match the advert, and describe breadth as a deliberate choice rather than a lack of focus.' },
      { q: 'Should I include freelance or agency work?', a: 'Yes, grouped under one heading with client types and outcomes. Agency experience in particular signals pace and multi-client management.' },
      { q: 'Which metrics belong on the page?', a: 'The ones your role controlled: spend, cost per acquisition, conversion rate, list growth, organic sessions, engagement. Pick two or three per role rather than listing every number you have.' }
    ],
    related: ['sales-representative', 'data-analyst', 'project-manager']
  },
  {
    slug: 'sales-representative',
    roleName: 'Sales Representative',
    h1: 'Sales Representative Resume Example & Writing Guide',
    metaTitle: 'Sales Representative Resume Example (ATS) | GlobeCareer',
    metaDescription:
      'Sales representative resume example with quota, pipeline and account responsibilities, plus how to present targets, territory and CRM experience credibly.',
    alsoCalled: ['Account Executive', 'Business Development Representative', 'Sales Executive', 'Territory Manager'],
    intro: [
      'Sales hiring is unusually measurable: managers want to know your quota, your attainment against it, the length of your sales cycle and the size of the deals you close. A resume without those numbers reads as junior or evasive, whichever is further from the truth.',
      'This guide covers the responsibilities and skills that sales adverts screen for, and how to present performance when your quota, territory or product changed mid-year.'
    ],
    responsibilities: [
      'Build and work a pipeline through prospecting, qualification, discovery and closing.',
      'Manage a defined territory, account list or inbound lead flow against a quota.',
      'Run discovery calls and product demonstrations tailored to the buyer’s situation.',
      'Prepare proposals, pricing and commercial terms within the approved framework.',
      'Negotiate and close, then hand over cleanly to onboarding or delivery.',
      'Maintain CRM records, forecasts and activity reporting accurately.',
      'Coordinate with marketing, technical specialists and customer success on larger deals.'
    ],
    skills: {
      core: [
        'Prospecting and lead qualification',
        'Discovery questioning',
        'Demo and presentation delivery',
        'Objection handling',
        'Negotiation and closing',
        'Pipeline and forecast management',
        'Territory planning',
        'Account planning'
      ],
      tools: ['Salesforce', 'HubSpot CRM', 'Pipedrive', 'Outreach', 'Salesloft', 'LinkedIn Sales Navigator', 'ZoomInfo', 'Gong'],
      soft: ['Resilience after rejection', 'Listening over pitching', 'Commercial judgement', 'Follow-through discipline', 'Cross-team coordination']
    },
    qualifications: [
      'A degree is common for B2B technology sales but not required where there is a record of quota attainment.',
      'Verifiable attainment history — quota, actual, and the period it covers.',
      'CRM fluency, named explicitly; most sales operations teams screen for the specific platform.',
      'Product or sector knowledge matching the employer’s buyer.',
      'Driving licence or travel willingness where the territory requires it.'
    ],
    experience: [
      { level: 'SDR / Junior (0–2 years)', expectation: 'Outbound or inbound qualification volume, meetings booked, and conversion from lead to opportunity.' },
      { level: 'Account Executive (2–5 years)', expectation: 'Owned quota, average deal size, cycle length and attainment across several periods.' },
      { level: 'Senior / Key accounts', expectation: 'Larger or strategic accounts, multi-stakeholder deals, team selling and forecasting responsibility.' }
    ],
    resumeTips: [
      { title: 'Put attainment in the first bullet', detail: 'Quota, actual, period and rank if relevant. Sales managers scan for this before anything else on the page.' },
      { title: 'Explain a missed year', detail: 'If you missed quota because of a territory change or a product sunset, state the context briefly. Silence invites the worst assumption.' },
      { title: 'Describe deal shape', detail: 'Average deal size, sales cycle length and buyer persona tell a manager whether your experience maps onto their motion.' },
      { title: 'Name the CRM and the stack', detail: 'CRM, sequencing tool and conversation-intelligence platform are screened literally, and they signal process discipline.' },
      { title: 'Show pipeline creation, not only closing', detail: 'Self-sourced pipeline share is one of the strongest signals for mid-market and enterprise roles.' }
    ],
    keywords: [
      'sales representative',
      'car salesman',
      'account executive',
      'quota attainment',
      'pipeline management',
      'prospecting',
      'salesforce',
      'crm',
      'negotiation',
      'b2b sales',
      'forecasting',
      'lead generation',
      'account management'
    ],
    categoryId: 'sales',
    faqs: [
      { q: 'How do I state quota attainment?', a: 'Give the target, the result and the period: a percentage plus the currency or unit makes it checkable. Add your rank or team percentile only if it is genuinely comparable.' },
      { q: 'What if my numbers are confidential?', a: 'Use percentages and relative figures rather than absolute contract values, and give deal size bands rather than exact amounts. Most employers accept this and will ask for detail at interview.' },
      { q: 'Should I include non-sales jobs?', a: 'Include them briefly when they explain a career change or demonstrate customer-facing skill, but keep the sales roles dominant. A resume that reads as half retail and half sales is harder to screen.' },
      { q: 'Which CRM should I list if I have used several?', a: 'List them all in one compact line, with the primary one first. Sales operations teams search for their own platform and will not infer equivalence between Salesforce and HubSpot.' }
    ],
    related: ['marketing-manager', 'customer-service', 'project-manager']
  },
  {
    slug: 'yoga-instructor',
    roleName: 'Yoga Instructor',
    h1: 'Yoga Instructor Resume Example & Writing Guide',
    metaTitle: 'Yoga Instructor Resume Example (ATS) | GlobeCareer',
    metaDescription:
      'Yoga instructor resume example with teaching hours, class types, certifications and the ATS keywords that match fitness and wellness job descriptions.',
    alsoCalled: ['Yoga Teacher', 'Yoga Trainer', 'Wellness Instructor', 'Mindfulness Coach'],
    intro: [
      'A yoga instructor resume is read by two very different audiences: studio owners and fitness directors who understand the craft, and HR screeners at gyms or wellness centres who scan for certifications, hours taught and class formats. The document has to satisfy both, which means leading with credentials and teaching volume, then showing the style and population you serve.',
      'Unlike corporate resumes, a yoga resume benefits from specificity about modality (Vinyasa, Hatha, Yin, Restorative, Prenatal), class size and the settings you have taught in (studio, gym, corporate, online, retreat). This page breaks the role into the parts employers screen for, then shows how to turn that into resume lines that survive an applicant tracking system.'
    ],
    responsibilities: [
      'Plan and lead yoga classes for groups of varying sizes, levels and physical abilities.',
      'Demonstrate and cue poses, breathing techniques and transitions with clear, safe alignment instructions.',
      'Adapt sequences for beginners, injured students, prenatal clients and advanced practitioners.',
      'Manage studio logistics: scheduling, registrations, payments and equipment setup.',
      'Maintain a clean, safe and welcoming practice space before and after each class.',
      'Build and retain a regular student base through consistent teaching quality and community engagement.',
      'Complete continuing education and maintain current certification and first-aid qualifications.'
    ],
    skills: {
      core: [
        'Class sequencing and flow design',
        'Alignment and injury prevention',
        'Breathwork and pranayama instruction',
        'Modality specialisation (Vinyasa, Hatha, Yin, Restorative)',
        'Student assessment and progression tracking',
        'Adaptive teaching for diverse abilities'
      ],
      tools: ['Mindbody', 'ClassPass', 'Zoom', 'Instagram', 'Canva', 'Google Workspace', 'Stripe', 'Square'],
      soft: ['Calm presence', 'Clear verbal cueing', 'Empathy and patience', 'Community building', 'Professional boundaries']
    },
    qualifications: [
      '200-hour or 500-hour Registered Yoga Teacher (RYT) certification from a Yoga Alliance-recognised school.',
      'Current CPR and first-aid certification, increasingly required by studios and insurers.',
      'Specialty certifications where relevant: prenatal, kids, trauma-informed, adaptive or aerial yoga.',
      'Liability insurance if teaching independently or offering private sessions.',
      'A consistent personal practice and ongoing continuing education hours.'
    ],
    experience: [
      { level: 'Newly certified (0–1 year)', expectation: 'Substitute teaching, community classes and private sessions; highlight hours taught, class sizes and student feedback.' },
      { level: 'Experienced (2–5 years)', expectation: 'Regular class schedule at one or more studios, speciality workshops and a growing student base.' },
      { level: 'Senior / Lead (5+ years)', expectation: 'Teacher training, mentorship, studio management, retreat leading and curriculum development.' }
    ],
    resumeTips: [
      { title: 'Lead with certification and hours', detail: '“RYT-200, Yoga Alliance, 1,200+ teaching hours” belongs in the first line. Studios filter on this before reading anything else.' },
      { title: 'Name your modalities', detail: 'List the styles you teach explicitly. “Yoga” alone tells a studio nothing about whether you fit their timetable.' },
      { title: 'Quantify class volume', detail: 'Classes per week, average class size and student retention rate are the metrics studio owners track.' },
      { title: 'Show the settings', detail: 'Studio, gym, corporate, online, retreat and private are different markets. Name the ones you have taught in.' },
      { title: 'Keep it to one page', detail: 'Teaching resumes should be concise. A long list of workshops reads as padding; curate to the most relevant.' }
    ],
    keywords: [
      'yoga instructor',
      'yoga teacher',
      'vinyasa',
      'hatha',
      'yin yoga',
      'restorative yoga',
      'ryt 200',
      'ryt 500',
      'yoga alliance',
      'class sequencing',
      'breathwork',
      'wellness instructor'
    ],
    categoryId: 'healthcare',
    faqs: [
      { q: 'Do I need a degree to teach yoga?', a: 'No. A recognised 200-hour yoga teacher training is the standard entry credential. Some studios prefer 500-hour certification or specialty training for advanced classes.' },
      { q: 'Should I include my personal practice on my resume?', a: 'Mention it briefly in your summary or a line at the end. Years of personal practice signal commitment but should not dominate the document.' },
      { q: 'How do I list online teaching experience?', a: 'Treat it like in-person teaching: platform used, class size, frequency and any recorded or on-demand content. Online teaching grew significantly and studios value the skill.' }
    ],
    related: ['customer-service', 'registered-nurse', 'teacher']
  },
  {
    slug: 'it-professional',
    roleName: 'IT Professional',
    h1: 'IT Resume Examples & Writing Guide',
    metaTitle: 'IT Resume Examples (ATS) | GlobeCareer',
    metaDescription:
      'IT resume examples covering help desk, systems administration, networking and cloud roles, with the ATS keywords and certifications recruiters screen for.',
    alsoCalled: ['IT Support Specialist', 'Systems Administrator', 'IT Technician', 'Infrastructure Engineer'],
    intro: [
      'An IT resume is read by two audiences with different expectations: technical hiring managers who want to see your stack, certifications and the scale of the environments you have supported, and HR screeners who match keywords against a job description. The document has to lead with the technologies and credentials that get you past the filter, then show the outcomes that get you the interview.',
      'Unlike software engineering resumes, IT resumes emphasise operational reliability, troubleshooting methodology and the breadth of systems you have maintained. This page breaks the role into the parts employers screen for, then shows how to turn that into resume lines that survive an applicant tracking system.'
    ],
    responsibilities: [
      'Provide first- and second-line technical support to end users via ticketing systems, phone and remote-access tools.',
      'Install, configure and maintain hardware, operating systems, networks and cloud services.',
      'Monitor system health, perform routine maintenance and respond to incidents within SLA targets.',
      'Manage user accounts, permissions, group policies and access control across directory services.',
      'Document procedures, knowledge-base articles and troubleshooting guides for the team.',
      'Deploy and maintain security controls: patching, antivirus, firewall rules and backup verification.',
      'Support office and remote workers with VPN, collaboration tools and endpoint management.'
    ],
    skills: {
      core: [
        'Troubleshooting and root-cause analysis',
        'Windows and macOS administration',
        'Active Directory and Entra ID',
        'Networking fundamentals (TCP/IP, DNS, DHCP, VPN)',
        'Cloud platforms (Azure, AWS, Google Cloud)',
        'Ticketing and ITSM processes',
        'Security patching and endpoint protection'
      ],
      tools: ['ServiceNow', 'Jira Service Management', 'Active Directory', 'Microsoft 365', 'Intune', 'Azure AD', 'VMware', 'PowerShell', 'Bash', 'Nagios', 'Zabbix'],
      soft: ['Patient user communication', 'Prioritisation under pressure', 'Clear documentation', 'Team collaboration', 'Continuous learning']
    },
    qualifications: [
      'CompTIA A+, Network+ or Security+ for entry-level and support roles.',
      'Microsoft Certified: Azure Administrator (AZ-104) or AWS Certified SysOps Administrator for cloud-focused roles.',
      'Cisco CCNA for networking-heavy positions.',
      'ITIL Foundation for IT service management environments.',
      'A degree in information technology, computer science or a related field is common but not always required with strong certifications.'
    ],
    experience: [
      { level: 'Entry (0–2 years)', expectation: 'Help desk or desktop support; show ticket volume, resolution rate and the systems you supported.' },
      { level: 'Mid (2–5 years)', expectation: 'Systems administration or network support; show environment scale, automation and project delivery.' },
      { level: 'Senior (5+ years)', expectation: 'Infrastructure ownership, architecture decisions, team leadership and strategic planning.' }
    ],
    resumeTips: [
      { title: 'Lead with your stack and certifications', detail: '“CompTIA A+, Azure AZ-104, 5 years Active Directory and M365 administration” belongs in the first two lines.' },
      { title: 'Quantify environment scale', detail: 'Number of users supported, endpoints managed, servers maintained and ticket volume are the metrics IT managers track.' },
      { title: 'Name platforms specifically', detail: '“Cloud experience” is vague; “Azure AD, Intune, Exchange Online, 500-user tenant” is screenable.' },
      { title: 'Show automation and improvement', detail: 'Scripts, runbooks, monitoring dashboards or process improvements you introduced demonstrate seniority beyond break-fix support.' },
      { title: 'Separate certifications clearly', detail: 'A dedicated Certifications section with issuing body and date is standard for IT resumes and is often the first thing a screener checks.' }
    ],
    keywords: [
      'it resume',
      'it support',
      'systems administrator',
      'help desk',
      'active directory',
      'microsoft 365',
      'azure',
      'networking',
      'troubleshooting',
      'itil',
      'comptia',
      'infrastructure'
    ],
    categoryId: 'technology',
    faqs: [
      { q: 'Should I include every technology I have ever used?', a: 'No. List the technologies relevant to the target role and that you can discuss in an interview. A long, unfocused list dilutes the signal.' },
      { q: 'How do I present certifications that are expiring or in progress?', a: 'State the status plainly: “CompTIA Security+ (in progress, expected 06/2026)” or “AWS SAA (expired 2024)”. Honesty prevents verification failures.' },
      { q: 'Do IT resumes need a professional summary?', a: 'Yes, but keep it to two lines: your specialisation, the scale of environments you have supported and the certifications you hold.' }
    ],
    related: ['software-engineer', 'data-analyst', 'customer-service']
  },
  {
    slug: 'retail-manager',
    roleName: 'Retail Manager',
    h1: 'Retail Manager Resume Example & Writing Guide',
    metaTitle: 'Retail Manager Resume Example (ATS) | GlobeCareer',
    metaDescription:
      'Retail manager resume example with store performance, team leadership and P&L responsibilities, plus the ATS keywords retail recruiters screen for.',
    alsoCalled: ['Store Manager', 'Shop Manager', 'Retail Operations Manager', 'Area Manager'],
    intro: [
      'A retail manager resume is judged on numbers before anything else: sales against target, margin, shrinkage, staff turnover and the size of the store or region you ran. Hiring managers for retail roles screen for P&L ownership and team size because those two figures tell them whether your experience maps onto their operation.',
      'This page breaks the role into the parts retailers actually score — responsibilities, tools, qualifications and the experience level they expect — then shows how to turn that into resume lines that survive an applicant tracking system.'
    ],
    responsibilities: [
      'Own store P&L: sales targets, margin, labour cost, shrinkage and inventory control.',
      'Recruit, train, schedule and develop a team of sales associates, supervisors and specialists.',
      'Drive visual merchandising, promotional execution and planogram compliance.',
      'Analyse daily and weekly sales data, identify trends and adjust staffing and inventory accordingly.',
      'Deliver customer experience standards and resolve escalations that frontline staff cannot.',
      'Manage stock: ordering, receiving, transfers, cycle counts and loss prevention.',
      'Report to regional or area management on performance, staffing and operational risks.'
    ],
    skills: {
      core: [
        'P&L ownership and budget management',
        'Sales target setting and tracking',
        'Team recruitment and development',
        'Inventory and supply-chain management',
        'Visual merchandising and planogram execution',
        'Loss prevention and shrinkage control',
        'Customer experience management'
      ],
      tools: ['POS systems (Square, Lightspeed, Shopify POS)', 'Inventory management software', 'Workforce scheduling tools', 'Excel', 'Power BI', 'CRM', 'Loss-prevention systems'],
      soft: ['Leadership under pressure', 'Coaching and feedback', 'Commercial judgement', 'Conflict resolution', 'Adaptability to seasonal peaks']
    },
    qualifications: [
      'Secondary education is the normal minimum; a degree in business, retail management or a related field helps for larger operations.',
      'Demonstrated P&L ownership at store or department level with verifiable results.',
      'Experience with the specific POS, inventory and workforce systems the employer uses.',
      'First-aid and health-and-safety certification where required by jurisdiction.',
      'Willingness to work retail hours including weekends, evenings and peak seasons.'
    ],
    experience: [
      { level: 'Assistant / Deputy (0–3 years)', expectation: 'Support the store manager with daily operations, team supervision and KPI tracking; show the scale of the store and your contribution.' },
      { level: 'Store Manager (3–7 years)', expectation: 'Own the full P&L, team and operations of a single store; show sales growth, margin improvement and team development.' },
      { level: 'Area / Regional (7+ years)', expectation: 'Multi-site oversight, regional P&L, strategic planning and store-opening or turnaround experience.' }
    ],
    resumeTips: [
      { title: 'Lead with store scale and P&L', detail: '“Managed a £2.4M turnover store with 18 staff and 4% like-for-like growth” belongs in the first line.' },
      { title: 'Name your systems', detail: 'POS, inventory, scheduling and loss-prevention platforms are screened literally by retail recruiters.' },
      { title: 'Quantify team outcomes', detail: 'Turnover rate, promotion rate, training hours delivered and engagement scores are the HR metrics retail leaders track.' },
      { title: 'Show the peak seasons', detail: 'How you handled Christmas, Black Friday or back-to-school staffing and stock surges demonstrates operational capability.' },
      { title: 'Include loss prevention', detail: 'Shrinkage reduction is a direct P&L lever. State the percentage or value if you can.' }
    ],
    keywords: [
      'retail manager',
      'store manager',
      'p&l management',
      'sales targets',
      'visual merchandising',
      'inventory management',
      'loss prevention',
      'team leadership',
      'customer experience',
      'workforce scheduling',
      'retail operations',
      'shrinkage'
    ],
    categoryId: 'sales',
    faqs: [
      { q: 'How do I show P&L responsibility on a resume?', a: 'State the turnover or revenue you were accountable for, the margin, the labour cost percentage and any improvement you delivered. Use percentages and absolute figures where you can verify them.' },
      { q: 'Should I include store size?', a: 'Yes. Square footage, number of departments and staff headcount give the hiring manager an immediate sense of whether your experience scales to their operation.' },
      { q: 'Is a degree necessary for retail management?', a: 'Not always. A track record of P&L ownership and team development often outweighs formal qualifications, but a business or retail management degree helps for larger or corporate roles.' }
    ],
    related: ['sales-representative', 'customer-service', 'project-manager']
  },
  {
    slug: 'accounts-receivable',
    roleName: 'Accounts Receivable Specialist',
    h1: 'Accounts Receivable Resume Example & Writing Guide',
    metaTitle: 'Accounts Receivable Resume Example (ATS) | GlobeCareer',
    metaDescription:
      'Accounts receivable resume example with collections, invoicing and reconciliation experience, plus the ATS keywords finance recruiters screen for.',
    alsoCalled: ['AR Specialist', 'Accounts Receivable Clerk', 'Billing Specialist', 'Credit and Collections Specialist'],
    intro: [
      'An accounts receivable resume is judged on three things before anyone reads a word of it: the size of the portfolio you managed, your collection rate and the systems you used to do it. Hiring managers for AR roles screen for volume and recovery because those two numbers predict how quickly you will be productive on their ledger.',
      'Unlike general accounting resumes, AR resumes emphasise cash collection, dispute resolution and the relationship between sales and finance. This page breaks the role into the parts employers screen for, then shows how to turn that into resume lines that survive an applicant tracking system.'
    ],
    responsibilities: [
      'Issue invoices, statements and credit notes accurately and on schedule.',
      'Monitor accounts, follow up on overdue balances and escalate delinquent accounts through the collections process.',
      'Reconcile customer accounts, resolve billing disputes and process adjustments or write-offs.',
      'Apply cash receipts, match payments to invoices and investigate unapplied cash.',
      'Prepare aging reports, collection forecasts and cash-flow summaries for management.',
      'Coordinate with sales, customer service and credit teams on account queries and payment plans.',
      'Maintain accurate records in the ERP or accounting system and support month-end close.'
    ],
    skills: {
      core: [
        'Invoice and statement management',
        'Collections and dispute resolution',
        'Cash application and reconciliation',
        'Credit risk assessment',
        'Aging report analysis',
        'Month-end close support',
        'Excel and ERP proficiency'
      ],
      tools: ['SAP', 'Oracle', 'QuickBooks', 'Xero', 'NetSuite', 'Microsoft Dynamics', 'Excel (VLOOKUP, pivot tables)', 'Salesforce'],
      soft: ['Persistence in collections', 'Clear written communication', 'Attention to detail', 'Cross-team coordination', 'Professional tone with customers']
    },
    qualifications: [
      'A degree or diploma in accounting, finance or business administration is common but not always required.',
      'Demonstrated experience with at least one ERP or accounting platform — specify which, because job descriptions name them.',
      'Strong Excel skills: VLOOKUP, pivot tables, conditional formatting and basic macros.',
      'Knowledge of credit and collections law and practice for the relevant jurisdiction.',
      'AAT, ACCA or equivalent accounting qualification is an advantage for senior roles.'
    ],
    experience: [
      { level: 'Entry (0–2 years)', expectation: 'Invoice processing, cash application and basic collections; show volume of invoices handled and accuracy rate.' },
      { level: 'Mid (2–5 years)', expectation: 'Own a portfolio of accounts, manage collections end to end and show recovery rates and dispute resolution.' },
      { level: 'Senior (5+ years)', expectation: 'Team leadership, process improvement, credit policy design and strategic cash-flow management.' }
    ],
    resumeTips: [
      { title: 'Lead with portfolio size and recovery rate', detail: '“Managed a £4M receivables portfolio with a 97% collection rate within 60 days” belongs in the first line.' },
      { title: 'Name your systems', detail: 'ERP, accounting and CRM platforms are screened literally. “SAP FI, QuickBooks Online” is screenable; “accounting software” is not.' },
      { title: 'Quantify the cash impact', detail: 'Days sales outstanding (DSO), collection rate, cash collected per period and dispute resolution time are the metrics AR managers track.' },
      { title: 'Show the difficult cases', detail: 'One line about a complex dispute you resolved or a payment plan you negotiated is worth five lines about issuing invoices.' },
      { title: 'Include month-end contribution', detail: 'AR supports close. Mention reconciliation, provision for bad debts or audit support if you contributed.' }
    ],
    keywords: [
      'accounts receivable',
      'ar specialist',
      'collections',
      'invoicing',
      'cash application',
      'reconciliation',
      'aging report',
      'credit control',
      'ds o',
      'erp',
      'billing',
      'month-end close'
    ],
    categoryId: 'finance',
    faqs: [
      { q: 'How do I show collection results without sharing confidential client data?', a: 'Use percentages, portfolio size and timeframes rather than client names or specific contract values. “Reduced DSO from 45 to 32 days” is checkable and does not breach confidentiality.' },
      { q: 'Should I include a typing speed or data-entry metric?', a: 'Only if the role is entry-level and high-volume. For mid-level and senior AR roles, focus on collection rates, portfolio size and dispute resolution.' },
      { q: 'What is the difference between AR and AP on a resume?', a: 'Accounts receivable focuses on money owed to your employer by customers; accounts payable focuses on money your employer owes to suppliers. If you have done both, separate them clearly so the screener can see which is dominant.' }
    ],
    related: ['customer-service', 'data-analyst', 'project-manager']
  },
  {
    slug: 'interior-architect',
    roleName: 'Interior Architect',
    h1: 'Interior Architect Resume Example & Writing Guide',
    metaTitle: 'Interior Architect Resume Example (ATS) | GlobeCareer',
    metaDescription:
      'Interior architect resume example with design responsibilities, technical skills, software tools and ATS keywords distinguishing interior architecture from decoration.',
    alsoCalled: ['Interior Designer (Architectural)', 'Spatial Designer', 'Interior Architectural Designer', 'Architectural Interior Designer'],
    intro: [
      'An interior architect resume is read by two audiences who want different things: a design director who needs to see your spatial thinking and construction knowledge, and an HR screener who matches software names and project types against a job description. The document has to satisfy both, which means leading with your technical capability and project scale, then showing the design judgement behind them.',
      'Interior architecture is frequently confused with interior decoration, and a resume that does not make the distinction clear will be filed in the wrong pile. This page sets out the responsibilities, tools and qualifications that employers screen for, and how to describe technical design work without inflating it.'
    ],
    responsibilities: [
      'Develop spatial layouts, circulation plans and room configurations from brief and regulatory requirements.',
      'Produce construction documents, schedules and specifications for interior fit-out and refurbishment projects.',
      'Coordinate with architects, structural engineers, MEP consultants and contractors throughout design and construction.',
      'Research and specify materials, finishes, fixtures and furniture that meet performance, budget and sustainability criteria.',
      'Prepare 3D visualisations and presentation drawings for client review and planning submissions.',
      'Ensure designs comply with building codes, accessibility standards and fire regulations.',
      'Manage project timelines, budgets and client communications from concept through handover.',
      'Conduct site surveys, measure existing conditions and produce accurate as-built documentation.'
    ],
    skills: {
      core: [
        'Spatial planning and layout design',
        'Construction documentation',
        'Building code compliance',
        'Material and finish specification',
        '3D visualisation',
        'MEP coordination',
        'Accessibility design (ADA, Part M, etc.)',
        'Sustainable design principles'
      ],
      tools: ['AutoCAD', 'Revit', 'SketchUp', 'Rhino', '3ds Max', 'V-Ray', 'Enscape', 'Lumion', 'Adobe Creative Suite', 'Bluebeam', 'BIM 360'],
      soft: ['Client communication', 'Cross-disciplinary coordination', 'Design critique', 'Detail-oriented documentation', 'Budget awareness']
    },
    qualifications: [
      'A degree in interior architecture, architecture or a closely related design discipline — the title matters because job descriptions filter on it.',
      'Professional registration or chartered status where the jurisdiction requires it (ARB/RIBA in the UK, NCIDQ in the US, or equivalent).',
      'Demonstrated project experience with construction documents and technical detailing, not only concept design.',
      'Knowledge of building regulations, fire safety and accessibility standards for the market you are applying in.',
      'Portfolio of completed or in-progress projects showing both design intent and technical resolution.'
    ],
    experience: [
      { level: 'Junior (0-2 years)', expectation: 'Produces drawings and models under supervision, assists with material research and site surveys, and learns to read construction documents.' },
      { level: 'Mid (2-5 years)', expectation: 'Owns a project or a design package from concept to construction documents, coordinates with consultants and manages client presentations.' },
      { level: 'Senior / Lead', expectation: 'Directs design teams, leads client relationships, manages complex multi-phase projects and sets technical standards for documentation.' }
    ],
    resumeTips: [
      { title: 'Distinguish architecture from decoration', detail: 'Use terms like construction documents, building codes, structural coordination and MEP integration — not just colour palettes and mood boards. Employers screen for technical capability.' },
      { title: 'Name your software stack', detail: 'AutoCAD, Revit, SketchUp and rendering tools are screened literally. List them in a dedicated Tools line, not buried in experience bullets.' },
      { title: 'Show project scale and type', detail: '12,000 sq ft corporate fit-out, $2.4M construction value, 6-month programme tells a design director more than worked on office interiors.' },
      { title: 'Include a portfolio link', detail: 'A single URL to a clean online portfolio is essential. State what it contains: construction drawings, 3D renders, material boards and completed spaces.' },
      { title: 'Mention sustainability', detail: 'LEED, WELL, BREEAM or local green-building credentials are increasingly asked for. List any certification or project experience explicitly.' }
    ],
    keywords: [
      'interior architect',
      'interior architecture',
      'spatial design',
      'construction documents',
      'autocad',
      'revit',
      '3d visualisation',
      'material specification',
      'building codes',
      'accessibility design',
      'fit-out design',
      'bim',
      'sustainable design',
      'interior designer'
    ],
    categoryId: 'design',
    faqs: [
      { q: 'What is the difference between an interior architect and an interior designer?', a: 'Interior architects typically hold an architecture or interior architecture degree and work on structural, spatial and construction-document aspects of interior projects. Interior designers may focus more on aesthetics, finishes and furnishing. In practice the roles overlap, but job descriptions and registration requirements differ by country.' },
      { q: 'Do I need an architecture degree for this role?', a: 'Many employers require a degree in interior architecture, architecture or a closely related discipline. Some accept interior design degrees with strong technical portfolios. Check the specific job description — registration requirements vary by jurisdiction.' },
      { q: 'Should I include a portfolio with my resume?', a: 'Yes. A link to a clean online portfolio is expected. Include construction drawings, 3D renders, material specifications and photographs of completed spaces. Keep the file size reasonable for email applications.' },
      { q: 'How do I show software proficiency on the resume?', a: 'List your primary tools in a dedicated Skills or Tools section with proficiency levels. Mention which tools you used on specific projects in your experience bullets to provide evidence rather than just claims.' }
    ],
    related: ['marketing-manager', 'project-manager', 'data-analyst']
  },
  {
    slug: 'executive-assistant',
    roleName: 'Executive Assistant',
    h1: 'Executive Assistant Resume Example & Writing Guide',
    metaTitle: 'Executive Assistant Resume Example (ATS) | GlobeCareer',
    metaDescription:
      'Executive assistant resume example with scheduling, communication, confidentiality and operational responsibilities, plus ATS keywords for executive support roles.',
    alsoCalled: ['EA', 'Executive Secretary', 'Senior Administrative Assistant', 'C-Suite Assistant'],
    intro: [
      'An executive assistant resume is screened for trust and discretion before anything else. The hiring manager — often the executive themselves — needs to see that you can manage a calendar, protect confidential information and keep an executive productive without being asked twice. Those three capabilities are harder to evidence than technical skills, which is why most EA resumes fail: they list administrative tasks instead of executive support outcomes.',
      'This page sets out the responsibilities, tools and qualifications that EA job descriptions screen for, and how to describe support work in terms of the executive’s time, decisions and relationships.'
    ],
    responsibilities: [
      'Manage complex calendars, scheduling across time zones, prioritising competing demands and protecting focus time.',
      'Draft, edit and send correspondence, reports and presentations on behalf of the executive.',
      'Coordinate travel, accommodation and itineraries including visa and security requirements for international trips.',
      'Prepare briefing materials, meeting agendas and action-point summaries for board meetings and executive committees.',
      'Act as the first point of contact for internal and external stakeholders, filtering and routing enquiries appropriately.',
      'Handle confidential documents, contracts and sensitive communications with discretion.',
      'Track budgets, expenses and procurement for the executive office.',
      'Support project coordination, follow-ups and deadline tracking across the executive’s portfolio.',
      'Onboard and coordinate support from other administrative staff, interns or external providers.'
    ],
    skills: {
      core: [
        'Calendar and diary management',
        'Executive correspondence',
        'Meeting preparation and minutes',
        'Travel and itinerary coordination',
        'Confidentiality and discretion',
        'Stakeholder communication',
        'Budget and expense tracking',
        'Document management'
      ],
      tools: ['Microsoft 365 (Outlook, Teams, SharePoint)', 'Google Workspace', 'Concur', 'SAP Concur', 'Slack', 'Zoom', 'DocuSign', 'Asana', 'Trello', 'Salesforce (basic)'],
      soft: ['Anticipation and proactivity', 'Discretion and trustworthiness', 'Calm prioritisation', 'Diplomatic communication', 'Adaptability under pressure']
    },
    qualifications: [
      'Secondary education minimum; a business administration, secretarial or management qualification helps at entry level.',
      'Demonstrated experience supporting senior leaders — specify the level (C-suite, VP, director) and the scope.',
      'Typing speed and accuracy sufficient for high-volume correspondence, usually stated as words per minute.',
      'Proficiency in the office suite and calendar tools the employer uses, named specifically.',
      'For international roles, evidence of managing cross-time-zone scheduling and travel logistics.'
    ],
    experience: [
      { level: 'Junior (0-2 years)', expectation: 'Supports one executive or a small team, manages a single calendar, handles routine correspondence and travel bookings.' },
      { level: 'Mid (2-5 years)', expectation: 'Supports a senior leader or multiple executives, manages complex scheduling, prepares board materials and handles confidential matters independently.' },
      { level: 'Senior / Chief of Staff track', expectation: 'Manages an executive office, coordinates a team of assistants, owns budget and procurement, and acts as a gatekeeper and strategic partner to the executive.' }
    ],
    resumeTips: [
      { title: 'State the executive level you supported', detail: 'Supported the CEO and two direct reports at a 400-person SaaS company tells a hiring manager more than executive assistant alone.' },
      { title: 'Quantify the calendar and travel load', detail: 'Number of meetings per week, time zones managed, trips coordinated per quarter and people in the executive’s reporting line are all checkable metrics.' },
      { title: 'Show confidentiality, not just claim it', detail: 'A line about handling M&A documents, board packs or HR matters demonstrates discretion that confidentiality as a bullet cannot.' },
      { title: 'Name the tools', detail: 'Outlook, Teams, Concur and DocuSign are screened literally. Put them in a Tools line, not buried in experience bullets.' },
      { title: 'Include one anticipatory example', detail: 'A line about something you identified and resolved before the executive noticed it demonstrates the proactivity that separates an EA from an administrator.' }
    ],
    keywords: [
      'executive assistant',
      'executive support',
      'calendar management',
      'diary management',
      'board meeting preparation',
      'travel coordination',
      'confidential correspondence',
      'c-suite support',
      'stakeholder management',
      'office management',
      'expense management',
      'microsoft 365',
      'google workspace'
    ],
    categoryId: 'management',
    faqs: [
      { q: 'What is the difference between an executive assistant and an administrative assistant?', a: 'An executive assistant supports senior leaders with complex scheduling, confidential communications and strategic coordination. An administrative assistant typically handles broader office tasks for a team or department. The title on your resume should match the level of support you actually provided.' },
      { q: 'Should I include a typing speed?', a: 'Only if the job advert asks for it or you are applying to a role that involves high-volume correspondence. In that case put the number in your skills line, for example 75 WPM with 99% accuracy.' },
      { q: 'How do I show confidentiality without breaching it?', a: 'Describe the type of confidential work — board packs, M&A documents, HR matters, executive correspondence — without naming the content, the parties or the outcomes. The category of work is shareable; the substance is not.' },
      { q: 'What is the strongest single line for this role?', a: 'A line that pairs scope with outcome and discretion — for example managing a complex calendar across time zones while preparing board materials and handling confidential executive correspondence. It proves capacity, trust and capability at once.' }
    ],
    related: ['project-manager', 'marketing-manager', 'customer-service']
  }
,
];

export const ROLE_EXAMPLE_SLUGS = ROLE_EXAMPLES.map((r) => r.slug);

export function getRoleExample(slug: string): RoleExample | undefined {
  return ROLE_EXAMPLES.find((r) => r.slug === slug);
}

export function getRoleExamplePath(slug: string): string {
  return `/resume-examples/${slug}`;
}
