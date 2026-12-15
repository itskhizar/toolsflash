import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import {
  findPrimaryTool,
  isWithinCampaignWindow,
  loadAutomationConfig,
} from '../automation/config';
import { generateBrandedCoverWebp } from '../automation/coverImage';
import {
  buildArticleJsonLd,
  ensureYmylDisclaimer,
  evaluateArticlePolicy,
  type GeneratedArticleDraft,
} from '../automation/policyGuard';
import { buildCalendarSlots } from '../automation/seedCalendar';

function createCompliantDraft(): GeneratedArticleDraft {
  const repeatedDetail = Array.from({ length: 18 }, (_, i) =>
    `<p>Step detail ${i + 1}: Calculating monthly principal and interest locally in your browser keeps personal mortgage numbers, loan terms, and amortization schedules strictly private on Windows, Mac, iPhone, and Android without ever transmitting records to a remote server.</p>`
  ).join('\n');

  return {
    title: 'Loan & EMI Calculator Guide: How Monthly Interest Works',
    slug: 'loan-emi-calculator-guide-monthly-interest',
    excerpt:
      'Learn how monthly EMI, amortization schedules, and interest rates work using a private browser loan calculator.',
    seoTitle: 'Loan & EMI Calculator Guide: Interest Explained | ToolsFlash',
    seoDescription:
      'Calculate monthly loan EMIs, compare amortization tables, and lower total interest privately in your browser with zero signups or uploads.',
    primaryKeyword: 'loan emi calculator',
    secondaryKeywords: ['monthly interest', 'amortization schedule', 'principal balance'],
    tags: ['loan', 'emi', 'calculator', 'finance', 'amortization'],
    relatedToolSlug: 'loan-emi-calculator',
    categorySlug: 'productivity',
    coverAlt: 'ToolsFlash Loan and EMI Calculator guide cover image showing browser privacy badge',
    coverCaption: 'Calculate fixed-rate EMI schedules directly in your browser.',
    contentHtml: `
      <p><strong>Quick answer:</strong> Use the free <a href="/calculators/loan-emi-calculator">ToolsFlash Loan &amp; EMI Calculator</a> to calculate your exact monthly payment, total interest cost, and full amortization schedule locally in seconds with zero signups.</p>
      <h2>How Loan EMI Amortization Works</h2>
      <p>Every fixed-rate EMI splits into interest on the remaining principal and principal repayment. Early payments carry more interest, while later payments accelerate equity.</p>
      <table>
        <thead><tr><th>Term</th><th>Monthly EMI</th><th>Total Interest</th></tr></thead>
        <tbody><tr><td>3 Years</td><td>Higher</td><td>Lower</td></tr><tr><td>5 Years</td><td>Lower</td><td>Higher</td></tr></tbody>
      </table>
      <h2>Step-by-Step: Calculate Your EMI Privately</h2>
      <ol>
        <li>Open the <a href="/calculators/loan-emi-calculator">Loan &amp; EMI Calculator</a>.</li>
        <li>Enter your loan amount, annual interest rate, and tenure.</li>
        <li>Review the principal-versus-interest chart and download the CSV schedule.</li>
        <li>Compare monthly take-home pay with <a href="/calculators/salary-to-hourly-calculator">Salary to Hourly Calculator</a> or convert CSV exports via <a href="/file-tools/csv-to-excel">CSV to Excel</a>.</li>
      </ol>
      <h2>Privacy &amp; Honest Browser Limits</h2>
      <p>All amortization formulas run in Pure TypeScript inside your browser memory. Note that bank origination fees or variable rate resets may differ from standard fixed-rate estimates.</p>
      ${repeatedDetail}
    `,
    faqs: [
      {
        question: 'How is monthly loan EMI calculated?',
        answer: 'Standard fixed-rate EMI uses the formula P × r × (1 + r)^n / ((1 + r)^n − 1) where P is principal, r is monthly rate, and n is months.',
      },
      {
        question: 'Does a longer tenure reduce total interest?',
        answer: 'No. Extending loan tenure lowers your monthly payment but increases total interest paid over the life of the loan.',
      },
      {
        question: 'Is my loan data uploaded to ToolsFlash servers?',
        answer: 'No. All calculations happen locally in your web browser with zero server uploads or tracking.',
      },
      {
        question: 'Can I export the amortization table to Excel?',
        answer: 'Yes. Download the CSV schedule and convert it into a formatted .xlsx workbook with ToolsFlash CSV to Excel.',
      },
    ],
    howToSteps: [
      'Open the ToolsFlash Loan & EMI Calculator.',
      'Enter principal amount, annual interest rate, and tenure.',
      'Inspect monthly EMI and total interest breakdown.',
      'Export the full amortization table as CSV.',
    ],
    pinterestTitle: 'Loan & EMI Calculator: How Monthly Interest & Principal Are Calculated',
    pinterestDescription: 'Calculate car, home, or personal loan EMIs free in your browser. #LoanCalculator #PersonalFinance',
    pinterestOverlay: 'LOWER YOUR LOAN INTEREST • How EMI Amortization Works • Free Instant Calculator',
    pinterestBoard: 'Personal Finance & Smart Calculators',
  };
}

describe('ToolsFlash Blog Automation Engine', () => {
  it('builds an alternate-day 6:30 PM PKT schedule capped through Jan 4, 2027', () => {
    const dec15 = new Date('2026-12-15T05:00:00Z'); // 10:00 AM PKT on Dec 15, 2026
    const slots = buildCalendarSlots(dec15, '2027-01-04');

    expect(slots.length).toBe(10);
    expect(slots[0].startIso).toBe('2026-12-16T18:30:00+05:00');
    expect(slots[1].startIso).toBe('2026-12-18T18:30:00+05:00');
    expect(slots[slots.length - 1].startIso).toBe('2027-01-03T18:30:00+05:00');

    // Verify 1-day gap (48h between consecutive slots)
    for (let i = 1; i < slots.length; i++) {
      const diffHours =
        (new Date(slots[i].startIso).getTime() - new Date(slots[i - 1].startIso).getTime()) /
        (1000 * 60 * 60);
      expect(diffHours).toBe(48);
    }
  });

  it('enforces campaign end date window cleanly', () => {
    expect(isWithinCampaignWindow(new Date('2027-01-04T18:00:00+05:00'), '2027-01-04')).toBe(true);
    expect(isWithinCampaignWindow(new Date('2027-01-05T00:05:00+05:00'), '2027-01-04')).toBe(false);
  });

  it('resolves canonical ToolsFlash tool URLs accurately', () => {
    expect(findPrimaryTool('How to Convert CSV to Excel (.xlsx)').url).toBe('/file-tools/csv-to-excel');
    expect(findPrimaryTool('ATS Resume Format Guide').url).toBe('/pdf-tools/resume-builder');
    expect(findPrimaryTool('JSON Formatter & Validator Guide').url).toBe('/developer-tools/json-formatter');
  });

  it('passes policy guard for a compliant SEO/GEO/AdSense draft and appends YMYL disclaimer', () => {
    const config = { ...loadAutomationConfig(), requestedPostStatus: 'published' as const, minSeoScore: 80 };
    const draft = ensureYmylDisclaimer(createCompliantDraft());
    expect(draft.contentHtml).toContain('general informational and educational estimates only');

    const result = evaluateArticlePolicy({
      article: draft,
      config,
      existingBlogSlugs: ['how-to-compress-pdf-without-losing-quality'],
      cannibalizationWarnings: [],
      lastPublishedAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
    });

    expect(result.blockingIssues).toEqual([]);
    expect(result.passed).toBe(true);
    expect(result.canAutoPublish).toBe(true);
  });

  it('blocks AdSense policy violations and cadence bursts', () => {
    const config = { ...loadAutomationConfig(), requestedPostStatus: 'published' as const };
    const badDraft = createCompliantDraft();
    badDraft.contentHtml += '<p>Click ads to get guaranteed approval and risk-free return!</p>';

    const result = evaluateArticlePolicy({
      article: badDraft,
      config,
      existingBlogSlugs: [],
      cannibalizationWarnings: [],
      lastPublishedAt: new Date(Date.now() - 5 * 60 * 60 * 1000), // only 5h ago
    });

    expect(result.passed).toBe(false);
    expect(result.canAutoPublish).toBe(false);
    expect(result.blockingIssues.some((m) => m.includes('Cadence safety guard'))).toBe(true);
    expect(result.blockingIssues.some((m) => m.includes('AdSense'))).toBe(true);
  });

  it('builds valid Article + HowTo + FAQPage JSON-LD graph', () => {
    const draft = createCompliantDraft();
    const jsonLd = buildArticleJsonLd({
      siteUrl: 'https://toolsflash.org',
      article: draft,
      imageUrl: 'https://toolsflash.org/images/blog/loan-emi.webp',
      publishDateIso: '2026-12-16T13:30:00.000Z',
    }) as { '@graph': Array<{ '@type': string }> };

    const types = jsonLd['@graph'].map((node) => node['@type']);
    expect(types).toEqual(['Article', 'HowTo', 'FAQPage']);
  });

  it('generates valid 1200x630 WebP cover and 1000x1500 Pinterest Pin graphic via Sharp', async () => {
    const assets = await generateBrandedCoverWebp({
      slug: 'test-loan-emi',
      title: 'Loan & EMI Calculator Guide (2026)',
      categoryLabel: 'Calculators',
      toolName: 'Loan & EMI Calculator',
      pinterestOverlay: 'LOWER YOUR LOAN INTEREST • How EMI Works • Free Tool',
      saveToPublicDir: false,
      includePinterestGraphic: true,
    });

    const coverMeta = await sharp(assets.buffer).metadata();
    expect(coverMeta.format).toBe('webp');
    expect(coverMeta.width).toBe(1200);
    expect(coverMeta.height).toBe(630);

    expect(assets.pinterestBuffer).toBeDefined();
    const pinMeta = await sharp(assets.pinterestBuffer!).metadata();
    expect(pinMeta.format).toBe('webp');
    expect(pinMeta.width).toBe(1000);
    expect(pinMeta.height).toBe(1500);
  });
});
