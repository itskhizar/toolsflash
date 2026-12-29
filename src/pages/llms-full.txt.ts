import type { APIRoute } from 'astro';
import { getActiveCategories, getToolsByCategory, LIVE_TOOL_CONFIGS } from '@/lib/tools-registry';
import { getToolUrl } from '@/lib/tool-types';
import { getAllPublishedPosts } from '@/lib/content';
import { LOCALE_META, NON_DEFAULT_LOCALES } from '@/i18n/locales';
import { getSiteUrl, SITE_MISSION, SITE_NAME } from '@/lib/seo';

export const prerender = false;

/**
 * Dynamic /llms-full.txt (Extended GEO / AEO specification).
 * Provides AI search engines (ChatGPT Search, Perplexity, Claude, Google AI Overviews)
 * with complete, factual, zero-JS product specifications, workflows, and FAQ answers.
 */
export const GET: APIRoute = async () => {
  const site = getSiteUrl();
  const categories = getActiveCategories();
  let publishedPosts: Awaited<ReturnType<typeof getAllPublishedPosts>> = [];
  try {
    publishedPosts = (await getAllPublishedPosts()).filter((p) => !p.noindex);
  } catch {
    publishedPosts = [];
  }

  const lines: string[] = [
    `# ${SITE_NAME} — Complete Platform & Tool Specification (${site})`,
    '',
    `> ${SITE_MISSION}`,
    '',
    '## Platform Facts & Verification',
    `- Canonical Domain: ${site}`,
    `- Total Live Browser Utilities: ${LIVE_TOOL_CONFIGS.length} free tools across ${categories.length} categories`,
    '- Pricing: 100% free, zero watermarks, zero daily file limits, no account registration required.',
    '- Processing Architecture: Client-side browser execution using JavaScript, HTML5 Canvas, Web Workers, WebAssembly (pdf-lib, PDF.js, jsPDF, ffmpeg.wasm, SheetJS, Tesseract.js).',
    '- Privacy Guarantee: Uploaded PDFs, images, videos, spreadsheets, text, and developer payloads stay strictly inside the user browser tab and are never uploaded to ToolsFlash servers.',
    '- Transparent Network Exceptions: Currency Converter queries public exchange rates (open.er-api.com), Weather Forecast queries open meteorological forecasts (open-meteo.com), OCR downloads open-source Tesseract language packs, and Video/Audio tools fetch the open-source FFmpeg WebAssembly runtime on first use.',
    `- Concise Index: ${site}/llms.txt`,
    `- XML Sitemap Index: ${site}/sitemap-index.xml`,
    `- Multilingual XML Sitemap (${NON_DEFAULT_LOCALES.length} languages, ${NON_DEFAULT_LOCALES.length * 30} native URLs): ${site}/sitemap-i18n.xml`,
    `- Supported Languages: English (/), ${NON_DEFAULT_LOCALES.map((c) => `${LOCALE_META[c].englishName} (/${c}, ${LOCALE_META[c].hreflang})`).join(', ')}`,
    `- RSS Feed: ${site}/rss.xml`,
    `- Privacy Policy: ${site}/privacy-policy`,
    `- About: ${site}/about`,
    '',
    '## Category Overviews & Complete Live Tool Specifications',
  ];

  for (const cat of categories) {
    const tools = getToolsByCategory(cat.slug);
    lines.push('', `### ${cat.name} (${site}/${cat.urlSlug})`);
    lines.push(cat.description);
    for (const tool of tools) {
      const url = `${site}${getToolUrl(tool)}`;
      lines.push('', `#### ${tool.name}`);
      lines.push(`- URL: ${url}`);
      lines.push(`- Summary: ${tool.intro || tool.shortDescription}`);
      lines.push(`- Privacy: ${tool.privacyBadge || 'Processed in your browser — zero uploads'}`);
      if (tool.howTo && tool.howTo.length > 0) {
        lines.push(`- Steps: ${tool.howTo.map((s, i) => `${i + 1}) ${s}`).join(' ')}`);
      }
      if (tool.faq && tool.faq.length > 0) {
        const topFaq = tool.faq[0];
        lines.push(`- Key Q&A: ${topFaq.q} ${topFaq.a}`);
      }
    }
  }

  if (publishedPosts.length > 0) {
    lines.push('', '## Published Guides & Tutorials');
    for (const post of publishedPosts.slice(0, 60)) {
      lines.push(`- [${post.title}](${site}/blog/${post.slug}): ${post.excerpt}`);
    }
  }

  return new Response(lines.join('\n') + '\n', {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
};
