import { analyzeBlogSeo, type SeoAnalysisReport } from '../src/lib/seo-analyzer';
import { VERIFIED_TOOLS, type AutomationConfig } from './config';

export interface GeneratedFaq {
  question: string;
  answer: string;
}

export interface GeneratedArticleDraft {
  title: string;
  slug: string;
  excerpt: string;
  seoTitle: string;
  seoDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  tags: string[];
  relatedToolSlug: string;
  categorySlug: string;
  coverAlt: string;
  coverCaption: string;
  contentHtml: string;
  faqs: GeneratedFaq[];
  howToSteps: string[];
  pinterestTitle: string;
  pinterestDescription: string;
  pinterestOverlay: string;
  pinterestBoard: string;
}

export interface PolicyEvaluationResult {
  passed: boolean;
  canAutoPublish: boolean;
  seoReport: SeoAnalysisReport;
  blockingIssues: string[];
  advisories: string[];
}

const VALID_TOOL_URLS = new Set(VERIFIED_TOOLS.map((t) => t.url));

/**
 * Patterns that can trigger Google AdSense policy rejections, YMYL compliance risks,
 * or Google Search Spam Policy (clickbait / misleading / unsubstantiated guarantees).
 */
const PROHIBITED_POLICY_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern: /\b(guaranteed approval|100% guaranteed profit|risk-free return|get rich quick)\b/i,
    reason: 'Contains prohibited misleading financial guarantee language (AdSense/YMYL risk).',
  },
  {
    pattern: /\b(crack|keygen|pirated|bypass copyright|download cracked|hack password)\b/i,
    reason: 'Contains prohibited software piracy or unauthorized access phrasing (AdSense policy violation).',
  },
  {
    pattern: /\b(click here to earn|click ads|support us by clicking)\b/i,
    reason: 'Contains invalid-traffic / ad-click encouragement language (strict AdSense violation).',
  },
  {
    pattern: /\b(lorem ipsum|todo:|tbd|\[insert |placeholder text)\b/i,
    reason: 'Contains unfinished placeholder text (AdSense Low-Value Content rejection risk).',
  },
];

const FINANCE_YMYL_REGEX = /\b(loan|emi|mortgage|interest rate|amortization|salary|tax|credit)\b/i;

/**
 * Enforces Google Search Essentials (Helpful Content / no Scaled Content Abuse),
 * Semrush on-page standards, ToolsFlash 95+ GEO/AEO rubric, and Google AdSense approval policies.
 */
export function evaluateArticlePolicy(opts: {
  article: GeneratedArticleDraft;
  config: AutomationConfig;
  existingBlogSlugs: string[];
  cannibalizationWarnings: string[];
  lastPublishedAt?: Date | null;
}): PolicyEvaluationResult {
  const { article, config, existingBlogSlugs, cannibalizationWarnings, lastPublishedAt } = opts;
  const blockingIssues: string[] = [];
  const advisories: string[] = [];

  const seoReport = analyzeBlogSeo({
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    content: article.contentHtml,
    seoTitle: article.seoTitle,
    seoDescription: article.seoDescription,
    primaryKeyword: article.primaryKeyword,
    secondaryKeywords: article.secondaryKeywords,
    coverImage: `/images/blog/${article.slug}.webp`,
    coverAlt: article.coverAlt,
    relatedTool: article.relatedToolSlug,
    faqs: article.faqs,
    noindex: false,
  });

  // 1. Anti-Scaled-Content-Abuse cadence guard (strict 1-day gap minimum)
  if (lastPublishedAt && !Number.isNaN(lastPublishedAt.getTime())) {
    const hoursSinceLast = (Date.now() - lastPublishedAt.getTime()) / (1000 * 60 * 60);
    if (hoursSinceLast < config.minGapHours) {
      blockingIssues.push(
        `Cadence safety guard: last post was published ${hoursSinceLast.toFixed(
          1
        )}h ago (minimum gap is ${config.minGapHours}h to preserve editorial quality and avoid scaled-content signals).`
      );
    }
  }

  // 2. Duplicate / cannibalization check
  if (existingBlogSlugs.includes(article.slug)) {
    blockingIssues.push(`Slug "/blog/${article.slug}" already exists in CMS.`);
  }
  if (cannibalizationWarnings.length > 0) {
    advisories.push(...cannibalizationWarnings);
  }

  // 3. ToolsFlash SEO + GEO + AEO depth & structural rubric
  if (seoReport.score < config.minSeoScore) {
    blockingIssues.push(
      `ToolsFlash SEO score is ${seoReport.score}/100 (minimum required: ${config.minSeoScore}/100).`
    );
  }
  if (seoReport.wordCount < 850) {
    blockingIssues.push(
      `Article is too thin (${seoReport.wordCount} words; minimum 850 words required for AdSense value & topical depth).`
    );
  }
  if (seoReport.keywordDensityPercent > 2.6) {
    blockingIssues.push(
      `Primary keyword density is ${seoReport.keywordDensityPercent}% (max 2.6% to prevent keyword stuffing).`
    );
  }
  if (!/<strong>\s*(Quick answer|Short answer):/i.test(article.contentHtml)) {
    advisories.push('Missing explicit "<strong>Quick answer:</strong>" AEO lead block.');
  }
  if (!/<table\b/i.test(article.contentHtml)) {
    blockingIssues.push('Missing structured HTML comparison <table> required by ToolsFlash GEO/AEO standard.');
  }
  if (!/<ol\b/i.test(article.contentHtml)) {
    blockingIssues.push('Missing numbered <ol> step-by-step instructions required for HowTo rich results.');
  }
  if (article.faqs.length < 4) {
    blockingIssues.push(`Only ${article.faqs.length} FAQs present (minimum 4 required for FAQPage schema).`);
  }
  if (!/(privacy|local|browser|limit|memory)/i.test(article.contentHtml)) {
    advisories.push('Add an explicit "Privacy & Honest Browser Limits" E-E-A-T section.');
  }

  // 4. Verify all internal tool links resolve to real canonical ToolsFlash routes
  const hrefMatches = Array.from(article.contentHtml.matchAll(/href=["'](\/[^"']+)["']/gi));
  const validBlogSet = new Set(existingBlogSlugs.map((s) => `/blog/${s}`));
  let validToolLinkCount = 0;

  for (const match of hrefMatches) {
    const href = match[1].replace(/\/+$/, '');
    if (VALID_TOOL_URLS.has(href)) {
      validToolLinkCount += 1;
    } else if (href.startsWith('/blog/') && !validBlogSet.has(href) && href !== '/blog') {
      advisories.push(`Unverified internal blog link "${href}" (not found in current CMS list).`);
    }
  }

  if (validToolLinkCount < 2) {
    blockingIssues.push(
      `Only ${validToolLinkCount} verified canonical tool links found (minimum 2 required: 1 primary + 1+ related).`
    );
  }

  // 5. Google AdSense Policy & YMYL E-E-A-T safety checks
  const combinedText = `${article.title} ${article.seoTitle} ${article.seoDescription} ${article.contentHtml}`;
  for (const rule of PROHIBITED_POLICY_PATTERNS) {
    if (rule.pattern.test(combinedText)) {
      blockingIssues.push(rule.reason);
    }
  }

  if (FINANCE_YMYL_REGEX.test(article.title)) {
    const hasDisclaimer = /(informational purposes only|not financial advice|consult a qualified|educational estimates)/i.test(
      article.contentHtml
    );
    if (!hasDisclaimer) {
      advisories.push(
        'Finance/salary topic should include a brief informational-only disclaimer (auto-appended for YMYL E-E-A-T compliance).'
      );
    }
  }

  const passed = blockingIssues.length === 0;
  const canAutoPublish = passed && config.requestedPostStatus === 'published';

  return {
    passed,
    canAutoPublish,
    seoReport,
    blockingIssues,
    advisories,
  };
}

/**
 * Appends a concise, transparent informational disclaimer on finance/calculator guides
 * so YMYL articles stay strictly aligned with Google E-E-A-T and AdSense quality guidelines.
 */
export function ensureYmylDisclaimer(article: GeneratedArticleDraft): GeneratedArticleDraft {
  if (!FINANCE_YMYL_REGEX.test(article.title)) return article;
  if (/(informational purposes only|not financial advice|educational estimates)/i.test(article.contentHtml)) {
    return article;
  }
  return {
    ...article,
    contentHtml: `${article.contentHtml}\n<p><em>Disclaimer: Examples and calculator outputs in this guide are provided for general informational and educational estimates only and do not constitute licensed financial, tax, or legal advice. Always confirm exact terms and fees with your lender or financial institution.</em></p>`,
  };
}

/**
 * Builds clean, Google-valid HowTo + FAQPage JSON-LD structured data matching visible page text.
 */
export function buildArticleJsonLd(opts: {
  siteUrl: string;
  article: GeneratedArticleDraft;
  imageUrl: string;
  publishDateIso: string;
}): Record<string, unknown> {
  const { siteUrl, article, imageUrl, publishDateIso } = opts;
  const canonicalUrl = `${siteUrl}/blog/${article.slug}`;

  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'Article',
      headline: article.title,
      description: article.seoDescription || article.excerpt,
      image: [imageUrl],
      datePublished: publishDateIso,
      dateModified: publishDateIso,
      mainEntityOfPage: canonicalUrl,
      author: {
        '@type': 'Organization',
        name: 'ToolsFlash Editorial',
        url: siteUrl,
      },
      publisher: {
        '@type': 'Organization',
        name: 'ToolsFlash',
        url: siteUrl,
      },
    },
  ];

  if (article.howToSteps.length >= 2) {
    graph.push({
      '@type': 'HowTo',
      name: article.title,
      description: article.excerpt,
      image: imageUrl,
      step: article.howToSteps.map((text, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        name: `Step ${idx + 1}`,
        text,
      })),
    });
  }

  if (article.faqs.length >= 2) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: article.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
