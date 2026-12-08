import { test, expect } from '@playwright/test';
import { LIVE_TOOL_CONFIGS, PLANNED_TOOL_CONFIGS } from '../../src/data/tools';
import { CATEGORIES, getToolUrl } from '../../src/lib/tool-types';

test.describe('ToolsFlash Route, SEO & Redirect Smoke Tests', () => {
  test('core hubs, legal pages, sitemaps, robots.txt, and ads.txt return HTTP 200', async ({
    request,
  }) => {
    const corePaths = [
      '/',
      '/tools',
      '/pdf-tools',
      '/image-tools',
      '/video-tools',
      '/text-tools',
      '/calculators',
      '/developer-tools',
      '/file-tools',
      '/blog',
      '/about',
      '/contact',
      '/privacy-policy',
      '/terms',
      '/cookie-policy',
      '/disclaimer',
      '/pricing',
      '/robots.txt',
      '/ads.txt',
      '/sitemap-index.xml',
      '/sitemap-pages.xml',
      '/search-index.json',
      '/api/health',
    ];

    for (const p of corePaths) {
      const res = await request.get(p);
      expect(res.status(), `GET ${p}`).toBe(200);
    }

    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Sitemap:');

    const pricingHtml = await (await request.get('/pricing')).text();
    expect(pricingHtml).toContain('noindex');

    const homeHtml = await (await request.get('/')).text();
    expect(homeHtml).toContain('href="/file-tools"');
    expect(homeHtml).toMatch(/>\s*File\s*</);
    expect(homeHtml).toContain('azamwaseem44@gmail.com');
    expect(homeHtml).toContain('03125818173');

    const contactHtml = await (await request.get('/contact')).text();
    expect(contactHtml).toContain('azamwaseem44@gmail.com');
    expect(contactHtml).toContain('03125818173');

    const sitemapAlias = await request.get('/sitemap.xml', { maxRedirects: 0 });
    expect(sitemapAlias.status()).toBe(301);
    expect(sitemapAlias.headers()['location']).toBe('/sitemap-index.xml');
  });

  test('every LIVE tool page returns 200 with canonical, H1, JSON-LD, and sitemap entry', async ({
    request,
  }) => {
    const sitemapXml = await (await request.get('/sitemap-pages.xml')).text();

    for (const tool of LIVE_TOOL_CONFIGS) {
      const toolUrl = getToolUrl(tool);
      expect(sitemapXml, `sitemap missing ${toolUrl}`).toContain(`${toolUrl}</loc>`);

      const res = await request.get(toolUrl);
      expect(res.status(), `GET ${toolUrl}`).toBe(200);
      const html = await res.text();

      const escapedH1 = tool.h1.replace(/&/g, '&amp;');
      expect(html, `${toolUrl} H1`).toContain(escapedH1);
      expect(html, `${toolUrl} canonical`).toContain(`rel="canonical"`);
      expect(html, `${toolUrl} canonical path`).toContain(toolUrl);
      expect(html, `${toolUrl} WebApplication schema`).toContain('"@type":"WebApplication"');
      expect(html, `${toolUrl} BreadcrumbList schema`).toContain('"@type":"BreadcrumbList"');
      expect(html, `${toolUrl} FAQPage schema`).toContain('"@type":"FAQPage"');
      expect(html, `${toolUrl} no fake aggregateRating`).not.toContain('aggregateRating');
      expect(html, `${toolUrl} category link`).toContain(`/${CATEGORIES[tool.category].urlSlug}`);

      // Validate every JSON-LD block parses as clean JSON
      const ldMatches = html.matchAll(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
      );
      let ldCount = 0;
      for (const m of ldMatches) {
        ldCount += 1;
        expect(() => JSON.parse(m[1]), `${toolUrl} valid JSON-LD #${ldCount}`).not.toThrow();
      }
      expect(ldCount, `${toolUrl} JSON-LD count`).toBeGreaterThanOrEqual(3);
    }
  });

  test('PLANNED tools are never routed (404) and never appear in sitemap', async ({ request }) => {
    const sitemapXml = await (await request.get('/sitemap-pages.xml')).text();

    for (const tool of PLANNED_TOOL_CONFIGS) {
      const toolUrl = getToolUrl(tool);
      expect(sitemapXml, `planned tool leaked into sitemap: ${toolUrl}`).not.toContain(
        `${toolUrl}</loc>`
      );
    }

    // Spot-check planned tool URLs return 404
    for (const tool of PLANNED_TOOL_CONFIGS.slice(0, 6)) {
      const res = await request.get(getToolUrl(tool), { maxRedirects: 0 });
      expect(res.status(), `planned tool ${tool.slug} must be 404`).toBe(404);
    }
  });

  test('legacy flat tool URLs and /privacy return 301 permanent redirects; retired tools return 410', async ({
    request,
  }) => {
    const expectedRedirects: [string, string][] = [
      ['/merge-pdf', '/pdf-tools/merge-pdf'],
      ['/compress-image', '/image-tools/compress-image'],
      ['/word-counter', '/text-tools/word-counter'],
      ['/loan-emi-calculator', '/calculators/loan-emi-calculator'],
      ['/json-formatter', '/developer-tools/json-formatter'],
      ['/data-tools', '/file-tools'],
      ['/data-tools/csv-to-excel', '/file-tools/csv-to-excel'],
      ['/privacy', '/privacy-policy'],
    ];

    for (const [from, to] of expectedRedirects) {
      const res = await request.get(from, { maxRedirects: 0 });
      expect(res.status(), `301 status for ${from}`).toBe(301);
      expect(res.headers()['location'], `301 location for ${from}`).toBe(to);
    }

    for (const gonePath of ['/video-downloader', '/youtube-downloader', '/temp-mail']) {
      const res = await request.get(gonePath, { maxRedirects: 0 });
      expect(res.status(), `410 status for ${gonePath}`).toBe(410);
    }
  });

  test('representative live tool islands hydrate cleanly in browser with zero page errors', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    const sampleRoutes = [
      '/',
      '/pdf-tools/rotate-pdf',
      '/image-tools/crop-image',
      '/video-tools/video-converter',
      '/text-tools/text-diff',
      '/calculators/gpa-calculator',
      '/developer-tools/regex-tester',
      '/file-tools/csv-to-excel',
    ];

    for (const route of sampleRoutes) {
      await page.goto(route, { waitUntil: 'networkidle' });
      const h1 = page.locator('h1').first();
      await expect(h1).toBeVisible();
    }

    expect(consoleErrors, 'unexpected runtime page errors').toEqual([]);
  });
});
