import type { APIRoute } from 'astro';
import { jsonResponse, requireSession } from '@/lib/server/auth';
import { cmsDb } from '@/lib/server/cms-db';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const auth = requireSession(request, ['admin', 'publisher']);
  if ('error' in auth) return auth.error;
  await cmsDb.ensureReady();
  return jsonResponse({ categories: await cmsDb.listCategories() });
};

export const POST: APIRoute = async ({ request }) => {
  const auth = requireSession(request, ['admin', 'publisher']);
  if ('error' in auth) return auth.error;

  try {
    await cmsDb.ensureReady();
    const body = (await request.json()) as { name?: string; slug?: string; description?: string };
    const name = (body.name || '').trim();
    const slug = (body.slug || name)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-');
    if (!name || !slug) {
      return jsonResponse({ error: 'Category name is required.' }, 400);
    }
    const category = await cmsDb.createCategory({ name, slug, description: body.description || '' });
    return jsonResponse({ category }, 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to create category.';
    return jsonResponse({ error: /unique/i.test(msg) ? 'Category slug already exists.' : msg }, 400);
  }
};
