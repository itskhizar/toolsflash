# ToolsFlash - Master Build Prompt for Antigravity (SEO + AdSense + Low-Memory)

You are acting as a senior full-stack engineer, technical SEO specialist, UI/UX designer and content editor at the same time. Read `PROJECT.md` first (architecture, folder structure, tool pattern). This prompt adds requirements and overrides `PROJECT.md` wherever they conflict. Build BOTH frontend and backend, complete and working, and report what you could not verify.

Domain: https://toolsflash.org | Repo: https://github.com/itskhizar/toolsflash.git | Branch: main
Server: AlmaLinux 9 KVM VPS, 2 GB RAM, 40 GB disk, minimal swap. Memory is the main constraint.

---------------------------------------------------------------------
## 0. Non-negotiable principles

1. Search-first: every public page must be crawlable, fast, useful and clearly explain its purpose in plain HTML (not only after JavaScript runs).
2. Helpful, original content: no thin pages, no copy-pasted text, no unedited generic AI text. Every tool page and blog post must give real value.
3. Policy-safe: follow Google Publisher Policies / AdSense Program Policies. Never build tools that download streaming/copyrighted content (no YouTube/social video downloaders, no DRM bypass).
4. Low memory: tools run in the visitor's browser; the server only does blog + admin. Never run `astro build` on the VPS.
5. Everything visible must work. No dead buttons, no "coming soon" pages, no broken menu links, no placeholder lorem ipsum.

---------------------------------------------------------------------
## 1. Research-backed rules (apply them)

### 1.1 AdSense approval readiness (reviewers check these)
- Approval is based on site quality and policy compliance, not visitor count. The most common rejection is "low value content": thin, duplicated, auto-generated or template-only pages.
- AdSense policy disallows ads on screens without publisher content or with low-value content, screens "under construction", and screens used for alerts or navigation. => Do not show ads on 404, thank-you, empty, search-result, or navigation-only pages.
- Required, complete, linked from header/footer: About, Contact (real working method), Privacy Policy (must disclose cookies, analytics and that third-party vendors including Google use cookies to serve ads based on prior visits), Terms.
- Clear working navigation; no broken links; HTTPS; mobile-friendly viewport; every visible tool must actually function.
- Content volume: public guidance varies (roughly 15-30 original articles, usually 600-800+ words, are commonly cited; Google publishes no official number). TARGET: 20 high-quality guides + all tool pages with 300-600 words of unique helpful copy before applying. Treat these counts as community guidance, not a Google rule.
- Show E-E-A-T signals: named author/site owner, about page explaining who runs ToolsFlash and why, contact details, last-updated dates, accurate privacy claims ("files processed in your browser" must be TRUE for each tool).
- Prepare, but do NOT enable ads until approved: `AdSlot` component with reserved heights, `ads.txt` placeholder (`google.com, pub-XXXXXXXX, DIRECT, f08c47fec0942fa0`) with env-driven publisher ID, consent banner (Google-certified CMP ready) for EEA/UK/Switzerland.
- Ad placement rules: never overlap or sit directly on top of buttons (Upload, Convert, Download); no ads that mimic site UI; no ad above the fold that pushes the tool down; keep clear labels; reserve fixed min-height to avoid CLS; no more ads than content; max 1 ad before the tool, 1-2 after.

### 1.2 Image SEO (blog images must appear in Google Images)
- Use real `<img>` tags (Google does not index CSS background images).
- Descriptive file names (`merge-pdf-files-online-step-1.webp`), specific honest alt text (no keyword stuffing), `alt=""` only for decorative images.
- Serve WebP (AVIF optional), set `width`/`height`, `srcset`/`sizes`; lazy-load below the fold; NEVER lazy-load the top/LCP image (use `fetchpriority="high"`).
- Place images next to relevant text with captions where helpful.
- Provide `Article` JSON-LD with `image` (multiple ratios 16:9, 4:3, 1:1) and `og:image`/`twitter:image`.
- Generate an image sitemap extension (`<image:image>`) for blog posts and tool pages as a safety net.
- Do not hotlink or use copyrighted stock images; use own/generated/open-license graphics with attribution if required.

### 1.3 Technical SEO / indexing
- Clean, lowercase, hyphenated URLs, no query-string pages indexed, no trailing-slash duplicates (choose one, 301 the other).
  - Tools: `/merge-pdf`, `/compress-image`, `/qr-code-generator`
  - Categories: `/pdf-tools`, `/image-tools`, `/text-tools`, `/calculators`
  - Blog: `/blog`, `/blog/<slug>`, `/blog/category/<slug>`
- One H1 per page, logical H2/H3 hierarchy, unique `<title>` (<=60 chars) and meta description (<=155) per page, self-referencing canonical, `lang="en"`, Open Graph + Twitter cards.
- JSON-LD: `WebSite` (+ SearchAction pointing to site search), `Organization`, `SoftwareApplication` (or `WebApplication`) per tool with `applicationCategory`, `operatingSystem: Any`, offers price 0, `FAQPage` (only for visible FAQs), `HowTo` (visible steps), `BreadcrumbList`, `Article`/`BlogPosting` with author, datePublished, dateModified.
- `sitemap-index.xml` (tools, categories, blog posts, images with lastmod), `robots.txt` (allow all public, disallow `/admin`, `/api`, search results), RSS feed `/rss.xml`.
- Core Web Vitals targets: LCP <= 2.5s, INP < 200ms, CLS < 0.1 on mobile. Ship minimal JS; hydrate only the tool island (`client:visible` for below-the-fold tools); self-host fonts (WOFF2, `font-display: swap`, subset) ; no layout shift from ads, fonts or images.
- Internal linking: every tool links to 3-6 related tools + 1-3 related guides; every guide links to the relevant tool(s); breadcrumbs everywhere; footer links to all categories and legal pages. No orphan pages.
- Pagination via crawlable `<a>` links (`/blog/page/2`), not infinite-scroll-only.
- Custom 404 (noindex, no ads) with search and popular tools; proper 301s; correct 410/404 codes.
- Security headers via Nginx: HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, CSP (compatible with AdSense domains when enabled).
- Provide `docs/SEO-CHECKLIST.md` with manual steps: verify domain in Google Search Console (DNS), submit sitemap, request indexing of home + top pages, Bing Webmaster Tools, IndexNow optional.

### 1.4 What top tool sites do (apply the pattern, do not copy their content)
- One focused landing page per task and search intent (e.g. "merge pdf", "compress jpeg to 100kb"), with the tool above the fold and explanatory content below.
- A shared tool template with: H1 + one-sentence promise, tool box, "How to" steps, benefits (privacy, free, no signup), FAQ, related tools.
- A broad categorised homepage/hub that links to all tools, plus long-tail pages added over time (programmatic variants only when each has unique, useful text and works properly).
- Blog guides that target informational queries and funnel to tools.
- Trust: privacy-first claim, no signup, no watermark, clear limits.

---------------------------------------------------------------------
## 2. Design and UX (premium, light by default)

### 2.1 Theme
- LIGHT mode is the default. Provide an accessible dark-mode toggle (stored in localStorage, respects `prefers-color-scheme` only if user never chose; default remains light). No flash of wrong theme.
- Premium look: refined neutral palette with one confident accent, generous whitespace, soft layered shadows, rounded 12-16px cards, subtle gradients in hero only, consistent 8px spacing scale, crisp typography (e.g. Inter or system UI stack, self-hosted).
- Hover/focus states: card lift (translateY -2px + shadow), icon tint, smooth 150-200ms transitions, visible focus rings; respect `prefers-reduced-motion`.
- Consistent line icons (e.g. Lucide) inline as SVG; no heavy icon fonts.
- Fully responsive (mobile-first), touch targets >= 44px, WCAG AA contrast.

### 2.2 Home page (the strongest page)
Goal: a visitor and Google instantly understand "ToolsFlash = free, fast online tools for PDF, images, text and everyday tasks, processed privately in your browser".
1. Header: logo, nav (Tools, PDF, Image, Text, Calculators, Blog), search button, theme toggle.
2. Hero: H1 (clear purpose, e.g. "Free online tools for PDF, images and everyday tasks"), one-line subhead (private, fast, no signup), large search box.
   - IMPORTANT: Do NOT show any total tool count anywhere (no "28 tools", no counters in hero, search placeholder, meta text or badges). Use neutral placeholder text like "Search tools, e.g. merge PDF, compress image".
3. Quick-access row: most-used tools as large cards (Merge PDF, Compress Image, JPG to PDF, Split PDF, QR Code, Text to PDF).
4. Category sections: PDF Tools, Image Tools, Text Tools, QR & Utilities, Calculators (when available) - each a grid of tool cards (icon, name, one-line description) linking to the tool.
5. "Why ToolsFlash" trust section: private (processed in your browser), free, fast, works on any device - only claims that are true.
6. "How it works" 3 steps.
7. Latest guides (3-6 blog cards with images).
8. FAQ (visible, matches FAQPage JSON-LD).
9. Footer: categories, popular tools, legal pages, contact, copyright.
- Home page copy must be 400+ words of genuinely useful, non-repetitive text across sections.

### 2.3 Tool discovery
- Instant client-side search (lightweight, e.g. build-time JSON index + tiny fuzzy search); keyboard shortcut `/` or Ctrl+K; shows tool name, category, short description; handles synonyms (e.g. "jpg to pdf", "image to pdf", "photo to pdf"); no results state with suggestions.
- `/tools` page: all tools by category with filter chips.
- Category pages with intro text (100-200 words) + tool grid.
- Mega-menu or clean dropdown on desktop; accessible drawer on mobile.

### 2.4 Tool page layout
Breadcrumbs -> H1 + short description -> tool box (drag-and-drop, clear states: empty, loading, progress, success, error) -> one reserved ad slot (after approval) -> How-to steps -> Features/Privacy note -> FAQ -> Related tools -> Related guides.
Tool UX: file type/size validation with friendly messages, progress bar, cancel/reset, download button, no data leaves the browser, works offline after load where possible, mobile friendly.

---------------------------------------------------------------------
## 3. Tools (must fully work)

Implement per `PROJECT.md` section 5 pattern (config.ts, logic.ts, React island, registry):
1. Merge PDF  2. Split PDF  3. JPG to PDF  4. Compress Image  5. QR Code Generator  6. Text to PDF
(Optional if time permits and fully tested: Word Counter, Image Converter (PNG/JPG/WebP), Image Resizer.)
- Unit-test every `logic.ts` where practical; manually test large and corrupt files.
- Each tool page includes 300-600 words of unique helpful content: what it does, step-by-step, tips (e.g. best quality settings), limitations, privacy explanation, 4-6 FAQ.
- Lazy-load heavy libraries only when the user interacts.
- Provide accurate limits (e.g. recommended max file size) and graceful errors.

---------------------------------------------------------------------
## 4. Blog module (Directus + PostgreSQL + Astro)

### 4.1 Directus collections (create via schema snapshot / migration script, versioned in repo)
`authors`, `categories`, `posts`:
posts fields: id, status (draft/review/published/archived), title, slug (unique, auto from title, editable), excerpt (<=160), content (rich text/markdown), cover_image (file) + cover_alt (required), category (M2O), tags (JSON/M2M), author (M2O), related_tool (slug string, optional), seo_title, seo_description, canonical_url (optional), noindex (bool), reading_time (computed on save), publish_date, date_updated, date_created.
Validation: slug unique and URL-safe; title required; cover_alt required when cover_image set.

### 4.2 Roles / permissions
- Public role: READ only on published posts (`status = published AND publish_date <= $NOW`), categories, authors, and files used by posts. No access to users, settings, or drafts.
- Editor role: create/edit own posts, upload media, no system settings.
- Administrator: full access.

### 4.3 Admin user (create for the owner)
- Bootstrap an admin via Directus env `ADMIN_EMAIL` and `ADMIN_PASSWORD` at first boot, read from `.env` (never committed). Use placeholder email in `.env.example`; instruct the owner to set a strong unique password (16+ chars) and enable 2FA (TFA) for the admin immediately. Do not hardcode or print the password in repo/logs.
- Document in `docs/ADMIN.md`: login URL (`https://admin.toolsflash.org`), how to write/publish a post, how to add images with alt text, SEO fields, and scheduling.

### 4.4 Astro blog routes (fast + SEO)
- `/blog` (grid, pagination via links), `/blog/[slug]`, `/blog/category/[slug]`, author page, `rss.xml`, sitemap entries with lastmod.
- Prefer server-rendered with strong caching; also supports static rendering fallback. Headers: `Cache-Control: public, s-maxage=3600, stale-while-revalidate=86400`.
- Post template: H1, author + date + updated date, reading time, table of contents, optimized images, related tool CTA block, related posts, share links (no heavy third-party scripts), breadcrumbs, `BlogPosting` JSON-LD.
- Readable typography: 65-75 character line length, 17-18px body, 1.7 line height, clear heading rhythm, good contrast; code/tables styled; images responsive; sticky TOC on desktop.
- Content sanitisation on render; external links `rel="noopener"` (add `nofollow` for untrusted/sponsored).
- On publish/update, call Cloudflare purge for that URL + home + category page (Directus Flow -> webhook -> small Astro/Node endpoint using `CLOUDFLARE_API_TOKEN`).
- Seed: 3 sample posts (clearly marked as drafts) so the owner sees the structure; DO NOT auto-publish filler articles.

### 4.5 Content guidelines for the owner (write to `docs/CONTENT-GUIDE.md`)
Original, experience-based, accurate; 800+ words for guides; answer the query in the first paragraph; use headings, steps, screenshots with alt text; link to the tool; update dates when revised; no AI-generated text without human review and edits; no copied content; cite sources.
Starter guide ideas (each links to a tool): how to merge PDFs, split a PDF into pages, convert JPG to PDF, compress an image for email/web, image formats compared (JPG vs PNG vs WebP), create a QR code for a link or Wi-Fi, how to reduce file size without losing quality, is it safe to use online PDF tools, convert text to PDF, etc.

---------------------------------------------------------------------
## 5. Low-memory backend design (2 GB VPS)

Memory is tight; optimise in this order:
1. Add a 2 GB swap file; set `vm.swappiness=10`.
2. Run PostgreSQL natively (not in a container) with conservative settings, e.g.:
   `shared_buffers=128MB-192MB`, `effective_cache_size=512MB`, `work_mem=4MB`, `maintenance_work_mem=64MB`, `max_connections=20`. (Some guides suggest shared_buffers ~25% of RAM; on a shared 2 GB box, keep it lower and verify with measurements.)
3. Directus via PM2 (single instance, fork mode), with:
   - `pm2 --max-memory-restart 600M`, `exp_backoff_restart_delay`.
   - Env: `DB_CLIENT=pg`, `DB_POOL__MIN=0`, `DB_POOL__MAX=5`, `CACHE_ENABLED=true` with in-memory store (skip Redis to save RAM; add Redis later if RAM is upgraded), `CACHE_AUTO_PURGE=true`, `CACHE_TTL=10m`, `PRESSURE_LIMITER_MAX_MEMORY_RSS` and `..._HEAP_USED` set explicitly (e.g. 512MB / 256MB), lower `ASSETS_TRANSFORM_MAX_CONCURRENT` (e.g. 2-4) and limit `ASSETS_TRANSFORM_IMAGE_MAX_DIMENSION`.
   - Avoid on-demand heavy image transforms: generate WebP sizes at upload time (or via a small script/Directus Flow) and serve them as static files cached by Cloudflare.
   - Disable unused extensions/features; keep the Directus API behind the Astro server and Cloudflare cache so most reads never reach Directus.
4. Astro: tools pages are static files served directly by Nginx (zero Node memory). Blog pages use one small Node process (PM2, `--max-memory-restart 300M`) with aggressive HTTP caching, or fully static builds triggered by webhook from GitHub Actions.
5. Nginx: gzip/brotli, long-cache for hashed assets (`immutable`), `proxy_cache` for blog HTML as an extra layer, rate-limit `/admin` login.
6. Cloudflare: proxied DNS, SSL Full (strict), cache static + blog HTML (cache rules; bypass for `/admin`), purge-on-publish.
7. Never build on the server; GitHub Actions builds and deploys via SSH/rsync, then `pm2 reload`.
8. Add health checks, log rotation (logrotate for Nginx/PM2), a daily `pg_dump` (gzip) pushed off-server (R2 or similar) with 30-day retention, and `docs/RUNBOOK.md` (restart, restore, memory checks using `free -m`, `pm2 monit`, `df -h`).
9. Provide measured expected RAM table after setup (do not guess; measure and report).

Provide ready-to-use files: `deploy/nginx/*.conf`, `deploy/pm2/ecosystem.config.cjs`, `deploy/postgres/postgresql.conf.snippet`, `deploy/directus/.env.example`, `deploy/scripts/backup.sh`, `deploy/scripts/setup-swap.sh`, `.github/workflows/deploy.yml`, and a firewalld/SSH hardening checklist. PostgreSQL must listen on localhost only; Directus port 8055 reachable only via Nginx.

---------------------------------------------------------------------
## 6. Legal and trust pages (complete, professional)

Write full, specific, non-placeholder pages with `lastUpdated` dates, indexable, linked in footer:
- About: who runs ToolsFlash, mission, how tools work (browser-based), values, how content is created/reviewed.
- Contact: working form or email (anti-spam), response time, optional address field via env. Make sure form works (Cloudflare Turnstile or honeypot; store/send securely).
- Privacy Policy: data collected (analytics, server logs), cookies, Google AdSense/third-party cookie disclosure, how to opt out (Google Ads Settings, aboutads.info), user rights (GDPR/CCPA), children, retention, contact. State accurately that browser tools do not upload files; if any future tool uploads files, document retention (auto-delete) and update the policy.
- Terms of Service: acceptable use, no illegal/copyright-infringing use, disclaimers, limitation of liability, changes.
- Cookie Policy + consent banner.
- (Optional) Disclaimer / DMCA contact page.
Add a note in `docs/LEGAL-REVIEW.md` that the owner should have the legal texts reviewed for their jurisdiction.

---------------------------------------------------------------------
## 7. Analytics and monitoring
Privacy-friendly analytics (Cloudflare Web Analytics or Plausible/GA4 behind consent), Search Console verification file/meta placeholder, uptime monitor suggestions, Lighthouse CI step in GitHub Actions (fail if mobile performance < 90 or SEO < 95 on home, one tool page and one blog post).

---------------------------------------------------------------------
## 8. Definition of done (verify and report each)
- [ ] Lighthouse mobile: Performance >= 90, Accessibility >= 95, Best Practices >= 95, SEO = 100 on home, each tool, blog index, blog post.
- [ ] No total tool count shown anywhere; hero search placeholder is neutral.
- [ ] Light mode is default; dark toggle works; hover states premium and consistent.
- [ ] Home page clearly states purpose; tools easy to find via categories and instant search.
- [ ] All 5-6 tools work on desktop and mobile with real files; errors handled.
- [ ] Every page has unique title/description/canonical; JSON-LD validates (Rich Results Test); sitemap + robots + RSS + image sitemap valid.
- [ ] Blog: Directus + PostgreSQL connected; admin user created; roles/permissions set; draft->publish flow works; cache purge works; images have alt text and WebP.
- [ ] Legal pages complete and linked; consent banner works; ads disabled by default via env flag (`PUBLIC_ADS_ENABLED=false`) until AdSense approval.
- [ ] Memory report (free -m, pm2 status) with services running; backup script tested; deploy workflow tested.
- [ ] README + docs (`ADMIN.md`, `CONTENT-GUIDE.md`, `SEO-CHECKLIST.md`, `RUNBOOK.md`, `LEGAL-REVIEW.md`) written.
- [ ] Final commit pushed to main (add `.gitignore` first; never commit secrets).

## 9. After launch (owner tasks, include in docs)
Verify Search Console, submit sitemap, publish 20 quality guides over 4-6 weeks, keep adding one to three tools weekly, build natural backlinks, apply for AdSense when content, legal pages and navigation are complete, then enable ads via env flag. Add higher-RPM calculators (percentage, EMI/loan, BMI, currency/unit) later. Aim traffic at high-value countries; RPM varies strongly by topic and country, and approval/earnings are never guaranteed.

---------------------------------------------------------------------
## 10. Addendum: Mission, Messaging, Homepage Feed and Crawl-Friendly Scrolling
(Canonical source: `docs/ADDENDUM_MISSION_AND_HOMEPAGE.md`. Where this section conflicts with sections 0-9 above, this addendum wins.)

### 10.1 Mission, tagline, positioning
- **Mission** (About page, footer short version, `Organization` & `WebSite` schema description):
  "ToolsFlash brings the everyday tools people need - PDF, image, text, calculator and developer tools - together in one fast, free place, so you can finish common tasks quickly, privately in your browser, without installing software or signing up."
- **Primary H1 (home)**: "Free Online Tools for PDF, Images, Text and Everyday Tasks"
- **Subheadline (home)**: "Merge, compress, convert, calculate and create - fast, private and free, right in your browser."
- **Brand tagline** (logo lockup, footer, `og:site_name` context): "Everyday tools, one place."
- **Home `<title>` (<=60 chars)**: "ToolsFlash - Free Online PDF, Image & Everyday Tools"
- **Home meta description (<=155)**: "Free online tools for PDF, images, text, calculators and developers. Merge, compress and convert files fast and privately in your browser. No signup."
- **Rules**:
  - Clear beats clever: the first screen must say WHAT the site is, WHO it is for, and WHY it is useful (private, free, fast, no signup).
  - Use one consistent brand name ("ToolsFlash") and consistent category names everywhere: `PDF Tools`, `Image Tools`, `Text Tools`, `Calculators`, `Developer Tools`.
  - Do NOT show a total tool count anywhere.
  - Only claim what is true per tool (e.g. "processed in your browser" only if no upload happens; disclose public exchange-rate fetches for Currency Converter and on-demand Tesseract language data for OCR).

### 10.2 Category mission blurbs (80-150 words unique on each category hub)
- **PDF Tools** (`/pdf-tools`): "Merge, split and convert PDF files in seconds - private, free and right in your browser."
- **Image Tools** (`/image-tools`): "Compress, resize and convert images for the web, email and social media without quality surprises."
- **Text Tools** (`/text-tools`): "Count, clean, convert and format text quickly for writing, study and work."
- **Calculators** (`/calculators`): "Simple, accurate calculators for money, health and everyday math."
- **Developer Tools** (`/developer-tools`): "Handy utilities for formatting, encoding and testing - no setup needed."
- Each tool page opens with a one-sentence purpose statement then the tool UI.

### 10.3 Homepage as a content hub ("Keep reading" crawl-safe feed)
Order on homepage:
1. Hero + search (purpose first).
2. Popular tools (cards).
3. Category sections (tool cards per category, each with "See all <Category> tools" link).
4. Latest guides feed: server-rendered grid of 9 recent posts (cover image, category, title, 1-2 line excerpt, read time, date) with a crawl-safe `<a href="/blog/page/2">Keep reading</a>` control progressively enhanced via the History API (`pushState`), plus sequential prev/next and numbered pagination links.
5. Trust + how it works + FAQ.
6. Footer with full crawlable links.

Crawl-safe pagination rules:
- Every chunk has a unique, stable URL (`/blog/page/2`, `/blog/page/3`) returning deterministic non-overlapping content without JavaScript and a self-referencing canonical (never canonicalize page 2+ to page 1).
- Include all paginated blog URLs in `/sitemap-blog.xml`.
- Do not index filtered/sorted feed variants (`noindex, follow`).
- Lazy-load images below the fold only; never lazy-load the LCP image; reserve explicit image dimensions (`width`/`height`).
- Give every blog post `"Related Guides"`, `"Try the tool"` (+ category hub link), and an end-of-article `"Keep reading"` block with 3-4 links.

### 10.4 Topic cluster structure & schemas
- Hub hierarchy: Home -> Category hub pages (`PDF Tools`, `Image Tools`, `Text Tools`, `Calculators`, `Developer Tools`) -> Tool pages.
- Each category hub links to every tool in it plus 3-6 related guides and includes `ItemList` + `BreadcrumbList` JSON-LD.
- Each guide links up to its tool and category hub; each tool links to related tools, its category hub, and related guides.
- Breadcrumbs: `Home > Category > Tool`; `Home > Blog > Category > Post`.
- `Organization` + `WebSite` JSON-LD include the mission description.

### 10.5 Per-tool content template (300-600 unique words)
1. One-sentence purpose + primary keyword in H1.
2. Tool UI.
3. "How to use" (3-5 numbered steps; `HowTo` schema matches visible text).
4. "Why use this tool" (3-4 honest benefits).
5. Tips / best settings.
6. Privacy statement (accurate per tool).
7. Limitations (file size, formats, caveats).
8. FAQ (4-6 real questions; `FAQPage` schema matches visible text).
9. Related tools + related guides.

### 10.6 Addendum acceptance checks
- [x] Home H1, subheadline, title and meta match section 10.1 and no tool count appears anywhere.
- [x] Mission appears on About page and (short form) in the footer.
- [x] Home feed works with JavaScript disabled via `/blog/page/N` links; each page has unique URL and self-referencing canonical; sitemap includes them.
- [x] Category pages have unique blurbs + `ItemList` schema; tool pages follow the 9-part template.
- [x] Breadcrumb schema valid; internal links form the hub -> category -> tool/guide structure with no orphan pages.
