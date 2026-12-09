import type { APIRoute } from 'astro';
import { jsonResponse, normalizeUserRole, requireSession, type UserRole } from '@/lib/server/auth';
import { cmsDb } from '@/lib/server/cms-db';

export const prerender = false;

export const PATCH: APIRoute = async ({ request, params }) => {
  const auth = requireSession(request, ['admin']);
  if ('error' in auth) return auth.error;

  const id = Number(params.id);
  if (!Number.isFinite(id)) return jsonResponse({ error: 'Invalid user ID.' }, 400);

  try {
    const body = (await request.json()) as {
      name?: string;
      role?: UserRole;
      is_active?: boolean;
      password?: string;
    };

    if (id === auth.session.userId && body.is_active === false) {
      return jsonResponse({ error: 'You cannot deactivate your own active admin account.' }, 400);
    }
    if (id === auth.session.userId && body.role && normalizeUserRole(body.role) !== 'admin') {
      return jsonResponse({ error: 'You cannot demote your own active admin account.' }, 400);
    }
    if (body.password && body.password.length < 8) {
      return jsonResponse({ error: 'New password must be at least 8 characters.' }, 400);
    }

    const updated = await cmsDb.updateUser(id, {
      name: body.name,
      role: body.role ? normalizeUserRole(body.role) : undefined,
      is_active: body.is_active,
      password: body.password,
    });
    if (!updated) return jsonResponse({ error: 'User not found.' }, 404);
    return jsonResponse({ user: updated });
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Failed to update user.' },
      400
    );
  }
};

export const DELETE: APIRoute = async ({ request, params }) => {
  const auth = requireSession(request, ['admin']);
  if ('error' in auth) return auth.error;

  const id = Number(params.id);
  if (!Number.isFinite(id)) return jsonResponse({ error: 'Invalid user ID.' }, 400);
  if (id === auth.session.userId) {
    return jsonResponse({ error: 'You cannot delete your own active admin account.' }, 400);
  }

  const deleted = await cmsDb.deleteUser(id);
  if (!deleted) return jsonResponse({ error: 'User not found.' }, 404);
  return jsonResponse({ deleted: true });
};
