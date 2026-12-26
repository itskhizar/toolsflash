import type { APIRoute } from 'astro';
import { buildClearSessionCookieHeader, jsonResponse } from '@/lib/server/auth';

export const prerender = false;

export const POST: APIRoute = async () => {
  return jsonResponse({ ok: true }, 200, {
    'Set-Cookie': buildClearSessionCookieHeader(),
  });
};
