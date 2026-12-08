#!/usr/bin/env node
/**
 * Quick lightweight SMTP verifier for ToolsFlash (`npm run test:smtp`).
 * Loads .env automatically (Node 22+) and tests your SMTP login without starting the full server.
 * Pass `--send` to send a live test email to CONTACT_TO_EMAIL (default: azamwaseem44@gmail.com).
 */
import nodemailer from 'nodemailer';

const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
const port = Number(process.env.SMTP_PORT || '587');
const secure = process.env.SMTP_SECURE
  ? process.env.SMTP_SECURE.toLowerCase() === 'true'
  : port === 465;
const user = (process.env.SMTP_USER || 'azamwaseem44@gmail.com').trim();
const pass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
const to = (process.env.CONTACT_TO_EMAIL || 'azamwaseem44@gmail.com').trim();
const from = (process.env.SMTP_FROM || `"ToolsFlash" <${user}>`).trim();

if (!pass) {
  console.error(
    'FAIL: SMTP_PASS is missing. Set SMTP_PASS=<16-char-gmail-app-password> in .env and re-run.'
  );
  process.exit(1);
}

console.log(`Testing SMTP connection -> ${host}:${port} (secure=${secure}, user=${user})...`);

const transporter = nodemailer.createTransport({
  host,
  port,
  secure,
  auth: { user, pass },
  connectionTimeout: 10_000,
  greetingTimeout: 10_000,
});

try {
  await transporter.verify();
  console.log('PASS: SMTP authentication and TLS handshake succeeded!');

  if (process.argv.includes('--send')) {
    const info = await transporter.sendMail({
      from,
      to,
      subject: '[ToolsFlash] SMTP Delivery Test',
      text: `ToolsFlash SMTP test succeeded at ${new Date().toISOString()} via ${host}:${port}.`,
    });
    console.log(`PASS: Test email sent to ${to} (messageId=${info.messageId})`);
  } else {
    console.log('Tip: run `npm run test:smtp -- --send` to send a real test email.');
  }
} catch (err) {
  console.error('FAIL: SMTP error:', err instanceof Error ? err.message : err);
  process.exit(1);
}
