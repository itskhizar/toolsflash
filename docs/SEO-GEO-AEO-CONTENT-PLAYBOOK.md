# ToolsFlash SEO, GEO & AEO Content Engineering Playbook

This playbook documents the long-term organic growth system for **ToolsFlash (`https://toolsflash.org`)**, combining **Traditional SEO**, **GEO (Generative Engine Optimization)**, and **AEO (Answer Engine Optimization)**.

## 1. Strategic Growth Pillars

| Pillar | Primary Objective | Key Levers on `toolsflash.org` |
|---|---|---|
| **Technical SEO** | Clean crawlability, fast CWV, zero index bloat | Astro static + Node SSR, canonical URLs, `301` legacy redirects, dynamic `/sitemap-index.xml`, multi-ratio WebP images |
| **On-Page & Keyword SEO** | Push positions 11–100 into Top 10 | Intent-matched tool configs (`src/tools/*/config.ts`), 50–60 char titles, 120–155 char descriptions, hub-and-spoke internal links |
| **GEO (AI Search Visibility)** | Earn citations in ChatGPT, Perplexity, Claude & Google AI Overviews | `/llms.txt` direct-answer facts, explicit AI crawler rules in `public/robots.txt`, answer-first paragraphs, structured HTML tables |
| **AEO (Answer Engine Optimization)** | Win Featured Snippets & People Also Ask boxes | Concise `Quick answer` openings, numbered `<ol>` workflows, 5–6 `FAQPage` JSON-LD items per guide, exact metric tables |

## 2. Priority Daily-Demand Content Clusters

Focus editorial output on high-frequency daily utility tasks where ToolsFlash's **zero-upload, browser-only privacy** beats cloud incumbents (iLovePDF, Smallpdf, Adobe):

1. **PDF Optimization Cluster** (Flagship):
   - Hub tool: `/pdf-tools/compress-pdf`
   - Flagship guide: `/blog/how-to-compress-pdf-without-losing-quality`
   - Spokes: `/pdf-tools/merge-pdf`, `/pdf-tools/split-pdf`, `/pdf-tools/pdf-to-word`, `/pdf-tools/jpg-to-pdf`
2. **Career & Document Creation Cluster**:
   - Hub tools: `/pdf-tools/cv-builder`, `/pdf-tools/resume-builder`, `/pdf-tools/invoice-generator`
   - Flagship guide: `/blog/how-to-create-a-free-cv-online-with-photo`
3. **Image & Core Web Vitals Cluster**:
   - Hub tools: `/image-tools/compress-image`, `/image-tools/image-converter`, `/image-tools/heic-to-jpg`, `/image-tools/resize-image`
4. **Daily Calculators & Developer Utilities Cluster**:
   - Hub tools: `/calculators/salary-to-hourly-calculator`, `/calculators/loan-emi-calculator`, `/developer-tools/qr-code-generator`, `/developer-tools/json-formatter`

## 3. Semrush & Search Console Workflow

- **Semrush MCP**: When API units are active (`https://www.semrush.com/mcp-access`), run `organic_research -> resource_organic` for striking-distance keywords (positions 11–50), `keyword_research -> phrase_related` & `phrase_questions` for long-tail PAA topics, and `competitors_research -> domain_domains` for keyword gaps.
- **Google Search Console**: Review queries with high impressions and low CTR in positions 6–25; refresh titles, meta descriptions, and FAQ answers on the corresponding tool or blog page.

## 4. 95+ SEO/GEO Blog Engineering Standard

Every published article must satisfy:
- **Opening Quick Answer**: 40–65 words with primary keyword + direct link to the primary tool.
- **Structured Comparison Table**: `<table>` comparing options, specs, or thresholds.
- **Step-by-Step `<ol>`**: Actionable workflow matching exact UI controls.
- **Internal Links**: 4–8 contextual links to live tools + related guides (descriptive anchor text ≤ 5 words).
- **FAQPage Schema**: 5–6 self-contained Q&As in `faqs` JSONB.
- **Multi-Ratio WebP Cover**: `16:9` (1200×675), `4:3` (1200×900), `1:1` (1200×1200), `800w`, and `480w` stored in `public/images/blog/`.
- **E-E-A-T Honesty**: Clearly state real browser-side libraries and practical limits (file size caps, encrypted PDFs, localStorage backups).
