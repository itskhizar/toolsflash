import { Pool } from 'pg';
import type {
  BlogAuthor,
  BlogCategory,
  BlogFaqItem,
  BlogPost,
  BlogPostStatus,
} from '@/lib/directus';
import { estimateReadingTime, slugifyText } from '@/lib/directus';
import { hashPassword, normalizeUserRole, type UserRole } from './auth';
import { INITIAL_AUTHORS, INITIAL_CATEGORIES, INITIAL_POSTS } from './seed-data';

export interface CmsUser {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

export interface CmsUserWithPassword extends CmsUser {
  password_hash: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  created_at: string;
}

export interface CmsRedirect {
  id: number;
  source_path: string;
  target_path: string;
  status_code: number;
  created_at: string;
}

export interface PostInput {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image?: string | null;
  cover_alt?: string;
  cover_caption?: string;
  og_image?: string | null;
  category_id?: number | null;
  author_id?: number | null;
  created_by_user_id?: number | null;
  related_tool?: string;
  primary_keyword?: string;
  secondary_keywords?: string[];
  search_intent?: string;
  tags?: string[];
  faqs?: BlogFaqItem[];
  seo_title?: string;
  seo_description?: string;
  canonical_url?: string;
  noindex?: boolean;
  is_featured?: boolean;
  status: BlogPostStatus;
  publish_date: string;
}

export interface CmsBlogPost extends BlogPost {
  created_by_user_id?: number | null;
  is_featured?: boolean;
}

export interface DashboardStats {
  driver: 'postgresql';
  database: string;
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  reviewPosts: number;
  scheduledPosts: number;
  archivedPosts: number;
  totalWordsPublished: number;
  totalCategories: number;
  totalAuthors: number;
  totalUsers: number;
  totalContactMessages: number;
  totalRedirects: number;
}

function readEnv(key: string): string {
  const fromProcess = typeof process !== 'undefined' ? process.env?.[key] : undefined;
  if (typeof fromProcess === 'string' && fromProcess.trim().length > 0) {
    return fromProcess.trim();
  }
  const fromMeta =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env[key] as string | undefined)
      : undefined;
  return typeof fromMeta === 'string' ? fromMeta.trim() : '';
}

export function normalizePostgresUrl(raw: string): string {
  const match = raw.match(/^(postgres(?:ql)?:\/\/)([^/]+)(\/.*)?$/i);
  if (!match) return raw;
  const [, proto, authority, rest = ''] = match;
  const lastAt = authority.lastIndexOf('@');
  if (lastAt === -1) return raw;
  const userInfo = authority.slice(0, lastAt);
  const hostPort = authority.slice(lastAt + 1);
  if (!userInfo.includes('@')) return raw;
  const firstColon = userInfo.indexOf(':');
  if (firstColon === -1) return raw;
  const user = userInfo.slice(0, firstColon);
  const pass = userInfo.slice(firstColon + 1).replace(/@/g, '%40');
  return `${proto}${user}:${pass}@${hostPort}${rest}`;
}

export function getDatabaseUrl(): string {
  return normalizePostgresUrl(readEnv('DATABASE_URL'));
}

export function isPostgresCmsConfigured(): boolean {
  const source = readEnv('BLOG_SOURCE').toLowerCase();
  if (source === 'none' || source === 'disabled') return false;
  return getDatabaseUrl().length > 0;
}

export function shouldUsePostgresForBlog(): boolean {
  const source = readEnv('BLOG_SOURCE').toLowerCase();
  if (source === 'none' || source === 'disabled') return false;
  if (source === 'postgres' || source === 'postgresql') {
    return getDatabaseUrl().length > 0;
  }
  // Auto-select PostgreSQL when DATABASE_URL is configured and Directus isn't explicitly set
  if (getDatabaseUrl().length > 0 && !readEnv('DIRECTUS_URL')) {
    return true;
  }
  return false;
}

function countWordsFromHtml(html: string): number {
  const plain = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return plain ? plain.split(' ').length : 0;
}

function parseJsonArray<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function toIso(val: unknown, fallback = new Date().toISOString()): string {
  if (val instanceof Date) return val.toISOString();
  if (typeof val === 'string' && val.trim().length > 0) return val;
  return fallback;
}

class CmsDatabase {
  private pgPool: Pool | null = null;
  private activeUrl = '';
  private initialized = false;
  private initPromise: Promise<void> | null = null;

  public getDriver(): 'postgresql' {
    return 'postgresql';
  }

  public async resetConnection(): Promise<void> {
    if (this.pgPool) {
      await this.pgPool.end().catch(() => {});
      this.pgPool = null;
    }
    this.initialized = false;
    this.initPromise = null;
    this.activeUrl = '';
  }

  public async ensureReady(): Promise<void> {
    const currentUrl = getDatabaseUrl();
    if (!currentUrl) {
      throw new Error(
        'PostgreSQL DATABASE_URL is not configured. Add DATABASE_URL to your .env file.'
      );
    }

    if (this.initialized && this.activeUrl === currentUrl && this.pgPool) {
      return;
    }
    if (this.activeUrl && this.activeUrl !== currentUrl) {
      await this.resetConnection();
    }
    if (this.initPromise) return this.initPromise;

    this.initPromise = this.init(currentUrl).finally(() => {
      this.initPromise = null;
    });
    return this.initPromise;
  }

  private async init(connectionString: string): Promise<void> {
    this.activeUrl = connectionString;
    this.pgPool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 8_000,
    });

    await this.initPostgresSchema();
    await this.seedIfEmpty();
    this.initialized = true;
  }

  private getPool(): Pool {
    if (!this.pgPool) {
      throw new Error('PostgreSQL connection pool is not initialized.');
    }
    return this.pgPool;
  }

  private async initPostgresSchema(): Promise<void> {
    const pool = this.getPool();
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'publisher' CHECK (role IN ('admin', 'publisher')),
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        last_login_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        description TEXT NOT NULL DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS authors (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        slug TEXT UNIQUE,
        bio TEXT NOT NULL DEFAULT '',
        avatar TEXT NOT NULL DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS posts (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        excerpt TEXT NOT NULL DEFAULT '',
        content TEXT NOT NULL DEFAULT '',
        cover_image TEXT NOT NULL DEFAULT '',
        cover_alt TEXT NOT NULL DEFAULT '',
        cover_caption TEXT NOT NULL DEFAULT '',
        og_image TEXT NOT NULL DEFAULT '',
        category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        author_id INTEGER REFERENCES authors(id) ON DELETE SET NULL,
        created_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        related_tool TEXT NOT NULL DEFAULT '',
        primary_keyword TEXT NOT NULL DEFAULT '',
        secondary_keywords JSONB NOT NULL DEFAULT '[]'::jsonb,
        search_intent TEXT NOT NULL DEFAULT 'informational',
        tags JSONB NOT NULL DEFAULT '[]'::jsonb,
        faqs JSONB NOT NULL DEFAULT '[]'::jsonb,
        seo_title TEXT NOT NULL DEFAULT '',
        seo_description TEXT NOT NULL DEFAULT '',
        canonical_url TEXT NOT NULL DEFAULT '',
        noindex BOOLEAN NOT NULL DEFAULT FALSE,
        is_featured BOOLEAN NOT NULL DEFAULT FALSE,
        word_count INTEGER NOT NULL DEFAULT 0,
        reading_time INTEGER NOT NULL DEFAULT 1,
        status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'scheduled', 'published', 'archived')),
        publish_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        date_created TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS contact_messages (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL DEFAULT '',
        topic TEXT NOT NULL DEFAULT 'General Support',
        message TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS redirects (
        id SERIAL PRIMARY KEY,
        source_path TEXT NOT NULL UNIQUE,
        target_path TEXT NOT NULL,
        status_code INTEGER NOT NULL DEFAULT 301 CHECK (status_code IN (301, 302)),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_posts_status_pub ON posts (status, publish_date DESC);
      CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts (slug);
      CREATE INDEX IF NOT EXISTS idx_posts_category ON posts (category_id);
      CREATE INDEX IF NOT EXISTS idx_posts_author ON posts (author_id);
      CREATE INDEX IF NOT EXISTS idx_posts_created_by ON posts (created_by_user_id);
      CREATE INDEX IF NOT EXISTS idx_redirects_source ON redirects (LOWER(source_path));
    `);

    // Safe forward migrations for any pre-existing PostgreSQL tables
    const migrations = [
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE`,
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ`,
      `UPDATE users SET role = 'publisher' WHERE role = 'editor'`,
      `ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check`,
      `ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('admin', 'publisher'))`,
      `ALTER TABLE authors ADD COLUMN IF NOT EXISTS slug TEXT`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS cover_alt TEXT NOT NULL DEFAULT ''`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS cover_caption TEXT NOT NULL DEFAULT ''`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS og_image TEXT NOT NULL DEFAULT ''`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS created_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS related_tool TEXT NOT NULL DEFAULT ''`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS primary_keyword TEXT NOT NULL DEFAULT ''`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS secondary_keywords JSONB NOT NULL DEFAULT '[]'::jsonb`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS search_intent TEXT NOT NULL DEFAULT 'informational'`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS faqs JSONB NOT NULL DEFAULT '[]'::jsonb`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS canonical_url TEXT NOT NULL DEFAULT ''`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS noindex BOOLEAN NOT NULL DEFAULT FALSE`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS word_count INTEGER NOT NULL DEFAULT 0`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS reading_time INTEGER NOT NULL DEFAULT 1`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS date_created TIMESTAMPTZ NOT NULL DEFAULT NOW()`,
      `ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS phone TEXT NOT NULL DEFAULT ''`,
    ];
    for (const sql of migrations) {
      await pool.query(sql).catch(() => {});
    }
  }

  private async seedIfEmpty(): Promise<void> {
    // 1. Seed Admin & Publisher users from environment variables if no users exist yet
    const users = await this.listUsersInternal();
    if (users.length === 0) {
      const adminEmail = readEnv('ADMIN_EMAIL');
      const adminPass = readEnv('ADMIN_PASSWORD');
      const adminName = readEnv('ADMIN_NAME') || 'ToolsFlash Admin';

      if (adminEmail && adminPass) {
        await this.createUserInternal({
          email: adminEmail,
          name: adminName,
          password: adminPass,
          role: 'admin',
        });
      }

      const pubEmail = readEnv('PUBLISHER_EMAIL') || readEnv('EDITOR_EMAIL');
      const pubPass = readEnv('PUBLISHER_PASSWORD') || readEnv('EDITOR_PASSWORD');
      const pubName = readEnv('PUBLISHER_NAME') || 'ToolsFlash Publisher';

      if (pubEmail && pubPass && pubEmail.toLowerCase() !== adminEmail.toLowerCase()) {
        await this.createUserInternal({
          email: pubEmail,
          name: pubName,
          password: pubPass,
          role: 'publisher',
        });
      }
    }

    // 2. Seed initial SEO blog categories
    const categories = await this.listCategoriesInternal();
    const catSlugToId = new Map<string, number>();
    if (categories.length === 0) {
      const seedCats = [
        ...INITIAL_CATEGORIES,
        {
          name: 'Video & Audio Guides',
          slug: 'video-tools',
          description:
            'Browser-based video conversion, compression, GIF creation, and audio extraction walkthroughs.',
        },
        {
          name: 'File & Spreadsheet Guides',
          slug: 'file-tools',
          description:
            'Practical tutorials for converting CSV and Excel workbooks and splitting large datasets safely.',
        },
        {
          name: 'Developer & SEO Guides',
          slug: 'developer-tools',
          description:
            'JSON, regex, Base64, hashing, QR codes, and privacy-first developer utility guides.',
        },
      ];
      for (const c of seedCats) {
        const created = await this.createCategoryInternal(c);
        catSlugToId.set(created.slug, Number(created.id));
      }
    } else {
      for (const c of categories) catSlugToId.set(c.slug, Number(c.id));
    }

    // 3. Seed default author
    const authors = await this.listAuthorsInternal();
    const authorSlugToId = new Map<string, number>();
    if (authors.length === 0) {
      for (const a of INITIAL_AUTHORS) {
        const created = await this.createAuthorInternal(a);
        authorSlugToId.set(created.slug, Number(created.id));
      }
    } else {
      for (const a of authors) authorSlugToId.set(a.slug, Number(a.id));
    }

    // 4. Seed starter draft posts (strictly draft — never auto-published filler)
    const existingPosts = await this.listAllPostsInternal();
    if (existingPosts.length === 0) {
      const defaultAuthorId = Array.from(authorSlugToId.values())[0] ?? null;
      for (const p of INITIAL_POSTS) {
        await this.createPostInternal({
          title: p.title,
          slug: p.slug,
          excerpt: p.excerpt,
          content: p.content,
          cover_image: p.cover_image || '',
          cover_alt: p.cover_alt || '',
          cover_caption: p.cover_caption || '',
          category_id: catSlugToId.get(p.categorySlug) ?? null,
          author_id: authorSlugToId.get(p.authorSlug) ?? defaultAuthorId,
          related_tool: p.related_tool || '',
          primary_keyword: p.tags[0] || '',
          secondary_keywords: p.tags.slice(1),
          search_intent: 'how-to',
          tags: p.tags,
          faqs: [],
          seo_title: p.seo_title,
          seo_description: p.seo_description,
          canonical_url: p.canonical_url || '',
          noindex: Boolean(p.noindex),
          is_featured: false,
          status: 'draft',
          publish_date: p.publish_date,
        });
      }
    }
  }

  public async checkHealth(): Promise<{ configured: boolean; reachable: boolean; driver: 'postgresql' }> {
    const configured = isPostgresCmsConfigured();
    if (!configured) {
      return { configured: false, reachable: false, driver: 'postgresql' };
    }
    try {
      await this.ensureReady();
      await this.getPool().query('SELECT 1');
      return { configured: true, reachable: true, driver: 'postgresql' };
    } catch {
      return { configured: true, reachable: false, driver: 'postgresql' };
    }
  }

  private mapPostRow(row: Record<string, unknown>): CmsBlogPost {
    const tags = parseJsonArray<string>(row.tags).map(String).filter(Boolean);
    const secondaryKeywords = parseJsonArray<string>(row.secondary_keywords)
      .map(String)
      .filter(Boolean);
    const faqs = parseJsonArray<BlogFaqItem>(row.faqs).filter(
      (f) => f && typeof f.question === 'string' && typeof f.answer === 'string'
    );

    const category: BlogCategory | null = row.category_id
      ? {
          id: Number(row.category_id),
          name: String(row.category_name || ''),
          slug: String(row.category_slug || ''),
          description: String(row.category_description || ''),
        }
      : null;

    const authorName = String(row.author_name || '');
    const author: BlogAuthor | null = row.author_id
      ? {
          id: Number(row.author_id),
          name: authorName,
          slug: String(row.author_slug || '') || slugifyText(authorName || 'author'),
          bio: String(row.author_bio || ''),
          avatar: String(row.author_avatar || ''),
        }
      : null;

    const cover = row.cover_image ? String(row.cover_image) : '';
    const ogImg = row.og_image ? String(row.og_image) : '';
    const content = String(row.content || '');
    const pubDate = toIso(row.publish_date);
    const updDate = toIso(row.updated_at, pubDate);
    const createdDate = toIso(row.date_created, pubDate);
    const storedWords = Number(row.word_count || 0);
    const storedReadTime = Number(row.reading_time || 0);

    return {
      id: Number(row.id),
      title: String(row.title || ''),
      slug: String(row.slug || ''),
      excerpt: String(row.excerpt || ''),
      content,
      cover_image: cover || null,
      cover_image_url: cover || undefined,
      cover_alt: String(row.cover_alt || ''),
      cover_caption: String(row.cover_caption || ''),
      og_image: ogImg || null,
      category,
      author,
      created_by_user_id:
        row.created_by_user_id !== null && row.created_by_user_id !== undefined
          ? Number(row.created_by_user_id)
          : null,
      related_tool: String(row.related_tool || ''),
      primary_keyword: String(row.primary_keyword || ''),
      secondary_keywords: secondaryKeywords,
      search_intent: String(row.search_intent || 'informational'),
      tags,
      faqs,
      seo_title: String(row.seo_title || ''),
      seo_description: String(row.seo_description || ''),
      canonical_url: String(row.canonical_url || ''),
      noindex: Boolean(row.noindex),
      is_featured: Boolean(row.is_featured),
      word_count: storedWords > 0 ? storedWords : countWordsFromHtml(content),
      status: (row.status as BlogPostStatus) || 'draft',
      publish_date: pubDate,
      date_created: createdDate,
      updated_at: updDate,
      reading_time_minutes: storedReadTime > 0 ? storedReadTime : estimateReadingTime(content),
    };
  }

  private readonly postSelectSql = `
    SELECT
      p.*,
      c.name AS category_name,
      c.slug AS category_slug,
      c.description AS category_description,
      a.name AS author_name,
      a.slug AS author_slug,
      a.bio AS author_bio,
      a.avatar AS author_avatar
    FROM posts p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN authors a ON p.author_id = a.id
  `;

  private mapUserRow(row: Record<string, unknown>): CmsUser {
    return {
      id: Number(row.id),
      email: String(row.email),
      name: String(row.name),
      role: normalizeUserRole(row.role),
      is_active: row.is_active === undefined ? true : Boolean(row.is_active),
      last_login_at: row.last_login_at ? toIso(row.last_login_at) : null,
      created_at: toIso(row.created_at),
    };
  }

  // ---- USERS ----
  public async findUserByEmail(email: string): Promise<CmsUserWithPassword | null> {
    await this.ensureReady();
    const norm = email.trim().toLowerCase();
    const res = await this.getPool().query(
      'SELECT * FROM users WHERE LOWER(email) = $1 LIMIT 1',
      [norm]
    );
    const row = res.rows[0];
    return row
      ? {
          ...this.mapUserRow(row),
          password_hash: String(row.password_hash),
        }
      : null;
  }

  public async findUserById(id: number): Promise<CmsUserWithPassword | null> {
    await this.ensureReady();
    const res = await this.getPool().query('SELECT * FROM users WHERE id = $1 LIMIT 1', [id]);
    const row = res.rows[0];
    return row
      ? {
          ...this.mapUserRow(row),
          password_hash: String(row.password_hash),
        }
      : null;
  }

  public async recordUserLogin(id: number): Promise<void> {
    await this.ensureReady();
    await this.getPool().query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [id]);
  }

  private async listUsersInternal(): Promise<CmsUser[]> {
    const res = await this.getPool().query(
      'SELECT id, email, name, role, is_active, last_login_at, created_at FROM users ORDER BY id ASC'
    );
    return res.rows.map((r) => this.mapUserRow(r));
  }

  public async listUsers(): Promise<CmsUser[]> {
    await this.ensureReady();
    return this.listUsersInternal();
  }

  private async createUserInternal(input: {
    email: string;
    name: string;
    password: string;
    role: UserRole;
  }): Promise<CmsUser> {
    const email = input.email.trim().toLowerCase();
    const name = input.name.trim();
    const role = normalizeUserRole(input.role);
    const passwordHash = hashPassword(input.password);
    const createdAt = new Date().toISOString();

    const res = await this.getPool().query(
      `INSERT INTO users (email, name, password_hash, role, is_active, created_at)
       VALUES ($1, $2, $3, $4, TRUE, $5)
       RETURNING id, email, name, role, is_active, last_login_at, created_at`,
      [email, name, passwordHash, role, createdAt]
    );
    return this.mapUserRow(res.rows[0]);
  }

  public async createUser(input: {
    email: string;
    name: string;
    password: string;
    role: UserRole;
  }): Promise<CmsUser> {
    await this.ensureReady();
    return this.createUserInternal(input);
  }

  public async updateUser(
    id: number,
    patch: { name?: string; role?: UserRole; is_active?: boolean; password?: string }
  ): Promise<CmsUser | null> {
    await this.ensureReady();
    const existing = await this.findUserById(id);
    if (!existing) return null;

    const nextName = (patch.name ?? existing.name).trim();
    const nextRole = patch.role ? normalizeUserRole(patch.role) : existing.role;
    const nextActive = patch.is_active !== undefined ? Boolean(patch.is_active) : existing.is_active;
    const nextHash =
      patch.password && patch.password.length >= 8
        ? hashPassword(patch.password)
        : existing.password_hash;

    const res = await this.getPool().query(
      `UPDATE users SET name = $1, role = $2, is_active = $3, password_hash = $4
       WHERE id = $5
       RETURNING id, email, name, role, is_active, last_login_at, created_at`,
      [nextName, nextRole, nextActive, nextHash, id]
    );
    return res.rows[0] ? this.mapUserRow(res.rows[0]) : null;
  }

  public async deleteUser(id: number): Promise<boolean> {
    await this.ensureReady();
    const res = await this.getPool().query('DELETE FROM users WHERE id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  }

  // ---- CATEGORIES ----
  private async listCategoriesInternal(): Promise<BlogCategory[]> {
    const res = await this.getPool().query('SELECT * FROM categories ORDER BY name ASC');
    return res.rows.map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      slug: String(r.slug),
      description: String(r.description || ''),
    }));
  }

  public async listCategories(): Promise<BlogCategory[]> {
    await this.ensureReady();
    return this.listCategoriesInternal();
  }

  private async createCategoryInternal(input: {
    name: string;
    slug: string;
    description?: string;
  }): Promise<BlogCategory> {
    const name = input.name.trim();
    const slug = slugifyText(input.slug || name);
    const desc = (input.description || '').trim();
    const res = await this.getPool().query(
      'INSERT INTO categories (name, slug, description) VALUES ($1, $2, $3) RETURNING *',
      [name, slug, desc]
    );
    const r = res.rows[0];
    return {
      id: Number(r.id),
      name: String(r.name),
      slug: String(r.slug),
      description: String(r.description || ''),
    };
  }

  public async createCategory(input: {
    name: string;
    slug: string;
    description?: string;
  }): Promise<BlogCategory> {
    await this.ensureReady();
    return this.createCategoryInternal(input);
  }

  public async deleteCategory(id: number): Promise<boolean> {
    await this.ensureReady();
    const res = await this.getPool().query('DELETE FROM categories WHERE id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  }

  // ---- AUTHORS ----
  private async listAuthorsInternal(): Promise<BlogAuthor[]> {
    const res = await this.getPool().query('SELECT * FROM authors ORDER BY name ASC');
    return res.rows.map((r) => {
      const name = String(r.name);
      return {
        id: Number(r.id),
        name,
        slug: String(r.slug || '') || slugifyText(name),
        bio: String(r.bio || ''),
        avatar: String(r.avatar || ''),
      };
    });
  }

  public async listAuthors(): Promise<BlogAuthor[]> {
    await this.ensureReady();
    return this.listAuthorsInternal();
  }

  private async createAuthorInternal(input: {
    name: string;
    slug?: string;
    bio?: string;
    avatar?: string;
  }): Promise<BlogAuthor> {
    const name = input.name.trim();
    const slug = slugifyText(input.slug || name);
    const bio = (input.bio || '').trim();
    const avatar = (input.avatar || '').trim();
    const res = await this.getPool().query(
      'INSERT INTO authors (name, slug, bio, avatar) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, slug, bio, avatar]
    );
    const r = res.rows[0];
    return {
      id: Number(r.id),
      name: String(r.name),
      slug: String(r.slug || slug),
      bio: String(r.bio || ''),
      avatar: String(r.avatar || ''),
    };
  }

  public async createAuthor(input: {
    name: string;
    slug?: string;
    bio?: string;
    avatar?: string;
  }): Promise<BlogAuthor> {
    await this.ensureReady();
    return this.createAuthorInternal(input);
  }

  public async deleteAuthor(id: number): Promise<boolean> {
    await this.ensureReady();
    const res = await this.getPool().query('DELETE FROM authors WHERE id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  }

  // ---- POSTS ----
  private async listAllPostsInternal(statusFilter?: string): Promise<CmsBlogPost[]> {
    const res = statusFilter
      ? await this.getPool().query(
          `${this.postSelectSql} WHERE p.status = $1 ORDER BY p.updated_at DESC`,
          [statusFilter]
        )
      : await this.getPool().query(`${this.postSelectSql} ORDER BY p.updated_at DESC`);
    return res.rows.map((r) => this.mapPostRow(r));
  }

  public async listAllPosts(statusFilter?: string): Promise<CmsBlogPost[]> {
    await this.ensureReady();
    return this.listAllPostsInternal(statusFilter);
  }

  public async listPublishedPosts(opts?: {
    page?: number;
    pageSize?: number;
    categorySlug?: string;
    authorSlug?: string;
  }): Promise<{ posts: CmsBlogPost[]; total: number }> {
    await this.ensureReady();
    const page = Math.max(1, opts?.page ?? 1);
    const pageSize = Math.max(1, Math.min(100, opts?.pageSize ?? 9));
    const offset = (page - 1) * pageSize;
    const nowIso = new Date().toISOString();

    const conditions = [`p.status = 'published'`, `p.publish_date <= $1`];
    const params: unknown[] = [nowIso];
    let idx = 2;

    if (opts?.categorySlug) {
      conditions.push(`c.slug = $${idx++}`);
      params.push(opts.categorySlug);
    }
    if (opts?.authorSlug) {
      conditions.push(`a.slug = $${idx++}`);
      params.push(opts.authorSlug);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;
    const countRes = await this.getPool().query(
      `SELECT COUNT(*)::int AS cnt FROM posts p LEFT JOIN categories c ON p.category_id = c.id LEFT JOIN authors a ON p.author_id = a.id ${whereClause}`,
      params
    );
    const rowsRes = await this.getPool().query(
      `${this.postSelectSql} ${whereClause} ORDER BY p.is_featured DESC, p.publish_date DESC, p.id DESC LIMIT $${idx++} OFFSET $${idx++}`,
      [...params, pageSize, offset]
    );
    return {
      posts: rowsRes.rows.map((r) => this.mapPostRow(r)),
      total: Number(countRes.rows[0]?.cnt ?? 0),
    };
  }

  public async getPostById(id: number): Promise<CmsBlogPost | null> {
    await this.ensureReady();
    const res = await this.getPool().query(`${this.postSelectSql} WHERE p.id = $1 LIMIT 1`, [id]);
    return res.rows[0] ? this.mapPostRow(res.rows[0]) : null;
  }

  public async getPostBySlugAnyStatus(slug: string): Promise<CmsBlogPost | null> {
    await this.ensureReady();
    const res = await this.getPool().query(`${this.postSelectSql} WHERE p.slug = $1 LIMIT 1`, [
      slug,
    ]);
    return res.rows[0] ? this.mapPostRow(res.rows[0]) : null;
  }

  public async getPublishedPostBySlug(slug: string): Promise<CmsBlogPost | null> {
    await this.ensureReady();
    const nowIso = new Date().toISOString();
    const res = await this.getPool().query(
      `${this.postSelectSql} WHERE p.slug = $1 AND p.status = 'published' AND p.publish_date <= $2 LIMIT 1`,
      [slug, nowIso]
    );
    return res.rows[0] ? this.mapPostRow(res.rows[0]) : null;
  }

  private async createPostInternal(input: PostInput): Promise<CmsBlogPost> {
    const nowIso = new Date().toISOString();
    const pubIso = input.publish_date ? new Date(input.publish_date).toISOString() : nowIso;
    const tagsJson = JSON.stringify(input.tags ?? []);
    const secondaryKwJson = JSON.stringify(input.secondary_keywords ?? []);
    const faqsJson = JSON.stringify(
      (input.faqs ?? []).filter((f) => f && f.question?.trim() && f.answer?.trim())
    );
    const wordCount = countWordsFromHtml(input.content || '');
    const readingTime = estimateReadingTime(input.content || '');

    const res = await this.getPool().query(
      `INSERT INTO posts
        (title, slug, excerpt, content, cover_image, cover_alt, cover_caption, og_image,
         category_id, author_id, created_by_user_id, related_tool, primary_keyword,
         secondary_keywords, search_intent, tags, faqs, seo_title, seo_description,
         canonical_url, noindex, is_featured, word_count, reading_time, status,
         publish_date, date_created, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb,$15,$16::jsonb,$17::jsonb,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28)
       RETURNING id`,
      [
        input.title.trim(),
        slugifyText(input.slug || input.title),
        input.excerpt.trim(),
        input.content,
        (input.cover_image || '').trim(),
        (input.cover_alt || '').trim(),
        (input.cover_caption || '').trim(),
        (input.og_image || '').trim(),
        input.category_id ?? null,
        input.author_id ?? null,
        input.created_by_user_id ?? null,
        (input.related_tool || '').trim(),
        (input.primary_keyword || '').trim(),
        secondaryKwJson,
        (input.search_intent || 'informational').trim(),
        tagsJson,
        faqsJson,
        (input.seo_title || '').trim(),
        (input.seo_description || '').trim(),
        (input.canonical_url || '').trim(),
        Boolean(input.noindex),
        Boolean(input.is_featured),
        wordCount,
        readingTime,
        input.status,
        pubIso,
        nowIso,
        nowIso,
      ]
    );
    const createdId = Number(res.rows[0].id);
    const createdRow = await this.getPool().query(`${this.postSelectSql} WHERE p.id = $1 LIMIT 1`, [
      createdId,
    ]);
    return this.mapPostRow(createdRow.rows[0]);
  }

  public async createPost(input: PostInput): Promise<CmsBlogPost> {
    await this.ensureReady();
    return this.createPostInternal(input);
  }

  public async updatePost(id: number, input: Partial<PostInput>): Promise<CmsBlogPost | null> {
    await this.ensureReady();
    const existing = await this.getPostById(id);
    if (!existing) return null;

    const nowIso = new Date().toISOString();
    const nextTitle = (input.title ?? existing.title).trim();
    const nextSlug = slugifyText(input.slug ?? existing.slug);
    const nextExcerpt = (input.excerpt ?? existing.excerpt).trim();
    const nextContent = input.content ?? existing.content;
    const nextCover =
      input.cover_image !== undefined ? (input.cover_image || '').trim() : existing.cover_image || '';
    const nextCoverAlt =
      input.cover_alt !== undefined ? input.cover_alt.trim() : existing.cover_alt || '';
    const nextCoverCaption =
      input.cover_caption !== undefined ? input.cover_caption.trim() : existing.cover_caption || '';
    const nextOgImage =
      input.og_image !== undefined ? (input.og_image || '').trim() : existing.og_image || '';
    const nextCatId =
      input.category_id !== undefined
        ? input.category_id
        : existing.category
          ? Number(existing.category.id)
          : null;
    const nextAuthId =
      input.author_id !== undefined
        ? input.author_id
        : existing.author
          ? Number(existing.author.id)
          : null;
    const nextRelatedTool =
      input.related_tool !== undefined ? input.related_tool.trim() : existing.related_tool || '';
    const nextPrimaryKw =
      input.primary_keyword !== undefined
        ? input.primary_keyword.trim()
        : existing.primary_keyword || '';
    const nextSecondaryKw = JSON.stringify(
      input.secondary_keywords ?? existing.secondary_keywords ?? []
    );
    const nextSearchIntent =
      input.search_intent !== undefined
        ? input.search_intent.trim()
        : existing.search_intent || 'informational';
    const nextTags = JSON.stringify(input.tags ?? existing.tags ?? []);
    const nextFaqs = JSON.stringify(
      (input.faqs ?? existing.faqs ?? []).filter((f) => f && f.question?.trim() && f.answer?.trim())
    );
    const nextSeoTitle = (input.seo_title ?? existing.seo_title ?? '').trim();
    const nextSeoDesc = (input.seo_description ?? existing.seo_description ?? '').trim();
    const nextCanonical = (input.canonical_url ?? existing.canonical_url ?? '').trim();
    const nextNoindex =
      input.noindex !== undefined ? Boolean(input.noindex) : Boolean(existing.noindex);
    const nextFeatured =
      input.is_featured !== undefined ? Boolean(input.is_featured) : Boolean(existing.is_featured);
    const nextWordCount = countWordsFromHtml(nextContent);
    const nextReadingTime = estimateReadingTime(nextContent);
    const nextStatus = input.status ?? existing.status;
    const nextPubDate = input.publish_date
      ? new Date(input.publish_date).toISOString()
      : existing.publish_date;

    await this.getPool().query(
      `UPDATE posts
       SET title=$1, slug=$2, excerpt=$3, content=$4, cover_image=$5, cover_alt=$6,
           cover_caption=$7, og_image=$8, category_id=$9, author_id=$10, related_tool=$11,
           primary_keyword=$12, secondary_keywords=$13::jsonb, search_intent=$14,
           tags=$15::jsonb, faqs=$16::jsonb, seo_title=$17, seo_description=$18,
           canonical_url=$19, noindex=$20, is_featured=$21, word_count=$22,
           reading_time=$23, status=$24, publish_date=$25, updated_at=$26
       WHERE id=$27`,
      [
        nextTitle,
        nextSlug,
        nextExcerpt,
        nextContent,
        nextCover,
        nextCoverAlt,
        nextCoverCaption,
        nextOgImage,
        nextCatId,
        nextAuthId,
        nextRelatedTool,
        nextPrimaryKw,
        nextSecondaryKw,
        nextSearchIntent,
        nextTags,
        nextFaqs,
        nextSeoTitle,
        nextSeoDesc,
        nextCanonical,
        nextNoindex,
        nextFeatured,
        nextWordCount,
        nextReadingTime,
        nextStatus,
        nextPubDate,
        nowIso,
        id,
      ]
    );
    return this.getPostById(id);
  }

  public async deletePost(id: number): Promise<boolean> {
    await this.ensureReady();
    const res = await this.getPool().query('DELETE FROM posts WHERE id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  }

  // ---- CONTACT MESSAGES ----
  public async createContactMessage(input: {
    name: string;
    email: string;
    phone?: string;
    topic: string;
    message: string;
  }): Promise<ContactMessage> {
    await this.ensureReady();
    const createdAt = new Date().toISOString();
    const res = await this.getPool().query(
      'INSERT INTO contact_messages (name, email, phone, topic, message, created_at) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [input.name, input.email, input.phone || '', input.topic, input.message, createdAt]
    );
    const r = res.rows[0];
    return {
      id: Number(r.id),
      name: String(r.name),
      email: String(r.email),
      phone: String(r.phone || ''),
      topic: String(r.topic),
      message: String(r.message),
      created_at: toIso(r.created_at),
    };
  }

  public async listContactMessages(): Promise<ContactMessage[]> {
    await this.ensureReady();
    const res = await this.getPool().query(
      'SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 200'
    );
    return res.rows.map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      email: String(r.email),
      phone: String(r.phone || ''),
      topic: String(r.topic),
      message: String(r.message),
      created_at: toIso(r.created_at),
    }));
  }

  public async deleteContactMessage(id: number): Promise<boolean> {
    await this.ensureReady();
    const res = await this.getPool().query('DELETE FROM contact_messages WHERE id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  }

  // ---- REDIRECTS ----
  public async listRedirects(): Promise<CmsRedirect[]> {
    await this.ensureReady();
    const res = await this.getPool().query('SELECT * FROM redirects ORDER BY created_at DESC');
    return res.rows.map((r) => ({
      id: Number(r.id),
      source_path: String(r.source_path),
      target_path: String(r.target_path),
      status_code: Number(r.status_code || 301),
      created_at: toIso(r.created_at),
    }));
  }

  public async createRedirect(input: {
    source_path: string;
    target_path: string;
    status_code?: number;
  }): Promise<CmsRedirect> {
    await this.ensureReady();
    const source = `/${input.source_path.trim().replace(/^\/+|\/+$/g, '')}`.toLowerCase();
    const target = input.target_path.trim();
    const code = input.status_code === 302 ? 302 : 301;
    const res = await this.getPool().query(
      'INSERT INTO redirects (source_path, target_path, status_code) VALUES ($1, $2, $3) RETURNING *',
      [source, target, code]
    );
    const r = res.rows[0];
    return {
      id: Number(r.id),
      source_path: String(r.source_path),
      target_path: String(r.target_path),
      status_code: Number(r.status_code),
      created_at: toIso(r.created_at),
    };
  }

  public async deleteRedirect(id: number): Promise<boolean> {
    await this.ensureReady();
    const res = await this.getPool().query('DELETE FROM redirects WHERE id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  }

  public async findRedirectByPath(normalizedLowerPath: string): Promise<CmsRedirect | null> {
    await this.ensureReady();
    const res = await this.getPool().query(
      'SELECT * FROM redirects WHERE LOWER(source_path) = $1 LIMIT 1',
      [normalizedLowerPath]
    );
    const r = res.rows[0];
    return r
      ? {
          id: Number(r.id),
          source_path: String(r.source_path),
          target_path: String(r.target_path),
          status_code: Number(r.status_code || 301),
          created_at: toIso(r.created_at),
        }
      : null;
  }

  // ---- STATS ----
  public async getStats(): Promise<DashboardStats> {
    await this.ensureReady();
    const [posts, categories, authors, users, messages, redirects, dbMeta] = await Promise.all([
      this.listAllPosts(),
      this.listCategories(),
      this.listAuthors(),
      this.listUsers(),
      this.listContactMessages(),
      this.listRedirects(),
      this.getPool().query('SELECT current_database() AS db'),
    ]);

    const published = posts.filter((p) => p.status === 'published');
    const totalWordsPublished = published.reduce((sum, p) => sum + (p.word_count || 0), 0);

    return {
      driver: 'postgresql',
      database: String(dbMeta.rows[0]?.db || 'postgresql'),
      totalPosts: posts.length,
      publishedPosts: published.length,
      draftPosts: posts.filter((p) => p.status === 'draft').length,
      reviewPosts: posts.filter((p) => p.status === 'review').length,
      scheduledPosts: posts.filter((p) => p.status === 'scheduled').length,
      archivedPosts: posts.filter((p) => p.status === 'archived').length,
      totalWordsPublished,
      totalCategories: categories.length,
      totalAuthors: authors.length,
      totalUsers: users.length,
      totalContactMessages: messages.length,
      totalRedirects: redirects.length,
    };
  }
}

const globalForCms = globalThis as unknown as { __toolsflashCmsDb?: CmsDatabase };
export const cmsDb = globalForCms.__toolsflashCmsDb ?? new CmsDatabase();
globalForCms.__toolsflashCmsDb = cmsDb;
