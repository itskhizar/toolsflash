import type { APIRoute } from 'astro';
import { createDirectusContactMessage } from '@/lib/directus';
import { CONTACT_EMAIL, CONTACT_PHONE } from '@/lib/seo';
import { jsonResponse } from '@/lib/server/auth';
import { cmsDb, isPostgresCmsConfigured } from '@/lib/server/cms-db';
import { sendContactNotificationEmail } from '@/lib/server/mailer';

export const prerender = false;

interface RateBucket {
  count: number;
  resetAt: number;
}

const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map<string, RateBucket>();

function getClientIp(request: Request): string {
  const cfIp = request.headers.get('cf-connecting-ip');
  if (cfIp) return cfIp.trim();
  const xff = request.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return 'local';
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  if (rateBuckets.size > 1000) {
    for (const [k, v] of rateBuckets.entries()) {
      if (v.resetAt <= now) rateBuckets.delete(k);
    }
  }
  const existing = rateBuckets.get(ip);
  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (existing.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  existing.count += 1;
  return true;
}

async function verifyTurnstile(token: string, ip: string): Promise<boolean> {
  const secret = (
    process.env.TURNSTILE_SECRET_KEY ||
    (typeof import.meta !== 'undefined' && import.meta.env?.TURNSTILE_SECRET_KEY) ||
    ''
  ).trim();

  if (!secret) return true;
  if (!token) return false;

  try {
    const body = new URLSearchParams({
      secret,
      response: token,
      remoteip: ip,
    });
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch {
    return false;
  }
}

export const POST: APIRoute = async ({ request }) => {
  const ip = getClientIp(request);

  if (!checkRateLimit(ip)) {
    return jsonResponse(
      { error: 'Too many messages submitted recently. Please wait 15 minutes and try again.' },
      429
    );
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      topic?: string;
      message?: string;
      website?: string;
      loadedAt?: number;
      turnstileToken?: string;
    };

    // Silent drop if honeypot is filled
    if (body.website && String(body.website).trim().length > 0) {
      return jsonResponse({
        ok: true,
        message: 'Thank you! Your message has been received.',
      });
    }

    // Basic bot timing check
    const loadedAt = Number(body.loadedAt || 0);
    if (loadedAt > 0 && Date.now() - loadedAt < 1200) {
      return jsonResponse(
        { error: 'Please wait a moment before submitting the form.' },
        400
      );
    }

    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim().slice(0, 40);
    const topic = String(body.topic || 'General Support').trim().slice(0, 100);
    const message = String(body.message || '').trim();

    if (name.length < 2 || name.length > 100) {
      return jsonResponse({ error: 'Name must be between 2 and 100 characters.' }, 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
      return jsonResponse({ error: 'Please enter a valid email address.' }, 400);
    }
    if (phone && !/^[0-9+\-()\s]{7,25}$/.test(phone)) {
      return jsonResponse({ error: 'Please enter a valid phone number or leave it blank.' }, 400);
    }
    if (message.length < 10 || message.length > 4000) {
      return jsonResponse({ error: 'Message must be between 10 and 4000 characters.' }, 400);
    }

    const turnstileOk = await verifyTurnstile(String(body.turnstileToken || '').trim(), ip);
    if (!turnstileOk) {
      return jsonResponse(
        { error: 'Human verification failed. Please complete the Turnstile check and try again.' },
        400
      );
    }

    const messageWithPhone = phone ? `Phone: ${phone}\n\n${message}` : message;

    // Deliver via SMTP (Nodemailer), local PostgreSQL inbox, and/or Directus CMS independently
    const [mailResult, pgResult, directusResult] = await Promise.all([
      sendContactNotificationEmail({
        name,
        email,
        phone: phone || undefined,
        topic,
        message,
      }),
      isPostgresCmsConfigured()
        ? cmsDb
            .createContactMessage({ name, email, phone, topic, message })
            .then((saved) => ({ ok: true as const, id: saved.id }))
            .catch(() => ({ ok: false as const }))
        : Promise.resolve({ ok: false as const }),
      createDirectusContactMessage({
        name,
        email,
        topic,
        message: messageWithPhone,
      }).catch(() => ({ ok: false as const })),
    ]);

    if (!mailResult.sent && mailResult.error) {
      console.error('[contact] SMTP delivery error:', mailResult.error);
    }

    if (!mailResult.sent && !pgResult.ok && !directusResult.ok) {
      const reason = mailResult.configured
        ? `We could not deliver your message via email right now. Please email ${CONTACT_EMAIL} or call ${CONTACT_PHONE} directly.`
        : `Contact form email delivery is waiting for SMTP_PASS configuration on the server. Please email ${CONTACT_EMAIL} or call ${CONTACT_PHONE} directly.`;
      return jsonResponse({ error: reason }, 503);
    }

    return jsonResponse(
      {
        ok: true,
        id: 'id' in pgResult ? pgResult.id : 'id' in directusResult ? directusResult.id : undefined,
        emailSent: mailResult.sent,
        savedToDb: pgResult.ok,
        message:
          'Thank you! Your message has been sent. We typically respond within 1–2 business days.',
      },
      201
    );
  } catch {
    return jsonResponse(
      {
        error: `Unable to submit your message right now. Please email ${CONTACT_EMAIL} or call ${CONTACT_PHONE}.`,
      },
      500
    );
  }
};
