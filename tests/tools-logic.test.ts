import { describe, expect, it } from 'vitest';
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
import { estimateReadingTime, processHtmlWithToc } from '@/lib/directus';
import { formatBytes, sanitizeFilename } from '@/lib/download';
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from '@/lib/server/auth';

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
    const pdf = textToPdfBytes(longText, { title: 'Notes', fontSize: 12 });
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
    const resumeBytes = buildResumePdfBytes(DEFAULT_RESUME);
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

    const invBytes = buildInvoicePdfBytes({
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
});
