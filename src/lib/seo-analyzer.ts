import type { BlogFaqItem } from '@/lib/directus';

export type SeoCheckStatus = 'pass' | 'warn' | 'fail';

export interface SeoCheckItem {
  id: string;
  label: string;
  status: SeoCheckStatus;
  detail: string;
  weight: number;
}

export interface SeoOutlineItem {
  level: 2 | 3;
  text: string;
}

export interface SecondaryKeywordCoverage {
  keyword: string;
  found: boolean;
  count: number;
}

export interface SeoAnalysisInput {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  seoTitle: string;
  seoDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  coverImage: string;
  coverAlt: string;
  relatedTool: string;
  faqs: BlogFaqItem[];
  noindex: boolean;
}

export interface SeoAnalysisReport {
  score: number; // 0 to 100
  grade: 'Excellent' | 'Good' | 'Needs Work' | 'Poor';
  wordCount: number;
  readingTimeMinutes: number;
  keywordDensityPercent: number;
  primaryKeywordOccurrences: number;
  internalLinkCount: number;
  externalLinkCount: number;
  h2Count: number;
  h3Count: number;
  outline: SeoOutlineItem[];
  secondaryCoverage: SecondaryKeywordCoverage[];
  checks: SeoCheckItem[];
}

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function countOccurrences(haystack: string, needle: string): number {
  const cleanNeedle = needle.trim().toLowerCase();
  if (!cleanNeedle) return 0;
  const regex = new RegExp(escapeRegExp(cleanNeedle), 'gi');
  return (haystack.toLowerCase().match(regex) || []).length;
}

export function extractOutlineHeadings(html: string): SeoOutlineItem[] {
  const outline: SeoOutlineItem[] = [];
  const regex = /<h([23])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const text = stripHtml(match[2]);
    if (text) {
      outline.push({ level: Number(match[1]) as 2 | 3, text });
    }
  }
  return outline;
}

const TAG_STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'best',
  'by',
  'can',
  'do',
  'easy',
  'fast',
  'for',
  'from',
  'guide',
  'how',
  'in',
  'into',
  'is',
  'it',
  'of',
  'on',
  'or',
  'our',
  'step',
  'that',
  'the',
  'this',
  'tips',
  'to',
  'top',
  'under',
  'use',
  'using',
  'way',
  'ways',
  'what',
  'when',
  'why',
  'with',
  'without',
  'you',
  'your',
]);

/**
 * Splits typed or pasted tags on spaces, commas, semicolons, pipes, or newlines so
 * every separate word becomes a clean, deduplicated lowercase SEO tag.
 */
export function parseSmartTags(raw: string, existing: string[] = [], maxTags = 20): string[] {
  const seen = new Set(existing.map((t) => t.trim().toLowerCase()).filter(Boolean));
  const result = existing.map((t) => t.trim().toLowerCase()).filter(Boolean);

  const tokens = raw
    .split(/[\s,;|/]+/)
    .map((token) =>
      token
        .trim()
        .toLowerCase()
        .replace(/^#+/, '')
        .replace(/[^a-z0-9-]/g, '')
        .replace(/^-+|-+$/g, '')
        .slice(0, 32)
    )
    .filter((token) => token.length >= 2);

  for (const token of tokens) {
    if (result.length >= maxTags) break;
    if (!seen.has(token)) {
      seen.add(token);
      result.push(token);
    }
  }
  return result;
}

/**
 * Splits pasted or typed Secondary / LSI keyword phrases on commas, semicolons,
 * newlines, or pipes while keeping multi-word search queries intact.
 */
export function parseSecondaryKeywords(raw: string, existing: string[] = [], maxItems = 15): string[] {
  const seen = new Set(existing.map((k) => k.trim().toLowerCase()).filter(Boolean));
  const result = existing.map((k) => k.trim()).filter(Boolean);

  const phrases = raw
    .split(/[,;\r\n|]+/)
    .map((p) => p.replace(/^[-•*#\s]+/, '').trim())
    .filter((p) => p.length >= 2);

  for (const phrase of phrases) {
    if (result.length >= maxItems) break;
    const key = phrase.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(phrase);
    }
  }
  return result;
}

/**
 * Suggests clean, high-relevance SEO word tags from the post title and focus/secondary keywords.
 */
export function suggestTagsFromPost(opts: {
  title: string;
  primaryKeyword?: string;
  secondaryKeywords?: string[];
  existing?: string[];
}): string[] {
  const source = [
    opts.primaryKeyword || '',
    ...(opts.secondaryKeywords || []),
    opts.title || '',
  ].join(' ');

  const candidates = parseSmartTags(source, [], 30).filter((t) => !TAG_STOP_WORDS.has(t));
  return parseSmartTags(candidates.slice(0, 8).join(' '), opts.existing || [], 20);
}

/**
 * Pure WordPress/Yoast-grade real-time SEO, Keyword, Readability, and AdSense
 * readiness analyzer for ToolsFlash blog posts.
 */
export function analyzeBlogSeo(input: SeoAnalysisInput): SeoAnalysisReport {
  const plainText = stripHtml(input.content || '');
  const words = plainText ? plainText.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 220));

  const kw = input.primaryKeyword.trim().toLowerCase();
  const effectiveSeoTitle = (input.seoTitle || input.title || '').trim();
  const effectiveSeoDesc = (input.seoDescription || input.excerpt || '').trim();
  const first100Words = words.slice(0, 100).join(' ').toLowerCase();

  const kwOccurrences = kw ? countOccurrences(plainText, kw) : 0;
  const kwWordLen = kw ? kw.split(/\s+/).filter(Boolean).length : 0;
  const keywordDensityPercent =
    wordCount > 0 && kwWordLen > 0
      ? Number((((kwOccurrences * kwWordLen) / wordCount) * 100).toFixed(2))
      : 0;

  const outline = extractOutlineHeadings(input.content || '');
  const h2Count = outline.filter((o) => o.level === 2).length;
  const h3Count = outline.filter((o) => o.level === 3).length;
  const hasBodyH1 = /<h1\b/i.test(input.content || '');

  // Link audit
  const linkMatches = Array.from((input.content || '').matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi));
  let internalLinkCount = input.relatedTool.trim() ? 1 : 0;
  let externalLinkCount = 0;
  for (const m of linkMatches) {
    const href = (m[1] || '').trim();
    if (href.startsWith('/') || /^https?:\/\/(www\.)?toolsflash\.org/i.test(href)) {
      internalLinkCount += 1;
    } else if (/^https?:\/\//i.test(href)) {
      externalLinkCount += 1;
    }
  }

  // Inline image alt audit
  const imgMatches = Array.from((input.content || '').matchAll(/<img\b([^>]*)>/gi));
  const missingInlineAlt = imgMatches.filter((m) => {
    const attrs = m[1] || '';
    const altM = attrs.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const altText = altM ? (altM[1] || altM[2] || '').trim() : '';
    return altText.length === 0;
  }).length;

  // Paragraph length check
  const paragraphs = Array.from((input.content || '').matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi))
    .map((m) => stripHtml(m[1]).split(/\s+/).filter(Boolean).length)
    .filter((n) => n > 0);
  const longParagraphCount = paragraphs.filter((n) => n > 150).length;

  // Secondary keyword coverage
  const secondaryCoverage: SecondaryKeywordCoverage[] = input.secondaryKeywords
    .map((k) => k.trim())
    .filter(Boolean)
    .map((keyword) => {
      const count = countOccurrences(`${input.title} ${plainText}`, keyword);
      return { keyword, found: count > 0, count };
    });

  const validFaqCount = input.faqs.filter(
    (f) => f.question.trim().length > 5 && f.answer.trim().length > 10
  ).length;

  const checks: SeoCheckItem[] = [];

  // 1. Focus keyword defined
  checks.push({
    id: 'focus-keyword',
    label: 'Primary Focus Keyword',
    weight: 8,
    status: kw.length >= 3 ? 'pass' : 'fail',
    detail:
      kw.length >= 3
        ? `Targeting "${input.primaryKeyword.trim()}".`
        : 'Add a primary focus keyword (e.g. "compress pdf under 100kb").',
  });

  // 2. Keyword in H1 title
  const kwInTitle = kw.length >= 2 && input.title.toLowerCase().includes(kw);
  checks.push({
    id: 'kw-in-title',
    label: 'Keyword in Post Title (H1)',
    weight: 8,
    status: !kw ? 'warn' : kwInTitle ? 'pass' : 'fail',
    detail: !kw
      ? 'Set a primary keyword first.'
      : kwInTitle
        ? 'Primary keyword appears cleanly in the H1 title.'
        : 'Include your primary keyword naturally inside the H1 post title.',
  });

  // 3. Keyword in URL slug
  const kwSlug = kw.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const kwInSlug =
    kwSlug.length >= 2 &&
    (input.slug.toLowerCase().includes(kwSlug) ||
      kw
        .split(/\s+/)
        .filter((w) => w.length > 2)
        .every((w) => input.slug.toLowerCase().includes(w.replace(/[^a-z0-9]/g, ''))));
  checks.push({
    id: 'kw-in-slug',
    label: 'Keyword in URL Slug',
    weight: 7,
    status: !input.slug ? 'fail' : !kw ? 'warn' : kwInSlug ? 'pass' : 'warn',
    detail: !input.slug
      ? 'URL slug is empty.'
      : kwInSlug
        ? `Clean keyword-rich URL: /blog/${input.slug}`
        : `Consider including your focus keyword words in /blog/${input.slug}.`,
  });

  // 4. SEO Title length & keyword
  const titleLen = effectiveSeoTitle.length;
  const titleGoodLen = titleLen >= 30 && titleLen <= 60;
  checks.push({
    id: 'seo-title',
    label: 'SEO Title (30–60 chars)',
    weight: 8,
    status: titleLen === 0 ? 'fail' : titleGoodLen ? 'pass' : 'warn',
    detail:
      titleLen === 0
        ? 'Enter an SEO title.'
        : titleGoodLen
          ? `${titleLen}/60 characters — fits cleanly in Google search results.`
          : titleLen > 60
            ? `${titleLen}/60 characters — Google may truncate titles over 60 chars.`
            : `${titleLen}/60 characters — consider expanding for higher CTR.`,
  });

  // 5. Meta Description length & keyword
  const descLen = effectiveSeoDesc.length;
  const descGoodLen = descLen >= 115 && descLen <= 155;
  checks.push({
    id: 'seo-description',
    label: 'Meta Description (115–155 chars)',
    weight: 8,
    status: descLen === 0 ? 'fail' : descGoodLen ? 'pass' : 'warn',
    detail:
      descLen === 0
        ? 'Write a compelling meta description (120–155 characters).'
        : descGoodLen
          ? `${descLen}/155 characters — ideal snippet length for Google.`
          : descLen > 155
            ? `${descLen}/155 characters — trim under 155 chars to avoid truncation.`
            : `${descLen}/155 characters — add more context to boost search CTR.`,
  });

  // 6. Keyword in opening paragraph
  const kwInIntro = kw.length >= 2 && first100Words.includes(kw);
  checks.push({
    id: 'kw-in-intro',
    label: 'Keyword in Opening 100 Words',
    weight: 6,
    status: !kw ? 'warn' : kwInIntro ? 'pass' : 'warn',
    detail: !kw
      ? 'Set a focus keyword to check intro relevance.'
      : kwInIntro
        ? 'Primary keyword appears right in the opening section.'
        : 'Mention your primary keyword naturally within the first paragraph.',
  });

  // 7. Keyword density
  let densityStatus: SeoCheckStatus = 'warn';
  let densityDetail = 'Set a primary keyword to measure density.';
  if (kw) {
    if (keywordDensityPercent >= 0.4 && keywordDensityPercent <= 2.6) {
      densityStatus = 'pass';
      densityDetail = `${keywordDensityPercent}% density (${kwOccurrences} matches) — natural, non-spammy distribution.`;
    } else if (keywordDensityPercent > 2.6) {
      densityStatus = 'fail';
      densityDetail = `${keywordDensityPercent}% density (${kwOccurrences} matches) — reduce repetition to avoid keyword stuffing.`;
    } else {
      densityStatus = 'warn';
      densityDetail = `${keywordDensityPercent}% density (${kwOccurrences} matches) — weave the keyword in a couple more times naturally.`;
    }
  }
  checks.push({
    id: 'kw-density',
    label: 'Keyword Density (0.4%–2.5%)',
    weight: 7,
    status: densityStatus,
    detail: densityDetail,
  });

  // 8. Word count & AdSense content depth
  checks.push({
    id: 'word-count',
    label: 'Content Depth (Word Count)',
    weight: 10,
    status: wordCount >= 750 ? 'pass' : wordCount >= 350 ? 'warn' : 'fail',
    detail:
      wordCount >= 750
        ? `${wordCount} words (~${readingTimeMinutes} min read) — strong depth for Google Search & AdSense.`
        : wordCount >= 350
          ? `${wordCount} words — aim for 750+ words with original steps, examples, and troubleshooting.`
          : `${wordCount} words — thin content risk; expand with real helpful steps before publishing.`,
  });

  // 9. Heading hierarchy
  checks.push({
    id: 'headings',
    label: 'Semantic Heading Structure (H2/H3)',
    weight: 8,
    status: hasBodyH1 ? 'fail' : h2Count >= 2 ? 'pass' : 'warn',
    detail: hasBodyH1
      ? 'Avoid <h1> inside article content — the page title is already your H1. Use <h2> and <h3>.'
      : h2Count >= 2
        ? `${h2Count} H2 sections & ${h3Count} H3 subheadings (auto-generates Table of Contents).`
        : 'Add at least 2 clear H2 headings to break up sections and build a Table of Contents.',
  });

  // 10. Internal linking to ToolsFlash tools
  checks.push({
    id: 'internal-links',
    label: 'Internal Topic-Cluster Links',
    weight: 8,
    status: internalLinkCount >= 2 ? 'pass' : internalLinkCount === 1 ? 'warn' : 'fail',
    detail:
      internalLinkCount >= 2
        ? `${internalLinkCount} internal ToolsFlash links/tool connections found.`
        : 'Link to at least 2 relevant ToolsFlash tools or guides (and set a Related Tool) to strengthen internal SEO.',
  });

  // 11. Featured Image & Alt Text (Google Images SEO)
  const hasCover = input.coverImage.trim().length > 0;
  const hasCoverAlt = input.coverAlt.trim().length >= 5;
  checks.push({
    id: 'image-seo',
    label: 'Cover Image & Alt Text',
    weight: 8,
    status:
      hasCover && hasCoverAlt && missingInlineAlt === 0
        ? 'pass'
        : hasCover && !hasCoverAlt
          ? 'fail'
          : 'warn',
    detail:
      !hasCover
        ? 'Upload a 16:9 WebP cover image to qualify for Google Discover & rich article snippets.'
        : !hasCoverAlt
          ? 'Cover image alt text is required for accessibility and Google Images SEO.'
          : missingInlineAlt > 0
            ? `Cover image looks great, but ${missingInlineAlt} inline image(s) are missing alt text.`
            : 'Cover image + alt text verified (and all inline images have alt attributes).',
  });

  // 12. Structured FAQs (FAQPage JSON-LD)
  checks.push({
    id: 'faqs',
    label: 'Structured FAQ Section (Schema)',
    weight: 6,
    status: validFaqCount >= 2 ? 'pass' : 'warn',
    detail:
      validFaqCount >= 2
        ? `${validFaqCount} FAQ items ready for visible accordion & FAQPage JSON-LD.`
        : 'Add 2–5 real reader questions in the FAQ tab to capture People Also Ask traffic.',
  });

  // 13. Readability & scannability
  checks.push({
    id: 'readability',
    label: 'Scannable Paragraphs',
    weight: 4,
    status: longParagraphCount === 0 ? 'pass' : 'warn',
    detail:
      longParagraphCount === 0
        ? 'All paragraphs are concise and mobile-friendly.'
        : `${longParagraphCount} paragraph(s) exceed 150 words — split long walls of text for better mobile readability.`,
  });

  // 14. Indexing readiness
  checks.push({
    id: 'indexing',
    label: 'Search Console Indexability',
    weight: 4,
    status: input.noindex ? 'warn' : 'pass',
    detail: input.noindex
      ? 'noindex is enabled — this post will be excluded from Google Search & sitemap-blog.xml.'
      : 'Indexable — will automatically appear in /sitemap-blog.xml, /sitemap-images.xml, and /rss.xml when published.',
  });

  const totalWeight = checks.reduce((sum, c) => sum + c.weight, 0);
  const earned = checks.reduce((sum, c) => {
    if (c.status === 'pass') return sum + c.weight;
    if (c.status === 'warn') return sum + c.weight * 0.45;
    return sum;
  }, 0);
  const score = Math.round((earned / totalWeight) * 100);
  const grade: SeoAnalysisReport['grade'] =
    score >= 85 ? 'Excellent' : score >= 68 ? 'Good' : score >= 48 ? 'Needs Work' : 'Poor';

  return {
    score,
    grade,
    wordCount,
    readingTimeMinutes,
    keywordDensityPercent,
    primaryKeywordOccurrences: kwOccurrences,
    internalLinkCount,
    externalLinkCount,
    h2Count,
    h3Count,
    outline,
    secondaryCoverage,
    checks,
  };
}
