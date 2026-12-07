import fs from 'node:fs';
import path from 'node:path';
import { Pool } from 'pg';
import type { BlogAuthor, BlogCategory, BlogPost, BlogPostStatus } from '@/lib/directus';
import { estimateReadingTime, slugifyText } from '@/lib/directus';
import { hashPassword, type UserRole } from './auth';
import { INITIAL_AUTHORS, INITIAL_CATEGORIES, INITIAL_POSTS } from './seed-data';

export interface CmsUser {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  tfa_enabled: boolean;
  created_at: string;
}

export interface CmsUserWithPassword extends CmsUser {
  password_hash: string;
  tfa_secret: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  topic: string;
  message: string;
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
  category_id?: number | null;
  author_id?: number | null;
  related_tool?: string;
  tags?: string[];
  seo_title?: string;
  seo_description?: string;
  canonical_url?: string;
  noindex?: boolean;
  status: BlogPostStatus;
  publish_date: string;
}

export interface DashboardStats {
  driver: 'postgresql' | 'sqlite';
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  reviewPosts: number;
  scheduledPosts: number;
  archivedPosts: number;
  totalCategories: number;
  totalAuthors: number;
  totalUsers: number;
  totalContactMessages: number;
}

interface SqliteStatement {
  all: (...params: unknown[]) => Record<string, unknown>[];
  get: (...params: unknown[]) => Record<string, unknown> | undefined;
  run: (...params: unknown[]) => { lastInsertRowid?: number | bigint; changes?: number };
}

interface SqliteDatabase {
  exec: (sql: string) => void;
  prepare: (sql: string) => SqliteStatement;
}

export type DbDriver = 'postgresql' | 'sqlite';

class CmsDatabase {
  private driver: DbDriver = 'sqlite';
  private pgPool: Pool | null = null;
  private sqliteDb: SqliteDatabase | null = null;
  private initialized = false;
  private initPromise: Promise<void> | null = null;

  public getDriver(): DbDriver {
    return this.driver;
  }

  public async ensureReady(): Promise<void> {
    if (this.initialized) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = this.init().finally(() => {
      this.initPromise = null;
    });
    return this.initPromise;
  }

  private async init(): Promise<void> {
    const legacyEnabled =
      String(
        process.env.ENABLE_LEGACY_CMS_DB ||
          (typeof import.meta !== 'undefined' && import.meta.env?.ENABLE_LEGACY_CMS_DB) ||
          ''
      ).toLowerCase() === 'true';

    if (!legacyEnabled) {
      throw new Error(
        'Legacy built-in CMS database is disabled. ToolsFlash uses Directus (via DIRECTUS_URL) as its single CMS backend.'
      );
    }

    const pgUrl =
      process.env.DATABASE_URL ||
      (typeof import.meta !== 'undefined' && import.meta.env?.DATABASE_URL) ||
      '';

    if (pgUrl && typeof pgUrl === 'string' && pgUrl.trim().length > 0) {
      this.driver = 'postgresql';
      // Keep pool tight for low-memory 2 GB VPS deployments
      this.pgPool = new Pool({
        connectionString: pgUrl.trim(),
        max: 5,
        idleTimeoutMillis: 30_000,
      });
      await this.initPostgresSchema();
    } else {
      this.driver = 'sqlite';
      await this.initSqliteSchema();
    }

    await this.seedIfEmpty();
    this.initialized = true;
  }

  private async initPostgresSchema(): Promise<void> {
    if (!this.pgPool) return;
    await this.pgPool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('admin', 'editor')),
        tfa_secret TEXT NOT NULL DEFAULT '',
        tfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        description TEXT DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS authors (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        slug TEXT UNIQUE,
        bio TEXT DEFAULT '',
        avatar TEXT DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS posts (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        excerpt TEXT NOT NULL DEFAULT '',
        content TEXT NOT NULL DEFAULT '',
        cover_image TEXT DEFAULT '',
        cover_alt TEXT DEFAULT '',
        cover_caption TEXT DEFAULT '',
        category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        author_id INTEGER REFERENCES authors(id) ON DELETE SET NULL,
        related_tool TEXT DEFAULT '',
        tags JSONB NOT NULL DEFAULT '[]'::jsonb,
        seo_title TEXT DEFAULT '',
        seo_description TEXT DEFAULT '',
        canonical_url TEXT DEFAULT '',
        noindex BOOLEAN NOT NULL DEFAULT FALSE,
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
        topic TEXT NOT NULL DEFAULT 'General Support',
        message TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_posts_status_pub ON posts (status, publish_date DESC);
      CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts (slug);
    `);

    // Safe forward migrations for pre-existing PostgreSQL tables
    const migrations = [
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS tfa_secret TEXT NOT NULL DEFAULT ''`,
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS tfa_enabled BOOLEAN NOT NULL DEFAULT FALSE`,
      `ALTER TABLE authors ADD COLUMN IF NOT EXISTS slug TEXT`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS cover_alt TEXT DEFAULT ''`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS cover_caption TEXT DEFAULT ''`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS related_tool TEXT DEFAULT ''`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS canonical_url TEXT DEFAULT ''`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS noindex BOOLEAN NOT NULL DEFAULT FALSE`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS reading_time INTEGER NOT NULL DEFAULT 1`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS date_created TIMESTAMPTZ NOT NULL DEFAULT NOW()`,
    ];
    for (const sql of migrations) {
      await this.pgPool.query(sql).catch(() => {});
    }
  }

  private ensureSqliteColumn(table: string, column: string, definition: string): void {
    const cols = this.sqliteDb!.prepare(`PRAGMA table_info(${table})`).all();
    const exists = cols.some((c) => String(c.name) === column);
    if (!exists) {
      this.sqliteDb!.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition};`);
    }
  }

  private async initSqliteSchema(): Promise<void> {
    const sqliteMod = (await import('node:sqlite')) as unknown as {
      DatabaseSync: new (filePath: string) => SqliteDatabase;
    };
    const dataDir = path.resolve(process.cwd(), 'data');
    fs.mkdirSync(dataDir, { recursive: true });
    const dbPath = path.join(dataDir, 'toolsflash.db');
    this.sqliteDb = new sqliteMod.DatabaseSync(dbPath);
    this.sqliteDb.exec('PRAGMA foreign_keys = ON;');
    this.sqliteDb.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('admin', 'editor')),
        tfa_secret TEXT NOT NULL DEFAULT '',
        tfa_enabled INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        description TEXT DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS authors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        slug TEXT,
        bio TEXT DEFAULT '',
        avatar TEXT DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        excerpt TEXT NOT NULL DEFAULT '',
        content TEXT NOT NULL DEFAULT '',
        cover_image TEXT DEFAULT '',
        cover_alt TEXT DEFAULT '',
        cover_caption TEXT DEFAULT '',
        category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        author_id INTEGER REFERENCES authors(id) ON DELETE SET NULL,
        related_tool TEXT DEFAULT '',
        tags TEXT NOT NULL DEFAULT '[]',
        seo_title TEXT DEFAULT '',
        seo_description TEXT DEFAULT '',
        canonical_url TEXT DEFAULT '',
        noindex INTEGER NOT NULL DEFAULT 0,
        reading_time INTEGER NOT NULL DEFAULT 1,
        status TEXT NOT NULL DEFAULT 'draft',
        publish_date TEXT NOT NULL,
        date_created TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS contact_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        topic TEXT NOT NULL DEFAULT 'General Support',
        message TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_posts_status_pub ON posts (status, publish_date DESC);
      CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts (slug);
    `);

    // Safe forward migrations for pre-existing local SQLite databases
    this.ensureSqliteColumn('users', 'tfa_secret', "TEXT NOT NULL DEFAULT ''");
    this.ensureSqliteColumn('users', 'tfa_enabled', 'INTEGER NOT NULL DEFAULT 0');
    this.ensureSqliteColumn('authors', 'slug', "TEXT DEFAULT ''");
    this.ensureSqliteColumn('posts', 'cover_alt', "TEXT DEFAULT ''");
    this.ensureSqliteColumn('posts', 'cover_caption', "TEXT DEFAULT ''");
    this.ensureSqliteColumn('posts', 'related_tool', "TEXT DEFAULT ''");
    this.ensureSqliteColumn('posts', 'canonical_url', "TEXT DEFAULT ''");
    this.ensureSqliteColumn('posts', 'noindex', 'INTEGER NOT NULL DEFAULT 0');
    this.ensureSqliteColumn('posts', 'reading_time', 'INTEGER NOT NULL DEFAULT 1');
    this.ensureSqliteColumn('posts', 'date_created', "TEXT DEFAULT ''");
  }

  private async seedIfEmpty(): Promise<void> {
    // Bootstrap Admin strictly from environment variables (never hardcode weak passwords!)
    const users = await this.listUsers();
    if (users.length === 0) {
      const adminEmail = (
        process.env.ADMIN_EMAIL ||
        (typeof import.meta !== 'undefined' && import.meta.env?.ADMIN_EMAIL) ||
        ''
      ).trim();
      const adminPass = (
        process.env.ADMIN_PASSWORD ||
        (typeof import.meta !== 'undefined' && import.meta.env?.ADMIN_PASSWORD) ||
        ''
      ).trim();

      if (adminEmail && adminPass) {
        await this.createUser({
          email: adminEmail,
          name: 'ToolsFlash Admin',
          password: adminPass,
          role: 'admin',
        });
      }

      const editorEmail = (
        process.env.EDITOR_EMAIL ||
        (typeof import.meta !== 'undefined' && import.meta.env?.EDITOR_EMAIL) ||
        ''
      ).trim();
      const editorPass = (
        process.env.EDITOR_PASSWORD ||
        (typeof import.meta !== 'undefined' && import.meta.env?.EDITOR_PASSWORD) ||
        ''
      ).trim();

      if (editorEmail && editorPass) {
        await this.createUser({
          email: editorEmail,
          name: 'Blog Editor',
          password: editorPass,
          role: 'editor',
        });
      }
    }

    const categories = await this.listCategories();
    const catSlugToId = new Map<string, number>();
    if (categories.length === 0) {
      for (const c of INITIAL_CATEGORIES) {
        const created = await this.createCategory(c);
        catSlugToId.set(created.slug, Number(created.id));
      }
    } else {
      for (const c of categories) catSlugToId.set(c.slug, Number(c.id));
    }

    const authors = await this.listAuthors();
    const authorSlugToId = new Map<string, number>();
    if (authors.length === 0) {
      for (const a of INITIAL_AUTHORS) {
        const created = await this.createAuthor(a);
        authorSlugToId.set(created.slug, Number(created.id));
      }
    } else {
      for (const a of authors) authorSlugToId.set(a.slug, Number(a.id));
    }

    const existingPosts = await this.listAllPosts();
    if (existingPosts.length === 0) {
      const defaultAuthorId = Array.from(authorSlugToId.values())[0] ?? null;
      for (const p of INITIAL_POSTS) {
        await this.createPost({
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
          tags: p.tags,
          seo_title: p.seo_title,
          seo_description: p.seo_description,
          canonical_url: p.canonical_url || '',
          noindex: Boolean(p.noindex),
          status: p.status, // Always 'draft' for sample posts (no auto-published filler)
          publish_date: p.publish_date,
        });
      }
    }
  }

  private mapPostRow(row: Record<string, unknown>): BlogPost {
    let tags: string[] = [];
    if (Array.isArray(row.tags)) {
      tags = row.tags.map(String);
    } else if (typeof row.tags === 'string') {
      try {
        const parsed = JSON.parse(row.tags);
        if (Array.isArray(parsed)) tags = parsed.map(String);
      } catch {
        tags = [];
      }
    }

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
    const content = String(row.content || '');
    const pubDate =
      row.publish_date instanceof Date
        ? row.publish_date.toISOString()
        : String(row.publish_date || new Date().toISOString());
    const updDate =
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : String(row.updated_at || pubDate);
    const createdDate =
      row.date_created instanceof Date
        ? row.date_created.toISOString()
        : String(row.date_created || pubDate);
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
      category,
      author,
      related_tool: String(row.related_tool || ''),
      tags,
      seo_title: String(row.seo_title || ''),
      seo_description: String(row.seo_description || ''),
      canonical_url: String(row.canonical_url || ''),
      noindex: Boolean(row.noindex),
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

  // ---- USERS ----
  public async findUserByEmail(email: string): Promise<CmsUserWithPassword | null> {
    await this.ensureReady();
    const norm = email.trim().toLowerCase();
    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query('SELECT * FROM users WHERE LOWER(email) = $1 LIMIT 1', [
        norm,
      ]);
      const row = res.rows[0];
      return row
        ? {
            id: Number(row.id),
            email: String(row.email),
            name: String(row.name),
            role: row.role as UserRole,
            password_hash: String(row.password_hash),
            tfa_secret: String(row.tfa_secret || ''),
            tfa_enabled: Boolean(row.tfa_enabled),
            created_at:
              row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
          }
        : null;
    }

    const row = this.sqliteDb!.prepare('SELECT * FROM users WHERE LOWER(email) = ? LIMIT 1').get(
      norm
    );
    return row
      ? {
          id: Number(row.id),
          email: String(row.email),
          name: String(row.name),
          role: row.role as UserRole,
          password_hash: String(row.password_hash),
          tfa_secret: String(row.tfa_secret || ''),
          tfa_enabled: Boolean(row.tfa_enabled),
          created_at: String(row.created_at),
        }
      : null;
  }

  public async findUserById(id: number): Promise<CmsUserWithPassword | null> {
    await this.ensureReady();
    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query('SELECT * FROM users WHERE id = $1 LIMIT 1', [id]);
      const row = res.rows[0];
      return row
        ? {
            id: Number(row.id),
            email: String(row.email),
            name: String(row.name),
            role: row.role as UserRole,
            password_hash: String(row.password_hash),
            tfa_secret: String(row.tfa_secret || ''),
            tfa_enabled: Boolean(row.tfa_enabled),
            created_at:
              row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
          }
        : null;
    }

    const row = this.sqliteDb!.prepare('SELECT * FROM users WHERE id = ? LIMIT 1').get(id);
    return row
      ? {
          id: Number(row.id),
          email: String(row.email),
          name: String(row.name),
          role: row.role as UserRole,
          password_hash: String(row.password_hash),
          tfa_secret: String(row.tfa_secret || ''),
          tfa_enabled: Boolean(row.tfa_enabled),
          created_at: String(row.created_at),
        }
      : null;
  }

  public async updateUserTfa(id: number, secret: string, enabled: boolean): Promise<void> {
    await this.ensureReady();
    if (this.driver === 'postgresql' && this.pgPool) {
      await this.pgPool.query('UPDATE users SET tfa_secret = $1, tfa_enabled = $2 WHERE id = $3', [
        secret,
        enabled,
        id,
      ]);
      return;
    }
    this.sqliteDb!.prepare('UPDATE users SET tfa_secret = ?, tfa_enabled = ? WHERE id = ?').run(
      secret,
      enabled ? 1 : 0,
      id
    );
  }

  public async listUsers(): Promise<CmsUser[]> {
    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query(
        'SELECT id, email, name, role, tfa_enabled, created_at FROM users ORDER BY id ASC'
      );
      return res.rows.map((r) => ({
        id: Number(r.id),
        email: String(r.email),
        name: String(r.name),
        role: r.role as UserRole,
        tfa_enabled: Boolean(r.tfa_enabled),
        created_at: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
      }));
    }

    const rows = this.sqliteDb!.prepare(
      'SELECT id, email, name, role, tfa_enabled, created_at FROM users ORDER BY id ASC'
    ).all();
    return rows.map((r) => ({
      id: Number(r.id),
      email: String(r.email),
      name: String(r.name),
      role: r.role as UserRole,
      tfa_enabled: Boolean(r.tfa_enabled),
      created_at: String(r.created_at),
    }));
  }

  public async createUser(input: {
    email: string;
    name: string;
    password: string;
    role: UserRole;
  }): Promise<CmsUser> {
    const email = input.email.trim().toLowerCase();
    const name = input.name.trim();
    const passwordHash = hashPassword(input.password);
    const createdAt = new Date().toISOString();

    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query(
        'INSERT INTO users (email, name, password_hash, role, created_at) VALUES ($1, $2, $3, $4, $5) RETURNING id, email, name, role, tfa_enabled, created_at',
        [email, name, passwordHash, input.role, createdAt]
      );
      const r = res.rows[0];
      return {
        id: Number(r.id),
        email: String(r.email),
        name: String(r.name),
        role: r.role as UserRole,
        tfa_enabled: Boolean(r.tfa_enabled),
        created_at: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
      };
    }

    const info = this.sqliteDb!.prepare(
      'INSERT INTO users (email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(email, name, passwordHash, input.role, createdAt);

    return {
      id: Number(info.lastInsertRowid),
      email,
      name,
      role: input.role,
      tfa_enabled: false,
      created_at: createdAt,
    };
  }

  public async deleteUser(id: number): Promise<boolean> {
    await this.ensureReady();
    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query('DELETE FROM users WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    }
    const info = this.sqliteDb!.prepare('DELETE FROM users WHERE id = ?').run(id);
    return (info.changes ?? 0) > 0;
  }

  // ---- CATEGORIES ----
  public async listCategories(): Promise<BlogCategory[]> {
    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query('SELECT * FROM categories ORDER BY name ASC');
      return res.rows.map((r) => ({
        id: Number(r.id),
        name: String(r.name),
        slug: String(r.slug),
        description: String(r.description || ''),
      }));
    }
    const rows = this.sqliteDb!.prepare('SELECT * FROM categories ORDER BY name ASC').all();
    return rows.map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      slug: String(r.slug),
      description: String(r.description || ''),
    }));
  }

  public async createCategory(input: {
    name: string;
    slug: string;
    description?: string;
  }): Promise<BlogCategory> {
    const name = input.name.trim();
    const slug = slugifyText(input.slug || name);
    const desc = (input.description || '').trim();

    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query(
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

    const info = this.sqliteDb!.prepare(
      'INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)'
    ).run(name, slug, desc);
    return { id: Number(info.lastInsertRowid), name, slug, description: desc };
  }

  public async deleteCategory(id: number): Promise<boolean> {
    await this.ensureReady();
    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query('DELETE FROM categories WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    }
    const info = this.sqliteDb!.prepare('DELETE FROM categories WHERE id = ?').run(id);
    return (info.changes ?? 0) > 0;
  }

  // ---- AUTHORS ----
  public async listAuthors(): Promise<BlogAuthor[]> {
    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query('SELECT * FROM authors ORDER BY name ASC');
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
    const rows = this.sqliteDb!.prepare('SELECT * FROM authors ORDER BY name ASC').all();
    return rows.map((r) => {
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

  public async createAuthor(input: {
    name: string;
    slug?: string;
    bio?: string;
    avatar?: string;
  }): Promise<BlogAuthor> {
    const name = input.name.trim();
    const slug = slugifyText(input.slug || name);
    const bio = (input.bio || '').trim();
    const avatar = (input.avatar || '').trim();

    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query(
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

    const info = this.sqliteDb!.prepare(
      'INSERT INTO authors (name, slug, bio, avatar) VALUES (?, ?, ?, ?)'
    ).run(name, slug, bio, avatar);
    return { id: Number(info.lastInsertRowid), name, slug, bio, avatar };
  }

  public async deleteAuthor(id: number): Promise<boolean> {
    await this.ensureReady();
    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query('DELETE FROM authors WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    }
    const info = this.sqliteDb!.prepare('DELETE FROM authors WHERE id = ?').run(id);
    return (info.changes ?? 0) > 0;
  }

  // ---- POSTS ----
  public async listAllPosts(statusFilter?: string): Promise<BlogPost[]> {
    if (this.driver === 'postgresql' && this.pgPool) {
      const res = statusFilter
        ? await this.pgPool.query(
            `${this.postSelectSql} WHERE p.status = $1 ORDER BY p.updated_at DESC`,
            [statusFilter]
          )
        : await this.pgPool.query(`${this.postSelectSql} ORDER BY p.updated_at DESC`);
      return res.rows.map((r) => this.mapPostRow(r));
    }

    const rows = statusFilter
      ? this.sqliteDb!.prepare(
          `${this.postSelectSql} WHERE p.status = ? ORDER BY p.updated_at DESC`
        ).all(statusFilter)
      : this.sqliteDb!.prepare(`${this.postSelectSql} ORDER BY p.updated_at DESC`).all();
    return rows.map((r) => this.mapPostRow(r));
  }

  public async listPublishedPosts(opts?: {
    page?: number;
    pageSize?: number;
    categorySlug?: string;
    authorSlug?: string;
  }): Promise<{ posts: BlogPost[]; total: number }> {
    await this.ensureReady();
    const page = Math.max(1, opts?.page ?? 1);
    const pageSize = Math.max(1, Math.min(100, opts?.pageSize ?? 9));
    const offset = (page - 1) * pageSize;
    const nowIso = new Date().toISOString();

    if (this.driver === 'postgresql' && this.pgPool) {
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
      const countRes = await this.pgPool.query(
        `SELECT COUNT(*)::int AS cnt FROM posts p LEFT JOIN categories c ON p.category_id = c.id LEFT JOIN authors a ON p.author_id = a.id ${whereClause}`,
        params
      );
      const rowsRes = await this.pgPool.query(
        `${this.postSelectSql} ${whereClause} ORDER BY p.publish_date DESC, p.id DESC LIMIT $${idx++} OFFSET $${idx++}`,
        [...params, pageSize, offset]
      );
      return {
        posts: rowsRes.rows.map((r) => this.mapPostRow(r)),
        total: Number(countRes.rows[0]?.cnt ?? 0),
      };
    }

    const conditions = [`p.status = 'published'`, `p.publish_date <= ?`];
    const params: unknown[] = [nowIso];
    if (opts?.categorySlug) {
      conditions.push(`c.slug = ?`);
      params.push(opts.categorySlug);
    }
    if (opts?.authorSlug) {
      conditions.push(`a.slug = ?`);
      params.push(opts.authorSlug);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;
    const countRow = this.sqliteDb!.prepare(
      `SELECT COUNT(*) AS cnt FROM posts p LEFT JOIN categories c ON p.category_id = c.id LEFT JOIN authors a ON p.author_id = a.id ${whereClause}`
    ).get(...params);
    const rows = this.sqliteDb!.prepare(
      `${this.postSelectSql} ${whereClause} ORDER BY p.publish_date DESC, p.id DESC LIMIT ? OFFSET ?`
    ).all(...params, pageSize, offset);

    return {
      posts: rows.map((r) => this.mapPostRow(r)),
      total: Number(countRow?.cnt ?? 0),
    };
  }

  public async getPostById(id: number): Promise<BlogPost | null> {
    await this.ensureReady();
    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query(`${this.postSelectSql} WHERE p.id = $1 LIMIT 1`, [id]);
      return res.rows[0] ? this.mapPostRow(res.rows[0]) : null;
    }
    const row = this.sqliteDb!.prepare(`${this.postSelectSql} WHERE p.id = ? LIMIT 1`).get(id);
    return row ? this.mapPostRow(row) : null;
  }

  public async getPublishedPostBySlug(slug: string): Promise<BlogPost | null> {
    await this.ensureReady();
    const nowIso = new Date().toISOString();
    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query(
        `${this.postSelectSql} WHERE p.slug = $1 AND p.status = 'published' AND p.publish_date <= $2 LIMIT 1`,
        [slug, nowIso]
      );
      return res.rows[0] ? this.mapPostRow(res.rows[0]) : null;
    }
    const row = this.sqliteDb!.prepare(
      `${this.postSelectSql} WHERE p.slug = ? AND p.status = 'published' AND p.publish_date <= ? LIMIT 1`
    ).get(slug, nowIso);
    return row ? this.mapPostRow(row) : null;
  }

  public async createPost(input: PostInput): Promise<BlogPost> {
    const nowIso = new Date().toISOString();
    const pubIso = input.publish_date ? new Date(input.publish_date).toISOString() : nowIso;
    const tagsJson = JSON.stringify(input.tags ?? []);
    const readingTime = estimateReadingTime(input.content || '');

    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query(
        `INSERT INTO posts
          (title, slug, excerpt, content, cover_image, cover_alt, cover_caption, category_id, author_id, related_tool, tags, seo_title, seo_description, canonical_url, noindex, reading_time, status, publish_date, date_created, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12,$13,$14,$15,$16,$17,$18,$19,$20)
         RETURNING id`,
        [
          input.title.trim(),
          slugifyText(input.slug || input.title),
          input.excerpt.trim(),
          input.content,
          input.cover_image || '',
          (input.cover_alt || '').trim(),
          (input.cover_caption || '').trim(),
          input.category_id ?? null,
          input.author_id ?? null,
          (input.related_tool || '').trim(),
          tagsJson,
          (input.seo_title || '').trim(),
          (input.seo_description || '').trim(),
          (input.canonical_url || '').trim(),
          Boolean(input.noindex),
          readingTime,
          input.status,
          pubIso,
          nowIso,
          nowIso,
        ]
      );
      return (await this.getPostById(Number(res.rows[0].id)))!;
    }

    const info = this.sqliteDb!.prepare(
      `INSERT INTO posts
        (title, slug, excerpt, content, cover_image, cover_alt, cover_caption, category_id, author_id, related_tool, tags, seo_title, seo_description, canonical_url, noindex, reading_time, status, publish_date, date_created, updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    ).run(
      input.title.trim(),
      slugifyText(input.slug || input.title),
      input.excerpt.trim(),
      input.content,
      input.cover_image || '',
      (input.cover_alt || '').trim(),
      (input.cover_caption || '').trim(),
      input.category_id ?? null,
      input.author_id ?? null,
      (input.related_tool || '').trim(),
      tagsJson,
      (input.seo_title || '').trim(),
      (input.seo_description || '').trim(),
      (input.canonical_url || '').trim(),
      input.noindex ? 1 : 0,
      readingTime,
      input.status,
      pubIso,
      nowIso,
      nowIso
    );
    return (await this.getPostById(Number(info.lastInsertRowid)))!;
  }

  public async updatePost(id: number, input: Partial<PostInput>): Promise<BlogPost | null> {
    await this.ensureReady();
    const existing = await this.getPostById(id);
    if (!existing) return null;

    const nowIso = new Date().toISOString();
    const nextTitle = (input.title ?? existing.title).trim();
    const nextSlug = slugifyText(input.slug ?? existing.slug);
    const nextExcerpt = (input.excerpt ?? existing.excerpt).trim();
    const nextContent = input.content ?? existing.content;
    const nextCover =
      input.cover_image !== undefined ? input.cover_image || '' : existing.cover_image || '';
    const nextCoverAlt =
      input.cover_alt !== undefined ? input.cover_alt.trim() : existing.cover_alt || '';
    const nextCoverCaption =
      input.cover_caption !== undefined ? input.cover_caption.trim() : existing.cover_caption || '';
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
    const nextTags = JSON.stringify(input.tags ?? existing.tags ?? []);
    const nextSeoTitle = (input.seo_title ?? existing.seo_title ?? '').trim();
    const nextSeoDesc = (input.seo_description ?? existing.seo_description ?? '').trim();
    const nextCanonical = (input.canonical_url ?? existing.canonical_url ?? '').trim();
    const nextNoindex = input.noindex !== undefined ? Boolean(input.noindex) : Boolean(existing.noindex);
    const nextReadingTime = estimateReadingTime(nextContent);
    const nextStatus = input.status ?? existing.status;
    const nextPubDate = input.publish_date
      ? new Date(input.publish_date).toISOString()
      : existing.publish_date;

    if (this.driver === 'postgresql' && this.pgPool) {
      await this.pgPool.query(
        `UPDATE posts
         SET title=$1, slug=$2, excerpt=$3, content=$4, cover_image=$5, cover_alt=$6,
             cover_caption=$7, category_id=$8, author_id=$9, related_tool=$10, tags=$11::jsonb,
             seo_title=$12, seo_description=$13, canonical_url=$14, noindex=$15,
             reading_time=$16, status=$17, publish_date=$18, updated_at=$19
         WHERE id=$20`,
        [
          nextTitle,
          nextSlug,
          nextExcerpt,
          nextContent,
          nextCover,
          nextCoverAlt,
          nextCoverCaption,
          nextCatId,
          nextAuthId,
          nextRelatedTool,
          nextTags,
          nextSeoTitle,
          nextSeoDesc,
          nextCanonical,
          nextNoindex,
          nextReadingTime,
          nextStatus,
          nextPubDate,
          nowIso,
          id,
        ]
      );
      return this.getPostById(id);
    }

    this.sqliteDb!.prepare(
      `UPDATE posts
       SET title=?, slug=?, excerpt=?, content=?, cover_image=?, cover_alt=?,
           cover_caption=?, category_id=?, author_id=?, related_tool=?, tags=?,
           seo_title=?, seo_description=?, canonical_url=?, noindex=?,
           reading_time=?, status=?, publish_date=?, updated_at=?
       WHERE id=?`
    ).run(
      nextTitle,
      nextSlug,
      nextExcerpt,
      nextContent,
      nextCover,
      nextCoverAlt,
      nextCoverCaption,
      nextCatId,
      nextAuthId,
      nextRelatedTool,
      nextTags,
      nextSeoTitle,
      nextSeoDesc,
      nextCanonical,
      nextNoindex ? 1 : 0,
      nextReadingTime,
      nextStatus,
      nextPubDate,
      nowIso,
      id
    );
    return this.getPostById(id);
  }

  public async deletePost(id: number): Promise<boolean> {
    await this.ensureReady();
    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query('DELETE FROM posts WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    }
    const info = this.sqliteDb!.prepare('DELETE FROM posts WHERE id = ?').run(id);
    return (info.changes ?? 0) > 0;
  }

  // ---- CONTACT MESSAGES ----
  public async createContactMessage(input: {
    name: string;
    email: string;
    topic: string;
    message: string;
  }): Promise<ContactMessage> {
    await this.ensureReady();
    const createdAt = new Date().toISOString();
    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query(
        'INSERT INTO contact_messages (name, email, topic, message, created_at) VALUES ($1,$2,$3,$4,$5) RETURNING *',
        [input.name, input.email, input.topic, input.message, createdAt]
      );
      const r = res.rows[0];
      return {
        id: Number(r.id),
        name: String(r.name),
        email: String(r.email),
        topic: String(r.topic),
        message: String(r.message),
        created_at: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
      };
    }

    const info = this.sqliteDb!.prepare(
      'INSERT INTO contact_messages (name, email, topic, message, created_at) VALUES (?,?,?,?,?)'
    ).run(input.name, input.email, input.topic, input.message, createdAt);

    return {
      id: Number(info.lastInsertRowid),
      name: input.name,
      email: input.email,
      topic: input.topic,
      message: input.message,
      created_at: createdAt,
    };
  }

  public async listContactMessages(): Promise<ContactMessage[]> {
    await this.ensureReady();
    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query(
        'SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 100'
      );
      return res.rows.map((r) => ({
        id: Number(r.id),
        name: String(r.name),
        email: String(r.email),
        topic: String(r.topic),
        message: String(r.message),
        created_at: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
      }));
    }
    const rows = this.sqliteDb!.prepare(
      'SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 100'
    ).all();
    return rows.map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      email: String(r.email),
      topic: String(r.topic),
      message: String(r.message),
      created_at: String(r.created_at),
    }));
  }

  public async getStats(): Promise<DashboardStats> {
    await this.ensureReady();
    const [posts, categories, authors, users, messages] = await Promise.all([
      this.listAllPosts(),
      this.listCategories(),
      this.listAuthors(),
      this.listUsers(),
      this.listContactMessages(),
    ]);

    return {
      driver: this.driver,
      totalPosts: posts.length,
      publishedPosts: posts.filter((p) => p.status === 'published').length,
      draftPosts: posts.filter((p) => p.status === 'draft').length,
      reviewPosts: posts.filter((p) => p.status === 'review').length,
      scheduledPosts: posts.filter((p) => p.status === 'scheduled').length,
      archivedPosts: posts.filter((p) => p.status === 'archived').length,
      totalCategories: categories.length,
      totalAuthors: authors.length,
      totalUsers: users.length,
      totalContactMessages: messages.length,
    };
  }
}

const globalForCms = globalThis as unknown as { __toolsflashCmsDb?: CmsDatabase };
export const cmsDb = globalForCms.__toolsflashCmsDb ?? new CmsDatabase();
globalForCms.__toolsflashCmsDb = cmsDb;
