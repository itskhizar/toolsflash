# ToolsFlash (`toolsflash.org`) — Master Implementation Memory & Changelog

> **Purpose:** Single source of truth for everything implemented, fixed, audited, and locked on `toolsflash.org`.
> **Rule for every future session:** Read this file BEFORE making any site, SEO, blog, UI/UX, or infra change. Do **not** revert, shuffle, or duplicate anything listed below. After shipping any new change, blog, tool, or skill, **append it** to the Changelog & Inventories below.

---

## 1. Platform & Deployment Architecture
- **Domain:** `https://toolsflash.org` (canonical HTTPS, non-www).
- **Stack:** Astro 7 (`@astrojs/node` SSR + prerendered static tool pages), React 19 interactive islands, Tailwind CSS v4, PostgreSQL Blog & RBAC CMS (`users`, `categories`, `authors`, `posts`, `contact_messages`, `redirects`), PM2 (`toolsflash-web` on `127.0.0.1:4321`).
- **Source vs. VPS:**
  - Source repo is on GitHub (`git@github.com:itskhizar/toolsflash.git`, `main` branch; CI builds and deploys to VPS `/var/www/toolsflash`).
  - As of Dec 26, 2026 (`d9b8243`), `/var/www/toolsflash` on `server1` is also connected directly to `origin/main` (`git@github.com:itskhizar/toolsflash.git`). Whenever making permanent code/template/config edits directly on `server1`, push them back to GitHub and restore `deploy:deploy` ownership:
    ```bash
    cd /var/www/toolsflash
    git status
    git add .
    git commit -m "Describe your update"
    git push
    chown -R deploy:deploy /var/www/toolsflash
    ```
  - Still **never treat VPS-only edits to `dist/` as permanent**, as `dist/` is gitignored and GitHub Actions deployments rebuild/overwrite `dist/`. Permanent code/template/script edits belong in tracked `src/`, `public/`, `scripts/`, etc.; blog posts persist in PostgreSQL + idempotent seeders (`scripts/blog-guides.mjs` / `scripts/init-postgres-blog.mjs`).
- **Core Product Promise (Non-Negotiable):**
  - 100% privacy-first browser-side processing (PDF.js, pdf-lib, FFmpeg WASM, Tesseract.js, browser-image-compression, etc.) — files never leave the user's device.
  - Zero signup, zero watermarks, zero artificial paywalls.
  - Always state honest browser limits (e.g., ~100 MB on mobile, scanned PDFs need OCR first).

---

## 2. Locked Technical SEO, Security, Accessibility & AdSense Guardrails (Verified through Commit `335090f`, Dec 24, 2026)

Do **not** break or undo any of the following verified implementations:

| Area | Status | Locked Implementation Details |
| :--- | :--- | :--- |
| **Robots & Crawl Hygiene** | Locked | `robots.txt` explicitly allows Search & AI crawlers (`GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-SearchBot`, `PerplexityBot`, `Google-Extended`). Disallows `/admin`, `/login`, `/publisher`, `/blog/preview/`, `/api/` (with `Allow: /api/media/`), and search/filter params (`?q=`, `?search=`, `?sort=`, `?filter=`, `?tag=`, `?order=`). **`/*?topic=` and `/*?ref=` MUST stay removed** from `robots.txt` (fixed 24 "Blocked by robots.txt" pages). |
| **Contact Links** | Locked | `/contact` declares canonical `https://toolsflash.org/contact`. `CommunityCta.astro` and `/contact` topic pills use clean hash anchors (`/contact#tool-request`, `/contact#bug-report`, `/contact#guest-post`) with **zero `rel="nofollow"` on internal links** and zero duplicate `?topic=` crawl URLs. |
| **Blog Tags & Noindex Hygiene** | Locked | `/blog/tag/*` pages are intentionally `noindex`. In `BlogLayout.astro`, tags are rendered as non-crawled `<span>` badges (fixed 20 "Excluded by 'noindex' tag" pages). Keep `/blog/category/*` links indexable. |
| **Topical Focus & Retired Content** | Locked | Every published guide must directly support a live ToolsFlash browser tool. Off-topic `/blog/pawl` is permanently retired: `410 Gone` in `middleware.ts`, excluded from `sitemap-blog.xml.ts` & `sitemap-images.xml.ts`, and archived (`status = 'archived', noindex = TRUE`) in `init-postgres-blog.mjs`. Never publish off-topic dictionary/filler posts. |
| **HTTPS & HSTS** | Locked | `middleware.ts` 301-redirects `www.` and plain `http://toolsflash.org` to `https://toolsflash.org` and sets `Strict-Transport-Security: max-age=31536000; includeSubDomains`. |
| **WCAG AA Color Contrast** | Locked | Dark-mode `--color-primary` in `global.css` is `#e11d48` (4.71:1 WCAG AA pass with white button text; do NOT revert to `#f43f5e`). |
| **Frontend Secret Hygiene** | Locked | Zero secrets/credentials in `src/components`, `src/tools`, `src/layouts`. Keep all keys server-side in `.env`. |
| **Legal & Consent (AdSense)** | Locked | `/terms`, `/privacy-policy` (AdSense + GDPR/CCPA), `/cookie-policy`, `/disclaimer`, `/about`, `/contact`, plus `CookieBanner.astro` with Google Consent Mode v2. |
| **Social / Meta / Favicons / 404** | Locked | `Seo.astro` emits `1200×630` PNG OG image (`toolsflash-og.png`), `og:image:secure_url`, `og:image:type`, `twitter:card="summary_large_image"`, and unique 50–60 char titles & meta descriptions. Custom `404.astro` (`NotFoundPage.astro`) and full favicon set (`favicon.svg`, 48/96/192 PNG, `apple-touch-icon.png`, `site.webmanifest`). |
| **Images & Speed** | Locked | Every `<img>` requires descriptive `alt` text. **ALL blog cover images MUST follow the locked "Obsidian Crimson Studio" color-grading standard (Section 2.1 below)** and ship as compressed multi-ratio WebP sets in `/images/blog/`: `<slug>.webp` (1200×675), `<slug>-800w.webp` (800×450), `<slug>-480w.webp` (480×270), `<slug>-4x3.webp` (1200×900), `<slug>-1x1.webp` (1200×1200). Tool pages prerender zero-JS static HTML with isolated React islands. |
| **Contact Form Security** | Locked | `api/contact.ts` enforces IP rate limit (5 req / 15 min), honeypot (`website`), timing check, optional Cloudflare Turnstile, and strict validation. |
| **Analytics Hooks** | Locked | Google Tag Manager **`GTM-PLQ96VX8`** (`gtm.js` + `gtag` + Consent Mode v2 + `<noscript>` fallback) installed globally across all pages via `Seo.astro` & `BaseLayout.astro`. Consent-gated `PUBLIC_GA_ID`, `PUBLIC_CF_ANALYTICS_TOKEN`, and `PUBLIC_PLAUSIBLE_DOMAIN` also wired. |

### 2.1 Locked Blog Cover Visual & Color-Grading Standard ("Obsidian Crimson Studio") — Approved Dec 26, 2026
**MANDATORY FOR EVERY EXISTING AND FUTURE BLOG POST:** Every blog cover image on `toolsflash.org` MUST use the exact same unified color grading and editorial layout while customizing only the topic-specific 3D visual, category pill, and short headline:
- **Canvas & Color Grading (Locked — Never Change Palette Per Post):**
  - Background: Smooth deep obsidian charcoal studio gradient (`#0f0f12` → `#18141c`) with a soft ambient ToolsFlash Crimson studio rim glow (`#be123c` / `#e11d48`) behind the right-side hero visual and faint minimal dark geometric grid lines.
  - Primary Accent: Rich ToolsFlash Crimson (`#be123c` / `#e11d48`) for the category pill, visual highlights, and brand lightning mark.
  - Secondary Micro-Accent: Subtle Emerald Teal (`#14b8a6`) reserved strictly for a small privacy/verified shield checkmark or status dot.
  - Typography Color: Crisp pure white (`#ffffff`) for the bold headline and soft cool silver (`#a1a1aa`) for the 1-line subtitle.
- **Composition (Clean Asymmetric 16:9 Split — Zero Clutter):**
  - **Left 45% (Editorial Text):** Small crimson pill badge (2-word category label, e.g. `PDF GUIDE`, `IMAGE GUIDE`, `VIDEO GUIDE`, `DATA GUIDE`, `PRIVACY GUIDE`, `CALCULATOR GUIDE`), large bold modern geometric sans-serif headline (2–3 short lines, 3–6 words max, high legibility on mobile thumbnails), 1 short privacy/value subline (e.g. `100% Local Browser Processing` or `Zero Uploads · 100% Private`), and bottom-left ToolsFlash crimson lightning square icon + crisp white `ToolsFlash` wordmark.
  - **Right 55% (Blog-Specific Hero Visual):** Sleek, studio-lit, minimalist 3D frosted-glass and matte-obsidian editorial illustration directly depicting that blog's workflow (e.g., before→after file cards, waveform extraction, crop frame, OCR scan beam, world clock dial, spreadsheet-to-CSV flow) with at most 1 compact floating metric/result pill (e.g. `18 MB → 1.6 MB`, `2.4 MB → 50 KB`, `192 kbps MP3`) and a subtle teal privacy shield checkmark.
  - **Strictly Forbidden:** Dense multi-box UI tables, walls of small text, random mismatched stock photos, bright/off-brand color schemes (no orange/blue/green theme overrides per post), or watermarks.
- **Required Multi-Ratio WebP Export Set (in `public/images/blog/`):**
  - `<slug>.webp` (`1200×675`, 16:9 hero & OG/Twitter image)
  - `<slug>-800w.webp` (`800×450`, tablet/desktop `srcset`)
  - `<slug>-480w.webp` (`480×270`, mobile `srcset`)
  - `<slug>-4x3.webp` (`1200×900`, Google Images 4:3)
  - `<slug>-1x1.webp` (`1200×1200`, Google Discover / Rich Results 1:1)

---

## 3. Baseline Performance Snapshot (Dec 24, 2026 — Commit `335090f`)
- **GSC Indexing:** 129 indexed pages; `Discovered - currently not indexed` dropped 50 → 25; `Duplicate without user-selected canonical` dropped to 1.
- **GSC Pending Validation:** Click **Start New Validation** in GSC → Indexing → Pages for `Blocked by robots.txt` (24) and `Excluded by 'noindex' tag` (20).
- **Semrush (US):** 225 keywords (+118%), 46 monthly organic traffic (+77%), 303 referring domains, 1.1K backlinks.
- **Live GSC Dec 17–23 Winners (93 ranking pages, 419 queries):**
  - `/image-tools/crop-image` (pos 2.3)
  - `/pdf-tools` (pos 4.4, 12.5% CTR)
  - `/blog/are-free-online-pdf-tools-safe-browser-vs-cloud` (pos 5.0)
  - `/calculators/currency-converter` (pos 5.5)
  - `/blog/how-to-create-a-free-cv-online-with-photo` (pos 6.6)
  - `/developer-tools/email-alias-generator` (pos 6.9, 75 imp)
  - `/blog/how-to-compress-image-to-50kb-100kb-200kb-online-free` (pos 8.3)
  - `/file-tools/excel-to-csv` (pos 8.5)
  - `/calculators/weather-forecast` (pos 8.6)
  - `/calculators/world-clock-timezone-converter` (92 imp, 1 click — updated `config.ts` with `world clock converter`, `world time converter`, `world clock time converter`).

---

## 4. Live Tools Inventory (66 Tools Across 7 Categories)
- **PDF (`/pdf-tools/`):** `merge-pdf`, `split-pdf`, `compress-pdf`, `rotate-pdf`, `delete-pdf-pages`, `sign-pdf`, `jpg-to-pdf`, `pdf-to-jpg`, `pdf-to-word`, `word-to-pdf`, `invoice-generator`, `resume-builder`, `cv-builder`
- **Image (`/image-tools/`):** `compress-image`, `resize-image`, `crop-image`, `image-converter`, `heic-to-jpg`, `svg-to-png`, `image-metadata-viewer`, `background-remover`, `gif-maker`
- **Video & Audio (`/video-tools/`):** `video-converter`, `mp4-to-mp3`, `compress-video`, `video-to-gif`
- **Text (`/text-tools/`):** `word-counter`, `text-case-converter`, `text-diff`, `remove-duplicate-lines`, `text-to-pdf`, `ocr-image-to-text`, `privacy-policy-nda-generator`
- **Calculators (`/calculators/`):** `loan-emi-calculator`, `percentage-calculator`, `gpa-calculator`, `date-difference-calculator`, `salary-to-hourly-calculator`, `time-to-days-converter`, `weather-forecast`, `world-clock-timezone-converter`, `poshan-calculator`, `chinese-gender-predictor`, `sun-moon-rising-calculator`, `legal-cost-calculator`, `child-support-estimator`, `freelance-tax-calculator`, `solar-savings-calculator`, `bmi-calculator`, `age-calculator`, `currency-converter`, `unit-converter`
- **Developer (`/developer-tools/`):** `json-formatter`, `ai-token-cost-calculator`, `ai-prompt-builder`, `code-playground`, `utm-roas-calculator`, `csv-to-json`, `regex-tester`, `base64-encoder-decoder`, `password-generator`, `qr-code-generator`, `email-alias-generator`
- **Data / File (`/file-tools/`):** `csv-to-excel`, `excel-to-csv`, `split-csv`

---

## 5. Live Blog Guides Inventory (23 Active Guides + 1 Retired)
1. `are-free-online-pdf-tools-safe-browser-vs-cloud`
2. `best-image-cropper-tool-for-perfect-photo-editing`
3. `compress-images-for-email-and-web-webp`
4. `create-static-qr-codes-wifi-and-links`
5. `cu-in-to-cu-ft`
6. `gmail-alias-generator-guide-plus-and-dot-trick-privacy`
7. `how-to-compress-image-to-50kb-100kb-200kb-online-free`
8. `how-to-compress-pdf-without-losing-quality`
9. `how-to-convert-excel-to-csv-utf8-without-losing-data` *(File & Spreadsheet Guides, linked to `/file-tools/excel-to-csv`, 1,436 words, 0 linter FAILs/WARNs)*
10. `how-to-convert-iphone-heic-to-jpg-free-on-windows-and-mac`
11. `how-to-convert-jpg-to-pdf-free-without-uploading`
12. `how-to-convert-pdf-to-jpg-high-resolution-free`
13. `how-to-convert-pdf-to-word-free-without-losing-formatting`
14. `how-to-create-a-free-cv-online-with-photo`
15. `how-to-extract-text-from-image-free-online-ocr`
16. `how-to-sign-a-pdf-online-free-without-printing`
17. `how-to-split-pdf-and-extract-pages-free-online`
18. `merge-pdf-files-privately-in-browser` *(live slug `how-to-merge-pdf-files-privately`)*
19. `meters-to-feet`
20. `percentage-calculator-guide-formulas-increase-decrease-discounts`
21. `world-clock-time-zone-converter-guide-dst-meetings` *(Everyday Productivity, linked to `/calculators/world-clock-timezone-converter`, id `197`, 0 linter FAILs/WARNs)*
22. `how-to-convert-mp4-to-mp3-locally-in-browser` *(NEW — Video & Audio Guides, linked to `/video-tools/mp4-to-mp3`, id `198`, 1,464 words, 0 linter FAILs/WARNs)*
- **Retired (410 Gone / Archived):** `pawl` (410 Gone), `salary-to-hourly-calculator` (archived in DB; 301-redirects to `/calculators/salary-to-hourly-calculator`)

---

## 6. Installed Custom Skills & Pending Integrations
- **Installed Human SEO Blog Skill (from Google Drive `human-article-writer` + ToolsFlash guardrails):**
  - Global Antigravity discovery path: `/root/.gemini/config/skills/human-seo-blog/SKILL.md` (with `references/ai-tells.md`, `references/human-craft.md`, `references/structure.md`, and `scripts/lint_article.py`)
  - Repo-ready mirror: `/root/.gemini/antigravity-cli/scratch/toolsflash/.agents/skills/human-seo-blog/SKILL.md`
- **Blog Prompt Template (v2):** `/root/.gemini/antigravity-cli/scratch/toolsflash/HUMAN_SEO_BLOG_PROMPT_TEMPLATE.md`
- **Authenticated MCP Servers (Verified Live in Remote Control & Fresh Chats — Zero Sign-In Prompts):**
  - `zapier` (`https://mcp.zapier.com/api/v1/connect`, 42 tools): Active with 4 enabled apps / 64 actions (**Google Drive** 22, **Google Calendar** 22, **YouTube** 13, **Pinterest** 7; `0` workflows). Note: Zapier has no Google Search Console app in its catalog.
  - `semrush` (`https://mcp.semrush.com/v2/mcp`, 19 tools): Authenticated to account `owner_id: 30778685` (`breezekings.com` project only; no `toolsflash.org` project yet). Currently `api_units_left: 0` — top up/enable MCP API units at `https://www.semrush.com/mcp-access` to unlock live `domain_rank`, `resource_organic`, `keyword_research`, and `site_audit` calls.
- **Remaining Next-Session Items:**
  1. Fill in GitHub Repo **About** (`Description`, `Website: https://toolsflash.org`, and `Topics`) so Google indexes `github.com/itskhizar/toolsflash`. *(Commits `9a56a00` / `d9b8243` / `67a7163` are pushed to `origin/main`.)*
  2. Enable Semrush MCP API units (`https://www.semrush.com/mcp-access`) and add a `toolsflash.org` Semrush project; in GSC UI click **Start New Validation** for `Blocked by robots.txt` and `Excluded by 'noindex' tag`.
  3. Next top blog candidates: `/calculators/currency-converter` (GSC pos 5.5) or `/developer-tools/json-formatter` (first guide in `developer-tools` category, currently 0 posts).

---

## 7. Changelog
- **2026-12-24 (`335090f`):** Fixed robots.txt query blocks (24 pages), converted blog tags to `<span>` (20 noindex pages), retired `/blog/pawl` (410 Gone), forced HTTPS + 1-year HSTS, upgraded dark-mode `--color-primary` to `#e11d48` (WCAG AA), added GSC queries to `world-clock-timezone-converter/config.ts`, verified 49/49 tests, submitted to GSC & IndexNow.
- **2026-12-24 (Memory Init):** Created `TOOLSFLASH_MEMORY.md`, auto-loaded global `GEMINI.md`, and `HUMAN_SEO_BLOG_PROMPT_TEMPLATE.md`.
- **2026-12-24 (Handoff Execution — Skill v2 + Excel-to-CSV Flagship Guide + PM2 Audit):**
  - Audited PM2 `EADDRINUSE 127.0.0.1:4321`: confirmed `/root/.pm2/logs/toolsflash-web-error-0.log` was a stale Dec 9 conflict; production `toolsflash-web` runs cleanly under `deploy` user PM2 (`online`, 114 MB RAM, zero errors since Dec 20) with no `pm2-root` systemd conflict.
  - Downloaded & extracted Google Drive `human-article-writer` package (`1iMiGuXojDzj3vUEoNxJHSrm4HDsyoeQZ`), installed it globally as `/root/.gemini/config/skills/human-seo-blog/` (+ repo mirror `.agents/skills/human-seo-blog/`), and upgraded `HUMAN_SEO_BLOG_PROMPT_TEMPLATE.md` to v2 with `lint_article.py` rules.
  - Published flagship human-written guide `/blog/how-to-convert-excel-to-csv-utf8-without-losing-data` (id `196`, first guide in `file-tools` category, supporting GSC pos 8.5 tool `/file-tools/excel-to-csv`, 1,436 words, 5 primary sources, `0 FAIL(s)` / `0 WARN(s)` on `lint_article.py`), with compressed WebP cover (43.8 KB) + 2 inline visual diagrams (44.5 KB, 32.5 KB) stored persistently in `/var/www/toolsflash/uploads/` (`/api/media/...`) and multi-ratio WebP set saved in scratch assets.
  - Fixed empty `related_tool` on live post `salary-to-hourly-calculator` (`id=4` -> `salary-to-hourly-calculator`). Verified HTTP 200 on live post, category, media, `/sitemap-blog.xml`, and `BlogPosting` + `FAQPage` JSON-LD.
- **2026-12-24 (MCP Live Verification — Zapier & Semrush):**
  - Verified both `zapier` (42 tools) and `semrush` (19 tools) execute live in fresh Remote Control chats without sign-in prompts.
  - Confirmed Zapier has Google Drive (22), Google Calendar (22), YouTube (13), and Pinterest (7) enabled, and does not offer a Google Search Console app.
  - Confirmed Semrush authenticates to `owner_id: 30778685` (`breezekings.com` only, no `toolsflash.org` project yet) with `api_units_left: 0` (needs MCP API units at `https://www.semrush.com/mcp-access`).
- **2026-12-24 (Published Flagship Guide — World Clock & Time Zone Converter):**
  - Published `/blog/world-clock-time-zone-converter-guide-dst-meetings` (id `197`, `Everyday Productivity` category, supporting top GSC CTR opportunity `/calculators/world-clock-timezone-converter`, primary keyword `world clock converter`, secondary keywords `world time converter`, `world clock time converter`, `time zone converter`, `IANA time zone`, `daylight saving time mismatch`).
  - Backed by 6 verified HTTP 200 primary sources (NIST DST rules, GOV.UK clock changes, IANA Time Zone Database, IETF RFC 3339, IETF RFC 9557, MDN `Intl.DateTimeFormat`) plus Python-verified 2027 IANA offsets (NY-London 4h spring/autumn gaps, NY-New Delhi 9.5h/10.5h, NY-Sydney 14h/15h/16h).
  - Passed `lint_article.py` with `0 FAIL(s)` / `0 WARN(s)` (stdev 9.8, passive 1%, section CV 0.86, zero dashes, zero banned AI vocabulary).
  - Generated & visually verified compressed WebP cover (44.5 KB + multi-ratio `-800w`, `-480w`, `-4x3`, `-1x1` variants in scratch assets) plus 2 inline diagrams (`dst-mismatch-timeline-2027.webp` 47.6 KB, `iana-vs-abbreviations-map.webp` 33.3 KB) stored persistently in `/var/www/toolsflash/uploads/` (`/api/media/...`).
  - Verified live HTTP 200, `/sitemap-blog.xml` inclusion with `<image:image>`, `BlogPosting` + `FAQPage` JSON-LD, zero `/blog/tag/*` links, and submitted to IndexNow.
- **2026-12-26 (DA Drop Root-Cause Audit & Technical SEO / Link Equity Recovery):**
  - Diagnosed DA/AS drop (11 → 8) via full live site crawl (97 sitemap URLs), 11 days of nginx access/error logs, PostgreSQL CMS audit, and Semrush MCP status check (`api_units_left: 0`, `breezekings.com` only; no GSC connector installed yet).
  - **Root causes identified:** (1) 263 legacy `/blog/*` URLs returning 404 with `0` rows in PostgreSQL `redirects` table — including active external backlinks (`breezekings.com` → `/blog/image-converter-online-...`, `iconhot.com` → `/blog/how-to-save-a-word-doc-as-pdf-...`) and Googlebot/Bingbot/SemrushBot/AhrefsBot/PerplexityBot hits; (2) 4 broken internal 404 links (`/pdf-tools/protect-pdf`, `unlock-pdf`, `rearrange-pdf`, `watermark-pdf`) and 1 internal redirect inside 5 live blog posts; (3) `/favicon.ico` returning 404 (74 hits including 6 Googlebot hits); (4) 2-hop redirect chain on `http://www.toolsflash.org/`; (5) competing/duplicate `toolsflash.com` live on Netlify splitting brand search/mentions; (6) stale `myapp.conf` (`videovoiceconverter.toolsflash.org`) serving 502 Bad Gateway as default HTTPS vhost for IP/unmatched hosts; (7) 8 thin blog posts (261–399 words).
  - **Implemented & Verified Live:**
    - Populated PostgreSQL `redirects` table with **102 topically exact 301 redirects** from legacy `/blog/*` & `/tools/*` URLs to matching live ToolsFlash tools/guides (zero off-topic/spam redirects; all 102 verified 1-hop `301` → `200 OK`).
    - Fixed all 4 broken internal 404 links & 1 internal redirect across live PostgreSQL posts `#15`, `#47`, `#56`, `#58`, `#144`, and archived unreachable redirected post `#4` (`salary-to-hourly-calculator`) so `/blog/page/3` stops linking to a 301 redirect. Re-crawl confirmed **0 broken internal 404 links** across all 97 sitemap pages.
    - Generated multi-size `favicon.ico` (16/32/48 px, 6,619 B) at `/var/www/toolsflash/uploads/favicon.ico` and updated `/etc/nginx/conf.d/toolsflash.conf` (backup at `toolsflash.conf.bak.20261226`) to serve `/favicon.ico` with `200 OK` (`image/x-icon`) and collapse `http://www.toolsflash.org/` + `https://www.toolsflash.org/` into single-hop `301` redirects with HSTS preserved.
  - **Follow-ups for GitHub repo / user:** (1) Confirm whether `toolsflash.com` (Netlify) is yours or a brand copycat; (2) Confirm whether `videovoiceconverter.toolsflash.org` (`/etc/nginx/conf.d/myapp.conf`) can be retired so raw-IP hits stop throwing 502s; (3) Sync broken-link fixes into `scripts/init-postgres-blog.mjs` & `scripts/blog-guides.mjs` and add `public/favicon.ico` in GitHub `main`; (4) Expand the remaining thin blog posts and publish the first Video guide (`mp4-to-mp3`) so `/blog/category/video-tools` stops redirecting to `/blog`; (5) Top up Semrush MCP units (`https://www.semrush.com/mcp-access`) and add `toolsflash.org` project + connect GSC.
- **2026-12-26 (Expanded 3 Flagship Guides — IDs 57, 58, 56):**
  - Expanded 3 thin PostgreSQL blog posts into research-backed, `lint_article.py`-clean (`0 FAIL(s)`, `0 WARN(s)`) flagship guides with primary sources, comparison tables, updated FAQs JSONB, and verified HTTP 200 live rendering (all 28 internal links across the 3 pages verified 200 OK):
    - `id=57` (`how-to-compress-image-to-50kb-100kb-200kb-online-free`): 324 → 1,420 words (1,437 w/ H1), 7 min read, supporting `/image-tools/compress-image`.
    - `id=58` (`how-to-split-pdf-and-extract-pages-free-online`): 261 → 1,280 words (1,288 w/ H1), 6 min read, supporting `/pdf-tools/split-pdf`.
    - `id=56` (`how-to-convert-pdf-to-word-free-without-losing-formatting`): 399 → 1,363 words (1,364 w/ H1), 7 min read, supporting `/pdf-tools/pdf-to-word`.
  - Audited markdown drafts archived in `/root/.gemini/antigravity-cli/scratch/toolsflash/drafts/`.

- **2026-12-26 (Expanded 3 Flagship Guides — IDs 82, 81, 126):**
  - Expanded 3 thin PostgreSQL blog posts into research-backed, `lint_article.py`-clean (`0 FAIL(s)`, `0 WARN(s)`) flagship guides with verified HTTP 200 primary sources, comparison tables, updated FAQs JSONB, and verified HTTP 200 live rendering (all internal ToolsFlash links verified 200 OK):
    - `id=82` (`how-to-convert-iphone-heic-to-jpg-free-on-windows-and-mac`): 363 → 1,434 words, 7 min read, supporting `/image-tools/heic-to-jpg` (6 primary sources: Apple Support HT207022/`116944`, Nokia HEIF `ISO/IEC 23008-12`, Microsoft HEIF & HEVC Store docs, MDN Image Types, Apple Finder Quick Actions).
    - `id=81` (`how-to-extract-text-from-image-free-online-ocr`): 360 → 1,370 words, 7 min read, supporting `/text-tools/ocr-image-to-text` (4 primary sources: Tesseract ImproveQuality, Tesseract 4 LSTM Neural Nets, Tesseract.js GitHub, WebAssembly.org).
    - `id=126` (`how-to-convert-pdf-to-jpg-high-resolution-free`): 385 → 1,403 words, 7 min read, supporting `/pdf-tools/pdf-to-jpg` (5 primary sources: Mozilla PDF.js examples, W3C CSS Values 4, MDN Image Types, W3C PNG 3, MDN `HTMLCanvasElement.toBlob()`).
  - Audited markdown drafts archived in `/root/.gemini/antigravity-cli/scratch/toolsflash/drafts/`.

- **2026-12-26 (Published First Flagship Video & Audio Guide — MP4 to MP3 Local Browser Conversion):**
  - Published `/blog/how-to-convert-mp4-to-mp3-locally-in-browser` (id `198`, `Video & Audio Guides` / `video-tools`, `related_tool = 'mp4-to-mp3'`, primary keyword `convert mp4 to mp3`, secondary keywords `mp4 to mp3`, `extract audio from mp4`, `mp3 bitrate 128 vs 192 vs 320`, `ffmpeg wasm browser`, `mp4 to mp3 without uploading`).
  - Backed by 6 HTTP-200 verified primary sources (FFmpeg Wiki MP3 Encoding Guide, LAME official docs, IETF RFC 4337, MDN Web Media Audio Codecs, MDN `WebAssembly.Memory`, `ffmpeg.wasm` GitHub) and exact ToolsFlash FFmpeg WASM flags (`-vn -c:a libmp3lame -b:a <bitrate> -ar 44100`), ~30 MB cached runtime, 50 MB mobile warning, and 200 MB hard cap.
  - Passed `lint_article.py` with `0 FAIL(s)` / `0 WARN(s)` (1,464 words, stdev 8.2, passive 0%, section CV 0.95, zero dashes, zero banned AI vocabulary).
  - Generated & visually inspected compressed WebP cover (`38.7 KB` + multi-ratio `-800w`, `-480w`, `-4x3`, `-1x1` variants in `/root/.gemini/antigravity-cli/scratch/toolsflash/assets/how-to-convert-mp4-to-mp3-locally-in-browser/`) plus 2 inline diagrams (`mp3-bitrate-size-comparison.webp` 41.4 KB, `browser-ffmpeg-vs-cloud-pipeline.webp` 54.2 KB) stored in `/var/www/toolsflash/uploads/` (`deploy:deploy`, `0644`, served via `/api/media/...`).
  - Verified live HTTP 200 on post & all 3 media URLs, `/sitemap-blog.xml` inclusion, `BlogPosting` + `FAQPage` JSON-LD, zero `/blog/tag/*` or `/blog/pawl` links.
- **2026-12-26 (Expanded 4 Remaining Thin Guides — IDs 127, 83, 20, 21 — Zero Thin Posts Remaining):**
  - Expanded all 4 remaining <400w PostgreSQL posts into Python-verified, `lint_article.py`-clean (`0 FAIL(s)`, `0 WARN(s)`) flagship guides (all 12 internal links verified 200 OK):
    - `id=127` (`gmail-alias-generator-guide-plus-and-dot-trick-privacy`): 375 → 1,393 words (6 min, 4 FAQs, IETF RFC 5233/5321, Google Gmail Help, Microsoft Exchange, Apple Hide My Email).
    - `id=83` (`percentage-calculator-guide-formulas-increase-decrease-discounts`): 350 → 1,378 words (6 min, 4 FAQs, OpenStax Prealgebra/Accounting, U.S. SBA, IRS Pub 334).
    - `id=20` (`meters-to-feet`): 345 → 1,357 words (6 min, 4 FAQs, NIST SP 811, U.S. Survey Foot retirement, BIPM SI).
    - `id=21` (`cu-in-to-cu-ft`): 335 → 1,381 words (6 min, 4 FAQs, NIST Handbook 44, USPS DMM 123/223 DIM divisors, ENERGY STAR).
- **2026-12-26 (Dead Subdomain Removed, Live Video Category Activated, GitHub Repo Commit `560e225` Prepared & IndexNow Submitted):**
  - Removed dead `videovoiceconverter.toolsflash.org` vhost (`/etc/nginx/myapp.conf.removed.20261226`) and added `/etc/nginx/conf.d/00-default-reject.conf` (`444` on port 80 + `ssl_reject_handshake on` on port 443) so raw-IP / unmatched-host requests never produce `500`/`502` errors. Verified `200 OK` on `toolsflash.org` and `shoppulss.com`.
  - Activated `/blog/category/video-tools` live (`200 OK`) by removing its static redirect from live middleware + reloading `toolsflash-web` under `deploy` PM2, AND permanently fixed `src/middleware.ts` in local repo clone.
  - Audited public GitHub repo `itskhizar/toolsflash` (0 secrets leaked; `description`/`homepage`/`topics` currently blank on GitHub UI) and prepared verified commit `560e225` (ESLint clean, `tsc --noEmit` clean, 49/49 Vitest tests passing) in `/root/.gemini/antigravity-cli/scratch/toolsflash/repo` (+ `.patch` & `.bundle` exported): removed `/blog/category/video-tools` redirect, removed bogus homepage `rel="next"` in `src/pages/index.astro`, strengthened `Organization` entity schema (`legalName`, `identifier`, `foundingDate`, `knowsAbout`, `sameAs`) in `src/lib/seo.ts`, added `public/favicon.ico` + `<link rel="icon" href="/favicon.ico" sizes="any">` in `Seo.astro`, fixed broken seeder links in `init-postgres-blog.mjs` & `blog-guides.mjs`, removed dead `/blog/pawl` link from `README.md`, and synced 21 WebP blog visuals into `public/images/blog/`.
  - Submitted all 12 new/expanded URLs to IndexNow (`HTTP 200`). Final full live crawl verified: **99/99 sitemap URLs HTTP 200**, **0 broken or redirecting internal links**, **0 `/blog/tag/*` or `/blog/pawl` links**, **20 published blog posts averaging 1,178 words (min 563, max 1,480, 0 thin posts)**.
- **2026-12-26 (Live Speed Optimization, `/api/media/` Indexing Fix, Live Entity Schema Parity & Authority Launch Kit):**
  - Caught & fixed critical `/api/media/` image indexing bug: `middleware.ts` was stamping `X-Robots-Tag: noindex, nofollow` on `/api/media/*.webp` (blocking Google Images/Discover for all `/api/media/` blog covers). Fixed in both `repo/src/middleware.ts` (amended into local commit) and live `dist/server/virtual_astro_middleware.mjs`; verified zero `X-Robots-Tag` on `/api/media/*.webp`.
  - Applied live parity updates to `dist/server/chunks/` (`Organization` schema with `legalName`, `identifier`, `foundingDate`, `knowsAbout`, `sameAs`; removed homepage `<link rel="next">`; added `<link rel="icon" href="/favicon.ico" sizes="any">`) and reloaded `toolsflash-web` under PM2.
  - Upgraded `/etc/nginx/conf.d/toolsflash.conf` with **HTTP/2**, **Gzip level 6** (`gzip_vary on`), **1-year immutable direct edge caching** on `/_astro/`, and **30-day direct edge caching** on `/images/`:
    - Homepage wire transfer dropped **85.1%** (`208 KB` → `31 KB`, `HTTP/2`, `gzip`).
    - Main CSS wire transfer dropped **84.6%** (`112 KB` → `17.3 KB`, `HTTP/2`, `18ms` TTFB, `immutable`).
  - Created ready-to-paste external authority & backlink kit at `/root/.gemini/antigravity-cli/scratch/toolsflash/AUTHORITY_LAUNCH_KIT.md` (GitHub About settings, AlternativeTo/Product Hunt/SaaSHub/Toolify/StackShare copy, Dev.to/Hashnode article, and GSC checklist).
- **2026-12-26 (Direct `server1` ↔ GitHub Workflow Saved & `.gitignore` Cleaned — Commit `67a7163`):**
  - `/var/www/toolsflash` initialized and merged with `origin/main` (`git@github.com:itskhizar/toolsflash.git`, commit `d9b8243`, including `9a56a00`). Recorded the direct `server1` push + `chown -R deploy:deploy /var/www/toolsflash` workflow in Section 1.
  - Resolved `.gitignore` merge conflict markers (kept `dist.prev/` ignored without ignoring tracked `database/`), deleted `.gitignore.tmp`, committed & pushed `67a7163` to `origin/main`, and restored `deploy:deploy` ownership.
- **2026-12-26 (Unified "Obsidian Crimson Studio" Blog Cover System — All 22+ Blogs):**
  - Approved and locked the unified **Obsidian Crimson Studio** color-grading standard (Section 2.1) across `TOOLSFLASH_MEMORY.md`, repo mirror `docs/TOOLSFLASH_MEMORY.md`, `.agent/skills/toolsflash-seo-geo-aeo/SKILL.md`, and `.agent/rules/toolsflash-memory.md`.
  - Regenerated all 23 active/seeded blog cover sets (`115` compressed WebP files in `public/images/blog/` — `1200×675`, `800w`, `480w`, `1200×900` 4:3, `1200×1200` 1:1; ~20–27 KB hero WebPs) in identical obsidian-charcoal + ToolsFlash Crimson `#be123c`/`#e11d48` + frosted 3D glass + Emerald Teal `#14b8a6` privacy shield styling, each with bespoke topic-specific visuals and crisp titles.
  - Added safe idempotent cover-path migration (Step 5j) in `scripts/init-postgres-blog.mjs` so the 4 legacy `/api/media/*` CMS covers (`excel-to-csv`, `mp4-to-mp3`, `merge-pdf-files-privately`, `world-clock`) automatically switch to their unified `/images/blog/<slug>.webp` sets on deploy without altering post copy, inline media, or future CMS uploads.
- **2026-12-26 (Added 2 High-Traffic Calculators, Full AI Search/Training Bot Allowlist & Multilingual Keyword Matrix):**
  - Launched `/calculators/poshan-calculator` (WHO 2006 LMS Child Growth Standards 0–60 months: WAZ, HAZ, WHZ SAM/MAM, BAZ, MUAC screening, copyable report, 100% client-side) inspired by `poshantrackers.com` research.
  - Launched `/calculators/chinese-gender-predictor` (native `Intl` Chinese Lunar Calendar + 1970–2035 CNY boundary table, Conception/Due Date/LMP modes, interactive 18–45 × Month 1–12 chart, honest cultural disclaimer) inspired by `calendarchinese.com` research.
  - Expanded `public/robots.txt` to explicitly `Allow: /` for all major AI search & AI training bots (`GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-SearchBot`, `Claude-Web`, `anthropic-ai`, `PerplexityBot`, `Perplexity-User`, `Google-Extended`, `Applebot`, `Applebot-Extended`, `CCBot`, `Meta-ExternalAgent`, `Meta-ExternalFetcher`, `Amazonbot`, `Bytespider`, `cohere-ai`, `Diffbot`, `YouBot`, `DuckAssistBot`, `MistralAI-User`).
  - Created `docs/MULTILINGUAL-KEYWORD-MATRIX.md` with 1:1 aligned cross-language keyword groups (`en`, `hi`, `es`, `pt`, `ar`, `ur`) and `hreflang` rollout blueprint.
- **2026-12-26 (Live Multilingual i18n Routing & Bidirectional `hreflang` Launch — 8 Localized Pages Across 6 Languages):**
  - Created scalable multilingual registry (`src/data/i18n-tools.ts`) and static prerendered route `src/pages/[lang]/[category]/[tool].astro` launching 8 localized tool pages aligned 1:1 with English canonicals:
    - Poshan Calculator: `/hi/calculators/poshan-calculator` (Hindi), `/ur/calculators/poshan-calculator` (Urdu RTL), `/es/calculators/poshan-calculator` (Spanish).
    - Chinese Gender Predictor: `/es/calculators/chinese-gender-predictor` (Spanish), `/pt/calculators/chinese-gender-predictor` (Portuguese), `/hi/calculators/chinese-gender-predictor` (Hindi), `/ar/calculators/chinese-gender-predictor` (Arabic RTL), `/ur/calculators/chinese-gender-predictor` (Urdu RTL).
  - Wired `<html lang="..." dir="ltr|rtl">`, `og:locale`, JSON-LD `inLanguage`, bidirectional `<link rel="alternate" hreflang="...">` + `x-default`, crawlable in-page Language Switcher pills in `ToolLayout.astro`, `<xhtml:link>` alternates in `sitemap-pages.xml.ts`, and multilingual listings in `llms.txt.ts`.
- **2026-12-27 (Global Google Tag Manager `GTM-PLQ96VX8` + GSC Performance Audit & Quick Wins):**
  - Installed Google Tag Manager **`GTM-PLQ96VX8`** (`gtm.js` + `dataLayer` + `gtag('js', new Date())` + Consent Mode v2 + `<body>` `<noscript>` iframe) across all pages in `Seo.astro` and `BaseLayout.astro`.
  - Audited live GSC (`2026-12-20` → `2026-12-26`): verified both `/calculators/poshan-calculator` and `/calculators/chinese-gender-predictor` are **already indexed** (`Submitted and indexed`, `2026-12-27T00:35:04Z`), ranking queries grew `419 → 483` (+15.3%), sitemaps clean (`125` web / `114` image URLs, `0` errors).
  - Applied CTR/keyword refinements from live GSC query data to `cv-builder/config.ts`, `world-clock-timezone-converter/config.ts` (`world clock live`), and `mp4-to-mp3/config.ts` (`online video converter mp4 to mp3`).
- **2026-12-27 (Installed BeyondSEO v2.13.1 Universal AI-SEO/GEO Skill + Live Audit Fixes):**
  - Security-audited and installed MIT-licensed `beyondtahir/beyondseo` (`v2.13.1`) globally into `C:\Users\khiza\.gemini\config\skills\beyondseo\` with local Python 3.12 `.venv` (`beautifulsoup4`, `reportlab`, `pillow`).
  - Ran live BeyondSEO crawler (`15` priority pages: `0` HTTP errors, all 5 checked AI crawlers permitted) and `entity-review` (`266` structured-data definitions, `0` conflicts).
  - Fixed BeyondSEO's 2 real technical findings: suppressed `<link rel="alternate" hreflang=...>` on `noindex` / `noindexFollow` pages in `Seo.astro` (eliminated `hreflang_relationship_review` on `/contact?topic=*`) and added `ContactPage` + `Organization` JSON-LD to `src/pages/contact.astro`.
  - Generated tailored 15-source white-hat publishing & reputation plan at `docs/BEYONDSEO-BACKLINK-PLAN.md`.
- **2026-12-27 (Why Won't AI Scan Fixes + Perplexity Win-Brief PDF Comparison Guide):**
  - Saved full Why Won't AI report (`score 97/100`, `30/30` AI crawlers allowed) to `whywontai-report.md`.
  - Fixed all actionable technical scan items: added 26 legacy Web-Archive/flat-slug 301 redirects in `src/middleware.ts` (including `/pdf-compress`, `/image-to-text-generator`, `/ocr`, `/pdf-merger`, `/pdf-splitter`, `/image-cropper`), trimmed homepage meta description in `src/pages/index.astro` to `147` chars (≤160 limit) and removed bogus `nextUrl`, added `aria-label` to `Dropzone.tsx` file inputs across all file tools, and grounded WebP savings claims in `compress-image/config.ts`.
  - Built & seeded Perplexity Win-Brief flagship comparison guide `/blog/best-free-online-pdf-merger-and-compressor-compared` (`scripts/blog-guides.mjs` + `src/pages/llms.txt.ts`) targeting *"What is the best free online PDF merger and compressor for quick document editing?"* with 5 Obsidian Crimson Studio WebP cover variants in `public/images/blog/`.
- **2026-12-27 18:00 PKT (Scheduled Auto-Publish — Image Resizer & Converter Win-Brief Guide):**
  - Published `/blog/best-free-browser-tools-to-resize-and-convert-images-no-install` (*"Best Free Browser Tools to Resize and Convert Images (No Install, 2027)"*) backed by live GSC image-tool impression leaders (`745` imp on image cropper + `933` queries) and Why Won't AI Perplexity win-brief #2 (`Squoosh`, `ImageResizer.com`, `ResizePlus`, `Adobe Express`).
  - Exported 5 Obsidian Crimson Studio WebP variants in `public/images/blog/` and updated `src/pages/llms.txt.ts`.
- **2026-12-28 (Generative Search CTR + Unified AI Analytics + Markdown-for-Agents + CSP + Localized Crawl Hub):**
  - Audited live GSC GenAI conversational queries (`42` AI-conversation queries, `337` impressions, `0` clicks — mostly image cropper comparison/pricing queries) and verified both yesterday's guides (`best-free-online-pdf-merger-and-compressor-compared` & `best-free-browser-tools-to-resize-and-convert-images-no-install`) are already `Submitted and indexed`.
  - Added `Accept: text/markdown` agent response negotiation and safe `Content-Security-Policy` header in `src/middleware.ts` (closing Why Won't AI #8 & #11).
  - Wired unified AI-assistant referral tracking (`ai_assistant_visit` for ChatGPT, Perplexity, Claude, Gemini, Copilot, Grok, Google AI Overviews) in `Seo.astro` and `tool_conversion` event tracking in `DownloadButton.tsx` (closing Why Won't AI #12 & #13 for GTM `GTM-PLQ96VX8`).
  - Fixed `/pricing` (`noindexFollow`), added contextual body links to `/tools` & `/about` on `/`, and added a crawlable **Multilingual Tools** section on `/tools` linking directly to all 8 localized i18n URLs so Googlebot discovers and indexes them rapidly.
- **2026-12-29 (Expert SEO Consultant Audit, Full JSON-LD Entity Graph Upgrade & 2 New Untapped Browser Tools — 57 Live Tools):**
  - Completed comprehensive Technical SEO, Schema Entity Graph, Scaled Content Abuse / Look-alike / Buried Intent, and 2026 Google Search Console Generative Search audit (`50` clicks, `5,999` impressions, `45` AI conversational queries / `353` impr; Hindi `/hi/calculators/chinese-gender-predictor` already capturing clicks at `28.6%` CTR and `/blog/best-free-browser-tools-to-resize-and-convert-images-no-install` ranking Pos 1 on AI comparison queries).
  - Upgraded sitewide JSON-LD Entity Graph (`src/lib/seo.ts` + layouts/pages): added `buildWebPageSchema()` with `SpeakableSpecification` (`h1`, `[data-aeo-summary]`) on all tool pages, `AboutPage` on `/about` (`December 29, 2026`), `ProfilePage` on `/blog/author/[slug]`, `CollectionPage` + `ItemList` on `/tools`, `/blog`, and `/blog/category/[slug]`, `WebPage` nodes on legal/trust pages (`/privacy-policy`, `/terms`, `/disclaimer`, `/cookie-policy`), fixed `BlogPosting.publisher.logo` to `192×192` `favicon-192x192.png` with `inLanguage` + `isPartOf` + `author.worksFor`, and passed `inLanguage` + `keywords` + `author`/`isPartOf` into `WebApplication` schema.
  - Built and launched 2 semantically optimized, 100% browser-first untapped tools:
    1. `/calculators/sun-moon-rising-calculator` (**Sun, Moon & Rising Sign Calculator**) — pure TypeScript Meeus solar/lunar ephemeris + Local Sidereal Time Ascendant engine, 37 global birth cities + custom lat/lon/UTC/DST, unknown birth time mode, exact zodiac degrees, chart ruler, and element balance.
    2. `/developer-tools/ai-token-cost-calculator` (**AI Token & LLM API Cost Calculator**) — local BPE token counter + multi-model monthly/annual API cost forecasting across Gemini, GPT, Claude, DeepSeek, Llama, and Custom rates with prompt-caching savings and CSV export.
- **2026-12-29 (Global 21-Language Multilingual Platform, Static Crawlable Switcher, `/sitemap-i18n.xml` & International Crawlers):**
  - Enabled native Astro i18n (`astro.config.mjs`: `defaultLocale: 'en'`, `prefixDefaultLocale: false`, **21 world languages total**: English `/` + 20 high-traffic non-English subdirectories covering >85% of global internet traffic: Spanish `/es`, Simplified Chinese `/zh` (`hreflang="zh-Hans"`), Hindi `/hi`, Arabic `/ar` (`dir="rtl"`), Portuguese `/pt`, Urdu `/ur` (`dir="rtl"`), Turkish `/tr`, Filipino `/tl`, Indonesian `/id`, French `/fr`, German `/de`, Japanese `/ja`, Korean `/ko`, Russian `/ru`, Vietnamese `/vi`, Thai `/th`, Italian `/it`, Bengali `/bn`, Polish `/pl`, and Malay `/ms`).
  - Built modular `src/i18n/` architecture (`locales.ts` + `locales-wave2.ts`, `tool-catalog.ts` + `tool-catalog-wave2.ts`, `flagship-tools.ts` + `flagship-tools-wave2.ts`, `flagship-blogs.ts` + `flagship-blogs-wave2.ts`): idiomatic native titles & descriptions for all 57 tools × 20 languages = **1,140 native tool summaries**, 15 Tier-1 flagship tools × 20 languages = **300 indexable native tool pages** (all 42 remaining tools also live in all 20 languages with `noindex, follow` to prevent Scaled Content Abuse), and 5 high-volume native guides × 20 languages = **100 indexable native guides**.
  - Created Googlebot-crawlable static `<a href="..." hreflang="...">` switcher (`src/components/shared/LanguageSwitcher.astro` with 2-column compact desktop grid for 21 locales) across Desktop Header, Mobile Drawer, and Footer, with localized `Header`, `Footer`, `BaseLayout`, `ToolCard`, `RelatedTools`, `CategoryPage`, `ToolLayout`, and `BlogLayout`.
  - Created 12 localized Astro SSR routes (`/[lang]`, `/[lang]/tools`, all 7 static-segment `/[lang]/<category>`, `/[lang]/[category]/[tool]` supporting all 57 live tool islands, `/[lang]/blog`, and `/[lang]/blog/[slug]`).
  - Added dedicated `/sitemap-i18n.xml` (**600 native indexable URLs** with bidirectional 21-language `<xhtml:link>` + `x-default`), registered it in `/sitemap-index.xml`, added 21-language `<xhtml:link>` alternates to `sitemap-pages.xml` and `sitemap-blog.xml`, expanded `public/robots.txt` for international crawlers (`Baiduspider`, `Sogou web spider`, `PetalBot`, `YandexBot`, `Yeti`, `NaverBot`, `SeznamBot`), and updated `/llms.txt` & `/llms-full.txt`.
- **2026-12-29 (Full 107-Page Site Audit + E-E-A-T / AdSense Gold-Standard `/about` Upgrade):**
  - Ran full live audit of all 107 indexed/trust pages across `toolsflash.org` (`sitemap-pages.xml`, `sitemap-blog.xml`, `/pricing`, `/404`) and fixed the final 2 meta-description findings: added automatic word-boundary `clampMetaDescription(..., 156)` in `BlogLayout.astro` (bringing `/blog/best-free-browser-tools-to-resize-and-convert-images-no-install` from `172` chars to `<=156` chars) and upgraded `/blog/author/[slug].astro` with a rich E-E-A-T bio and `~138`-char meta description.
  - Rebuilt `src/pages/about.astro` as an AdSense-ready (`noAds`), E-E-A-T, GEO/AEO gold-standard institutional page: dynamic live platform metrics (`57` tools, `7` categories, `21` languages, `0` uploads), **8 Key Advantages**, ToolsFlash vs. Cloud-Upload comparison table, audience use cases, crawlable 21-language strip, complete 57-tool directory, Google AdSense & monetization transparency, founder accountability (`Khizar Ahmad` → `/blog/author/khizar`), 6-question FAQ + `FAQPage`, `AboutPage` + `SpeakableSpecification` (`h1`, `[data-aeo-summary]`), `Organization` (with `founder` `Person` & 21 `availableLanguage` codes in `src/lib/seo.ts`), and `ItemList` JSON-LD.
  - Updated `src/pages/disclaimer.astro` (explicit YMYL & entertainment disclosures for Poshan, Chinese Gender Predictor, Sun/Moon/Rising, and AI Token Cost calculators) and added `WebPage` JSON-LD to `src/pages/write-for-us.astro`.
- **2026-12-31 (2027 Google Update Full-Stack Semantic SEO, SXO, Entity Graph, Homepage TTFB Fix & Flagship Video/Audio Converter Win-Brief Guide):**
  - Audited live GSC (`2026-12-03` → `2026-12-30`: `56` clicks, `6,926` impressions, `0.81%` CTR, `17.5` avg pos, `145` countries, `225` pages, `49` AI-conversation queries / `370` impressions, `0` sitemap errors across `744` web + `692` image + `600` i18n URLs; Arabic/Spanish/German/Hindi i18n URLs already indexed & generating impressions within 24h), Semrush MCP (reported 0 API units remaining), Why Won't AI Win-Brief #3, and live TTFB diagnostics (`/` was `1,677ms` due to uncached PostgreSQL queries vs. `~320ms` on static tools).
  - Fixed homepage TTFB in `src/middleware.ts` (skip DB redirect lookup on `/`) and `src/pages/index.astro` (60s in-memory TTL cache for `getPublishedPosts`).
  - Upgraded sitewide 2027 Semantic SEO, Entity Graph & SXO layer (`src/lib/seo.ts`, `BlogLayout.astro`, `ToolLayout.astro`, `CategoryPage.astro`): added `about` & `mentions` `Thing` entities and `SpeakableSpecification` to `BlogPosting`, `about` + `dateModified` to `WebApplication`, `SpeakableSpecification` + `dateModified` to `CollectionPage`, automatic `extractHowToStepsFromHtml()` → `HowTo` JSON-LD on every step-by-step blog guide, deduplicated stacked top CTA boxes in `BlogLayout.astro` into one crisp SXO Tool Launch Card, and added a connected **More Free [Category] Tools** topic-cluster block to every blog post.
  - Optimized striking-distance & GSC alert tool configs (`salary-to-hourly-calculator`, `world-clock-timezone-converter`, `video-converter`, `crop-image`, and `video` category metadata in `tool-types.ts`).
  - Published flagship 2027 human-written guide `/blog/best-free-browser-video-and-audio-converters-no-upload` (*"Best Free Browser Video & Audio Converters (No Upload, 2027)"*, seeded in `scripts/blog-guides.mjs` + added to `src/pages/llms.txt.ts`, 5 Obsidian Crimson Studio WebP cover variants in `public/images/blog/`) closing Perplexity Win-Brief #3 (`Convertio`, `FreeConvert`, `VideoConvert`, `Vidfyt`, `SoundBench`, `Convertor.video`) and boosting our #1 CTR cluster (`/video-tools` at `5.69%` CTR).
- **2026-12-31 (Brand Disambiguation vs. `toolsflash.com`, Direct-Return Pinned Tools Workspace & Long-Tail Title Differentiation):**
  - Diagnosed active brand-query collision with competing third-party `toolsflash.com` (`"ToolsFlash — Free Online Tools..."`, English-only clone with no 21-language footprint or tutorial blog).
  - Differentiated **`ToolsFlash.org`** across the homepage (`ToolsFlash.org — 57 Local Browser Tools in 21 Languages`), `/tools`, `/about` (explicit official `.org` disambiguation notice), `public/site.webmanifest` (`short_name: "ToolsFlash.org"`, `start_url: "/?source=pwa"`), and JSON-LD `Organization` + `WebSite` (`disambiguatingDescription`, `brand: ToolsFlash.org`, `founder.sameAs` linking GitHub + `khizarahmad.com`).
  - Built 100% browser-local **Pin Favorite Tools & Recent History** direct-return retention bar (`src/components/shared/PinnedToolsBar.astro` + 1-click **Pin Tool ★** toggle in `ToolLayout.astro`, displayed on `/` and `/tools` with `Ctrl+D` bookmark prompt) so repeat visitors return straight to `toolsflash.org` instead of re-Googling the brand name.
  - Differentiated all 14 flagship tool `<title>` tags with concrete long-tail use cases (`Under 1MB–2MB`, `50KB–200KB`, `128–320k`, `Multi-Page CV With Photo`, `FFmpeg Local`, `Plus & Dot`, `No Upload`) and explicit `| ToolsFlash.org` brand suffix (all 51–55 chars).
- **2026-12-31 (High-Traffic GIF Maker + High-CPC YMYL Legal Cost & Child Support Tools — 60 Live Browser Tools):**
  - Researched `gifmaker.com` (multi-image sequencing, speed/FPS delay, canvas sizing, looping, zero watermark) and Google AdSense's *3 Types of Sites* (free online tool site + blog guides = top AdSense synergy) plus high-CPC legal/finance intent.
  - Built & launched 3 brand-new 100% client-side browser utilities (all wired across English + all 20 non-English locales = 1,200 localized tool summaries, XML sitemaps, and `/llms.txt`):
    1. `/image-tools/gif-maker` (**GIF Maker** — pure TypeScript GIF89a LZW encoder + HTML5 Canvas with multi-frame reorder/duplicate/reverse, live animated preview, FPS delay slider, Contain/Cover fit, dithering, and infinite/fixed loops — zero uploads).
    2. `/calculators/legal-cost-calculator` (**Legal Cost & Attorney Fee Calculator** — 8 practice areas, Hourly+Retainer vs. Flat Fee vs. Contingency net settlement take-home, 5 tailored pre-hiring attorney consultation questions, CSV export, and prominent Google YMYL **Not Legal Advice** banner).
    3. `/calculators/child-support-estimator` (**Child Support Estimator** — Income Shares & Percentage-of-Income models, 1–6 children, 0–183 nights/yr 50/50 shared custody slider, pro-rated health insurance & childcare add-ons, CSV export, and prominent Google YMYL **Not Legal Advice / Not an Official Court Worksheet** banner).
  - Upgraded `src/pages/disclaimer.astro` with a dedicated **Section 2 — Not Legal Advice (Google YMYL Disclosure)** explicitly covering both legal/family estimators.
- **2026-12-31 (4 Ultra-High-CPC Browser Tools — Finance/Tax, B2B Marketing, Legal Compliance & Home Solar — 64 Live Tools):**
  - Built & launched 4 additional 100% browser-only utilities across all remaining high-CPC AdSense verticals (wired across English + all 20 non-English locales = **1,280** localized tool summaries, XML sitemaps, `/llms.txt`, and expanded YMYL Not Legal/Tax Advice disclosures in `src/pages/disclaimer.astro`):
    1. `/calculators/freelance-tax-calculator` (**Freelance & 1099 Self-Employment Tax Calculator** — Schedule SE 15.3% on 92.35%, Social Security cap with W-2 overlap, QBI 20% deduction, federal/state tax, quarterly Form 1040-ES, invoice set-aside %, CSV export, YMYL Not Tax/CPA Advice banner).
    2. `/developer-tools/utm-roas-calculator` (**UTM Link Builder & Ad ROAS Calculator** — GA4 lowercase UTM campaign URL generator with batch CSV sheet + Break-Even ROAS, CPA, AOV, CPC & net ad profit analyzer).
    3. `/text-tools/privacy-policy-nda-generator` (**Privacy Policy & NDA Generator** — GDPR/CCPA/AdSense website privacy policy & Mutual/One-Way NDA drafts exported in Plain Text, Markdown, or clean HTML, with prominent YMYL Not Legal Advice banner).
    4. `/calculators/solar-savings-calculator` (**Solar Panel Savings & 25-Year Payback Calculator** — kW system sizing, 400W panel count, roof sq ft, tax incentives, utility inflation, 0.5%/yr degradation, CO₂ offset & 25-year CSV cash-flow table with zero lead-gen phone spam).
- **2026-12-31 (14 Deep Semantic Educational Tool Guides, `DefinedTermSet` Schema, GTM Engagement Analytics & Why Won't AI Full Technical Fix Pass):**
  - Built `src/data/tool-guides.ts` delivering deep, research-verified 2026–2027 semantic SEO, informational & educational guides below the interactive workspace on **14 priority calculators & flagship tools** (`freelance-tax-calculator`, `solar-savings-calculator`, `legal-cost-calculator`, `child-support-estimator`, `privacy-policy-nda-generator`, `utm-roas-calculator`, `gif-maker`, `sun-moon-rising-calculator`, `ai-token-cost-calculator`, `poshan-calculator`, `chinese-gender-predictor`, `salary-to-hourly-calculator`, `loan-emi-calculator`, `compress-image`) featuring: Answer-First Summary (`Speakable`), Formula & Methodology, Worked Real-World Numeric Example, Structured Reference/Benchmark HTML Table, 5 Common Mistakes Checklist, Key Terms Semantic Glossary (wired 1:1 to `DefinedTermSet` JSON-LD), Contextual Next-Step Workflow Links, and clickable Primary Source References (`IRS.gov`, `WHO.int`, `developers.google.com`, `ncsl.org`, `epa.gov`, `nrel.gov`, `consumerfinance.gov`).
  - Updated live 2026 calculator math accuracy: `freelance-tax-calculator/logic.ts` upgraded to verified 2026 IRS `$184,500` Social Security wage base & `$16,100`/`$32,200`/`$24,150` standard deductions; `SolarSavingsCalculator.tsx` defaults to `0%` post-Section 25D cash baseline with 1-click State Rebate / Lease-PPA presets and explicit Dec 31, 2025 Section 25D expiration note.
  - Upgraded `ToolLayout.astro` + `src/lib/seo.ts`: added `buildDefinedTermSetSchema()`, `WebApplication.mentions` semantic entities, Jump-to-Section anchor pills (`#formula-guide`, `#benchmark-table`, `#common-mistakes`, `#key-terms`, `#faq-heading`) + `Updated Dec 31, 2026` badge, and sitewide zero-PII **GTM (`GTM-PLQ96VX8`) engagement event tracking** (`tool_engage`, `tool_pin`, `faq_expand`, `guide_scroll_milestone` 50%/90%, `related_tool_click`, `related_blog_click`).
  - Fixed all remaining actionable **Why Won't AI scan `a1733138-3b93-4161-8bd6-960c6bc9413a`** findings:
    - `#1` Expanded `STATIC_REDIRECTS` in `src/middleware.ts` with 75+ legacy Web Archive & flat-slug 1-hop `301` redirects.
    - `#3` Grounded `compress-image` percentage claims with a live clickable link to Google Developers' official WebP Compression Study + our explicit 10-photo local benchmark sample methodology.
    - `#4` Replaced internal `rel="nofollow"` `/contact?topic=...` links in `CommunityCta.astro` and `contact.astro` with clean hash-based `/contact#tool-request`, `/contact#bug-report`, `/contact#guest-post` anchors (eliminating ALL internal `nofollow` links AND preventing `?topic=` crawl bloat in GSC!).
    - `#6` Added explicit `<label htmlFor={inputId} className="sr-only">` paired with `useId()` on `<input type="file">` inside `Dropzone.tsx` across all file tools.
  - Upgraded Category Hub copy (`src/lib/tool-types.ts`) and cross-linked 12 already-indexed/ranking tools (`loan-emi-calculator`, `salary-to-hourly-calculator`, `percentage-calculator`, `invoice-generator`, `age-calculator`, `crop-image`, `video-to-gif`, `text-to-pdf`, `sign-pdf`, `json-formatter`, `qr-code-generator`, `compress-image`) straight into the new high-CPC calculators & utilities.
- **2026-12-31 (Google AdSense Readiness, Scaled-Content-Abuse Multilingual Hardening, Native Chinese Gender UI & 64/64 On-Page SEO Audit):**
  - **Eliminated 2026–2027 Scaled Content Abuse Risk Without Hurting Surging Multilingual Traffic (Semrush +194% traffic / 521 keywords; GSC 978 daily impr):** Narrowed `INDEXED_NON_DEFAULT_LOCALES` in `src/i18n/locales.ts` to the **10 proven high-demand/high-RPM locales** (`es`, `zh`, `hi`, `ar`, `pt`, `id`, `fr`, `de`, `it`, `vi` — directly matching live GSC & GA4 winners including Singapore/China `zh`, Indonesia `id`, Vietnam `vi`, Italy `it`, Spain `es`, Arabia `ar`, India `hi`, France `fr`, Germany `de`, Brazil `pt`). Trimmed `/sitemap-i18n.xml` from `600` URLs down to **210 high-value native URLs** (`10` homepages + `150` flagship tools + `50` native guides) with strict 11-language bidirectional `hreflang`. Kept all 10 secondary locales (`ur`, `tr`, `tl`, `ja`, `ko`, `ru`, `th`, `bn`, `pl`, `ms`) and all localized directory/category/blog-index shells (`/[lang]/tools`, `/[lang]/blog`, `/[lang]/<category>`) live for human visitors with `noindex, follow` and zero `hreflang` leaks.
  - **Google AdSense Plug-and-Play Verification & Policy Hardening:** Created dynamic `src/pages/ads.txt.ts` (`google.com, pub-..., DIRECT, f08c47fec0942fa0` auto-served when `PUBLIC_ADSENSE_CLIENT` is set), upgraded `Seo.astro` to emit `<meta name="google-adsense-account">` + official `adsbygoogle.js` verification `<script>` in `<head>` whenever `PUBLIC_ADSENSE_CLIENT` is set (even while `PUBLIC_ADS_ENABLED=false` during review so zero empty ad boxes show before approval), and refreshed `src/pages/privacy-policy.astro` (`December 31, 2026`) with explicit Google DoubleClick advertising cookie & certified IAB TCF CMP disclosures.
  - **Native Simplified Chinese UX & Live GSC CTR Polish:** Labeled Simplified Chinese explicitly as `中文 (Chinese)` in `LanguageSwitcher.astro`, added a built-in native **Simplified Chinese (`中文`) / English** interactive UI mode inside `ChineseGenderPredictor.tsx` (auto-enabled on `/zh/calculators/chinese-gender-predictor`, with `正月–腊月`, `农历虚岁`, `男宝/女宝`, and 1-click toggle), and refined high-CTR localized titles in `tool-catalog.ts` / `tool-catalog-wave2.ts` for `id`, `zh`, and `it`.
  - **64/64 Tool Automated Audit Clean Sweep:** Added `bmi-calculator` as the **15th** flagship semantic educational guide (with CDC & WHO primary links + visible YMYL medical disclaimer), added visible YMYL financial disclaimer to `loan-emi-calculator`, and fixed `cv-builder` first-paragraph keyword (`64/64` tools: `580–2,005` static words, `0` schema errors across `335` JSON-LD blocks, `0` missing `alt`, `0` internal `nofollow`, `100%` keyword in title/H1/intro/H2, `100%` YMYL disclosures).
- **2026-12-31 (2 High-CPC Browser-Only Developer/AI Workspace Tools — 66 Live Tools + Full Live Sitemap Indexing Verification):**
  - Vetted and rejected spam directory outreach submission (`0pencode.com` via `@mailfox.top`) to protect Google Search trust, AdSense approval, and `privacy-policy.astro` zero-external-AI-API commitment.
  - Built and launched 2 safe, 100% client-side, high-CPC Developer/AI utilities (wired across all 20 non-English locales = **1,320** localized summaries, XML sitemaps, `/llms.txt`, and 17 total flagship semantic educational guides with `DefinedTermSet` + clickable MDN/OWASP/Anthropic references):
    1. `/developer-tools/code-playground` (**Live Browser Code Playground — HTML, CSS & JS Sandbox**): isolated `<iframe sandbox="allow-scripts" srcdoc>` (opaque origin, zero cookie/storage access), 4 starter templates, Desktop/Tablet/Mobile viewport toggles, safe `postMessage` Sandbox Console, and 1-click standalone `.html` export.
    2. `/developer-tools/ai-prompt-builder` (**AI Prompt Formatter, PII Secret Scrubber & Context-Window Splitter**): XML/Markdown/JSON structured prompt composer with live BPE token count, 100% local reversible regex redaction for emails/phones/IPv4/SSNs/JWTs/API keys (`sk-`, `sk-ant-`, `AIza`, `AKIA`, `ghp_`, `xox`) with local restore map, and token-budgeted paragraph chunk splitter with overlap + JSON export.
  - Audited live production indexing across **141 live sitemap URLs** (`80` `sitemap-pages.xml` + `40` `sitemap-blog.xml` + `21` sampled `sitemap-i18n.xml`) + all `18` historical GSC legacy URLs: **`141/141` passed cleanly (`0` non-200, `0` accidental `noindex`, `0` canonical mismatches, `0` legacy 404s)**, and synced `llms.txt.ts` to exact `210` indexed i18n URLs.
- **2027-01-01 (AdSense Content-to-Tool Balance Hardening — 40 Deep Semantic Educational Tool Guides, 100% Consistent 66-Tool Copy Across All 21 Languages & Bundle Isolation Audit):**
  - Directly addressed every recommendation from the live Google AI Overview audit of `toolsflash.org`:
    1. **Content-to-Tool Balance (40 Flagship Educational Guides):** Created `src/data/tool-guides-core.ts` adding **23 new deep semantic educational guides** (`merge-pdf`, `compress-pdf`, `split-pdf`, `jpg-to-pdf`, `pdf-to-word`, `pdf-to-jpg`, `word-to-pdf`, `invoice-generator`, `resume-builder`, `cv-builder`, `crop-image`, `resize-image`, `background-remover`, `mp4-to-mp3`, `world-clock-timezone-converter`, `currency-converter`, `unit-converter`, `json-formatter`, `excel-to-csv`, `percentage-calculator`, `heic-to-jpg`, `ocr-image-to-text`, `sign-pdf`) wired into `src/data/tool-guides.ts` alongside the existing 17 guides — bringing deep semantic guides (`DefinedTermSet` JSON-LD + `SpeakableSpecification` + worked numeric examples + structured HTML benchmark tables + 5-point mistake checklists + clickable primary sources) to **40 of 66 tools**.
    2. **Verified Per-Tool Pure Explanatory Depth (`66/66` Pass):** Every single tool page now renders **`605–2,005` total static words** (`0` under 500) and **`410–1,546` strictly unique explanatory words** between `#how-to-heading` and `#related-tools-heading` (`0` under 400 pure words across all 66 tools!), **`370` JSON-LD schema blocks (`0` errors)**, and **`0` empty ad placeholder slots** while `PUBLIC_ADS_ENABLED=false`.
    3. **100% Consistent `66`-Tool Counts Across All 21 Languages:** Fixed hardcoded `64` in `src/pages/about.astro` (now dynamic `${toolCount}` + `December 31, 2026` freshness) and updated all `85` stale `57`/`৫৭` tool-count references to `66`/`৬৬` across `src/i18n/locales.ts`, `src/i18n/locales-wave2.ts`, and `src/i18n/flagship-tools.ts`.
    4. **Bundle Isolation Confirmed:** Verified `/`, `/blog/*`, `/about`, `/tools`, and `/privacy-policy` load `0` tool islands and `0` heavy WASM libraries (`ffmpeg`, `tesseract`, `pdfjs`, `pdf-lib`, `xlsx`, `mammoth`); every heavy library stays strictly isolated to its individual tool route.
