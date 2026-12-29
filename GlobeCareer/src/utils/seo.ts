/**
 * GlobeCareer SEO Metadata & Schema.org Structured Data Engine
 * Maps every distinct page and country guide to unique, non-duplicative
 * titles, meta descriptions, canonical URLs, and Schema.org JSON-LD.
 */

import { getCountryById, COUNTRIES } from '../data/countries';
import { getRoleExample } from '../data/roleExamples';
import { buildCountryDescription } from './countryDescription';
import { ARTICLES, getArticle, getArticlePath } from '../data/articles';
import { FAQS } from '../data/faq';

export interface PageSEOMetadata {
  title: string;
  description: string;
  canonicalPath: string;
  ogType?: string;
  structuredData: Record<string, any>;
  keywords?: string[];
  noIndex?: boolean;
}

const BASE_DOMAIN = 'https://globecareer.online';
const OG_IMAGE_PATH = '/og-image.png';

export const PAGE_SEO_MAP: Record<string, (params?: Record<string, any>) => PageSEOMetadata> = {
  home: () => ({
    title: 'GlobeCareer – Build Your Global Career. Stand Out Anywhere.',
    description: 'Free international career platform: ATS-friendly resumes, cover letters, recommendation letters, outreach emails and interview preparation for 47 countries.',
    canonicalPath: '/',
    ogType: 'website',
    keywords: [
      'free cv maker',
      'make a resume free',
      'resume maker free',
      'international resume builder',
      'ats friendly cv',
      'resume templates'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          '@id': `${BASE_DOMAIN}/#webapp`,
          name: 'GlobeCareer',
          url: BASE_DOMAIN,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'All',
          description: 'International resume and CV builder tailored to hiring regulations and formatting standards across 47 nations.',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD'
          },
          featureList: [
            '47 Country-Specific Hiring Standards',
            'Photo vs No-Photo Regulation Filtering',
            '100% Vector PDF and Microsoft Word DOCX Export',
            'Real-Time ATS Keyword Matcher',
            'Interactive Cover Letter Builder',
            'Job Application Pipeline Tracker'
          ]
        },
        {
          '@type': 'Organization',
          '@id': `${BASE_DOMAIN}/#organization`,
          name: 'GlobeCareer',
          url: BASE_DOMAIN,
          logo: `${BASE_DOMAIN}/globecareer-logo.png`,
          sameAs: []
        },
        {
          '@type': 'WebSite',
          '@id': `${BASE_DOMAIN}/#website`,
          name: 'GlobeCareer',
          url: BASE_DOMAIN,
          inLanguage: 'en',
          description: 'Independent career-guidance website with CV and job-search guides for 47 countries and free browser-based document tools.',
          publisher: { '@id': `${BASE_DOMAIN}/#organization` }
        }
      ]
    }
  }),

  builder: () => ({
    title: 'Free ATS Resume Builder & CV Maker | GlobeCareer',
    description: 'Free ATS resume maker and CV builder: create an ATS-friendly resume with live keyword matching, single-column templates and instant PDF or DOCX download.',
    canonicalPath: '/resume-builder',
    ogType: 'website',
    keywords: [
      'free resume builder',
      'cv formatter',
      'ats resume builder',
      'resume maker online',
      'download resume pdf'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'GlobeCareer Resume Builder',
      url: `${BASE_DOMAIN}/resume-builder`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'All',
      description: 'Interactive resume and CV creation workspace with real-time ATS keyword matching, multi-language support, and native PDF/Word export.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      }
    }
  }),

  guides: () => ({
    title: 'CV Rules & Standards Across 47 Countries | GlobeCareer',
    description: 'CV standards and resume rules across 47 countries: photos, paper sizes, date of birth rules and hiring conventions, from the US and UK to India and Germany.',
    canonicalPath: '/country-guides',
    ogType: 'website',
    keywords: [
      'cv standards',
      'international cv format',
      'country specific resume guide',
      'cv photo requirements',
      'us letter vs a4 resume',
      'european cv standards'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Country-Specific CV and Resume Guides (47 Countries)',
      url: `${BASE_DOMAIN}/country-guides`,
      description: 'Directory of verified hiring conventions, photo regulations, and resume formats for 47 countries worldwide.',
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: COUNTRIES.slice(0, 15).map((c, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: `${c.name} (${c.cvTerminology})`,
          url: `${BASE_DOMAIN}/country/${c.id}`
        }))
      }
    }
  }),

  'country-detail': (params) => {
    const countryId = params?.countryId || 'us';
    const c = getCountryById(countryId);

    // Highly customized SEO metadata for major search countries
    if (countryId === 'us') {
      return {
        title: 'USA Resume Format & Template Guide | GlobeCareer',
        description: 'US resume conventions: 1-page limit, US Letter size, and why photos are omitted (federal law bars hiring discrimination, not CV photos).',
        canonicalPath: '/country/us',
        ogType: 'article',
        keywords: ['usa resume format', 'resume template usa', 'federal resume example', 'us resume photo rules', 'eeoc resume standards'],
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: 'United States Resume Standards & Hiring Regulations',
          description: 'US resume conventions: photos omitted by custom, 1-page limits, and the anti-discrimination framework that governs hiring.',
          mainEntityOfPage: `${BASE_DOMAIN}/country/us`
        }
      };
    }

    if (countryId === 'uk') {
      return {
        title: 'UK CV Format (2-Page British Standard) | GlobeCareer',
        description: 'Master the standard 2-page British Curriculum Vitae format with personal profile, photo convention guidance, and UK spelling conventions.',
        canonicalPath: '/country/uk',
        ogType: 'article',
        keywords: ['uk cv format', 'cv format uk', 'cv example uk', 'british resume template', 'uk cv length'],
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: 'United Kingdom Curriculum Vitae Standards',
          description: 'British CV conventions: 2-page format, photo guidance, and personal profile structure.',
          mainEntityOfPage: `${BASE_DOMAIN}/country/uk`
        }
      };
    }

    if (countryId === 'de') {
      return {
        title: 'German CV Format (Lebenslauf Guide) | GlobeCareer',
        description: 'Comprehensive guide to the German Tabellarischer Lebenslauf: optional Bewerbungsfoto placement, chronological structure, and DIN A4 formatting standards.',
        canonicalPath: '/country/de',
        ogType: 'article',
        keywords: ['german cv format', 'tabellarischer lebenslauf', 'cv germany', 'deutsch cv format', 'bewerbungsfoto guide'],
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: 'German Tabellarischer Lebenslauf Standards',
          description: 'German CV conventions including Bewerbungsfoto placement and tabular chronology.',
          mainEntityOfPage: `${BASE_DOMAIN}/country/de`
        }
      };
    }

    if (countryId === 'ca') {
      return {
        title: 'Canadian Resume Format & Template Guide | GlobeCareer',
        description: 'Create a Canadian-standard resume adhering to human rights photo exclusions, reverse-chronological experience, and French/English bilingual conventions.',
        canonicalPath: '/country/ca',
        ogType: 'article',
        keywords: ['canadian resume format', 'resume format canada', 'canadian style resume', 'canada cv templates'],
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: 'Canadian Resume and Employment Standards',
          description: 'Guidelines for crafting ATS-compliant Canadian resumes adhering to provincial human rights codes.',
          mainEntityOfPage: `${BASE_DOMAIN}/country/ca`
        }
      };
    }

    if (countryId === 'au') {
      return {
        title: 'Australian Resume & CV Format Guide | GlobeCareer',
        description: 'Complete guide to Australian CV formatting: 2–3 page standard length, key achievements, reference norms, and International A4 paper sizing.',
        canonicalPath: '/country/au',
        ogType: 'article',
        keywords: ['australian resume format', 'resume format australia', 'australia cv templates', 'aussie resume format'],
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: 'Australian Resume and CV Guidelines',
          description: 'Hiring standards in Australia: standard document length, achievement formatting, and local recruiter conventions.',
          mainEntityOfPage: `${BASE_DOMAIN}/country/au`
        }
      };
    }

    if (countryId === 'in') {
      return {
        title: 'India Resume & CV Format Guide (2 Pages) | GlobeCareer',
        description: 'Complete guide to Indian CV formatting: 2–3 page IT and tech resumes, notice period highlights, academic achievements, and A4 standards.',
        canonicalPath: '/country/in',
        ogType: 'article',
        keywords: ['india resume format', 'cv format india', 'resume template india', 'indian cv format for freshers', 'notice period on resume'],
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: 'Indian Resume and Curriculum Vitae Hiring Guidelines',
          description: 'Hiring standards in India: 2-page tech format, notice period conventions, and academic project formatting.',
          mainEntityOfPage: `${BASE_DOMAIN}/country/in`
        }
      };
    }

    if (countryId === 'pk') {
      return {
        title: 'Pakistan CV Format & Resume Guide (2 Pages) | GlobeCareer',
        description: 'Master the standard Pakistani CV format: 2-page professional layout, education & division conventions, notice period, and ATS compatibility.',
        canonicalPath: '/country/pk',
        ogType: 'article',
        keywords: ['pakistan cv format', 'cv format in pakistan', 'resume template pakistan', 'pakistan job application format', 'best cv format for pakistan'],
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: 'Pakistan Curriculum Vitae and Resume Standards',
          description: 'Verified guidelines for formatting corporate and tech job applications in Pakistan.',
          mainEntityOfPage: `${BASE_DOMAIN}/country/pk`
        }
      };
    }

    if (countryId === 'bd') {
      return {
        title: 'CV Format in Bangladesh: Standard BD CV Guide | GlobeCareer',
        description: 'CV format in Bangladesh: 2-page structure, photo norms, SSC/HSC and CGPA layout, and references for BD jobs. Free Bangladesh CV guide and builder.',
        canonicalPath: '/country/bd',
        ogType: 'article',
        keywords: ['bangladesh cv format', 'cv format bangladesh', 'bd jobs cv format', 'standard cv format in bangladesh', 'resume format bd'],
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: 'Bangladesh Curriculum Vitae Standards and Hiring Guidelines',
          description: 'Standard documentation guidelines for corporate, banking, and government CVs in Bangladesh.',
          mainEntityOfPage: `${BASE_DOMAIN}/country/bd`
        }
      };
    }

    if (countryId === 'br') {
      return {
        title: 'Brazil Currículo Vitae Format & LGPD Guide | GlobeCareer',
        description: 'Learn Brazilian Currículo standards: 1–2 page professional format, LGPD data protection consent, objective statement, and no-photo corporate rules.',
        canonicalPath: '/country/br',
        ogType: 'article',
        keywords: ['curriculo vitae brasil', 'modelo de curriculo', 'curriculo formato brasil', 'curriculo lattes vs profissional', 'brazil resume format'],
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: 'Padrões de Currículo Vitae e Emprego no Brasil',
          description: 'Diretrizes oficiais para elaboração de currículos profissionais compatíveis com a LGPD no Brasil.',
          mainEntityOfPage: `${BASE_DOMAIN}/country/br`
        }
      };
    }

    if (countryId === 'tr') {
      return {
        title: 'Turkey Özgeçmiş (CV) Format & KVKK Guide | GlobeCareer',
        description: 'Standard Turkish özgeçmiş conventions: professional photo placement, military service status, KVKK consent clause, and reverse chronological layout.',
        canonicalPath: '/country/tr',
        ogType: 'article',
        keywords: ['turkey cv format', 'ozgecmis ornekleri', 'turkce cv formati', 'kvkk cv metni', 'kariyer net cv formati'],
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: 'Türkiye Özgeçmiş (CV) Standartları ve İşe Alım Rehberi',
          description: 'Türkiye iş piyasası için profesyonel özgeçmiş hazırlama kuralları ve KVKK onay bildirimleri.',
          mainEntityOfPage: `${BASE_DOMAIN}/country/tr`
        }
      };
    }

    if (countryId === 'my') {
      return {
        title: 'Malaysia Resume & CV Format Guide | GlobeCareer',
        description: 'Complete guide to Malaysian CV conventions: 2-page professional layout, language proficiencies (Bahasa Malaysia, English), and SSC/MNC hiring standards.',
        canonicalPath: '/country/my',
        ogType: 'article',
        keywords: ['malaysia resume format', 'cv format malaysia', 'jobstreet cv format', 'malaysian resume template', 'resume format for fresh graduates malaysia'],
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: 'Malaysian Resume and Curriculum Vitae Hiring Standards',
          description: 'Guidelines for preparing professional resumes for local companies and multinational SSCs in Malaysia.',
          mainEntityOfPage: `${BASE_DOMAIN}/country/my`
        }
      };
    }

    if (countryId === 'id') {
      return {
        title: 'Indonesia CV Format & Pas Foto Standards | GlobeCareer',
        description: 'Master Indonesian CV conventions: 1–2 page format, pas foto requirements, IPK/GPA guidelines, and bilingual English/Bahasa Indonesia structures.',
        canonicalPath: '/country/id',
        ogType: 'article',
        keywords: ['indonesia cv format', 'format cv indonesia', 'contoh cv lamaran kerja', 'cv ats indonesia', 'pas foto cv indonesia'],
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: 'Panduan dan Standar Format CV Lamaran Kerja di Indonesia',
          description: 'Pedoman resmi penyusunan curriculum vitae profesional untuk perusahaan swasta, BUMN, dan startup di Indonesia.',
          mainEntityOfPage: `${BASE_DOMAIN}/country/id`
        }
      };
    }

    if (countryId === 'ru') {
      return {
        title: 'Russia Резюме Format & hh.ru Guide | GlobeCareer',
        description: 'Complete guide to Russian резюме standards: 1–2 page professional format, photo conventions, metro station location, and quantified achievements.',
        canonicalPath: '/country/ru',
        ogType: 'article',
        keywords: ['russia resume format', 'резюме образец', 'формат резюме россия', 'составить резюме для работы', 'hh ru резюме стандарты'],
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: 'Стандарты составления резюме для трудоустройства в России',
          description: 'Официальные правила оформления резюме в соответствии с требованиями порталов HeadHunter и работодателей РФ.',
          mainEntityOfPage: `${BASE_DOMAIN}/country/ru`
        }
      };
    }
    /* Descriptions are built in utils/countryDescription.ts: one grounded lead
       sentence per country plus a factual tail taken from this record. The old
       generated template produced the same sentence for 18 of the 47 guides
       (F3 in the Phase 2.4 review), so the country-specific part is written
       and the generated part is limited to facts the page itself renders. */
    const description = buildCountryDescription(c);
    return {
      title: `${c.name} CV & Resume Guide | GlobeCareer`,
      description,
      keywords: [`${c.name.toLowerCase()} cv format`, `${c.name.toLowerCase()} resume format`, `${c.name.toLowerCase()} job application`],
      canonicalPath: `/country/${c.id}`,
      ogType: 'article',
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: `${c.name} ${c.cvTerminology} Format and Hiring Guide`,
        description: `Verified guidelines for formatting job applications and CVs in ${c.name}.`,
        mainEntityOfPage: `${BASE_DOMAIN}/country/${c.id}`
      }
    };
  },

  templates: () => ({
    title: 'Free Resume Templates (Word, PDF, ATS) | GlobeCareer',
    description: 'Download free Microsoft Word (.docx) and Google Docs resume templates, plus country-specific photo CV layouts for 47 countries. Single-column, ATS-safe.',
    canonicalPath: '/templates',
    ogType: 'website',
    keywords: [
      'microsoft resume templates',
      'resume template for google docs',
      'word resume template free download',
      'ats resume templates',
      'one page resume',
      'chronological resume template',
      'free resume templates docx',
      'executive cv template'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'ATS Resume & CV Templates',
      url: `${BASE_DOMAIN}/templates`,
      description: 'Collection of ATS-optimized single-column resume templates and European photo CV layouts.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      }
    }
  }),

  'job-examples': () => ({
    title: 'Resume Examples by Role & Country | GlobeCareer',
    description: 'Browse resume examples and ATS keyword banks for 19 industries, plus country-specific guidance for a resume example for applying abroad.',
    canonicalPath: '/resume-examples',
    ogType: 'website',
    keywords: [
      'resume example for applying abroad',
      'example of a resume',
      'resume format examples',
      'customer service resume',
      'software engineer resume',
      'nurse resume template',
      'sales associate resume',
      'software engineer resume',
      'entry level it jobs resume',
      'marketing resume examples',
      'nursing resume sample',
      'finance resume template'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Role-Specific Resume Examples',
      url: `${BASE_DOMAIN}/resume-examples`,
      description: 'Curated resume samples and impact bullet formulas across 10 major career sectors.'
    }
  }),

  // Role-level resume examples (/resume-examples/:slug)
  'role-example': (params) => {
    const role = getRoleExample(params?.roleSlug || '');
    if (!role) {
      return {
        title: 'Role-Specific Resume Examples | GlobeCareer',
        description: 'Browse resume examples by role with responsibilities, required skills and ATS keywords.',
        canonicalPath: '/resume-examples',
        ogType: 'website',
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Role-Specific Resume Examples',
          url: `${BASE_DOMAIN}/resume-examples`
        }
      };
    }

    return {
      title: role.metaTitle,
      description: role.metaDescription,
      canonicalPath: `/resume-examples/${role.slug}`,
      ogType: 'article',
      keywords: role.keywords,
      structuredData: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Article',
            headline: role.h1,
            description: role.metaDescription,
            articleSection: 'Resume Examples',
            about: { '@type': 'Occupation', name: role.roleName },
            url: `${BASE_DOMAIN}/resume-examples/${role.slug}`,
            isPartOf: { '@type': 'CollectionPage', url: `${BASE_DOMAIN}/resume-examples` }
          },
          {
            '@type': 'FAQPage',
            mainEntity: role.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.q,
              acceptedAnswer: { '@type': 'Answer', text: faq.a }
            }))
          }
        ]
      }
    };
  },

  'ats-guide': () => ({
    title: 'ATS Resume Guide: How to Rank Higher in an ATS | GlobeCareer',
    description: 'ATS resume optimization guide: how to rank a resume in ATS software, how parsers read PDF and DOCX files, 7 formatting traps, and a free checklist.',
    canonicalPath: '/ats-guide',
    ogType: 'article',
    keywords: [
      'ats resume templates',
      'resume optimization tools',
      'how ats works',
      'applicant tracking system guide',
      'ats formatting checklist'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: 'The Applicant Tracking System (ATS) Optimization Handbook',
      description: 'A realistic, evidence-based guide to navigating corporate resume screening parsers.',
      url: `${BASE_DOMAIN}/ats-guide`
    }
  }),

  'writing-guide': () => ({
    title: 'How Long Should a Resume Be? Guide by Country | GlobeCareer',
    description: 'How long should a resume be? Compare 1-page US and 2-page UK/EU standards across 47 countries, plus how to list certifications and volunteer work.',
    canonicalPath: '/resume-writing-guide',
    ogType: 'article',
    keywords: [
      'how long should a resume be',
      'how many pages should a resume be',
      'how long should a cv be',
      'how to put certifications on resume',
      'how to put volunteer work on resume',
      'how should a resume look',
      'how long can a resume be',
      'what is a resume summary',
      'skills for resume',
      'how to update your resume'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: 'How to Write an Effective International Resume',
      description: 'Step-by-step guidance for drafting an impactful, interview-winning resume.',
      url: `${BASE_DOMAIN}/resume-writing-guide`
    }
  }),

  'cover-letter': () => ({
    title: 'Cover Letter Builder – Free & ATS-Friendly | GlobeCareer',
    description: 'Create tailored, professional cover letters matched to your target role and country hiring norms. Live preview with instant download.',
    canonicalPath: '/cover-letter-builder',
    ogType: 'website',
    keywords: [
      'cover letter generator',
      'free cover letter builder',
      'professional cover letter format',
      'cover letter templates microsoft word'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'GlobeCareer Cover Letter Generator',
      url: `${BASE_DOMAIN}/cover-letter-builder`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'All',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      }
    }
  }),

  'cover-letter-templates': () => ({
    title: 'Professional Cover Letter Templates (Modern & Executive) | GlobeCareer',
    description: 'Choose from clean, ATS-compliant cover letter templates designed for corporate, tech, executive, and creative job applications.',
    canonicalPath: '/letter-templates',
    ogType: 'website',
    keywords: [
      'cover letter templates',
      'standard cover letter template',
      'modern cover letter format',
      'executive cover letter templates'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Cover Letter Templates',
      url: `${BASE_DOMAIN}/letter-templates`
    }
  }),

  'letter-templates': () => ({
    title: 'Cover Letter, Reference & Email Templates | GlobeCareer',
            description: 'Explore practical cover letter formats, recommendation letter templates, and job application email templates for international career advancement.',
    canonicalPath: '/letter-templates',
    ogType: 'website',
    keywords: [
      'cover letter templates',
      'recommendation letter format',
      'job application email template',
      'recruiter outreach email',
      'reference letter examples'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Letter & Outreach Templates',
      url: `${BASE_DOMAIN}/letter-templates`
    }
  }),

  'bio-generator': () => ({
    title: 'Professional Bio Generator – Free Short Bio Maker | GlobeCareer',
    description: 'Free professional bio generator: create a 50, 120 or 200-word short bio for LinkedIn, a resume bio, portfolio or speaker page in five tones, first or third person.',
    canonicalPath: '/bio-generator',
    ogType: 'website',
    keywords: [
      'short professional bio generator',
      'professional bio generator',
      'short bio generator',
      'executive bio generator',
      'linkedin bio generator',
      'bio maker online free',
      'about me bio generator'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'GlobeCareer Professional Bio Generator',
      url: `${BASE_DOMAIN}/bio-generator`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'All',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      }
    }
  }),

  'summary-generator': () => ({
    title: 'Free Resume Summary Generator – ATS Objective Tool | GlobeCareer',
    description: 'Free resume summary generator: write three ATS-ready professional summaries or career objectives from your job title and skills, then copy one into your resume.',
    canonicalPath: '/summary-generator',
    ogType: 'website',
    keywords: [
      'resume summary generator',
      'free resume summary generator',
      'professional summary generator',
      'resume summary examples',
      'ats resume summary',
      'summary statement generator'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          name: 'GlobeCareer Resume Summary Generator',
          url: `${BASE_DOMAIN}/summary-generator`,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'All',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD'
          }
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'What is a resume summary generator?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'It is a free tool that turns your job title, years of experience and top skills into a short professional summary you can place at the top of a resume. This generator writes three ATS-ready versions at different lengths so you can pick one and edit it.'
              }
            },
            {
              '@type': 'Question',
              name: 'Can I write a resume objective for free?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. Choose an entry-level or student profile and the generator writes a career objective instead of an experienced-hire summary. A career objective focuses on the role you want and the value you can add, usually in two or three sentences.'
              }
            },
            {
              '@type': 'Question',
              name: 'Do I need an AI resume objective generator?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'No. This free resume objective generator builds each sentence from fixed, visible templates using the job title, experience level and skills you enter. Nothing is sent to a server, so no account, sign-up or AI key is needed.'
              }
            },
            {
              '@type': 'Question',
              name: 'How do I add the generated summary to my resume?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Copy the summary you like and paste it into the Summary field of the resume builder, or use the button that sends it to the builder directly. Then add one measurable result, like a percentage or scale, that is true for your work.'
              }
            },
            {
              '@type': 'Question',
              name: 'Is this resume summary generator free?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. The resume summary generator is free, needs no account or sign-up, and runs in your browser. Nothing you type is sent to a server, and the summary text is yours to edit and use.'
              }
            },
            {
              '@type': 'Question',
              name: 'How long should a resume summary be?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Most resumes use two to four lines, about 20 to 50 words. A US resume usually opens with a short two or three line summary, while a UK CV often uses a shorter personal profile. Pick the length your country guide expects and keep one measurable result in it.'
              }
            }
          ]
        }
      ]
    }
  }),

  'resignation-letter': () => ({
    title: 'Free Resignation Letter Generator | GlobeCareer',
    description: 'Create respectful, formal resignation letters for standard two weeks notice, short notice, and international relocation. Free download and print formatting.',
    canonicalPath: '/resignation-letter',
    ogType: 'website',
    keywords: [
      'resignation letter generator',
      'two weeks notice letter',
      'simple resignation letter',
      'formal resignation letter template',
      'resignation letter with immediate effect',
      'resignation letter due to relocation'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'GlobeCareer Resignation Letter Generator',
      url: `${BASE_DOMAIN}/resignation-letter`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'All',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      }
    }
  }),

  'bio-templates': () => ({
    title: 'Free Professional Bio Templates & Examples | GlobeCareer',
    description: 'Browse free professional bio templates for engineers, executives, designers, consultants and founders, in first and third person, with 1-click export.',
    canonicalPath: '/bio-templates',
    ogType: 'website',
    keywords: [
      'professional bio templates',
      'short bio templates',
      'executive bio examples',
      'linkedin bio template',
      'about me template free',
      'bio maker online'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Free Professional Bio Templates',
      url: `${BASE_DOMAIN}/bio-templates`,
      description: 'Collection of 15+ professionally formatted bio templates in first-person and third-person perspectives across 9 major industries.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      }
    }
  }),

  'summary-templates': () => ({
    title: 'Resume Summary & Objective Templates | GlobeCareer',
    description: '18+ ATS-tested resume summaries, entry-level career objectives, and LinkedIn headline templates across Tech, Design, Finance, Healthcare, and Operations.',
    canonicalPath: '/summary-templates',
    ogType: 'website',
    keywords: [
      'resume summary templates',
      'career objective templates',
      'resume summary examples',
      'linkedin headline templates',
      'ats resume objective',
      'professional summary docx'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Resume Summary & Career Objective Templates',
      url: `${BASE_DOMAIN}/summary-templates`,
      description: 'Collection of 18+ ATS-calibrated professional summaries, career objectives, and LinkedIn headlines ready for instant resume builder insertion.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      }
    }
  }),

  'resignation-letter-templates': () => ({
    title: 'Free Resignation Letter Templates (2 Weeks Notice) | GlobeCareer',
    description: 'Free resignation letter templates: two weeks notice, short notice, relocation, and career change. Copy or download formal resignation letters in DOCX or text.',
    canonicalPath: '/resignation-letter-templates',
    ogType: 'website',
    keywords: [
      'resignation letter templates',
      'two weeks notice letter template',
      'short notice resignation letter',
      'resignation letter due to relocation',
      'immediate resignation letter template',
      'formal resignation letter template'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Resignation Letter Templates',
      url: `${BASE_DOMAIN}/resignation-letter-templates`,
      description: 'Collection of 11+ legally prudent, professionally structured resignation letter templates for diverse notice periods and departure reasons.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      }
    }
  }),

  'recommendation-guide': () => ({
    title: 'How to Write a Letter of Recommendation | GlobeCareer',
    description: 'Learn the exact 4-part structure, examples, and professional formatting for employment, academic, and graduate school recommendation letters.',
    canonicalPath: '/recommendation-letter-guide',
    ogType: 'article',
    keywords: [
      'how to write a letter of recommendation',
      'academic letter of recommendation format',
      'employment reference letter guide',
      'recommendation letter for graduate school',
      'letter of recommendation template'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'How to Write a Recommendation Letter: Format, Examples & Free Templates',
      description: 'Comprehensive guide to structuring employment and academic letters of recommendation.',
      mainEntityOfPage: `${BASE_DOMAIN}/recommendation-letter-guide`
    }
  }),

  jobs: () => ({
    title: 'How We Verify International Job Listings | GlobeCareer',
    description: 'Why we publish only vacancies confirmed on the employer’s own site, how each listing is checked, and where to search official government job portals.',
    canonicalPath: '/jobs',
    ogType: 'website',
    keywords: [
      'international remote jobs',
      'entry level it jobs',
      'visa sponsorship jobs usa',
      'remote software engineer jobs',
      'verified international positions'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'International job listings and verification policy',
      url: `${BASE_DOMAIN}/jobs`,
      description: 'The checks a vacancy must pass before it is published here, what happens when a listing cannot be re-confirmed, and the official job portals for each market.'
    }
  }),

  tracker: () => ({
    title: 'Job Application Tracker – Free Kanban Board | GlobeCareer',
    description: 'Track every job application on a free Kanban board: stages, dates, salary and notes. Stored in your browser by default, with optional cloud sync.',
    canonicalPath: '/job-tracker',
    ogType: 'website',
    keywords: [
      'job application tracker',
      'job search tracker',
      'job application tracking sheet',
      'job application pipeline'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'GlobeCareer Job Application Tracker',
      url: `${BASE_DOMAIN}/job-tracker`,
      applicationCategory: 'ProductivityApplication',
      operatingSystem: 'All',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      }
    }
  }),

  'recommendation-letter': () => ({
    title: 'Free Recommendation Letter Generator | GlobeCareer',
    description: 'Generate structured, professional letters of recommendation for employment, graduate school, scholarships, and international visas. 100% free.',
    canonicalPath: '/recommendation-letter',
    ogType: 'website',
    keywords: [
      'recommendation letter generator',
      'letter of recommendation template',
      'reference letter builder',
      'academic recommendation letter',
      'employment reference letter'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'GlobeCareer Recommendation Letter Builder',
      url: `${BASE_DOMAIN}/recommendation-letter`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'All',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      }
    }
  }),

  'email-generator': () => ({
    title: 'Job Application Email Generator (5 Formats) | GlobeCareer',
    description: 'Write job application emails, recruiter outreach, referral requests, follow-ups and networking notes, with subject lines. Export as .eml, DOCX or TXT.',
    canonicalPath: '/email-generator',
    ogType: 'website',
    keywords: [
      'job application email generator',
      'cold email to recruiter',
      'job inquiry email template',
      'interview follow up email',
      'job referral request email'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'GlobeCareer Job Application Email Generator',
      url: `${BASE_DOMAIN}/email-generator`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'All',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      }
    }
  }),

  'interview-prep': () => ({
    title: 'Interview Preparation: STAR Method | GlobeCareer',
    description: 'Master behavioral and role-specific interviews with question frameworks, country-specific hiring tips, STAR answer builder, and mock interview practice.',
    canonicalPath: '/interview-prep',
    ogType: 'website',
    keywords: [
      'interview preparation',
      'star method interview questions',
      'mock interview practice',
      'behavioral interview questions',
      'international job interview tips'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'GlobeCareer Interview Preparation Toolkit',
      url: `${BASE_DOMAIN}/interview-prep`,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'All',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      }
    }
  }),

  'ats-checker': () => ({
    title: 'ATS Resume Checker & Job Match Score | GlobeCareer',
    description: 'Scan your resume against any job description. Transparent keyword matching, formatting diagnostics, and missing skill suggestions.',
    canonicalPath: '/ats-checker',
    ogType: 'website',
    keywords: [
      'ats resume checker free',
      'resume scanner ats',
      'ats score calculator',
      'job description keyword matcher',
      'resume optimization tool'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'GlobeCareer ATS Resume Checker',
      url: `${BASE_DOMAIN}/ats-checker`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'All',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      }
    }
  }),

  faq: () => ({
    title: 'International CV & Resume FAQ | GlobeCareer',
    description: 'Frequently asked questions regarding international CV formats, paper sizes (US Letter vs A4), photo rules, ATS parsing, and vector exports.',
    canonicalPath: '/faq',
    ogType: 'website',
    keywords: ['how long should a cv be', 'can a resume be 2 pages', 'cv vs resume', 'resume paper size standard'],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: { '@type': 'Answer', text: faq.a }
      }))
    }
  }),

  about: () => ({
    title: 'About GlobeCareer – Mission and Editorial Standards',
    description: 'Learn about GlobeCareer’s privacy-by-design mission to bridge global talent with country-specific hiring regulations and formatting standards.',
    canonicalPath: '/about',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: 'About GlobeCareer',
      url: `${BASE_DOMAIN}/about`
    }
  }),

  contact: () => ({
    title: 'Contact Support & Inquiries | GlobeCareer',
    description: 'Get in touch with the GlobeCareer team for technical assistance, partnership opportunities, and feedback.',
    canonicalPath: '/contact',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: 'Contact GlobeCareer',
      url: `${BASE_DOMAIN}/contact`
    }
  }),

  privacy: () => ({
    title: 'Privacy Policy – Local-First Resume Data | GlobeCareer',
    description: 'How GlobeCareer handles data: resume drafts stay in your browser, accounts are optional, and only the contact form and optional sync send data to us.',
    canonicalPath: '/privacy',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'GlobeCareer Privacy Policy',
      url: `${BASE_DOMAIN}/privacy`
    }
  }),

  terms: () => ({
    title: 'Terms of Service | GlobeCareer',
    description: 'Review the terms and conditions governing the use of GlobeCareer’s free international resume builder, tools, and services.',
    canonicalPath: '/terms',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'GlobeCareer Terms of Service',
      url: `${BASE_DOMAIN}/terms`
    }
  }),

  cookies: () => ({
    title: 'Cookie Policy & Data Preferences | GlobeCareer',
    description: 'Understand how GlobeCareer uses essential local storage and advertising cookies, and manage your cookie preferences.',
    canonicalPath: '/cookie-policy',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'GlobeCareer Cookie Policy',
      url: `${BASE_DOMAIN}/cookie-policy`
    }
  }),

  'european-cv-format': () => ({
    title: 'European CV Format – EU CV Template & CEFR Guide | GlobeCareer',
    description: 'European CV format guide: European resume format on A4 paper, CEFR language levels (A1–C2), country photo rules, and a free EU curriculum vitae builder.',
    canonicalPath: '/european-cv-format',
    ogType: 'article',
    keywords: [
      'european cv format',
      'european resume template',
      'eu cv template',
      'cv format',
      'curriculum vitae format',
      'cv templates europe',
      'cefr language levels'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'TechArticle',
          headline: 'European CV Format and EU Curriculum Vitae Guidelines',
          description: 'Comprehensive guide to formatting a standardized European Union CV with A4 paper dimensions and CEFR language proficiencies.',
          url: `${BASE_DOMAIN}/european-cv-format`
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'What is the standard European CV paper size?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'European job applications strictly adhere to the International ISO 216 A4 paper size (210 × 297 mm).'
              }
            },
            {
              '@type': 'Question',
              name: 'How should language skills be listed on a European CV?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Use the Common European Framework of Reference for Languages (CEFR), categorizing proficiency from A1 (Beginner) to C2 (Mastery/Native-like).'
              }
            }
          ]
        }
      ]
    }
  }),

  'resume-skills': () => ({
    title: 'Top Skills for a Resume: Hard & Soft | GlobeCareer',
            description: 'Explore hard skills, soft skills, and technical proficiencies for resumes by industry. Includes ATS formatting rules and instant builder insertion.',
    canonicalPath: '/resume-skills',
    ogType: 'article',
    keywords: [
      'skills for resume',
      'skills to put on resume',
      'hard skills to put on resume',
      'skills to add to resume',
      'skills on resume',
      'how to list skills on a resume',
      'technical skills for resume'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: 'Top Resume Skills Catalog & Strategy Guide',
          description: 'Curated repository of industry-vetted hard, soft, and technical skills formatted for Applicant Tracking Systems.',
          url: `${BASE_DOMAIN}/resume-skills`
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'What are the best skills to put on a resume?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'The best skills directly match the job description keywords, balancing hard technical proficiencies (e.g. Python, SQL, Financial Modeling) with measurable execution skills (e.g. Cross-functional leadership, Agile).'
              }
            },
            {
              '@type': 'Question',
              name: 'How many skills should I include on my resume?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'A dedicated skills section should contain between 8 and 15 targeted skills, categorized by domain for rapid ATS and recruiter scanning.'
              }
            }
          ]
        }
      ]
    }
  }),

  'cv-vs-resume': () => ({
    title: 'CV vs Resume: What Is the Difference? (US vs EU) | GlobeCareer',
    description: 'What is the difference between a CV and a resume? Compare US 1-page resumes with 2-page UK/EU CVs, paper sizes, photo rules, and academic CVs.',
    canonicalPath: '/cv-vs-resume',
    ogType: 'article',
    keywords: [
      'cv versus resume',
      'what is curriculum vitae and resume',
      'cv meaning resume',
      'difference between a resume and a cv',
      'how is a cv different from a resume',
      'how long should a cv be',
      'can a resume be 2 pages'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          headline: 'CV vs Resume: Global Differences and Regional Standards',
          description: 'Detailed analysis of the difference between a Curriculum Vitae and a Resume across North America, the UK, Europe, and academia.',
          url: `${BASE_DOMAIN}/cv-vs-resume`
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'What is the main difference between a CV and a resume?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'In the US and Canada, a resume is a concise 1-page summary for corporate jobs, whereas a CV is an exhaustive academic/medical dossier. In the UK and Europe, a CV is the universal 2-page document used for all corporate applications.'
              }
            },
            {
              '@type': 'Question',
              name: 'Can a resume be two pages long?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes, if you have over 7–10 years of relevant professional experience. For entry-level and mid-level roles under 7 years, a 1-page resume is strictly expected in the US and Canada.'
              }
            }
          ]
        }
      ]
    }
  }),

  'resume-word-counter': () => ({
    title: 'Resume Word Counter – Length Analyzer | GlobeCareer',
    description: 'Free online resume word counter. Check word count, character count, recruiter reading time, action verb density, and 1-page vs 2-page fit instantly.',
    canonicalPath: '/resume-word-counter',
    ogType: 'website',
    keywords: [
      'resume word count',
      'how many words should a resume be',
      'resume length checker',
      'cv word count',
      'resume reading time',
      'how long should a resume be',
      'resume character counter'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          name: 'GlobeCareer Resume Word Counter',
          url: `${BASE_DOMAIN}/resume-word-counter`,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'All',
          description: 'Real-time resume word counter, character counter, reading time calculator, and action verb density analyzer.',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD'
          }
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'How many words should a resume be?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'A one-page resume commonly runs about 350–500 words and a two-page resume about 600–950 words, but layout, font size, and local norms vary. Follow the length expected in the target market and vacancy.'
              }
            },
            {
              '@type': 'Question',
              name: 'Does ATS have a maximum resume word count?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'ATS systems do not enforce one universal word-count limit. Focus on relevant, readable content for the target market instead of padding to a specific total.'
              }
            }
          ]
        }
      ]
    }
  }),

  'resume-bullet-generator': () => ({
    title: 'Resume Bullet Point Generator – X-Y-Z Formula | GlobeCareer',
    description: 'Turn passive job duties into measurable resume bullets with the Google X-Y-Z and PAR formulas, ready to copy into any CV.',
    canonicalPath: '/resume-bullet-generator',
    ogType: 'website',
    keywords: [
      'resume bullet point generator',
      'google xyz formula resume',
      'resume bullet points',
      'how to write resume bullet points',
      'quantifiable resume accomplishments',
      'resume achievement generator'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          name: 'GlobeCareer Resume Bullet Point Generator',
          url: `${BASE_DOMAIN}/resume-bullet-generator`,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'All',
          description: 'Interactive resume bullet point generator utilizing the Google X-Y-Z formula to produce metric-driven, ATS-compliant accomplishment statements.',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD'
          }
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'What is the Google X-Y-Z resume formula?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'The Google X-Y-Z formula states: Accomplished [X] as measured by [Y], by doing [Z]. It emphasizes leading with business outcomes and backing them up with quantifiable metrics.'
              }
            },
            {
              '@type': 'Question',
              name: 'How many bullet points should I have per job on my resume?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Include 4 to 6 bullet points for your most recent role, and 2 to 4 bullet points for earlier positions held 3 or more years ago.'
              }
            },
            {
              '@type': 'Question',
              name: 'What is the PAR formula for resume bullet points?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'PAR stands for Problem, Action, Result. You name the problem or starting situation, describe the action you took, and end with the result. Use X-Y-Z for a single metric-driven sentence and PAR when the context behind the result matters, such as a turnaround, fix or launch.'
              }
            },
            {
              '@type': 'Question',
              name: 'Can I reuse the same bullet points for every job?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Use the same bullet as a base, then adjust the words to match each job advert. A bullet that names a tool, metric or result the new role asks for will rank better in an ATS scan. Keep three or four strong bullets ready for each role in your history.'
              }
            }
          ]
        }
      ]
    }
  }),

  'reverse-chronological': () => ({
    title: 'Reverse Chronological Resume Format: Guide & Examples',
    description: 'Master the reverse chronological resume format: a section-by-section breakdown, formatting rules, and a free downloadable template.',
    canonicalPath: '/reverse-chronological-resume-format',
    ogType: 'article',
    keywords: [
      'reverse chronological resume format',
      'chronological resume template',
      'reverse chronological order resume',
      'chronological cv format',
      'reverse-chronological resume template',
      'reverse chronological order'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          headline: 'Reverse Chronological Resume Format: Guide, Examples & Template',
          description: 'In-depth guide explaining how to format and structure a reverse-chronological resume for maximum ATS readability and recruiter engagement.',
          url: `${BASE_DOMAIN}/reverse-chronological-resume-format`
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Why do recruiters prefer the reverse chronological resume format?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Recruiters prefer reverse chronological order because it immediately presents the candidate\'s most recent, senior, and relevant experience first, making qualification evaluation fast and objective.'
              }
            },
            {
              '@type': 'Question',
              name: 'How far back should a reverse chronological resume go?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Most professional resumes should cover the last 10 to 15 years of relevant career history. Earlier positions can be omitted or briefly summarized.'
              }
            }
          ]
        }
      ]
    }
  }),

  'references-on-resume': () => ({
    title: 'Do You Need References on a Resume? No – Full Guide | GlobeCareer',
    description: 'Do references go on a resume? Usually no. Learn why they waste space, when employers ask, how to build a reference sheet, and email templates.',
    canonicalPath: '/references-on-resume',
    ogType: 'article',
    keywords: [
      'references on resume',
      'how to list references on a resume',
      'should you put references on a resume',
      'references available upon request',
      'resume reference sheet',
      'reference page template'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          headline: 'References on a Resume: Best Practices, Etiquette & Reference Sheet',
          description: 'Comprehensive analysis on why modern resumes omit references, with instructions on formatting a standalone reference sheet and reference email etiquette.',
          url: `${BASE_DOMAIN}/references-on-resume`
        },
        {
          /* These six entries mirror the six FAQ cards rendered by
             ResumeReferencesGuidePage, in the same order, with the same answers.
             Google requires FAQPage content to be visible on the page, so any
             question added here must also be added there (and vice versa). */
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'How many references should I have?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Most employers ask for 3 references. For senior executive roles, prepare 4 to 5 references (at least 2 direct managers, 1 peer/cross-functional partner, and 1 direct report to validate your management style).'
              }
            },
            {
              '@type': 'Question',
              name: 'Can I use a personal or character reference?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Only if you are an entry-level candidate with zero professional work history (e.g. a professor, coach, or volunteer supervisor). Corporate recruiters prioritize professional references who can attest to your technical output and reliability.'
              }
            },
            {
              '@type': 'Question',
              name: 'What if I left my previous company on bad terms?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'You do not have to list your most recent direct manager if the relationship was strained. You can list a senior project lead, a department head, or a trusted former manager from another department who knows your work quality.'
              }
            },
            {
              '@type': 'Question',
              name: 'When should I bring my reference sheet to an interview?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Bring 2 printed copies to final-round in-person interviews in a professional folder. For remote video interviews, keep the PDF ready to email immediately when the recruiter or hiring manager asks for it.'
              }
            },
            {
              '@type': 'Question',
              name: 'What if the job advert explicitly asks for references?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Then follow the advert. A request for references is the one case where you supply them at application stage. Add a single line at the end of the resume saying a reference sheet is available, and attach the sheet as a separate page rather than listing referees\' phone numbers inside the CV. In some public-sector and academic processes references are mandatory and names are expected in the form itself.'
              }
            },
            {
              '@type': 'Question',
              name: 'Should a student or recent graduate include references?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'No, not on the resume, and the same rule applies to a first job. A graduate with little paid experience can add a short Referees line naming a dissertation supervisor, placement manager or part-time employer, but the contact details still belong on a separate sheet. Listing three academic referees on a one-page graduate CV uses space that project work or a placement should occupy.'
              }
            },
            {
              '@type': 'Question',
              name: 'Should I put references on my resume?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'No. Modern resumes do not include references. Listing "References available upon request" wastes valuable space that should highlight your skills and achievements. Employers who want references will ask for them separately, usually during the final interview stage or after a verbal offer.'
              }
            },
            {
              '@type': 'Question',
              name: 'Do I need references on my resume?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'No. You do not need references on your resume. The standard practice is to omit them entirely and prepare a separate reference sheet that you provide only when an employer explicitly requests it. This keeps your resume focused on your qualifications and saves space for the experience and skills sections that actually influence hiring decisions.'
              }
            },
            {
              '@type': 'Question',
              name: 'Does a resume include references?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'No, a resume should not include references. The modern convention is to leave references off the resume entirely. If an employer wants references, they will request them during the interview process. Prepare a separate reference sheet with 3 professional contacts (name, title, company, phone, email, and relationship) and bring it to interviews or send it when asked.'
              }
            }
          ]
        }
      ]
    }
  }),

  'phrase-generator': () => ({
    title: 'Resume Phrase Generator – 80+ Action Phrases | GlobeCareer',
    description: 'Generate high-impact, quantifiable resume phrases and action statements across leadership, engineering, sales, analytics, and operations. 100% free.',
    canonicalPath: '/resume-phrase-generator',
    ogType: 'website',
    keywords: [
      'resume phrase generator',
      'resume action phrases',
      'power phrases for resume',
      'resume bullet point generator',
      'professional phrases for resume',
      'quantifiable resume statements'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          name: 'GlobeCareer Resume Phrase Generator',
          url: `${BASE_DOMAIN}/resume-phrase-generator`,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'All',
          description: 'Interactive phrase generator that transforms passive duties into high-impact, quantifiable accomplishment statements for resumes.',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD'
          }
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Why should I avoid writing "Responsible for" on my resume?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: '"Responsible for" merely recites your basic job description rather than your accomplishments. High-impact action phrases lead with powerful past-tense verbs (e.g. Spearheaded, Engineered, Accelerated) and include quantifiable business outcomes.'
              }
            },
            {
              '@type': 'Question',
              name: 'How do I quantify accomplishments if my role didn\'t have sales numbers?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'You can quantify scale, frequency, team size, time savings, volume processed, or adoption rates (e.g., "mentored 5 junior engineers", "shortened weekly reporting from 8 hours to 2 hours", "managed $250k budget").'
              }
            }
          ]
        }
      ]
    }
  }),

  'ats-maker': () => ({
    title: 'Free ATS Resume Maker – ATS CV Maker & Builder | GlobeCareer',
    description: 'ATS CV maker: build a single-column resume that parses cleanly in Workday, Taleo, Greenhouse and Lever, with ATS-friendly templates and instant PDF or Word export.',
    canonicalPath: '/ats-resume-maker',
    ogType: 'website',
    keywords: [
      'ats resume maker',
      'ats cv maker',
      'ats friendly resume maker',
      'applicant tracking system resume builder',
      'workday resume format',
      'free ats resume builder'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          name: 'GlobeCareer ATS Resume Maker',
          url: `${BASE_DOMAIN}/ats-resume-maker`,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'All',
          description: 'Specialized single-column ATS resume maker engineered to achieve 100% parsing fidelity across enterprise Applicant Tracking Systems.',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD'
          }
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'What makes a resume ATS compliant?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'An ATS-compliant resume utilizes a single-column layout, standard section titles (Work Experience, Education, Skills), machine-readable dates (MM/YYYY), selectable vector text, and zero floating text boxes or multi-column tables.'
              }
            },
            {
              '@type': 'Question',
              name: 'Does an ATS reject resumes automatically?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'ATS platforms do not reject candidates on their own. They parse the text, index skills and tenure, and rank candidates based on keyword match to the job description. Parsing errors cause candidates to rank near the bottom where recruiters seldom look.'
              }
            },
            {
              '@type': 'Question',
              name: 'Is an ATS CV maker the same as an ATS resume maker?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. Both produce the same single-column document that an applicant tracking system can parse. The difference is the word your target market uses: US and Canadian employers usually ask for a resume, while UK, Irish, German and most European employers ask for a CV. The ATS CV maker applies the local term, paper size and photo convention for your chosen country.'
              }
            }
          ]
        }
      ]
    }
  }),

  'resume-map': () => ({
    title: 'Online Resume Map – Global CV Standards | GlobeCareer',
    description: 'Compare CV and resume standards in 47 countries: document name, page limit, photo rule, US Letter vs A4 paper and date format, with a country guide for each.',
    canonicalPath: '/resume-map',
    ogType: 'website',
    keywords: [
      'resume map online',
      'map resume online',
      'online resume map',
      'global resume map',
      'international cv standards map',
      'world cv requirements'
    ],
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          name: 'GlobeCareer Online Resume Map',
          url: `${BASE_DOMAIN}/resume-map`,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'All',
          description: 'Interactive global map and comparative matrix of international resume and CV standards across 47 countries.',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD'
          }
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Which countries conventionally leave photos off resumes?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Photos are conventionally left off resumes in the United States, United Kingdom, Canada, Australia and Ireland to avoid unconscious bias. This is careers guidance rather than a statutory ban: anti-discrimination law governs hiring decisions, not the presence of a photograph.'
              }
            },
            {
              '@type': 'Question',
              name: 'Which countries require a professional photo on a CV?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Photos are commonly used and customary in Germany (Lebenslauf), Austria, Switzerland, France, Japan (Rirekisho), and across the Middle East (UAE, Saudi Arabia, Qatar), though they are not generally a legal requirement.'
              }
            }
          ]
        }
      ]
    }
  }),

  blog: () => ({
    title: 'Career Guides: European CVs & Applications | GlobeCareer',
    description:
      'Practical guides to European CV formats, qualification frameworks and cross-border applications for people applying outside their home country.',
    canonicalPath: '/blog',
    ogType: 'website',
    keywords: ['cv guides', 'european cv advice', 'job application guides', 'career guides europe'],
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'GlobeCareer Career Guides',
      url: `${BASE_DOMAIN}/blog`,
      description:
        'Guides to European CV formats, qualification frameworks and cross-border job applications.',
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: ARTICLES.map((article, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: article.h1,
          url: `${BASE_DOMAIN}${getArticlePath(article.slug)}`
        }))
      }
    }
  }),

  article: (params) => {
    const article = getArticle(params?.articleSlug || '');
    const canonicalPath = article ? getArticlePath(article.slug) : '/blog';

    if (!article) {
      return {
        title: 'Guide not found | GlobeCareer',
        description: 'The requested guide is not published. Browse the GlobeCareer career guides index instead.',
        canonicalPath: '/blog',
        ogType: 'website',
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'Career Guides',
          url: `${BASE_DOMAIN}/blog`
        }
      };
    }

    const graph: Record<string, any>[] = [
      {
        '@type': 'BlogPosting',
        '@id': `${BASE_DOMAIN}${canonicalPath}#article`,
        headline: article.h1,
        description: article.description,
        datePublished: article.published,
        dateModified: article.updated,
        inLanguage: 'en',
        isAccessibleForFree: true,
        articleSection: article.cluster,
        keywords: article.keywords.join(', '),
        about: article.primaryKeyword,
        author: { '@id': `${BASE_DOMAIN}/#organization` },
        publisher: { '@id': `${BASE_DOMAIN}/#organization` },
        mainEntityOfPage: { '@type': 'WebPage', '@id': `${BASE_DOMAIN}${canonicalPath}` },
        url: `${BASE_DOMAIN}${canonicalPath}`
      }
    ];

    if (article.faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${BASE_DOMAIN}${canonicalPath}#faq`,
        mainEntity: article.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: { '@type': 'Answer', text: faq.a }
        }))
      });
    }

    return {
      title: article.seoTitle,
      description: article.description,
      canonicalPath,
      ogType: 'article',
      keywords: article.keywords,
      structuredData: { '@context': 'https://schema.org', '@graph': graph }
    };
  },

  admin: () => ({
    title: 'Admin Dashboard | GlobeCareer',
    description: 'Internal administration dashboard for GlobeCareer.',
    canonicalPath: '/admin',
    noIndex: true,
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'GlobeCareer Admin Dashboard',
      url: `${BASE_DOMAIN}/admin`
    }
  })
};

/**
 * Visible breadcrumb trails, mirrored as BreadcrumbList structured data.
 * Only pages that actually render an on-page breadcrumb <nav> are listed here,
 * so the markup always reflects content a visitor can see.
 */
const PAGE_BREADCRUMBS: Record<
  string,
  (params?: Record<string, any>) => { name: string; path: string }[]
> = {
  'country-detail': (params) => {
    const c = getCountryById(params?.countryId || 'us');
    return [
      { name: 'Home', path: '/' },
      { name: 'Country Guides', path: '/country-guides' },
      { name: `${c.name} CV & Resume Guide`, path: `/country/${c.id}` }
    ];
  },
  'role-example': (params) => {
    const role = getRoleExample(params?.roleSlug || '');
    return [
      { name: 'Home', path: '/' },
      { name: 'Resume Examples', path: '/resume-examples' },
      { name: role ? role.roleName : 'Role Resume Examples', path: role ? `/resume-examples/${role.slug}` : '/resume-examples' }
    ];
  },
  blog: () => [
    { name: 'Home', path: '/' },
    { name: 'Guides', path: '/blog' }
  ],
  article: (params) => {
    const article = getArticle(params?.articleSlug || '');
    return [
      { name: 'Home', path: '/' },
      { name: 'Guides', path: '/blog' },
      { name: article ? article.h1 : 'Guide', path: article ? getArticlePath(article.slug) : '/blog' }
    ];
  }
};

/**
 * Appends a BreadcrumbList node to a page's structured data when that page
 * renders a visible breadcrumb trail.
 */
function withBreadcrumbSchema(
  meta: PageSEOMetadata,
  pageKey: string,
  params?: Record<string, any>
): PageSEOMetadata {
  const trail = PAGE_BREADCRUMBS[pageKey]?.(params);
  if (!trail) return meta;

  const breadcrumb = {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${BASE_DOMAIN}${item.path}`
    }))
  };

  const graph = (meta.structuredData as Record<string, any>)['@graph'];
  if (Array.isArray(graph)) {
    return {
      ...meta,
      structuredData: { ...meta.structuredData, '@graph': [...graph, breadcrumb] }
    };
  }

  const { '@context': _context, ...node } = meta.structuredData as Record<string, any>;
  return {
    ...meta,
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [node, breadcrumb]
    }
  };
}

/**
 * Updates DOM title, meta description, canonical link, OpenGraph tags,
 * and dynamically injects the page-specific JSON-LD structured data script.
 */
export function applyPageSEO(pageKey: string, params?: Record<string, any>): PageSEOMetadata {
  const getter = PAGE_SEO_MAP[pageKey] || PAGE_SEO_MAP.home;
  const meta = withBreadcrumbSchema(getter(params), pageKey, params);

  if (typeof document === 'undefined') return meta;

  // 1. Title
  if (document.title !== meta.title) {
    document.title = meta.title;
  }

  // 2. Meta description
  let descTag = document.querySelector('meta[name="description"]');
  if (!descTag) {
    descTag = document.createElement('meta');
    descTag.setAttribute('name', 'description');
    document.head.appendChild(descTag);
  }
  if (descTag.getAttribute('content') !== meta.description) {
    descTag.setAttribute('content', meta.description);
  }

  // 3. Canonical link
  const targetCanonical = `${BASE_DOMAIN}${meta.canonicalPath}`;
  let canonicalTag = document.querySelector('link[rel="canonical"]');
  if (!canonicalTag) {
    canonicalTag = document.createElement('link');
    canonicalTag.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalTag);
  }
  if (canonicalTag.getAttribute('href') !== targetCanonical) {
    canonicalTag.setAttribute('href', targetCanonical);
  }

  // 4. OpenGraph tags
  // og:image must be an absolute URL: scrapers do not resolve relative paths,
  // so a relative value silently produces a card with no image.
  const ogTags: Record<string, string> = {
    'og:title': meta.title,
    'og:description': meta.description,
    'og:url': targetCanonical,
    'og:type': meta.ogType || 'website',
    'og:site_name': 'GlobeCareer',
    'og:locale': 'en_US',
    'og:image': `${BASE_DOMAIN}${OG_IMAGE_PATH}`,
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': 'GlobeCareer — free international resume, CV and cover letter builders'
  };

  Object.entries(ogTags).forEach(([prop, val]) => {
    let tag = document.querySelector(`meta[property="${prop}"]`);
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute('property', prop);
      document.head.appendChild(tag);
    }
    if (tag.getAttribute('content') !== val) {
      tag.setAttribute('content', val);
    }
  });

  // 5. Twitter tags
  const twitterTags: Record<string, string> = {
    'twitter:card': 'summary_large_image',
    'twitter:title': meta.title,
    'twitter:description': meta.description,
    'twitter:image': `${BASE_DOMAIN}${OG_IMAGE_PATH}`
  };

  Object.entries(twitterTags).forEach(([name, val]) => {
    let tag = document.querySelector(`meta[name="${name}"]`);
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute('name', name);
      document.head.appendChild(tag);
    }
    if (tag.getAttribute('content') !== val) {
      tag.setAttribute('content', val);
    }
  });

  // 6. Robots indexability
  const targetRobots = meta.noIndex ? 'noindex, nofollow' : 'index, follow';
  let robotsTag = document.querySelector('meta[name="robots"]');
  if (!robotsTag) {
    robotsTag = document.createElement('meta');
    robotsTag.setAttribute('name', 'robots');
    document.head.appendChild(robotsTag);
  }
  if (robotsTag.getAttribute('content') !== targetRobots) {
    robotsTag.setAttribute('content', targetRobots);
  }

  // 7. Dynamic JSON-LD Structured Data
  let script = document.getElementById('dynamic-page-schema') as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'dynamic-page-schema';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  const serializedSchema = JSON.stringify(meta.structuredData);
  if (script.textContent !== serializedSchema) {
    script.textContent = serializedSchema;
  }

  return meta;
}
