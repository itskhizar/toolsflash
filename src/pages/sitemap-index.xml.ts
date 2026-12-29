import type { APIRoute } from 'astro';
import { getSiteUrl } from '@/lib/seo';
import { getPublishedPosts } from '@/lib/directus';

export const prerender = false;

export const GET: APIRoute = async () => {
  const site = getSiteUrl();
  const now = new Date().toISOString();

  // Hide /blog sitemap from sitemap-index until published posts exist
  let hasPublishedBlogPosts = false;
  try {
    const sample = await getPublishedPosts({ page: 1, pageSize: 1 });
    hasPublishedBlogPosts = sample.posts.some((p) => !p.noindex);
  } catch {
    hasPublishedBlogPosts = false;
  }

  const blogSitemapBlock = hasPublishedBlogPosts
    ? `  <sitemap>
    <loc>${site}/sitemap-blog.xml</loc>
    <lastmod>${now}</lastmod>
  </sitemap>\n`
    : '';

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${site}/sitemap-pages.xml</loc>
    <lastmod>${now}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${site}/sitemap-i18n.xml</loc>
    <lastmod>${now}</lastmod>
  </sitemap>
${blogSitemapBlock}  <sitemap>
    <loc>${site}/sitemap-images.xml</loc>
    <lastmod>${now}</lastmod>
  </sitemap>
</sitemapindex>
`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
};
