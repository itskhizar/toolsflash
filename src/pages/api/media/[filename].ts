import fs from 'node:fs';
import path from 'node:path';
import type { APIRoute } from 'astro';

export const prerender = false;

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
};

export const GET: APIRoute = async ({ params }) => {
  const rawName = params.filename || '';
  // Strict filename allowlist to prevent path traversal
  if (!/^[a-zA-Z0-9._-]+$/.test(rawName)) {
    return new Response('Invalid filename', { status: 400 });
  }

  const uploadsDir = path.resolve(process.cwd(), 'uploads');
  const target = path.resolve(uploadsDir, rawName);
  if (!target.startsWith(uploadsDir) || !fs.existsSync(target)) {
    return new Response('Not found', { status: 404 });
  }

  const ext = path.extname(rawName).toLowerCase();
  const contentType = MIME_BY_EXT[ext] || 'application/octet-stream';
  const data = fs.readFileSync(target);

  return new Response(data, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
