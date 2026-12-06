# ToolsFlash - Project Documentation (for AI coding agent)

Domain: toolsflash.org
Repository: https://github.com/itskhizar/toolsflash.git (branch: main)
Owner: itskhizar

## 1. Purpose

ToolsFlash is a free multi-tool website for daily use (PDF, image, text, QR and calculator tools) plus a blog managed from an admin dashboard. Goals:

- High organic SEO traffic (one clean, fast page per tool and per search intent).
- AdSense monetization with a good RPM (calculators/finance tools added later).
- Long-term scalability: adding a tool = adding one folder, with no changes to the core.
- Low server cost: tools run **in the visitor's browser**, so files are never uploaded.

### Out of scope (do NOT build)
- Video/audio downloaders for YouTube or other streaming sites (violates Google publisher policies and risks AdSense ban).
- Any tool that circumvents DRM or copyright protections.

## 2. Tech Stack

| Area | Technology |
|---|---|
| Framework | Astro (latest stable) |
| UI islands | React + TypeScript |
| Styling | Tailwind CSS |
| PDF tools | pdf-lib (merge/split/images to PDF), pdfjs-dist (preview/extract), jsPDF (text to PDF) |
| Image tools | browser-image-compression |
| QR | qrcode (npm) |
| Later | tesseract.js (OCR), ffmpeg.wasm (audio/video, lazy-loaded) |
| Blog admin | Directus (self-hosted) |
| Database | PostgreSQL |
| Server | Nginx + PM2 on AlmaLinux 9 VPS (2 GB RAM, 40 GB disk) |
| CDN | Cloudflare |
| CI/CD | GitHub Actions (build outside the VPS) |
| Later backend | Gotenberg (LibreOffice) for PDF to Word / Word to PDF |

## 3. Architecture

Two independent halves:

1. **Tools half**: Astro serves static SEO HTML. A React island (`client:load` or `client:visible`) runs the tool in the browser. No database, no API calls to our server.
2. **Blog half**: Editors use Directus -> data stored in PostgreSQL -> Astro blog routes fetch posts from the Directus REST API -> Cloudflare caches the HTML.

Rules:
- Tool pages are static (pre-rendered at build).
- Blog pages are server-rendered (Astro Node adapter, `output: 'hybrid'` or per-page `prerender = false`) and cached by Cloudflare. Fallback option: webhook-triggered static rebuild via GitHub Actions.
- Never build the site on the VPS (RAM limit); build in CI or locally.
- Heavy libraries (ffmpeg.wasm, tesseract) load only after the user starts the tool.

## 4. Repository Structure

```
toolsflash/
  README.md
  PROJECT.md                 (this file)
  package.json
  astro.config.mjs
  tailwind.config.mjs
  tsconfig.json
  .env.example
  .github/workflows/deploy.yml
  public/                    (favicon, robots.txt, og images)
  src/
    components/
      shared/
        Header.astro
        Footer.astro
        Seo.astro            (title, meta, canonical, OG, JSON-LD)
        AdSlot.astro         (fixed-height reserved ad container)
        Breadcrumbs.astro
        ToolCard.astro
        RelatedTools.astro
        Faq.astro
      tool-ui/               (React)
        Dropzone.tsx
        FileList.tsx
        ProgressBar.tsx
        DownloadButton.tsx
        ErrorMessage.tsx
    layouts/
      BaseLayout.astro
      ToolLayout.astro
      BlogLayout.astro
    lib/
      tools-registry.ts      (list of all tools)
      directus.ts            (API client for blog)
      seo.ts
      download.ts            (blob -> file download helper)
    tools/
      merge-pdf/{config.ts, logic.ts, MergePdf.tsx}
      split-pdf/{config.ts, logic.ts, SplitPdf.tsx}
      jpg-to-pdf/{config.ts, logic.ts, JpgToPdf.tsx}
      compress-image/{config.ts, logic.ts, CompressImage.tsx}
      qr-code-generator/{config.ts, logic.ts, QrCodeGenerator.tsx}
      text-to-pdf/{config.ts, logic.ts, TextToPdf.tsx}
    pages/
      index.astro
      tools/index.astro      (all tools by category)
      [tool].astro           (one dynamic template -> /merge-pdf etc.)
      category/[category].astro
      blog/index.astro
      blog/[slug].astro
      blog/category/[slug].astro
      about.astro
      privacy-policy.astro
      terms.astro
      contact.astro
      rss.xml.ts
      404.astro
    styles/global.css
```

## 5. Tool System (core pattern)

Every tool = 3 files in `src/tools/<slug>/`.

### 5.1 config.ts
```ts
export interface ToolConfig {
  slug: string;              // URL: /merge-pdf
  name: string;
  category: 'pdf' | 'image' | 'text' | 'qr' | 'calculator' | 'developer';
  seoTitle: string;          // <= 60 chars
  seoDescription: string;    // <= 155 chars
  h1: string;
  intro: string;
  howTo: string[];           // 3-5 steps (HowTo schema)
  faq: { q: string; a: string }[];  // 4-6 items (FAQPage schema)
  related: string[];         // slugs
  keywords: string[];
}
```

### 5.2 logic.ts
Pure functions (files/strings in -> Blob/bytes out). No DOM, so they are unit-testable.

### 5.3 Component (React island)
Uses shared tool-ui components: Dropzone -> options -> Process -> ProgressBar -> DownloadButton. Heavy work in a Web Worker where possible. Show clear errors for oversized/corrupt files (soft limit warning ~100 MB).

### 5.4 Registry
`src/lib/tools-registry.ts` imports every config and island component. `[tool].astro` uses `getStaticPaths()` over the registry and renders:

```astro
<ToolLayout config={config}>
  <Component client:load />
</ToolLayout>
```

Adding a tool = create folder + add one line in the registry. Sitemap, category pages, related links and schema update automatically.

### 5.5 Example logic (text to PDF)
```ts
import { jsPDF } from 'jspdf';
export function textToPdf(text: string): Blob {
  const doc = new jsPDF();
  const lines = doc.splitTextToSize(text, 180);
  doc.text(lines, 15, 20);   // TODO: paginate long text, embed Unicode font
  return doc.output('blob');
}
```

### 5.6 Download helper
```ts
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
```

## 6. Phase 1 Tools (build these first)

1. Merge PDF (pdf-lib): reorder files, merge into one PDF.
2. Split PDF (pdf-lib): by page range / extract pages.
3. JPG to PDF (pdf-lib): multiple images -> one PDF, page size and margin options.
4. Compress Image (browser-image-compression): quality slider, max size, JPEG/PNG/WebP, Web Worker.
5. QR Code Generator (qrcode): text/URL, size, colors, PNG download.
6. Text to PDF (jsPDF): bonus tool, as an extra example.

Each page must contain: H1, short intro, the tool, how-to steps, FAQ, related tools, and 300+ words of useful unique text.

## 7. SEO Requirements

- One URL per tool; clean slugs (`/compress-pdf`, `/heic-to-jpg`).
- Unique title/description per page; canonical URL; Open Graph tags.
- JSON-LD: `SoftwareApplication`, `FAQPage`, `HowTo`, `BreadcrumbList`; blog uses `Article`.
- `sitemap.xml` (use `@astrojs/sitemap`), `robots.txt`, RSS for blog.
- Core Web Vitals targets: LCP <= 2.5s, INP < 200ms, CLS < 0.1.
- Reserve ad slot heights to prevent layout shift; load ad script after first paint.
- Internal linking: category pages, related tools, blog-to-tool links.
- Future: i18n with `/es/`, `/pt/`, etc. and hreflang. Keep content in data files to allow translation.
- Future programmatic pages from templates (e.g. `/convert/{from}-to-{to}`), each with unique text.

## 8. Blog + Dashboard (Directus + PostgreSQL)

### 8.1 Collections
**posts**: id, title, slug (unique), excerpt, content (rich text/markdown), cover_image (file), category (M2O), tags (M2M or JSON), author (M2O), seo_title, seo_description, status (draft | scheduled | published), publish_date, updated_at.
**categories**: id, name, slug, description.
**authors**: id, name, bio, avatar.

### 8.2 Roles
- Admin: full access.
- Editor: create/edit posts, upload media; no settings access.
- Public: read-only on published posts, categories, authors. No other access.

### 8.3 Astro integration
`src/lib/directus.ts` fetches via REST (`DIRECTUS_URL`, optional token). Routes:
- `/blog` (paginated), `/blog/[slug]`, `/blog/category/[slug]`, `/rss.xml`.
- Filter: `status = published AND publish_date <= now`.
- Send `Cache-Control: public, s-maxage=3600, stale-while-revalidate=86400` and purge the Cloudflare URL when a post changes (Directus Flow -> webhook -> Cloudflare purge API).
- Render Article JSON-LD, reading time, related posts, table of contents.

### 8.4 Blog content plan
~10 guides before AdSense application (e.g. how to merge PDFs, compress images for email, create QR codes, etc.), each linking to the relevant tool.

## 9. Environment Variables (.env.example)
```
PUBLIC_SITE_URL=https://toolsflash.org
DIRECTUS_URL=https://admin.toolsflash.org
DIRECTUS_TOKEN=
CLOUDFLARE_ZONE_ID=
CLOUDFLARE_API_TOKEN=
PUBLIC_ADSENSE_CLIENT=
PUBLIC_GA_ID=
```
Never commit real secrets.

## 10. Infrastructure and Deployment

### 10.1 VPS (AlmaLinux 9, 2 GB RAM)
1. Create a 2 GB swap file (currently only ~17 MB).
2. Install Nginx, Node.js LTS, PostgreSQL, PM2.
3. firewalld: open only 22, 80, 443; SSH key login only; disable root password login.
4. PostgreSQL: cap memory (e.g. `shared_buffers = 256MB`), daily `pg_dump` backups to off-server storage.
5. Directus on a subdomain (`admin.toolsflash.org`) via PM2 behind Nginx; restrict admin access.
6. Astro Node server (blog SSR) via PM2 on a local port; Nginx reverse proxy.
7. Cloudflare in front: proxied DNS, SSL Full (strict), cache static assets, cache blog HTML with purge-on-publish.

### 10.2 CI/CD
GitHub Actions: on push to `main` -> install -> build -> rsync/scp output to VPS -> `pm2 reload`. The VPS never runs `astro build`.

### 10.3 Estimated RAM budget (verify after setup)
Linux+Nginx 200-300 MB; PostgreSQL 250-350 MB; Directus 300-500 MB; Astro Node 150-250 MB. Upgrade to 4 GB before adding Gotenberg.

## 11. Legal and AdSense Readiness

Pages required before applying: About, Privacy Policy, Terms, Contact. Add cookie/consent banner for EU/UK traffic. Make a clear statement that browser tools do not upload files. Have 10+ original guides and 15-20 working tools. Ads placed around, not over, tool controls.

## 12. Roadmap

1. Astro + Tailwind + React setup, layouts, shared components, tool template/registry.
2. Phase 1 tools (section 6).
3. PostgreSQL + Directus + collections + roles.
4. Blog routes, RSS, sitemap, schema.
5. Cloudflare rules; About/Privacy/Terms/Contact.
6. 10 guides -> apply for AdSense.
7. Weekly new tools -> calculators (percentage, age, EMI/loan, BMI, currency, unit) -> Gotenberg for PDF to Word / Word to PDF (queue, auto-delete files after ~1 hour, size limits).
8. Later: more languages, premium tier (large files, batch, no ads) with Paddle/Lemon Squeezy.

## 13. Coding Standards for the Agent

- TypeScript strict mode; ESLint + Prettier.
- Mobile-first, accessible (labels, keyboard support, contrast).
- No file uploads to our server for browser tools; process locally.
- Every tool must have: config, pure logic, component, error handling, tests for logic where practical.
- Keep JS bundles small; lazy-load heavy libs.
- Commit small and often with clear messages.

## 14. Agent Task List (start here)

1. Initialize Astro (TypeScript strict) in the repo root; add React, Tailwind, sitemap integrations.
2. Build BaseLayout, ToolLayout, Header, Footer, Seo, AdSlot, Faq, RelatedTools, Breadcrumbs.
3. Build tool-ui shared React components.
4. Implement registry and `[tool].astro` dynamic page with JSON-LD.
5. Implement Merge PDF fully as the reference tool; then Split PDF, JPG to PDF, Compress Image, QR Code, Text to PDF.
6. Build home page, `/tools`, category pages, 404, legal pages (placeholder text to be reviewed).
7. Add `docker-compose.yml` (or setup scripts) for local PostgreSQL + Directus; define collections in a schema snapshot.
8. Build blog routes and the Directus client; add RSS.
9. Add GitHub Actions deploy workflow and a `docs/DEPLOYMENT.md` for the VPS steps.
10. Write README with setup/run instructions.

## 15. Git Setup (run once in project root)
```
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/itskhizar/toolsflash.git
git push -u origin main
```
Add `.gitignore` (node_modules, dist, .env, .astro) before the first commit.
