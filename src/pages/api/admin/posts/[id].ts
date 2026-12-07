import type { APIRoute } from 'astro';
import { jsonResponse, requireSession } from '@/lib/server/auth';
import { cmsDb, type PostInput } from '@/lib/server/cms-db';
import { purgeCloudflarePaths } from '@/lib/server/cloudflare';

export const prerender = false;

export const GET: APIRoute = async ({ request, params }) => {
  const auth = requireSession(request, ['admin', 'editor']);
  if ('error' in auth) return auth.error;

  const id = Number(params.id);
  if (!Number.isFinite(id)) return jsonResponse({ error: 'Invalid post ID.' }, 400);

  const post = await cmsDb.getPostById(id);
  if (!post) return jsonResponse({ error: 'Post not found.' }, 404);
  return jsonResponse({ post });
};

export const PUT: APIRoute = async ({ request, params }) => {
  const auth = requireSession(request, ['admin', 'editor']);
  if ('error' in auth) return auth.error;

  const id = Number(params.id);
  if (!Number.isFinite(id)) return jsonResponse({ error: 'Invalid post ID.' }, 400);

  try {
    const existing = await cmsDb.getPostById(id);
    if (!existing) return jsonResponse({ error: 'Post not found.' }, 404);

    const body = (await request.json()) as Partial<PostInput>;
    const nextCover =
      body.cover_image !== undefined ? (body.cover_image || '').trim() : existing.cover_image || '';
    const nextCoverAlt =
      body.cover_alt !== undefined ? body.cover_alt.trim() : existing.cover_alt || '';

    if (nextCover && !nextCoverAlt) {
      return jsonResponse(
        { error: 'Cover image alt text (cover_alt) is required whenever a cover image is set.' },
        400
      );
    }

    const updated = await cmsDb.updatePost(id, body);
    if (!updated) return jsonResponse({ error: 'Post not found.' }, 404);

    const purge = await purgeCloudflarePaths([
      '/',
      '/blog',
      `/blog/${updated.slug}`,
      '/rss.xml',
      '/sitemap-blog.xml',
      '/sitemap-images.xml',
      ...(updated.category ? [`/blog/category/${updated.category.slug}`] : []),
      ...(updated.author ? [`/blog/author/${updated.author.slug}`] : []),
    ]);

    return jsonResponse({ post: updated, purge });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to update post.';
    return jsonResponse({ error: /unique/i.test(msg) ? 'Slug already in use.' : msg }, 400);
  }
};

export const DELETE: APIRoute = async ({ request, params }) => {
  const auth = requireSession(request, ['admin', 'editor']);
  if ('error' in auth) return auth.error;

  const id = Number(params.id);
  if (!Number.isFinite(id)) return jsonResponse({ error: 'Invalid post ID.' }, 400);

  const existing = await cmsDb.getPostById(id);
  if (!existing) return jsonResponse({ error: 'Post not found.' }, 404);

  await cmsDb.deletePost(id);
  const purge = await purgeCloudflarePaths([
    '/',
    '/blog',
    `/blog/${existing.slug}`,
    '/rss.xml',
    '/sitemap-blog.xml',
    '/sitemap-images.xml',
    ...(existing.category ? [`/blog/category/${existing.category.slug}`] : []),
  ]);
  return jsonResponse({ deleted: true, purge });
};
