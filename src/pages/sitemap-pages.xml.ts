import type { APIRoute } from 'astro';
import { LIVE_TOOL_CONFIGS, getActiveCategories } from '@/lib/tools-registry';
import {
  buildPageAlternates,
  getToolAlternates,
  SUPPORTED_LOCALES,
} from '@/data/i18n-tools';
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
    image?: { loc: string; title: string; caption?: string },
    alternates?: { hreflang: string; href: string }[]
  ) => {
    const loc = path === '/' ? `${site}/` : `${site}${path}`;
    const altXml =
      alternates && alternates.length > 1
        ? '\n' +
          alternates
            .map(
              (a) =>
                `    <xhtml:link rel="alternate" hreflang="${escapeXml(a.hreflang)}" href="${escapeXml(a.href)}" />`
            )
            .join('\n') +
          `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml((alternates.find((a) => a.hreflang === 'en') ?? alternates[0]).href)}" />`
        : '';
    const imgXml = image
      ? `\n    <image:image>\n      <image:loc>${escapeXml(resolveAbsoluteUrl(image.loc))}</image:loc>\n      <image:title>${escapeXml(image.title)}</image:title>${
          image.caption ? `\n      <image:caption>${escapeXml(image.caption)}</image:caption>` : ''
        }\n    </image:image>`
      : '';
    entries.push(`  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${buildDate}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>${altXml}${imgXml}
  </url>`);
  };

  // Core hubs (bidirectional 11-language alternates pointing to /sitemap-i18n.xml counterparts)
  pushUrl(
    '/',
    '1.0',
    'weekly',
    {
      loc: DEFAULT_OG_IMAGE_PATH,
      title: 'ToolsFlash — Free Online PDF, Image, Video & Excel Tools',
    },
    buildPageAlternates('/', SUPPORTED_LOCALES)
  );
  pushUrl('/tools', '0.9', 'weekly', undefined, buildPageAlternates('/tools', SUPPORTED_LOCALES));

  // Category landing pages
  for (const cat of getActiveCategories()) {
    pushUrl(
      `/${cat.urlSlug}`,
      '0.85',
      'weekly',
      {
        loc: cat.coverImage,
        title: cat.name,
        caption: cat.coverAlt,
      },
      buildPageAlternates(`/${cat.urlSlug}`, SUPPORTED_LOCALES)
    );
  }

  // Individual static LIVE tool pages (with bidirectional 11-language alternates for Tier-1 flagship tools)
  for (const tool of LIVE_TOOL_CONFIGS) {
    const cat = CATEGORIES[tool.category];
    const alts = getToolAlternates(tool);
    pushUrl(
      getToolUrl(tool),
      '0.9',
      'monthly',
      {
        loc: cat.coverImage,
        title: tool.h1,
        caption: tool.shortDescription,
      },
      alts
    );
  }

  // Editorial & contribution hub
  pushUrl('/write-for-us', '0.6', 'monthly');

  // Legal & trust pages
  for (const legalPath of ['/about', '/contact', '/privacy-policy', '/terms', '/cookie-policy', '/disclaimer']) {
    pushUrl(legalPath, '0.4', 'yearly');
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
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
