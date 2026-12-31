/**
 * US Freelance / 1099 Self-Employment Tax & Quarterly 1040-ES Estimator.
 * 100% client-side educational planning calculator — NOT tax or CPA advice.
 */

export type TaxFilingStatus = 'single' | 'married-joint' | 'head-of-household';

export interface FreelanceTaxInput {
  grossFreelanceIncome: number;
  businessExpenses: number;
  w2Income?: number;
  filingStatus: TaxFilingStatus;
  stateTaxRatePct: number;
  applyQbiDeduction: boolean; // Section 199A 20% qualified business income deduction
  retirementContribution?: number; // Solo 401(k) / SEP-IRA pre-tax deduction
}

export interface FreelanceTaxResult {
  grossFreelanceIncome: number;
  businessExpenses: number;
  netBusinessProfit: number;
  seTaxableBase: number;
  socialSecurityTax: number;
  medicareTax: number;
  additionalMedicareTax: number;
  totalSelfEmploymentTax: number;
  halfSeTaxDeduction: number;
  standardDeduction: number;
  qbiDeduction: number;
  estimatedTaxableIncome: number;
  federalIncomeTax: number;
  stateIncomeTax: number;
  totalEstimatedTax: number;
  effectiveTotalTaxPct: number;
  recommendedInvoiceSetAsidePct: number;
  quarterlyEstimatedPayment: number;
  annualNetTakeHome: number;
  monthlyNetTakeHome: number;
}

const SS_WAGE_BASE = 184500; // 2026 IRS Social Security wage base cap ($192,300 in 2027)

const STANDARD_DEDUCTION: Record<TaxFilingStatus, number> = {
  single: 16100, // 2026 IRS standard deduction ($16,600 in 2027)
  'married-joint': 32200, // 2026 IRS MFJ standard deduction ($33,200 in 2027)
  'head-of-household': 24150, // 2026 IRS HoH standard deduction ($24,925 in 2027)
};

const ADDITIONAL_MEDICARE_THRESHOLD: Record<TaxFilingStatus, number> = {
  single: 200000,
  'married-joint': 250000,
  'head-of-household': 200000,
};

const FEDERAL_BRACKETS: Record<TaxFilingStatus, [number, number][]> = {
  single: [
    [11925, 0.1],
    [48475, 0.12],
    [103350, 0.22],
    [197300, 0.24],
    [250525, 0.32],
    [626350, 0.35],
    [Infinity, 0.37],
  ],
  'married-joint': [
    [23850, 0.1],
    [96950, 0.12],
    [206700, 0.22],
    [394600, 0.24],
    [501050, 0.32],
    [751600, 0.35],
    [Infinity, 0.37],
  ],
  'head-of-household': [
    [17000, 0.1],
    [64850, 0.12],
    [103350, 0.22],
    [197300, 0.24],
    [250500, 0.32],
    [626350, 0.35],
    [Infinity, 0.37],
  ],
};

function computeProgressiveFederalTax(taxableIncome: number, status: TaxFilingStatus): number {
  if (taxableIncome <= 0) return 0;
  let tax = 0;
  let prevCap = 0;
  for (const [cap, rate] of FEDERAL_BRACKETS[status]) {
    if (taxableIncome <= prevCap) break;
    const slice = Math.min(taxableIncome, cap) - prevCap;
    if (slice > 0) tax += slice * rate;
    prevCap = cap;
  }
  return tax;
}

export function calculateFreelanceTax(input: FreelanceTaxInput): FreelanceTaxResult {
  const gross = Math.max(0, input.grossFreelanceIncome || 0);
  const expenses = Math.max(0, input.businessExpenses || 0);
  const w2 = Math.max(0, input.w2Income || 0);
  const retirement = Math.max(0, input.retirementContribution || 0);
  const stateRate = Math.max(0, Math.min(20, input.stateTaxRatePct || 0)) / 100;

  const netBusinessProfit = Math.max(0, gross - expenses);
  const seTaxableBase = netBusinessProfit >= 400 ? netBusinessProfit * 0.9235 : 0;

  // Social Security 12.4% only up to remaining cap after W-2 wages
  const remainingSsCap = Math.max(0, SS_WAGE_BASE - w2);
  const ssTaxable = Math.min(seTaxableBase, remainingSsCap);
  const socialSecurityTax = ssTaxable * 0.124;

  // Medicare 2.9% uncapped + 0.9% Additional Medicare above threshold
  const medicareTax = seTaxableBase * 0.029;
  const addMedThreshold = ADDITIONAL_MEDICARE_THRESHOLD[input.filingStatus];
  const combinedEarned = w2 + seTaxableBase;
  const additionalMedicareTax =
    combinedEarned > addMedThreshold
      ? Math.min(seTaxableBase, combinedEarned - addMedThreshold) * 0.009
      : 0;

  const totalSelfEmploymentTax = socialSecurityTax + medicareTax + additionalMedicareTax;
  const halfSeTaxDeduction = (socialSecurityTax + medicareTax) * 0.5;

  const agi = Math.max(0, w2 + netBusinessProfit - halfSeTaxDeduction - retirement);
  const standardDeduction = STANDARD_DEDUCTION[input.filingStatus];
  const preQbiTaxable = Math.max(0, agi - standardDeduction);

  // QBI 20% deduction (capped at 20% of taxable income before QBI)
  const qbiBase = Math.max(0, netBusinessProfit - halfSeTaxDeduction - retirement);
  const qbiDeduction = input.applyQbiDeduction
    ? Math.min(qbiBase * 0.2, preQbiTaxable * 0.2)
    : 0;

  const estimatedTaxableIncome = Math.max(0, preQbiTaxable - qbiDeduction);

  // Isolate incremental federal tax attributable to freelance profit when W-2 income exists
  const totalFederalIncomeTax = computeProgressiveFederalTax(
    estimatedTaxableIncome,
    input.filingStatus
  );
  const w2OnlyTaxable = Math.max(0, w2 - standardDeduction);
  const w2OnlyFederalTax = computeProgressiveFederalTax(w2OnlyTaxable, input.filingStatus);
  const federalIncomeTax = Math.max(0, totalFederalIncomeTax - w2OnlyFederalTax);

  const freelanceStateBase = Math.max(0, netBusinessProfit - halfSeTaxDeduction - retirement);
  const stateIncomeTax = freelanceStateBase * stateRate;

  const totalEstimatedTax = totalSelfEmploymentTax + federalIncomeTax + stateIncomeTax;
  const effectiveTotalTaxPct =
    netBusinessProfit > 0 ? Number(((totalEstimatedTax / netBusinessProfit) * 100).toFixed(1)) : 0;
  const recommendedInvoiceSetAsidePct =
    gross > 0 ? Number(Math.min(55, (totalEstimatedTax / gross) * 100 + 2).toFixed(1)) : 0;
  const quarterlyEstimatedPayment = totalEstimatedTax / 4;
  const annualNetTakeHome = Math.max(0, netBusinessProfit - totalEstimatedTax);
  const monthlyNetTakeHome = annualNetTakeHome / 12;

  return {
    grossFreelanceIncome: Math.round(gross),
    businessExpenses: Math.round(expenses),
    netBusinessProfit: Math.round(netBusinessProfit),
    seTaxableBase: Math.round(seTaxableBase),
    socialSecurityTax: Math.round(socialSecurityTax),
    medicareTax: Math.round(medicareTax),
    additionalMedicareTax: Math.round(additionalMedicareTax),
    totalSelfEmploymentTax: Math.round(totalSelfEmploymentTax),
    halfSeTaxDeduction: Math.round(halfSeTaxDeduction),
    standardDeduction,
    qbiDeduction: Math.round(qbiDeduction),
    estimatedTaxableIncome: Math.round(estimatedTaxableIncome),
    federalIncomeTax: Math.round(federalIncomeTax),
    stateIncomeTax: Math.round(stateIncomeTax),
    totalEstimatedTax: Math.round(totalEstimatedTax),
    effectiveTotalTaxPct,
    recommendedInvoiceSetAsidePct,
    quarterlyEstimatedPayment: Math.round(quarterlyEstimatedPayment),
    annualNetTakeHome: Math.round(annualNetTakeHome),
    monthlyNetTakeHome: Math.round(monthlyNetTakeHome),
  };
}

export function freelanceTaxToCsv(res: FreelanceTaxResult): string {
  const rows: [string, string][] = [
    ['Gross 1099 / Freelance Income (USD)', String(res.grossFreelanceIncome)],
    ['Business Deductions (USD)', String(res.businessExpenses)],
    ['Net Self-Employment Profit (USD)', String(res.netBusinessProfit)],
    ['SE Taxable Base (92.35%) (USD)', String(res.seTaxableBase)],
    ['Social Security Tax (12.4% up to cap)', String(res.socialSecurityTax)],
    ['Medicare Tax (2.9% + Additional)', String(res.medicareTax + res.additionalMedicareTax)],
    ['Total Self-Employment Tax (USD)', String(res.totalSelfEmploymentTax)],
    ['Half SE Tax Deduction (USD)', String(res.halfSeTaxDeduction)],
    ['QBI Section 199A Deduction (USD)', String(res.qbiDeduction)],
    ['Estimated Federal Income Tax on Freelance Profit (USD)', String(res.federalIncomeTax)],
    ['Estimated State Income Tax (USD)', String(res.stateIncomeTax)],
    ['Total Annual Estimated Tax (USD)', String(res.totalEstimatedTax)],
    ['Effective Tax Rate on Net Profit (%)', `${res.effectiveTotalTaxPct}%`],
    ['Quarterly 1040-ES Payment (USD / Quarter)', String(res.quarterlyEstimatedPayment)],
    ['Recommended Set-Aside Per Invoice (%)', `${res.recommendedInvoiceSetAsidePct}%`],
    ['Estimated Annual Net Take-Home (USD)', String(res.annualNetTakeHome)],
    ['Disclaimer', 'Educational estimate only — NOT tax or CPA advice. Consult a licensed CPA.'],
  ];
  return ['Line Item,Value', ...rows.map(([k, v]) => `"${k}","${v.replace(/"/g, '""')}"`)].join('\n');
}
