import { Pool } from 'pg';
import type { AutomationConfig } from './config';
import type { GeneratedArticleDraft } from './policyGuard';
import type { ExistingPostSummary } from './research';

export interface PublishedPostReceipt {
  backend: 'directus' | 'postgres';
  id: string | number;
  slug: string;
  status: string;
  liveUrl: string;
  imageUrl: string;
}

function resolveBackend(config: AutomationConfig): 'directus' | 'postgres' | 'none' {
  if (config.cmsBackend === 'directus') {
    return config.directusUrl && config.directusToken ? 'directus' : 'none';
  }
  if (config.cmsBackend === 'postgres') {
    return config.databaseUrl ? 'postgres' : 'none';
  }
  // Auto mode: prefer Directus when explicitly configured, otherwise PostgreSQL CMS
  if (config.directusUrl && config.directusToken) return 'directus';
  if (config.databaseUrl) return 'postgres';
  return 'none';
}

function authHeaders(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
  };
}

/**
 * Fetches existing blog posts from Directus (GET /items/posts) or PostgreSQL
 * so the automation engine can build internal links and prevent keyword cannibalization.
 */
export async function fetchExistingPosts(config: AutomationConfig): Promise<{
  posts: ExistingPostSummary[];
  lastPublishedAt: Date | null;
}> {
  const backend = resolveBackend(config);

  if (backend === 'directus') {
    try {
      const url = `${config.directusUrl}/items/posts?fields=slug,title,primary_keyword,related_tool,status,publish_date&limit=100&sort=-publish_date`;
      const res = await fetch(url, { headers: authHeaders(config.directusToken) });
      if (!res.ok) {
        console.warn(`[cms] Directus GET /items/posts returned ${res.status}`);
        return { posts: [], lastPublishedAt: null };
      }
      const json = (await res.json()) as {
        data?: Array<Record<string, unknown>>;
      };
      const rows = Array.isArray(json.data) ? json.data : [];
      const posts: ExistingPostSummary[] = rows
        .map((r) => ({
          slug: String(r.slug || ''),
          title: String(r.title || ''),
          primaryKeyword: String(r.primary_keyword || ''),
          relatedTool: String(r.related_tool || ''),
          status: String(r.status || 'draft'),
          publishDate: r.publish_date ? String(r.publish_date) : undefined,
        }))
        .filter((p) => p.slug.length > 0);

      const latestPub = posts.find((p) => p.status === 'published' && p.publishDate);
      return {
        posts,
        lastPublishedAt: latestPub?.publishDate ? new Date(latestPub.publishDate) : null,
      };
    } catch (err) {
      console.warn('[cms] Directus read failed:', err instanceof Error ? err.message : err);
      return { posts: [], lastPublishedAt: null };
    }
  }

  if (backend === 'postgres') {
    const pool = new Pool({ connectionString: config.databaseUrl, connectionTimeoutMillis: 8000 });
    try {
      const result = await pool.query(
        `SELECT slug, title, primary_keyword, related_tool, status, publish_date
         FROM posts
         ORDER BY publish_date DESC
         LIMIT 100`
      );
      const posts: ExistingPostSummary[] = result.rows.map((r) => ({
        slug: String(r.slug || ''),
        title: String(r.title || ''),
        primaryKeyword: String(r.primary_keyword || ''),
        relatedTool: String(r.related_tool || ''),
        status: String(r.status || 'draft'),
        publishDate: r.publish_date ? new Date(r.publish_date).toISOString() : undefined,
      }));
      const latestPub = posts.find((p) => p.status === 'published' && p.publishDate);
      return {
        posts,
        lastPublishedAt: latestPub?.publishDate ? new Date(latestPub.publishDate) : null,
      };
    } catch (err) {
      console.warn('[cms] Postgres read failed:', err instanceof Error ? err.message : err);
      return { posts: [], lastPublishedAt: null };
    } finally {
      await pool.end().catch(() => {});
    }
  }

  return { posts: [], lastPublishedAt: null };
}

/**
 * Uploads a generated 1200x630 WebP cover image to Directus /files.
 */
export async function uploadCoverToDirectus(opts: {
  config: AutomationConfig;
  buffer: Buffer;
  filename: string;
  title: string;
}): Promise<{ fileId: string; publicUrl: string }> {
  const { config, buffer, filename, title } = opts;
  const form = new FormData();
  form.append('title', title);
  form.append('file', new Blob([new Uint8Array(buffer)], { type: 'image/webp' }), filename);

  const res = await fetch(`${config.directusUrl}/files`, {
    method: 'POST',
    headers: authHeaders(config.directusToken),
    body: form,
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Directus /files upload failed (${res.status}): ${body.slice(0, 240)}`);
  }

  const json = (await res.json()) as { data?: { id?: string } };
  const fileId = json.data?.id;
  if (!fileId) {
    throw new Error('Directus /files upload returned no file ID.');
  }
  return {
    fileId,
    publicUrl: `${config.directusUrl}/assets/${fileId}`,
  };
}

/**
 * Publishes or saves a draft post to Directus (POST /items/posts) or PostgreSQL CMS.
 */
export async function publishPostToCms(opts: {
  config: AutomationConfig;
  article: GeneratedArticleDraft;
  status: 'draft' | 'review' | 'published';
  coverBuffer: Buffer;
  coverFilename: string;
  localCoverPath?: string;
  jsonLd: Record<string, unknown>;
  wordCount: number;
  readingTimeMinutes: number;
  publishDateIso: string;
}): Promise<PublishedPostReceipt> {
  const {
    config,
    article,
    status,
    coverBuffer,
    coverFilename,
    localCoverPath,
    jsonLd,
    wordCount,
    readingTimeMinutes,
    publishDateIso,
  } = opts;

  const backend = resolveBackend(config);
  const liveUrl = `${config.siteUrl}/blog/${article.slug}`;

  if (backend === 'directus') {
    const uploaded = await uploadCoverToDirectus({
      config,
      buffer: coverBuffer,
      filename: coverFilename,
      title: article.title,
    });

    // Attach JSON-LD cleanly in structured field + keep content HTML clean
    const payload = {
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      content: article.contentHtml,
      cover_image: uploaded.fileId,
      cover_alt: article.coverAlt,
      cover_caption: article.coverCaption,
      related_tool: article.relatedToolSlug,
      primary_keyword: article.primaryKeyword,
      secondary_keywords: article.secondaryKeywords,
      search_intent: 'informational',
      tags: article.tags,
      faqs: article.faqs,
      seo_title: article.seoTitle,
      seo_description: article.seoDescription,
      json_ld: jsonLd,
      word_count: wordCount,
      reading_time: readingTimeMinutes,
      status,
      publish_date: publishDateIso,
    };

    const res = await fetch(`${config.directusUrl}/items/posts`, {
      method: 'POST',
      headers: {
        ...authHeaders(config.directusToken),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`Directus POST /items/posts failed (${res.status}): ${body.slice(0, 300)}`);
    }

    const json = (await res.json()) as { data?: { id?: string | number } };
    return {
      backend: 'directus',
      id: json.data?.id ?? article.slug,
      slug: article.slug,
      status,
      liveUrl,
      imageUrl: uploaded.publicUrl,
    };
  }

  if (backend === 'postgres') {
    const coverPath = localCoverPath || `/images/blog/${coverFilename}`;
    const pool = new Pool({ connectionString: config.databaseUrl, connectionTimeoutMillis: 8000 });
    try {
      const catRow = await pool.query(`SELECT id FROM categories WHERE slug = $1 LIMIT 1`, [
        article.categorySlug,
      ]);
      const authorRow = await pool.query(
        `SELECT id FROM authors WHERE slug IN ('toolsflash-editorial', 'khizar') ORDER BY id ASC LIMIT 1`
      );

      const inserted = await pool.query(
        `INSERT INTO posts (
          title, slug, excerpt, content,
          cover_image, cover_alt, cover_caption, og_image,
          category_id, author_id, related_tool,
          primary_keyword, secondary_keywords, search_intent, tags, faqs,
          seo_title, seo_description, canonical_url, noindex, is_featured,
          word_count, reading_time, status, publish_date
        ) VALUES (
          $1, $2, $3, $4,
          $5, $6, $7, $8,
          $9, $10, $11,
          $12, $13::jsonb, 'informational', $14::jsonb, $15::jsonb,
          $16, $17, '', FALSE, FALSE,
          $18, $19, $20, $21
        )
        ON CONFLICT (slug) DO NOTHING
        RETURNING id`,
        [
          article.title,
          article.slug,
          article.excerpt,
          article.contentHtml,
          coverPath,
          article.coverAlt,
          article.coverCaption,
          coverPath,
          catRow.rows[0]?.id ?? null,
          authorRow.rows[0]?.id ?? null,
          article.relatedToolSlug,
          article.primaryKeyword,
          JSON.stringify(article.secondaryKeywords),
          JSON.stringify(article.tags),
          JSON.stringify(article.faqs),
          article.seoTitle,
          article.seoDescription,
          wordCount,
          readingTimeMinutes,
          status,
          publishDateIso,
        ]
      );

      if (inserted.rowCount === 0) {
        throw new Error(`Post with slug "${article.slug}" already exists in PostgreSQL (idempotent skip).`);
      }

      return {
        backend: 'postgres',
        id: inserted.rows[0].id as number,
        slug: article.slug,
        status,
        liveUrl,
        imageUrl: `${config.siteUrl}${coverPath}`,
      };
    } finally {
      await pool.end().catch(() => {});
    }
  }

  throw new Error(
    'No CMS backend configured. Set DIRECTUS_URL + DIRECTUS_TOKEN or DATABASE_URL in your environment.'
  );
}
