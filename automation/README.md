# ToolsFlash SEO + GEO + AdSense-Safe Blog Automation

Lightweight automated editorial pipeline for **ToolsFlash (`https://toolsflash.org`)** designed to follow **Google Search Essentials**, **Semrush on-page standards**, **Google AdSense approval guidelines**, and **ToolsFlash's 95+ GEO/AEO rubric**.

## Safety & Policy Architecture (Zero Dangerous Practices)

1. **No Scaled-Content Abuse / No Burst Publishing:**
   - Alternate-day schedule (**1-day gap** between every post, 6:30 PM PKT / 1:30 PM UTC).
   - Hard cadence guard (`AUTOMATION_MIN_GAP_HOURS=40`) and max 1 due event per scheduler cycle.
   - Automatic campaign end date (`AUTOMATION_END_DATE=2027-01-04`): stops cleanly after January 4, 2027.
2. **AdSense Approval & E-E-A-T Quality Gate (`automation/policyGuard.ts`):**
   - Scores every generated draft against ToolsFlash's real-time SEO analyzer (`src/lib/seo-analyzer.ts`) and requires `>= 85/100` plus `>= 850` words, comparison `<table>`, numbered `<ol>` HowTo steps, `4+` FAQs, and `2+` verified canonical tool links.
   - Blocks misleading financial claims, invalid-traffic phrasing, software piracy keywords, keyword stuffing (`> 2.6%`), and placeholder text.
   - Automatically appends a clear informational disclaimer on finance/loan topics (YMYL E-E-A-T best practice).
   - Defaults to `AUTOMATION_POST_STATUS=draft` so you can review articles in the CMS before clicking Publish during AdSense review. Set `AUTOMATION_POST_STATUS=published` only when you want passing articles (`>= 85` score) to go live automatically.
3. **Zero Unverified Links or Cannibalization:**
   - Queries **Google Search Console** (`searchanalytics.query`) + **Semrush API** (or polite Google Autocomplete fallback) + existing **Directus / PostgreSQL** posts before writing.
   - Never pins draft or unverified URLs to Pinterest.

## Quick Setup

1. Copy `.env.example` to `.env` and fill in:
   - `GOOGLE_CALENDAR_ID`, `GOOGLE_SERVICE_ACCOUNT_PATH` (`./google-service-account.json`, gitignored)
   - `GSC_SITE_URL=sc-domain:toolsflash.org`
   - `GEMINI_API_KEY`
   - CMS credentials: either `DIRECTUS_URL` + `DIRECTUS_TOKEN`, or `DATABASE_URL` (ToolsFlash PostgreSQL CMS)
   - Optional: `SEMRUSH_API_KEY`, `ASTRO_DEPLOY_WEBHOOK_URL`, `ZAPIER_PINTEREST_WEBHOOK_URL`
2. Preview the 1-day-gap schedule (no API calls):
   ```bash
   npm run auto:seed-calendar -- --dry-run
   ```
3. Seed Google Calendar through Jan 4, 2027:
   ```bash
   npm run auto:seed-calendar
   ```
4. Run a single scheduler check manually:
   ```bash
   npm run auto:run-now
   ```
5. Or keep the local 10-minute watcher running:
   ```bash
   npm run auto:watch
   ```

## GitHub Actions (24/7 Cloud Watcher)

`.github/workflows/auto-blog.yml` runs every 30 minutes and automatically skips after `2027-01-04`.
Add these repository **Secrets** in GitHub Settings → Secrets and variables → Actions:
- `GOOGLE_SERVICE_ACCOUNT_JSON` (full JSON content of your service account key)
- `GOOGLE_CALENDAR_ID`
- `GEMINI_API_KEY`
- `DIRECTUS_URL` and `DIRECTUS_TOKEN` (or `DATABASE_URL`)
- Optional: `SEMRUSH_API_KEY`, `ASTRO_DEPLOY_WEBHOOK_URL`, `ZAPIER_PINTEREST_WEBHOOK_URL`
