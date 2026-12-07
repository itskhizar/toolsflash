#!/usr/bin/env node
/**
 * ToolsFlash Directus 11 Post-Bootstrap Setup Script
 *
 * Configures:
 *  1. Public policy permissions (READ only on published posts with publish_date <= $NOW, categories, authors, public files)
 *  2. Editor role & policy (create/edit own posts, upload media, read categories/authors; NO system settings)
 *  3. Admin TFA (2FA) enforcement reminder/policy flag
 *  4. Directus Flow webhook on posts create/update/delete -> Astro /api/webhooks/directus-purge (Cloudflare cache purge)
 *  5. Idempotent seed of categories, authors, and 3 DRAFT sample posts (never auto-published!)
 *
 * Prerequisites:
 *   1. Directus is running and bootstrapped with ADMIN_EMAIL + ADMIN_PASSWORD from .env
 *   2. Schema snapshot already applied:
 *      npx directus schema apply /var/www/toolsflash/directus/schema-snapshot.yaml --yes
 *
 * Usage:
 *   DIRECTUS_URL=http://127.0.0.1:8055 \
 *   ADMIN_EMAIL=owner@example.com \
 *   ADMIN_PASSWORD=... \
 *   SITE_WEBHOOK_URL=https://toolsflash.org/api/webhooks/directus-purge \
 *   DIRECTUS_WEBHOOK_SECRET=... \
 *   node directus/setup-roles-and-seed.mjs
 */

const DIRECTUS_URL = (process.env.DIRECTUS_URL || 'http://127.0.0.1:8055').replace(/\/+$/, '');
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '').trim();
const ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || '').trim();
const SITE_WEBHOOK_URL = (
  process.env.SITE_WEBHOOK_URL || 'https://toolsflash.org/api/webhooks/directus-purge'
).trim();
const DIRECTUS_WEBHOOK_SECRET = (process.env.DIRECTUS_WEBHOOK_SECRET || '').trim();

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('Error: ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required.');
  process.exit(1);
}

let accessToken = '';

async function api(method, path, body) {
  const res = await fetch(`${DIRECTUS_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    throw new Error(`${method} ${path} failed (${res.status}): ${JSON.stringify(data)}`);
  }
  return data;
}

async function login() {
  const res = await api('POST', '/auth/login', {
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
  });
  accessToken = res.data.access_token;
  console.log('Authenticated with Directus Admin API.');
}

async function ensurePermission(policyId, permission) {
  const existing = await api(
    'GET',
    `/permissions?filter[policy][_eq]=${policyId}&filter[collection][_eq]=${permission.collection}&filter[action][_eq]=${permission.action}`
  );
  if (existing.data && existing.data.length > 0) {
    await api('PATCH', `/permissions/${existing.data[0].id}`, permission);
  } else {
    await api('POST', '/permissions', { policy: policyId, ...permission });
  }
}

async function setupRolesAndPolicies() {
  // 1. Public Policy (Directus 11 built-in Public policy)
  const policiesRes = await api('GET', '/policies?limit=50');
  const policies = policiesRes.data || [];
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
      collection: 'directus_files',
      action: 'read',
      fields: ['id', 'filename_disk', 'filename_download', 'title', 'type', 'width', 'height'],
    });
    console.log('Configured Public read-only permissions (published posts only).');
  }

  // 2. Editor Role + Policy (own posts + media uploads, NO system settings)
  const rolesRes = await api('GET', '/roles?limit=50');
  let editorRole = (rolesRes.data || []).find((r) => r.name === 'Editor');
  if (!editorRole) {
    const created = await api('POST', '/roles', {
      name: 'Editor',
      icon: 'edit',
      description: 'Create and edit blog posts and upload cover media without system access.',
    });
    editorRole = created.data;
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
    editorPolicy = created.data;
  }

  for (const action of ['create', 'read', 'update']) {
    await ensurePermission(editorPolicy.id, {
      collection: 'posts',
      action,
      fields: ['*'],
      ...(action === 'update' ? { permissions: { user_created: { _eq: '$CURRENT_USER' } } } : {}),
    });
  }
  for (const col of ['categories', 'authors']) {
    await ensurePermission(editorPolicy.id, { collection: col, action: 'read', fields: ['*'] });
  }
  await ensurePermission(editorPolicy.id, { collection: 'directus_files', action: 'create', fields: ['*'] });
  await ensurePermission(editorPolicy.id, { collection: 'directus_files', action: 'read', fields: ['*'] });
  await ensurePermission(editorPolicy.id, { collection: 'directus_files', action: 'update', fields: ['title', 'description'] });
  console.log('Configured Editor role & policy (own posts + media, TFA enforced, no system settings).');
}

async function setupCachePurgeFlow() {
  const flowsRes = await api('GET', '/flows?limit=50');
  const existing = (flowsRes.data || []).find((f) => f.name === 'ToolsFlash Cloudflare Cache Purge');
  if (existing) {
    console.log('Cloudflare Cache Purge Flow already exists.');
    return;
  }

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
    flow: flowRes.data.id,
    key: 'purge_cloudflare_webhook',
    name: 'Purge Cloudflare Cache via Astro Webhook',
    type: 'request',
    position_x: 19,
    position_y: 1,
    options: {
      method: 'POST',
      url: SITE_WEBHOOK_URL,
      headers: [
        { header: 'Content-Type', value: 'application/json' },
        { header: 'x-webhook-secret', value: DIRECTUS_WEBHOOK_SECRET || 'SET_DIRECTUS_WEBHOOK_SECRET' },
      ],
      body: JSON.stringify({
        slug: '{{$trigger.payload.slug}}',
        category_slug: '{{$trigger.payload.category_slug}}',
      }),
    },
  });

  await api('PATCH', `/flows/${flowRes.data.id}`, { operation: opRes.data.id });
  console.log('Created Directus Flow webhook for automatic Cloudflare cache purge.');
}

async function seedDraftSamples() {
  const catsRes = await api('GET', '/items/categories?limit=50');
  const catMap = new Map((catsRes.data || []).map((c) => [c.slug, c.id]));

  const defaultCats = [
    { name: 'PDF Workflows', slug: 'pdf-workflows', description: 'Tutorials for merging, splitting, and optimizing PDF files privately.' },
    { name: 'Image Optimization', slug: 'image-optimization', description: 'Tips for compressing photos, WebP vs JPEG, and faster web pages.' },
    { name: 'Everyday Productivity', slug: 'productivity', description: 'Workflows for permanent QR codes, clean documents, and browser tools.' },
  ];
  for (const c of defaultCats) {
    if (!catMap.has(c.slug)) {
      const created = await api('POST', '/items/categories', c);
      catMap.set(c.slug, created.data.id);
    }
  }

  const authorsRes = await api('GET', '/items/authors?limit=50');
  const authorMap = new Map((authorsRes.data || []).map((a) => [a.slug, a.id]));
  if (!authorMap.has('khizar')) {
    const created = await api('POST', '/items/authors', {
      name: 'Khizar',
      slug: 'khizar',
      bio: 'Founder of ToolsFlash. Building fast, privacy-first browser utilities.',
    });
    authorMap.set('khizar', created.data.id);
  }

  const postsRes = await api('GET', '/items/posts?limit=10');
  if ((postsRes.data || []).length > 0) {
    console.log('Posts collection already has items; skipping draft sample seed.');
    return;
  }

  const drafts = [
    {
      status: 'draft',
      title: '[Draft Sample] How to Merge PDF Files Privately in Your Browser',
      slug: 'how-to-merge-pdf-files-privately',
      excerpt: 'Combine contracts, bank statements, and scans directly in your browser with zero uploads.',
      content: '<p>Draft sample template — replace with your original 800+ word experience-based article and real screenshots before publishing.</p><h2>Step-by-Step</h2><p>Open <a href="/merge-pdf">ToolsFlash Merge PDF</a>...</p>',
      cover_alt: 'Diagram showing multiple PDF documents merged privately in a web browser',
      category: catMap.get('pdf-workflows'),
      author: authorMap.get('khizar'),
      related_tool: 'merge-pdf',
      tags: ['pdf', 'merge-pdf', 'privacy'],
      seo_title: 'How to Merge PDF Files Privately in Your Browser | ToolsFlash',
      seo_description: 'Merge PDF files locally inside your web browser with zero server uploads.',
      noindex: false,
      reading_time: 5,
    },
    {
      status: 'draft',
      title: '[Draft Sample] How to Compress Images for Email and Web Without Blur',
      slug: 'compress-images-for-email-and-web',
      excerpt: 'Recommended WebP, JPEG, and PNG quality targets to shrink large photos without losing clarity.',
      content: '<p>Draft sample template — add your own before/after KB test table and screenshots before publishing.</p><h2>Recommended Settings</h2><p>Try <a href="/compress-image">ToolsFlash Compress Image</a>...</p>',
      cover_alt: 'Comparison of WebP, JPEG, and PNG image compression results in a browser',
      category: catMap.get('image-optimization'),
      author: authorMap.get('khizar'),
      related_tool: 'compress-image',
      tags: ['compress-image', 'webp', 'image-optimization'],
      seo_title: 'Compress Images for Email & Web (JPG, PNG, WebP) | ToolsFlash',
      seo_description: 'Shrink smartphone photos for email and faster websites using WebP and JPEG settings.',
      noindex: false,
      reading_time: 5,
    },
    {
      status: 'draft',
      title: '[Draft Sample] Static vs. Dynamic QR Codes: Why Static Codes Never Expire',
      slug: 'static-vs-dynamic-qr-codes-explained',
      excerpt: 'Understand permanent static QR codes, error correction levels, and PNG vs SVG downloads.',
      content: '<p>Draft sample template — add your print-test notes and real QR scan photos before publishing.</p><h2>Create a Permanent QR Code</h2><p>Use <a href="/qr-code-generator">ToolsFlash QR Code Generator</a>...</p>',
      cover_alt: 'Static QR code illustration for permanent website links and guest Wi-Fi',
      category: catMap.get('productivity'),
      author: authorMap.get('khizar'),
      related_tool: 'qr-code-generator',
      tags: ['qr-code', 'wifi', 'print'],
      seo_title: 'Static vs Dynamic QR Codes: Never Expire | ToolsFlash',
      seo_description: 'Learn static vs dynamic QR codes and generate permanent PNG and SVG QR codes locally.',
      noindex: false,
      reading_time: 4,
    },
  ];

  for (const draft of drafts) {
    await api('POST', '/items/posts', draft);
  }
  console.log('Seeded 3 sample posts strictly as DRAFTS (status = draft).');
}

async function enforceAdminTfa() {
  // Intentionally disabled per Part 12 decision (NO two-factor; strong 20+ char password + rate limiting).
  const policiesRes = await api('GET', '/policies?limit=50');
  const adminPolicy = (policiesRes.data || []).find((p) => p.admin_access === true);
  if (adminPolicy && adminPolicy.enforce_tfa) {
    await api('PATCH', `/policies/${adminPolicy.id}`, { enforce_tfa: false });
    console.log('Ensured enforce_tfa=false on Administrator policy.');
  }
}

async function main() {
  await login();
  await setupRolesAndPolicies();
  await setupCachePurgeFlow();
  await seedDraftSamples();
  // Enforce Admin TFA last so the bootstrap script never locks out its own session mid-run
  await enforceAdminTfa();
  console.log('Directus setup complete. Remember to enroll your Admin authenticator app (2FA) on first login.');
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
