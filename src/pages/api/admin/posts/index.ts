import type { APIRoute } from 'astro';
import { jsonResponse, requireSession } from '@/lib/server/auth';
import { cmsDb, type PostInput } from '@/lib/server/cms-db';
import { purgeCloudflarePaths } from '@/lib/server/cloudflare';
import { slugifyText, type BlogPostStatus } from '@/lib/directus';

export const prerender = false;

const VALID_STATUSES = new Set<BlogPostStatus>([
  'draft',
  'review',
  'scheduled',
  'published',
  'archived',
]);

export const GET: APIRoute = async ({ request, url }) => {
  const auth = requireSession(request, ['admin', 'editor']);
  if ('error' in auth) return auth.error;

  await cmsDb.ensureReady();
  const status = url.searchParams.get('status') || undefined;
  const posts = await cmsDb.listAllPosts(status);
  return jsonResponse({ posts });
};

export const POST: APIRoute = async ({ request }) => {
  const auth = requireSession(request, ['admin', 'editor']);
  if ('error' in auth) return auth.error;

  try {
    await cmsDb.ensureReady();
    const body = (await request.json()) as Partial<PostInput>;
    const title = (body.title || '').trim();
    const slug = slugifyText(body.slug || title);

    if (!title || !slug) {
      return jsonResponse({ error: 'Title and a valid URL-safe slug are required.' }, 400);
    }

    const coverImage = (body.cover_image || '').trim();
    const coverAlt = (body.cover_alt || '').trim();
    if (coverImage && !coverAlt) {
      return jsonResponse(
        { error: 'Cover image alt text (cover_alt) is required whenever a cover image is set.' },
        400
      );
    }

    const rawStatus = body.status as BlogPostStatus;
    const status: BlogPostStatus = VALID_STATUSES.has(rawStatus) ? rawStatus : 'draft';

    const created = await cmsDb.createPost({
      title,
      slug,
      excerpt: (body.excerpt || '').trim(),
      content: body.content || '',
      cover_image: coverImage,
      cover_alt: coverAlt,
      cover_caption: (body.cover_caption || '').trim(),
      category_id: body.category_id ? Number(body.category_id) : null,
      author_id: body.author_id ? Number(body.author_id) : null,
      related_tool: (body.related_tool || '').trim(),
      tags: Array.isArray(body.tags) ? body.tags.map(String).filter(Boolean) : [],
      seo_title: body.seo_title || '',
      seo_description: body.seo_description || '',
      canonical_url: (body.canonical_url || '').trim(),
      noindex: Boolean(body.noindex),
      status,
      publish_date: body.publish_date || new Date().toISOString(),
    });

    let purge = null;
    if (created.status === 'published') {
      purge = await purgeCloudflarePaths([
        '/',
        '/blog',
        `/blog/${created.slug}`,
        '/rss.xml',
        '/sitemap-blog.xml',
        '/sitemap-images.xml',
        ...(created.category ? [`/blog/category/${created.category.slug}`] : []),
        ...(created.author ? [`/blog/author/${created.author.slug}`] : []),
      ]);
    }

    return jsonResponse({ post: created, purge }, 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to create post.';
    const status = /unique/i.test(msg) ? 409 : 400;
    return jsonResponse(
      { error: /unique/i.test(msg) ? 'A post with this slug already exists.' : msg },
      status
    );
  }
};
