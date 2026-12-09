#!/usr/bin/env node
/**
 * Initializes the PostgreSQL database, creates all ToolsFlash Blog & RBAC CMS tables,
 * seeds default SEO categories & authors, and creates/syncs the Admin and Publisher accounts
 * defined in `.env`.
 *
 * Usage:
 *   npm run db:init
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Pool } from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function fail(message) {
  console.error(`\n[db:init] ERROR: ${message}\n`);
  process.exit(1);
}

function normalizePostgresUrl(raw) {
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

async function ensureDatabaseExists(rawConnectionString) {
  const connectionString = normalizePostgresUrl(rawConnectionString);
  let parsed;
  try {
    parsed = new URL(connectionString);
  } catch {
    fail('DATABASE_URL is not a valid PostgreSQL connection URL.');
  }

  const dbName = parsed.pathname.replace(/^\//, '').trim();
  if (!dbName || !/^[a-zA-Z0-9_]+$/.test(dbName)) {
    fail(`Invalid database name in DATABASE_URL: "${dbName}". Use letters, numbers, and underscores only.`);
  }

  // Try connecting directly to the target database first
  const directPool = new Pool({ connectionString, connectionTimeoutMillis: 6000 });
  try {
    await directPool.query('SELECT 1');
    await directPool.end();
    console.log(`[db:init] Connected to PostgreSQL database "${dbName}".`);
    return;
  } catch (err) {
    await directPool.end().catch(() => {});
    const code = err && typeof err === 'object' ? err.code : undefined;
    if (code !== '3D000') {
      const msg = err instanceof Error ? err.message : String(err);
      if (/password authentication failed|SASL/i.test(msg)) {
        fail(
          `PostgreSQL rejected the credentials in DATABASE_URL.\n` +
            `Open c:\\toolsflash\\.env and set your real local PostgreSQL "postgres" password in DATABASE_URL, then re-run: npm run db:init`
        );
      }
      fail(`Could not connect to PostgreSQL: ${msg}`);
    }
  }

  // Database does not exist yet (code 3D000) -> connect to default `postgres` DB and create it
  console.log(`[db:init] Database "${dbName}" does not exist yet — creating it automatically...`);
  const adminUrl = new URL(connectionString);
  adminUrl.pathname = '/postgres';
  const adminPool = new Pool({ connectionString: adminUrl.toString(), connectionTimeoutMillis: 6000 });
  try {
    await adminPool.query(`CREATE DATABASE "${dbName}"`);
    console.log(`[db:init] Created PostgreSQL database "${dbName}".`);
  } finally {
    await adminPool.end();
  }
}

async function main() {
  const databaseUrl = normalizePostgresUrl((process.env.DATABASE_URL || '').trim());
  if (!databaseUrl) {
    fail('DATABASE_URL is missing. Copy .env.example to .env and configure DATABASE_URL.');
  }
  if (databaseUrl.includes('YOUR_POSTGRES_PASSWORD')) {
    fail(
      'Replace YOUR_POSTGRES_PASSWORD in c:\\toolsflash\\.env with your real PostgreSQL password, then re-run: npm run db:init'
    );
  }

  await ensureDatabaseExists(databaseUrl);

  const pool = new Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 8000 });
  try {
    // 1. Apply schema SQL
    const schemaPath = path.join(ROOT, 'database', 'blog-schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await pool.query(schemaSql);

    // Safe forward migrations for existing databases
    const migrations = [
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE`,
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ`,
      `UPDATE users SET role = 'publisher' WHERE role = 'editor'`,
      `ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check`,
      `ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('admin', 'publisher'))`,
      `ALTER TABLE authors ADD COLUMN IF NOT EXISTS slug TEXT`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS primary_keyword TEXT NOT NULL DEFAULT ''`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS secondary_keywords JSONB NOT NULL DEFAULT '[]'::jsonb`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS search_intent TEXT NOT NULL DEFAULT 'informational'`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS faqs JSONB NOT NULL DEFAULT '[]'::jsonb`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS og_image TEXT NOT NULL DEFAULT ''`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS created_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS word_count INTEGER NOT NULL DEFAULT 0`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS reading_time INTEGER NOT NULL DEFAULT 1`,
      `ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS phone TEXT NOT NULL DEFAULT ''`,
    ];
    for (const sql of migrations) {
      await pool.query(sql).catch(() => {});
    }
    console.log('[db:init] Schema & indexes verified (users, categories, authors, posts, contact_messages, redirects).');

    // 2. Upsert Admin & Publisher accounts from .env
    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || '';
    const adminName = (process.env.ADMIN_NAME || 'ToolsFlash Admin').trim();

    if (adminEmail && adminPassword) {
      await pool.query(
        `INSERT INTO users (email, name, password_hash, role, is_active)
         VALUES ($1, $2, $3, 'admin', TRUE)
         ON CONFLICT (email) DO UPDATE
           SET name = EXCLUDED.name,
               password_hash = EXCLUDED.password_hash,
               role = 'admin',
               is_active = TRUE`,
        [adminEmail, adminName, hashPassword(adminPassword)]
      );
      console.log(`[db:init] Admin account ready:     ${adminEmail} (role: admin)`);
    } else {
      console.warn('[db:init] Warning: ADMIN_EMAIL or ADMIN_PASSWORD missing in .env — skipped admin seed.');
    }

    const pubEmail = (process.env.PUBLISHER_EMAIL || '').trim().toLowerCase();
    const pubPassword = process.env.PUBLISHER_PASSWORD || '';
    const pubName = (process.env.PUBLISHER_NAME || 'ToolsFlash Publisher').trim();

    if (pubEmail && pubPassword && pubEmail !== adminEmail) {
      await pool.query(
        `INSERT INTO users (email, name, password_hash, role, is_active)
         VALUES ($1, $2, $3, 'publisher', TRUE)
         ON CONFLICT (email) DO UPDATE
           SET name = EXCLUDED.name,
               password_hash = EXCLUDED.password_hash,
               role = 'publisher',
               is_active = TRUE`,
        [pubEmail, pubName, hashPassword(pubPassword)]
      );
      console.log(`[db:init] Publisher account ready: ${pubEmail} (role: publisher)`);
    }

    // 3. Seed SEO Blog Categories
    const categories = [
      ['PDF Workflows', 'pdf-workflows', 'Practical tutorials for merging, splitting, compressing, and converting PDF files privately.'],
      ['Image Optimization', 'image-optimization', 'Tips for compressing photos, choosing WebP vs. JPEG vs. PNG, and improving Core Web Vitals.'],
      ['Everyday Productivity', 'productivity', 'Clean browser workflows for permanent QR codes, documents, calculators, and online privacy.'],
      ['Video & Audio Guides', 'video-tools', 'Browser-based video conversion, compression, GIF creation, and audio extraction walkthroughs.'],
      ['File & Spreadsheet Guides', 'file-tools', 'Practical tutorials for converting CSV and Excel workbooks and splitting large datasets safely.'],
      ['Developer & SEO Guides', 'developer-tools', 'JSON, regex, Base64, hashing, QR codes, and privacy-first developer utility guides.'],
    ];
    for (const [name, slug, description] of categories) {
      await pool.query(
        `INSERT INTO categories (name, slug, description)
         VALUES ($1, $2, $3)
         ON CONFLICT (slug) DO NOTHING`,
        [name, slug, description]
      );
    }

    // 4. Seed Default Authors (clean name-only editorial bylines)
    const authors = [
      ['Khizar', 'khizar', ''],
      ['ToolsFlash Editorial', 'toolsflash-editorial', ''],
    ];
    for (const [name, slug, bio] of authors) {
      await pool.query(
        `INSERT INTO authors (name, slug, bio, avatar)
         VALUES ($1, $2, $3, '')
         ON CONFLICT (slug) DO NOTHING`,
        [name, slug, bio]
      );
    }
    // Clear legacy seeded "Founder of ToolsFlash..." bios cleanly
    await pool.query(
      `UPDATE authors SET bio = '' WHERE slug IN ('khizar', 'toolsflash-editorial') AND bio LIKE 'Founder of ToolsFlash%'`
    );

    // 5. Summary counts
    const counts = await pool.query(`
      SELECT
        (SELECT COUNT(*)::int FROM users) AS users,
        (SELECT COUNT(*)::int FROM categories) AS categories,
        (SELECT COUNT(*)::int FROM authors) AS authors,
        (SELECT COUNT(*)::int FROM posts) AS posts,
        (SELECT COUNT(*)::int FROM contact_messages) AS messages,
        (SELECT COUNT(*)::int FROM redirects) AS redirects
    `);
    const row = counts.rows[0];
    console.log('\n[db:init] PostgreSQL CMS ready:');
    console.log(`  users=${row.users} | categories=${row.categories} | authors=${row.authors} | posts=${row.posts} | messages=${row.messages} | redirects=${row.redirects}`);
    console.log('\nNext steps:');
    console.log('  1. Start dev server: npm run dev');
    console.log('  2. Open CMS login:   http://localhost:4321/admin (or /login)\n');
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  fail(err instanceof Error ? err.message : String(err));
});
