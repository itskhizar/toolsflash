import crypto from 'node:crypto';
import { sanitizeBlogHtml } from './sanitize';

export const BLOG_FEED_PAGE_SIZE = 9;

const NON_INDEXABLE_FEED_PARAMS = ['sort', 'filter', 'tag', 'q', 'order', 'category', 'search'];

export function hasNonIndexableFeedParams(url: URL): boolean {
  return NON_INDEXABLE_FEED_PARAMS.some((key) => url.searchParams.has(key));
}

export interface BlogCategory {
  id: string | number;
  name: string;
  slug: string;
  description?: string;
}

export interface BlogAuthor {
  id: string | number;
  name: string;
  slug: string;
  bio?: string;
  avatar?: string;
}

export type BlogPostStatus = 'draft' | 'review' | 'scheduled' | 'published' | 'archived';

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogPost {
  id: string | number;
  title: string;
  slug: string;
  excerpt: string;
  content: string; // HTML content
  cover_image?: string | null;
  cover_image_url?: string;
  cover_alt?: string;
  cover_caption?: string;
  category?: BlogCategory | null;
  tags?: string[];
  author?: BlogAuthor | null;
  related_tool?: string;
  primary_keyword?: string;
  secondary_keywords?: string[];
  search_intent?: string;
  seo_title?: string;
  seo_description?: string;
  canonical_url?: string;
  og_image?: string | null;
  faqs?: BlogFaqItem[];
  word_count?: number;
  noindex?: boolean;
  status: BlogPostStatus;
  publish_date: string;
  updated_at?: string;
  date_created?: string;
  reading_time_minutes: number;
}

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface PaginatedPosts {
  posts: BlogPost[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  source: 'directus' | 'postgresql';
}

export interface DirectusConfig {
  url: string;
  publicUrl: string;
  token?: string;
}

export interface DirectusHealthStatus {
  configured: boolean;
  reachable: boolean;
}

export function slugifyText(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function estimateReadingTime(html: string): number {
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = text ? text.split(' ').length : 0;
  return Math.max(1, Math.ceil(words / 220));
}

/**
 * Sanitizes blog HTML, adds deterministic slug IDs to <h2> and <h3> tags,
 * and returns the safe HTML + Table of Contents list.
 */
export function processHtmlWithToc(rawHtml: string): { html: string; toc: TocItem[] } {
  const html = sanitizeBlogHtml(rawHtml);
  const toc: TocItem[] = [];
  const usedIds = new Set<string>();

  const processed = html.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (match, levelStr: string, attrs: string, inner: string) => {
      const plainText = inner.replace(/<[^>]+>/g, '').trim();
      if (!plainText) return match;

      let baseId = plainText
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-');
      if (!baseId) baseId = `section-${toc.length + 1}`;

      let id = baseId;
      let suffix = 2;
      while (usedIds.has(id)) {
        id = `${baseId}-${suffix++}`;
      }
      usedIds.add(id);

      const level = Number(levelStr) as 2 | 3;
      toc.push({ id, text: plainText, level });

      if (/\sid=/.test(attrs)) {
        return `<h${level}${attrs}>${inner}</h${level}>`;
      }
      return `<h${level}${attrs} id="${id}">${inner}</h${level}>`;
    }
  );

  return { html: processed, toc };
}

/**
 * Builds responsive WebP `srcset` when cover image follows `/images/blog/<slug>.webp` convention.
 */
export function buildCoverSrcSet(coverUrl?: string): string | undefined {
  if (!coverUrl) return undefined;
  if (/^\/images\/blog\/[^/]+\.webp$/i.test(coverUrl) && !/-(4x3|1x1|\d+w)\.webp$/i.test(coverUrl)) {
    const base = coverUrl.replace(/\.webp$/i, '');
    return `${base}-480w.webp 480w, ${base}-800w.webp 800w, ${base}-1200w.webp 1200w`;
  }
  return undefined;
}

function readServerEnv(name: string): string {
  const procVal = typeof process !== 'undefined' ? process.env?.[name] : undefined;
  if (typeof procVal === 'string') return procVal.trim();
  const metaVal =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env[name] as string | undefined)
      : undefined;
  return typeof metaVal === 'string' ? metaVal.trim() : '';
}

/**
 * Resolves server-side Directus API configuration.
 * Directus is the single CMS backend; returns `null` when Directus is unconfigured
 * or explicitly disabled (e.g., during isolated CI frontend builds).
 */
export function getDirectusConfig(): DirectusConfig | null {
  const source = readServerEnv('BLOG_SOURCE').toLowerCase();
  if (source === 'none' || source === 'disabled') return null;

  const rawUrl = readServerEnv('DIRECTUS_URL');
  if (!rawUrl) return null;

  const url = rawUrl.replace(/\/+$/, '');
  const rawPublicUrl =
    readServerEnv('PUBLIC_DIRECTUS_URL') ||
    url.replace('http://127.0.0.1:', 'http://localhost:');
  const publicUrl = rawPublicUrl.replace(/\/+$/, '');
  const token = readServerEnv('DIRECTUS_TOKEN') || undefined;

  return { url, publicUrl, token };
}

export function getDirectusImageUrl(
  assetIdOrUrl?: string | { id?: string } | null,
  width = 1200
): string | undefined {
  const raw =
    typeof assetIdOrUrl === 'object' && assetIdOrUrl !== null
      ? assetIdOrUrl.id
      : assetIdOrUrl;
  if (!raw || !raw.trim()) return undefined;
  const trimmed = raw.trim();
  if (/^https?:\/\/|^\//i.test(trimmed)) return trimmed;
  const cfg = getDirectusConfig();
  if (!cfg) return undefined;
  return `${cfg.publicUrl}/assets/${encodeURIComponent(trimmed)}?format=webp&width=${width}`;
}

const DIRECTUS_FAILURE_BACKOFF_MS = 15_000;
let directusBackoff: { url: string; until: number } | null = null;

export function resetDirectusBackoff(): void {
  directusBackoff = null;
}

function isInBackoff(url: string): boolean {
  return Boolean(directusBackoff && directusBackoff.url === url && directusBackoff.until > Date.now());
}

function markDirectusUnavailable(url: string, reason: string): void {
  const alreadyBackedOff = isInBackoff(url);
  directusBackoff = { url, until: Date.now() + DIRECTUS_FAILURE_BACKOFF_MS };
  if (!alreadyBackedOff) {
    console.warn(`[Directus] Unavailable at ${url} (${reason}); serving frontend without CMS data.`);
  }
}

async function fetchDirectus<T>(path: string, opts?: { timeoutMs?: number }): Promise<T | null> {
  const cfg = getDirectusConfig();
  if (!cfg) return null;
  if (isInBackoff(cfg.url)) return null;

  const controller = new AbortController();
  const timeoutMs = opts?.timeoutMs ?? 3500;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (cfg.token) headers.Authorization = `Bearer ${cfg.token}`;

    const res = await fetch(`${cfg.url}${path}`, { headers, signal: controller.signal });
    if (!res.ok) {
      if (res.status >= 500) {
        markDirectusUnavailable(cfg.url, `HTTP ${res.status}`);
      }
      return null;
    }
    directusBackoff = null;
    return (await res.json()) as T;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'network error';
    markDirectusUnavailable(cfg.url, message);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function checkDirectusHealth(): Promise<DirectusHealthStatus> {
  const cfg = getDirectusConfig();
  if (!cfg) return { configured: false, reachable: false };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1500);
  try {
    const res = await fetch(`${cfg.url}/server/health`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    return { configured: true, reachable: res.ok };
  } catch {
    return { configured: true, reachable: false };
  } finally {
    clearTimeout(timer);
  }
}

export async function createDirectusContactMessage(input: {
  name: string;
  email: string;
  topic: string;
  message: string;
}): Promise<{ ok: true; id: string | number } | { ok: false; configured: boolean }> {
  const cfg = getDirectusConfig();
  if (!cfg) return { ok: false, configured: false };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    if (cfg.token) headers.Authorization = `Bearer ${cfg.token}`;

    const res = await fetch(`${cfg.url}/items/contact_messages`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: input.name,
        email: input.email,
        subject: input.topic,
        message: input.message,
        status: 'new',
      }),
      signal: controller.signal,
    });
    if (!res.ok) return { ok: false, configured: true };
    const payload = (await res.json().catch(() => ({}))) as {
      data?: { id?: number | string };
    };
    return { ok: true, id: payload.data?.id ?? 'directus' };
  } catch {
    return { ok: false, configured: true };
  } finally {
    clearTimeout(timer);
  }
}

interface RawDirectusPost extends Omit<BlogPost, 'reading_time_minutes' | 'cover_image' | 'tags'> {
  cover_image?: string | { id?: string } | null;
  tags?: string[] | string | null;
  reading_time?: number | null;
  date_updated?: string | null;
}

function normalizeTags(rawTags: string[] | string | null | undefined): string[] {
  if (Array.isArray(rawTags)) return rawTags.map(String).filter(Boolean);
  if (typeof rawTags === 'string' && rawTags.trim()) {
    try {
      const parsed = JSON.parse(rawTags);
      if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
    } catch {
      return rawTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
    }
  }
  return [];
}

function hydrateDirectusPost(raw: RawDirectusPost, publicDirectusUrl: string): BlogPost {
  const author: BlogAuthor | null =
    raw.author && typeof raw.author === 'object'
      ? {
          ...raw.author,
          slug: raw.author.slug || slugifyText(raw.author.name || 'author'),
          avatar:
            raw.author.avatar && !/^https?:\/\/|^\//i.test(raw.author.avatar)
              ? `${publicDirectusUrl}/assets/${encodeURIComponent(raw.author.avatar)}?format=webp&width=256`
              : raw.author.avatar,
        }
      : null;

  const category: BlogCategory | null =
    raw.category && typeof raw.category === 'object'
      ? {
          ...raw.category,
          slug: raw.category.slug || slugifyText(raw.category.name || 'category'),
        }
      : null;

  const rawCoverId =
    typeof raw.cover_image === 'object' && raw.cover_image !== null
      ? raw.cover_image.id || null
      : raw.cover_image ?? null;

  const coverUrl = rawCoverId
    ? /^https?:\/\/|^\//i.test(rawCoverId)
      ? rawCoverId
      : `${publicDirectusUrl}/assets/${encodeURIComponent(rawCoverId)}?format=webp&width=1200`
    : raw.cover_image_url;

  const publishDate = raw.publish_date || raw.date_created || new Date().toISOString();

  return {
    ...raw,
    cover_image: rawCoverId,
    cover_image_url: coverUrl,
    cover_alt: raw.cover_alt || raw.title,
    category,
    author,
    tags: normalizeTags(raw.tags),
    publish_date: publishDate,
    updated_at: raw.date_updated || raw.updated_at || publishDate,
    reading_time_minutes:
      typeof raw.reading_time === 'number' && raw.reading_time > 0
        ? raw.reading_time
        : estimateReadingTime(raw.content || ''),
  };
}

export async function getPublishedPosts(opts?: {
  page?: number;
  pageSize?: number;
  categorySlug?: string;
  authorSlug?: string;
}): Promise<PaginatedPosts> {
  const page = Math.max(1, opts?.page ?? 1);
  const pageSize = Math.max(1, Math.min(100, opts?.pageSize ?? BLOG_FEED_PAGE_SIZE));
  const categorySlug = opts?.categorySlug;
  const authorSlug = opts?.authorSlug;

  // PostgreSQL built-in CMS backend (when DATABASE_URL is configured / BLOG_SOURCE=postgres)
  try {
    const { cmsDb, shouldUsePostgresForBlog } = await import('./server/cms-db');
    if (shouldUsePostgresForBlog()) {
      const { posts, total } = await cmsDb.listPublishedPosts({
        page,
        pageSize,
        categorySlug,
        authorSlug,
      });
      return {
        posts,
        page,
        pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
        source: 'postgresql',
      };
    }
  } catch (err) {
    console.warn(
      '[ToolsFlash CMS] PostgreSQL blog query failed:',
      err instanceof Error ? err.message : err
    );
  }

  const cfg = getDirectusConfig();
  if (cfg) {
    const nowIso = new Date().toISOString();
    const params = new URLSearchParams({
      fields: '*,category.*,author.*',
      sort: '-publish_date',
      limit: String(pageSize),
      page: String(page),
      meta: 'filter_count',
      'filter[status][_eq]': 'published',
      'filter[publish_date][_lte]': nowIso,
    });
    if (categorySlug) {
      params.set('filter[category][slug][_eq]', categorySlug);
    }
    if (authorSlug) {
      params.set('filter[author][slug][_eq]', authorSlug);
    }

    const res = await fetchDirectus<{
      data?: RawDirectusPost[];
      meta?: { filter_count?: number };
    }>(`/items/posts?${params.toString()}`);

    if (res && Array.isArray(res.data)) {
      const total = res.meta?.filter_count ?? res.data.length;
      return {
        posts: res.data.map((p) => hydrateDirectusPost(p, cfg.publicUrl)),
        page,
        pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
        source: 'directus',
      };
    }
  }

  return {
    posts: [],
    page,
    pageSize,
    total: 0,
    totalPages: 1,
    source: 'directus',
  };
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const { cmsDb, shouldUsePostgresForBlog } = await import('./server/cms-db');
    if (shouldUsePostgresForBlog()) {
      return await cmsDb.getPublishedPostBySlug(slug);
    }
  } catch {
    // Fall through gracefully
  }

  const cfg = getDirectusConfig();
  if (!cfg) return null;

  const nowIso = new Date().toISOString();
  const params = new URLSearchParams({
    fields: '*,category.*,author.*',
    limit: '1',
    'filter[slug][_eq]': slug,
    'filter[status][_eq]': 'published',
    'filter[publish_date][_lte]': nowIso,
  });
  const res = await fetchDirectus<{ data?: RawDirectusPost[] }>(
    `/items/posts?${params.toString()}`
  );
  if (res && Array.isArray(res.data) && res.data.length > 0) {
    return hydrateDirectusPost(res.data[0], cfg.publicUrl);
  }
  return null;
}

export async function getBlogCategories(): Promise<BlogCategory[]> {
  try {
    const { cmsDb, shouldUsePostgresForBlog } = await import('./server/cms-db');
    if (shouldUsePostgresForBlog()) {
      return await cmsDb.listCategories();
    }
  } catch {
    // Fall through gracefully
  }

  const cfg = getDirectusConfig();
  if (!cfg) return [];

  const res = await fetchDirectus<{ data?: BlogCategory[] }>(
    '/items/categories?fields=id,name,slug,description&sort=name'
  );
  if (res && Array.isArray(res.data)) {
    return res.data;
  }
  return [];
}

export async function getBlogAuthors(): Promise<BlogAuthor[]> {
  try {
    const { cmsDb, shouldUsePostgresForBlog } = await import('./server/cms-db');
    if (shouldUsePostgresForBlog()) {
      return await cmsDb.listAuthors();
    }
  } catch {
    // Fall through gracefully
  }

  const cfg = getDirectusConfig();
  if (!cfg) return [];

  const res = await fetchDirectus<{ data?: BlogAuthor[] }>(
    '/items/authors?fields=id,name,slug,bio,avatar&sort=name'
  );
  if (res && Array.isArray(res.data)) {
    return res.data.map((a) => ({
      ...a,
      slug: a.slug || slugifyText(a.name),
      avatar:
        a.avatar && !/^https?:\/\/|^\//i.test(a.avatar)
          ? `${cfg.publicUrl}/assets/${encodeURIComponent(a.avatar)}?format=webp&width=256`
          : a.avatar,
    }));
  }
  return [];
}

export async function getAuthorBySlug(slug: string): Promise<BlogAuthor | null> {
  const authors = await getBlogAuthors();
  return authors.find((a) => a.slug === slug) || null;
}

export async function getAllPublishedPosts(): Promise<BlogPost[]> {
  const first = await getPublishedPosts({ page: 1, pageSize: 100 });
  const all = [...first.posts];
  for (let p = 2; p <= first.totalPages; p++) {
    const next = await getPublishedPosts({ page: p, pageSize: 100 });
    all.push(...next.posts);
  }
  return all;
}

export async function getRelatedPosts(
  currentSlug: string,
  categorySlug?: string,
  limit = 3
): Promise<BlogPost[]> {
  const { posts } = await getPublishedPosts({ page: 1, pageSize: 18, categorySlug });
  const sameCategory = posts.filter((p) => p.slug !== currentSlug);
  if (sameCategory.length >= limit) return sameCategory.slice(0, limit);

  const all = await getPublishedPosts({ page: 1, pageSize: 18 });
  const combined = [...sameCategory];
  for (const p of all.posts) {
    if (p.slug !== currentSlug && !combined.some((c) => c.slug === p.slug)) {
      combined.push(p);
    }
    if (combined.length >= limit) break;
  }
  return combined;
}

export async function getKeepReadingPosts(
  excludeSlugs: string[],
  limit = 4
): Promise<BlogPost[]> {
  const excluded = new Set(excludeSlugs);
  const { posts } = await getPublishedPosts({ page: 1, pageSize: 24 });
  const fresh = posts.filter((p) => !excluded.has(p.slug));
  if (fresh.length >= limit) return fresh.slice(0, limit);

  const combined = [...fresh];
  for (const p of posts) {
    if (p.slug !== excludeSlugs[0] && !combined.some((c) => c.slug === p.slug)) {
      combined.push(p);
    }
    if (combined.length >= limit) break;
  }
  return combined;
}

export async function getGuidesForToolCategory(opts: {
  categorySlug: string;
  blogCategorySlugs: string[];
  toolSlugs: string[];
  limit?: number;
}): Promise<BlogPost[]> {
  const limit = opts.limit ?? 6;
  const all = await getAllPublishedPosts();
  if (all.length === 0) return [];

  const toolSet = new Set(opts.toolSlugs.map((s) => s.toLowerCase()));
  const blogCatSet = new Set(opts.blogCategorySlugs.map((s) => s.toLowerCase()));
  const catKeyword = opts.categorySlug.toLowerCase();

  const scored = all.map((post) => {
    let score = 0;
    const relTool = (post.related_tool || '').toLowerCase();
    const postCatSlug = (post.category?.slug || '').toLowerCase();
    const tags = (post.tags || []).map((t) => t.toLowerCase());
    const slugLower = post.slug.toLowerCase();

    if (relTool && toolSet.has(relTool)) score += 10;
    if (postCatSlug && blogCatSet.has(postCatSlug)) score += 7;
    if (tags.some((t) => toolSet.has(t) || blogCatSet.has(t) || t === catKeyword)) score += 5;
    if (slugLower.includes(catKeyword)) score += 3;

    return { post, score };
  });

  const matching = scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((s) => s.post);

  if (matching.length >= 3) {
    return matching.slice(0, limit);
  }

  const combined = [...matching];
  for (const post of all) {
    if (!combined.some((c) => c.slug === post.slug)) {
      combined.push(post);
    }
    if (combined.length >= Math.min(limit, Math.max(3, all.length))) break;
  }
  return combined.slice(0, limit);
}

export interface RedirectRule {
  source_path: string;
  target: string;
  status_code: number;
}

let cachedRedirects: { expiresAt: number; map: Map<string, RedirectRule> } | null = null;

export async function getRedirectTarget(sourcePath: string): Promise<RedirectRule | null> {
  const normalized = sourcePath.replace(/\/+$/, '').toLowerCase() || '/';

  try {
    const { cmsDb, shouldUsePostgresForBlog } = await import('./server/cms-db');
    if (shouldUsePostgresForBlog()) {
      const rule = await cmsDb.findRedirectByPath(normalized);
      if (rule) {
        return {
          source_path: rule.source_path,
          target: rule.target_path,
          status_code: rule.status_code,
        };
      }
      return null;
    }
  } catch {
    // Never block requests if DB redirect lookup fails
  }

  const cfg = getDirectusConfig();
  if (!cfg) return null;

  const now = Date.now();
  if (!cachedRedirects || cachedRedirects.expiresAt < now) {
    const res = await fetchDirectus<{
      data?: { source_path: string; target_path: string; status_code?: number }[];
    }>('/items/redirects?fields=source_path,target_path,status_code&limit=500');
    const map = new Map<string, RedirectRule>();
    if (res && Array.isArray(res.data)) {
      for (const row of res.data) {
        if (row.source_path && row.target_path) {
          const key = row.source_path.replace(/\/+$/, '').toLowerCase() || '/';
          map.set(key, {
            source_path: key,
            target: row.target_path,
            status_code: row.status_code === 302 ? 302 : 301,
          });
        }
      }
    }
    cachedRedirects = { expiresAt: now + 60_000, map };
  }

  const normalizedLookup = sourcePath.replace(/\/+$/, '').toLowerCase() || '/';
  return cachedRedirects.map.get(normalizedLookup) ?? null;
}

export async function getPublishedPostsByTag(
  tagSlug: string,
  opts?: { page?: number; pageSize?: number }
): Promise<PaginatedPosts> {
  const page = Math.max(1, opts?.page ?? 1);
  const pageSize = Math.max(1, Math.min(100, opts?.pageSize ?? BLOG_FEED_PAGE_SIZE));
  const target = slugifyText(tagSlug);
  const all = await getAllPublishedPosts();
  const matched = all.filter((p) => (p.tags || []).some((t) => slugifyText(t) === target));
  const start = (page - 1) * pageSize;
  const posts = matched.slice(start, start + pageSize);
  return {
    posts,
    page,
    pageSize,
    total: matched.length,
    totalPages: Math.max(1, Math.ceil(matched.length / pageSize)),
    source: 'directus',
  };
}

function timingSafeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function getPostPreviewBySlug(
  slug: string,
  providedToken: string
): Promise<BlogPost | null> {
  const expectedToken = readServerEnv('PREVIEW_TOKEN');
  if (!expectedToken || !providedToken || !timingSafeEquals(providedToken, expectedToken)) {
    return null;
  }

  try {
    const { cmsDb, shouldUsePostgresForBlog } = await import('./server/cms-db');
    if (shouldUsePostgresForBlog()) {
      return await cmsDb.getPostBySlugAnyStatus(slug);
    }
  } catch {
    // Fall through
  }

  const cfg = getDirectusConfig();
  if (!cfg) return null;

  const params = new URLSearchParams({
    fields: '*,category.*,author.*',
    limit: '1',
    'filter[slug][_eq]': slug,
  });
  const res = await fetchDirectus<{ data?: RawDirectusPost[] }>(
    `/items/posts?${params.toString()}`
  );
  if (res && Array.isArray(res.data) && res.data.length > 0) {
    return hydrateDirectusPost(res.data[0], cfg.publicUrl);
  }
  return null;
}
