import type { APIRoute } from 'astro';
import { jsonResponse, requireSession } from '@/lib/server/auth';
import { cmsDb } from '@/lib/server/cms-db';

export const prerender = false;

export const DELETE: APIRoute = async ({ request, params }) => {
  const auth = requireSession(request, ['admin']);
  if ('error' in auth) return auth.error;

  const id = Number(params.id);
  if (!Number.isFinite(id)) return jsonResponse({ error: 'Invalid message ID.' }, 400);
  const deleted = await cmsDb.deleteContactMessage(id);
  if (!deleted) return jsonResponse({ error: 'Message not found.' }, 404);
  return jsonResponse({ deleted: true });
};
