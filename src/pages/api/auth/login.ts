import type { APIRoute } from 'astro';
import { cmsDb } from '@/lib/server/cms-db';
import {
  buildSessionCookieHeader,
  jsonResponse,
  signSessionToken,
  verifyPassword,
} from '@/lib/server/auth';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';

    if (!email || !password) {
      return jsonResponse({ error: 'Email and password are required.' }, 400);
    }

    const user = await cmsDb.findUserByEmail(email);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return jsonResponse({ error: 'Invalid email or password.' }, 401);
    }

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
      },
      200,
      { 'Set-Cookie': buildSessionCookieHeader(token, request) }
    );
  } catch {
    return jsonResponse({ error: 'Invalid login payload.' }, 400);
  }
};
