import type { APIRoute } from 'astro';
import { LIVE_TOOL_CONFIGS, getActiveCategories } from '@/lib/tools-registry';
import { CATEGORIES, getToolUrl } from '@/lib/tool-types';
import { DEFAULT_OG_IMAGE_PATH, getSiteUrl, resolveAbsoluteUrl } from '@/lib/seo';

export const prerender = true;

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
  const buildDate = new Date().toISOString();
  const entries: string[] = [];

  const pushUrl = (
    path: string,
    priority: string,
    changefreq: string,
    image?: { loc: string; title: string; caption?: string }
  ) => {
    const loc = path === '/' ? `${site}/` : `${site}${path}`;
    const imgXml = image
      ? `\n    <image:image>\n      <image:loc>${escapeXml(resolveAbsoluteUrl(image.loc))}</image:loc>\n      <image:title>${escapeXml(image.title)}</image:title>${
          image.caption ? `\n      <image:caption>${escapeXml(image.caption)}</image:caption>` : ''
        }\n    </image:image>`
      : '';
    entries.push(`  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${buildDate}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>${imgXml}
  </url>`);
  };

  // Core hubs
  pushUrl('/', '1.0', 'weekly', {
    loc: DEFAULT_OG_IMAGE_PATH,
    title: 'ToolsFlash — Free Online PDF, Image, Video & Excel Tools',
  });
  pushUrl('/tools', '0.9', 'weekly');

  // Category landing pages
  for (const cat of getActiveCategories()) {
    pushUrl(`/${cat.urlSlug}`, '0.85', 'weekly', {
      loc: cat.coverImage,
      title: cat.name,
      caption: cat.coverAlt,
    });
  }

  // Individual static LIVE tool pages only (never planned/placeholder tools)
  for (const tool of LIVE_TOOL_CONFIGS) {
    const cat = CATEGORIES[tool.category];
    pushUrl(getToolUrl(tool), '0.9', 'monthly', {
      loc: cat.coverImage,
      title: tool.h1,
      caption: tool.shortDescription,
    });
  }

  // Editorial & contribution hub
  pushUrl('/write-for-us', '0.6', 'monthly');

  // Legal & trust pages
  for (const legalPath of ['/about', '/contact', '/privacy-policy', '/terms', '/cookie-policy', '/disclaimer']) {
    pushUrl(legalPath, '0.4', 'yearly');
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
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
