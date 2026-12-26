import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { APIRoute } from 'astro';
import { jsonResponse, requireSession } from '@/lib/server/auth';
import { slugifyText } from '@/lib/directus';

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
  const auth = requireSession(request, ['admin', 'publisher']);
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
        { error: 'Unsupported file type. Allowed: WebP (recommended), JPG, PNG, GIF, SVG.' },
        400
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return jsonResponse({ error: 'Image exceeds 5 MB limit.' }, 413);
    }

    const uploadsDir = path.resolve(process.cwd(), 'uploads');
    fs.mkdirSync(uploadsDir, { recursive: true });

    const rawSlug = String(formData.get('slug') || file.name.replace(/\.[^/.]+$/, ''));
    const descriptiveBase = slugifyText(rawSlug).slice(0, 60) || 'blog-image';
    const suffix = crypto.randomBytes(3).toString('hex');
    const rawBuffer = Buffer.from(await file.arrayBuffer());

    // Optimize JPG/PNG/WebP uploads automatically into fast WebP (<= 1200px wide) via sharp when available
    if (file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp') {
      try {
        const sharpMod = await import('sharp');
        const sharp = sharpMod.default;
        const optimized = await sharp(rawBuffer)
          .rotate()
          .resize({ width: 1200, withoutEnlargement: true })
          .webp({ quality: 84 })
          .toBuffer();
        const webpName = `${descriptiveBase}-${suffix}.webp`;
        fs.writeFileSync(path.join(uploadsDir, webpName), optimized);
        return jsonResponse(
          {
            filename: webpName,
            url: `/api/media/${webpName}`,
            size: optimized.byteLength,
            mimeType: 'image/webp',
            optimized: true,
          },
          201
        );
      } catch {
        // Fallback to saving original bytes cleanly if sharp is unavailable in prod runtime
      }
    }

    const safeName = `${descriptiveBase}-${suffix}.${ext}`;
    fs.writeFileSync(path.join(uploadsDir, safeName), rawBuffer);

    return jsonResponse(
      {
        filename: safeName,
        url: `/api/media/${safeName}`,
        size: file.size,
        mimeType: file.type,
        optimized: false,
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
