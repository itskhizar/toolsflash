import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { APIRoute } from 'astro';
import { jsonResponse, requireSession } from '@/lib/server/auth';

export const prerender = false;

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
};

export const POST: APIRoute = async ({ request }) => {
  const auth = requireSession(request, ['admin', 'editor']);
  if ('error' in auth) return auth.error;

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return jsonResponse({ error: 'No image file provided.' }, 400);
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return jsonResponse(
        { error: 'Unsupported file type. Allowed: JPG, PNG, WebP, GIF, SVG.' },
        400
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return jsonResponse({ error: 'Image exceeds 5 MB limit.' }, 413);
    }

    const uploadsDir = path.resolve(process.cwd(), 'uploads');
    fs.mkdirSync(uploadsDir, { recursive: true });

    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(path.join(uploadsDir, safeName), buffer);

    return jsonResponse(
      {
        filename: safeName,
        url: `/api/media/${safeName}`,
        size: file.size,
        mimeType: file.type,
      },
      201
    );
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Upload failed.' },
      500
    );
  }
};
