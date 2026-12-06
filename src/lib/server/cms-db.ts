import fs from 'node:fs';
import path from 'node:path';
import { Pool } from 'pg';
import type { BlogAuthor, BlogCategory, BlogPost } from '@/lib/directus';
import { estimateReadingTime } from '@/lib/directus';
import { hashPassword, type UserRole } from './auth';
import { INITIAL_AUTHORS, INITIAL_CATEGORIES, INITIAL_POSTS } from './seed-data';

export interface CmsUser {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  created_at: string;
}

export interface CmsUserWithPassword extends CmsUser {
  password_hash: string;
}

export interface PostInput {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image?: string | null;
  category_id?: number | null;
  author_id?: number | null;
  tags?: string[];
  seo_title?: string;
  seo_description?: string;
  status: 'draft' | 'scheduled' | 'published';
  publish_date: string;
}

export interface DashboardStats {
  driver: 'postgresql' | 'sqlite';
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  scheduledPosts: number;
  totalCategories: number;
  totalAuthors: number;
  totalUsers: number;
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
    const pgUrl =
      process.env.DATABASE_URL ||
      (typeof import.meta !== 'undefined' && import.meta.env?.DATABASE_URL) ||
      '';

    if (pgUrl && typeof pgUrl === 'string' && pgUrl.trim().length > 0) {
      this.driver = 'postgresql';
      this.pgPool = new Pool({
        connectionString: pgUrl.trim(),
        max: 10,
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
        category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        author_id INTEGER REFERENCES authors(id) ON DELETE SET NULL,
        tags JSONB NOT NULL DEFAULT '[]'::jsonb,
        seo_title TEXT DEFAULT '',
        seo_description TEXT DEFAULT '',
        status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published')),
        publish_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_posts_status_pub ON posts (status, publish_date DESC);
      CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts (slug);
    `);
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
        category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        author_id INTEGER REFERENCES authors(id) ON DELETE SET NULL,
        tags TEXT NOT NULL DEFAULT '[]',
        seo_title TEXT DEFAULT '',
        seo_description TEXT DEFAULT '',
        status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published')),
        publish_date TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_posts_status_pub ON posts (status, publish_date DESC);
      CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts (slug);
    `);
  }

  private async seedIfEmpty(): Promise<void> {
    const users = await this.listUsers();
    if (users.length === 0) {
      const adminEmail = process.env.ADMIN_EMAIL || 'admin@toolsflash.org';
      const adminPass = process.env.ADMIN_PASSWORD || 'ToolsFlash2026!';
      await this.createUser({
        email: adminEmail,
        name: 'ToolsFlash Admin',
        password: adminPass,
        role: 'admin',
      });
      await this.createUser({
        email: 'editor@toolsflash.org',
        name: 'Blog Editor',
        password: process.env.EDITOR_PASSWORD || 'Editor2026!',
        role: 'editor',
      });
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
    const authorIds: number[] = [];
    if (authors.length === 0) {
      for (const a of INITIAL_AUTHORS) {
        const created = await this.createAuthor(a);
        authorIds.push(Number(created.id));
      }
    } else {
      for (const a of authors) authorIds.push(Number(a.id));
    }

    const existingPosts = await this.listAllPosts();
    if (existingPosts.length === 0) {
      for (const p of INITIAL_POSTS) {
        await this.createPost({
          title: p.title,
          slug: p.slug,
          excerpt: p.excerpt,
          content: p.content,
          cover_image: p.cover_image || '',
          category_id: catSlugToId.get(p.categorySlug) ?? null,
          author_id: authorIds[0] ?? null,
          tags: p.tags,
          seo_title: p.seo_title,
          seo_description: p.seo_description,
          status: 'published',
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

    const author: BlogAuthor | null = row.author_id
      ? {
          id: Number(row.author_id),
          name: String(row.author_name || ''),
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

    return {
      id: Number(row.id),
      title: String(row.title || ''),
      slug: String(row.slug || ''),
      excerpt: String(row.excerpt || ''),
      content,
      cover_image: cover || null,
      cover_image_url: cover || undefined,
      category,
      author,
      tags,
      seo_title: String(row.seo_title || ''),
      seo_description: String(row.seo_description || ''),
      status: (row.status as BlogPost['status']) || 'draft',
      publish_date: pubDate,
      updated_at: updDate,
      reading_time_minutes: estimateReadingTime(content),
    };
  }

  private readonly postSelectSql = `
    SELECT
      p.*,
      c.name AS category_name,
      c.slug AS category_slug,
      c.description AS category_description,
      a.name AS author_name,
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
          created_at: String(row.created_at),
        }
      : null;
  }

  public async listUsers(): Promise<CmsUser[]> {
    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query(
        'SELECT id, email, name, role, created_at FROM users ORDER BY id ASC'
      );
      return res.rows.map((r) => ({
        id: Number(r.id),
        email: String(r.email),
        name: String(r.name),
        role: r.role as UserRole,
        created_at: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
      }));
    }

    const rows = this.sqliteDb!.prepare(
      'SELECT id, email, name, role, created_at FROM users ORDER BY id ASC'
    ).all();
    return rows.map((r) => ({
      id: Number(r.id),
      email: String(r.email),
      name: String(r.name),
      role: r.role as UserRole,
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
        'INSERT INTO users (email, name, password_hash, role, created_at) VALUES ($1, $2, $3, $4, $5) RETURNING id, email, name, role, created_at',
        [email, name, passwordHash, input.role, createdAt]
      );
      const r = res.rows[0];
      return {
        id: Number(r.id),
        email: String(r.email),
        name: String(r.name),
        role: r.role as UserRole,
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
    const slug = input.slug.trim().toLowerCase();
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
      return res.rows.map((r) => ({
        id: Number(r.id),
        name: String(r.name),
        bio: String(r.bio || ''),
        avatar: String(r.avatar || ''),
      }));
    }
    const rows = this.sqliteDb!.prepare('SELECT * FROM authors ORDER BY name ASC').all();
    return rows.map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      bio: String(r.bio || ''),
      avatar: String(r.avatar || ''),
    }));
  }

  public async createAuthor(input: {
    name: string;
    bio?: string;
    avatar?: string;
  }): Promise<BlogAuthor> {
    const name = input.name.trim();
    const bio = (input.bio || '').trim();
    const avatar = (input.avatar || '').trim();

    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query(
        'INSERT INTO authors (name, bio, avatar) VALUES ($1, $2, $3) RETURNING *',
        [name, bio, avatar]
      );
      const r = res.rows[0];
      return {
        id: Number(r.id),
        name: String(r.name),
        bio: String(r.bio || ''),
        avatar: String(r.avatar || ''),
      };
    }

    const info = this.sqliteDb!.prepare(
      'INSERT INTO authors (name, bio, avatar) VALUES (?, ?, ?)'
    ).run(name, bio, avatar);
    return { id: Number(info.lastInsertRowid), name, bio, avatar };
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
  }): Promise<{ posts: BlogPost[]; total: number }> {
    await this.ensureReady();
    const page = Math.max(1, opts?.page ?? 1);
    const pageSize = Math.max(1, Math.min(50, opts?.pageSize ?? 9));
    const offset = (page - 1) * pageSize;
    const nowIso = new Date().toISOString();

    if (this.driver === 'postgresql' && this.pgPool) {
      if (opts?.categorySlug) {
        const countRes = await this.pgPool.query(
          `SELECT COUNT(*)::int AS cnt FROM posts p JOIN categories c ON p.category_id = c.id WHERE p.status = 'published' AND p.publish_date <= $1 AND c.slug = $2`,
          [nowIso, opts.categorySlug]
        );
        const rowsRes = await this.pgPool.query(
          `${this.postSelectSql} WHERE p.status = 'published' AND p.publish_date <= $1 AND c.slug = $2 ORDER BY p.publish_date DESC LIMIT $3 OFFSET $4`,
          [nowIso, opts.categorySlug, pageSize, offset]
        );
        return {
          posts: rowsRes.rows.map((r) => this.mapPostRow(r)),
          total: Number(countRes.rows[0]?.cnt ?? 0),
        };
      }
      const countRes = await this.pgPool.query(
        `SELECT COUNT(*)::int AS cnt FROM posts WHERE status = 'published' AND publish_date <= $1`,
        [nowIso]
      );
      const rowsRes = await this.pgPool.query(
        `${this.postSelectSql} WHERE p.status = 'published' AND p.publish_date <= $1 ORDER BY p.publish_date DESC LIMIT $2 OFFSET $3`,
        [nowIso, pageSize, offset]
      );
      return {
        posts: rowsRes.rows.map((r) => this.mapPostRow(r)),
        total: Number(countRes.rows[0]?.cnt ?? 0),
      };
    }

    if (opts?.categorySlug) {
      const countRow = this.sqliteDb!.prepare(
        `SELECT COUNT(*) AS cnt FROM posts p JOIN categories c ON p.category_id = c.id WHERE p.status = 'published' AND p.publish_date <= ? AND c.slug = ?`
      ).get(nowIso, opts.categorySlug);
      const rows = this.sqliteDb!.prepare(
        `${this.postSelectSql} WHERE p.status = 'published' AND p.publish_date <= ? AND c.slug = ? ORDER BY p.publish_date DESC LIMIT ? OFFSET ?`
      ).all(nowIso, opts.categorySlug, pageSize, offset);
      return {
        posts: rows.map((r) => this.mapPostRow(r)),
        total: Number(countRow?.cnt ?? 0),
      };
    }

    const countRow = this.sqliteDb!.prepare(
      `SELECT COUNT(*) AS cnt FROM posts WHERE status = 'published' AND publish_date <= ?`
    ).get(nowIso);
    const rows = this.sqliteDb!.prepare(
      `${this.postSelectSql} WHERE p.status = 'published' AND p.publish_date <= ? ORDER BY p.publish_date DESC LIMIT ? OFFSET ?`
    ).all(nowIso, pageSize, offset);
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

    if (this.driver === 'postgresql' && this.pgPool) {
      const res = await this.pgPool.query(
        `INSERT INTO posts
          (title, slug, excerpt, content, cover_image, category_id, author_id, tags, seo_title, seo_description, status, publish_date, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11,$12,$13)
         RETURNING id`,
        [
          input.title.trim(),
          input.slug.trim().toLowerCase(),
          input.excerpt.trim(),
          input.content,
          input.cover_image || '',
          input.category_id ?? null,
          input.author_id ?? null,
          tagsJson,
          (input.seo_title || '').trim(),
          (input.seo_description || '').trim(),
          input.status,
          pubIso,
          nowIso,
        ]
      );
      return (await this.getPostById(Number(res.rows[0].id)))!;
    }

    const info = this.sqliteDb!.prepare(
      `INSERT INTO posts
        (title, slug, excerpt, content, cover_image, category_id, author_id, tags, seo_title, seo_description, status, publish_date, updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`
    ).run(
      input.title.trim(),
      input.slug.trim().toLowerCase(),
      input.excerpt.trim(),
      input.content,
      input.cover_image || '',
      input.category_id ?? null,
      input.author_id ?? null,
      tagsJson,
      (input.seo_title || '').trim(),
      (input.seo_description || '').trim(),
      input.status,
      pubIso,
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
    const nextSlug = (input.slug ?? existing.slug).trim().toLowerCase();
    const nextExcerpt = (input.excerpt ?? existing.excerpt).trim();
    const nextContent = input.content ?? existing.content;
    const nextCover =
      input.cover_image !== undefined ? input.cover_image || '' : existing.cover_image || '';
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
    const nextTags = JSON.stringify(input.tags ?? existing.tags ?? []);
    const nextSeoTitle = (input.seo_title ?? existing.seo_title ?? '').trim();
    const nextSeoDesc = (input.seo_description ?? existing.seo_description ?? '').trim();
    const nextStatus = input.status ?? existing.status;
    const nextPubDate = input.publish_date
      ? new Date(input.publish_date).toISOString()
      : existing.publish_date;

    if (this.driver === 'postgresql' && this.pgPool) {
      await this.pgPool.query(
        `UPDATE posts
         SET title=$1, slug=$2, excerpt=$3, content=$4, cover_image=$5,
             category_id=$6, author_id=$7, tags=$8::jsonb, seo_title=$9,
             seo_description=$10, status=$11, publish_date=$12, updated_at=$13
         WHERE id=$14`,
        [
          nextTitle,
          nextSlug,
          nextExcerpt,
          nextContent,
          nextCover,
          nextCatId,
          nextAuthId,
          nextTags,
          nextSeoTitle,
          nextSeoDesc,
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
       SET title=?, slug=?, excerpt=?, content=?, cover_image=?,
           category_id=?, author_id=?, tags=?, seo_title=?,
           seo_description=?, status=?, publish_date=?, updated_at=?
       WHERE id=?`
    ).run(
      nextTitle,
      nextSlug,
      nextExcerpt,
      nextContent,
      nextCover,
      nextCatId,
      nextAuthId,
      nextTags,
      nextSeoTitle,
      nextSeoDesc,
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

  public async getStats(): Promise<DashboardStats> {
    await this.ensureReady();
    const [posts, categories, authors, users] = await Promise.all([
      this.listAllPosts(),
      this.listCategories(),
      this.listAuthors(),
      this.listUsers(),
    ]);

    return {
      driver: this.driver,
      totalPosts: posts.length,
      publishedPosts: posts.filter((p) => p.status === 'published').length,
      draftPosts: posts.filter((p) => p.status === 'draft').length,
      scheduledPosts: posts.filter((p) => p.status === 'scheduled').length,
      totalCategories: categories.length,
      totalAuthors: authors.length,
      totalUsers: users.length,
    };
  }
}

const globalForCms = globalThis as unknown as { __toolsflashCmsDb?: CmsDatabase };
export const cmsDb = globalForCms.__toolsflashCmsDb ?? new CmsDatabase();
globalForCms.__toolsflashCmsDb = cmsDb;
