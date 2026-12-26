import { afterEach, describe, expect, it, vi } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { getPdfPageCount, mergePdfBuffers } from '@/tools/merge-pdf/logic';
import {
  extractPdfPages,
  parsePageRange,
  splitPdfIntoSinglePages,
} from '@/tools/split-pdf/logic';
import { compressPdfLossless } from '@/tools/compress-pdf/logic';
import { buildDocxFromPages } from '@/tools/pdf-to-word/logic';
import { imagesToPdf } from '@/tools/jpg-to-pdf/logic';
import { calculateSavings, getOutputExtension } from '@/tools/compress-image/logic';
import { calculateProportionalDimension } from '@/tools/resize-image/logic';
import { removeBackgroundFromRgba } from '@/tools/background-remover/logic';
import {
  buildEmailQrPayload,
  buildWifiQrPayload,
  generateQrPngDataUrl,
  generateQrSvgString,
} from '@/tools/qr-code-generator/logic';
import { textToPdfBytes } from '@/tools/text-to-pdf/logic';
import { analyzeText } from '@/tools/word-counter/logic';
import { convertTextCase } from '@/tools/text-case-converter/logic';
import { applyPercentDelta, percentChange, percentOf, whatPercentOf } from '@/tools/percentage-calculator/logic';
import { calculateAge } from '@/tools/age-calculator/logic';
import { calculateLoanEmi, scheduleToCsv } from '@/tools/loan-emi-calculator/logic';
import { calculateBmiMetric, imperialToMetric } from '@/tools/bmi-calculator/logic';
import { convertCurrencyAmount } from '@/tools/currency-converter/logic';
import { convertUnit } from '@/tools/unit-converter/logic';
import { formatJsonString } from '@/tools/json-formatter/logic';
import { decodeBase64Utf8, encodeBase64Utf8 } from '@/tools/base64-encoder-decoder/logic';
import { calculateEntropyBits, generateSecurePassword } from '@/tools/password-generator/logic';
import { buildResumePdfBytes, DEFAULT_RESUME } from '@/tools/resume-builder/logic';
import { buildInvoicePdfBytes, calculateInvoiceTotals } from '@/tools/invoice-generator/logic';
import {
  buildCoverSrcSet,
  estimateReadingTime,
  getBlogAuthors,
  getBlogCategories,
  getPostBySlug,
  getPostPreviewBySlug,
  getPublishedPosts,
  hasNonIndexableFeedParams,
  processHtmlWithToc,
  resetDirectusBackoff,
} from '@/lib/directus';
import { sanitizeBlogHtml } from '@/lib/sanitize';
import {
  buildItemListSchema,
  buildMultiRatioImageUrls,
  buildOrganizationSchema,
  buildWebsiteSchema,
  SITE_MISSION,
  SITE_TAGLINE,
} from '@/lib/seo';
import {
  ALL_TOOL_CONFIGS,
  LIVE_TOOL_CONFIGS,
  PLANNED_TOOL_CONFIGS,
  getLegacyToolRedirect,
  getToolConfigBySlug,
} from '@/lib/tools-registry';
import { CATEGORIES, getToolUrl } from '@/lib/tool-types';
import { buildContactEmailBodies, escapeEmailHtml, isSmtpConfigured } from '@/lib/server/mailer';
import { formatBytes, sanitizeFilename } from '@/lib/download';
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from '@/lib/server/auth';
import {
  buildOtpAuthUri,
  generateTotpCode,
  generateTotpSecret,
  verifyTotpCode,
} from '@/lib/server/totp';

async function createSamplePdf(pageCount: number): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i++) {
    const page = doc.addPage([400, 600]);
    page.drawText(`Page ${i + 1}`, { x: 40, y: 540, size: 18 });
  }
  return doc.save();
}

const TINY_PNG = Uint8Array.from(
  Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64'
  )
);

describe('Phase 1 PDF Tools', () => {
  it('merges multiple PDFs and preserves page count', async () => {
    const res = await mergePdfBuffers([await createSamplePdf(2), await createSamplePdf(3)]);
    expect(res.totalPages).toBe(5);
    expect(await getPdfPageCount(res.bytes)).toBe(5);
  });

  it('splits PDFs by range and into single pages', async () => {
    expect(parsePageRange('1-3, 5, 2', 6)).toEqual([0, 1, 2, 4]);
    const pdf = await createSamplePdf(4);
    const extracted = await extractPdfPages(pdf, '1, 3-4', 'sample');
    expect(extracted.pageCount).toBe(3);
    const singles = await splitPdfIntoSinglePages(pdf, 'sample');
    expect(singles).toHaveLength(4);
  });

  it('compresses PDF losslessly while keeping all pages intact', async () => {
    const pdf = await createSamplePdf(3);
    const res = await compressPdfLossless(pdf);
    expect(res.pageCount).toBe(3);
    expect(await getPdfPageCount(res.bytes)).toBe(3);
  });

  it('builds a valid .docx archive from extracted PDF pages', async () => {
    const bytes = await buildDocxFromPages([['Hello World', 'Paragraph two'], ['Page two text']]);
    // .docx files are ZIP archives starting with PK (0x50 0x4B)
    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);
  });

  it('converts images to multi-page PDF', async () => {
    const bytes = await imagesToPdf(
      [
        { bytes: TINY_PNG, mimeType: 'image/png' },
        { bytes: TINY_PNG, mimeType: 'image/png' },
      ],
      { pageSize: 'a4', orientation: 'auto', margin: 'small' }
    );
    expect(await getPdfPageCount(bytes)).toBe(2);
  });
});

describe('Phase 1 Image, QR & Text Tools', () => {
  it('calculates image compression savings and proportional resize dims', () => {
    expect(calculateSavings(1_000_000, 250_000).savedPercent).toBe(75);
    expect(getOutputExtension('image/webp', 'photo.JPG')).toBe('webp');
    expect(calculateProportionalDimension(1600, 900, 'width', 800)).toEqual({
      width: 800,
      height: 450,
    });
  });

  it('removes outer white background pixels while preserving center subject pixel', () => {
    // 3x3 RGBA grid: white border, pure black center pixel
    const rgba = new Uint8ClampedArray(3 * 3 * 4).fill(255);
    const center = 4 * 4;
    rgba[center] = 0;
    rgba[center + 1] = 0;
    rgba[center + 2] = 0;
    rgba[center + 3] = 255;

    const out = removeBackgroundFromRgba(rgba, 3, 3, {
      targetRgb: [255, 255, 255],
      tolerance: 30,
      feather: 0,
      mode: 'edge-flood',
    });
    expect(out[3]).toBe(0); // top-left border transparent
    expect(out[center + 3]).toBe(255); // center subject opaque
  });

  it('generates QR PNG Data URLs, SVGs, and payloads', async () => {
    expect(buildWifiQrPayload({ ssid: 'Home', password: 'pw;1', encryption: 'WPA' })).toBe(
      'WIFI:T:WPA;S:Home;P:pw\\;1;;'
    );
    expect(buildEmailQrPayload('hi@toolsflash.org', 'Test')).toBe(
      'mailto:hi@toolsflash.org?subject=Test'
    );
    const png = await generateQrPngDataUrl({
      text: 'https://toolsflash.org',
      size: 256,
      margin: 2,
      darkColor: '#000000',
      lightColor: '#ffffff',
      errorCorrectionLevel: 'M',
    });
    expect(png.startsWith('data:image/png;base64,')).toBe(true);
    const svg = await generateQrSvgString({
      text: 'https://toolsflash.org',
      size: 256,
      margin: 2,
      darkColor: '#000000',
      lightColor: '#ffffff',
      errorCorrectionLevel: 'M',
    });
    expect(svg).toContain('<svg');
  });

  it('analyzes word count, transforms text case, and paginates text to PDF', async () => {
    const stats = analyzeText('Hello world! ToolsFlash tools run locally.\n\nSecond paragraph.');
    expect(stats.words).toBe(8);
    expect(stats.paragraphs).toBe(2);
    expect(convertTextCase('hello world from toolsflash', 'title')).toBe(
      'Hello World From Toolsflash'
    );
    expect(convertTextCase('Hello World App', 'snake')).toBe('hello_world_app');
    expect(convertTextCase('hello_world_app', 'camel')).toBe('helloWorldApp');

    const longText = Array.from({ length: 110 }, (_, i) => `Line ${i + 1}: Pagination test.`).join(
      '\n'
    );
    const pdf = await textToPdfBytes(longText, { title: 'Notes', fontSize: 12 });
    expect(pdf.pageCount).toBeGreaterThan(1);
    expect(await getPdfPageCount(pdf.bytes)).toBe(pdf.pageCount);
  });
});

describe('Phase 2 Calculators (Finance & Everyday)', () => {
  it('computes percentage formulas accurately', () => {
    expect(percentOf(20, 150)).toBe(30);
    expect(whatPercentOf(45, 180)).toBe(25);
    expect(percentChange(100, 125)).toBe(25);
    expect(applyPercentDelta(200, 15, 'subtract')).toEqual({ delta: 30, finalValue: 170 });
  });

  it('computes chronological age accurately', () => {
    const age = calculateAge('2000-01-15', '2026-04-20');
    expect(age.years).toBe(26);
    expect(age.months).toBe(3);
    expect(age.days).toBe(5);
  });

  it('computes fixed-rate Loan EMI, extra payment savings, and CSV schedule', () => {
    const base = calculateLoanEmi({
      principal: 300000,
      annualInterestRate: 6,
      tenureMonths: 360,
    });
    expect(Math.round(base.monthlyEmi)).toBe(1799);
    expect(base.schedule).toHaveLength(360);
    expect(scheduleToCsv(base.schedule)).toContain('Month,Payment,Principal');

    const withExtra = calculateLoanEmi({
      principal: 300000,
      annualInterestRate: 6,
      tenureMonths: 360,
      extraMonthlyPayment: 200,
    });
    expect(withExtra.interestSaved).toBeGreaterThan(50000);
    expect(withExtra.monthsSaved).toBeGreaterThan(40);
  });

  it('computes BMI in metric & US imperial, currency & unit conversions', () => {
    const m = imperialToMetric(5, 10, 165);
    const bmi = calculateBmiMetric(m.weightKg, m.heightCm);
    expect(bmi.category).toBe('Normal Weight');

    expect(convertCurrencyAmount(100, 'USD', 'EUR', { USD: 1, EUR: 0.9 }).result).toBeCloseTo(90);
    expect(convertUnit(32, 'temperature', 'f', 'c')).toBeCloseTo(0);
    expect(convertUnit(212, 'temperature', 'f', 'c')).toBeCloseTo(100);
    expect(convertUnit(1, 'length', 'mi', 'km')).toBeCloseTo(1.609344, 4);
  });
});

describe('Phase 2 Developer Tools & Document Builders', () => {
  it('formats, minifies, and sorts JSON', () => {
    const res = formatJsonString('{"b":1,"a":2}', { indent: 2, sortKeys: true });
    expect(res.output.indexOf('"a"')).toBeLessThan(res.output.indexOf('"b"'));
    expect(res.stats.keys).toBe(2);
  });

  it('encodes & decodes UTF-8 Base64 including Unicode', () => {
    const sample = 'ToolsFlash ⚡ café 2026';
    const b64 = encodeBase64Utf8(sample, true);
    expect(decodeBase64Utf8(b64)).toBe(sample);
  });

  it('generates CSPRNG passwords with expected length and entropy', () => {
    const opts = {
      length: 20,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
      excludeAmbiguous: false,
    };
    const pwd = generateSecurePassword(opts);
    expect(pwd).toHaveLength(20);
    expect(calculateEntropyBits(opts).label).toBe('Very Strong');
  });

  it('generates valid Resume PDF and Invoice PDF bytes', async () => {
    const resumeBytes = await buildResumePdfBytes(DEFAULT_RESUME);
    expect(await getPdfPageCount(resumeBytes)).toBeGreaterThanOrEqual(1);

    const totals = calculateInvoiceTotals(
      [{ id: '1', description: 'Consulting', quantity: 2, rate: 500 }],
      10,
      10
    );
    expect(totals.subtotal).toBe(1000);
    expect(totals.discountAmount).toBe(100);
    expect(totals.taxAmount).toBe(90);
    expect(totals.grandTotal).toBe(990);

    const invBytes = await buildInvoicePdfBytes({
      invoiceNumber: 'INV-100',
      currencySymbol: '$',
      issueDate: '2026-04-01',
      dueDate: '2026-04-15',
      fromName: 'ToolsFlash LLC',
      fromDetails: 'Austin, TX',
      toName: 'Client Inc',
      toDetails: 'New York, NY',
      items: [{ id: '1', description: 'Design', quantity: 1, rate: 500 }],
      taxPercent: 8,
      discountPercent: 0,
      notes: 'Net 14',
    });
    expect(await getPdfPageCount(invBytes)).toBe(1);
  });
});

describe('Utility, Directus & Admin Auth', () => {
  it('formats bytes, sanitizes filenames, extracts TOC, and validates auth tokens', () => {
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(sanitizeFilename('My Report (Final).pdf')).toBe('my-report-final');
    const { html, toc } = processHtmlWithToc('<h2>First Step</h2><p>Hi</p><h3>Details</h3>');
    expect(toc).toHaveLength(2);
    expect(html).toContain('id="first-step"');
    expect(estimateReadingTime('<p>' + 'word '.repeat(450) + '</p>')).toBe(3);

    const hash = hashPassword('SuperSecretPass123!');
    expect(verifyPassword('SuperSecretPass123!', hash)).toBe(true);
    expect(verifyPassword('WrongPassword', hash)).toBe(false);

    const token = signSessionToken({
      userId: 1,
      email: 'admin@toolsflash.org',
      name: 'Admin',
      role: 'admin',
    });
    expect(verifySessionToken(token)?.role).toBe('admin');
    expect(verifySessionToken(`${token}x`)).toBeNull();
  });

  it('sanitizes unsafe blog HTML and enforces external rel=noopener noreferrer', () => {
    const dirty =
      '<h2>Safe Heading</h2><script>alert(1)</script><p onclick="evil()">Check <a href="https://example.com/docs">docs</a> and <a href="https://promo.example" data-sponsored="true">ad</a> and <a href="javascript:alert(1)">bad</a></p><img src="/images/blog/test.webp" alt="Test">';
    const clean = sanitizeBlogHtml(dirty);
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('onclick');
    expect(clean).not.toContain('javascript:');
    expect(clean).toContain('rel="noopener noreferrer"');
    expect(clean).toContain('rel="noopener noreferrer nofollow"');
    expect(clean).toContain('loading="lazy"');
  });

  it('generates and verifies RFC 6238 TOTP 2FA codes', () => {
    const secret = generateTotpSecret();
    const now = 1_700_000_000_000;
    const code = generateTotpCode(secret, now);
    expect(code).toMatch(/^\d{6}$/);
    expect(verifyTotpCode(secret, code, now)).toBe(true);
    expect(verifyTotpCode(secret, '000000', now)).toBe(false);
    expect(buildOtpAuthUri({ secret, email: 'owner@example.com' })).toContain('otpauth://totp/');
  });

  it('enforces SEO title/description limits, addendum template fields, schemas, and crawl-safe helpers', () => {
    const liveSlugs = new Set(LIVE_TOOL_CONFIGS.map((t) => t.slug));
    expect(LIVE_TOOL_CONFIGS.length).toBeGreaterThanOrEqual(45);
    expect(PLANNED_TOOL_CONFIGS.length).toBeGreaterThanOrEqual(35);
    expect(ALL_TOOL_CONFIGS.length).toBe(LIVE_TOOL_CONFIGS.length + PLANNED_TOOL_CONFIGS.length);

    for (const tool of ALL_TOOL_CONFIGS) {
      expect(tool.seoTitle.length, `${tool.slug} seoTitle`).toBeLessThanOrEqual(60);
      expect(tool.seoDescription.length, `${tool.slug} seoDescription`).toBeLessThanOrEqual(155);
      expect(tool.howTo.length, `${tool.slug} howTo count`).toBeGreaterThanOrEqual(3);
      expect(tool.howTo.length, `${tool.slug} howTo max`).toBeLessThanOrEqual(5);
      expect(tool.whyUse?.length ?? 0, `${tool.slug} whyUse count`).toBeGreaterThanOrEqual(3);
      expect(tool.tips?.length ?? 0, `${tool.slug} tips count`).toBeGreaterThanOrEqual(3);
      expect(tool.privacyNote?.length ?? 0, `${tool.slug} privacyNote`).toBeGreaterThan(30);
      expect(tool.limitations?.length ?? 0, `${tool.slug} limitations count`).toBeGreaterThanOrEqual(3);
      expect(tool.faq.length, `${tool.slug} faq count`).toBeGreaterThanOrEqual(4);
      expect(tool.faq.length, `${tool.slug} faq max`).toBeLessThanOrEqual(6);
      expect(tool.related.length, `${tool.slug} related min`).toBeGreaterThanOrEqual(3);
      expect(tool.related.length, `${tool.slug} related max`).toBeLessThanOrEqual(6);
      expect(tool.related.includes(tool.slug), `${tool.slug} self-related`).toBe(false);
      // Every related link must point strictly to a LIVE tool (zero links to planned pages)
      for (const rel of tool.related) {
        expect(liveSlugs.has(rel), `${tool.slug} related ${rel} must be LIVE`).toBe(true);
        expect(getToolConfigBySlug(rel)).toBeDefined();
      }
      const uniqueWords = [
        tool.intro,
        ...tool.howTo,
        ...(tool.whyUse ?? []),
        ...(tool.tips ?? []),
        tool.privacyNote ?? '',
        ...(tool.limitations ?? []),
        ...(tool.sections ?? []).flatMap((s) => [s.heading, s.body]),
        ...tool.faq.flatMap((q) => [q.q, q.a]),
      ]
        .join(' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
      expect(uniqueWords, `${tool.slug} unique words min`).toBeGreaterThanOrEqual(300);
      expect(uniqueWords, `${tool.slug} unique words max`).toBeLessThanOrEqual(600);
    }

    // Every live tool has a deterministic legacy flat URL -> /<category>/<slug> 301 redirect
    for (const tool of LIVE_TOOL_CONFIGS) {
      expect(getLegacyToolRedirect(`/${tool.slug}`)).toBe(getToolUrl(tool));
    }
    // Planned tools must NOT resolve as live or get legacy redirects
    for (const planned of PLANNED_TOOL_CONFIGS) {
      expect(getToolConfigBySlug(planned.slug)).toBeUndefined();
      expect(getLegacyToolRedirect(`/${planned.slug}`)).toBeNull();
    }

    // Accurate privacy disclosures for tools with optional external reference downloads
    const currencyCfg = getToolConfigBySlug('currency-converter')!;
    expect(currencyCfg.privacyNote?.toLowerCase()).toContain('open.er-api.com');
    const ocrCfg = getToolConfigBySlug('ocr-image-to-text')!;
    expect(ocrCfg.privacyNote?.toLowerCase()).toContain('language');

    const expectedCategories = [
      'PDF Tools',
      'Image Tools',
      'Video & Audio',
      'Text Tools',
      'Calculators',
      'Developer Tools',
      'File Tools',
    ];
    expect(Object.values(CATEGORIES).map((c) => c.name)).toEqual(expectedCategories);
    expect(new Set(Object.values(CATEGORIES).map((c) => c.longIntro)).size).toBe(7);

    // SMTP mailer helpers escape HTML safely and include contact fields
    expect(escapeEmailHtml('<script>"test"</script>')).toBe('&lt;script&gt;&quot;test&quot;&lt;/script&gt;');
    const mail = buildContactEmailBodies({
      name: 'Ali',
      email: 'ali@example.com',
      phone: '03125818173',
      topic: 'Bug Report',
      message: 'Hello <world>',
    });
    expect(mail.subject).toContain('Bug Report');
    expect(mail.text).toContain('03125818173');
    expect(mail.html).toContain('Hello &lt;world&gt;');
    expect(isSmtpConfigured({ host: '', port: 587, secure: false, user: '', pass: '', from: '', to: '', sendAutoReply: false })).toBe(false);
    expect(isSmtpConfigured({ host: 'smtp.gmail.com', port: 587, secure: false, user: 'azamwaseem44@gmail.com', pass: 'app-pass', from: 'ToolsFlash', to: 'azamwaseem44@gmail.com', sendAutoReply: false })).toBe(true);

    for (const cat of Object.values(CATEGORIES)) {
      expect(cat.seoTitle.length, `${cat.slug} seoTitle`).toBeLessThanOrEqual(60);
      expect(cat.seoDescription.length, `${cat.slug} seoDescription`).toBeLessThanOrEqual(155);
      const introWords = cat.longIntro.trim().split(/\s+/).length;
      expect(introWords, `${cat.slug} longIntro min`).toBeGreaterThanOrEqual(80);
      expect(introWords, `${cat.slug} longIntro max`).toBeLessThanOrEqual(150);
    }

    const orgSchema = buildOrganizationSchema();
    expect(orgSchema.description).toBe(SITE_MISSION);
    expect(orgSchema.slogan).toBe(SITE_TAGLINE);

    const webSchema = buildWebsiteSchema();
    expect(webSchema.description).toBe(SITE_MISSION);

    const itemList = buildItemListSchema({
      name: 'PDF Tools',
      description: CATEGORIES.pdf.description,
      url: '/pdf-tools',
      items: [{ name: 'Merge PDF', url: '/merge-pdf' }],
    });
    expect(itemList['@type']).toBe('ItemList');
    expect(Array.isArray(itemList.itemListElement)).toBe(true);

    expect(hasNonIndexableFeedParams(new URL('https://toolsflash.org/blog'))).toBe(false);
    expect(hasNonIndexableFeedParams(new URL('https://toolsflash.org/blog?sort=popular'))).toBe(true);
    expect(hasNonIndexableFeedParams(new URL('https://toolsflash.org/blog?filter=pdf'))).toBe(true);

    const multi = buildMultiRatioImageUrls('/images/blog/merge-pdf-files-privately-in-browser.webp');
    expect(multi).toHaveLength(3);
    expect(multi[1]).toContain('-4x3.webp');
    expect(multi[2]).toContain('-1x1.webp');
    const srcSet = buildCoverSrcSet('/images/blog/merge-pdf-files-privately-in-browser.webp');
    expect(srcSet).toContain('480w');
    expect(srcSet).toContain('/images/blog/merge-pdf-files-privately-in-browser.webp 1200w');
    expect(srcSet).not.toContain('-1200w.webp');
  });

  it('enforces Part 0 & Part 1 policy compliance (no Video Downloader, no banned words in tagline/mission, no risky slugs)', () => {
    const slugs = new Set(ALL_TOOL_CONFIGS.map((t) => t.slug));
    for (const disallowed of [
      'video-downloader',
      'youtube-downloader',
      'tiktok-downloader',
      'instagram-downloader',
      'temp-mail',
      'url-shortener',
      'ai-image-generator',
      'voice-to-text',
      'ai-text-summarizer',
    ]) {
      expect(slugs.has(disallowed), `disallowed slug ${disallowed}`).toBe(false);
    }

    // Tagline & mission contain no banned category words or counts
    expect(SITE_TAGLINE).toBe('Everyday tools, one place.');
    expect(SITE_TAGLINE.toLowerCase()).not.toMatch(/\b(pdf|image|text)\b/);
    expect(SITE_MISSION.toLowerCase()).not.toMatch(/\b(pdf|image|text)\b/);
    expect(SITE_MISSION).not.toMatch(/\b\d+\+?\s*tools\b/i);

    // No YouTube/TikTok/Instagram wording in any tool config
    for (const tool of ALL_TOOL_CONFIGS) {
      const serialized = JSON.stringify(tool).toLowerCase();
      expect(serialized, `${tool.slug} banned social wording`).not.toMatch(
        /\b(youtube|tiktok|instagram|video downloader)\b/
      );
    }
  });
});

describe('Directus CMS Integration & Graceful Degradation', () => {
  const originalEnv = {
    BLOG_SOURCE: process.env.BLOG_SOURCE,
    DATABASE_URL: process.env.DATABASE_URL,
    DIRECTUS_URL: process.env.DIRECTUS_URL,
    PUBLIC_DIRECTUS_URL: process.env.PUBLIC_DIRECTUS_URL,
    DIRECTUS_TOKEN: process.env.DIRECTUS_TOKEN,
    PREVIEW_TOKEN: process.env.PREVIEW_TOKEN,
  };

  afterEach(() => {
    vi.unstubAllGlobals();
    resetDirectusBackoff();
    for (const [key, val] of Object.entries(originalEnv)) {
      if (val === undefined) delete process.env[key];
      else process.env[key] = val;
    }
  });

  it('returns clean empty blog state without touching SQLite when DIRECTUS_URL is unset', async () => {
    delete process.env.BLOG_SOURCE;
    delete process.env.DATABASE_URL;
    delete process.env.DIRECTUS_URL;
    delete process.env.DIRECTUS_TOKEN;

    const feed = await getPublishedPosts({ page: 1, pageSize: 9 });
    expect(feed.posts).toEqual([]);
    expect(feed.total).toBe(0);
    expect(feed.source).toBe('directus');
    expect(await getPostBySlug('any-slug')).toBeNull();
    expect(await getBlogCategories()).toEqual([]);
    expect(await getBlogAuthors()).toEqual([]);
  });

  it('fetches published posts with categories, authors, and server-side Bearer token from Directus', async () => {
    process.env.DIRECTUS_URL = 'http://127.0.0.1:8055';
    process.env.PUBLIC_DIRECTUS_URL = 'https://admin.toolsflash.org';
    process.env.DIRECTUS_TOKEN = 'server-secret-token';

    const calls: { url: string; headers: Record<string, string> }[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL, init?: RequestInit) => {
        const url = String(input);
        calls.push({ url, headers: (init?.headers as Record<string, string>) || {} });
        return new Response(
          JSON.stringify({
            data: [
              {
                id: 42,
                title: 'How to Merge PDFs Privately',
                slug: 'merge-pdfs-privately',
                excerpt: 'Combine PDF files locally in your browser.',
                content: '<h2>Step 1</h2><p>Select your files.</p>',
                cover_image: 'asset-uuid-123',
                status: 'published',
                publish_date: '2026-12-01T00:00:00.000Z',
                category: { id: 1, name: 'PDF Guides', slug: 'pdf-guides' },
                author: { id: 2, name: 'ToolsFlash Editorial', slug: 'toolsflash-editorial' },
                tags: ['pdf', 'privacy'],
              },
            ],
            meta: { filter_count: 1 },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      })
    );

    const feed = await getPublishedPosts({ page: 1, pageSize: 9, categorySlug: 'pdf-guides' });
    expect(feed.source).toBe('directus');
    expect(feed.total).toBe(1);
    expect(feed.posts).toHaveLength(1);
    expect(feed.posts[0].category?.slug).toBe('pdf-guides');
    expect(feed.posts[0].author?.slug).toBe('toolsflash-editorial');
    expect(feed.posts[0].cover_image_url).toBe(
      'https://admin.toolsflash.org/assets/asset-uuid-123?format=webp&width=1200'
    );
    expect(calls[0].url).toContain('filter%5Bstatus%5D%5B_eq%5D=published');
    expect(calls[0].url).toContain('filter%5Bcategory%5D%5Bslug%5D%5B_eq%5D=pdf-guides');
    expect(calls[0].url).toContain('fields=*%2Ccategory.*%2Cauthor.*');
    expect(calls[0].headers.Authorization).toBe('Bearer server-secret-token');
  });

  it('degrades gracefully when Directus is unreachable', async () => {
    process.env.DIRECTUS_URL = 'http://127.0.0.1:8055';
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('ECONNREFUSED');
      })
    );

    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const feed = await getPublishedPosts({ page: 1, pageSize: 9 });
    expect(feed.posts).toEqual([]);
    expect(feed.total).toBe(0);
    expect(feed.source).toBe('directus');
    warnSpy.mockRestore();
  });

  it('validates PREVIEW_TOKEN before loading draft posts from Directus', async () => {
    process.env.DIRECTUS_URL = 'http://127.0.0.1:8055';
    process.env.PREVIEW_TOKEN = 'expected-preview-secret';

    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          data: [
            {
              id: 7,
              title: 'Draft Guide',
              slug: 'draft-guide',
              excerpt: 'Draft excerpt',
              content: '<p>Draft body</p>',
              status: 'draft',
              publish_date: '2026-12-10T00:00:00.000Z',
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );
    vi.stubGlobal('fetch', fetchMock);

    expect(await getPostPreviewBySlug('draft-guide', 'wrong-token')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();

    const draft = await getPostPreviewBySlug('draft-guide', 'expected-preview-secret');
    expect(draft?.slug).toBe('draft-guide');
    expect(draft?.status).toBe('draft');
  });
});
