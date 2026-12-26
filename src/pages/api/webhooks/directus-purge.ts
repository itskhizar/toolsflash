import crypto from 'node:crypto';
import type { APIRoute } from 'astro';
import { jsonResponse } from '@/lib/server/auth';
import { purgeCloudflarePaths } from '@/lib/server/cloudflare';

export const prerender = false;

function verifySecret(provided: string, expected: string): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Webhook invoked by Directus Flow whenever a blog post is created, updated, or deleted.
 * Purges Cloudflare edge cache for the post URL, home page, blog index, category, RSS, and sitemaps.
 */
export const POST: APIRoute = async ({ request }) => {
  const expectedSecret = (
    process.env.DIRECTUS_WEBHOOK_SECRET ||
    (typeof import.meta !== 'undefined' && import.meta.env?.DIRECTUS_WEBHOOK_SECRET) ||
    ''
  ).trim();

  if (!expectedSecret) {
    return jsonResponse(
      { error: 'DIRECTUS_WEBHOOK_SECRET is not configured on the server.' },
      503
    );
  }

  const authHeader = request.headers.get('authorization') || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const providedSecret = (request.headers.get('x-webhook-secret') || bearerToken).trim();

  if (!verifySecret(providedSecret, expectedSecret)) {
    return jsonResponse({ error: 'Unauthorized webhook request.' }, 401);
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      slug?: string;
      category_slug?: string;
      author_slug?: string;
      payload?: { slug?: string; category_slug?: string; author_slug?: string };
    };

    const slug = (body.slug || body.payload?.slug || '').trim();
    const categorySlug = (body.category_slug || body.payload?.category_slug || '').trim();
    const authorSlug = (body.author_slug || body.payload?.author_slug || '').trim();

    const paths = [
      '/',
      '/blog',
      '/blog/page/2',
      '/pdf-tools',
      '/image-tools',
      '/text-tools',
      '/calculators',
      '/developer-tools',
      '/rss.xml',
      '/sitemap-index.xml',
      '/sitemap-blog.xml',
      '/sitemap-images.xml',
    ];
    if (slug) paths.push(`/blog/${slug}`);
    if (categorySlug) paths.push(`/blog/category/${categorySlug}`);
    if (authorSlug) paths.push(`/blog/author/${authorSlug}`);

    const purge = await purgeCloudflarePaths(paths);
    return jsonResponse({ ok: true, purge });
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Webhook processing failed.' },
      500
    );
  }
};
