import type { APIRoute } from 'astro';

export const prerender = false;

/**
 * Dynamic IAB ads.txt endpoint for Google AdSense verification.
 * Automatically publishes the authorized seller record the moment
 * PUBLIC_ADSENSE_CLIENT (ca-pub-XXXXXXXXXXXXXXXX) is added to production `.env`.
 */
export const GET: APIRoute = async () => {
  const rawClient = (
    process.env.PUBLIC_ADSENSE_CLIENT ??
    (typeof import.meta !== 'undefined' ? import.meta.env.PUBLIC_ADSENSE_CLIENT : '') ??
    ''
  ).trim();

  const match = rawClient.match(/pub-\d{10,20}/i);
  if (!match) {
    return new Response('# Google AdSense publisher ID (PUBLIC_ADSENSE_CLIENT) not configured yet.\n', {
      status: 404,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
      },
    });
  }

  const pubId = match[0].toLowerCase();
  const body = `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`;
  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
