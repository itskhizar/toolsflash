import type { APIRoute } from 'astro';
import { jsonResponse, requireSession } from '@/lib/server/auth';
import { cmsDb, type PostInput } from '@/lib/server/cms-db';
import { purgeCloudflarePaths } from '@/lib/server/cloudflare';
import { sanitizeBlogHtml } from '@/lib/sanitize';

export const prerender = false;

export const GET: APIRoute = async ({ request, params }) => {
  const auth = requireSession(request, ['admin', 'publisher']);
  if ('error' in auth) return auth.error;

  const id = Number(params.id);
  if (!Number.isFinite(id)) return jsonResponse({ error: 'Invalid post ID.' }, 400);

  const post = await cmsDb.getPostById(id);
  if (!post) return jsonResponse({ error: 'Post not found.' }, 404);
  return jsonResponse({ post });
};

export const PUT: APIRoute = async ({ request, params }) => {
  const auth = requireSession(request, ['admin', 'publisher']);
  if ('error' in auth) return auth.error;

  const id = Number(params.id);
  if (!Number.isFinite(id)) return jsonResponse({ error: 'Invalid post ID.' }, 400);

  try {
    const existing = await cmsDb.getPostById(id);
    if (!existing) return jsonResponse({ error: 'Post not found.' }, 404);

    // RBAC: Publishers can edit their own posts (or unassigned legacy drafts); Admins edit any post
    if (
      auth.session.role === 'publisher' &&
      existing.created_by_user_id !== null &&
      existing.created_by_user_id !== undefined &&
      existing.created_by_user_id !== auth.session.userId
    ) {
      return jsonResponse(
        { error: 'Forbidden: publishers can only edit posts they created.' },
        403
      );
    }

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

    const sanitizedBody: Partial<PostInput> = {
      ...body,
      ...(body.content !== undefined ? { content: sanitizeBlogHtml(body.content) } : {}),
      ...(auth.session.role !== 'admin' ? { is_featured: existing.is_featured } : {}),
    };

    const updated = await cmsDb.updatePost(id, sanitizedBody);
    if (!updated) return jsonResponse({ error: 'Post not found.' }, 404);

    const purge = await purgeCloudflarePaths([
      '/',
      '/blog',
      `/blog/${updated.slug}`,
      '/rss.xml',
      '/sitemap-index.xml',
      '/sitemap-blog.xml',
      '/sitemap-images.xml',
      ...(updated.category ? [`/blog/category/${updated.category.slug}`] : []),
      ...(updated.author ? [`/blog/author/${updated.author.slug}`] : []),
    ]);

    return jsonResponse({ post: updated, purge });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to update post.';
    return jsonResponse({ error: /unique/i.test(msg) ? 'URL slug already in use.' : msg }, 400);
  }
};

export const DELETE: APIRoute = async ({ request, params }) => {
  const auth = requireSession(request, ['admin', 'publisher']);
  if ('error' in auth) return auth.error;

  const id = Number(params.id);
  if (!Number.isFinite(id)) return jsonResponse({ error: 'Invalid post ID.' }, 400);

  const existing = await cmsDb.getPostById(id);
  if (!existing) return jsonResponse({ error: 'Post not found.' }, 404);

  // RBAC: Publishers can delete only their own posts; Admins can delete any post
  if (
    auth.session.role === 'publisher' &&
    existing.created_by_user_id !== auth.session.userId
  ) {
    return jsonResponse(
      { error: 'Forbidden: only an Admin can delete posts created by other users.' },
      403
    );
  }

  await cmsDb.deletePost(id);
  const purge = await purgeCloudflarePaths([
    '/',
    '/blog',
    `/blog/${existing.slug}`,
    '/rss.xml',
    '/sitemap-index.xml',
    '/sitemap-blog.xml',
    '/sitemap-images.xml',
    ...(existing.category ? [`/blog/category/${existing.category.slug}`] : []),
  ]);
  return jsonResponse({ deleted: true, purge });
};
