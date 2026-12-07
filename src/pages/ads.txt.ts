import type { APIRoute } from 'astro';

export const prerender = false;

/**
 * Env-driven ads.txt endpoint.
 * Set PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX in .env once approved by Google AdSense.
 */
export const GET: APIRoute = async () => {
  const rawClient = (
    process.env.PUBLIC_ADSENSE_CLIENT ||
    (typeof import.meta !== 'undefined' && import.meta.env?.PUBLIC_ADSENSE_CLIENT) ||
    ''
  ).trim();

  const pubId = rawClient
    ? rawClient.replace(/^ca-/i, '')
    : 'pub-XXXXXXXXXXXXXXXX';

  const lines = [
    rawClient
      ? '# Authorized Digital Sellers for toolsflash.org'
      : '# Placeholder ads.txt — set PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX in .env after AdSense approval',
    `google.com, ${pubId}, DIRECT, f08c47fec0942fa0`,
  ];

  return new Response(lines.join('\n') + '\n', {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
