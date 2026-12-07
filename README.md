# ToolsFlash (`toolsflash.org`)

Free, fast, privacy-first browser multi-tool website paired with an SEO-optimized **Blog** (Directus + PostgreSQL production backend, plus built-in PostgreSQL/SQLite CMS option), Light-first theme with dark toggle, instant `/` & `Ctrl+K` tool search, Google Images SEO, AdSense-ready consent controls (`PUBLIC_ADS_ENABLED=false` by default), and low-memory 2 GB VPS deployment configs.

Every browser file utility runs **locally inside the visitor's browser**—no files are uploaded to ToolsFlash servers.

## Key Capabilities

- **Browser-Side Utilities**: PDF tools (`/pdf-tools`), Image tools (`/image-tools`), Text & OCR (`/text-tools`), QR Code tools (`/qr-tools`), Finance & Everyday Calculators (`/calculators`), and Developer & Security tools (`/developer-tools`), all statically pre-rendered so Nginx serves them with zero Node memory.
- **Instant Discovery**: Build-time JSON search index (`/search-index.json`) with fuzzy & synonym matching (`/` or `Ctrl+K`), neutral search placeholder, category hubs, and zero tool-count clutter.
- **Blog Module (`/blog`)**:
  - Clean routes: `/blog`, `/blog/page/[page]`, `/blog/[slug]`, `/blog/category/[slug]`, `/blog/author/[slug]`, `/rss.xml`, `/sitemap-index.xml`, `/sitemap-pages.xml`, `/sitemap-blog.xml`, and `/sitemap-images.xml`.
  - Directus 11 schema snapshot (`directus/schema-snapshot.yaml`) + automated role/policy/webhook/draft-seed script (`directus/setup-roles-and-seed.mjs`).
  - Built-in CMS fallback (`/admin`) with TOTP 2FA support, required `cover_alt` validation, HTML sanitization, external `rel="noopener noreferrer"` enforcement, and Cloudflare cache purge on publish.
  - Seeds **3 sample posts strictly as `draft`**—never auto-publishes filler articles.
- **AdSense Readiness**:
  - Complete About (`/about`), working Contact form (`/contact` + `/api/contact`), Privacy Policy (`/privacy-policy` with Google/third-party cookie & opt-out disclosures), Terms (`/terms`), Cookie Policy (`/cookie-policy`), and Disclaimer/DMCA (`/disclaimer`).
  - Ads disabled by default via `PUBLIC_ADS_ENABLED=false`; env-driven `/ads.txt`; Google Consent Mode v2 cookie banner; zero ads on 404, empty, contact, or admin pages.
- **Image SEO for Google Images**:
  - Real `<img>` tags with descriptive WebP filenames, required `cover_alt`, explicit `width`/`height`, responsive `srcset`/`sizes`, `fetchpriority="high"` on LCP images, `BlogPosting` JSON-LD with multi-ratio images (16:9, 4:3, 1:1), upload-time optimizer (`deploy/scripts/optimize-images.mjs`), and `/sitemap-images.xml`.
- **Low-Memory 2 GB VPS Ready (`deploy/`)**:
  - Native PostgreSQL snippet (`shared_buffers=128MB`, `max_connections=20`, localhost-only), Directus PM2 + memory-pressure caps (no Redis), Nginx static serving + `proxy_cache` + rate limiting + CSP headers, 2 GB swap script, daily `pg_dump` backup script with 30-day retention, and GitHub Actions CI/CD with Lighthouse CI.

## Local Quick Start

```bash
npm install
cp .env.example .env
# Edit .env and set ADMIN_EMAIL, a strong 16+ char ADMIN_PASSWORD, and ADMIN_SECRET
npm run dev
```

Open `http://localhost:4321` in your browser.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Astro dev server (`http://localhost:4321`) |
| `npm run build` | Build static tool pages + Node SSR blog server into `dist/` |
| `npm start` | Start production Node server (`node ./dist/server/entry.mjs`) |
| `npm test` | Run Vitest unit tests (tool logic, HTML sanitizer, TOTP 2FA, auth) |
| `npm run typecheck` | Run `astro check && tsc --noEmit` |
| `npm run lint` | Run ESLint across `.ts`, `.tsx`, and `.astro` |

## Documentation

| Guide | Purpose |
|---|---|
| [docs/ADMIN.md](docs/ADMIN.md) | Admin login, password setup, enabling 2FA, writing & publishing blog posts, cover image alt text, scheduling, and cache purge |
| [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md) | Editorial standards (800+ words, original experience, 20-post AdSense community target, starter post ideas) |
| [docs/SEO-CHECKLIST.md](docs/SEO-CHECKLIST.md) | Google Search Console, Bing Webmaster Tools, sitemaps, Rich Results validation, Google Images, and post-launch roadmap |
| [docs/RUNBOOK.md](docs/RUNBOOK.md) | AlmaLinux 9 2 GB VPS operations, measured RAM tracking, restarts, backups, restores, and troubleshooting |
| [docs/LEGAL-REVIEW.md](docs/LEGAL-REVIEW.md) | Jurisdiction review checklist for About, Contact, Privacy Policy, Terms, Cookie Policy, and Disclaimer |
| [deploy/SECURITY-CHECKLIST.md](deploy/SECURITY-CHECKLIST.md) | Firewalld, SSH hardening, localhost-only bindings, Cloudflare SSL Full (strict), and Zero Trust Access |
