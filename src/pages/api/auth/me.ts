import type { APIRoute } from 'astro';
import {
  buildClearSessionCookieHeader,
  getSessionFromRequest,
  jsonResponse,
  ROLE_PERMISSIONS,
} from '@/lib/server/auth';
import { cmsDb, isPostgresCmsConfigured } from '@/lib/server/cms-db';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const session = getSessionFromRequest(request);
  if (!session) {
    return jsonResponse(
      {
        authenticated: false,
        user: null,
        dbConfigured: isPostgresCmsConfigured(),
      },
      200
    );
  }

  try {
    const dbUser = await cmsDb.findUserById(session.userId);
    if (!dbUser || !dbUser.is_active) {
      return jsonResponse({ authenticated: false, user: null }, 200, {
        'Set-Cookie': buildClearSessionCookieHeader(),
      });
    }

    const stats = await cmsDb.getStats();
    return jsonResponse({
      authenticated: true,
      user: {
        id: dbUser.id,
        email: dbUser.email,
        name: dbUser.name,
        role: dbUser.role,
      },
      permissions: Array.from(ROLE_PERMISSIONS[dbUser.role]),
      stats,
    });
  } catch (err) {
    return jsonResponse(
      {
        authenticated: false,
        user: null,
        error: err instanceof Error ? err.message : 'Database unavailable.',
      },
      503
    );
  }
};
