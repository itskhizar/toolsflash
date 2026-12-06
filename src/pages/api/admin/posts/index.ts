import type { APIRoute } from 'astro';
import { jsonResponse, requireSession } from '@/lib/server/auth';
import { cmsDb, type PostInput } from '@/lib/server/cms-db';
import { purgeCloudflarePaths } from '@/lib/server/cloudflare';

export const prerender = false;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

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
    const slug = slugify(body.slug || title);

    if (!title || !slug) {
      return jsonResponse({ error: 'Title and valid slug are required.' }, 400);
    }

    const status =
      body.status === 'published' || body.status === 'scheduled' ? body.status : 'draft';

    const created = await cmsDb.createPost({
      title,
      slug,
      excerpt: (body.excerpt || '').trim(),
      content: body.content || '',
      cover_image: body.cover_image || '',
      category_id: body.category_id ? Number(body.category_id) : null,
      author_id: body.author_id ? Number(body.author_id) : null,
      tags: Array.isArray(body.tags) ? body.tags.map(String).filter(Boolean) : [],
      seo_title: body.seo_title || '',
      seo_description: body.seo_description || '',
      status,
      publish_date: body.publish_date || new Date().toISOString(),
    });

    let purge = null;
    if (created.status === 'published') {
      purge = await purgeCloudflarePaths(['/blog', `/blog/${created.slug}`, '/rss.xml']);
    }

    return jsonResponse({ post: created, purge }, 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to create post.';
    const status = /unique/i.test(msg) ? 409 : 400;
    return jsonResponse({ error: /unique/i.test(msg) ? 'A post with this slug already exists.' : msg }, status);
  }
};
