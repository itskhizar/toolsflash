# ToolsFlash - Addendum: Mission, Messaging, Homepage Feed and Crawl-Friendly Scrolling
(Add to ANTIGRAVITY_MASTER_PROMPT.md. Where this conflicts, this addendum wins.)

## 1. Mission, tagline, positioning

Mission (use on About page, footer short version, Organization schema description):
"ToolsFlash brings the everyday tools people need - PDF, image, text, calculator and developer tools - together in one fast, free place, so you can finish common tasks quickly, privately in your browser, without installing software or signing up."

Primary H1 (home): "Free Online Tools for PDF, Images, Text and Everyday Tasks"
Subheadline: "Merge, compress, convert, calculate and create - fast, private and free, right in your browser."
Brand tagline (logo lockup, footer, og:site_name context): "Everyday tools, one place."
Home <title> (<=60 chars): "ToolsFlash - Free Online PDF, Image & Everyday Tools"
Home meta description (<=155): "Free online tools for PDF, images, text, calculators and developers. Merge, compress and convert files fast and privately in your browser. No signup."

Rules:
- Clear beats clever: the first screen must say WHAT the site is, WHO it is for, and WHY it is useful (private, free, fast, no signup).
- Use one consistent brand name ("ToolsFlash") and consistent category names everywhere (PDF Tools, Image Tools, Text Tools, Calculators, Developer Tools).
- Do NOT show a total tool count anywhere.
- Only claim what is true per tool (e.g. "processed in your browser" only if no upload happens).

## 2. Category mission blurbs (use on category pages, 80-150 words each, unique)
- PDF Tools: "Merge, split and convert PDF files in seconds - private, free and right in your browser."
- Image Tools: "Compress, resize and convert images for the web, email and social media without quality surprises."
- Text Tools: "Count, clean, convert and format text quickly for writing, study and work."
- Calculators: "Simple, accurate calculators for money, health and everyday math."
- Developer Tools: "Handy utilities for formatting, encoding and testing - no setup needed."
Each tool page opens with a one-sentence purpose statement ("Merge PDF combines several PDF files into one document, in your browser.") then the tool.

## 3. Homepage as a content hub ("keep reading" feed)
Inspired by magazine-style sites whose homepage shows a continuous feed of article cards, adapt it for ToolsFlash while keeping tools first:
1. Hero + search (purpose first).
2. Popular tools (cards).
3. Category sections (tool cards per category, each with "See all PDF tools" link).
4. Latest guides feed: a grid of 6-9 recent posts (cover image, category, title, 1-2 line excerpt, read time, date) with a "Keep reading" control loading more.
5. Trust + how it works + FAQ.
6. Footer with full crawlable links.

### Crawl-safe "Keep reading" implementation (Google guidance)
Google's crawlers generally do not scroll or click buttons; they follow `<a href>` links. So:
- Server-render the first chunk of posts in HTML.
- "Keep reading" must be a real link: `<a href="/blog/page/2">Keep reading</a>`; JavaScript may intercept the click and append posts in place (progressive enhancement), and update the URL with the History API (`replaceState`/`pushState`).
- Every chunk has a unique, stable URL (`/blog/page/2`, `/blog/page/3`) that returns the same content every time, works without JavaScript, and has a self-referencing canonical (do NOT canonicalise page 2+ to page 1). No overlap between pages.
- Link sequentially (prev/next + numbered links in the footer of the feed) so all pages are discoverable; include them in the sitemap.
- Do not index filtered/sorted variants of the feed.
- Lazy-load images below the fold only; never lazy-load the LCP image; reserve image dimensions to avoid layout shift.
- Keep initial HTML light; cap homepage feed to a reasonable number of items (e.g. 9 initially).
- Also give each blog post "Related guides" and "Try the tool" blocks, and an end-of-article "Keep reading" section with 3-4 links.

## 4. Topic cluster structure (for topical authority)
- Hub: Home -> Category hub pages (PDF / Image / Text / Calculators / Developer) -> Tool pages.
- Each category hub links to every tool in it plus 3-6 related guides.
- Each guide links up to its tool and category hub; each tool links to related tools and guides.
- Breadcrumbs: Home > Category > Tool; Home > Blog > Category > Post.
- Consistent anchor text using the tool's primary keyword ("compress image", "merge PDF").
- Add `Organization` + `WebSite` JSON-LD with the mission description; `ItemList` JSON-LD on category pages listing the tools.

## 5. Per-tool content template (300-600 unique words)
1. One-sentence purpose + primary keyword in H1.
2. Tool UI.
3. "How to use" (3-5 numbered steps; HowTo schema matches visible text).
4. "Why use this tool" (3-4 honest benefits).
5. Tips / best settings (e.g. image quality recommendations).
6. Privacy statement (accurate).
7. Limitations (file size, formats).
8. FAQ (4-6 real questions; FAQPage schema matches visible text).
9. Related tools + related guides.
Avoid doorway pages: do not create near-duplicate pages that differ only by a keyword; every page must work and add distinct value.

## 6. UX details for fast, easy scanning
- Visible hierarchy: large clear headings, short paragraphs, plenty of whitespace, scannable cards.
- Sticky header with search; mobile bottom-friendly layout; skip-to-content link.
- Keyboard + screen-reader accessible (labels, focus order, ARIA only where needed).
- Performance: minimal JS, self-hosted subset fonts, WebP images, Nginx/Cloudflare caching.
- Footer: all categories, popular tools, legal pages, contact.

## 7. Acceptance checks
- [ ] Home H1, subheadline, title and meta match section 1 and no tool count appears anywhere.
- [ ] Mission appears on About page and (short form) in the footer.
- [ ] Home feed works with JavaScript disabled via `/blog/page/N` links; each page has unique URL and canonical; sitemap includes them.
- [ ] Category pages have unique blurbs + ItemList schema; tool pages follow the template.
- [ ] Breadcrumb schema valid; internal links form the hub -> category -> tool/guide structure with no orphan pages.
