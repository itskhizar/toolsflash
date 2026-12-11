import type { APIRoute } from 'astro';
import { getActiveCategories, getToolsByCategory, LIVE_TOOL_CONFIGS } from '@/lib/tools-registry';
import { getToolUrl } from '@/lib/tool-types';
import { getAllPublishedPosts } from '@/lib/content';
import { getSiteUrl, SITE_MISSION, SITE_NAME } from '@/lib/seo';

export const prerender = false;

/**
 * Dynamic /llms.txt (GEO — Generative Engine Optimization) endpoint.
 * Gives ChatGPT Search, Perplexity, Claude, and Google AI Overviews a clean,
 * structured, zero-JS directory of every live browser-only tool and published guide.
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
    `# ${SITE_NAME} (${site})`,
    '',
    `> ${SITE_MISSION}`,
    '',
    '## Key Facts',
    '- Architecture: Astro static/SSR HTML with isolated client-side islands.',
    `- Live Browser Tools: ${LIVE_TOOL_CONFIGS.length} free utilities across ${categories.length} categories.`,
    '- Privacy: All PDF, image, video/audio, text, calculator, developer, and CSV/Excel tools process files 100% locally in the visitor browser with zero server uploads and no account signup.',
    '- Sitemap: ' + `${site}/sitemap-index.xml`,
    '- RSS Feed: ' + `${site}/rss.xml`,
    '- Guest Contributions: ' + `${site}/write-for-us`,
    '- Contact: ' + `${site}/contact`,
    '',
    '## Tool Categories & Live Utilities',
  ];

  for (const cat of categories) {
    const tools = getToolsByCategory(cat.slug);
    lines.push('', `### ${cat.name} (${site}/${cat.urlSlug})`);
    for (const tool of tools) {
      lines.push(`- [${tool.name}](${site}${getToolUrl(tool)}): ${tool.shortDescription}`);
    }
  }

  if (publishedPosts.length > 0) {
    lines.push('', '## Published Guides & Tutorials');
    for (const post of publishedPosts.slice(0, 40)) {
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
