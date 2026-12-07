import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getPublishedPosts } from '@/lib/directus';
import { getSiteUrl, SITE_NAME } from '@/lib/seo';

export const prerender = false;

export const GET: APIRoute = async (context) => {
  const { posts } = await getPublishedPosts({ page: 1, pageSize: 30 });
  const site = context.site?.toString() || getSiteUrl();

  const response = await rss({
    title: `${SITE_NAME} Blog`,
    description:
      'Practical articles on PDFs, image optimization, permanent QR codes, calculators, and privacy-first browser utilities.',
    site,
    items: posts
      .filter((post) => !post.noindex)
      .map((post) => ({
        title: post.title,
        pubDate: new Date(post.publish_date),
        description: post.excerpt,
        link: `/blog/${post.slug}`,
        categories: post.category ? [post.category.name] : [],
      })),
    customData: '<language>en-us</language>',
  });

  response.headers.set('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  return response;
};
