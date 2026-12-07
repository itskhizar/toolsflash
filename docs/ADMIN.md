# ToolsFlash Blog Admin Guide (Directus CMS)

This guide explains how to sign in to Directus, manage authors/categories, write and publish keyword-targeted blog posts like WordPress, schedule articles, and recover passwords.

---

## 1. Admin Login & Security Model (No 2FA by Design)

ToolsFlash uses **Directus 11** (`http://localhost:8055` locally; `https://admin.toolsflash.org` in production) backed by PostgreSQL.

- **Two-Factor Authentication (2FA) is intentionally OFF** per project decision (`enforce_tfa: false`).
- **Primary protections**:
  1. Strong random **20+ character passwords** stored only in the git-ignored `.env` (`chmod 600` on VPS) and your password manager—never committed to Git.
  2. Built-in Directus per-IP rate limiting (`RATE_LIMITER_ENABLED=true`) and login delay (`LOGIN_STALL_TIME=750` ms) to throttle brute-force attempts.
  3. Short access token TTL (`ACCESS_TOKEN_TTL=15m`, `REFRESH_TOKEN_TTL=7d`) and secure cookies in production (`SESSION_COOKIE_SECURE=true`, `SESSION_COOKIE_SAME_SITE=lax`).
  4. Admin hosted on its own unlinked subdomain (`admin.toolsflash.org`) with `X-Robots-Tag: noindex, nofollow` and Nginx `limit_req` on `/auth/login` (plus optional commented IP allowlist in `deploy/nginx/admin.toolsflash.conf`).
  5. Separate **Administrator** (settings/schema) and **Editor** (daily writing/publishing) accounts.
- You can optionally enable 2FA later in Directus (**Settings → Access Policies → Require TFA**) at any time without code changes.

---

## 2. Roles & Permissions

| Role | Access |
|---|---|
| **Public** | Read-only on published posts (`status = published AND publish_date <= $NOW`), `categories`, `authors`, `redirects`, and public files; create-only on `contact_messages`. Drafts, users, and settings are never exposed. |
| **Editor** | Create, edit, and publish `posts`, upload media, manage `categories`/`authors`/`redirects`. Zero access to system settings, roles, or user management. |
| **Administrator** | Full access across schema, roles, flows, and users. |

---

## 3. Writing & Publishing a Blog Post

1. Sign in to Directus and open the **Posts** collection.
2. You will find **8 pre-seeded draft guides** (`status = draft`) covering key topics (HEIC vs JPG, JPG vs PNG vs WebP, HEIC on Windows, reducing image size for forms/email, merging/splitting PDFs, GPA, percentages, online tool safety). **Review, edit, add your own screenshots, and remove the `[Draft]` prefix before publishing.**
3. Complete each section in the editor:
   - **Basics**: `status` (`draft`, `in_review`, `scheduled`, `published`, `archived`), `title`, unique lowercase `slug`, `excerpt` (`<= 160` chars), `category`, `author`, `tags`, `cover_image`, and **required `cover_alt`** whenever a cover image is attached.
   - **Content**: Rich-text HTML using clear `<h2>` and `<h3>` headings (auto-generates the Table of Contents), numbered steps, tables, and at least 2 internal links (including a link to the relevant tool).
   - **Keyword & SEO Planning**: `primary_keyword`, `secondary_keywords`, `search_intent`, `related_tool` (tool slug such as `merge-pdf` or `heic-to-jpg` for the "Try the tool" CTA), `seo_title` (`<= 60` chars), `seo_description` (`<= 155` chars), optional `canonical_url`, `og_image`, and `noindex`.
   - **FAQ Block (`faqs`)**: Add real Q&A pairs—Astro renders them visibly on the article AND outputs matching `FAQPage` JSON-LD automatically.
4. **Auto-computed on save**: A Directus Flow calculates `word_count`, `reading_time`, and default `seo_title`/`seo_description` automatically on create/update.
5. **Draft Preview**: Preview any unpublished draft safely on the site at `/blog/preview/<slug>?token=<PREVIEW_TOKEN>` (returns `noindex, nofollow` and `Cache-Control: private, no-store`).

---

## 4. Scheduling, Redirects & Automatic Cache Purge

- **Scheduling**: Set `status = published` and pick a future timestamp in `publish_date` (or `status = scheduled` until ready). Public queries filter `status = published AND publish_date <= $NOW`, so scheduled posts stay hidden until their publish timestamp arrives.
- **Slug Redirects**: If you ever rename a published post's URL slug, add an entry in the **Redirects** collection (`source_path: /blog/old-slug`, `target_path: /blog/new-slug`, `status_code: 301`). Astro middleware honors it automatically.
- **Automatic Cache Purge**: Saving, publishing, or deleting a post fires the **ToolsFlash Cloudflare Cache Purge** Flow webhook to `/api/webhooks/directus-purge`, clearing the post, blog index, category, home, RSS, and sitemap caches.

---

## 5. Password Recovery (CLI)

If you ever forget your Administrator or Editor password, SSH into the server (or run inside `directus/` locally) and reset it via Directus CLI:

```bash
cd /opt/toolsflash/directus   # or d:\toolsflash\directus locally
npx directus users passwd --email your-email@toolsflash.org --password "NEW_STRONG_20_PLUS_CHAR_PASSWORD"
```

After first production bootstrap, remove `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the server's `.env` file so bootstrap credentials are not stored on disk unnecessarily.
