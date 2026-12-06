# ToolsFlash (`toolsflash.org`)

Fast, free, privacy-first multi-tool web application (**28 browser-side Phase 1 & Phase 2 tools**) paired with a built-in **Blog Admin Dashboard (`/admin`)**, **PostgreSQL / SQLite CMS backend**, optional **Directus** support, **Light & Dark Mode**, and **Cloudflare cache purge**.

All browser utilities run **100% locally in the visitor's browser**—no files are ever uploaded to a server.

## Included Tools (28 Total)

### Phase 1 — PDF, Image & Quick Utilities (17 Tools)
| Category | Tool | Route |
|---|---|---|
| PDF | Compress PDF | `/compress-pdf` |
| PDF | Merge PDF | `/merge-pdf` |
| PDF | Split PDF | `/split-pdf` |
| PDF | PDF to Word (`.docx`) | `/pdf-to-word` |
| PDF | PDF to JPG / PNG (+ ZIP) | `/pdf-to-jpg` |
| PDF | JPG to PDF | `/jpg-to-pdf` |
| PDF | Word (`.docx`) to PDF | `/word-to-pdf` |
| Image | Compress Image (Web Worker) | `/compress-image` |
| Image | Image Converter (PNG/JPG/WebP) | `/image-converter` |
| Image | Resize Image | `/resize-image` |
| Image | HEIC to JPG (iPhone Photos) | `/heic-to-jpg` |
| Image | Background Remover (PNG) | `/background-remover` |
| QR | QR Code Generator (PNG & SVG) | `/qr-code-generator` |
| Text & OCR | OCR (Image to Text — Tesseract.js) | `/ocr-image-to-text` |
| Text & OCR | Word Counter & Keyword Density | `/word-counter` |
| Text & OCR | Text Case Converter | `/text-case-converter` |
| Text & OCR | Text to PDF | `/text-to-pdf` |

### Phase 2 — High-RPM Calculators, Developer & Document Builders (11 Tools)
| Category | Tool | Route |
|---|---|---|
| Calculators (Finance) | Loan & EMI Calculator (+ Amortization CSV) | `/loan-emi-calculator` |
| Calculators (Finance) | Percentage Calculator | `/percentage-calculator` |
| Calculators (Finance) | Live Currency Converter | `/currency-converter` |
| Calculators | BMI Calculator (US Imperial & Metric) | `/bmi-calculator` |
| Calculators | Exact Age Calculator | `/age-calculator` |
| Calculators | Unit Converter (7 Categories) | `/unit-converter` |
| Developer | JSON Formatter & Validator | `/json-formatter` |
| Developer | Base64 Encoder / Decoder (UTF-8 & Files) | `/base64-encoder-decoder` |
| Developer | Cryptographic Password Generator | `/password-generator` |
| Document Builders | ATS Resume Builder (PDF Export) | `/resume-builder` |
| Document Builders | PDF Invoice Generator (Multi-Currency) | `/invoice-generator` |

## Blog Backend & Admin Dashboard (`/admin`)

- **Zero-config local database**: Uses Node's built-in `node:sqlite` (`data/toolsflash.db`) automatically when `DATABASE_URL` is unset, pre-seeded with **10 original SEO guides**, categories, authors, and default Admin/Editor roles.
- **Production PostgreSQL**: Set `DATABASE_URL=postgresql://...` in `.env` on your VPS—tables (`users`, `categories`, `authors`, `posts`) auto-migrate on startup.
- **Role-Based Access Control (RBAC)**:
  - **Admin**: Full access (posts, categories, authors, media uploads, user management, Cloudflare edge cache purge).
  - **Editor**: Create/edit posts and upload cover images; no user management or Cloudflare settings access.
  - **Public**: Read-only access to published posts (`status = 'published' AND publish_date <= now`) via `/blog`, `/blog/[slug]`, `/blog/category/[slug]`, `/rss.xml`, and `/api/blog/posts`.
- **Optional Directus CMS**: `docker-compose.yml` and `directus/schema-snapshot.yaml` are also included. Set `BLOG_SOURCE=directus` and `DIRECTUS_URL` to switch to Directus anytime.

### Default Local Dev Accounts (`/admin`)
- **Admin**: `admin@toolsflash.org` / `ToolsFlash2026!`
- **Editor**: `editor@toolsflash.org` / `Editor2026!`
*(Override via `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `EDITOR_PASSWORD`, and `ADMIN_SECRET` in `.env` before deploying to production.)*

## Getting Started Locally

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:4321` in your browser (or `http://localhost:4321/admin` for the Blog CMS).

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Astro dev server (`http://localhost:4321`) |
| `npm run build` | Build production static pages + Node SSR server into `dist/` |
| `npm start` | Run the production Node server (`node ./dist/server/entry.mjs`) |
| `npm test` | Run Vitest unit tests across tool logic & backend auth |
| `npm run typecheck` | Run `astro check` and `tsc --noEmit` |
| `npm run lint` | Run ESLint across `.ts`, `.tsx`, and `.astro` files |

## VPS Production Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the complete AlmaLinux 9 (2 GB RAM) VPS setup guide, Nginx reverse proxy, PostgreSQL tuning, Cloudflare cache rules, and GitHub Actions CI/CD (`.github/workflows/deploy.yml`).
