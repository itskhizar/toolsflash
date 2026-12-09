import type { APIRoute } from 'astro';
import { jsonResponse, requireSession } from '@/lib/server/auth';
import { cmsDb } from '@/lib/server/cms-db';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const auth = requireSession(request, ['admin', 'publisher']);
  if ('error' in auth) return auth.error;
  await cmsDb.ensureReady();
  return jsonResponse({ authors: await cmsDb.listAuthors() });
};

export const POST: APIRoute = async ({ request }) => {
  const auth = requireSession(request, ['admin', 'publisher']);
  if ('error' in auth) return auth.error;

  try {
    await cmsDb.ensureReady();
    const body = (await request.json()) as { name?: string; bio?: string; avatar?: string };
    const name = (body.name || '').trim();
    if (!name) return jsonResponse({ error: 'Author name is required.' }, 400);
    const author = await cmsDb.createAuthor({
      name,
      bio: body.bio || '',
      avatar: body.avatar || '',
    });
    return jsonResponse({ author }, 201);
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Failed to create author.' },
      400
    );
  }
};
