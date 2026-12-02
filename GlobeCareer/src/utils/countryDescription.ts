import { CountryConfig } from '../types/country';

/**
 * Country meta descriptions are assembled from two parts:
 *
 *  1. a lead sentence, written once per country from that country's own record
 *     (`keyHiringNuances`, `photoNotice`, `governmentSectorAdvice`, `sources`);
 *  2. a factual tail built from the structured fields (document name, length,
 *     paper, date convention, photo rule).
 *
 * Part 1 exists because a purely generated description produced the same
 * sentence for every country with only the name changed — the F3 finding in the
 * Phase 2.4 review. Part 2 stays generated so it can never drift from the data
 * the page itself renders.
 *
 * Nothing here may state a rule the country record does not already support.
 * If a fact is not in the data, it does not belong in the snippet.
 */

/** The longest description Google will normally display before truncating. */
export const MAX_DESCRIPTION_LENGTH = 160;

/** Below this a snippet reads as thin; the audit warns under 70. */
export const MIN_DESCRIPTION_LENGTH = 110;

const PHOTO_CLAUSE: Record<string, string> = {
  discouraged: 'no photo',
  optional: 'photo optional',
  standard: 'photo customary',
  recommended: 'photo expected',
};

const PAPER_LABEL: Record<string, string> = {
  letter: 'US Letter',
  a4: 'A4',
};

/** `1 page strictly (2 pages max for 10+ years experience)` -> `1 page strictly` */
const shortLength = (value: string) => value.replace(/\s*\([^)]*\)\s*/g, ' ').trim();

const lowerFirst = (value: string) => (value ? value.charAt(0).toLowerCase() + value.slice(1) : value);

/**
 * One sentence per country, each describing something that is actually true of
 * that market in this data set. Hand-written because a template produced 18
 * identical descriptions; tests/countryDescription.test.ts holds the invariant
 * that all 47 are present, distinct and grounded in the record.
 */
export const COUNTRY_DESCRIPTION_LEADS: Record<string, string> = {
  us: 'US resumes keep to one page and leave age, marital status and religion off.',
  ca: 'Canadian resumes include volunteer work and omit SIN and birthdate.',
  uk: 'UK CVs run to two pages with a short personal profile and UK spelling.',
  au: 'Australian resumes run 2-3 pages, name referees and state work rights.',
  nz: 'New Zealand CVs stay down-to-earth and list two contactable referees.',
  ie: 'Irish CVs run two pages, with visa status and technical depth for tech roles.',
  de: 'German Lebensläufe are tabular, dated on the left, with Arbeitszeugnisse attached.',
  at: 'Austrian CVs use academic titles, a photo and Red-White-Red Card status.',
  ch: 'Swiss CVs lead with permit status, where multilingual fluency is an advantage.',
  fr: 'French CVs stay to one page under ten years of experience, opened by a leitmotif.',
  be: 'Belgian CVs state Dutch, French and English levels for a trilingual market.',
  nl: 'Dutch CVs describe concrete responsibilities in a deliberately down-to-earth tone.',
  lu: 'Luxembourg CVs put French, German, English and Luxembourgish near the top.',
  it: 'Italian CVs carry a privacy consent clause and usually a photograph.',
  es: 'Spanish CVs usually carry a photo, DNI or NIE, and a detailed languages section.',
  pt: 'Portuguese CVs expect a photo, and Lisbon tech teams often hire in English.',
  pl: 'Polish CVs add a RODO consent clause, a convention rather than a legal duty.',
  cz: 'Czech CVs use Životopis with a photo; Prague and Brno teams hire in English.',
  sk: 'Slovak Životopis CVs carry a photo; Bratislava service centres hire in English.',
  hu: 'Hungarian CVs put the family name first in Hungarian, standard order in English.',
  hr: 'Croatian CVs use Životopis with a photo, and IT and tourism hire in English.',
  si: 'Slovenian Življenjepis CVs carry a photo and list several languages.',
  bg: 'Bulgarian CVs serve Sofia IT and BPO employers, usually in English.',
  ro: 'Romanian CVs for Bucharest and Cluj multinationals are often in English.',
  gr: 'Greek CVs note military service status and certified English proficiency.',
  ee: 'Estonian CVs suit a startup culture where English is the working language.',
  lv: 'Latvian CVs for Riga tech and fintech employers are usually in English.',
  lt: 'Lithuanian CVs for Vilnius fintech stress compliance and cloud experience.',
  fi: 'Finnish CVs favour exact technical detail and clearly stated language levels.',
  se: 'Swedish CVs stay factual and plain in tone; referees are checked before an offer.',
  no: 'Norwegian CVs keep an unembellished tone and name referees with phone numbers.',
  dk: 'Danish CVs run two pages, usually with a photo and a short Fritid interests section.',
  is: 'Icelandic CVs suit flat hierarchies, and referees matter in a small market.',
  jp: 'Japanese applications use Rirekisho and Shokumu-keirekisho, with JLPT levels.',
  in: 'Indian CVs lead with notice period and project detail; 2-3 pages is normal.',
  pk: 'Pakistani CVs run two pages with notice period and verifiable references.',
  bd: 'Bangladeshi CVs stress degrees, CGPA and two verifiable referees.',
  sg: 'Singapore CVs state work pass eligibility and APAC experience, never full NRIC.',
  my: 'Malaysian CVs list language levels and notice period, with NRIC masked.',
  id: 'Indonesian CVs state IPK grades and organisational roles, often in English.',
  tr: 'Turkish CVs note military service status and carry a KVKK consent clause.',
  ae: 'UAE CVs state notice period, driving licence and Golden Visa status up front.',
  sa: 'Saudi CVs state Iqama transferability and Arabic and English levels.',
  qa: 'Qatar CVs state NOC availability and UPDA or MMUP clearances.',
  za: 'South African CVs list a Code B licence, notice period and two referees.',
  br: 'Brazilian Currículo CVs open with Objetivo and keep CPF and RG off.',
  ru: 'Russian резюме lists Обязанности duties and measured Достижения.',
};

/**
 * Build the meta description for a country guide.
 *
 * The tail adds only the facts that still fit inside MAX_DESCRIPTION_LENGTH, in
 * a fixed order of usefulness, and never leaves a clause half-written: the
 * result always ends on a full stop.
 */
export function buildCountryDescription(country: CountryConfig): string {
  const lead = COUNTRY_DESCRIPTION_LEADS[country.id]?.trim() ?? '';
  const photo = PHOTO_CLAUSE[country.photoRule] ?? `photo ${country.photoRule}`;

  const mentionsPhoto = /photo|photograph/i.test(lead);
  const clauses = [
    `${country.cvTerminology}`,
    lowerFirst(shortLength(country.standardLength)),
    // No point repeating the photo rule when the lead sentence already states it.
    ...(mentionsPhoto ? [] : [photo]),
    `dates as ${country.dateConvention}`,
    `${PAPER_LABEL[country.paperSize] ?? country.paperSize} paper`,
  ];

  const head = lead || `${country.name} ${country.cvTerminology} guide.`;
  // ` CV, 2 pages, photo customary.` — the document name is the one fact that
  // every guide must state, so it is never dropped once the lead is present.
  let tail = '';
  for (const clause of clauses) {
    const candidate = tail ? `${tail}, ${clause}` : clause;
    if (head.length + 1 + candidate.length + 1 <= MAX_DESCRIPTION_LENGTH) {
      tail = candidate;
    }
  }

  if (!tail) return head;
  return `${head} ${tail}.`;
}
