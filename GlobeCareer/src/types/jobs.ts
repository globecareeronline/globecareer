export type JobCountry = 'us' | 'uk' | 'ca' | 'au' | 'de' | 'fr' | 'nl' | 'sg' | 'global';

export interface VerificationEvidence {
  domainChecked: boolean;
  domainName: string;
  httpsConfirmed: boolean;
  feeFreeConfirmed: boolean;
  employerVerified: boolean;
  officialSourceAttribution: string;
  lastCheckedAt: string;
  notes?: string;
}

export interface VerifiedJob {
  id: string;
  title: string;
  company: string;
  country: JobCountry;
  location: string;
  city?: string;
  workArrangement: 'remote' | 'hybrid' | 'onsite';
  employmentType: 'full-time' | 'part-time' | 'internship' | 'contract';
  experienceLevel: 'entry-level' | 'mid-level' | 'senior' | 'lead';
  visaSponsorship: 'yes' | 'no' | 'unspecified';
  salary?: string;
  source: 'direct_ats' | 'usajobs' | 'adzuna' | 'dwp' | 'official_careers';
  canonicalUrl: string; // Source listing URL
  applicationUrl: string; // Direct application URL (revealed to Pro)
  employerContactEmail?: string; // Revealed only when legitimately published by employer
  contactEmailNotes?: string;
  /**
   * Outcome of the last check against the employer's own vacancy page.
   *  - verified:   the advertised role was open on that employer page, on verifiedAt
   *  - unverified: could not be checked (host unreachable, bot wall, no dated check)
   *  - broken:     the published URL 404s, errors, or no longer shows that role
   *  - expired:    the employer's published closing date has passed
   *  - removed:    withdrawn from publication after a failed re-check
   * Only `verified` may be paired with status 'active'.
   */
  verificationStatus: 'verified' | 'unverified' | 'broken' | 'expired' | 'removed' | 'partner' | 'review';
  /** Lifecycle state. 'active' is reserved for currently verified, open roles. */
  status: 'active' | 'expired' | 'closed' | 'withdrawn';
  deadline?: string; // If published by employer (e.g. "2026-11-30") or undefined for "No closing date published"
  postedAt: string;
  verifiedAt: string;
  description: string;
  responsibilities?: string[];
  requirements: string[];
  skills?: string[];
  applicationInstructions?: string;
  verificationEvidence: VerificationEvidence;
}

export interface JobFilter {
  country: 'all' | JobCountry;
  workArrangement: 'all' | 'remote' | 'hybrid' | 'onsite';
  employmentType: 'all' | 'full-time' | 'part-time' | 'internship' | 'contract';
  experienceLevel: 'all' | 'entry-level' | 'mid-level' | 'senior' | 'lead';
  visaOnly: boolean;
  keyword: string;
  status: 'active' | 'all' | 'expired';
  sortBy: 'newest' | 'deadline' | 'company';
}

export interface JobReport {
  id: string;
  jobId: string;
  jobTitle: string;
  company?: string;
  reportedBy?: string;
  reason: 'scam_money' | 'broken_link' | 'expired' | 'misleading' | 'other';
  details: string;
  status: 'pending' | 'investigating' | 'resolved' | 'dismissed';
  createdAt: string;
}

