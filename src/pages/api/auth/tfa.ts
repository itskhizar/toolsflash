import type { APIRoute } from 'astro';
import { jsonResponse, requireSession } from '@/lib/server/auth';
import { cmsDb } from '@/lib/server/cms-db';
import { buildOtpAuthUri, generateTotpSecret, verifyTotpCode } from '@/lib/server/totp';

export const prerender = false;

/**
 * Manage TOTP Two-Factor Authentication (2FA) for the logged-in admin/editor.
 * - POST { action: 'setup' } -> generates a fresh secret + otpauth:// URI
 * - POST { action: 'enable', code } -> verifies 6-digit code and activates 2FA
 * - POST { action: 'disable', code } -> verifies 6-digit code and disables 2FA
 */
export const POST: APIRoute = async ({ request }) => {
  const auth = requireSession(request, ['admin', 'editor']);
  if ('error' in auth) return auth.error;

  try {
    const body = (await request.json()) as { action?: string; code?: string };
    const user = await cmsDb.findUserById(auth.session.userId);
    if (!user) return jsonResponse({ error: 'User account not found.' }, 404);

    if (body.action === 'setup') {
      const secret = generateTotpSecret();
      await cmsDb.updateUserTfa(user.id, secret, false);
      const otpauthUri = buildOtpAuthUri({ secret, email: user.email });
      return jsonResponse({ secret, otpauthUri, tfa_enabled: false });
    }

    if (body.action === 'enable') {
      const code = (body.code || '').trim();
      if (!user.tfa_secret) {
        return jsonResponse({ error: 'Start 2FA setup before verifying a code.' }, 400);
      }
      if (!verifyTotpCode(user.tfa_secret, code)) {
        return jsonResponse({ error: 'Invalid 6-digit authenticator code.' }, 400);
      }
      await cmsDb.updateUserTfa(user.id, user.tfa_secret, true);
      return jsonResponse({ tfa_enabled: true, message: 'Two-factor authentication enabled.' });
    }

    if (body.action === 'disable') {
      const code = (body.code || '').trim();
      if (user.tfa_enabled && user.tfa_secret && !verifyTotpCode(user.tfa_secret, code)) {
        return jsonResponse({ error: 'Valid 6-digit code required to disable 2FA.' }, 400);
      }
      await cmsDb.updateUserTfa(user.id, '', false);
      return jsonResponse({ tfa_enabled: false, message: 'Two-factor authentication disabled.' });
    }

    return jsonResponse({ error: 'Unsupported action.' }, 400);
  } catch {
    return jsonResponse({ error: 'Failed to update 2FA settings.' }, 400);
  }
};
