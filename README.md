# ToolsFlash (`toolsflash.org`)

Free, fast, privacy-first browser multi-tool website and SEO blog platform built with **Astro + TypeScript + Tailwind CSS + PostgreSQL**.

Every file utility runs **100% locally inside the visitor's browser** — user PDFs, images, videos, and spreadsheets are never uploaded to ToolsFlash servers.

## Key Capabilities

- **87 Browser-Only Tools Across 7 Categories** (47 **Live** + 40 **Built & Tested as `planned`** for Google Helpful Content–compliant phased publishing):
  - **PDF Tools (`/pdf-tools`)**: Merge, Split, Compress, Rotate, Delete Pages, eSign, JPG/PNG to PDF, PDF to JPG, PDF to Word, Word to PDF, Resume Builder, Invoice Generator *(+ built planned tools: Rearrange, Crop, Page Numbers, Watermark, Protect, Unlock, PDF to PNG, Extract Images)*.
  - **Image Tools (`/image-tools`)**: Compress, Resize, Crop, Image Converter, HEIC to JPG, SVG to PNG, EXIF Metadata Viewer & Stripper, Background Remover *(+ built planned tools: Flip, Grayscale, Border, Round Crop, Text on Image, Combine, Split, Collage, Pixelate, format converters)*.
  - **Video & Audio (`/video-tools`)** *(single-threaded `ffmpeg.wasm`, AdSense-compatible without COOP/COEP)*: Video Converter, MP4 to MP3, Compress Video, Video to GIF/WebP *(+ built planned tools: Extract Audio, Trim, Mute, Resize, Audio Converter, MP4 to WAV/OGG)*.
  - **Text Tools (`/text-tools`)**: Word Counter, Text Case Converter, Text Diff, Remove Duplicate Lines, Text to PDF, OCR (Image to Text) *(+ built planned tools: Lorem Ipsum, Find & Replace, Slug Generator)*.
  - **Calculators (`/calculators`)**: Loan & EMI, Percentage, GPA, Date Difference, BMI, Age, Currency Converter, Unit Converter.
  - **Developer Tools (`/developer-tools`)**: JSON Formatter, CSV to JSON, Regex Tester, Base64, Password Generator, QR Code Generator *(+ built planned tools: URL Encode/Decode, Hash Generator, UUID, Color Converter, JSON/XML/CSV converters)*.
  - **File Tools (`/file-tools`)** *(SheetJS + PapaParse)*: CSV to Excel, Excel to CSV, Split CSV *(+ built planned tool: Split Excel)*.

- **PostgreSQL SEO Blog CMS & 2-Role RBAC Studio**:
  - Clean PostgreSQL backend (`database/blog-schema.sql`, `src/lib/server/cms-db.ts`) with automatic idempotent initialization via `npm run db:init`.
  - WordPress-style **Create/Edit Blog Studio** with Visual / HTML / Live Preview modes, 3 SEO starter templates, smart space/paste auto-splitting Tags, Secondary/LSI Keyword tracking, live Desktop & Mobile Google SERP Preview, real-time 14-point SEO & AdSense Score (0–100), Interactive `FAQPage` JSON-LD Builder, auto-WebP cover & inline image uploads, and 1-click ToolsFlash internal tool linking.
  - **2-Role RBAC (`admin` & `publisher`)** protected by salted `scrypt` password hashing, `HttpOnly` HMAC-SHA256 cookies, and login brute-force rate limiting.

- **Astro SEO, Core Web Vitals & AdSense Architecture**:
  - Single typed tool registry (`src/data/tools.ts`) driving pages, breadcrumbs, internal links, search index, and sitemaps.
  - Category-scoped URLs (`/<category>/<slug>`) with automatic HTTP 301 redirects from legacy flat paths and HTTP 410 Gone for retired paths.
  - Auto-generated JSON-LD (`WebApplication`, `BlogPosting`, `FAQPage`, `BreadcrumbList`, `HowTo`, `Organization`, `WebSite`, `ItemList`), Open Graph article metadata (`article:section`, `article:tag`), dynamic `/sitemap-index.xml`, `/sitemap-pages.xml`, `/sitemap-blog.xml`, `/sitemap-images.xml`, `/rss.xml`, and env-driven `/ads.txt`.
  - Main content above the fold, fixed `min-height` lazy-loaded AdSense containers (`PUBLIC_ADS_ENABLED=false` by default), and Google Consent Mode v2 banner.

- **Contact Form Delivery (SMTP + PostgreSQL Inbox)**:
  - Pooled Nodemailer SMTP (`src/lib/server/mailer.ts`) paired with PostgreSQL `contact_messages` inbox storage in the Admin Dashboard.

## Local Development Setup

```bash
npm install
cp .env.example .env
# Edit .env with your local PostgreSQL DATABASE_URL, ADMIN_SECRET, Admin/Publisher credentials, and optional SMTP settings
npm run db:init
npm run dev
```

Open `http://localhost:4321` for the public app and `http://localhost:4321/admin` (or `/login`) for the CMS studio.

> **Security Note**: Never commit `.env` or production credentials to version control. Configure all secrets privately in `.env` on the server or in GitHub Repository Secrets.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Astro dev server (`http://localhost:4321`) |
| `npm run db:init` | Create PostgreSQL database/tables and sync initial CMS roles from `.env` |
| `npm run test:smtp` | Verify SMTP authentication (`-- --send` sends a test email) |
| `npm run build` | Build static tool pages (`dist/client`) + Node SSR server (`dist/server/entry.mjs`) |
| `npm start` | Start production Node server (`node ./dist/server/entry.mjs`) |
| `npm test` | Run Vitest unit tests (tool logic, SEO analyzer, RBAC, mailer, schemas) |
| `npm run test:e2e` | Run Playwright smoke tests across live routes, schemas, and redirects |
| `npm run typecheck` | Run `astro check && tsc --noEmit` |
| `npm run lint` | Run ESLint across `.ts`, `.tsx`, and `.astro` |

## Deployment (GitHub Actions → VPS)

Pushing to `main` triggers `.github/workflows/deploy.yml`:
1. Runs `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.
2. Verifies built static routes, SSR endpoints, sitemaps, and HTTP `301` redirects.
3. When `vars.ENABLE_VPS_DEPLOY == 'true'`, backs up the previous release (`dist.prev`), syncs the build via SSH/`rsync`, runs `npm run db:init` if `DATABASE_URL` is configured, reloads PM2 (`toolsflash-web`), verifies `/api/health`, and automatically rolls back on failure.
