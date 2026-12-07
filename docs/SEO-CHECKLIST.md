# ToolsFlash Technical SEO & Launch Checklist

All technical foundations (canonical URLs, unique titles `<= 60` chars, meta descriptions `<= 155` chars, JSON-LD structured data, image sitemap, RSS, `robots.txt`, and security headers) are built into the codebase. Follow these manual steps after deploying to `https://toolsflash.org`.

---

## 1. Google Search Console Verification & Indexing

1. Sign in to [Google Search Console](https://search.google.com/search-console) and add a **Domain property** for `toolsflash.org` (DNS TXT verification in Cloudflare is preferred over HTML tag verification).
   - Optional alternative: set `PUBLIC_GSC_VERIFICATION=<token>` in `.env` and redeploy.
2. Submit the unified sitemap index:
   - `https://toolsflash.org/sitemap-index.xml`
   - Verify Search Console discovers all three child sitemaps:
     - `/sitemap-pages.xml` (home, tools, categories, legal pages)
     - `/sitemap-blog.xml` (blog index, pagination, posts, categories, authors)
     - `/sitemap-images.xml` (Google Images safety-net sitemap)
3. Use **URL Inspection -> Request Indexing** on:
   - `https://toolsflash.org/`
   - Category hubs: `/pdf-tools`, `/image-tools`, `/text-tools`, `/calculators`, `/developer-tools`
   - Top tools: `/merge-pdf`, `/compress-image`, `/jpg-to-pdf`, `/split-pdf`, `/qr-code-generator`, `/text-to-pdf`
   - `https://toolsflash.org/blog` (once your first edited blog posts are published)

## 2. Bing Webmaster Tools & Optional IndexNow

1. Register `toolsflash.org` in [Bing Webmaster Tools](https://www.bing.com/webmasters) (you can import directly from Google Search Console or set `PUBLIC_BING_VERIFICATION`).
2. Submit `https://toolsflash.org/sitemap-index.xml`.
3. Optional: enable **IndexNow** in Cloudflare (Dashboard -> Caching -> Crawler Hints) so Bing/Yandex receive automatic change pings whenever pages update.

## 3. Structured Data & Image SEO Validation

- Test one tool page (`/merge-pdf`), one category hub (`/pdf-tools`), the home page (`/`), and one published blog post (`/blog/<slug>`) in Google's [Rich Results Test](https://search.google.com/test/rich-results):
  - Home: `WebSite` (+ `SearchAction` + mission description), `Organization` (+ mission description + slogan), `FAQPage`
  - Category hubs: `ItemList`, `BreadcrumbList`
  - Tool pages: `WebApplication`, `HowTo`, `FAQPage`, `BreadcrumbList`
  - Blog posts: `BlogPosting` (with 16:9, 4:3, 1:1 WebP images), `BreadcrumbList`
  - Blog pagination (`/blog/page/2`, `/blog/page/3`): self-referencing canonical (not canonicalized to `/blog`), deterministic non-overlapping items, included in `/sitemap-blog.xml`
- Confirm in Chrome DevTools that:
  - Top/LCP blog cover images have `loading="eager"` and `fetchpriority="high"`.
  - Every `<img>` has explicit `width`, `height`, WebP format, and honest `alt` text.
  - `https://toolsflash.org/robots.txt` disallows `/admin`, `/api/`, and search query URLs.
  - Trailing slashes redirect via `301` to canonical non-trailing-slash URLs (except `/`).

## 4. Post-Launch Growth & AdSense Approval Roadmap

> **Realistic Expectation**: No tech stack can guarantee rankings, AdSense approval, or revenue. Approval depends on original content quality, working navigation, clear trust/legal pages, and strict policy compliance.

1. **Weeks 1–6**: Publish **20 original 800+ word blog posts** (see [CONTENT-GUIDE.md](CONTENT-GUIDE.md)), each with original WebP visuals, alt text, and links into ToolsFlash utilities.
2. **Ongoing**: Add 1–3 well-tested utilities weekly based on Search Console queries (higher-RPM finance/unit/conversion tools perform well when paired with genuinely helpful explanations).
3. **Pre-AdSense Audit**:
   - Confirm every visible nav link, footer link, search result, and tool works on desktop & mobile with zero 404s or "coming soon" screens.
   - Confirm About, Contact (form tested!), Privacy Policy (with Google cookie disclosure), Terms, and Cookie Policy are live and reviewed for your jurisdiction ([LEGAL-REVIEW.md](LEGAL-REVIEW.md)).
   - Keep `PUBLIC_ADS_ENABLED=false` while building content and submitting for review (only add your verification snippet/publisher ID via `PUBLIC_ADSENSE_CLIENT` when submitting).
4. **After AdSense Approval**:
   - Set `PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX` and `PUBLIC_ADS_ENABLED=true` in `.env` / GitHub Actions variables, verify `https://toolsflash.org/ads.txt`, and monitor Core Web Vitals (`CLS < 0.1`, `LCP <= 2.5s`, `INP < 200ms`).
5. **Uptime & Performance Monitoring**:
   - Point a free uptime monitor (UptimeRobot, Better Stack, or Cloudflare Health Checks) at `https://toolsflash.org/api/health` (5-minute interval).
   - Keep Lighthouse CI enabled in `.github/workflows/deploy.yml` so regressions are caught before deploy.
