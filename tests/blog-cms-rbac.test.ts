import { describe, expect, it } from 'vitest';
import {
  analyzeBlogSeo,
  extractOutlineHeadings,
  parseSecondaryKeywords,
  parseSmartTags,
  suggestTagsFromPost,
} from '@/lib/seo-analyzer';
import {
  clearLoginFailures,
  hasPermission,
  isLoginRateLimited,
  normalizeUserRole,
  recordLoginFailure,
  requireSession,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from '@/lib/server/auth';
import { buildArticleSchema } from '@/lib/seo';
import { calculateSalaryBreakdown, salaryBreakdownToCsv } from '@/tools/salary-to-hourly-calculator/logic';
import { convertDaysToTime, convertTimeToDays } from '@/tools/time-to-days-converter/logic';
import { analyzeResumeAts, DEFAULT_RESUME } from '@/tools/resume-builder/logic';
import { buildCvPdfBytes, DEFAULT_CV } from '@/tools/cv-builder/logic';
import { getPdfPageCount } from '@/tools/merge-pdf/logic';

function buildRequestWithRole(role: 'admin' | 'publisher', userId = 10): Request {
  const token = signSessionToken({
    userId,
    email: `${role}@toolsflash.org`,
    name: role === 'admin' ? 'Site Admin' : 'Blog Publisher',
    role,
  });
  return new Request('http://localhost:4321/api/admin/posts', {
    headers: {
      cookie: `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    },
  });
}

describe('Real-Time SEO & AdSense Blog Analyzer', () => {
  it('scores a fully optimized SEO blog post >= 85/100 and extracts H2/H3 outline', () => {
    const richBody = [
      `<p>Learning how to <strong>merge PDF files privately</strong> inside your browser protects contracts, invoices, and scanned IDs without uploading sensitive data to remote cloud servers. With <a href="/pdf-tools/merge-pdf">ToolsFlash Merge PDF</a>, all processing happens locally.</p>`,
      `<h2>Why Merge PDF Files Privately in Your Browser</h2>`,
      `<p>${'Browser-based PDF merging uses client-side JavaScript memory so confidential documents never cross external servers. '.repeat(28)}</p>`,
      `<h3>Step-by-Step Local PDF Merging</h3>`,
      `<p>${'Choose your files, reorder pages cleanly, and download a compact document using compress pdf or split pdf when needed. '.repeat(26)}</p>`,
      `<img src="/images/blog/merge-pdf-local.webp" alt="Diagram showing browser-side PDF merge workflow" />`,
      `<h2>Comparing Local Tools and Cloud Converters</h2>`,
      `<p>Combine pages locally or trim large scans with <a href="/pdf-tools/compress-pdf">Compress PDF</a> and inspect <a href="https://web.dev/vitals/">Core Web Vitals</a> best practices. ${'Keep your workflow private, fast, and reliable across desktop and mobile browsers. '.repeat(20)}</p>`,
    ].join('\n');

    const report = analyzeBlogSeo({
      title: 'How to Merge PDF Files Privately in Your Browser',
      slug: 'merge-pdf-files-privately-browser',
      excerpt:
        'Learn how to merge PDF files privately inside Chrome, Safari, or Firefox without uploading contracts or receipts to cloud servers.',
      content: richBody,
      seoTitle: 'Merge PDF Files Privately in Your Browser | ToolsFlash',
      seoDescription:
        'Step-by-step guide to merge PDF files privately in your browser with zero uploads, clean page ordering, and instant local downloads.',
      primaryKeyword: 'merge pdf files privately',
      secondaryKeywords: ['compress pdf', 'split pdf', 'client-side javascript'],
      coverImage: '/images/blog/merge-pdf-cover.webp',
      coverAlt: 'Illustration of merging multiple PDF documents privately inside a browser',
      relatedTool: 'merge-pdf',
      faqs: [
        {
          question: 'Are my PDF files uploaded when I merge them?',
          answer: 'No. Merging runs 100% inside your local browser memory.',
        },
        {
          question: 'Can I reorder pages before saving?',
          answer: 'Yes, drag and reorder files before clicking Merge PDFs.',
        },
      ],
      noindex: false,
    });

    expect(report.score).toBeGreaterThanOrEqual(85);
    expect(['Excellent', 'Good']).toContain(report.grade);
    expect(report.wordCount).toBeGreaterThanOrEqual(800);
    expect(report.h2Count).toBe(2);
    expect(report.h3Count).toBe(1);
    expect(report.internalLinkCount).toBeGreaterThanOrEqual(2);
    expect(report.externalLinkCount).toBe(1);
    expect(report.secondaryCoverage.every((s) => s.found)).toBe(true);

    const outline = extractOutlineHeadings(richBody);
    expect(outline).toEqual([
      { level: 2, text: 'Why Merge PDF Files Privately in Your Browser' },
      { level: 3, text: 'Step-by-Step Local PDF Merging' },
      { level: 2, text: 'Comparing Local Tools and Cloud Converters' },
    ]);
  });

  it('penalizes thin, noindex, keyword-missing, and missing-alt blog drafts', () => {
    const report = analyzeBlogSeo({
      title: 'Hi',
      slug: 'hi',
      excerpt: 'Short.',
      content: '<h1>Bad H1 in body</h1><p>Very short draft.</p><img src="/x.png" />',
      seoTitle: 'Hi',
      seoDescription: 'Too short',
      primaryKeyword: '',
      secondaryKeywords: [],
      coverImage: '',
      coverAlt: '',
      relatedTool: '',
      faqs: [],
      noindex: true,
    });

    expect(report.score).toBeLessThan(40);
    expect(report.checks.some((c) => c.status === 'fail')).toBe(true);
  });

  it('auto-splits typed and pasted tags into separate clean word tags and suggests SEO tags', () => {
    expect(parseSmartTags('pdf compress merge #online, free; tools\nprivacy')).toEqual([
      'pdf',
      'compress',
      'merge',
      'online',
      'free',
      'tools',
      'privacy',
    ]);
    expect(parseSmartTags('PDF, #pdf  Merge!', ['pdf'])).toEqual(['pdf', 'merge']);
    expect(
      parseSecondaryKeywords('compress pdf under 100kb, reduce pdf size\nshrink pdf')
    ).toEqual(['compress pdf under 100kb', 'reduce pdf size', 'shrink pdf']);

    const suggested = suggestTagsFromPost({
      title: 'How to Compress PDF Files Under 100KB Without Losing Quality',
      primaryKeyword: 'compress pdf',
      secondaryKeywords: ['reduce file size'],
    });
    expect(suggested).toContain('compress');
    expect(suggested).toContain('pdf');
    expect(suggested).not.toContain('how');
    expect(suggested).not.toContain('without');
  });
});

describe('2-Role RBAC (Admin vs Publisher) & Login Security', () => {
  it('enforces distinct permissions for admin and publisher and normalizes legacy editor role', () => {
    expect(normalizeUserRole('admin')).toBe('admin');
    expect(normalizeUserRole('publisher')).toBe('publisher');
    expect(normalizeUserRole('editor')).toBe('publisher');
    expect(normalizeUserRole('unknown')).toBe('publisher');

    // Admin has full control
    expect(hasPermission('admin', 'users:manage')).toBe(true);
    expect(hasPermission('admin', 'messages:manage')).toBe(true);
    expect(hasPermission('admin', 'redirects:manage')).toBe(true);
    expect(hasPermission('admin', 'posts:delete_any')).toBe(true);

    // Publisher can write/publish/upload but cannot manage users/inbox/redirects or delete others' posts
    expect(hasPermission('publisher', 'posts:create')).toBe(true);
    expect(hasPermission('publisher', 'media:upload')).toBe(true);
    expect(hasPermission('publisher', 'categories:create')).toBe(true);
    expect(hasPermission('publisher', 'authors:create')).toBe(true);
    expect(hasPermission('publisher', 'users:manage')).toBe(false);
    expect(hasPermission('publisher', 'messages:manage')).toBe(false);
    expect(hasPermission('publisher', 'redirects:manage')).toBe(false);
    expect(hasPermission('publisher', 'posts:delete_any')).toBe(false);
  });

  it('enforces 401/403/200 session checks via requireSession', () => {
    const anonReq = new Request('http://localhost:4321/api/admin/users');
    const anonRes = requireSession(anonReq, ['admin']);
    expect('error' in anonRes).toBe(true);
    if ('error' in anonRes) expect(anonRes.error.status).toBe(401);

    const pubReq = buildRequestWithRole('publisher', 2);
    const pubAdminRoute = requireSession(pubReq, ['admin']);
    expect('error' in pubAdminRoute).toBe(true);
    if ('error' in pubAdminRoute) expect(pubAdminRoute.error.status).toBe(403);

    const pubBlogRoute = requireSession(pubReq, ['admin', 'publisher']);
    expect('session' in pubBlogRoute).toBe(true);
    if ('session' in pubBlogRoute) expect(pubBlogRoute.session.role).toBe('publisher');

    const adminReq = buildRequestWithRole('admin', 1);
    const adminRoute = requireSession(adminReq, ['admin']);
    expect('session' in adminRoute).toBe(true);
    if ('session' in adminRoute) expect(adminRoute.session.role).toBe('admin');
  });

  it('rate-limits brute-force login attempts after 10 consecutive failures and clears on success', () => {
    const ip = '203.0.113.99';
    clearLoginFailures(ip);
    expect(isLoginRateLimited(ip)).toBe(false);

    for (let i = 0; i < 9; i++) {
      recordLoginFailure(ip);
      expect(isLoginRateLimited(ip)).toBe(false);
    }
    recordLoginFailure(ip);
    expect(isLoginRateLimited(ip)).toBe(true);

    clearLoginFailures(ip);
    expect(isLoginRateLimited(ip)).toBe(false);
  });
});

describe('BlogPosting JSON-LD Schema Enrichment', () => {
  it('includes keywords, wordCount, and articleSection when provided', () => {
    const schema = buildArticleSchema({
      title: 'Compress Images for Core Web Vitals',
      description: 'Guide to WebP compression.',
      url: 'https://toolsflash.org/blog/compress-images-core-web-vitals',
      publishedTime: '2026-12-08T10:00:00.000Z',
      authorName: 'Khizar',
      keywords: ['compress images', 'webp', 'core web vitals'],
      wordCount: 1150,
      articleSection: 'Image Optimization',
    });

    expect(schema['@type']).toBe('BlogPosting');
    expect(schema.keywords).toBe('compress images, webp, core web vitals');
    expect(schema.wordCount).toBe(1150);
    expect(schema.articleSection).toBe('Image Optimization');
  });
});

describe('New Browser Tools: Salary, Time/Days, ATS Resume & Multi-Page CV', () => {
  it('converts monthly/annual salary to hourly, daily, weekly, and net take-home accurately', () => {
    const res = calculateSalaryBreakdown({
      amount: 5000,
      period: 'monthly',
      hoursPerWeek: 40,
      daysPerWeek: 5,
      paidWeeksPerYear: 52,
      taxRatePercent: 20,
    });
    expect(res.gross.annual).toBe(60000);
    expect(res.gross.hourly).toBeCloseTo(28.85, 2);
    expect(res.gross.daily).toBeCloseTo(230.77, 2);
    expect(res.net.annual).toBe(48000);
    expect(salaryBreakdownToCsv(res, '$')).toContain('Hourly,28.85,23.08');
  });

  it('converts time to calendar/workdays and days back to hours/minutes/seconds', () => {
    const t2d = convertTimeToDays({ hours: 100, minutes: 30, seconds: 0, workHoursPerDay: 8 });
    expect(t2d.decimalDays).toBeCloseTo(4.1875, 4);
    expect(t2d.workdays).toBeCloseTo(12.5625, 4);
    expect(t2d.breakdown).toEqual({ days: 4, hours: 4, minutes: 30, seconds: 0 });

    const d2t = convertDaysToTime({ days: 2.5, workHoursPerDay: 8 });
    expect(d2t.totalHours).toBe(60);
    expect(d2t.totalMinutes).toBe(3600);
    expect(d2t.totalSeconds).toBe(216000);
    expect(d2t.workHours).toBe(20);
  });

  it('scores ATS Resume readiness and generates a valid multi-page CV PDF', async () => {
    const ats = analyzeResumeAts(DEFAULT_RESUME);
    expect(ats.score).toBeGreaterThanOrEqual(80);
    expect(ats.checks.length).toBe(7);

    const cvBytes = await buildCvPdfBytes(DEFAULT_CV);
    expect(await getPdfPageCount(cvBytes)).toBeGreaterThanOrEqual(1);
  }, 15000);
});
