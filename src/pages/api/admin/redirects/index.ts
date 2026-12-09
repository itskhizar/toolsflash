import type { APIRoute } from 'astro';
import { jsonResponse, requireSession } from '@/lib/server/auth';
import { cmsDb } from '@/lib/server/cms-db';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const auth = requireSession(request, ['admin']);
  if ('error' in auth) return auth.error;
  return jsonResponse({ redirects: await cmsDb.listRedirects() });
};

export const POST: APIRoute = async ({ request }) => {
  const auth = requireSession(request, ['admin']);
  if ('error' in auth) return auth.error;

  try {
    const body = (await request.json()) as {
      source_path?: string;
      target_path?: string;
      status_code?: number;
    };
    const source = (body.source_path || '').trim();
    const target = (body.target_path || '').trim();
    if (!source || !target) {
      return jsonResponse({ error: 'Source path and target path are required.' }, 400);
    }
    const created = await cmsDb.createRedirect({
      source_path: source,
      target_path: target,
      status_code: body.status_code === 302 ? 302 : 301,
    });
    return jsonResponse({ redirect: created }, 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to create redirect.';
    return jsonResponse(
      { error: /unique/i.test(msg) ? 'A redirect for this source path already exists.' : msg },
      400
    );
  }
};
