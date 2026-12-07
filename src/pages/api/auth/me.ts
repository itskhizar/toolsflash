import type { APIRoute } from 'astro';
import { getSessionFromRequest, jsonResponse } from '@/lib/server/auth';
import { cmsDb } from '@/lib/server/cms-db';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const session = getSessionFromRequest(request);
  if (!session) {
    return jsonResponse({ authenticated: false, user: null }, 200);
  }
  const [stats, dbUser] = await Promise.all([
    cmsDb.getStats(),
    cmsDb.findUserById(session.userId),
  ]);
  return jsonResponse({
    authenticated: true,
    user: {
      id: session.userId,
      email: session.email,
      name: session.name,
      role: session.role,
      tfa_enabled: Boolean(dbUser?.tfa_enabled),
    },
    stats,
  });
};
