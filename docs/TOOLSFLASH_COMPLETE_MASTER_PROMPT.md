# TOOLSFLASH - COMPLETE PRODUCTION-READY MASTER PROMPT (ALL PARTS COMBINED)

Read PROJECT.md and every earlier prompt file in the repo first. THIS FILE IS THE LATEST AND WINS ANY CONFLICT. Act as a senior full-stack engineer, technical SEO, UX designer, content editor and DevOps engineer. Finish the application end to end, test everything, commit in small steps and push to https://github.com/itskhizar/toolsflash.git (branch main). No force-push. No secrets in git. Report honestly what works and what does not; never claim something is done without testing it.

Order of work: Phase A local build and tests -> Phase B GitHub push -> Phase C production on my VPS.

## PART 0. Audit of the site currently online (do this first)
A version of the site is already reachable at www.toolsflash.org. At the time of review it showed: the title "Everything You Need. All Free.", a visible total tool count ("20+ Free Online Tools" and per-category counts), a "Video Downloader" tool (YouTube, TikTok, Instagram, Facebook, X), AI tools that call third-party APIs (AI Image Generator, Voice to Text via Groq Whisper, AI Text Summarizer via Groq Llama), Temp Mail, URL Shortener, Room Layout Planner, Receipt Splitter, plus image and PDF tools. The admin subdomain was not reachable. Audit the repository against this and fix:
1. REMOVE the Video Downloader completely (code, route, registry, sitemap, search index, homepage text, meta tags, structured data, internal links). Downloading videos from streaming/social platforms violates Google Publisher Policies (enabling dishonest behaviour) and endangers AdSense approval and the whole domain. Return 410 Gone for its old URL and remove any "YouTube/TikTok/Instagram" wording.
2. REMOVE every visible tool count ("20+", "12 tools", "5 tools", etc.). Follow the new brand copy in Part 1.
3. Temp Mail and URL Shortener are high-abuse tools (spam, phishing, redirect abuse) and can create policy and reputation risk. Unpublish them (not in navigation, sitemap or search; noindex; keep code behind a disabled flag) until I explicitly approve them. If I approve later, they need abuse protection, rate limits, blocklists, reporting page and terms.
4. AI tools (AI Image Generator, Voice to Text, AI Text Summarizer, AI receipt OCR) send user input to third-party services. Either keep them with: server-side proxy so API keys are never exposed in the browser, rate limiting, input size limits, abuse protection, no logging of user content, clear on-page disclosure ("your input is sent to a third-party AI service") and updated Privacy Policy; and never claim "files never leave your device" on those pages. Or hide them until finished. Tell me which you chose and why. Do not publish tools that are not reliable.
5. Check every existing tool for broken behaviour (for example the PDF Compressor card lacked an "Open tool" link); fix or hide anything that does not fully work.
6. Replace the site title, H1, subheadline, footer ("ONLINE TOOLS FOR EVERYONE ... built for developers and creators") and all copy with the new brand messaging in Part 1.
Report the audit findings and what you changed.


## PART 1. Brand, tagline and messaging
- Brand: ToolsFlash. Positioning: free online tools for everyday tasks.
- Home H1 (exactly): "Free Online Tools for Everyday Tasks"
- Subheadline: "Fast, simple and private tools that run in your browser. No signup, no installs."
- Brand tagline (logo lockup, footer): "Everyday tools, one place."
- Home <title> (under 60 chars): "Free Online Tools for Everyday Tasks | ToolsFlash"
- Home meta description (under 155 chars): clear, benefit-led, may name a few popular tasks naturally (merge, compress, convert, calculate), not a keyword list.
- Do NOT use the words "PDF", "image" or "text" in the H1, subheadline, tagline or home <title>. Category names may appear in navigation, category pages, tool pages, the About page and the footer.
- Never show a total tool count anywhere (hero, search placeholder, meta, badges, About, footer, category headers). Use a neutral search placeholder such as "Search for a tool, e.g. merge, compress, convert".
- "Private, runs in your browser" claims are allowed ONLY on tools that truly process locally. AI/third-party tools must say otherwise.
- Mission (About page, Organization schema): "ToolsFlash brings the everyday tools people need together in one fast, free place, so you can finish common tasks quickly and privately in your browser, without installing software or signing up."
- Consistent category names: PDF Tools, Image Tools, Text Tools, Calculators, Developer Tools, Audio & Video Tools (last one only once tools exist; no downloaders).

## PART 2. Homepage (strong, clear, scannable)
1. Header: logo, nav (Tools, categories, Blog if enabled), search, light/dark toggle. LIGHT theme is the default; no flash of wrong theme.
2. Hero: H1, subheadline, large instant search box, 6 Popular quick-access cards.
3. Category sections with tool cards (icon, name, one-line benefit) and a "See all" link per category.
4. "Why ToolsFlash" (private, free, fast, works on any device; only true claims).
5. "How it works" in 3 steps.
6. Latest guides feed (6-9 posts) with crawl-safe "Keep reading" links (/blog/page/2, real <a href>, unique canonical per page, sequential links, in sitemap). Hide the section if there are no published posts.
7. Visible FAQ matching FAQPage JSON-LD.
8. Footer: categories, popular tools, About, Contact, Privacy, Terms, Cookies.
Premium UI: refined neutral palette with one accent, soft shadows, rounded cards, hover lift and tint, focus rings, 150-200ms transitions, reduced-motion support, WCAG AA contrast, mobile-first, touch targets >= 44px. Home copy 400+ useful, non-repetitive words.
Instant search: build-time JSON index + tiny fuzzy search with synonyms (e.g. "iphone photo to jpg", "image to pdf"), shortcut "/" or Ctrl+K, friendly no-results state. /tools page lists all tools by category with filter chips. Category pages have 100-200 words of unique intro text.

## PART 3. About page (category-wise directory)
/about: who runs ToolsFlash and why, the mission, how tools work (be accurate), quality and privacy approach, then "What you can do on ToolsFlash": EVERY live tool grouped by category with link and one-line description, generated automatically from the registry, only published and working tools, no count. Organization schema, contact link, last-updated date.

## PART 4. SEO using Astro and Directus fully
Astro:
- One shared BaseLayout computing title, description, canonical (Astro.site + pathname, no query params), robots, Open Graph, Twitter tags, hreflang-ready.
- astro:assets <Image>/<Picture> for local images (WebP/AVIF, width/height, srcset, lazy by default; LCP image eager with fetchpriority="high"). alt mandatory.
- @astrojs/sitemap with lastmod, split sitemaps (tools, categories, blog, images); robots.txt; RSS.
- Content collections with Zod schema for tool configs, FAQs and category copy so required SEO fields (title <=60, description <=155, h1, intro, FAQ) fail the build if missing.
- Static pre-rendering for tools, categories, About, legal; hydrate only tool islands (client:visible/idle); self-hosted subset fonts with font-display swap; no layout shift. View Transitions optional only if it does not harm crawlability or CLS.
Directus (blog): see Part 12.
General SEO:
- JSON-LD: Organization, WebSite (+SearchAction), WebApplication/SoftwareApplication per tool, FAQPage and HowTo (only matching visible content), BreadcrumbList, ItemList on category pages.
- Hub and spoke: Home -> Category -> Tool/Guide; breadcrumbs; 3-6 related tools and 1-3 related guides per tool; no orphan pages; descriptive anchor text.
- Custom 404 (noindex, no ads) with search and popular tools; single trailing-slash policy with 301s; 410 for removed pages.
- Security headers prepared in Nginx.
- People-first content: every page has original, useful, accurate content with real expertise (tips, limits, examples). No thin, duplicated, doorway or scaled keyword-swap pages. Show owner/author, contact and last-updated dates. AI-assisted drafts must be edited for accuracy and originality.
- docs/SEO-CHECKLIST.md: Search Console (DNS verification), submit sitemap, request indexing of home and key pages, Bing Webmaster Tools, IndexNow optional, monthly SEO review routine.

## PART 5. AdSense and Google policy readiness
- Ads disabled by default (PUBLIC_ADS_ENABLED=false) until approval. AdSlot component with reserved heights; never on 404/empty/navigation-only/under-construction pages; never overlapping buttons; never pushing the tool below the fold.
- Complete About, Contact (working form with honeypot and rate limit), Privacy (including third-party/Google cookie disclosure and opt-out, and disclosure for any third-party AI services), Terms, Cookie policy and consent banner (EEA/UK/CH ready), ads.txt placeholder from env.
- No downloaders for YouTube/social/streaming media, no DRM or copy-protection bypass, no tools that crack passwords. Every claim (privacy, "no upload", "free") must be true per tool.
- No misleading UI: buttons/ads must not mimic each other; no deceptive "Download" buttons.

## PART 6. Tools to add (existing pattern: config.ts + logic.ts + React island + registry)
Rules: each tool fully works, handles errors, works on mobile, and is tested with real files before it enters the registry/sitemap. Do not publish unfinished tools. Lazy-load heavy libraries (heic decoder, ffmpeg.wasm, tesseract, background-removal model) only after the user starts the tool, with loading state and size limits. Respect EXIF orientation, release memory (revokeObjectURL, close ImageBitmap), process batches sequentially with progress and "Download all as ZIP". Unit-test logic.ts with Vitest where practical. Accessible dropzones and live regions.
- Wave 1 Image: HEIC to JPG, HEIC to PNG, JPG to PNG, PNG to JPG (background colour option), WebP to JPG/PNG, JPG/PNG to WebP, Image Converter hub, Resize Image, Crop, Rotate/Flip, PNG to PDF, PDF to JPG, PDF to PNG, Compress JPG, Compress PNG, Compress Image with target-size mode (100KB/200KB/500KB), Remove Background, Image to Text (OCR), Watermark, Blur/Pixelate, Color Picker, Favicon Generator, Meme Generator.
- Wave 2 PDF: Merge, Split, JPG to PDF, Text to PDF, Compress PDF, Rotate, Delete/Extract/Reorder Pages, Page Numbers, Watermark, Protect (add password), Unlock (only with the user's known password), PDF to Text, Sign PDF (state it is not a certified e-signature), Crop, Flatten, Metadata Editor. PDF to Word / Word to PDF / Excel / PowerPoint conversion later via a Gotenberg server worker (not faked in the browser).
- Wave 3 Text: Word/Character Counter (reading time, speaking time, keyword density), Case Converter, Remove Duplicate Lines, Sort Lines, Remove Extra Spaces, Lorem Ipsum, Text Diff, Find and Replace, Reverse Text, Slug Generator, Markdown Preview, Text to Speech, Speech to Text (with fallback message), Citation Generator (APA/MLA/Chicago), Readability Score, Random Picker.
- Wave 4 Calculators (formulas, validation, worked example, formula section, FAQ, health/finance disclaimer): Percentage, Percentage Change, Age, Date Difference, Date Add/Subtract, GPA, CGPA to Percentage, Marks Percentage, Scientific, Fraction, Mean/Median/Mode, Ratio, Discount, Tip, BMI, Calorie/TDEE, Loan/EMI, Compound Interest, Simple Interest, Salary/Hourly, Unit Converters, Time Zone, Countdown/Timer/Stopwatch, Pomodoro. Currency Converter only with a reliable rates API, cached, with "rates may be delayed" and last-updated time and graceful failure.
- Wave 5 Developer: JSON Formatter/Validator/Minifier, Base64, URL Encode/Decode, JWT Decoder (local only, with warning), Regex Tester, HTML/CSS/JS Minifier, Color Converter/Picker, Hash Generator (Web Crypto), UUID, Password Generator (crypto.getRandomValues), Unix Timestamp, QR variants (Wi-Fi, vCard, WhatsApp), Barcode, Meta Tag Generator, Open Graph Preview, Image to Base64, CSV/JSON converters, Cron Explainer.
- Wave 6 Audio/Video (local files only, after Waves 1-4): MP4 to MP3, Compress Video, Trim Video, Video to GIF, Audio Converter, Trim Audio, with size warnings. No URL-based downloaders.
Existing tools that already work (QR Code, Password, Image Compressor/Resizer/Rotator/Cropper/Watermark/Format Converter, BG Remover, OCR, PDF Merge/Split, Image to PDF, Text to PDF) must be reviewed, brought into the standard template and content rules, and kept only if they fully work.
Per-tool page content (300-600 unique words): H1 with the primary keyword naturally, purpose sentence with an accurate privacy note, 3-5 how-to steps, why use it, genuinely useful tips, limits, 4-6 real FAQs, related tools and guides. Unique title (<=60) and meta description (<=155). Primary + secondary keywords and synonyms in config.ts and the search index. Variant pages (e.g. compress to 100KB) only if the tool truly works for that case and the page has distinct content. Do not mass-generate /convert/a-to-b pages. Category page per group with unique intro (100-200 words), ItemList schema and cross-links.

## PART 7. Blog guides (human-reviewed drafts)
Draft but do NOT auto-publish (mark clearly as drafts that I must review and edit): HEIC vs JPG, JPG vs PNG vs WebP, how to open HEIC on Windows, how to reduce image size for forms and email, how to merge or split documents, how to calculate GPA, how to calculate percentage, is it safe to use online tools, and more. Each 800+ words, helpful, linking to the matching tool.

## PART 8. Quality gates (run and report)
- Every published tool tested with real files on desktop and a mobile viewport.
- Lighthouse mobile for home, About, a category page, three tool pages and a blog post: Performance 90+, Accessibility 95+, Best Practices 95+, SEO 100 (targets; report real numbers). Add Lighthouse CI.
- Rich Results Test passes for the JSON-LD used; sitemap, robots, RSS valid; no broken links; no orphan pages; no tool count visible anywhere; H1, tagline and home title contain none of the banned words; no video-downloader code or wording anywhere (grep for it).
- Unit tests pass; `npm run build` passes; fresh-clone test passes.
- docs/TOOLS-ROADMAP.md: every tool, status, primary keyword, library, test notes.

## PART 9. Final report (see also Part 16)
What was completed per wave (nothing untested), what was deferred, exact local start commands, Lighthouse results, commit hashes pushed, manual steps left for me (Search Console, content review, VPS deployment).

## PART 10. Ground rules for secrets and access
- Never commit secrets (.env files, passwords, tokens, SSH keys, database dumps with real data, uploads). Commit only .env.example with fake values.
- Never print or hardcode my PostgreSQL superuser password; ask me once or use PGPASSWORD for the current session.
- NEVER ask me for the VPS root password in chat or store it anywhere. For the VPS use ONE of: (a) ready-to-run scripts and a step-by-step runbook that I execute on the server, or (b) SSH key login for a limited sudo user named `deploy` that I create. Disable root SSH login and password auth at the end of setup.
- Different, strong, unique credentials for local and production. Production secrets live only in an .env on the server (chmod 600) and in GitHub Actions secrets.

## PART 11. PostgreSQL + SQL files (local first, then production)
PostgreSQL and pgAdmin are already installed locally; do not reinstall.
Local setup (psql as postgres):
- CREATE USER toolsflash_app WITH PASSWORD '<generated, stored only in directus/.env>';
- CREATE DATABASE toolsflash_local OWNER toolsflash_app ENCODING 'UTF8';
- GRANT ALL PRIVILEGES ON DATABASE toolsflash_local TO toolsflash_app; connect to it and GRANT ALL ON SCHEMA public TO toolsflash_app;
- Show me how to view it in pgAdmin (localhost:5432 > toolsflash_local > Schemas > public > Tables).
- Create a throwaway toolsflash_test database to prove a fresh install works, then drop it.
SQL and schema files to COMMIT:
- database/init-local.sql and database/init-production.sql: create role and database, parameterised password (psql variable, no real passwords), re-runnable.
- database/schema.sql: `pg_dump --schema-only --no-owner --no-privileges toolsflash_local` (structure only, NO data).
- directus/snapshot.yaml: Directus data model exported with `directus schema snapshot`.
- directus/seed/*.mjs: idempotent seed (author, categories, a few DRAFT sample posts, empty redirects collection). No filler published.
- database/README.md: recreate the database on any machine: init SQL > `directus bootstrap` > `directus schema apply --dry-run` > `directus schema apply --yes` > seed.
Do not commit any file containing real posts, users, password hashes or tokens. Moving local posts to production is a documented, manual, one-time `pg_dump -Fc` / `pg_restore` into a freshly created EMPTY database (never over a live one).
Indexes: posts(slug unique), posts(status, publish_date), posts(category), redirects(source path).
Production PostgreSQL note (AlmaLinux): the default pg_hba.conf may use `ident` for 127.0.0.1/::1 which breaks password logins from Directus; switch those lines to scram-sha-256 and restart PostgreSQL; verify with `psql -h 127.0.0.1 -U <user> -d <db> -c "select 1;"`.

## PART 12. Blog backend: WordPress-like authoring in Directus + full Astro blog
Goal: I create and publish keyword-targeted articles as easily as in WordPress, with SEO fields guiding me, and the site handles the rest automatically.
Collections: posts, categories, tags (or a tags field), authors, redirects, optional pages (evergreen), contact_messages.
posts fields (grouped in the editor with clear sections and helper notes):
- Basics: status (draft, in_review, scheduled, published, archived), title, slug (slugify interface, unique, auto-filled from title but editable, URL-safe), excerpt (max 160), cover_image, cover_alt (required when cover_image set), category (M2O), tags (tags interface), author (M2O), publish_date (scheduling), date_created, date_updated.
- Content: body in the WYSIWYG/rich-text editor (H2-H4, lists, tables, images with alt text, links, quotes, code, callouts). Provide a content template for new posts (intro, H2 sections, FAQ, conclusion).
- Keyword and SEO planning: primary_keyword, secondary_keywords, search_intent (informational/how-to/comparison), target_tool (relation to a tool slug so the post shows a "Try the tool" CTA), seo_title (<=60), seo_description (<=155), canonical_url (optional), noindex, og_image (optional override).
- FAQ block: repeater (question, answer) rendered visibly AND as FAQPage JSON-LD.
- Auto-computed on save (Directus Flow, no paid AI): word_count, reading_time, date_updated, default seo_title/description from title/excerpt if empty; TOC generated at render time from headings.
Editor helpers:
- Install and configure the official Directus Labs SEO plugin (@directus-labs/seo-plugin) if compatible with the installed Directus version (title/description templates, previews, focus keyphrase checks, noindex); otherwise implement the same fields manually. Verify compatibility first and document the version.
- Pre-publish checklist enforced by a Flow/validation: title and seo_title length, meta description length, primary_keyword in title, slug and first 100 words, cover_alt present, all images have alt, >= 800 words for guides, >= 2 internal links (one to a tool), no broken links; publishing blocked with a clear message if rules fail (admin override allowed).
- Roles: Administrator (settings), Editor (write/publish posts). Draft preview on the site via a protected preview route using a token. Revisions enabled.
Astro blog features:
- Routes: /blog, /blog/[slug], /blog/category/[slug], /blog/tag/[slug], /blog/author/[slug], /blog/page/[n]; blog search; RSS; sitemap with lastmod; image sitemap.
- Post template: H1, author, published and updated dates, reading time, TOC, optimized images (astro:assets or Directus asset URLs with width/format params and srcset), FAQ section, related posts (category and tags), "Try the tool" CTA from target_tool, breadcrumbs, lightweight share links, BlogPosting + FAQPage + BreadcrumbList JSON-LD.
- Scheduled posts show only when publish_date <= now; cache TTL and purge ensure timely appearance.
- Redirects: when a slug changes, auto-create a 301 in the redirects collection and honour it in Astro/Nginx.
- Sanitise rich-text HTML on render; external links rel="noopener" (nofollow for untrusted); no render-blocking third-party scripts.
- Caching: Cache-Control public with s-maxage and stale-while-revalidate; a Directus Flow webhook calls a purge endpoint (Cloudflare API) for the post, category, tag, home and sitemap URLs on publish/update/delete.
- If Directus is offline or there are no published posts: friendly empty state; blog hidden and noindex until enough posts are published.
Admin login (NO two-factor, my decision): strong random 20+ char password shown once; per-IP rate limiter ON and LOGIN_STALL_TIME set (test that repeated bad logins are throttled); short access tokens (ACCESS_TOKEN_TTL=15m, REFRESH_TOKEN_TTL=7d); admin on its own subdomain, noindex, never linked publicly; Nginx limit_req on /auth/login with optional commented IP allowlist; separate Editor and Administrator accounts; password recovery documented (`npx directus users passwd --email ... --password ...`). docs/ADMIN.md explains login, publishing, SEO fields, scheduling, recovery, and states that password strength and rate limiting are the main protection and that 2FA can be enabled later.

## PART 13. Production deployment on my VPS (AlmaLinux 9, 2 GB RAM, IP 162.0.216.239)
DNS: I have already changed DNS. First verify with dig/nslookup that toolsflash.org, www.toolsflash.org and admin.toolsflash.org resolve to the VPS (or Cloudflare in front). Do not request certificates until DNS resolves.
Architecture:
- Nginx serves the static Astro output for toolsflash.org (tools, categories, About, legal) and proxies blog routes to the Astro Node server (PM2) if SSR is used.
- Directus under PM2 (fork mode, one instance) on 127.0.0.1:8055 behind Nginx at https://admin.toolsflash.org.
- PostgreSQL native, listening on localhost only, port 5432 closed in firewalld.
- Production Directus env: HOST=127.0.0.1, PORT=8055, PUBLIC_URL=https://admin.toolsflash.org, IP_TRUST_PROXY=true, DB_CLIENT=pg + production credentials, new persistent long random SECRET, SESSION_COOKIE_SECURE=true, SESSION_COOKIE_SAME_SITE=lax, CORS_ORIGIN=https://toolsflash.org, rate limiter ON, LOGIN_STALL_TIME set, CACHE_ENABLED with memory store, DB_POOL__MAX=5, memory pressure limits, ADMIN_EMAIL/ADMIN_PASSWORD only for first bootstrap then removed from the file.
- Nginx for admin: client_max_body_size 50m, proxy headers (Host, X-Real-IP, X-Forwarded-For, X-Forwarded-Proto), limit_req on /auth/login, X-Robots-Tag noindex, security headers.
One-time server setup (deliver as scripts under deploy/scripts/ and a runbook docs/DEPLOY-TO-VPS.md that I run as root once, in order):
1. 2 GB swap file, vm.swappiness=10.
2. Create `deploy` user with SSH key; after I confirm key login works, disable root login and password auth. firewalld: ssh, http, https only. SELinux: chcon -R -t httpd_sys_content_t /var/www/toolsflash and setsebool -P httpd_can_network_connect 1.
3. Install Nginx, Node LTS, PM2 (`pm2 startup systemd` and `pm2 save` so services survive reboot), PostgreSQL, certbot.
4. PostgreSQL: initdb, enable service, fix pg_hba.conf auth method, create production role/database via database/init-production.sql (password typed by me), conservative memory (shared_buffers about 128-192MB, max_connections 20).
5. Directus: install under /opt/toolsflash, create production .env on the server (never in git), `directus bootstrap`, `directus schema apply --dry-run ./snapshot.yaml`, then `--yes`, start with PM2, put Nginx in front, certbot for admin.toolsflash.org.
6. Site: Nginx server block for toolsflash.org and www (redirect to the canonical host, http to https), static root /var/www/toolsflash/html, long cache for hashed assets, gzip/brotli, 404 page, HTTPS via certbot. With Cloudflare proxy use SSL mode Full (strict).
7. Daily backup: pg_dump -Fc to a local folder plus copy off-server (Cloudflare R2 or another provider), 30-day retention, weekly copy of uploads; document restore and test one restore on toolsflash_test.
8. Log rotation for Nginx/PM2; `pm2 monit` and `free -m` checks; uptime monitor suggestion.
GitHub Actions (.github/workflows/deploy.yml): on push to main: install, test, build Astro on the GitHub runner (NEVER on the VPS), upload to the VPS over SSH as `deploy` using secrets (VPS_HOST, VPS_USER, VPS_SSH_KEY, VPS_PORT), reload Nginx/PM2, run a health check, keep the previous release for rollback (releases/ with a `current` symlink). Apply Directus snapshot changes only via a manual documented step after a backup.
Provide deploy/scripts/check-live.sh that prints PASS/FAIL for: PostgreSQL running, Nginx running, Directus in PM2, Directus /server/health, key public URLs return 200 (home, About, a tool, /blog), admin reachable, PostgreSQL not listening publicly, plus RAM used/total.
Access: if I give SSH access to the `deploy` user, run the deployment step by step and report each result; otherwise produce the exact commands and wait. Never request or store the root password.
After going live verify and report: https://toolsflash.org loads over HTTPS with a valid certificate; all published tools work; /blog works (or is correctly hidden/noindex while empty); admin login works; a test post published appears within the cache window and is then deleted; robots.txt and sitemap reachable; headers and caching correct; firewall shows only 22/80/443; PostgreSQL unreachable from outside; services come back after a reboot.

## PART 14. Scalability and performance plan
- Tools run in the browser so tool traffic costs almost no server resources; keep it that way. Static assets and pages cached at the Cloudflare edge; blog HTML cached with purge-on-publish.
- Keep Astro and Directus stateless so they can move to separate servers; store uploads on Cloudflare R2 when disk or bandwidth grows; add Redis for Directus cache only after upgrading RAM.
- Limit API page sizes, select only needed fields, rely on the Part 11 indexes.
- docs/SCALING.md: 2 GB (now), 4 GB (add Gotenberg for Word/Excel/PowerPoint conversions with a queue and auto-delete of temp files), then separate DB and app servers.
- Monitoring notes: memory, disk and backup-success alerts.

## PART 15. Git and GitHub (frontend + backend + SQL)
- .gitignore: node_modules, dist, .astro, .env, .env.* (keep .env.example), directus/uploads, *.dump, data SQL backups, logs, SSH keys, OS files. Scan the tree and history for secrets before every push.
- Small logical commits (database SQL/schema, Directus backend + snapshot, blog integration, SEO/content, tools by wave, deploy scripts and workflow, docs).
- Push everything (frontend, Directus config, SQL files, snapshot, deploy scripts, docs) to https://github.com/itskhizar/toolsflash.git on main after asking me to confirm. Never force-push; if rejected, explain the options.
- Recommend branch protection and Dependabot; keep package-lock.json committed.

## PART 16. Final acceptance and report
- [ ] Local: PostgreSQL database exists, Directus connected, tables visible in pgAdmin, snapshot and SQL files committed, fresh-clone test passes.
- [ ] Part 0 audit fixes done: video downloader gone (410), no tool counts, risky tools unpublished, AI tools handled safely, broken tools fixed or hidden.
- [ ] Blog authoring works like WordPress: keyword-targeted article with all fields, checklist warnings, scheduling, publishing, correct SEO tags and JSON-LD, appears in sitemap/RSS, cache purge works; drafts are not public.
- [ ] All completed-wave tools work and were tested; unfinished tools are not published.
- [ ] Lighthouse and Part 8 gates pass or deviations explained.
- [ ] Code pushed to GitHub (commit hashes listed), no secrets in history.
- [ ] Production live and verified (Part 13), backups and restore tested, firewall and SSH hardened, check-live.sh all PASS.
Final report lists: what is complete, what is deferred (server-side Word/Excel/PowerPoint conversion, currency API, audio/video wave if unfinished), exact commands for local run and production maintenance, credentials locations (never print secrets), and my manual steps (review drafts, Search Console, AdSense application when ready).

## PART 17. Ranking strategy built into the product (do all of it)
Honest context: nobody can guarantee a top position. Short head terms such as "pdf to word" or "merge pdf" are dominated by very large sites; ToolsFlash wins by being the best, fastest and clearest answer for specific searches and by building authority over time. Implement:
1. Search-intent pages: one working tool per intent with the primary keyword in H1, title, URL and first sentence; synonyms and long-tail phrasing in the copy (for example "compress image to 200kb", "heic to jpg on windows", "iphone photo to jpg", "text to pdf online", "merge pdf files free").
2. Best-in-class tool UX: instant result, no signup, no watermark, no upload for browser tools, batch + ZIP, clear errors, mobile friendly. Time-to-first-result is a ranking and retention advantage.
3. Hub pages for each category that interlink all tools and guides; "Related tools" blocks that chain common workflows (HEIC to JPG -> Compress Image -> JPG to PDF).
4. Guides targeting questions around each tool, with real screenshots/diagrams (own images, alt text, WebP) and FAQ markup only where visible.
5. Freshness: visible "last updated" dates, accurate limits and format notes, update tool pages when libraries or behaviours change.
6. Structured data for rich results (WebApplication, FAQPage, HowTo, BreadcrumbList, Article) validated with the Rich Results Test.
7. Core Web Vitals discipline (LCP <= 2.5s, INP < 200ms, CLS < 0.1 mobile) as a hard gate.
8. Indexing hygiene: clean sitemaps with lastmod, no duplicate or parameter URLs, proper canonicals, 301/410 handling, no thin pages, noindex for search/utility pages.
9. Off-site plan written to docs/GROWTH-PLAN.md: Search Console and Bing setup, submit sitemaps, a short list of legitimate backlink ideas (tool directories, student/developer communities, helpful guest guides, shareable resources), a monthly routine to review queries, CTR, indexing and Core Web Vitals, and rules to avoid link schemes, spam and copied content.
10. Monetization after approval: enable ads via env flag, keep layout stable, test RPM by page type, add higher-value calculators and guides over time.
Do not promise rankings in the UI or docs.
