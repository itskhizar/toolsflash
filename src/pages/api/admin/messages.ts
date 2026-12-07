import type { APIRoute } from 'astro';
import { jsonResponse, requireSession } from '@/lib/server/auth';
import { cmsDb } from '@/lib/server/cms-db';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const auth = requireSession(request, ['admin']);
  if ('error' in auth) return auth.error;

  const messages = await cmsDb.listContactMessages();
  return jsonResponse({ messages });
};
