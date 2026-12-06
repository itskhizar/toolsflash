import { cmsDb } from './server/cms-db';

export interface BlogCategory {
  id: string | number;
  name: string;
  slug: string;
  description?: string;
}

export interface BlogAuthor {
  id: string | number;
  name: string;
  bio?: string;
  avatar?: string;
}

export interface BlogPost {
  id: string | number;
  title: string;
  slug: string;
  excerpt: string;
  content: string; // HTML content
  cover_image?: string | null;
  cover_image_url?: string;
  category?: BlogCategory | null;
  tags?: string[];
  author?: BlogAuthor | null;
  seo_title?: string;
  seo_description?: string;
  status: 'draft' | 'scheduled' | 'published';
  publish_date: string;
  updated_at?: string;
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
  source: 'directus' | 'cms';
}

export function estimateReadingTime(html: string): number {
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = text ? text.split(' ').length : 0;
  return Math.max(1, Math.ceil(words / 220));
}

/**
 * Adds deterministic slug IDs to <h2> and <h3> tags and returns a Table of Contents list.
 */
export function processHtmlWithToc(html: string): { html: string; toc: TocItem[] } {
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

function getDirectusConfig(): { url: string; token?: string } | null {
  const source =
    process.env.BLOG_SOURCE ||
    (typeof import.meta !== 'undefined' && import.meta.env?.BLOG_SOURCE) ||
    'cms';
  if (String(source).toLowerCase() !== 'directus') return null;

  const rawUrl =
    process.env.DIRECTUS_URL ||
    (typeof import.meta !== 'undefined' && import.meta.env?.DIRECTUS_URL);
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) return null;

  const url = rawUrl.trim().replace(/\/+$/, '');
  const token = (process.env.DIRECTUS_TOKEN ||
    (typeof import.meta !== 'undefined' && import.meta.env?.DIRECTUS_TOKEN) ||
    '') as string;

  return { url, token: token.trim() || undefined };
}

async function fetchDirectus<T>(path: string): Promise<T | null> {
  const cfg = getDirectusConfig();
  if (!cfg) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);

  try {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (cfg.token) headers.Authorization = `Bearer ${cfg.token}`;

    const res = await fetch(`${cfg.url}${path}`, { headers, signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function hydrateDirectusPost(
  raw: Omit<BlogPost, 'reading_time_minutes'>,
  directusUrl: string
): BlogPost {
  return {
    ...raw,
    cover_image_url: raw.cover_image ? `${directusUrl}/assets/${raw.cover_image}` : raw.cover_image_url,
    reading_time_minutes: estimateReadingTime(raw.content || ''),
  };
}

export async function getPublishedPosts(opts?: {
  page?: number;
  pageSize?: number;
  categorySlug?: string;
}): Promise<PaginatedPosts> {
  const page = Math.max(1, opts?.page ?? 1);
  const pageSize = Math.max(1, Math.min(50, opts?.pageSize ?? 9));
  const categorySlug = opts?.categorySlug;

  // Optional Directus mode if BLOG_SOURCE=directus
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

    const res = await fetchDirectus<{
      data?: Omit<BlogPost, 'reading_time_minutes'>[];
      meta?: { filter_count?: number };
    }>(`/items/posts?${params.toString()}`);

    if (res && Array.isArray(res.data)) {
      const total = res.meta?.filter_count ?? res.data.length;
      return {
        posts: res.data.map((p) => hydrateDirectusPost(p, cfg.url)),
        page,
        pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
        source: 'directus',
      };
    }
  }

  // Primary built-in PostgreSQL / SQLite CMS backend (managed via /admin)
  const { posts, total } = await cmsDb.listPublishedPosts({ page, pageSize, categorySlug });
  return {
    posts,
    page,
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    source: 'cms',
  };
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const cfg = getDirectusConfig();
  if (cfg) {
    const nowIso = new Date().toISOString();
    const params = new URLSearchParams({
      fields: '*,category.*,author.*',
      limit: '1',
      'filter[slug][_eq]': slug,
      'filter[status][_eq]': 'published',
      'filter[publish_date][_lte]': nowIso,
    });
    const res = await fetchDirectus<{ data?: Omit<BlogPost, 'reading_time_minutes'>[] }>(
      `/items/posts?${params.toString()}`
    );
    if (res && Array.isArray(res.data) && res.data.length > 0) {
      return hydrateDirectusPost(res.data[0], cfg.url);
    }
  }

  return cmsDb.getPublishedPostBySlug(slug);
}

export async function getBlogCategories(): Promise<BlogCategory[]> {
  const cfg = getDirectusConfig();
  if (cfg) {
    const res = await fetchDirectus<{ data?: BlogCategory[] }>(
      '/items/categories?fields=id,name,slug,description&sort=name'
    );
    if (res && Array.isArray(res.data) && res.data.length > 0) {
      return res.data;
    }
  }
  await cmsDb.ensureReady();
  return cmsDb.listCategories();
}

export async function getRelatedPosts(
  currentSlug: string,
  categorySlug?: string
): Promise<BlogPost[]> {
  const { posts } = await getPublishedPosts({ page: 1, pageSize: 12, categorySlug });
  const sameCategory = posts.filter((p) => p.slug !== currentSlug);
  if (sameCategory.length >= 3) return sameCategory.slice(0, 3);

  const all = await getPublishedPosts({ page: 1, pageSize: 12 });
  const combined = [...sameCategory];
  for (const p of all.posts) {
    if (p.slug !== currentSlug && !combined.some((c) => c.slug === p.slug)) {
      combined.push(p);
    }
    if (combined.length >= 3) break;
  }
  return combined;
}
