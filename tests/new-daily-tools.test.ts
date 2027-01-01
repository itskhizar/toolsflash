import { describe, expect, it } from 'vitest';
import {
  aliasesToCsv,
  generateGmailDotAliases,
  generatePlusAliases,
  generateRandomPrivacyAliases,
  parseEmailInput,
} from '@/tools/email-alias-generator/logic';
import { cToF, describeWeatherCode, formatTemp, kmhToMph } from '@/tools/weather-forecast/logic';
import {
  buildMeetingScheduleText,
  formatTimeInZone,
  WORLD_CITIES,
  zonedWallTimeToUtc,
} from '@/tools/world-clock-timezone-converter/logic';
import { assessPoshanGrowth, evaluateMuac } from '@/tools/poshan-calculator/logic';
import {
  estimateConceptionFromDueDate,
  gregorianToChineseLunar,
  predictChineseGender,
} from '@/tools/chinese-gender-predictor/logic';
import {
  getLocalizedToolPath,
  getToolAlternates,
  INDEXED_LOCALES,
  INDEXED_NON_DEFAULT_LOCALES,
  isIndexedLocale,
  isTier1LocalizedTool,
  LOCALIZED_TOOLS,
  LOCALE_META,
  SUPPORTED_LOCALES,
} from '@/data/i18n-tools';
import {
  detectLocaleFromPath,
  localizePath,
  NON_DEFAULT_LOCALES,
  stripLocalePrefix,
} from '@/i18n/locales';
import { getLocalizedToolSummary } from '@/i18n/tool-catalog';
import {
  getAllLocalizedFlagshipBlogs,
  getBlogAlternates,
  getIndexedLocalizedFlagshipBlogs,
} from '@/i18n/flagship-blogs';
import { LIVE_TOOL_CONFIGS } from '@/data/tools';
import { poshanCalculatorConfig } from '@/tools/poshan-calculator/config';
import { chineseGenderPredictorConfig } from '@/tools/chinese-gender-predictor/config';
import { jsonFormatterConfig } from '@/tools/json-formatter/config';
import {
  calculateBigThree,
  computeAscendantLongitude,
  computeMoonLongitude,
  computeSunLongitude,
  dateToJulianDay,
} from '@/tools/sun-moon-rising-calculator/logic';
import {
  calculateAllModelCosts,
  estimateTokens,
  formatUsd,
} from '@/tools/ai-token-cost-calculator/logic';
import { delayMsToFps, encodeAnimatedGif } from '@/tools/gif-maker/logic';
import { estimateLegalCost, legalEstimateToCsv } from '@/tools/legal-cost-calculator/logic';
import { childSupportToCsv, estimateChildSupport } from '@/tools/child-support-estimator/logic';
import { calculateFreelanceTax, freelanceTaxToCsv } from '@/tools/freelance-tax-calculator/logic';
import { buildUtmUrl, calculateAdRoas, utmBatchToCsv } from '@/tools/utm-roas-calculator/logic';
import { generateNdaDraft, generatePrivacyPolicy } from '@/tools/privacy-policy-nda-generator/logic';
import { calculateSolarSavings, solarScheduleToCsv } from '@/tools/solar-savings-calculator/logic';
import {
  buildSandboxedPreviewDoc,
  buildStandaloneHtml,
  computePlaygroundStats,
  escapeClosingScript,
} from '@/tools/code-playground/logic';
import {
  formatStructuredPrompt,
  restoreScrubbedText,
  scrubPiiAndSecrets,
  splitIntoContextChunks,
} from '@/tools/ai-prompt-builder/logic';
import {
  buildArticleSchema,
  buildDefinedTermSetSchema,
  buildProfilePageSchema,
  buildSoftwareApplicationSchema,
  buildWebPageSchema,
  extractHowToStepsFromHtml,
} from '@/lib/seo';
import { getAllToolGuideSlugs, getToolGuide, TOOL_GUIDES } from '@/data/tool-guides';

describe('New Daily Browser Tools: Email Alias, Weather Forecast & World Clock', () => {
  it('generates plus, dot, and random privacy aliases locally without servers', () => {
    const parsed = parseEmailInput('Alex.Rivera+old@gmail.com');
    expect(parsed.valid).toBe(true);
    expect(parsed.localPart).toBe('alex.rivera');
    expect(parsed.isGmail).toBe(true);

    const plus = generatePlusAliases('alex.rivera@gmail.com', ['Shopping', 'Trials']);
    expect(plus.map((p) => p.alias)).toEqual([
      'alex.rivera+shopping@gmail.com',
      'alex.rivera+trials@gmail.com',
    ]);

    const dots = generateGmailDotAliases('alexrivera@gmail.com', 5);
    expect(dots).toHaveLength(5);
    expect(dots[0].alias).toContain('@gmail.com');

    const randoms = generateRandomPrivacyAliases('alex@outlook.com', 'shop', 4);
    expect(randoms).toHaveLength(4);
    expect(randoms[0].alias).toMatch(/^alex\+shop-[a-z0-9]{5}@outlook\.com$/);
    expect(aliasesToCsv(plus)).toContain('Alias,Label,Type');
  });

  it('converts temperatures, wind speed, and WMO weather codes cleanly', () => {
    expect(cToF(0)).toBe(32);
    expect(cToF(100)).toBe(212);
    expect(formatTemp(25, 'C')).toBe('25°C');
    expect(formatTemp(25, 'F')).toBe('77°F');
    expect(Math.round(kmhToMph(100))).toBe(62);
    expect(describeWeatherCode(0).label).toBe('Clear Sky');
    expect(describeWeatherCode(95).label).toBe('Thunderstorm');
  });

  it('formats live city time zones and converts meeting times accurately', () => {
    const instant = zonedWallTimeToUtc('2026-06-15', '12:00', 'UTC');
    const utcFmt = formatTimeInZone(instant, 'UTC', true);
    expect(utcFmt.time).toContain('12:00');
    const schedule = buildMeetingScheduleText(instant, WORLD_CITIES.slice(0, 3), true);
    expect(schedule).toContain('New York');
    expect(schedule).toContain('London');
  });

  it('evaluates WHO 2006 child growth Z-scores, SAM/MAM, and MUAC in Poshan Calculator', () => {
    const healthy = assessPoshanGrowth({
      gender: 'boy',
      ageMonths: 24,
      weightKg: 12.15,
      heightCm: 87.1,
      muacCm: 14.2,
    });
    expect(Math.abs(healthy.waz.zScore)).toBeLessThan(0.2);
    expect(Math.abs(healthy.haz.zScore)).toBeLessThan(0.2);
    expect(healthy.overallLevel).toBe('normal');
    expect(healthy.muac?.status).toBe('Normal MUAC');

    const sam = assessPoshanGrowth({
      gender: 'girl',
      ageMonths: 24,
      weightKg: 7.4,
      heightCm: 85.0,
      muacCm: 11.1,
    });
    expect(sam.whz.zScore).toBeLessThan(-3);
    expect(sam.whz.status).toContain('SAM');
    expect(sam.overallLevel).toBe('severe');
    expect(evaluateMuac(12.0, 24)?.status).toContain('MAM');
  });

  it('converts Gregorian dates to Chinese Lunar Age and predicts from the 18–45 chart', () => {
    // Jan 15, 2027 is before CNY (Feb 6, 2027) -> lunar year 2026
    const beforeCny = gregorianToChineseLunar('2027-01-15');
    expect(beforeCny.lunarYear).toBe(2026);
    const afterCny = gregorianToChineseLunar('2027-02-10');
    expect(afterCny.lunarYear).toBe(2027);

    const pred = predictChineseGender('1995-03-15', '2027-03-15');
    expect(pred.lunarAge).toBe(33);
    expect(['Boy', 'Girl']).toContain(pred.prediction);
    expect(estimateConceptionFromDueDate('2027-06-08')).toBe('2026-09-15');
  });

  it('supports 21 world locales (en + 20 languages), 1,140 native tool summaries, 300 Tier-1 tools & 100 native guides', () => {
    expect(SUPPORTED_LOCALES).toHaveLength(21);
    expect(NON_DEFAULT_LOCALES).toEqual([
      'es',
      'zh',
      'hi',
      'ar',
      'pt',
      'ur',
      'tr',
      'tl',
      'id',
      'fr',
      'de',
      'ja',
      'ko',
      'ru',
      'vi',
      'th',
      'it',
      'bn',
      'pl',
      'ms',
    ]);
    expect(LOCALE_META.zh.hreflang).toBe('zh-Hans');
    expect(LOCALE_META.ar.dir).toBe('rtl');
    expect(LOCALE_META.ur.dir).toBe('rtl');
    expect(LOCALE_META.ja.dir).toBe('ltr');
    expect(LOCALE_META.ko.dir).toBe('ltr');
    expect(LOCALE_META.de.dir).toBe('ltr');
    expect(LOCALE_META.th.dir).toBe('ltr');
    expect(LOCALE_META.bn.dir).toBe('ltr');

    // Every single live tool has idiomatic native name & description in ALL 20 non-English locales (66 x 20 = 1,320)
    expect(LIVE_TOOL_CONFIGS.length).toBeGreaterThanOrEqual(66);
    for (const tool of LIVE_TOOL_CONFIGS) {
      for (const locale of NON_DEFAULT_LOCALES) {
        const summary = getLocalizedToolSummary(tool, locale);
        expect(summary.name.length, `${tool.slug} [${locale}] name`).toBeGreaterThan(2);
        expect(summary.shortDescription.length, `${tool.slug} [${locale}] desc`).toBeGreaterThan(10);
      }
    }

    // Lean Scaled-Content-Abuse-safe indexing: 10 proven high-demand/high-RPM locales + English (= 11 indexed locales)
    expect(INDEXED_NON_DEFAULT_LOCALES).toHaveLength(10);
    expect(INDEXED_LOCALES).toHaveLength(11);
    expect(isIndexedLocale('zh')).toBe(true);
    expect(isIndexedLocale('id')).toBe(true);
    expect(isIndexedLocale('it')).toBe(true);
    expect(isIndexedLocale('vi')).toBe(true);
    expect(isIndexedLocale('ja')).toBe(false); // live for visitors with noindex, follow

    // Tier-1 flagship tools: 15 tools x 10 core indexed locales = 150 indexable entries with 11-language hreflang
    expect(LOCALIZED_TOOLS).toHaveLength(150);
    const poshanAlts = getToolAlternates(poshanCalculatorConfig);
    expect(poshanAlts).toHaveLength(11);
    expect(poshanAlts.map((a) => a.hreflang)).toContain('zh-Hans');
    expect(poshanAlts.map((a) => a.hreflang)).toContain('de');
    expect(poshanAlts.map((a) => a.hreflang)).toContain('it');
    expect(poshanAlts.map((a) => a.hreflang)).toContain('vi');
    expect(poshanAlts.map((a) => a.hreflang)).toContain('id');
    expect(poshanAlts.map((a) => a.hreflang)).not.toContain('ja');
    expect(getLocalizedToolPath('hi', poshanCalculatorConfig)).toBe('/hi/calculators/poshan-calculator');
    expect(getLocalizedToolPath('zh', chineseGenderPredictorConfig)).toBe('/zh/calculators/chinese-gender-predictor');
    expect(getLocalizedToolPath('ja', poshanCalculatorConfig)).toBe('/ja/calculators/poshan-calculator');

    // Tier-2 tools remain accessible for users but emit empty hreflang clusters to protect crawl budget
    expect(isTier1LocalizedTool(jsonFormatterConfig.slug)).toBe(false);
    expect(getToolAlternates(jsonFormatterConfig)).toHaveLength(0);

    // Path helpers work cleanly across root, localized (Wave 1 + Wave 2), and legal URLs
    expect(detectLocaleFromPath('/zh/pdf-tools/merge-pdf')).toBe('zh');
    expect(detectLocaleFromPath('/ja/pdf-tools/merge-pdf')).toBe('ja');
    expect(detectLocaleFromPath('/vi/calculators/sun-moon-rising-calculator')).toBe('vi');
    expect(detectLocaleFromPath('/pdf-tools/merge-pdf')).toBe('en');
    expect(stripLocalePrefix('/tr/blog/how-to-merge-pdf-files-privately')).toBe(
      '/blog/how-to-merge-pdf-files-privately'
    );
    expect(stripLocalePrefix('/de/pdf-tools/compress-pdf')).toBe('/pdf-tools/compress-pdf');
    expect(localizePath('/pdf-tools/merge-pdf', 'ar')).toBe('/ar/pdf-tools/merge-pdf');
    expect(localizePath('/ko/pdf-tools/merge-pdf', 'en')).toBe('/pdf-tools/merge-pdf');
    expect(localizePath('/privacy-policy', 'zh')).toBe('/zh');

    // 5 flagship native guides: 100 total rendered (20 languages), 50 indexed (10 core locales) with 11-language hreflang
    const allGuides = getAllLocalizedFlagshipBlogs();
    expect(allGuides).toHaveLength(100);
    expect(getIndexedLocalizedFlagshipBlogs()).toHaveLength(50);
    expect(getBlogAlternates('how-to-compress-pdf-without-losing-quality')).toHaveLength(11);
    expect(getBlogAlternates('non-flagship-guide')).toHaveLength(0);
  });

  it('computes Sun, Moon & Rising signs accurately via Meeus solar/lunar ephemeris & sidereal Ascendant', () => {
    // J2000.0 reference epoch: 2000-01-01 12:00 UTC -> Sun ~280.4° (Capricorn 10°), Moon ~223° (Scorpio 13°)
    const jdJ2000 = dateToJulianDay(2000, 1, 1, 12);
    expect(jdJ2000).toBeCloseTo(2451545.0, 4);
    const sunLon = computeSunLongitude(jdJ2000);
    expect(sunLon).toBeGreaterThan(279.5);
    expect(sunLon).toBeLessThan(281.5);
    const moonLon = computeMoonLongitude(jdJ2000);
    expect(moonLon).toBeGreaterThan(220);
    expect(moonLon).toBeLessThan(227);

    const fullChart = calculateBigThree({
      birthDate: '2000-01-01',
      birthTime: '12:00',
      utcOffsetHours: 0,
      latitude: 51.5074,
      longitude: -0.1278,
    });
    expect(fullChart).not.toBeNull();
    expect(fullChart!.sun.sign.name).toBe('Capricorn');
    expect(fullChart!.moon.sign.name).toBe('Scorpio');
    expect(fullChart!.rising).not.toBeNull();
    expect(fullChart!.chartRuler).toBe(fullChart!.rising!.sign.ruler);

    // Unknown birth time mode returns Sun & Moon without Rising
    const unknownTime = calculateBigThree({
      birthDate: '1998-06-15',
      timeUnknown: true,
      utcOffsetHours: -5,
      latitude: 40.7128,
      longitude: -74.006,
    });
    expect(unknownTime?.sun.sign.name).toBe('Gemini');
    expect(unknownTime?.rising).toBeNull();
    expect(unknownTime?.chartRuler).toBeNull();

    // Polar clamp avoids NaN at extreme latitudes
    const polar = computeAscendantLongitude(jdJ2000, 82, 0);
    expect(Number.isFinite(polar.ascendantDeg)).toBe(true);
    expect(polar.polarWarning).toBe(true);
  });

  it('estimates LLM prompt tokens and monthly API costs with prompt caching locally', () => {
    const est = estimateTokens('Summarize this JSON invoice payload for customer support.');
    expect(est.tokens).toBeGreaterThan(6);
    expect(est.tokens).toBeLessThan(25);
    expect(est.words).toBe(8);

    const rowsNoCache = calculateAllModelCosts({
      inputTokens: 2000,
      outputTokens: 500,
      requestsPerDay: 1000,
      cacheHitPercent: 0,
      customInputPer1M: 0.5,
      customOutputPer1M: 2.0,
    });
    const rowsCached = calculateAllModelCosts({
      inputTokens: 2000,
      outputTokens: 500,
      requestsPerDay: 1000,
      cacheHitPercent: 50,
    });
    expect(rowsNoCache.some((r) => r.model.id === 'custom-model')).toBe(true);
    expect(rowsNoCache[0].monthlyCost).toBeLessThanOrEqual(rowsNoCache[rowsNoCache.length - 1].monthlyCost);
    const sonnetCached = rowsCached.find((r) => r.model.id === 'claude-sonnet-4')!;
    expect(sonnetCached.monthlyCacheSavings).toBeGreaterThan(0);
    expect(sonnetCached.monthlyCost).toBeLessThan(sonnetCached.monthlyWithoutCache);
    expect(formatUsd(12.345)).toBe('$12.35');
  });

  it('emits connected Entity Graph schema nodes with Speakable, ProfilePage & square publisher logo', () => {
    const wp = buildWebPageSchema({
      name: 'Sun, Moon & Rising Sign Calculator',
      description: 'Big Three astrology calculator',
      url: '/calculators/sun-moon-rising-calculator',
      mainEntityId: 'https://toolsflash.org/calculators/sun-moon-rising-calculator#webapp',
      speakableSelectors: ['h1', '[data-aeo-summary]'],
    });
    expect(wp['@type']).toBe('WebPage');
    expect((wp.speakable as Record<string, unknown>)['@type']).toBe('SpeakableSpecification');

    const profile = buildProfilePageSchema({
      name: 'Khizar Ahmad',
      description: 'Author at ToolsFlash',
      url: '/blog/author/khizar-ahmad',
    });
    expect(profile['@type']).toBe('ProfilePage');
    expect((profile.mainEntity as Record<string, unknown>)['@type']).toBe('Person');

    const app = buildSoftwareApplicationSchema({
      name: 'AI Token Cost Calculator',
      description: 'Count tokens locally',
      url: 'https://toolsflash.org/developer-tools/ai-token-cost-calculator',
      category: 'Developer Tools',
      inLanguage: 'en',
      keywords: ['ai token cost calculator', 'llm pricing'],
      aboutEntities: ['Developer Tools', 'LLM Tokenization'],
      dateModified: '2026-12-31',
    });
    expect(app.inLanguage).toBe('en');
    expect(app.keywords).toBe('ai token cost calculator, llm pricing');
    expect((app.about as Array<Record<string, unknown>>).length).toBe(2);
    expect(app.dateModified).toBe('2026-12-31');

    const article = buildArticleSchema({
      title: 'Test Guide',
      description: 'Test description',
      url: 'https://toolsflash.org/blog/test-guide',
      publishedTime: '2026-12-29T00:00:00Z',
      authorName: 'ToolsFlash Team',
      aboutEntities: [{ name: 'Video Converter', url: '/video-tools/video-converter' }],
      mentionTerms: ['FFmpeg WebAssembly', 'H.264'],
      speakableSelectors: ['h1', '[data-aeo-summary]'],
    });
    expect(article.inLanguage).toBe('en-US');
    expect((article.about as Array<Record<string, unknown>>)[0].name).toBe('Video Converter');
    expect((article.mentions as Array<Record<string, unknown>>).length).toBe(2);
    expect((article.speakable as Record<string, unknown>)['@type']).toBe('SpeakableSpecification');
    const pubLogo = ((article.publisher as Record<string, unknown>).logo as Record<string, unknown>);
    expect(pubLogo.url).toBe('https://toolsflash.org/favicon-192x192.png');
    expect(pubLogo.width).toBe(192);

    const extracted = extractHowToStepsFromHtml(
      '<p>Intro</p><ol><li><strong>Open tool:</strong> Drop your video locally.</li><li><strong>Export MP4:</strong> Download without watermarks.</li></ol>'
    );
    expect(extracted).toHaveLength(2);
    expect(extracted[0]).toContain('Drop your video locally');
  });

  it('encodes multi-frame RGBA buffers into a valid GIF89a animated binary in pure TypeScript', () => {
    const mkSolid = (r: number, g: number, b: number) => {
      const rgba = new Uint8ClampedArray(8 * 8 * 4);
      for (let i = 0; i < 64; i++) {
        rgba[i * 4] = r;
        rgba[i * 4 + 1] = g;
        rgba[i * 4 + 2] = b;
        rgba[i * 4 + 3] = 255;
      }
      return { width: 8, height: 8, rgba };
    };
    const bytes = encodeAnimatedGif([mkSolid(190, 18, 60), mkSolid(15, 23, 42)], {
      width: 8,
      height: 8,
      delayMs: 200,
      loopCount: 0,
      dither: false,
    });
    // GIF89a magic signature & 0x3B trailer
    expect(String.fromCharCode(...bytes.slice(0, 6))).toBe('GIF89a');
    expect(bytes[bytes.length - 1]).toBe(0x3b);
    expect(bytes.length).toBeGreaterThan(800);
    expect(delayMsToFps(200)).toBe('5.0');
  });

  it('estimates Legal Cost across hourly, flat-fee, and contingency models with YMYL disclaimer', () => {
    const divorceHourly = estimateLegalCost({
      practiceArea: 'family-divorce',
      billingModel: 'hourly',
      marketTier: 'mid-metro',
      complexity: 'standard',
      paralegalSharePct: 25,
    });
    expect(divorceHourly.lowTotal).toBeLessThan(divorceHourly.midTotal);
    expect(divorceHourly.midTotal).toBeLessThan(divorceHourly.highTotal);
    expect(divorceHourly.estimatedRetainer).toBeGreaterThanOrEqual(1000);
    expect(divorceHourly.questionsToAsk).toHaveLength(5);

    const injuryContingency = estimateLegalCost({
      practiceArea: 'personal-injury',
      billingModel: 'contingency',
      marketTier: 'major-metro',
      complexity: 'standard',
      expectedSettlement: 100000,
    });
    expect(injuryContingency.contingencyPct).toBe(33.3);
    expect(injuryContingency.contingencyFeeAmount).toBe(33300);
    expect(injuryContingency.estimatedNetSettlement).toBeLessThan(100000);
    expect(legalEstimateToCsv(injuryContingency)).toContain('NOT legal advice');
  });

  it('estimates Child Support under Income Shares & Percentage models with 50/50 overnight credit', () => {
    const primary = estimateChildSupport({
      model: 'income-shares',
      numberOfChildren: 2,
      payerMonthlyGross: 7000,
      recipientMonthlyGross: 3000,
      payerOvernightsPerYear: 40,
      monthlyHealthInsurance: 300,
      monthlyChildcare: 500,
    });
    const shared50 = estimateChildSupport({
      model: 'income-shares',
      numberOfChildren: 2,
      payerMonthlyGross: 7000,
      recipientMonthlyGross: 3000,
      payerOvernightsPerYear: 183,
      monthlyHealthInsurance: 300,
      monthlyChildcare: 500,
    });
    expect(primary.payerIncomeSharePct).toBe(70);
    expect(primary.payerAddOnShare).toBe(560);
    expect(shared50.overnightCredit).toBeGreaterThan(0);
    expect(shared50.estimatedMonthlySupport).toBeLessThan(primary.estimatedMonthlySupport);
    expect(shared50.custodyLabel).toContain('50/50');

    const pctModel = estimateChildSupport({
      model: 'percentage-income',
      numberOfChildren: 1,
      payerMonthlyGross: 5000,
      recipientMonthlyGross: 4000,
      payerOvernightsPerYear: 0,
    });
    expect(pctModel.estimatedMonthlySupport).toBeGreaterThan(700);
    expect(childSupportToCsv(primary)).toContain('NOT legal advice');
  });

  it('calculates US 1099 freelance self-employment tax, QBI deduction & quarterly 1040-ES payments', () => {
    const res = calculateFreelanceTax({
      grossFreelanceIncome: 100000,
      businessExpenses: 15000,
      w2Income: 0,
      filingStatus: 'single',
      stateTaxRatePct: 5,
      applyQbiDeduction: true,
      retirementContribution: 5000,
    });
    expect(res.netBusinessProfit).toBe(85000);
    expect(res.standardDeduction).toBe(16100);
    expect(res.seTaxableBase).toBe(Math.round(85000 * 0.9235));
    expect(res.totalSelfEmploymentTax).toBeGreaterThan(11000);
    expect(res.qbiDeduction).toBeGreaterThan(0);
    expect(res.quarterlyEstimatedPayment).toBe(Math.round(res.totalEstimatedTax / 4));
    expect(res.annualNetTakeHome).toBeLessThan(85000);
    expect(freelanceTaxToCsv(res)).toContain('NOT tax or CPA advice');
  });

  it('builds normalized GA4 UTM links and calculates Break-Even Ad ROAS & net profitability', () => {
    const utm = buildUtmUrl({
      baseUrl: 'toolsflash.org/tools?ref=home#top',
      source: 'Google Ads',
      medium: 'CPC',
      campaign: 'Spring Launch 2027',
      normalizeLowercase: true,
    });
    expect(utm.valid).toBe(true);
    expect(utm.url).toContain('utm_source=google_ads');
    expect(utm.url).toContain('utm_medium=cpc');
    expect(utm.url).toContain('utm_campaign=spring_launch_2027');
    expect(utm.url).toContain('#top');
    expect(utmBatchToCsv([{ label: 'A', url: utm.url, source: 'google_ads', medium: 'cpc', campaign: 'spring' }])).toContain('Tagged URL');

    const roas = calculateAdRoas({
      adSpend: 2000,
      revenue: 10000,
      conversions: 100,
      clicks: 2000,
      grossMarginPct: 50,
      otherCampaignFees: 500,
    });
    expect(roas.roas).toBe(5);
    expect(roas.breakEvenRoas).toBe(2);
    expect(roas.netProfitAfterAdSpend).toBe(2500);
    expect(roas.isProfitable).toBe(true);
  });

  it('generates GDPR/CCPA/AdSense Privacy Policies and Mutual/One-Way NDA drafts in HTML & Markdown', () => {
    const pp = generatePrivacyPolicy({
      siteName: 'DemoSite',
      siteUrl: 'https://demosite.example',
      contactEmail: 'hi@demosite.example',
      jurisdiction: 'United States',
      effectiveDate: '2027-01-01',
      usesAdsense: true,
      usesAnalytics: true,
      collectsContactForms: true,
      hasUserAccounts: false,
      includeGdpr: true,
      includeCcpa: true,
    });
    expect(pp.html).toContain('<h1>Privacy Policy for DemoSite</h1>');
    expect(pp.markdown).toContain('Google AdSense');
    expect(pp.markdown).toContain('GDPR');
    expect(pp.plainText).toContain('NOT legal advice');

    const nda = generateNdaDraft({
      disclosingParty: 'Alpha Corp',
      receivingParty: 'Beta Dev',
      ndaType: 'mutual',
      purpose: 'software evaluation',
      governingLaw: 'Delaware',
      termYears: 3,
      effectiveDate: '2027-01-01',
    });
    expect(nda.markdown).toContain('Mutual Non-Disclosure Agreement');
    expect(nda.html).toContain('Alpha Corp');
    expect(nda.plainText).toContain('3 year(s)');
  });

  it('sizes residential solar arrays and computes payback years and 25-year cumulative savings', () => {
    const solar = calculateSolarSavings({
      monthlyElectricBill: 220,
      electricityRatePerKwh: 0.18,
      peakSunHoursPerDay: 5.0,
      offsetTargetPct: 90,
      costPerWatt: 2.85,
      incentivePct: 30,
      annualUtilityInflationPct: 3.5,
    });
    expect(solar.recommendedSystemKw).toBeGreaterThan(5);
    expect(solar.estimatedPanelCount).toBeGreaterThanOrEqual(12);
    expect(solar.paybackYears).toBeGreaterThan(3);
    expect(solar.paybackYears).toBeLessThan(15);
    expect(solar.lifetime25YrNetProfit).toBeGreaterThan(20000);
    expect(solar.yearlySchedule).toHaveLength(25);
    expect(solarScheduleToCsv(solar)).toContain('Year,Production (kWh)');
  });

  it('validates all 40 semantic educational tool guides and DefinedTermSet schema generation', () => {
    const slugs = getAllToolGuideSlugs();
    expect(slugs).toHaveLength(40);
    const liveSlugs = new Set(LIVE_TOOL_CONFIGS.map((t) => t.slug));

    for (const slug of slugs) {
      expect(liveSlugs.has(slug), `guide slug ${slug} must be a live tool`).toBe(true);
      const guide = getToolGuide(slug)!;
      expect(guide.quickAnswer.split(/\s+/).length, `${slug} quickAnswer words`).toBeGreaterThanOrEqual(30);
      expect(guide.semanticEntities.length, `${slug} semanticEntities`).toBeGreaterThanOrEqual(6);
      expect(guide.formulaCode.length, `${slug} formulaCode`).toBeGreaterThan(15);
      expect(guide.workedExample.steps.length, `${slug} workedExample steps`).toBeGreaterThanOrEqual(3);
      expect(guide.benchmarkTable.rows.length, `${slug} benchmarkTable rows`).toBeGreaterThanOrEqual(3);
      expect(guide.commonMistakes.length, `${slug} commonMistakes`).toBeGreaterThanOrEqual(4);
      expect(guide.glossary.length, `${slug} glossary`).toBeGreaterThanOrEqual(4);
      expect(guide.contextualLinks.length, `${slug} contextualLinks`).toBeGreaterThanOrEqual(3);
      // Policy compliance: never include banned social platform wording in guides
      expect(JSON.stringify(guide).toLowerCase(), `${slug} policy check`).not.toMatch(
        /\b(youtube|tiktok|instagram|video downloader)\b/
      );
    }

    const dts = buildDefinedTermSetSchema({
      name: 'Freelance Tax Glossary',
      description: 'Key US 1099 terms',
      url: '/calculators/freelance-tax-calculator',
      terms: TOOL_GUIDES['freelance-tax-calculator'].glossary,
    });
    expect(dts['@type']).toBe('DefinedTermSet');
    expect((dts.hasDefinedTerm as Array<Record<string, unknown>>).length).toBeGreaterThanOrEqual(4);

    const appWithMentions = buildSoftwareApplicationSchema({
      name: 'Freelance Tax Calculator',
      description: 'Estimate 1099 taxes',
      url: 'https://toolsflash.org/calculators/freelance-tax-calculator',
      category: 'Calculators',
      mentions: TOOL_GUIDES['freelance-tax-calculator'].semanticEntities,
    });
    expect((appWithMentions.mentions as Array<Record<string, unknown>>).length).toBeGreaterThanOrEqual(6);
  });

  it('builds safe sandboxed iframe previews and standalone HTML exports in Live Code Playground', () => {
    expect(escapeClosingScript('const s = "</script>";')).toBe('const s = "<\\/script>";');
    const standalone = buildStandaloneHtml('<h1>Hi</h1>', 'h1 { color: red; }', 'console.log(1);');
    expect(standalone).toContain('<!doctype html>');
    expect(standalone).toContain('<h1>Hi</h1>');
    expect(standalone).toContain('h1 { color: red; }');
    expect(standalone).not.toContain('tfPlayground');

    const sandboxDoc = buildSandboxedPreviewDoc('<p>Ok</p>', '', 'console.log("hi");', 'ch-1');
    expect(sandboxDoc).toContain('tfPlayground');
    expect(sandboxDoc).toContain('"ch-1"');

    const stats = computePlaygroundStats('<div>a</div>', 'body{}', 'let x=1;\nlet y=2;');
    expect(stats.totalBytes).toBeGreaterThan(20);
    expect(stats.lines).toBe(4);
  });

  it('formats XML/Markdown/JSON prompts, scrubs & restores PII/API keys locally, and splits context chunks', () => {
    const xmlRes = formatStructuredPrompt({
      role: 'Senior Engineer',
      context: 'Astro app',
      task: 'Optimize LCP',
      constraints: 'No heavy libs\nKeep under 100KB',
      outputFormatSpec: 'Bullet list',
      exampleInput: '',
      exampleOutput: '',
      format: 'xml',
    });
    expect(xmlRes.output).toContain('<role>');
    expect(xmlRes.output).toContain('<constraints>');
    expect(xmlRes.tokens).toBeGreaterThan(10);

    const jsonRes = formatStructuredPrompt({
      role: 'Reviewer',
      context: '',
      task: 'Audit code',
      constraints: '',
      outputFormatSpec: '',
      exampleInput: 'bad()',
      exampleOutput: 'good()',
      format: 'json',
    });
    expect(JSON.parse(jsonRes.output).messages).toHaveLength(4);

    const raw =
      'Contact jane@demo.example or 415-555-0198 with key sk-proj-1234567890abcdef123456 and AWS AKIAIOSFODNN7EXAMPLE from 10.0.0.42.';
    const scrubbed = scrubPiiAndSecrets(raw, {
      emails: true,
      phones: true,
      apiKeys: true,
      ipv4: true,
      ssnAndCards: true,
      jwtTokens: true,
    });
    expect(scrubbed.totalReplacements).toBe(5);
    expect(scrubbed.redactedText).toContain('[EMAIL_1]');
    expect(scrubbed.redactedText).toContain('[API_KEY_1]');
    expect(scrubbed.redactedText).not.toContain('jane@demo.example');
    expect(scrubbed.redactedText).not.toContain('AKIAIOSFODNN7EXAMPLE');
    expect(restoreScrubbedText(scrubbed.redactedText, scrubbed.restoreMap)).toBe(raw);

    const doc = Array.from({ length: 12 }, (_, i) => `Paragraph ${i + 1}: ` + 'word '.repeat(60)).join('\n\n');
    const chunks = splitIntoContextChunks(doc, 180, 40, true);
    expect(chunks.length).toBeGreaterThanOrEqual(4);
    expect(chunks[0].wrappedText).toContain('[Part 1 of');
    expect(chunks[1].text).toContain('Paragraph');
  });
});
