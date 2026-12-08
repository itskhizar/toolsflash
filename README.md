# ToolsFlash (`toolsflash.org`)

Free, fast, privacy-first browser multi-tool website built with **Astro + TypeScript + Tailwind CSS**, paired with a **Directus + PostgreSQL** SEO blog (abstracted in `src/lib/content.ts`), **Nodemailer SMTP** contact delivery, Light/Dark mode, instant `/` & `Ctrl+K` tool search, Google AdSense consent controls (`PUBLIC_ADS_ENABLED=false` by default), and AlmaLinux VPS CI/CD deployment with automatic rollback.

Every file utility runs **100% locally inside the visitor's browser**—no user files are ever uploaded to ToolsFlash servers.

## Key Capabilities

- **87 Browser-Only Tools Across 7 Categories** (47 **Live** + 40 **Built & Tested as `planned`** for Google Helpful Content–safe phased publishing):
  - **PDF Tools (`/pdf-tools`)**: Merge, Split, Compress, Rotate, Delete Pages, eSign, JPG/PNG to PDF, PDF to JPG, PDF to Word, Word to PDF, Resume Builder, Invoice Generator — plus built `planned` tools: Rearrange, Crop, Page Numbers, Watermark, Protect, Unlock (known password), PDF to PNG, Extract Images.
  - **Image Tools (`/image-tools`)**: Compress, Resize, Crop, Image Converter, HEIC to JPG, SVG to PNG, EXIF Metadata Viewer & Stripper, Background Remover — plus built `planned` tools: Flip/Rotate, Grayscale, Border, Round Crop, Text on Image, Combine, Split Grid, Photo Collage, Pixelate, WebP/PNG/JPG/TIFF/AVIF/GIF dedicated converters.
  - **Video & Audio (`/video-tools`)** *(single-threaded `ffmpeg.wasm` with 50 MB mobile warning & 200 MB cap, no COOP/COEP required so AdSense works cleanly)*: Video Converter (MOV/AVI/MKV/WebM/MP4), MP4 to MP3, Compress Video, Video to GIF/WebP — plus built `planned` tools: Extract Audio, Trim, Mute, Resize, Audio Converter (M4A/AAC/OGG/WAV/MP3), MP4 to WAV/OGG.
  - **Text Tools (`/text-tools`)**: Word Counter, Text Case Converter, Text Diff, Remove Duplicate Lines, Text to PDF, OCR (Image to Text) — plus built `planned` tools: Lorem Ipsum, Find & Replace, Slug Generator.
  - **Calculators (`/calculators`)**: Loan & EMI, Percentage, GPA, Date Difference, BMI, Age, Currency Converter, Unit Converter.
  - **Developer Tools (`/developer-tools`)**: JSON Formatter, CSV to JSON, Regex Tester, Base64, Password Generator, QR Code Generator — plus built `planned` tools: URL Encode/Decode, Hash Generator (MD5/SHA), UUID v4/v7, Color Converter & WCAG Contrast, JSON to XML, XML to JSON, XML to CSV.
  - **Data & Spreadsheet (`/data-tools`)** *(SheetJS + PapaParse)*: CSV to Excel, Excel to CSV, Split CSV — plus built `planned` tool: Split Excel. *(Excel to PDF is intentionally deferred to a later release.)*
- **Single Typed Registry & Clean URLs**:
  - `src/data/tools.ts` is the single source of truth (`slug`, `category`, `status: 'live' | 'planned'`, `tier: 'free' | 'premium'`, `library`, `applicationCategory`, `howTo`, `whyUse`, `tips`, `privacyNote`, `limitations`, `faq`, `related`).
  - Category-scoped URLs: `/<category>/<slug>` (e.g. `/pdf-tools/merge-pdf`, `/image-tools/compress-image`, `/video-tools/video-converter`, `/data-tools/csv-to-excel`).
  - Automatic HTTP **301 permanent redirects** from all legacy flat URLs (e.g. `/merge-pdf` → `/pdf-tools/merge-pdf`, `/privacy` → `/privacy-policy`), and HTTP **410 Gone** for permanently retired disallowed routes.
  - Only `status: 'live'` tools are routed, included in `/sitemap-pages.xml`, searchable, or linked internally.
- **SEO & AdSense First**:
  - Main content first: Breadcrumb → H1 → Tool workspace immediately above the fold, zero ads above the tool.
  - Fixed `min-height` ad containers below the tool/result area (`AdSlot.astro`) with IntersectionObserver lazy loading when `PUBLIC_ADS_ENABLED=true`.
  - Auto-generated JSON-LD (`WebApplication`, `BreadcrumbList`, `HowTo`, `FAQPage`, `Organization`, `WebSite`, `ItemList`) with zero fake `aggregateRating`/`review` and single-switch toggles in `src/config/features.ts`.
  - Feature flags (`src/config/features.ts`) + placeholder `/pricing` route (`noindex`) ready for future paid features.
- **SMTP Email Sending (Nodemailer)**:
  - `src/lib/server/mailer.ts` provides standard SMTP email delivery (Node.js equivalent of PHP Composer + PHPMailer/SMTP) for `/contact` → `/api/contact`.
  - Works with Gmail App Passwords (`smtp.gmail.com:587`), Brevo, Zoho, Postmark, or any SMTP relay, alongside optional Directus inbox storage.

## Local Setup

```bash
npm install
cp .env.example .env
# Edit .env with your SMTP credentials (e.g. Gmail App Password) and optional Directus settings
npm run dev
```

Open `http://localhost:4321`.

### Configuring SMTP Email Delivery

Set the following variables in `.env` (both locally and in `/var/www/toolsflash/.env` on your VPS):

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=azamwaseem44@gmail.com
SMTP_PASS=your-16-char-gmail-app-password
SMTP_FROM="ToolsFlash" <azamwaseem44@gmail.com>
CONTACT_TO_EMAIL=azamwaseem44@gmail.com
SMTP_SEND_AUTOREPLY=false
```

> For Gmail, enable 2-Step Verification and generate an **App Password** under Google Account → Security → App Passwords.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Astro dev server (`http://localhost:4321`) |
| `npm run build` | Build static tool pages (`dist/client`) + Node SSR server (`dist/server/entry.mjs`) |
| `npm start` | Start production Node server (`node ./dist/server/entry.mjs`) |
| `npm test` | Run Vitest unit tests (all tool logic, SEO registry checks, SMTP mailer, auth) |
| `npm run test:e2e` | Run Playwright smoke tests across every live route, JSON-LD schema, 301 redirect, and 404/410 check |
| `npm run typecheck` | Run `astro check && tsc --noEmit` |
| `npm run lint` | Run ESLint across `.ts`, `.tsx`, and `.astro` |
| `npm run format` | Format codebase with Prettier |

## Adding or Promoting a Tool

### Promote a Built `planned` Tool to `live` (1-Line Change)
1. Review and refine the tool's original copy in `src/tools/<slug>/config.ts`.
2. Change `status: 'planned'` to `status: 'live'`.
3. Run `npm test && npm run typecheck && npm run build && npm run test:e2e`.
   The tool automatically gets pre-rendered at `/<category>/<slug>`, added to its category hub, `/tools`, `/search-index.json`, `/sitemap-pages.xml`, and legacy `/<slug>` 301 redirect map.

### Add a Brand-New Tool
1. Create `src/tools/<slug>/config.ts`, `logic.ts`, and `<ToolName>.tsx`.
2. Register the config in `src/data/tools.ts` and import/render the island in `src/pages/[category]/[tool].astro`.
3. Add unit tests in `tests/` and verify with `npm test && npm run lint && npm run typecheck && npm run build`.

## Deployment (GitHub Actions → AlmaLinux VPS)

Pushing to `main` runs `.github/workflows/deploy.yml`:
1. `npm ci` → `npm run typecheck` → `npm run lint` → `npm test` → `npm run build`.
2. Verifies built static routes (`/pdf-tools/merge-pdf`, `/video-tools/video-converter`, `/data-tools/csv-to-excel`), verifies planned tools are excluded, and tests HTTP `301` redirect on legacy `/merge-pdf`.
3. When `vars.ENABLE_VPS_DEPLOY == 'true'`, backs up `/var/www/toolsflash/dist` to `dist.prev`, syncs the new build over SSH/`rsync`, reloads PM2 (`toolsflash-web`), runs a post-deploy health check, and automatically rolls back to `dist.prev` if the health check fails.

See [docs/TOOLS-ROADMAP.md](docs/TOOLS-ROADMAP.md) for the complete 87-tool status checklist and [docs/RUNBOOK.md](docs/RUNBOOK.md) for VPS operations.
