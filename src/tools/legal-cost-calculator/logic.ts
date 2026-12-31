/**
 * Legal Cost & Attorney Fee Calculator (100% browser-side educational planning model).
 * Helps individuals budget legal fees, retainers, flat fees, and contingency splits
 * BEFORE hiring an attorney. Not legal advice.
 */

export type LegalPracticeArea =
  | 'family-divorce'
  | 'personal-injury'
  | 'estate-planning'
  | 'business-llc'
  | 'real-estate'
  | 'criminal-defense'
  | 'immigration'
  | 'employment-civil';

export type LegalBillingModel = 'hourly' | 'flat-fee' | 'contingency';
export type LegalMarketTier = 'rural' | 'mid-metro' | 'major-metro';
export type LegalComplexity = 'uncontested' | 'standard' | 'contested' | 'trial';

export interface PracticeAreaProfile {
  id: LegalPracticeArea;
  label: string;
  defaultBilling: LegalBillingModel;
  baseHourlyRate: number;
  baseFlatFee: number;
  baseHours: Record<LegalComplexity, number>;
  typicalFilingAndCosts: Record<LegalComplexity, number>;
  retainerRatio: number;
  contingencyPreTrialPct: number;
  contingencyTrialPct: number;
  questionsToAsk: string[];
}

export const PRACTICE_AREA_PROFILES: Record<LegalPracticeArea, PracticeAreaProfile> = {
  'family-divorce': {
    id: 'family-divorce',
    label: 'Family Law & Divorce',
    defaultBilling: 'hourly',
    baseHourlyRate: 300,
    baseFlatFee: 1800,
    baseHours: { uncontested: 6, standard: 22, contested: 55, trial: 110 },
    typicalFilingAndCosts: { uncontested: 350, standard: 750, contested: 2800, trial: 6500 },
    retainerRatio: 0.35,
    contingencyPreTrialPct: 0,
    contingencyTrialPct: 0,
    questionsToAsk: [
      'Is my upfront retainer refundable if our case settles early through mediation?',
      'Which routine tasks (drafting, discovery, scheduling) will be billed at a lower paralegal rate?',
      'What are the county court filing fees, mediation fees, and guardian ad litem costs outside your legal fee?',
      'How frequently will I receive itemized billing statements, and what triggers a retainer replenishment?',
      'Do you offer an unbundled or flat-fee option if both spouses agree on major terms?',
    ],
  },
  'personal-injury': {
    id: 'personal-injury',
    label: 'Personal Injury & Auto Accident',
    defaultBilling: 'contingency',
    baseHourlyRate: 350,
    baseFlatFee: 4500,
    baseHours: { uncontested: 12, standard: 32, contested: 75, trial: 140 },
    typicalFilingAndCosts: { uncontested: 400, standard: 1500, contested: 5500, trial: 15000 },
    retainerRatio: 0,
    contingencyPreTrialPct: 33.3,
    contingencyTrialPct: 40,
    questionsToAsk: [
      'Is your contingency percentage calculated before or after deducting case expenses and medical liens?',
      'Who pays court filing fees, medical record retrieval, and expert witness costs if we do not win?',
      'Does your fee jump from 33.3% to 40% as soon as a lawsuit is filed, or only if the case goes to trial?',
      'Will your firm negotiate down my health insurance subrogation or hospital liens?',
      'Who will personally handle day-to-day settlement negotiations—a senior partner or an associate?',
    ],
  },
  'estate-planning': {
    id: 'estate-planning',
    label: 'Estate Planning (Will, Trust & POA)',
    defaultBilling: 'flat-fee',
    baseHourlyRate: 310,
    baseFlatFee: 2200,
    baseHours: { uncontested: 4, standard: 8, contested: 20, trial: 50 },
    typicalFilingAndCosts: { uncontested: 100, standard: 250, contested: 900, trial: 3200 },
    retainerRatio: 0.5,
    contingencyPreTrialPct: 0,
    contingencyTrialPct: 0,
    questionsToAsk: [
      'Does your flat fee include funding my living trust (retitling deeds and beneficiary guidance)?',
      'Are durable financial power of attorney, healthcare directive, and guardianship clauses included?',
      'How much do future amendments or trust restatements cost if our family situation changes?',
      'Does your package include notarization and witness signing coordination?',
      'Will you coordinate with our CPA regarding estate or capital-gains tax exposure?',
    ],
  },
  'business-llc': {
    id: 'business-llc',
    label: 'Small Business, LLC & Contracts',
    defaultBilling: 'flat-fee',
    baseHourlyRate: 340,
    baseFlatFee: 1650,
    baseHours: { uncontested: 4, standard: 12, contested: 35, trial: 85 },
    typicalFilingAndCosts: { uncontested: 250, standard: 500, contested: 1800, trial: 5500 },
    retainerRatio: 0.4,
    contingencyPreTrialPct: 0,
    contingencyTrialPct: 0,
    questionsToAsk: [
      'Does this quote cover state Secretary of State filing fees, EIN registration, and a custom Operating Agreement?',
      'Can you cap contract review fees with a fixed flat fee or not-to-exceed budget?',
      'Are trademark clearance searches or USPTO filing fees billed separately?',
      'What turnaround time should we expect for urgent client NDA or SaaS contract redlines?',
      'Do you offer an ongoing fractional general-counsel retainer with predictable monthly hours?',
    ],
  },
  'real-estate': {
    id: 'real-estate',
    label: 'Real Estate Closing & Property Dispute',
    defaultBilling: 'flat-fee',
    baseHourlyRate: 295,
    baseFlatFee: 1400,
    baseHours: { uncontested: 5, standard: 14, contested: 40, trial: 90 },
    typicalFilingAndCosts: { uncontested: 300, standard: 800, contested: 2400, trial: 6000 },
    retainerRatio: 0.35,
    contingencyPreTrialPct: 0,
    contingencyTrialPct: 0,
    questionsToAsk: [
      'Does your closing flat fee cover title examination, deed drafting, and attendance at closing?',
      'What circumstances (such as boundary disputes or seller breach) convert a flat closing fee into hourly billing?',
      'Are recording fees, title insurance, and municipal lien searches quoted separately?',
      'How many rounds of purchase-agreement revisions are included before additional fees apply?',
      'Have you handled commercial leases or HOA/landlord disputes in this exact county?',
    ],
  },
  'criminal-defense': {
    id: 'criminal-defense',
    label: 'Criminal & DUI Defense',
    defaultBilling: 'flat-fee',
    baseHourlyRate: 340,
    baseFlatFee: 4200,
    baseHours: { uncontested: 10, standard: 24, contested: 55, trial: 120 },
    typicalFilingAndCosts: { uncontested: 300, standard: 900, contested: 3000, trial: 8000 },
    retainerRatio: 0.5,
    contingencyPreTrialPct: 0,
    contingencyTrialPct: 0,
    questionsToAsk: [
      'Does your flat fee cover representation only through plea negotiation, or does it include jury trial?',
      'Are private investigators, toxicology experts, and court transcripts billed separately?',
      'Do you offer structured installment payment plans, and is any portion earned upon receipt?',
      'Will you handle related administrative hearings (such as DMV license suspension hearings)?',
      'How often do you appear in this specific courthouse and before these local prosecutors?',
    ],
  },
  immigration: {
    id: 'immigration',
    label: 'Immigration & Visa Petitions',
    defaultBilling: 'flat-fee',
    baseHourlyRate: 285,
    baseFlatFee: 3200,
    baseHours: { uncontested: 8, standard: 16, contested: 35, trial: 70 },
    typicalFilingAndCosts: { uncontested: 750, standard: 1440, contested: 2600, trial: 4200 },
    retainerRatio: 0.5,
    contingencyPreTrialPct: 0,
    contingencyTrialPct: 0,
    questionsToAsk: [
      'Are USCIS / consular government filing fees and biometrics fees separate from your attorney fee?',
      'Does your flat fee include responding to a Request for Evidence (RFE) if USCIS issues one?',
      'Are certified document translations, courier fees, and interview preparation included?',
      'How do we receive copies of every form and receipt notice submitted on our behalf?',
      'What happens to legal fees if our eligibility strategy changes mid-petition?',
    ],
  },
  'employment-civil': {
    id: 'employment-civil',
    label: 'Employment & Civil Litigation',
    defaultBilling: 'hourly',
    baseHourlyRate: 360,
    baseFlatFee: 3500,
    baseHours: { uncontested: 8, standard: 28, contested: 70, trial: 150 },
    typicalFilingAndCosts: { uncontested: 400, standard: 1200, contested: 4500, trial: 12000 },
    retainerRatio: 0.35,
    contingencyPreTrialPct: 33.3,
    contingencyTrialPct: 40,
    questionsToAsk: [
      'Would you consider a contingency or hybrid reduced-hourly + contingency structure for my claim?',
      'Does the statute or my contract allow recovery of prevailing-party attorney fees?',
      'What is the estimated cost of pre-lawsuit demand letters and EEOC/mediation compared to full discovery?',
      'How do you control deposition, e-discovery, and expert witness expenses?',
      'What realistic settlement range makes pursuing litigation financially worthwhile after legal fees?',
    ],
  },
};

export const MARKET_MULTIPLIERS: Record<LegalMarketTier, { label: string; factor: number }> = {
  rural: { label: 'Small Town / Rural (0.78×)', factor: 0.78 },
  'mid-metro': { label: 'Mid-Size Metro (1.00×)', factor: 1.0 },
  'major-metro': { label: 'Major High-Cost Metro (1.38×)', factor: 1.38 },
};

export const COMPLEXITY_MULTIPLIERS: Record<LegalComplexity, { label: string; flatFactor: number }> = {
  uncontested: { label: 'Uncontested / Simple', flatFactor: 0.7 },
  standard: { label: 'Standard / Negotiated', flatFactor: 1.0 },
  contested: { label: 'Contested / Mediation & Discovery', flatFactor: 1.85 },
  trial: { label: 'Full Court Trial / High Stakes', flatFactor: 3.1 },
};

export interface LegalCostInput {
  practiceArea: LegalPracticeArea;
  billingModel: LegalBillingModel;
  marketTier: LegalMarketTier;
  complexity: LegalComplexity;
  /** Optional custom attorney hourly rate override (>0 uses override) */
  hourlyRateOverride?: number;
  /** Share of total work performed by a paralegal (0..50%, billed at ~45% of attorney rate) */
  paralegalSharePct?: number;
  /** Optional custom court filing & case expenses override (>=0) */
  filingCostsOverride?: number;
  /** Expected gross settlement or award amount (used for contingency calculation) */
  expectedSettlement?: number;
  /** Optional custom contingency percentage (e.g. 33.3 or 40) */
  contingencyPctOverride?: number;
}

export interface LegalCostResult {
  practiceLabel: string;
  billingModel: LegalBillingModel;
  effectiveHourlyRate: number;
  paralegalHourlyRate: number;
  estimatedAttorneyHours: number;
  estimatedParalegalHours: number;
  attorneyFeeMid: number;
  paralegalFeeMid: number;
  filingAndExpenses: number;
  estimatedRetainer: number;
  lowTotal: number;
  midTotal: number;
  highTotal: number;
  contingencyPct: number;
  contingencyFeeAmount: number;
  estimatedNetSettlement: number;
  questionsToAsk: string[];
}

export function estimateLegalCost(input: LegalCostInput): LegalCostResult {
  const profile = PRACTICE_AREA_PROFILES[input.practiceArea];
  const marketFactor = MARKET_MULTIPLIERS[input.marketTier].factor;
  const complexityMeta = COMPLEXITY_MULTIPLIERS[input.complexity];

  const effectiveHourlyRate =
    input.hourlyRateOverride && input.hourlyRateOverride > 0
      ? input.hourlyRateOverride
      : Math.round(profile.baseHourlyRate * marketFactor);
  const paralegalHourlyRate = Math.round(effectiveHourlyRate * 0.45);
  const paralegalShare = Math.max(0, Math.min(50, input.paralegalSharePct ?? 20)) / 100;

  const totalHours = profile.baseHours[input.complexity];
  const estimatedParalegalHours = Number((totalHours * paralegalShare).toFixed(1));
  const estimatedAttorneyHours = Number((totalHours - estimatedParalegalHours).toFixed(1));

  const filingAndExpenses =
    input.filingCostsOverride !== undefined && input.filingCostsOverride >= 0
      ? Math.round(input.filingCostsOverride)
      : Math.round(profile.typicalFilingAndCosts[input.complexity] * (0.85 + 0.15 * marketFactor));

  let attorneyFeeMid = 0;
  let paralegalFeeMid = 0;
  let estimatedRetainer = 0;
  let lowTotal = 0;
  let midTotal = 0;
  let highTotal = 0;
  let contingencyPct = 0;
  let contingencyFeeAmount = 0;
  let estimatedNetSettlement = 0;

  if (input.billingModel === 'hourly') {
    attorneyFeeMid = Math.round(estimatedAttorneyHours * effectiveHourlyRate);
    paralegalFeeMid = Math.round(estimatedParalegalHours * paralegalHourlyRate);
    midTotal = attorneyFeeMid + paralegalFeeMid + filingAndExpenses;
    lowTotal = Math.round((attorneyFeeMid + paralegalFeeMid) * 0.78 + filingAndExpenses);
    highTotal = Math.round((attorneyFeeMid + paralegalFeeMid) * 1.32 + filingAndExpenses * 1.2);
    estimatedRetainer = Math.max(
      1000,
      Math.round(((attorneyFeeMid + paralegalFeeMid) * (profile.retainerRatio || 0.35)) / 250) * 250
    );
  } else if (input.billingModel === 'flat-fee') {
    attorneyFeeMid = Math.round(profile.baseFlatFee * marketFactor * complexityMeta.flatFactor);
    paralegalFeeMid = 0;
    midTotal = attorneyFeeMid + filingAndExpenses;
    lowTotal = Math.round(attorneyFeeMid * 0.8 + filingAndExpenses);
    highTotal = Math.round(attorneyFeeMid * 1.25 + filingAndExpenses * 1.15);
    estimatedRetainer = Math.round((attorneyFeeMid * 0.5) / 100) * 100;
  } else {
    // Contingency billing (typically 33.3% pre-trial, 40% trial)
    const defaultPct =
      input.complexity === 'trial'
        ? profile.contingencyTrialPct || 40
        : profile.contingencyPreTrialPct || 33.3;
    contingencyPct =
      input.contingencyPctOverride && input.contingencyPctOverride > 0
        ? Math.min(50, input.contingencyPctOverride)
        : defaultPct;
    const settlement = Math.max(0, input.expectedSettlement ?? 50000);
    contingencyFeeAmount = Math.round((settlement * contingencyPct) / 100);
    attorneyFeeMid = contingencyFeeAmount;
    paralegalFeeMid = 0;
    midTotal = contingencyFeeAmount + filingAndExpenses;
    lowTotal = Math.round(contingencyFeeAmount * 0.9 + filingAndExpenses * 0.85);
    highTotal = Math.round(contingencyFeeAmount * 1.1 + filingAndExpenses * 1.25);
    estimatedRetainer = 0;
    estimatedNetSettlement = Math.max(0, settlement - contingencyFeeAmount - filingAndExpenses);
  }

  return {
    practiceLabel: profile.label,
    billingModel: input.billingModel,
    effectiveHourlyRate,
    paralegalHourlyRate,
    estimatedAttorneyHours,
    estimatedParalegalHours,
    attorneyFeeMid,
    paralegalFeeMid,
    filingAndExpenses,
    estimatedRetainer,
    lowTotal,
    midTotal,
    highTotal,
    contingencyPct,
    contingencyFeeAmount,
    estimatedNetSettlement,
    questionsToAsk: profile.questionsToAsk,
  };
}

export function legalEstimateToCsv(res: LegalCostResult): string {
  const rows: [string, string][] = [
    ['Practice Area', res.practiceLabel],
    ['Billing Model', res.billingModel],
    ['Attorney Hourly Rate (USD)', String(res.effectiveHourlyRate)],
    ['Paralegal Hourly Rate (USD)', String(res.paralegalHourlyRate)],
    ['Estimated Attorney Hours', String(res.estimatedAttorneyHours)],
    ['Estimated Paralegal Hours', String(res.estimatedParalegalHours)],
    ['Estimated Attorney Fees (USD)', String(res.attorneyFeeMid)],
    ['Estimated Paralegal Fees (USD)', String(res.paralegalFeeMid)],
    ['Court Filing & Case Expenses (USD)', String(res.filingAndExpenses)],
    ['Typical Upfront Retainer (USD)', String(res.estimatedRetainer)],
    ['Estimated Low Total (USD)', String(res.lowTotal)],
    ['Estimated Mid Total (USD)', String(res.midTotal)],
    ['Estimated High Total (USD)', String(res.highTotal)],
    ...(res.billingModel === 'contingency'
      ? ([
          ['Contingency Fee (%)', String(res.contingencyPct)],
          ['Estimated Net Settlement to Client (USD)', String(res.estimatedNetSettlement)],
        ] as [string, string][])
      : []),
    ['Disclaimer', 'Educational estimate only — NOT legal advice. Consult a licensed attorney.'],
  ];
  return ['Item,Value', ...rows.map(([k, v]) => `"${k}","${v.replace(/"/g, '""')}"`)].join('\n');
}
