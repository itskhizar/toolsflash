import type { APIRoute } from 'astro';

export const prerender = false;

/**
 * Permanent redirect from /sitemap.xml to the single canonical /sitemap-index.xml
 * referenced in robots.txt and Google Search Console.
 */
export const GET: APIRoute = async ({ redirect }) => {
  return redirect('/sitemap-index.xml', 301);
};
