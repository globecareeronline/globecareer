import { VerifiedJob } from '../types/jobs';

/**
 * GlobeCareer international job listings.
 *
 * POLICY (why this array is currently empty)
 * ------------------------------------------
 * A listing is published only when a person has opened the employer's own
 * vacancy page for that exact role on the stated date and seen the role
 * advertised there. A generic careers homepage, a search page, a bot wall, a
 * redirect to a different vacancy, or an error page is not evidence that the
 * advertised job exists, so none of those may be shown as an active opening.
 *
 * On 2026-11-29 all sixteen listings that had been published here were
 * re-probed one by one. None met that bar: five were hard 404s, one resolved to
 * an error page, five no longer resolved to the advertised role (two of them
 * answered with the ATS "job not found" redirect, one redirected to a different
 * vacancy), one landed on a generic careers search, two hosts were unreachable,
 * and two returned a bot wall that cannot be verified from outside. They were
 * withdrawn rather than replaced: no vacancy, employer or salary was invented
 * to fill the gap.
 *
 * The per-URL evidence is kept outside the bundle:
 *   _audit_screens/jobs-reverify-2026-11-29.json
 *   documentation/ADSENSE-QUALITY-REMEDIATION-REPORT.md  (section C)
 *
 * Re-publishing requires real, dated verification of the employer's own page.
 * Add the record here only with:
 *   verificationStatus: 'verified'
 *   status: 'active'
 *   verifiedAt: the date the employer's page was actually opened
 *   verificationEvidence.lastCheckedAt: the same check, as a timestamp
 * Anything else belongs in the withdrawn state, not in this array.
 */
export const VERIFIED_JOBS: VerifiedJob[] = [];

/** The date the last full re-verification pass was completed. */
export const LAST_FULL_VERIFICATION_DATE = '2026-11-29';

/** Count of listings examined in that pass, and how many survived it. */
export const LAST_VERIFICATION_PASS = {
  examined: 16,
  published: 0,
} as const;
