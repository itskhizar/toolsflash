/**
 * Child Support Estimator (100% browser-side educational worksheet).
 * Models the two primary US guideline methodologies:
 *   1. Income Shares Model (~41 states: CA, FL, NY, IL, PA, OH, GA, NC, NJ, VA, WA, etc.)
 *   2. Percentage-of-Income Model (e.g., TX, MS, WI, NV, AK style tiers)
 * Strictly an educational planning estimate — NOT legal advice or an official state court order.
 */

export type ChildSupportModel = 'income-shares' | 'percentage-income';

export interface ChildSupportInput {
  model: ChildSupportModel;
  numberOfChildren: number; // 1..6
  payerMonthlyGross: number;
  recipientMonthlyGross: number;
  payerPriorSupportDeductions?: number;
  recipientPriorSupportDeductions?: number;
  /** Paying parent's annual overnights (0..183; 182.5 = 50/50 shared custody) */
  payerOvernightsPerYear: number;
  /** Monthly children's health insurance paid by recipient (or net shared cost) */
  monthlyHealthInsurance?: number;
  /** Monthly work-related childcare / daycare expenses */
  monthlyChildcare?: number;
  /** Monthly extraordinary medical or educational add-on expenses */
  monthlyExtraordinary?: number;
}

export interface ChildSupportResult {
  model: ChildSupportModel;
  numberOfChildren: number;
  payerAdjustedIncome: number;
  recipientAdjustedIncome: number;
  combinedMonthlyIncome: number;
  payerIncomeSharePct: number;
  recipientIncomeSharePct: number;
  baseGuidelineObligation: number;
  payerBaseShare: number;
  overnightCredit: number;
  payerAddOnShare: number;
  totalMonthlyAddOns: number;
  estimatedMonthlySupport: number;
  lowMonthlyEstimate: number;
  highMonthlyEstimate: number;
  estimatedAnnualSupport: number;
  payerOvernights: number;
  recipientOvernights: number;
  custodyLabel: string;
}

/**
 * Generalized US Income Shares baseline percentages of combined adjusted gross income
 * with realistic progressive tapering at higher combined monthly incomes.
 */
const INCOME_SHARES_BASE_PCT: Record<number, number> = {
  1: 0.175,
  2: 0.255,
  3: 0.305,
  4: 0.34,
  5: 0.37,
  6: 0.395,
};

/**
 * Standard Percentage-of-Income model tiers applied to paying parent's adjusted income
 * (approximating statutory models like TX 20/25/30/35/40% net equivalent on gross).
 */
const PERCENTAGE_MODEL_TIERS: Record<number, number> = {
  1: 0.17,
  2: 0.215,
  3: 0.255,
  4: 0.295,
  5: 0.33,
  6: 0.35,
};

export function estimateChildSupport(input: ChildSupportInput): ChildSupportResult {
  const children = Math.max(1, Math.min(6, Math.round(input.numberOfChildren)));
  const payerAdjustedIncome = Math.max(
    0,
    (input.payerMonthlyGross || 0) - Math.max(0, input.payerPriorSupportDeductions || 0)
  );
  const recipientAdjustedIncome = Math.max(
    0,
    (input.recipientMonthlyGross || 0) - Math.max(0, input.recipientPriorSupportDeductions || 0)
  );
  const combinedMonthlyIncome = payerAdjustedIncome + recipientAdjustedIncome;

  const payerShare =
    combinedMonthlyIncome > 0 ? payerAdjustedIncome / combinedMonthlyIncome : 1;
  const recipientShare = Math.max(0, 1 - payerShare);

  const payerOvernights = Math.max(0, Math.min(183, Math.round(input.payerOvernightsPerYear || 0)));
  const recipientOvernights = 365 - payerOvernights;
  const payerTimeRatio = payerOvernights / 365;

  const custodyLabel =
    payerOvernights >= 165
      ? 'Shared 50/50 Parenting'
      : payerOvernights >= 92
        ? 'Extended Shared Parenting'
        : 'Standard / Primary Parenting';

  const totalMonthlyAddOns =
    Math.max(0, input.monthlyHealthInsurance || 0) +
    Math.max(0, input.monthlyChildcare || 0) +
    Math.max(0, input.monthlyExtraordinary || 0);

  let baseGuidelineObligation = 0;
  let payerBaseShare = 0;
  let overnightCredit = 0;
  let payerAddOnShare = 0;

  if (input.model === 'income-shares') {
    // Progressive taper for combined income above $10,000/month (typical state guideline tables)
    const baseRate = INCOME_SHARES_BASE_PCT[children] ?? 0.25;
    const tier1 = Math.min(combinedMonthlyIncome, 10000);
    const tier2 = Math.max(0, Math.min(combinedMonthlyIncome - 10000, 15000));
    const tier3 = Math.max(0, combinedMonthlyIncome - 25000);

    baseGuidelineObligation =
      tier1 * baseRate + tier2 * (baseRate * 0.72) + tier3 * (baseRate * 0.45);
    payerBaseShare = baseGuidelineObligation * payerShare;
    payerAddOnShare = totalMonthlyAddOns * payerShare;

    // Shared parenting adjustment (kicks in above 92 overnights/yr, matching common state cross-credit formulas)
    if (payerOvernights >= 92) {
      const recipientTheoreticalObligation = baseGuidelineObligation * recipientShare;
      // Smooth cross-credit up to 1.5x shared housing multiplier offset at 50/50
      const sharedStrength = Math.min(1, (payerOvernights - 91) / (182.5 - 91));
      const crossOffset =
        baseGuidelineObligation * payerTimeRatio * sharedStrength +
        recipientTheoreticalObligation * (payerTimeRatio * 0.5) * sharedStrength;
      overnightCredit = Math.min(payerBaseShare * 0.85, crossOffset * 0.7);
    }
  } else {
    // Percentage-of-Income model
    const rate = PERCENTAGE_MODEL_TIERS[children] ?? 0.215;
    const cappedBase = Math.min(payerAdjustedIncome, 12000) + Math.max(0, payerAdjustedIncome - 12000) * 0.5;
    baseGuidelineObligation = cappedBase * rate;
    payerBaseShare = baseGuidelineObligation;
    payerAddOnShare = totalMonthlyAddOns * Math.max(0.5, payerShare);

    if (payerOvernights >= 110) {
      const sharedStrength = Math.min(1, (payerOvernights - 109) / (182.5 - 109));
      overnightCredit = payerBaseShare * 0.35 * sharedStrength;
    }
  }

  const rawMonthly = Math.max(0, payerBaseShare - overnightCredit + payerAddOnShare);
  const estimatedMonthlySupport = Math.round(rawMonthly);
  const lowMonthlyEstimate = Math.round(rawMonthly * 0.85);
  const highMonthlyEstimate = Math.round(rawMonthly * 1.15);

  return {
    model: input.model,
    numberOfChildren: children,
    payerAdjustedIncome: Math.round(payerAdjustedIncome),
    recipientAdjustedIncome: Math.round(recipientAdjustedIncome),
    combinedMonthlyIncome: Math.round(combinedMonthlyIncome),
    payerIncomeSharePct: Number((payerShare * 100).toFixed(1)),
    recipientIncomeSharePct: Number((recipientShare * 100).toFixed(1)),
    baseGuidelineObligation: Math.round(baseGuidelineObligation),
    payerBaseShare: Math.round(payerBaseShare),
    overnightCredit: Math.round(overnightCredit),
    payerAddOnShare: Math.round(payerAddOnShare),
    totalMonthlyAddOns: Math.round(totalMonthlyAddOns),
    estimatedMonthlySupport,
    lowMonthlyEstimate,
    highMonthlyEstimate,
    estimatedAnnualSupport: estimatedMonthlySupport * 12,
    payerOvernights,
    recipientOvernights,
    custodyLabel,
  };
}

export function childSupportToCsv(res: ChildSupportResult): string {
  const rows: [string, string][] = [
    ['Guideline Model', res.model === 'income-shares' ? 'Income Shares (~41 States)' : 'Percentage of Income'],
    ['Number of Children', String(res.numberOfChildren)],
    ['Paying Parent Adjusted Monthly Income (USD)', String(res.payerAdjustedIncome)],
    ['Receiving Parent Adjusted Monthly Income (USD)', String(res.recipientAdjustedIncome)],
    ['Combined Monthly Income (USD)', String(res.combinedMonthlyIncome)],
    ['Paying Parent Income Share (%)', `${res.payerIncomeSharePct}%`],
    ['Receiving Parent Income Share (%)', `${res.recipientIncomeSharePct}%`],
    ['Paying Parent Overnights / Year', `${res.payerOvernights} (${res.custodyLabel})`],
    ['Base Monthly Guideline Obligation (USD)', String(res.baseGuidelineObligation)],
    ['Paying Parent Base Share (USD)', String(res.payerBaseShare)],
    ['Shared-Parenting Overnight Credit (USD)', `-${res.overnightCredit}`],
    ['Pro-Rated Healthcare/Childcare Add-Ons (USD)', String(res.payerAddOnShare)],
    ['Estimated Monthly Child Support (USD)', String(res.estimatedMonthlySupport)],
    ['Estimated State Variation Range (USD/mo)', `${res.lowMonthlyEstimate} - ${res.highMonthlyEstimate}`],
    ['Estimated Annual Support (USD/yr)', String(res.estimatedAnnualSupport)],
    [
      'Disclaimer',
      'Educational estimate only — NOT legal advice and NOT an official state court order.',
    ],
  ];
  return ['Line Item,Value', ...rows.map(([k, v]) => `"${k}","${v.replace(/"/g, '""')}"`)].join('\n');
}
