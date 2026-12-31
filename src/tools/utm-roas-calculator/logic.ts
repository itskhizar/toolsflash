/**
 * 2-in-1 B2B Marketing Suite: GA4 UTM Link Builder + Ad ROAS & Break-Even Calculator.
 * 100% browser-side — zero URL logging or server shorteners.
 */

export interface UtmParamsInput {
  baseUrl: string;
  source: string;
  medium: string;
  campaign: string;
  term?: string;
  content?: string;
  campaignId?: string;
  normalizeLowercase?: boolean;
  replaceSpacesWith?: '_' | '-';
}

export interface UtmBuildResult {
  valid: boolean;
  url: string;
  error?: string;
  paramsUsed: Record<string, string>;
}

function cleanUtmValue(raw: string, lowercase: boolean, spaceChar: '_' | '-'): string {
  const trimmed = (raw || '').trim().replace(/\s+/g, spaceChar);
  return lowercase ? trimmed.toLowerCase() : trimmed;
}

export function buildUtmUrl(input: UtmParamsInput): UtmBuildResult {
  const rawBase = (input.baseUrl || '').trim();
  if (!rawBase) {
    return { valid: false, url: '', error: 'Enter a destination website URL.', paramsUsed: {} };
  }
  const normalizedBase = /^https?:\/\//i.test(rawBase) ? rawBase : `https://${rawBase}`;
  let parsed: URL;
  try {
    parsed = new URL(normalizedBase);
  } catch {
    return { valid: false, url: '', error: 'Invalid URL format. Example: https://toolsflash.org/tools', paramsUsed: {} };
  }

  const lowercase = input.normalizeLowercase ?? true;
  const spaceChar = input.replaceSpacesWith ?? '_';

  const entries: [string, string][] = [
    ['utm_source', cleanUtmValue(input.source, lowercase, spaceChar)],
    ['utm_medium', cleanUtmValue(input.medium, lowercase, spaceChar)],
    ['utm_campaign', cleanUtmValue(input.campaign, lowercase, spaceChar)],
    ['utm_id', cleanUtmValue(input.campaignId || '', lowercase, spaceChar)],
    ['utm_term', cleanUtmValue(input.term || '', lowercase, spaceChar)],
    ['utm_content', cleanUtmValue(input.content || '', lowercase, spaceChar)],
  ];

  const paramsUsed: Record<string, string> = {};
  for (const [k, v] of entries) {
    if (v) {
      parsed.searchParams.set(k, v);
      paramsUsed[k] = v;
    }
  }

  return {
    valid: true,
    url: parsed.toString(),
    paramsUsed,
  };
}

export interface RoasInput {
  adSpend: number;
  revenue: number;
  conversions: number;
  clicks: number;
  grossMarginPct: number; // e.g. 60% = 60
  otherCampaignFees?: number; // agency / creative fees
}

export interface RoasResult {
  adSpend: number;
  totalMarketingCost: number;
  revenue: number;
  roas: number; // e.g. 4.2x
  roasPct: number; // 420%
  breakEvenRoas: number; // 1 / grossMargin
  grossProfitFromAds: number;
  netProfitAfterAdSpend: number;
  roiPct: number;
  cpa: number;
  aov: number;
  breakEvenCpa: number;
  cpc: number;
  conversionRatePct: number;
  isProfitable: boolean;
}

export function calculateAdRoas(input: RoasInput): RoasResult {
  const adSpend = Math.max(0, input.adSpend || 0);
  const fees = Math.max(0, input.otherCampaignFees || 0);
  const totalMarketingCost = adSpend + fees;
  const revenue = Math.max(0, input.revenue || 0);
  const conversions = Math.max(0, input.conversions || 0);
  const clicks = Math.max(0, input.clicks || 0);
  const marginRatio = Math.max(0.01, Math.min(1, (input.grossMarginPct || 50) / 100));

  const roas = adSpend > 0 ? revenue / adSpend : 0;
  const roasPct = roas * 100;
  const breakEvenRoas = 1 / marginRatio;
  const grossProfitFromAds = revenue * marginRatio;
  const netProfitAfterAdSpend = grossProfitFromAds - totalMarketingCost;
  const roiPct = totalMarketingCost > 0 ? (netProfitAfterAdSpend / totalMarketingCost) * 100 : 0;

  const cpa = conversions > 0 ? totalMarketingCost / conversions : 0;
  const aov = conversions > 0 ? revenue / conversions : 0;
  const breakEvenCpa = aov * marginRatio;
  const cpc = clicks > 0 ? adSpend / clicks : 0;
  const conversionRatePct = clicks > 0 ? (conversions / clicks) * 100 : 0;

  return {
    adSpend,
    totalMarketingCost,
    revenue,
    roas: Number(roas.toFixed(2)),
    roasPct: Number(roasPct.toFixed(0)),
    breakEvenRoas: Number(breakEvenRoas.toFixed(2)),
    grossProfitFromAds: Math.round(grossProfitFromAds),
    netProfitAfterAdSpend: Math.round(netProfitAfterAdSpend),
    roiPct: Number(roiPct.toFixed(1)),
    cpa: Number(cpa.toFixed(2)),
    aov: Number(aov.toFixed(2)),
    breakEvenCpa: Number(breakEvenCpa.toFixed(2)),
    cpc: Number(cpc.toFixed(2)),
    conversionRatePct: Number(conversionRatePct.toFixed(2)),
    isProfitable: netProfitAfterAdSpend >= 0,
  };
}

export function utmBatchToCsv(rows: { label: string; url: string; source: string; medium: string; campaign: string }[]): string {
  const esc = (s: string) => `"${(s || '').replace(/"/g, '""')}"`;
  return [
    'Label,Source,Medium,Campaign,Tagged URL',
    ...rows.map((r) => [r.label, r.source, r.medium, r.campaign, r.url].map(esc).join(',')),
  ].join('\n');
}
