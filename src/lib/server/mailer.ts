import nodemailer, { type Transporter } from 'nodemailer';
import { CONTACT_EMAIL, SITE_NAME } from '@/lib/seo';

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  to: string;
  sendAutoReply: boolean;
}

export interface ContactEmailPayload {
  name: string;
  email: string;
  phone?: string;
  topic: string;
  message: string;
}

export interface SendMailResult {
  sent: boolean;
  configured: boolean;
  messageId?: string;
  error?: string;
}

const DEFAULT_SMTP_HOST = 'smtp.gmail.com';
const DEFAULT_SMTP_PORT = 587;

let cachedTransporter: Transporter | null = null;
let cachedTransportKey = '';

function envVal(key: string): string {
  const fromProcess = typeof process !== 'undefined' ? process.env[key] : undefined;
  if (typeof fromProcess === 'string' && fromProcess.trim().length > 0) {
    return fromProcess.trim();
  }
  const fromMeta =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env[key] as string | undefined)
      : undefined;
  return typeof fromMeta === 'string' ? fromMeta.trim() : '';
}

/**
 * Reads lightweight SMTP settings from environment variables.
 * Defaults host to `smtp.gmail.com:587` and sender/recipient to `azamwaseem44@gmail.com`
 * so setting `SMTP_PASS` (or `GMAIL_APP_PASSWORD`) is enough to activate delivery,
 * while custom SMTP providers (Brevo, Zoho, Postmark, Mailgun, cPanel) can override
 * `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, and `SMTP_USER`.
 */
export function getSmtpConfig(): SmtpConfig {
  const pass = (envVal('SMTP_PASS') || envVal('GMAIL_APP_PASSWORD')).replace(/\s+/g, '');
  const host = envVal('SMTP_HOST') || DEFAULT_SMTP_HOST;
  const rawPort = Number(envVal('SMTP_PORT') || String(DEFAULT_SMTP_PORT));
  const port = Number.isFinite(rawPort) && rawPort > 0 ? rawPort : DEFAULT_SMTP_PORT;
  const secureEnv = envVal('SMTP_SECURE').toLowerCase();
  const secure = secureEnv ? secureEnv === 'true' : port === 465;
  const user = envVal('SMTP_USER') || CONTACT_EMAIL;
  const to = envVal('CONTACT_TO_EMAIL') || CONTACT_EMAIL;
  const from = envVal('SMTP_FROM') || `"${SITE_NAME}" <${user}>`;
  const sendAutoReply = envVal('SMTP_SEND_AUTOREPLY').toLowerCase() === 'true';

  return { host, port, secure, user, pass, from, to, sendAutoReply };
}

export function isSmtpConfigured(cfg: SmtpConfig = getSmtpConfig()): boolean {
  return Boolean(cfg.host && cfg.user && cfg.pass);
}

function getPooledTransporter(cfg: SmtpConfig): Transporter {
  const key = `${cfg.host}|${cfg.port}|${cfg.secure}|${cfg.user}|${cfg.pass.length}`;
  if (cachedTransporter && cachedTransportKey === key) {
    return cachedTransporter;
  }

  cachedTransporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    pool: true,
    maxConnections: 2,
    maxMessages: 50,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
  cachedTransportKey = key;
  return cachedTransporter;
}

export function escapeEmailHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildContactEmailBodies(payload: ContactEmailPayload): {
  subject: string;
  text: string;
  html: string;
} {
  const subject = `[${SITE_NAME}] ${payload.topic} — from ${payload.name}`;
  const text = [
    `New contact message submitted on ${SITE_NAME}`,
    `----------------------------------------`,
    `Name:  ${payload.name}`,
    `Email: ${payload.email}`,
    ...(payload.phone ? [`Phone: ${payload.phone}`] : []),
    `Topic: ${payload.topic}`,
    ``,
    `Message:`,
    payload.message,
  ].join('\n');

  const html = `<!doctype html>
<html lang="en">
<body style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#f8fafc;color:#0f172a;padding:24px;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;">
    <h2 style="margin:0 0 16px;color:#be123c;font-size:20px;">New Contact Form Message (${escapeEmailHtml(SITE_NAME)})</h2>
    <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:16px;">
      <tr><td style="padding:6px 0;font-weight:700;width:90px;">Name:</td><td style="padding:6px 0;">${escapeEmailHtml(payload.name)}</td></tr>
      <tr><td style="padding:6px 0;font-weight:700;">Email:</td><td style="padding:6px 0;"><a href="mailto:${escapeEmailHtml(payload.email)}">${escapeEmailHtml(payload.email)}</a></td></tr>
      ${
        payload.phone
          ? `<tr><td style="padding:6px 0;font-weight:700;">Phone:</td><td style="padding:6px 0;">${escapeEmailHtml(payload.phone)}</td></tr>`
          : ''
      }
      <tr><td style="padding:6px 0;font-weight:700;">Topic:</td><td style="padding:6px 0;">${escapeEmailHtml(payload.topic)}</td></tr>
    </table>
    <div style="border-top:1px solid #e2e8f0;padding-top:16px;">
      <p style="margin:0 0 8px;font-weight:700;font-size:14px;">Message:</p>
      <p style="margin:0;white-space:pre-wrap;line-height:1.6;font-size:14px;color:#334155;">${escapeEmailHtml(payload.message)}</p>
    </div>
  </div>
</body>
</html>`;

  return { subject, text, html };
}

export async function verifySmtpConnection(): Promise<{ ok: boolean; error?: string }> {
  const cfg = getSmtpConfig();
  if (!isSmtpConfigured(cfg)) {
    return { ok: false, error: 'SMTP_PASS is not configured in environment.' };
  }
  try {
    const transporter = getPooledTransporter(cfg);
    await transporter.verify();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'SMTP verification failed',
    };
  }
}

export async function sendContactNotificationEmail(
  payload: ContactEmailPayload
): Promise<SendMailResult> {
  const cfg = getSmtpConfig();
  if (!isSmtpConfigured(cfg)) {
    return { sent: false, configured: false };
  }

  try {
    const transporter = getPooledTransporter(cfg);
    const { subject, text, html } = buildContactEmailBodies(payload);

    const info = await transporter.sendMail({
      from: cfg.from,
      to: cfg.to,
      replyTo: `"${payload.name.replace(/"/g, '')}" <${payload.email}>`,
      subject,
      text,
      html,
    });

    if (cfg.sendAutoReply) {
      await transporter
        .sendMail({
          from: cfg.from,
          to: payload.email,
          subject: `We received your message — ${SITE_NAME}`,
          text: `Hi ${payload.name},\n\nThank you for contacting ${SITE_NAME}. We have received your message regarding "${payload.topic}" and typically respond within 1-2 business days.\n\nBest regards,\n${SITE_NAME} Support`,
        })
        .catch(() => {
          // Never fail main submission if optional auto-reply fails
        });
    }

    return { sent: true, configured: true, messageId: info.messageId };
  } catch (err) {
    // Reset cached transporter on failure so next attempt opens a fresh socket
    cachedTransporter = null;
    cachedTransportKey = '';
    return {
      sent: false,
      configured: true,
      error: err instanceof Error ? err.message : 'SMTP delivery failed',
    };
  }
}
