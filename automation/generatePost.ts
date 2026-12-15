import { GoogleGenAI, Type } from '@google/genai';
import slugify from 'slugify';
import {
  findPrimaryTool,
  loadAutomationConfig,
  pickRelatedTools,
  type AutomationConfig,
  type ToolReference,
} from './config';
import { generateBrandedCoverWebp, type GeneratedCoverAssets } from './coverImage';
import { fetchExistingPosts } from './cmsClient';
import {
  buildArticleJsonLd,
  ensureYmylDisclaimer,
  evaluateArticlePolicy,
  type GeneratedArticleDraft,
  type PolicyEvaluationResult,
} from './policyGuard';
import { runTopicResearch, type TopicResearchBundle } from './research';

export interface GeneratePostInput {
  topic: string;
  notes?: string;
  targetToolSlug?: string;
  config?: AutomationConfig;
  saveImagesLocally?: boolean;
}

export interface GeneratePostOutput {
  article: GeneratedArticleDraft;
  research: TopicResearchBundle;
  policy: PolicyEvaluationResult;
  cover: GeneratedCoverAssets;
  jsonLd: Record<string, unknown>;
  primaryTool: ToolReference;
  relatedTools: ToolReference[];
}

function makeCleanSlug(value: string): string {
  return slugify(value, {
    lower: true,
    strict: true,
    trim: true,
  }).slice(0, 72);
}

function extractSeedKeyword(topic: string, notes: string | undefined, tool: ToolReference): string {
  if (notes) {
    const kwMatch = notes.match(/primary\s*keyword\s*:\s*([^\n|]+)/i);
    if (kwMatch?.[1]?.trim()) return kwMatch[1].trim();
  }
  const cleaned = topic
    .replace(/\(\d{4}\)/g, '')
    .replace(/[:|–—].*$/, '')
    .trim();
  if (cleaned.length >= 6 && cleaned.length <= 55) {
    return cleaned.toLowerCase();
  }
  return tool.keywords[0] || tool.name.toLowerCase();
}

function buildGeminiPrompt(opts: {
  topic: string;
  notes?: string;
  primaryTool: ToolReference;
  relatedTools: ToolReference[];
  research: TopicResearchBundle;
}): string {
  const { topic, notes, primaryTool, relatedTools, research } = opts;

  const toolLinksBlock = [primaryTool, ...relatedTools]
    .map((t) => `- ${t.name}: href="${t.url}" (${t.summary} | Library: ${t.library})`)
    .join('\n');

  const existingBlogLinksBlock =
    research.relatedExistingPosts.length > 0
      ? research.relatedExistingPosts
          .map((p) => `- ${p.title}: href="/blog/${p.slug}"`)
          .join('\n')
      : '- (No existing sibling blog posts matched; link only to verified tool URLs above.)';

  const gscQueriesBlock =
    research.gscRisingQueries.length > 0
      ? research.gscRisingQueries
          .slice(0, 8)
          .map(
            (q) =>
              `- "${q.query}" (impressions: ${q.impressions}, ctr: ${q.ctr}%, pos: ${q.position})`
          )
          .join('\n')
      : '- No live GSC queries available for this seed yet.';

  const keywordIdeasBlock =
    research.keywordSuggestions.length > 0
      ? research.keywordSuggestions
          .slice(0, 10)
          .map((k) => `- ${k.keyword} (${k.source}${k.volume ? `, vol ${k.volume}` : ''})`)
          .join('\n')
      : `- ${primaryTool.keywords.join(', ')}`;

  const cannibalizationBlock =
    research.cannibalizationWarnings.length > 0
      ? `Avoid overlapping existing pages:\n${research.cannibalizationWarnings.join('\n')}`
      : 'No cannibalization conflicts detected.';

  return `You are a senior technical writer and SEO/GEO/AEO content engineer for ToolsFlash (https://toolsflash.org), a free, 100% browser-side utility platform where files never leave the user's device.

Write a deeply helpful, human-first, publication-grade article that satisfies:
1. Google Search Essentials & Helpful Content (people-first depth, zero fluff, zero invented statistics, zero misleading claims).
2. Google AdSense Approval Quality Standards (original practical explanations, clean semantic HTML, transparent limitations, informational disclaimer if finance/career related).
3. ToolsFlash 95+ SEO, GEO (Generative Engine Optimization), and AEO (Answer Engine Optimization) standards.

TARGET TOPIC:
- Title / Topic: ${topic}
- Primary Focus Keyword: ${research.primaryKeyword}
- Additional Editorial Notes: ${notes || 'None'}

VERIFIED INTERNAL TOOL URLS (Use ONLY these exact href paths; include the primary tool in paragraph 1 and 2-3 related tools naturally in the body/closing):
${toolLinksBlock}

EXISTING BLOG POSTS FOR CONTEXTUAL INTERNAL LINKS (Include 1-2 naturally if relevant):
${existingBlogLinksBlock}

LIVE RESEARCH SIGNALS (GSC + Semrush/Autocomplete):
GSC Rising / Low-CTR Queries:
${gscQueriesBlock}

Related High-Intent Keywords:
${keywordIdeasBlock}

Cannibalization Check:
${cannibalizationBlock}

STRICT CONTENT & STRUCTURE REQUIREMENTS:
- Length: 1,150 to 1,550 words of genuinely actionable, specific, accurate HTML (no <h1> tag inside contentHtml; use <h2> and <h3> cleanly).
- Opening paragraph (first 40–65 words): Start with <p><strong>Quick answer:</strong> ...</p> directly answering the search query in plain language and linking to the primary tool (${primaryTool.url}).
- Region-inclusive terminology: Naturally mention practical international details where relevant (e.g., A4 and US Letter, MB/KB upload limits, Windows, Mac, iPhone, and Android).
- Comparison Table: Include at least one clean HTML <table> comparing methods, formats, settings, or browser vs. cloud trade-offs.
- Numbered How-To Section: Include an <ol><li>...</li></ol> section with 4–6 clear, exact step-by-step instructions using ToolsFlash.
- E-E-A-T & Honest Browser Limits Section: Include a dedicated <h2>Privacy &amp; Honest Browser Limits</h2> citing the real browser library (${primaryTool.library}) and honest edge cases (e.g., device memory cap, encrypted files, or complex layouts).
- No fabricated numbers or fake studies. Only cite verifiable math, real browser limits, or standard specifications.
- SEO Title: 45–60 characters, front-load primary keyword, end with "| ToolsFlash".
- Meta Description: 125–155 characters, clear benefit + primary keyword + privacy angle.
- FAQs: 5 real "People Also Ask" questions with crisp 2–3 sentence self-contained answers.
- Pinterest Copy: Include a click-worthy, non-clickbait Pinterest Pin title, description (with 4–5 relevant hashtags), and short 3-part text overlay separated by " • ".`;
}

export async function generateSeoGeoPost(input: GeneratePostInput): Promise<GeneratePostOutput> {
  const config = input.config || loadAutomationConfig();
  if (!config.geminiApiKey) {
    throw new Error('GEMINI_API_KEY is required to run generatePost.ts.');
  }

  const primaryTool = findPrimaryTool(
    `${input.topic} ${input.notes || ''}`,
    input.targetToolSlug
  );
  const relatedTools = pickRelatedTools(primaryTool, 3);
  const seedKeyword = extractSeedKeyword(input.topic, input.notes, primaryTool);

  const { posts: existingPosts, lastPublishedAt } = await fetchExistingPosts(config);
  const research = await runTopicResearch({
    config,
    topic: input.topic,
    primaryKeyword: seedKeyword,
    primaryTool,
    existingPosts,
  });

  const ai = new GoogleGenAI({ apiKey: config.geminiApiKey });
  const prompt = buildGeminiPrompt({
    topic: input.topic,
    notes: input.notes,
    primaryTool,
    relatedTools,
    research,
  });

  const response = await ai.models.generateContent({
    model: config.geminiModel,
    contents: prompt,
    config: {
      temperature: 0.4,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        required: [
          'title',
          'slug',
          'excerpt',
          'seoTitle',
          'seoDescription',
          'primaryKeyword',
          'secondaryKeywords',
          'tags',
          'coverAlt',
          'coverCaption',
          'contentHtml',
          'faqs',
          'howToSteps',
          'pinterestTitle',
          'pinterestDescription',
          'pinterestOverlay',
        ],
        properties: {
          title: { type: Type.STRING },
          slug: { type: Type.STRING },
          excerpt: { type: Type.STRING },
          seoTitle: { type: Type.STRING },
          seoDescription: { type: Type.STRING },
          primaryKeyword: { type: Type.STRING },
          secondaryKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          tags: { type: Type.ARRAY, items: { type: Type.STRING } },
          coverAlt: { type: Type.STRING },
          coverCaption: { type: Type.STRING },
          contentHtml: { type: Type.STRING },
          faqs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              required: ['question', 'answer'],
              properties: {
                question: { type: Type.STRING },
                answer: { type: Type.STRING },
              },
            },
          },
          howToSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
          pinterestTitle: { type: Type.STRING },
          pinterestDescription: { type: Type.STRING },
          pinterestOverlay: { type: Type.STRING },
        },
      },
    },
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error('Gemini returned an empty response while generating the blog post.');
  }

  const parsed = JSON.parse(rawText) as Omit<
    GeneratedArticleDraft,
    'relatedToolSlug' | 'categorySlug' | 'pinterestBoard'
  >;

  const cleanSlug = makeCleanSlug(parsed.slug || parsed.title || input.topic);
  let article: GeneratedArticleDraft = {
    ...parsed,
    slug: cleanSlug,
    seoTitle: parsed.seoTitle.trim().slice(0, 60),
    seoDescription: parsed.seoDescription.trim().slice(0, 155),
    relatedToolSlug: primaryTool.slug,
    categorySlug: primaryTool.blogCategorySlug,
    pinterestBoard: primaryTool.board,
  };

  // Auto-attach YMYL informational disclaimer for finance/calculator guides
  article = ensureYmylDisclaimer(article);

  const policy = evaluateArticlePolicy({
    article,
    config,
    existingBlogSlugs: existingPosts.map((p) => p.slug),
    cannibalizationWarnings: research.cannibalizationWarnings,
    lastPublishedAt,
  });

  const cover = await generateBrandedCoverWebp({
    slug: article.slug,
    title: article.title,
    categoryLabel: primaryTool.category,
    toolName: primaryTool.name,
    pinterestOverlay: article.pinterestOverlay,
    saveToPublicDir: input.saveImagesLocally ?? (!config.directusUrl && Boolean(config.databaseUrl)),
    includePinterestGraphic: true,
  });

  const publishDateIso = new Date().toISOString();
  const imageUrl = `${config.siteUrl}${cover.localPath || `/images/blog/${cover.filename}`}`;
  const jsonLd = buildArticleJsonLd({
    siteUrl: config.siteUrl,
    article,
    imageUrl,
    publishDateIso,
  });

  return {
    article,
    research,
    policy,
    cover,
    jsonLd,
    primaryTool,
    relatedTools,
  };
}

// Standalone CLI mode: npx tsx automation/generatePost.ts "Your Topic"
const isDirectExecution =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  process.argv[1].replace(/\\/g, '/').endsWith('automation/generatePost.ts');

if (isDirectExecution) {
  const topicArg = process.argv.slice(2).join(' ').trim();
  if (!topicArg) {
    console.error('Usage: npx tsx automation/generatePost.ts "<Topic Title>"');
    process.exit(1);
  }

  generateSeoGeoPost({ topic: topicArg, saveImagesLocally: true })
    .then((result) => {
      console.log(
        JSON.stringify(
          {
            slug: result.article.slug,
            title: result.article.title,
            seoScore: result.policy.seoReport.score,
            grade: result.policy.seoReport.grade,
            wordCount: result.policy.seoReport.wordCount,
            passedPolicyGate: result.policy.passed,
            blockingIssues: result.policy.blockingIssues,
            advisories: result.policy.advisories,
            coverLocalPath: result.cover.localPath,
            pinterestLocalPath: result.cover.pinterestLocalPath,
          },
          null,
          2
        )
      );
    })
    .catch((err) => {
      console.error('[generatePost] Failed:', err instanceof Error ? err.message : err);
      process.exit(1);
    });
}
