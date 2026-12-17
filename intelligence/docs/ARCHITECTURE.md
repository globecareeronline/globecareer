# GlobeCareer Growth Intelligence Platform - Architecture

## Overview
Independent cloud platform for monitoring GlobeCareer.online search performance, analytics, performance, and growth opportunities. Runs entirely on Cloudflare (Workers + D1 + Cron). Operates with local computer OFF.

**Current delivery state:** code remediation is complete and tested locally on branch `fix/intelligence-production-remediation`; no Worker, remote D1, secrets or OAuth client exist yet. See `documentation/MASTER-RECOVERY-AND-READINESS-REPORT.md` §45 for the production-readiness verdict and external blockers.

## Components

### 1. Cloudflare Worker (src/)
- HTTP router: dashboard, API, OAuth flow, dependency-aware `/health`
- Cron handler: scheduled job orchestration with atomic per-job locking
- API clients: Google (GSC, GA4 Admin, GA4 Data, PSI, CrUX), Bing

### 2. D1 Database (migrations/)
- 17 tables: URLs, indexing, GSC daily/sitemaps, GA4 daily/landing pages, PSI, CrUX, Bing daily/sitemaps, execution log, alerts, opportunities, OAuth tokens, OAuth states, dashboard sessions, dashboard login attempts
- Migrations: `0001_initial.sql` (base schema) and `0002_remediation.sql` (`oauth_states`, `dashboard_sessions`, `dashboard_login_attempts`). Both use `IF NOT EXISTS` and are safe to re-apply. Both are required.
- `gsc_daily` stores one row per date/query/page/device/country with `UNIQUE` upsert.
- `ga4_landing_pages.avg_session_duration` stores GA4 `averageSessionDuration` in seconds.

### 3. Dashboard (src/dashboard.ts)
- Password-protected HTML dashboard with HttpOnly/Secure/SameSite=Strict session cookie
- Login rate limit: 5 failed attempts per IP in 15 minutes, then HTTP 429; successful login clears that IP's failures
- POST `/dashboard/logout` deletes the session and clears the cookie
- Overview, indexing, opportunities, alerts, executions, CSV export
- Trigger buttons use the dashboard session with a same-origin check on `/api/trigger`

### 4. Scheduled Jobs (src/scheduler.ts + src/jobs/)
- Daily (2 AM UTC): URL inventory, GSC, GA4, Bing, URL indexing checks, opportunities
- Weekly (Monday 4 AM UTC): daily steps + PSI + CrUX
- Monthly (1st 6 AM UTC): weekly steps + full cleanup
- Cleanup runs at the start of every job: stale `running` executions (ISO UTC cutoff, 10 minutes), expired sessions and expired OAuth states
- Per-job guard uses one atomic conditional insert so only one non-stale run per job can exist
- Each step returns `success`, `partial` or `blocked`; caught failures return `failed`. Job summary is `success`, `partial`, `blocked` or `failed`
- Missing required configuration throws `JobBlockedError` and records `blocked`, never false success
- Opportunities depend on successful GSC data (and PSI on non-daily runs). Opportunity rows are fully replaced on every run, so repeated runs are idempotent and old rows do not linger.

## Data Flow
1. Cron trigger fires -> scheduler.runJob()
2. Job calls Google/Bing APIs -> persists to D1 with sanitized error metadata
3. Dashboard reads from D1 via /api/* endpoints
4. Opportunities job computes growth insights from stored data

## Security
- OAuth refresh tokens stored in D1 (encrypted at rest by Cloudflare) and copied to a Worker secret
- Worker secrets for client ID/secret, API keys, dashboard password, admin token
- API requires admin Bearer token or a valid dashboard session cookie
- `/api/trigger` requires admin token from any client, or a dashboard session from the same origin (Origin or Referer must match the Worker origin)
- CORS allowlist: same Worker origin and `SITE_URL`; no wildcard
- API errors return generic messages; provider error bodies are not logged or returned. Exhausted retries return the final status (no token or provider body in logs)
- OAuth state is 64-hex random, expires in 10 minutes, and is consumed atomically
- Read-only Google scopes where possible
- No credentials in git

## Known hardening items not done
- Dashboard CSP still allows `'unsafe-inline'` for script/style; HTML escaping is the active XSS control.
- `/oauth/start` is public and creates a bounded state row; no rate limit on this route.
- No external alert delivery (email/Slack/webhook); alerts are stored in D1 only.
- No migration history/drift table; migrations are raw SQL files.
- Cloudflare Worker/D1 plan limits are not measured in production.

## Owner Actions Required (see OWNER-ACTIONS.md)
1. Resolve Google Cloud 2SV/MFA access and create Google Cloud project + OAuth 2.0 client
2. Create D1 database and run both migrations
3. Store Worker secrets
4. Complete OAuth consent flow (/oauth/start), retrieve refresh token from D1, store as secret
5. Create Bing Webmaster API key
6. Deploy Worker (requires approval)
7. Verify health, dashboard, jobs and alerts

## Cost Estimate
- Cloudflare Workers: Free tier (100k requests/day) - sufficient for this use (not load-tested)
- Cloudflare D1: Free tier (5M reads, 100k writes/day) - sufficient (not load-tested)
- Cron triggers: Free tier allows 5 triggers per account; 3 used here
- Google APIs: Free (within quotas)
- Bing API: Free
- Total estimated: $0-5/month

## Independence Verification Checklist
- [ ] Cloud scheduler triggers successfully
- [ ] GSC API retrieves data
- [ ] GA4 Admin API retrieves property info
- [ ] GA4 Data API retrieves analytics reports
- [ ] PSI API retrieves Lighthouse results
- [ ] CrUX retrieves field data (where available)
- [ ] Bing integration works
- [ ] Results persist in D1
- [ ] OAuth refresh works without interactive login
- [ ] Logs show successful scheduled execution
- [ ] Failure alerts work
- [ ] System operates with computer OFF
