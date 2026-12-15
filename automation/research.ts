import fs from 'node:fs';
import {
  auth as googleAuth,
  searchconsole as createSearchConsole,
} from 'googleapis/build/src/apis/searchconsole/index.js';
import type { AutomationConfig, ToolReference } from './config';

export interface GscQueryRow {
  query: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface ExistingPostSummary {
  slug: string;
  title: string;
  primaryKeyword: string;
  relatedTool: string;
  status: string;
  publishDate?: string;
}

export interface KeywordSuggestion {
  keyword: string;
  source: 'gsc' | 'semrush' | 'autocomplete';
  volume?: number;
  impressions?: number;
  position?: number;
}

export interface TopicResearchBundle {
  primaryKeyword: string;
  gscRisingQueries: GscQueryRow[];
  gscExistingPages: string[];
  keywordSuggestions: KeywordSuggestion[];
  existingPosts: ExistingPostSummary[];
  relatedExistingPosts: ExistingPostSummary[];
  cannibalizationWarnings: string[];
}

function createGoogleAuth(serviceAccountPath: string, scopes: string[]) {
  if (!serviceAccountPath || !fs.existsSync(serviceAccountPath)) {
    return null;
  }
  return new googleAuth.GoogleAuth({
    keyFile: serviceAccountPath,
    scopes,
  });
}

function normalizeWords(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

function topicOverlapScore(a: string, b: string): number {
  const wordsA = new Set(normalizeWords(a));
  const wordsB = new Set(normalizeWords(b));
  if (wordsA.size === 0 || wordsB.size === 0) return 0;
  let shared = 0;
  for (const word of wordsA) {
    if (wordsB.has(word)) shared += 1;
  }
  return shared / Math.min(wordsA.size, wordsB.size);
}

/**
 * 1. Query Google Search Console API for rising / low-CTR queries and existing indexed pages.
 */
export async function fetchGscInsights(
  config: AutomationConfig,
  topic: string
): Promise<{ queries: GscQueryRow[]; pages: string[] }> {
  const auth = createGoogleAuth(config.googleServiceAccountPath, [
    'https://www.googleapis.com/auth/webmasters.readonly',
  ]);
  if (!auth) {
    console.warn('[research] Google Service Account file not found; skipping live GSC query.');
    return { queries: [], pages: [] };
  }

  try {
    const searchconsole = createSearchConsole({ version: 'v1', auth });
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - 28 * 24 * 60 * 60 * 1000);
    const fmt = (d: Date) => d.toISOString().slice(0, 10);

    const [queryRes, pageRes] = await Promise.all([
      searchconsole.searchanalytics.query({
        siteUrl: config.gscSiteUrl,
        requestBody: {
          startDate: fmt(startDate),
          endDate: fmt(endDate),
          dimensions: ['query'],
          rowLimit: 250,
        },
      }),
      searchconsole.searchanalytics.query({
        siteUrl: config.gscSiteUrl,
        requestBody: {
          startDate: fmt(startDate),
          endDate: fmt(endDate),
          dimensions: ['page'],
          rowLimit: 250,
        },
      }),
    ]);

    const topicTokens = normalizeWords(topic);
    const allQueries: GscQueryRow[] = (queryRes.data.rows || [])
      .map((row) => ({
        query: row.keys?.[0] || '',
        clicks: row.clicks || 0,
        impressions: row.impressions || 0,
        ctr: Number(((row.ctr || 0) * 100).toFixed(2)),
        position: Number((row.position || 0).toFixed(1)),
      }))
      .filter((r) => r.query.length > 0);

    // Prioritize relevant rising & low-CTR striking-distance queries
    const relevant = allQueries
      .filter((q) => {
        const lower = q.query.toLowerCase();
        const matchesTopic = topicTokens.some((t) => lower.includes(t));
        const isOpportunity = q.impressions >= 5 && (q.ctr < 3.5 || (q.position >= 5 && q.position <= 35));
        return matchesTopic || isOpportunity;
      })
      .sort((a, b) => {
        const aRel = topicTokens.filter((t) => a.query.toLowerCase().includes(t)).length;
        const bRel = topicTokens.filter((t) => b.query.toLowerCase().includes(t)).length;
        if (bRel !== aRel) return bRel - aRel;
        return b.impressions - a.impressions;
      })
      .slice(0, 15);

    const pages = (pageRes.data.rows || [])
      .map((row) => row.keys?.[0] || '')
      .filter(Boolean);

    return { queries: relevant, pages };
  } catch (err) {
    console.warn('[research] GSC query failed (continuing safely):', err instanceof Error ? err.message : err);
    return { queries: [], pages: [] };
  }
}

/**
 * 2A. Official Semrush API keyword lookup when SEMRUSH_API_KEY is configured.
 * Uses a conservative display_limit=10 to preserve API units and comply with Semrush limits.
 */
export async function fetchSemrushKeywords(
  apiKey: string,
  seedKeyword: string,
  database = 'us'
): Promise<KeywordSuggestion[]> {
  if (!apiKey.trim()) return [];
  try {
    const params = new URLSearchParams({
      type: 'phrase_related',
      key: apiKey.trim(),
      phrase: seedKeyword,
      database,
      export_columns: 'Ph,Nq,Kd',
      display_limit: '10',
    });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(`https://api.semrush.com/?${params.toString()}`, {
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) return [];
    const text = (await res.text()).trim();
    if (!text || text.startsWith('ERROR')) return [];

    const lines = text.split(/\r?\n/).slice(1); // skip header row
    const suggestions: KeywordSuggestion[] = [];
    for (const line of lines) {
      const [phrase, volumeRaw] = line.split(';');
      if (phrase && phrase.trim().length > 2) {
        suggestions.push({
          keyword: phrase.trim(),
          source: 'semrush',
          volume: Number(volumeRaw) || undefined,
        });
      }
    }
    return suggestions;
  } catch {
    return [];
  }
}

/**
 * 2B. Lightweight polite fallback using Google Autocomplete suggest API when SEMRUSH_API_KEY is absent.
 */
export async function fetchAutocompleteKeywords(seedKeyword: string): Promise<KeywordSuggestion[]> {
  try {
    const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=en&q=${encodeURIComponent(
      seedKeyword
    )}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'ToolsFlashEditorialResearch/1.0 (+https://toolsflash.org)' },
    });
    clearTimeout(timer);
    if (!res.ok) return [];
    const payload = (await res.json()) as unknown;
    if (!Array.isArray(payload) || !Array.isArray(payload[1])) return [];

    return (payload[1] as unknown[])
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 2)
      .slice(0, 10)
      .map((keyword) => ({
        keyword: keyword.trim(),
        source: 'autocomplete' as const,
      }));
  } catch {
    return [];
  }
}

/**
 * Full pre-generation research pipeline combining GSC, Semrush/Autocomplete, and existing CMS posts.
 */
export async function runTopicResearch(opts: {
  config: AutomationConfig;
  topic: string;
  primaryKeyword: string;
  primaryTool: ToolReference;
  existingPosts: ExistingPostSummary[];
}): Promise<TopicResearchBundle> {
  const { config, topic, primaryKeyword, primaryTool, existingPosts } = opts;

  const [gsc, semrushKeywords] = await Promise.all([
    fetchGscInsights(config, `${topic} ${primaryKeyword}`),
    config.semrushApiKey
      ? fetchSemrushKeywords(config.semrushApiKey, primaryKeyword)
      : Promise.resolve([]),
  ]);

  const fallbackKeywords =
    semrushKeywords.length > 0 ? [] : await fetchAutocompleteKeywords(primaryKeyword);

  // Merge and deduplicate keyword suggestions
  const seen = new Set<string>([primaryKeyword.toLowerCase()]);
  const keywordSuggestions: KeywordSuggestion[] = [];

  for (const row of gsc.queries) {
    const key = row.query.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      keywordSuggestions.push({
        keyword: row.query,
        source: 'gsc',
        impressions: row.impressions,
        position: row.position,
      });
    }
  }

  for (const item of [...semrushKeywords, ...fallbackKeywords]) {
    const key = item.keyword.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      keywordSuggestions.push(item);
    }
  }

  // Detect potential cannibalization against existing blog posts & GSC indexed blog URLs
  const cannibalizationWarnings: string[] = [];
  for (const post of existingPosts) {
    const titleScore = topicOverlapScore(topic, post.title);
    const kwScore = post.primaryKeyword ? topicOverlapScore(primaryKeyword, post.primaryKeyword) : 0;
    if (titleScore >= 0.7 || kwScore >= 0.8) {
      cannibalizationWarnings.push(
        `High topic overlap with existing CMS post "/blog/${post.slug}" ("${post.title}"). Differentiate angle or update existing post instead.`
      );
    }
  }

  for (const pageUrl of gsc.pages) {
    if (!pageUrl.includes('/blog/')) continue;
    const slugPart = pageUrl.split('/blog/')[1]?.replace(/\/.*$/, '') || '';
    if (slugPart && topicOverlapScore(primaryKeyword, slugPart.replace(/-/g, ' ')) >= 0.8) {
      cannibalizationWarnings.push(
        `GSC already indexes a closely matching blog page: ${pageUrl}. Avoid duplicating primary search intent.`
      );
    }
  }

  // Pick 1-2 published existing posts for natural contextual internal linking
  const publishedPosts = existingPosts.filter(
    (p) => p.status === 'published' && topicOverlapScore(topic, p.title) < 0.7
  );
  const relatedExistingPosts = publishedPosts
    .sort((a, b) => {
      const aScore =
        topicOverlapScore(`${topic} ${primaryTool.category}`, `${a.title} ${a.primaryKeyword}`) +
        (a.relatedTool === primaryTool.slug ? 0.5 : 0);
      const bScore =
        topicOverlapScore(`${topic} ${primaryTool.category}`, `${b.title} ${b.primaryKeyword}`) +
        (b.relatedTool === primaryTool.slug ? 0.5 : 0);
      return bScore - aScore;
    })
    .slice(0, 2);

  return {
    primaryKeyword,
    gscRisingQueries: gsc.queries,
    gscExistingPages: gsc.pages,
    keywordSuggestions: keywordSuggestions.slice(0, 14),
    existingPosts,
    relatedExistingPosts,
    cannibalizationWarnings,
  };
}
