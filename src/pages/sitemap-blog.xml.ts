import type { APIRoute } from 'astro';
import {
  BLOG_FEED_PAGE_SIZE,
  getAllPublishedPosts,
  getBlogAuthors,
  getBlogCategories,
} from '@/lib/directus';
import { getSiteUrl, resolveAbsoluteUrl } from '@/lib/seo';
import { buildPageAlternates, SUPPORTED_LOCALES } from '@/i18n/locales';
import { getBlogAlternates } from '@/i18n/flagship-blogs';

export const prerender = false;

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async () => {
  const site = getSiteUrl();
  const [allPosts, categories, authors] = await Promise.all([
    getAllPublishedPosts(),
    getBlogCategories(),
    getBlogAuthors(),
  ]);

  // Exclude noindex posts and any legacy blog slugs permanently redirected by middleware
  const REDIRECTED_BLOG_SLUGS = new Set([
    'salary-to-hourly-calculator',
    'pawl',
    'image-rotator-a-simple-tool-for-perfect-image-orientation',
    'image-compressor-to-50kb-compress-jpeg-png-online-for-free',
    'image-to-text-what-it-is-and-how-to-extract-text-from-images',
    'image-to-text-converter-extract-text-from-jpg-png-images',
    'background-studio-as-an-ai-image-tool',
    'best-new-and-emerging-technologies-in-2026',
  ]);
  const indexablePosts = allPosts.filter(
    (p) => !p.noindex && !REDIRECTED_BLOG_SLUGS.has(p.slug.toLowerCase())
  );
  const now = new Date().toISOString();
  const entries: string[] = [];

  // Hide /blog from sitemap until published posts exist
  if (indexablePosts.length === 0) {
    const emptyXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
</urlset>
`;
    return new Response(emptyXml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
      },
    });
  }

  const buildAltXml = (alts: { hreflang: string; href: string }[]): string => {
    if (alts.length <= 1) return '';
    const defaultHref = (alts.find((a) => a.hreflang === 'en') ?? alts[0]).href;
    return (
      '\n' +
      alts
        .map(
          (a) =>
            `    <xhtml:link rel="alternate" hreflang="${escapeXml(a.hreflang)}" href="${escapeXml(a.href)}" />`
        )
        .join('\n') +
      `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(defaultHref)}" />`
    );
  };

  // Blog index (with 11-language alternates pointing to /<lang>/blog in sitemap-i18n.xml)
  entries.push(`  <url>
    <loc>${escapeXml(`${site}/blog`)}</loc>
    <lastmod>${indexablePosts[0]?.updated_at || indexablePosts[0]?.publish_date || now}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.85</priority>${buildAltXml(buildPageAlternates('/blog', SUPPORTED_LOCALES))}
  </url>`);

  // Blog pagination pages (matches BLOG_FEED_PAGE_SIZE = 9)
  const totalPages = Math.max(1, Math.ceil(indexablePosts.length / BLOG_FEED_PAGE_SIZE));
  for (let p = 2; p <= totalPages; p++) {
    const firstOnPage = indexablePosts[(p - 1) * BLOG_FEED_PAGE_SIZE];
    entries.push(`  <url>
    <loc>${escapeXml(`${site}/blog/page/${p}`)}</loc>
    <lastmod>${firstOnPage?.updated_at || firstOnPage?.publish_date || now}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.6</priority>
  </url>`);
  }

  // Published blog posts with image extension + 11-language alternates for flagship localized guides
  for (const post of indexablePosts) {
    const altXml = buildAltXml(getBlogAlternates(post.slug));
    const imgXml = post.cover_image_url
      ? `\n    <image:image>\n      <image:loc>${escapeXml(resolveAbsoluteUrl(post.cover_image_url))}</image:loc>\n      <image:title>${escapeXml(post.title)}</image:title>\n      <image:caption>${escapeXml(post.cover_alt || post.excerpt || post.title)}</image:caption>\n    </image:image>`
      : '';
    entries.push(`  <url>
    <loc>${escapeXml(`${site}/blog/${post.slug}`)}</loc>
    <lastmod>${post.updated_at || post.publish_date}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>${altXml}${imgXml}
  </url>`);
  }

  // Blog categories (only include categories with >= 1 published indexable post to avoid thin/empty archive indexing)
  const activeCategorySlugs = new Set(
    indexablePosts.map((p) => p.category?.slug).filter((s): s is string => Boolean(s))
  );
  for (const cat of categories) {
    if (!activeCategorySlugs.has(cat.slug)) continue;
    entries.push(`  <url>
    <loc>${escapeXml(`${site}/blog/category/${cat.slug}`)}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.65</priority>
  </url>`);
  }

  // Blog authors (only include authors with >= 1 published indexable post)
  const activeAuthorSlugs = new Set(
    indexablePosts.map((p) => p.author?.slug).filter((s): s is string => Boolean(s))
  );
  for (const author of authors) {
    if (!activeAuthorSlugs.has(author.slug)) continue;
    entries.push(`  <url>
    <loc>${escapeXml(`${site}/blog/author/${author.slug}`)}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries.join('\n')}
</urlset>
`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
};
