# Owner Actions Required for GlobeCareer Intelligence Platform

All commands run from `GlobeCareer-Website/intelligence/` with Node 24.
Do not paste secrets, tokens or credentials into chat, reports, commits or logs.

Current code status: remediation code, tests and documentation are complete on branch
`fix/intelligence-production-remediation`. No Worker, remote D1, secret or OAuth change has been made.
Production remains **NOT PRODUCTION READY — BLOCKED** until the steps below are completed.

## 1. Google Cloud setup (owner)

1. Resolve Google Cloud access for the Globe Career account: enable 2-step verification and accept
   the Google Cloud terms screen. Console access is currently blocked by the 2SV/MFA gate.
2. Open https://console.cloud.google.com and create a project named "GlobeCareer Intelligence".
3. Enable these APIs:
   - Search Console API
   - Google Analytics Admin API
   - Google Analytics Data API
   - PageSpeed Insights API
   - Chrome UX Report API
4. Create OAuth 2.0 credentials of type "Web application".
   - Authorized redirect URI: `https://<your-worker-host>/oauth/callback` (exact Worker host used in step 6).
5. Note the Client ID and Client Secret. Store them only as Worker secrets in step 3.

## 2. Create the D1 database and run both migrations (owner approval required)

```bash
wrangler d1 create globecareer-intelligence
```

Copy the returned `database_id` into `wrangler.toml` (`REPLACE_WITH_ACTUAL_D1_ID`).

Apply both migrations. They are required and safe to re-apply (`CREATE TABLE/INDEX IF NOT EXISTS`).
Migration 0002 adds `oauth_states`, `dashboard_sessions` and `dashboard_login_attempts`.

```bash
wrangler d1 execute globecareer-intelligence --remote --file=migrations/0001_initial.sql
wrangler d1 execute globecareer-intelligence --remote --file=migrations/0002_remediation.sql
```

Equivalent npm script: `npm run db:migrate`.

For local development only:

```bash
npm run db:migrate:local
```

## 3. Store Worker secrets (owner approval required)

```bash
wrangler secret put GOOGLE_CLIENT_ID
wrangler secret put GOOGLE_CLIENT_SECRET
wrangler secret put GOOGLE_API_KEY        # PageSpeed Insights and CrUX
wrangler secret put BING_API_KEY
wrangler secret put DASHBOARD_PASSWORD
wrangler secret put ADMIN_TOKEN
wrangler secret put GOOGLE_REFRESH_TOKEN  # after the OAuth flow in step 4
```

`GA4_PROPERTY_ID` is optional. Leave it unset if the owner chooses not to use GA4. If GA4 is in
scope, set it with `wrangler secret put GA4_PROPERTY_ID` or as a plain variable in `wrangler.toml`
(not a credential). A missing `GA4_PROPERTY_ID` now records the GA4 step as `blocked`, not success.

`SITE_URL` and `GSC_PROPERTY` are plain variables in `wrangler.toml`. `SITE_URL` is used by URL
inventory and Bing (with a trailing slash).

Do not create a committed `.env` file. `.dev.vars` is local-only and ignored.

## 4. Complete the OAuth flow (owner)

1. Deploy the Worker first (step 6, explicit approval required).
2. Open `https://<your-worker-host>/oauth/start` in a browser and authorize the Google account that has Search Console and GA4 access.
3. The callback stores the access and refresh tokens in D1. **The callback does not display the refresh token.**
4. Retrieve the refresh token from D1 in your own terminal:

   ```bash
   wrangler d1 execute globecareer-intelligence --remote --command "SELECT refresh_token FROM oauth_tokens WHERE provider='google'"
   ```

5. Store it as a secret:

   ```bash
   wrangler secret put GOOGLE_REFRESH_TOKEN
   ```

6. Clear the terminal scrollback and shell history if your terminal records commands. Never put the token in a file, chat, report or commit.

The Worker uses the refresh token and cached access token to call Google APIs.

## 5. Bing Webmaster setup (owner)

1. Open https://www.bing.com/webmasters and verify the `globecareer.online` property.
2. Create or copy the Bing Webmaster API key from settings.
3. Store it with `wrangler secret put BING_API_KEY` (step 3).
4. After deployment, confirm the real API request accepts the site URL with a trailing slash
   (`https://globecareer.online/`), as sent by `src/jobs/bing.ts`.

## 6. Deploy (requires explicit owner approval per AGENTS.md §10)

```bash
npm test
npx tsc --noEmit
npx wrangler deploy --dry-run
wrangler deploy
```

Do not deploy without the owner's explicit authorisation.

## 7. Verify after deployment

- `GET /health` returns `{ "status": "ok" }` when D1 responds, and HTTP 503 `{ "status": "unavailable" }` when D1 fails.
- Log in at `/dashboard` with `DASHBOARD_PASSWORD`. Confirm the session cookie is HttpOnly/Secure/SameSite=Strict and that Logout revokes the session.
- Confirm `execution_log` has one row per run with one of `success`, `partial`, `blocked` or `failed`.
  Missing credentials must show `blocked`; a failed provider section must show `partial` or `failed`.
- Trigger a job from the dashboard (same-origin session) or with an admin Bearer token; check the result in `execution_log` and `alerts`.
- Confirm OAuth refresh works when the access token expires.
- Confirm one real request per provider succeeds: GSC search analytics, GSC URL Inspection, Bing Webmaster API, PSI, CrUX (or a valid 404 no-data result), and GA4 only if in scope.
- Confirm URL inventory has `in_sitemap=1` for sitemap URLs and clears removed URLs.
- Confirm opportunities recompute daily and have no duplicate rows across repeated runs.
- Confirm the system keeps running with the local computer off.

## Approval required for

- Creating the D1 database (Cloudflare resource).
- Deploying the Worker (production deployment).
- Setting or changing Worker secrets.
- Cron trigger or plan changes.
- Any GA4 property or stream change.
- Public dashboard exposure.
- Any production data change.
