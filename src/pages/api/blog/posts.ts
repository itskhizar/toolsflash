import type { APIRoute } from 'astro';
import { getPublishedPosts } from '@/lib/directus';

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const page = Number(url.searchParams.get('page') || '1');
  const pageSize = Number(url.searchParams.get('pageSize') || '10');
  const categorySlug = url.searchParams.get('category') || undefined;

  const data = await getPublishedPosts({
    page: Number.isFinite(page) ? page : 1,
    pageSize: Number.isFinite(pageSize) ? pageSize : 10,
    categorySlug,
  });

  return new Response(JSON.stringify(data), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
};
