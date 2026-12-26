#!/usr/bin/env node
/**
 * ToolsFlash Directus 11 Schema, Roles, Permissions & Flows Setup Script (Idempotent)
 *
 * Implements Part 12 of TOOLSFLASH_COMPLETE_MASTER_PROMPT.md:
 * - Collections: categories, authors, posts (full SEO + FAQ + keyword planning fields),
 *   redirects (301 slug redirects), contact_messages
 * - Roles: Public (published posts only + redirects + create contact_messages),
 *   Editor (write/publish posts + media, NO system settings), Administrator
 * - NO two-factor authentication enforced (explicit user decision: strong 20+ char password + rate limiting)
 * - Directus Flows: auto word_count/reading_time/SEO defaults, Cloudflare cache purge webhook
 * - PostgreSQL indexes on posts(slug), posts(status, publish_date), posts(category), redirects(source_path)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const directusDir = path.resolve(__dirname, '..');

function loadEnv(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const out = {};
  for (const raw of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const k = line.slice(0, eq).trim();
    let v = line.slice(eq + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    out[k] = v;
  }
  return out;
}

const env = { ...loadEnv(path.join(directusDir, '.env')), ...process.env };
const DIRECTUS_URL = (env.DIRECTUS_URL || `http://${env.HOST || '127.0.0.1'}:${env.PORT || '8055'}`).replace(/\/+$/, '');
const ADMIN_EMAIL = (env.ADMIN_EMAIL || '').trim();
const ADMIN_PASSWORD = (env.ADMIN_PASSWORD || '').trim();
const SITE_WEBHOOK_URL = (env.SITE_WEBHOOK_URL || 'http://127.0.0.1:4321/api/webhooks/directus-purge').trim();
const DIRECTUS_WEBHOOK_SECRET = (env.DIRECTUS_WEBHOOK_SECRET || 'local-dev-webhook-secret').trim();

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('Error: ADMIN_EMAIL and ADMIN_PASSWORD are required in directus/.env or environment.');
  process.exit(1);
}

let token = '';

async function api(method, endpoint, body, allowFail = false) {
  const res = await fetch(`${DIRECTUS_URL}${endpoint}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    if (allowFail) return { ok: false, status: res.status, data };
    throw new Error(`${method} ${endpoint} failed (${res.status}): ${JSON.stringify(data)}`);
  }
  return { ok: true, status: res.status, data };
}

async function login() {
  const res = await api('POST', '/auth/login', { email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
  token = res.data.data.access_token;
  console.log('Authenticated with Directus Admin API.');
}

async function ensureCollection(collection, meta, fields = []) {
  const check = await api('GET', `/collections/${collection}`, undefined, true);
  if (!check.ok) {
    await api('POST', '/collections', {
      collection,
      meta,
      schema: {},
      fields: [
        {
          field: 'id',
          type: 'integer',
          schema: { is_primary_key: true, has_auto_increment: true },
          meta: { hidden: true, interface: 'input', readonly: true },
        },
        ...fields,
      ],
    });
    console.log(`Created collection: ${collection}`);
    return;
  }
  for (const fieldDef of fields) {
    const fCheck = await api('GET', `/fields/${collection}/${fieldDef.field}`, undefined, true);
    if (!fCheck.ok) {
      await api('POST', `/fields/${collection}`, fieldDef);
      console.log(`Added field: ${collection}.${fieldDef.field}`);
    }
  }
}

async function ensureRelation(collection, field, relatedCollection) {
  const check = await api('GET', `/relations/${collection}/${field}`, undefined, true);
  if (!check.ok) {
    await api('POST', '/relations', {
      collection,
      field,
      related_collection: relatedCollection,
      schema: { on_delete: 'SET NULL' },
    });
    console.log(`Created relation: ${collection}.${field} -> ${relatedCollection}`);
  }
}

async function setupCollections() {
  await ensureCollection(
    'categories',
    {
      icon: 'folder',
      note: 'Blog categories for organizing ToolsFlash guides',
      display_template: '{{name}}',
    },
    [
      { field: 'name', type: 'string', schema: { is_nullable: false }, meta: { interface: 'input', required: true, width: 'half' } },
      {
        field: 'slug',
        type: 'string',
        schema: { is_nullable: false, is_unique: true },
        meta: {
          interface: 'input',
          required: true,
          width: 'half',
          note: 'Lowercase hyphenated URL slug (e.g. pdf-workflows)',
        },
      },
      { field: 'description', type: 'text', schema: { is_nullable: true }, meta: { interface: 'input-multiline' } },
    ]
  );

  await ensureCollection(
    'authors',
    {
      icon: 'person',
      note: 'Named blog authors for E-E-A-T attribution',
      display_template: '{{name}}',
    },
    [
      { field: 'name', type: 'string', schema: { is_nullable: false }, meta: { interface: 'input', required: true, width: 'half' } },
      {
        field: 'slug',
        type: 'string',
        schema: { is_nullable: false, is_unique: true },
        meta: { interface: 'input', required: true, width: 'half', note: 'URL-safe slug for /blog/author/<slug>' },
      },
      { field: 'bio', type: 'text', schema: { is_nullable: true }, meta: { interface: 'input-multiline' } },
      { field: 'avatar', type: 'uuid', schema: { is_nullable: true }, meta: { interface: 'file-image' } },
    ]
  );

  await ensureCollection(
    'posts',
    {
      icon: 'article',
      note: 'WordPress-like SEO blog posts with keyword planning, FAQ block, and scheduling',
      display_template: '{{title}}',
      archive_field: 'status',
      archive_value: 'archived',
      unarchive_value: 'draft',
    },
    [
      {
        field: 'status',
        type: 'string',
        schema: { default_value: 'draft', is_nullable: false },
        meta: {
          interface: 'select-dropdown',
          required: true,
          width: 'half',
          options: {
            choices: [
              { text: 'Draft', value: 'draft' },
              { text: 'In Review', value: 'in_review' },
              { text: 'Scheduled', value: 'scheduled' },
              { text: 'Published', value: 'published' },
              { text: 'Archived', value: 'archived' },
            ],
          },
        },
      },
      {
        field: 'publish_date',
        type: 'timestamp',
        schema: { is_nullable: true },
        meta: {
          interface: 'datetime',
          width: 'half',
          note: 'Post appears publicly only when status = published AND publish_date <= now',
        },
      },
      { field: 'title', type: 'string', schema: { is_nullable: false }, meta: { interface: 'input', required: true } },
      {
        field: 'slug',
        type: 'string',
        schema: { is_nullable: false, is_unique: true },
        meta: {
          interface: 'input',
          required: true,
          note: 'Unique URL-safe lowercase hyphenated slug',
        },
      },
      {
        field: 'excerpt',
        type: 'text',
        schema: { is_nullable: true },
        meta: { interface: 'input-multiline', note: 'Short summary for cards & RSS (<= 160 chars)' },
      },
      {
        field: 'content',
        type: 'text',
        schema: { is_nullable: true },
        meta: {
          interface: 'input-rich-text-html',
          note: 'Full 800+ word guide with H2/H3 headings, numbered steps, tips, and >= 2 internal links (including a tool link).',
        },
      },
      { field: 'cover_image', type: 'uuid', schema: { is_nullable: true }, meta: { interface: 'file-image', width: 'half' } },
      {
        field: 'cover_alt',
        type: 'string',
        schema: { is_nullable: true },
        meta: {
          interface: 'input',
          width: 'half',
          note: 'REQUIRED when cover_image is set — specific alt text for Google Images & accessibility',
        },
      },
      { field: 'cover_caption', type: 'string', schema: { is_nullable: true }, meta: { interface: 'input' } },
      { field: 'category', type: 'integer', schema: { is_nullable: true }, meta: { interface: 'select-dropdown-m2o', width: 'half' } },
      { field: 'author', type: 'integer', schema: { is_nullable: true }, meta: { interface: 'select-dropdown-m2o', width: 'half' } },
      { field: 'tags', type: 'json', schema: { is_nullable: true }, meta: { interface: 'tags', note: 'Topic tags (shown on /blog/tag/<slug>)' } },
      // Keyword & SEO planning
      { field: 'primary_keyword', type: 'string', schema: { is_nullable: true }, meta: { interface: 'input', width: 'half', note: 'Include in title, slug, and first 100 words' } },
      { field: 'secondary_keywords', type: 'json', schema: { is_nullable: true }, meta: { interface: 'tags', width: 'half', note: 'Supporting phrases & synonyms' } },
      {
        field: 'search_intent',
        type: 'string',
        schema: { is_nullable: true },
        meta: {
          interface: 'select-dropdown',
          width: 'half',
          options: {
            choices: [
              { text: 'Informational', value: 'informational' },
              { text: 'How-To', value: 'how-to' },
              { text: 'Comparison', value: 'comparison' },
            ],
          },
        },
      },
      {
        field: 'related_tool',
        type: 'string',
        schema: { is_nullable: true },
        meta: { interface: 'input', width: 'half', note: 'Target ToolsFlash tool slug (e.g. merge-pdf, heic-to-jpg) for "Try the tool" CTA' },
      },
      { field: 'seo_title', type: 'string', schema: { is_nullable: true }, meta: { interface: 'input', width: 'half', note: 'Target <= 60 characters' } },
      { field: 'seo_description', type: 'text', schema: { is_nullable: true }, meta: { interface: 'input-multiline', width: 'half', note: 'Target <= 155 characters' } },
      { field: 'canonical_url', type: 'string', schema: { is_nullable: true }, meta: { interface: 'input', width: 'half', note: 'Optional canonical URL override' } },
      { field: 'noindex', type: 'boolean', schema: { default_value: false, is_nullable: false }, meta: { interface: 'boolean', width: 'half' } },
      { field: 'og_image', type: 'uuid', schema: { is_nullable: true }, meta: { interface: 'file-image', note: 'Optional Open Graph image override' } },
      // FAQ repeater (rendered visibly AND as FAQPage JSON-LD)
      {
        field: 'faqs',
        type: 'json',
        schema: { is_nullable: true },
        meta: {
          interface: 'list',
          note: 'FAQ items rendered visibly on the article AND emitted as matching FAQPage JSON-LD',
          options: {
            template: '{{question}}',
            fields: [
              { field: 'question', name: 'Question', type: 'string', meta: { interface: 'input', required: true } },
              { field: 'answer', name: 'Answer', type: 'text', meta: { interface: 'input-multiline', required: true } },
            ],
          },
        },
      },
      // Auto-computed metrics
      { field: 'word_count', type: 'integer', schema: { default_value: 0, is_nullable: false }, meta: { interface: 'input', width: 'half', readonly: true } },
      { field: 'reading_time', type: 'integer', schema: { default_value: 1, is_nullable: false }, meta: { interface: 'input', width: 'half', readonly: true } },
      { field: 'user_created', type: 'uuid', schema: { is_nullable: true }, meta: { special: ['user-created'], interface: 'select-dropdown-m2o', readonly: true, hidden: true } },
      { field: 'date_created', type: 'timestamp', schema: { is_nullable: true }, meta: { special: ['date-created'], interface: 'datetime', readonly: true, width: 'half' } },
      { field: 'date_updated', type: 'timestamp', schema: { is_nullable: true }, meta: { special: ['date-updated'], interface: 'datetime', readonly: true, width: 'half' } },
    ]
  );

  await ensureCollection(
    'redirects',
    {
      icon: 'alt_route',
      note: '301/302 URL redirects for renamed slugs (auto-honored by Astro middleware)',
      display_template: '{{source_path}} -> {{target_path}} ({{status_code}})',
    },
    [
      { field: 'source_path', type: 'string', schema: { is_nullable: false, is_unique: true }, meta: { interface: 'input', required: true, note: 'Old path starting with / (e.g. /blog/old-slug)' } },
      { field: 'target_path', type: 'string', schema: { is_nullable: false }, meta: { interface: 'input', required: true, note: 'New path starting with / (e.g. /blog/new-slug)' } },
      { field: 'status_code', type: 'integer', schema: { default_value: 301, is_nullable: false }, meta: { interface: 'input', note: 'HTTP status code (301 permanent or 302 temporary)' } },
      { field: 'date_created', type: 'timestamp', schema: { is_nullable: true }, meta: { special: ['date-created'], interface: 'datetime', readonly: true } },
    ]
  );

  await ensureCollection(
    'contact_messages',
    {
      icon: 'mail',
      note: 'Contact form submissions from toolsflash.org/contact',
      display_template: '{{topic}} — {{email}}',
    },
    [
      { field: 'name', type: 'string', schema: { is_nullable: false }, meta: { interface: 'input', required: true } },
      { field: 'email', type: 'string', schema: { is_nullable: false }, meta: { interface: 'input', required: true } },
      { field: 'topic', type: 'string', schema: { default_value: 'General Support', is_nullable: false }, meta: { interface: 'input' } },
      { field: 'message', type: 'text', schema: { is_nullable: false }, meta: { interface: 'input-multiline', required: true } },
      { field: 'status', type: 'string', schema: { default_value: 'new', is_nullable: false }, meta: { interface: 'select-dropdown', options: { choices: [{ text: 'New', value: 'new' }, { text: 'Replied', value: 'replied' }, { text: 'Archived', value: 'archived' }] } } },
      { field: 'date_created', type: 'timestamp', schema: { is_nullable: true }, meta: { special: ['date-created'], interface: 'datetime', readonly: true } },
    ]
  );

  await ensureRelation('posts', 'category', 'categories');
  await ensureRelation('posts', 'author', 'authors');
  await ensureRelation('posts', 'cover_image', 'directus_files');
  await ensureRelation('posts', 'og_image', 'directus_files');
  await ensureRelation('posts', 'user_created', 'directus_users');
  await ensureRelation('authors', 'avatar', 'directus_files');
}

async function ensurePermission(policyId, permission) {
  const existing = await api(
    'GET',
    `/permissions?filter[policy][_eq]=${policyId}&filter[collection][_eq]=${permission.collection}&filter[action][_eq]=${permission.action}`
  );
  if (existing.data?.data?.length > 0) {
    await api('PATCH', `/permissions/${existing.data.data[0].id}`, permission);
  } else {
    await api('POST', '/permissions', { policy: policyId, ...permission });
  }
}

async function setupRolesAndPolicies() {
  const policiesRes = await api('GET', '/policies?limit=50');
  const policies = policiesRes.data.data || [];

  // Ensure Administrator does NOT enforce 2FA (explicit user decision in Part 12)
  const adminPolicy = policies.find((p) => p.admin_access === true);
  if (adminPolicy && adminPolicy.enforce_tfa) {
    await api('PATCH', `/policies/${adminPolicy.id}`, { enforce_tfa: false });
    console.log('Disabled enforce_tfa on Administrator policy (per Part 12 decision).');
  }

  // Public policy
  const publicPolicy = policies.find((p) => p.name === '$t:public_label' || p.name === 'Public');
  if (publicPolicy) {
    await ensurePermission(publicPolicy.id, {
      collection: 'posts',
      action: 'read',
      fields: ['*'],
      permissions: {
        _and: [
          { status: { _eq: 'published' } },
          { publish_date: { _lte: '$NOW' } },
        ],
      },
    });
    await ensurePermission(publicPolicy.id, {
      collection: 'categories',
      action: 'read',
      fields: ['id', 'name', 'slug', 'description'],
    });
    await ensurePermission(publicPolicy.id, {
      collection: 'authors',
      action: 'read',
      fields: ['id', 'name', 'slug', 'bio', 'avatar'],
    });
    await ensurePermission(publicPolicy.id, {
      collection: 'redirects',
      action: 'read',
      fields: ['id', 'source_path', 'target_path', 'status_code'],
    });
    await ensurePermission(publicPolicy.id, {
      collection: 'directus_files',
      action: 'read',
      fields: ['id', 'filename_disk', 'filename_download', 'title', 'type', 'width', 'height'],
    });
    await ensurePermission(publicPolicy.id, {
      collection: 'contact_messages',
      action: 'create',
      fields: ['name', 'email', 'topic', 'message'],
    });
    console.log('Configured Public policy (published posts only, redirects, contact_messages create).');
  }

  // Editor role + policy (NO 2FA, NO system settings)
  const rolesRes = await api('GET', '/roles?limit=50');
  let editorRole = (rolesRes.data.data || []).find((r) => r.name === 'Editor');
  if (!editorRole) {
    const created = await api('POST', '/roles', {
      name: 'Editor',
      icon: 'edit',
      description: 'Write, edit, and publish blog posts and media without system settings access.',
    });
    editorRole = created.data.data;
  }

  let editorPolicy = policies.find((p) => p.name === 'ToolsFlash Editor');
  if (!editorPolicy) {
    const created = await api('POST', '/policies', {
      name: 'ToolsFlash Editor',
      app_access: true,
      admin_access: false,
      enforce_tfa: false,
      roles: [editorRole.id],
    });
    editorPolicy = created.data.data;
  } else if (editorPolicy.enforce_tfa) {
    await api('PATCH', `/policies/${editorPolicy.id}`, { enforce_tfa: false });
  }

  for (const action of ['create', 'read', 'update', 'delete']) {
    await ensurePermission(editorPolicy.id, { collection: 'posts', action, fields: ['*'] });
  }
  for (const col of ['categories', 'authors', 'redirects']) {
    for (const action of ['create', 'read', 'update']) {
      await ensurePermission(editorPolicy.id, { collection: col, action, fields: ['*'] });
    }
  }
  for (const action of ['create', 'read', 'update']) {
    await ensurePermission(editorPolicy.id, { collection: 'directus_files', action, fields: ['*'] });
  }
  console.log('Configured Editor role & policy (no 2FA, no system settings).');
}

async function setupFlows() {
  const flowsRes = await api('GET', '/flows?limit=50');
  const existingFlows = flowsRes.data.data || [];

  if (!existingFlows.some((f) => f.name === 'ToolsFlash Cloudflare Cache Purge')) {
    const flowRes = await api('POST', '/flows', {
      name: 'ToolsFlash Cloudflare Cache Purge',
      icon: 'bolt',
      status: 'active',
      trigger: 'event',
      accountability: 'all',
      options: {
        type: 'action',
        scope: ['items.create', 'items.update', 'items.delete'],
        collections: ['posts'],
      },
    });
    const opRes = await api('POST', '/operations', {
      flow: flowRes.data.data.id,
      key: 'purge_cache_webhook',
      name: 'Call Astro Cache Purge Webhook',
      type: 'request',
      position_x: 19,
      position_y: 1,
      options: {
        method: 'POST',
        url: SITE_WEBHOOK_URL,
        headers: [
          { header: 'Content-Type', value: 'application/json' },
          { header: 'x-webhook-secret', value: DIRECTUS_WEBHOOK_SECRET },
        ],
        body: JSON.stringify({
          slug: '{{$trigger.payload.slug}}',
          category_slug: '{{$trigger.payload.category_slug}}',
        }),
      },
    });
    await api('PATCH', `/flows/${flowRes.data.data.id}`, { operation: opRes.data.data.id });
    console.log('Created Cloudflare Cache Purge Flow.');
  }

  if (!existingFlows.some((f) => f.name === 'ToolsFlash Post SEO & Metrics Auto-Compute')) {
    const flowRes = await api('POST', '/flows', {
      name: 'ToolsFlash Post SEO & Metrics Auto-Compute',
      icon: 'auto_fix_high',
      status: 'active',
      trigger: 'event',
      accountability: 'all',
      options: {
        type: 'filter',
        scope: ['items.create', 'items.update'],
        collections: ['posts'],
      },
    });
    const opRes = await api('POST', '/operations', {
      flow: flowRes.data.data.id,
      key: 'compute_post_metrics',
      name: 'Compute word_count, reading_time & SEO defaults',
      type: 'exec',
      position_x: 19,
      position_y: 1,
      options: {
        code: `module.exports = async function(data) {
  const payload = { ...(data.$trigger.payload || {}) };
  if (typeof payload.content === 'string') {
    const plain = payload.content.replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').trim();
    const words = plain ? plain.split(' ').length : 0;
    payload.word_count = words;
    payload.reading_time = Math.max(1, Math.ceil(words / 220));
  }
  if (!payload.seo_title && typeof payload.title === 'string' && payload.title.trim()) {
    payload.seo_title = payload.title.trim().slice(0, 60);
  }
  if (!payload.seo_description && typeof payload.excerpt === 'string' && payload.excerpt.trim()) {
    payload.seo_description = payload.excerpt.trim().slice(0, 155);
  }
  return payload;
};`,
      },
    });
    await api('PATCH', `/flows/${flowRes.data.data.id}`, { operation: opRes.data.data.id });
    console.log('Created Post SEO & Metrics Auto-Compute Flow.');
  }
}

async function applyIndexes() {
  const sqlPath = path.resolve(directusDir, '..', 'database', 'indexes.sql');
  if (!fs.existsSync(sqlPath)) return;
  const sql = fs.readFileSync(sqlPath, 'utf8');
  const client = new pg.Client({
    host: env.DB_HOST || '127.0.0.1',
    port: Number(env.DB_PORT || 5432),
    database: env.DB_DATABASE || 'toolsflash_local',
    user: env.DB_USER || 'toolsflash_app',
    password: env.DB_PASSWORD || '',
  });
  await client.connect();
  try {
    await client.query(sql);
    console.log('Applied PostgreSQL indexes from database/indexes.sql.');
  } finally {
    await client.end();
  }
}

async function main() {
  await login();
  await setupCollections();
  await setupRolesAndPolicies();
  await setupFlows();
  await applyIndexes();
  console.log('Directus schema, roles, flows, and indexes setup complete.');
}

main().catch((err) => {
  console.error('Setup failed:', err.message);
  process.exit(1);
});
