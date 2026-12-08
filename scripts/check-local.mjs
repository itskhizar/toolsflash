#!/usr/bin/env node
/**
 * Local End-to-End Health Check for ToolsFlash (`npm run check:local`)
 *
 * Checks and prints PASS / FAIL for:
 *  1. PostgreSQL connection (toolsflash_app -> toolsflash_local)
 *  2. Directus health (/server/health)
 *  3. Admin login works without 2FA
 *  4. Public API returns published posts only (drafts are NOT visible publicly)
 *  5. Astro responds (http://localhost:4321)
 *  6. Every tool route returns HTTP 200
 *  7. Blog routes work (/blog)
 *  8. Sitemap and robots.txt work
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const out = {};
  for (const rawLine of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

const directusEnv = loadEnvFile(path.join(rootDir, 'directus', '.env'));
const rootEnv = loadEnvFile(path.join(rootDir, '.env'));

const DIRECTUS_URL = (
  process.env.DIRECTUS_URL ||
  rootEnv.DIRECTUS_URL ||
  `http://${directusEnv.HOST || '127.0.0.1'}:${directusEnv.PORT || '8055'}`
).replace(/\/+$/, '');
const SITE_URL = (process.env.SITE_URL || rootEnv.PUBLIC_SITE_URL || 'http://localhost:4321').replace(
  /\/+$/,
  ''
);

let failed = 0;

function report(ok, label, detail = '') {
  const tag = ok ? 'PASS' : 'FAIL';
  if (!ok) failed++;
  console.log(`${tag} | ${label}${detail ? ` — ${detail}` : ''}`);
}

const CATEGORY_URL_MAP = {
  pdf: 'pdf-tools',
  image: 'image-tools',
  video: 'video-tools',
  text: 'text-tools',
  calculator: 'calculators',
  developer: 'developer-tools',
  data: 'data-tools',
};

// Extract LIVE tool routes dynamically from src/tools/*/config.ts
function discoverLiveToolRoutes() {
  const toolsDir = path.join(rootDir, 'src', 'tools');
  const routes = [];
  for (const entry of fs.readdirSync(toolsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const cfgPath = path.join(toolsDir, entry.name, 'config.ts');
    if (!fs.existsSync(cfgPath)) continue;
    const content = fs.readFileSync(cfgPath, 'utf8');
    const statusMatch = content.match(/status\s*:\s*['"]([a-z]+)['"]/);
    if (statusMatch && statusMatch[1] === 'planned') continue;
    const slugMatch = content.match(/slug\s*:\s*['"]([a-z0-9-]+)['"]/);
    const catMatch = content.match(/category\s*:\s*['"]([a-z]+)['"]/);
    if (slugMatch && catMatch && CATEGORY_URL_MAP[catMatch[1]]) {
      routes.push(`/${CATEGORY_URL_MAP[catMatch[1]]}/${slugMatch[1]}`);
    }
  }
  return routes.sort();
}

console.log(`Site ${SITE_URL} | Admin ${DIRECTUS_URL}`);
console.log('------------------------------------------------------------');

// 1. PostgreSQL connection
{
  const client = new pg.Client({
    host: directusEnv.DB_HOST || '127.0.0.1',
    port: Number(directusEnv.DB_PORT || 5432),
    database: directusEnv.DB_DATABASE || 'toolsflash_local',
    user: directusEnv.DB_USER || 'toolsflash_app',
    password: directusEnv.DB_PASSWORD || '',
  });
  try {
    await client.connect();
    const { rows } = await client.query(
      "SELECT COUNT(*)::int AS cnt FROM information_schema.tables WHERE table_schema = 'public'"
    );
    report(true, 'PostgreSQL connection', `${directusEnv.DB_DATABASE || 'toolsflash_local'} (${rows[0].cnt} tables)`);
  } catch (err) {
    report(false, 'PostgreSQL connection', err.message);
  } finally {
    await client.end().catch(() => {});
  }
}

// 2. Directus health
try {
  const res = await fetch(`${DIRECTUS_URL}/server/health`);
  const data = await res.json().catch(() => ({}));
  report(res.ok && data.status === 'ok', 'Directus health', `HTTP ${res.status} (${data.status || 'unknown'})`);
} catch (err) {
  report(false, 'Directus health', err.message);
}

// 3. Admin login works (no 2FA prompt)
let adminToken = '';
try {
  const res = await fetch(`${DIRECTUS_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: directusEnv.ADMIN_EMAIL,
      password: directusEnv.ADMIN_PASSWORD,
    }),
  });
  const data = await res.json().catch(() => ({}));
  adminToken = data?.data?.access_token || '';
  report(res.ok && Boolean(adminToken), 'Admin login (no 2FA)', res.ok ? 'Access token issued' : `HTTP ${res.status}`);
} catch (err) {
  report(false, 'Admin login (no 2FA)', err.message);
}

// 4. Public API returns published posts only (drafts NOT leaked)
try {
  const res = await fetch(`${DIRECTUS_URL}/items/posts?fields=id,slug,status`);
  const data = await res.json().catch(() => ({}));
  const posts = Array.isArray(data.data) ? data.data : [];
  const leakedDrafts = posts.filter((p) => p.status !== 'published');
  report(
    res.ok && leakedDrafts.length === 0,
    'Public API returns published posts only',
    `${posts.length} public post(s), ${leakedDrafts.length} leaked draft(s)`
  );
} catch (err) {
  report(false, 'Public API returns published posts only', err.message);
}

// 5. Astro responds
try {
  const res = await fetch(`${SITE_URL}/`);
  const html = await res.text();
  report(
    res.ok && html.includes('ToolsFlash'),
    'Astro frontend responds',
    `HTTP ${res.status}`
  );
} catch (err) {
  report(false, 'Astro frontend responds', err.message);
}

// 6. Every LIVE tool route returns 200
{
  const routes = discoverLiveToolRoutes();
  const failedRoutes = [];
  for (const route of routes) {
    try {
      const res = await fetch(`${SITE_URL}${route}`);
      if (res.status !== 200) failedRoutes.push(`${route} (${res.status})`);
    } catch {
      failedRoutes.push(`${route} (network error)`);
    }
  }
  report(
    routes.length > 0 && failedRoutes.length === 0,
    'Every live tool route returns 200',
    failedRoutes.length === 0
      ? `All ${routes.length} routes returned 200`
      : `Failed: ${failedRoutes.join(', ')}`
  );
}

// 7. Blog routes work
try {
  const res = await fetch(`${SITE_URL}/blog`);
  const html = await res.text();
  report(res.ok && html.includes('ToolsFlash'), 'Blog route (/blog)', `HTTP ${res.status}`);
} catch (err) {
  report(false, 'Blog route (/blog)', err.message);
}

// 8. Sitemap and robots.txt work
try {
  const [smIdx, smPages, smBlog, robots] = await Promise.all([
    fetch(`${SITE_URL}/sitemap-index.xml`),
    fetch(`${SITE_URL}/sitemap-pages.xml`),
    fetch(`${SITE_URL}/sitemap-blog.xml`),
    fetch(`${SITE_URL}/robots.txt`),
  ]);
  const robotsText = await robots.text();
  const smIdxText = await smIdx.text();
  const allOk =
    smIdx.ok &&
    smPages.ok &&
    smBlog.ok &&
    robots.ok &&
    smIdxText.includes('<sitemapindex') &&
    robotsText.includes('Sitemap:');
  report(
    allOk,
    'Sitemap and robots.txt',
    `index=${smIdx.status}, pages=${smPages.status}, blog=${smBlog.status}, robots=${robots.status}`
  );
} catch (err) {
  report(false, 'Sitemap and robots.txt', err.message);
}

console.log('------------------------------------------------------------');
if (failed > 0) {
  console.error(`Local check finished with ${failed} failure(s).`);
  process.exit(1);
}
console.log('All local checks PASSED.');
