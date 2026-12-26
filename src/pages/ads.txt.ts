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

  const lines = rawClient
    ? [
        '# Authorized Digital Sellers for toolsflash.org',
        `google.com, ${rawClient.replace(/^ca-/i, '')}, DIRECT, f08c47fec0942fa0`,
      ]
    : [
        '# Authorized Digital Sellers for toolsflash.org',
        '# Configure PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX in .env once AdSense publisher ID is issued.',
      ];

  return new Response(lines.join('\n') + '\n', {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
