import type { APIRoute } from 'astro';
import { cmsDb } from '@/lib/server/cms-db';
import {
  buildSessionCookieHeader,
  clearLoginFailures,
  getClientIpFromRequest,
  isLoginRateLimited,
  jsonResponse,
  recordLoginFailure,
  ROLE_PERMISSIONS,
  signSessionToken,
  verifyPassword,
} from '@/lib/server/auth';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const ip = getClientIpFromRequest(request);
  if (isLoginRateLimited(ip)) {
    return jsonResponse(
      { error: 'Too many failed sign-in attempts. Please wait 15 minutes and try again.' },
      429
    );
  }

  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';

    if (!email || !password) {
      return jsonResponse({ error: 'Email and password are required.' }, 400);
    }

    const user = await cmsDb.findUserByEmail(email);
    if (!user || !verifyPassword(password, user.password_hash)) {
      recordLoginFailure(ip);
      return jsonResponse({ error: 'Invalid email or password.' }, 401);
    }

    if (!user.is_active) {
      return jsonResponse(
        { error: 'This account has been deactivated by an administrator.' },
        403
      );
    }

    clearLoginFailures(ip);
    await cmsDb.recordUserLogin(user.id).catch(() => {});

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return jsonResponse(
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        permissions: Array.from(ROLE_PERMISSIONS[user.role]),
      },
      200,
      { 'Set-Cookie': buildSessionCookieHeader(token, request) }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to sign in right now.';
    if (/DATABASE_URL|ECONNREFUSED|password authentication/i.test(msg)) {
      return jsonResponse(
        { error: `PostgreSQL connection failed: ${msg}` },
        503
      );
    }
    return jsonResponse({ error: 'Invalid login request.' }, 400);
  }
};
