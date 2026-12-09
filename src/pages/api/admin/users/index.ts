import type { APIRoute } from 'astro';
import { jsonResponse, normalizeUserRole, requireSession, type UserRole } from '@/lib/server/auth';
import { cmsDb } from '@/lib/server/cms-db';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const auth = requireSession(request, ['admin']);
  if ('error' in auth) return auth.error;
  await cmsDb.ensureReady();
  return jsonResponse({ users: await cmsDb.listUsers() });
};

export const POST: APIRoute = async ({ request }) => {
  const auth = requireSession(request, ['admin']);
  if ('error' in auth) return auth.error;

  try {
    await cmsDb.ensureReady();
    const body = (await request.json()) as {
      email?: string;
      name?: string;
      password?: string;
      role?: UserRole;
    };
    const email = (body.email || '').trim().toLowerCase();
    const name = (body.name || '').trim();
    const password = body.password || '';
    const role: UserRole = normalizeUserRole(body.role);

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name || password.length < 8) {
      return jsonResponse(
        { error: 'Valid email, full name, and password (min 8 chars) are required.' },
        400
      );
    }

    const user = await cmsDb.createUser({ email, name, password, role });
    return jsonResponse({ user }, 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to create user.';
    return jsonResponse({ error: /unique/i.test(msg) ? 'Email already registered.' : msg }, 409);
  }
};
