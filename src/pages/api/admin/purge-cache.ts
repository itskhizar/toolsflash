import type { APIRoute } from 'astro';
import { jsonResponse, requireSession } from '@/lib/server/auth';
import { purgeCloudflarePaths } from '@/lib/server/cloudflare';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const auth = requireSession(request, ['admin']);
  if ('error' in auth) return auth.error;

  try {
    const body = (await request.json().catch(() => ({}))) as { paths?: string[] };
    const paths =
      Array.isArray(body.paths) && body.paths.length > 0
        ? body.paths.map(String)
        : ['/blog', '/rss.xml', '/'];

    const result = await purgeCloudflarePaths(paths);
    return jsonResponse(result, 200);
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Failed to purge Cloudflare cache.' },
      500
    );
  }
};
