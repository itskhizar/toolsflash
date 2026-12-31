import type { APIRoute } from 'astro';
import {
  buildPageAlternates,
  INDEXED_LOCALES,
  INDEXED_NON_DEFAULT_LOCALES,
  LOCALE_META,
} from '@/i18n/locales';
import { getLocalizedToolPath, getToolAlternates, LOCALIZED_TOOLS } from '@/data/i18n-tools';
import { getBlogAlternates, getIndexedLocalizedFlagshipBlogs } from '@/i18n/flagship-blogs';
import { CATEGORIES } from '@/lib/tool-types';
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

/**
 * Lean, AdSense-safe Multilingual Sitemap (/sitemap-i18n.xml) covering 210 high-value native URLs
 * across the 10 core proven high-demand / high-RPM locales (es, zh, hi, ar, pt, id, fr, de, it, vi):
 * - 10 localized Homepages
 * - 150 Tier-1 Flagship Localized Tools (15 tools × 10 core locales)
 * - 50 Flagship Localized Blog Guides (5 native guides × 10 core locales)
 *
 * Secondary locales and directory/category shell pages stay live for visitors with `noindex, follow`
 * and are excluded from this sitemap to strictly avoid Scaled Content Abuse.
 */
export const GET: APIRoute = async () => {
  const site = getSiteUrl();
  const buildDate = new Date().toISOString();
  const entries: string[] = [];

  const pushUrl = (
    path: string,
    priority: string,
    changefreq: string,
    alternates: { hreflang: string; href: string }[],
    image?: { loc: string; title: string; caption?: string }
  ) => {
    const loc = `${site}${path}`;
    const altXml =
      alternates.length > 1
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

  const homeAlts = buildPageAlternates('/', INDEXED_LOCALES);

  // 1. 10 Core Localized Homepages
  for (const locale of INDEXED_NON_DEFAULT_LOCALES) {
    const labels = LOCALE_META[locale].labels;
    pushUrl(`/${locale}`, '0.95', 'weekly', homeAlts, {
      loc: DEFAULT_OG_IMAGE_PATH,
      title: labels.homeH1,
    });
  }

  // 2. 150 Tier-1 Flagship Localized Tool Pages
  for (const entry of LOCALIZED_TOOLS) {
    const cat = CATEGORIES[entry.config.category];
    const alts = getToolAlternates(entry.config);
    pushUrl(getLocalizedToolPath(entry.locale, entry.config), '0.85', 'monthly', alts, {
      loc: cat.coverImage,
      title: entry.config.h1,
      caption: entry.config.shortDescription,
    });
  }

  // 3. 50 Flagship Localized Blog Guides
  for (const guide of getIndexedLocalizedFlagshipBlogs()) {
    const alts = getBlogAlternates(guide.slug);
    pushUrl(`/${guide.locale}/blog/${guide.slug}`, '0.8', 'monthly', alts, {
      loc: guide.coverImage,
      title: guide.title,
      caption: guide.excerpt,
    });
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
