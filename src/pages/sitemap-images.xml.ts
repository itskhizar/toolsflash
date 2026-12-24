import type { APIRoute } from 'astro';
import { getPublishedPosts } from '@/lib/directus';
import { getActiveCategories } from '@/lib/tools-registry';
import { DEFAULT_OG_IMAGE_PATH, getSiteUrl, resolveAbsoluteUrl } from '@/lib/seo';

export const prerender = false;

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function extractInlineImages(html: string): { src: string; alt: string }[] {
  const results: { src: string; alt: string }[] = [];
  const regex = /<img\b([^>]*)>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const attrs = match[1];
    const srcM = attrs.match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    const altM = attrs.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const src = srcM ? srcM[1] || srcM[2] : '';
    const alt = altM ? altM[1] || altM[2] : '';
    if (src && !src.startsWith('data:')) {
      results.push({ src, alt });
    }
  }
  return results;
}

export const GET: APIRoute = async () => {
  const site = getSiteUrl();
  const { posts } = await getPublishedPosts({ page: 1, pageSize: 100 });
  const entries: string[] = [];

  // Home page image
  entries.push(`  <url>
    <loc>${escapeXml(`${site}/`)}</loc>
    <image:image>
      <image:loc>${escapeXml(resolveAbsoluteUrl(DEFAULT_OG_IMAGE_PATH))}</image:loc>
      <image:title>ToolsFlash Free Browser Tools</image:title>
      <image:caption>Free online tools for PDF, images, video, audio, text, calculators, developer, and spreadsheet files processed in your browser</image:caption>
    </image:image>
  </url>`);

  // Category visual WebP graphics
  for (const cat of getActiveCategories()) {
    entries.push(`  <url>
    <loc>${escapeXml(`${site}/${cat.urlSlug}`)}</loc>
    <image:image>
      <image:loc>${escapeXml(resolveAbsoluteUrl(cat.coverImage))}</image:loc>
      <image:title>${escapeXml(cat.name)}</image:title>
      <image:caption>${escapeXml(cat.coverAlt)}</image:caption>
    </image:image>
  </url>`);
  }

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

  // Published blog post cover + inline images (exclude noindex and redirected legacy slugs)
  for (const post of posts.filter(
    (p) => !p.noindex && !REDIRECTED_BLOG_SLUGS.has(p.slug.toLowerCase())
  )) {
    const imgs: { loc: string; title: string; caption: string }[] = [];
    if (post.cover_image_url) {
      imgs.push({
        loc: resolveAbsoluteUrl(post.cover_image_url),
        title: post.title,
        caption: post.cover_alt || post.cover_caption || post.title,
      });
    }
    for (const inlineImg of extractInlineImages(post.content || '')) {
      imgs.push({
        loc: resolveAbsoluteUrl(inlineImg.src),
        title: inlineImg.alt || post.title,
        caption: inlineImg.alt || post.title,
      });
    }
    if (imgs.length === 0) continue;

    const imageNodes = imgs
      .map(
        (img) => `    <image:image>
      <image:loc>${escapeXml(img.loc)}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>
      <image:caption>${escapeXml(img.caption)}</image:caption>
    </image:image>`
      )
      .join('\n');

    entries.push(`  <url>
    <loc>${escapeXml(`${site}/blog/${post.slug}`)}</loc>
${imageNodes}
  </url>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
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
