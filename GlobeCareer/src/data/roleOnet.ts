/**
 * Official O*NET-SOC reference for each role guide.
 *
 * Every value here was read from the named O*NET OnLine summary page on
 * 2026-12-20 (https://www.onetonline.org/link/summary/<code>). Nothing is
 * inferred: code, official title, Job Zone and the front-page education
 * sentence are copied from the US Department of Labor page.
 *
 * Where O*NET does not use the same job title as this site, `note` says so and
 * the card labels the entry as a reference rather than an exact equivalent.
 */

export interface RoleOnetReference {
  /** O*NET-SOC code, e.g. 43-4051.00 */
  code: string;
  /** Official O*NET occupation title */
  title: string;
  /** Job Zone title from the O*NET summary page */
  jobZone: string;
  /** Education line from the O*NET summary page */
  education: string;
  /** Plain-language note when the O*NET title differs from the role guide */
  note?: string;
}

export const ONET_VERIFIED_ON = '2026-12-20';
export const ONET_SOURCE = 'O*NET OnLine, U.S. Department of Labor';

const ZONE_12_EDU = 'Usually requires a high school diploma or GED, though some occupations may not.';
const ZONE_3_EDU =
  "Most occupations in this zone require training in vocational schools, related on-the-job experience, or an associate's degree.";
const ZONE_4_EDU =
  "Most of these occupations require a four-year bachelor's degree, but some do not.";

export const ROLE_ONET_REFERENCES: Record<string, RoleOnetReference> = {
  'customer-service': {
    code: '43-4051.00',
    title: 'Customer Service Representatives',
    jobZone: 'Job Zone 1-2: Very Little to Some Preparation Needed',
    education: ZONE_12_EDU,
  },
  'software-engineer': {
    code: '15-1252.00',
    title: 'Software Developers',
    jobZone: 'Job Zone Four: Considerable Preparation Needed',
    education: ZONE_4_EDU,
    note: 'O*NET lists Software Engineer among the reported job titles for this profile.',
  },
  'registered-nurse': {
    code: '29-1141.00',
    title: 'Registered Nurses',
    jobZone: 'Job Zone Four: Considerable Preparation Needed',
    education: ZONE_4_EDU,
  },
  teacher: {
    code: '25-2021.00',
    title: 'Elementary School Teachers, Except Special Education',
    jobZone: 'Job Zone Four: Considerable Preparation Needed',
    education: ZONE_4_EDU,
    note: 'O*NET lists primary and secondary teachers separately. This is the primary (elementary) profile; Secondary School Teachers is 25-2031.00.',
  },
  'data-analyst': {
    code: '15-2051.01',
    title: 'Business Intelligence Analysts',
    jobZone: 'Job Zone Four: Considerable Preparation Needed',
    education: ZONE_4_EDU,
    note: 'O*NET has no separate Data Analyst profile. Business Intelligence Analysts is the closest classification for reporting and dashboard work.',
  },
  'project-manager': {
    code: '13-1082.00',
    title: 'Project Management Specialists',
    jobZone: 'Job Zone Four: Considerable Preparation Needed',
    education: ZONE_4_EDU,
    note: 'O*NET classifies project managers as Project Management Specialists; Implementation Project Manager is a reported job title.',
  },
  'marketing-manager': {
    code: '11-2021.00',
    title: 'Marketing Managers',
    jobZone: 'Job Zone Four: Considerable Preparation Needed',
    education: ZONE_4_EDU,
  },
  'sales-representative': {
    code: '41-4012.00',
    title: 'Sales Representatives, Wholesale and Manufacturing, Except Technical and Scientific Products',
    jobZone: 'Job Zone Four: Considerable Preparation Needed',
    education: ZONE_4_EDU,
    note: 'O*NET splits sales representatives by industry. This is the general wholesale and manufacturing profile.',
  },
  'yoga-instructor': {
    code: '39-9031.00',
    title: 'Exercise Trainers and Group Fitness Instructors',
    jobZone: 'Job Zone Three: Medium Preparation Needed',
    education: ZONE_3_EDU,
    note: 'Yoga Instructor is one of the reported job titles in this profile.',
  },
  'it-professional': {
    code: '15-1232.00',
    title: 'Computer User Support Specialists',
    jobZone: 'Job Zone Three: Medium Preparation Needed',
    education: ZONE_3_EDU,
    note: 'IT covers several O*NET profiles. This is the IT support profile; IT Support Specialist is a reported job title.',
  },
  'retail-manager': {
    code: '41-1011.00',
    title: 'First-Line Supervisors of Retail Sales Workers',
    jobZone: 'Job Zone 1-2: Very Little to Some Preparation Needed',
    education: ZONE_12_EDU,
    note: 'Store Manager is one of the reported job titles in this profile.',
  },
  'accounts-receivable': {
    code: '43-3031.00',
    title: 'Bookkeeping, Accounting, and Auditing Clerks',
    jobZone: 'Job Zone Three: Medium Preparation Needed',
    education: ZONE_3_EDU,
    note: 'Accounts Receivable Clerk is one of the reported job titles in this profile.',
  },
  'interior-architect': {
    code: '27-1025.00',
    title: 'Interior Designers',
    jobZone: 'Job Zone Four: Considerable Preparation Needed',
    education: ZONE_4_EDU,
    note: 'O*NET has no separate interior architect title. Interior Designers is the closest profile.',
  },
  'executive-assistant': {
    code: '43-6011.00',
    title: 'Executive Secretaries and Executive Administrative Assistants',
    jobZone: 'Job Zone Three: Medium Preparation Needed',
    education: ZONE_3_EDU,
    note: 'Executive Assistant is one of the reported job titles in this profile.',
  },
};

export function getRoleOnetReference(slug: string | undefined): RoleOnetReference | null {
  if (!slug) return null;
  return ROLE_ONET_REFERENCES[slug] ?? null;
}

export function getOnetSummaryUrl(code: string): string {
  return `https://www.onetonline.org/link/summary/${code}`;
}
