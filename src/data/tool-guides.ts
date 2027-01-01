/**
 * Deep Semantic SEO, Informational & Educational Guides for High-Value Tools & Calculators.
 *
 * Rendered below the interactive tool on canonical English tool pages via `ToolLayout.astro`,
 * paired with `DefinedTermSet`, `SpeakableSpecification`, and `about`/`mentions` entity graphs
 * in JSON-LD so every calculator delivers genuine 2026–2027 educational depth, worked math,
 * reference benchmarks, and high-engagement reader value without inflating lightweight i18n configs.
 */

import { CORE_TOOL_GUIDES } from './tool-guides-core';

export interface ToolGuideTable {
  heading: string;
  caption?: string;
  columns: string[];
  rows: string[][];
}

export interface ToolGuideExample {
  heading: string;
  scenario: string;
  steps: string[];
  resultSummary: string;
}

export interface ToolGlossaryTerm {
  term: string;
  definition: string;
}

export interface ToolContextualLink {
  label: string;
  href: string;
  reason: string;
}

export interface ToolSourceLink {
  label: string;
  href: string;
}

export interface ToolEducationalGuide {
  /** Direct 45–65 word answer-first summary (eligible for Speakable & AI Overviews) */
  quickAnswer: string;
  /** Semantic NLP entities emitted in WebApplication JSON-LD `about` & `mentions` */
  semanticEntities: string[];
  /** Formula / Methodology deep dive */
  formulaHeading: string;
  formulaCode: string;
  formulaExplanation: string;
  /** Step-by-step worked numeric example */
  workedExample: ToolGuideExample;
  /** Structured HTML reference/benchmark table (verbatim-extractable by search & AI engines) */
  benchmarkTable: ToolGuideTable;
  /** High-intent common mistakes / expert checklist */
  mistakesHeading: string;
  commonMistakes: string[];
  /** Semantic glossary wired 1:1 to Schema.org `DefinedTermSet` */
  glossaryHeading: string;
  glossary: ToolGlossaryTerm[];
  /** Contextual internal workflow links (hub-and-spoke cluster reinforcement) */
  contextualLinks: ToolContextualLink[];
  /** Plain-text authoritative reference standards (E-E-A-T transparency) */
  sourcesNote: string;
  /** Optional direct primary-source citations (AI citability & verification) */
  sourceLinks?: ToolSourceLink[];
  /** Optional YMYL reminder box */
  ymylBanner?: string;
}

export const TOOL_GUIDES: Record<string, ToolEducationalGuide> = {
  'freelance-tax-calculator': {
    quickAnswer:
      'US freelancers and 1099 contractors owe 15.3% self-employment tax (12.4% Social Security up to the $184,500 2026 cap plus 2.9% Medicare) on 92.35% of net business profit, in addition to progressive federal and state income tax. Deducting half of self-employment tax, qualified business expenses, Solo 401(k) contributions, and the 20% Section 199A QBI deduction reduces your effective rate.',
    semanticEntities: [
      'IRS Schedule SE',
      'Form 1040-ES Quarterly Estimated Tax',
      '1099-NEC Self-Employment Income',
      'Social Security Wage Base Limit',
      'Section 199A QBI Deduction',
      'Schedule C Business Deductions',
      'Solo 401(k) and SEP-IRA',
      'FICA vs SECA Tax',
    ],
    formulaHeading: 'How 2026–2027 US Self-Employment & Quarterly 1040-ES Tax Is Calculated',
    formulaCode:
      'SE Tax = (Net Profit × 0.9235) × 15.3%  |  AGI = Net Profit + W-2 − (50% SE Tax) − Retirement  |  Quarterly 1040-ES = Total Annual Tax ÷ 4',
    formulaExplanation:
      'Unlike W-2 employees who split FICA taxes evenly with an employer (7.65% each), independent contractors pay both the employer and employee halves under SECA. To mirror the employer-side deduction, IRS Schedule SE multiplies your Schedule C net profit by 92.35% first, caps the 12.4% Social Security portion at $184,500 in 2026 ($192,300 in 2027) combined with any W-2 wages, and lets you deduct 50% of SE tax directly from Adjusted Gross Income before applying the standard deduction ($16,100 Single / $32,200 Married Filing Jointly in 2026; $16,600 / $33,200 in 2027) and the permanent 20% Qualified Business Income (QBI) deduction.',
    workedExample: {
      heading: 'Worked Example: Single 1099 Consultant Earning $100,000 With $15,000 Expenses',
      scenario:
        'A Single full-time freelancer bills $100,000 on 1099-NEC forms, logs $15,000 in deductible software, laptop, and home-office costs, contributes $5,000 to a Solo 401(k), lives in a 5% flat-tax state, and qualifies for the 20% QBI deduction.',
      steps: [
        'Schedule C Net Profit: $100,000 − $15,000 = $85,000.',
        'Schedule SE Taxable Base (92.35%): $85,000 × 0.9235 = $78,498.',
        'Self-Employment Tax (15.3%): $78,498 × 0.153 = $12,010 (deductible half = $6,005).',
        'Adjusted Gross Income: $85,000 − $6,005 − $5,000 Solo 401(k) = $73,995.',
        'Taxable Income after 2026 Single Standard Deduction ($16,100) and QBI 20% ($11,579): $46,316.',
        'Estimated Federal Income Tax (~$5,320) + State Tax (~$3,700) + SE Tax ($12,010) = ~$21,030/year (~$5,258 per Form 1040-ES quarter).',
      ],
      resultSummary:
        'Setting aside roughly 23% of every client invoice covers federal, state, and self-employment taxes with a small cushion—leaving approximately $63,970/year (~$5,331/month) in net take-home cash.',
    },
    benchmarkTable: {
      heading: '2026–2027 IRS Freelance Tax Thresholds & Form 1040-ES Deadlines',
      caption: 'Key federal self-employment figures and quarterly safe-harbor rules to check before remitting IRS payments.',
      columns: ['Tax Provision', '2026 Reference', '2027 Reference', 'Why It Matters for 1099 Filers'],
      rows: [
        ['Social Security Wage Base', '$184,500', '$192,300', '12.4% Social Security tax stops once combined W-2 + SE base hits this cap.'],
        ['Standard Deduction (Single)', '$16,100', '$16,600', 'Subtracted from AGI before progressive federal brackets apply.'],
        ['Standard Deduction (Married Joint)', '$32,200', '$33,200', 'Double the single deduction for joint household returns.'],
        ['Standard Deduction (Head of Household)', '$24,150', '$24,925', 'Applies to qualifying unmarried taxpayers supporting a dependent.'],
        ['Additional Medicare Tax (0.9%)', '>$200k Single / >$250k MFJ', '>$200k Single / >$250k MFJ', 'Applies on earned income exceeding statutory thresholds (no employer match).'],
        ['Form 1040-ES Quarterly Due Dates', 'Apr 15 · Jun 15 · Sep 15 · Jan 15', 'Apr 15 · Jun 15 · Sep 15 · Jan 15', 'Pay ≥90% of current-year tax or 100% (110% if AGI >$150k) of prior-year tax for safe harbor.'],
      ],
    },
    mistakesHeading: '5 Costly Freelance Tax Mistakes to Avoid',
    commonMistakes: [
      'Forgetting that 15.3% self-employment tax starts at just $400 of net profit—even if your standard deduction wipes out federal income tax completely.',
      'Pricing freelance hourly rates equal to a W-2 salary without adding 20%–30% for employer FICA, unpaid PTO, health insurance, and non-billable admin time.',
      'Missing the IRS safe-harbor rule (paying 100% of prior year tax, or 110% if prior AGI exceeded $150,000) and incurring avoidable Form 2210 underpayment penalties.',
      'Mixing personal and business bank accounts, which makes tracking legitimate Schedule C write-offs (software subscriptions, mileage, home-office square footage, health premiums) error-prone at tax time.',
      'Ignoring W-2 wage overlap when freelancing on the side—your day job pushes 1099 profit into higher marginal federal brackets while helping reach the Social Security cap sooner.',
    ],
    glossaryHeading: 'Key Freelance & 1099 Tax Terms',
    glossary: [
      {
        term: 'IRS Schedule SE',
        definition: 'The federal tax form used by sole proprietors, single-member LLCs, and 1099 contractors to calculate 15.3% Social Security and Medicare self-employment tax on 92.35% of net business profit.',
      },
      {
        term: 'Form 1040-ES',
        definition: 'The IRS estimated tax worksheet and payment voucher schedule used to pay federal income and self-employment taxes four times per year (April, June, September, and January).',
      },
      {
        term: 'Section 199A QBI Deduction',
        definition: 'The Qualified Business Income deduction allowing eligible pass-through business owners and freelancers to deduct up to 20% of qualified business profit, subject to high-income SSTB phase-out thresholds.',
      },
      {
        term: 'Safe Harbor Estimated Tax Rule',
        definition: 'An IRS protection waiving underpayment penalties if quarterly payments cover at least 90% of current-year tax liability or 100% of the prior year’s total tax (110% for high-AGI filers).',
      },
      {
        term: 'Effective vs. Marginal Tax Rate',
        definition: 'Your marginal rate is the tax percentage on your next dollar of profit, whereas your effective rate equals total taxes divided by total net profit.',
      },
    ],
    contextualLinks: [
      {
        label: 'Salary to Hourly Calculator',
        href: '/calculators/salary-to-hourly-calculator',
        reason: 'Convert your target post-tax freelance income into a sustainable hourly or project billing rate.',
      },
      {
        label: 'Free Invoice Generator',
        href: '/pdf-tools/invoice-generator',
        reason: 'Create clean itemized client invoices as PDF right in your browser to track 1099 revenue.',
      },
      {
        label: 'Loan & EMI Calculator',
        href: '/calculators/loan-emi-calculator',
        reason: 'Stress-test mortgage or equipment financing against your monthly after-tax freelance cash flow.',
      },
    ],
    sourcesNote:
      'Formulas aligned with IRS Schedule SE, Form 1040-ES, IRS Publication 505, and 2026–2027 inflation-adjusted federal thresholds. Educational estimate only—verify final filings with a licensed CPA.',
    sourceLinks: [
      { label: 'IRS Self-Employment Tax (Schedule SE)', href: 'https://www.irs.gov/businesses/small-businesses-self-employed/self-employment-tax-social-security-and-medicare-taxes' },
      { label: 'IRS Form 1040-ES Estimated Taxes', href: 'https://www.irs.gov/forms-pubs/about-form-1040-es' },
      { label: 'IRS Section 199A QBI Deduction', href: 'https://www.irs.gov/newsroom/qualified-business-income-deduction' },
    ],
    ymylBanner:
      'Educational Tax Planning Only (Not CPA Advice): Tax rules vary by state, city, entity election (Sole Prop vs. S-Corp), and itemized credits. Confirm binding quarterly payments with a licensed CPA or Enrolled Agent.',
  },

  'solar-savings-calculator': {
    quickAnswer:
      'Residential solar system size (kW) equals your target annual electricity usage (kWh) divided by local peak sun hours × 365 × a 0.80 AC/DC derating factor. In 2026–2027, average US cash installations cost $2.50–$3.50/watt ($18,000–$22,000 for 7–8 kW), and cash payback averages 7–10 years after the December 31, 2025 expiration of the 30% federal residential Section 25D credit.',
    semanticEntities: [
      'Kilowatt-Hour (kWh) Solar Sizing',
      'Peak Sun Hours',
      'AC/DC Solar Derate Factor',
      'Residential Solar Payback Period',
      'Net Metering and NEM 3.0 Net Billing',
      'Section 25D vs Section 48E Solar Credit',
      'Solar Panel Degradation Rate',
      'Monocrystalline 400W Solar Panels',
    ],
    formulaHeading: 'Residential Solar Sizing, Degradation & 25-Year Payback Formula',
    formulaCode:
      'Required kW = (Annual kWh × Offset %) ÷ (Peak Sun Hours × 365 × 0.80)  |  Year-N Savings = Year-1 kWh × (1 − 0.005)^(N−1) × Rate × (1 + Inflation)^(N−1)',
    formulaExplanation:
      'A solar array rarely delivers 100% of its laboratory DC nameplate wattage because of inverter conversion losses, roof heat, wiring resistance, and light dust. Applying a realistic 0.80 AC/DC derate factor prevents undersizing your array, while compounding a 0.5% annual panel degradation rate against 3%–4% utility rate inflation produces a grounded 25-year net profit forecast.',
    workedExample: {
      heading: 'Worked Example: $210/Month Electric Bill at $0.18/kWh (5.0 Peak Sun Hours)',
      scenario:
        'A homeowner paying $210/month at $0.18/kWh (~1,167 kWh/month, ~14,000 kWh/year) targets 90% offset at $2.80/watt cash installed cost, 0% federal credit (post-Section 25D cash baseline), and 3.5% annual utility rate inflation.',
      steps: [
        'Target Annual Solar Production: 14,000 kWh × 0.90 = 12,600 kWh/year.',
        'Raw System Size: 12,600 ÷ (5.0 × 365 × 0.80) = 8.63 kW → 22 modern 400W panels (8.80 kW array covering ~407 sq ft of roof).',
        'Cash Installation Cost ($2.80/W): 8,800 W × $2.80 = $24,640 (or ~$22,176 with a 10% state/utility rebate).',
        'Year-1 Production & Savings: 8.80 × 5.0 × 365 × 0.80 = 12,848 kWh × $0.18 = ~$2,313/year (~$193/month).',
        'Compounding Utility Escalation (3.5%/yr) vs. 0.5%/yr degradation: Break-even occurs around Year 9.3 cash (~8.4 years with 10% local rebate), generating >$58,000 in 25-year net profit.',
      ],
      resultSummary:
        'Even without the expired 30% residential Section 25D credit, rising utility electricity rates keep cash payback under 10 years in mid-to-high-rate markets—and much faster wherever state rebates or SRECs apply.',
    },
    benchmarkTable: {
      heading: '2026–2027 US Residential Solar Cost, Policy & Regional Benchmarks',
      caption: 'Reference ranges for comparing installer quotes without submitting your phone number to lead-gen aggregators.',
      columns: ['Metric / Region', 'Typical 2026–2027 Range', 'Impact on Payback'],
      rows: [
        ['Cash Installed Price per Watt', '$2.50 – $3.50 / W (avg ~$2.58–$2.84/W)', 'Every $0.30/W saved trims ~1 full year off payback on an 8 kW array.'],
        ['Federal Residential Credit (Sec. 25D)', 'Expired Dec 31, 2025 (0% cash)', 'Cash buyers now rely on state tax credits, utility rebates, and SRECs.'],
        ['Third-Party Solar Lease / PPA (Sec. 48E)', 'Commercial credit passed via lower rate', 'Compare total 25-year lease escalator payments vs. cash ownership carefully.'],
        ['Pacific NW / Cloudy Climates', '3.5 – 4.0 peak sun hours/day', 'Requires larger kW array per kWh; viable where utility rates exceed $0.18/kWh.'],
        ['Northeast / Midwest', '4.2 – 4.7 peak sun hours/day', 'High retail electricity rates ($0.20–$0.32/kWh) yield strong 7–9 year paybacks.'],
        ['Southwest / Sun Belt', '5.5 – 6.4 peak sun hours/day', 'Maximum output per panel; check NEM 3.0 / time-of-use export credits before sizing >85%.'],
      ],
    },
    mistakesHeading: '5 Solar Quote Traps Homeowners Should Catch Before Signing',
    commonMistakes: [
      'Confusing low-APR solar loan monthly payments with true cash price—many 3.99%–4.99% solar loans hide 20%–35% dealer origination fees baked directly into the principal.',
      'Assuming 1:1 retail net metering still applies—under California NEM 3.0 (Net Billing Tariff) and similar utility rules, midday grid exports earn a fraction of retail rates unless paired with home battery self-consumption.',
      'Relying on outdated pre-2026 online calculators that still automatically deduct an expired 30% federal residential Section 25D credit on cash purchases.',
      'Comparing total system quotes without normalizing to installed cash cost per watt ($/W) and verifying inverter, roof-penetration, and 25-year performance warranties.',
      'Installing panels over a 15-to-20-year-old asphalt roof that will need replacement soon (removing and reinstalling panels later often costs $3,000–$6,000).',
    ],
    glossaryHeading: 'Key Solar Energy & Payback Terms',
    glossary: [
      {
        term: 'Peak Sun Hours',
        definition: 'Equivalent daily hours of full 1,000 W/m² solar irradiance—typically 3.8 hours in cloudy northern states up to 6.2 hours in the US Southwest (not total daylight hours).',
      },
      {
        term: 'AC/DC System Derate Factor',
        definition: 'The efficiency multiplier (typically ~0.80) converting DC panel nameplate capacity into real AC electricity delivered to your home after inverter, wiring, temperature, and shading losses.',
      },
      {
        term: 'Net Metering vs. Net Billing (NEM 3.0)',
        definition: 'Traditional net metering credits exported solar power 1:1 against retail kWh, whereas Net Billing pays lower avoided-cost export rates, making battery storage or 75%–85% sizing more economical.',
      },
      {
        term: 'Solar Panel Degradation Rate',
        definition: 'The gradual efficiency drop of silicon photovoltaic cells—typically 0.4% to 0.5% per year, leaving ~88% of Year-1 output in Year 25.',
      },
      {
        term: 'Dealer Fee (Solar Financing)',
        definition: 'An upfront financing markup added to solar loan principal in exchange for an artificially low advertised interest rate; always compare against an itemized cash $/watt quote.',
      },
    ],
    contextualLinks: [
      {
        label: 'Loan & EMI Calculator',
        href: '/calculators/loan-emi-calculator',
        reason: 'Compare cash vs. home-equity or solar-loan monthly payments and lifetime interest.',
      },
      {
        label: 'Percentage Calculator',
        href: '/calculators/percentage-calculator',
        reason: 'Calculate exact rebate percentages, dealer fee markups, and year-over-year utility hikes.',
      },
      {
        label: 'Live Weather Forecast',
        href: '/calculators/weather-forecast',
        reason: 'Check local sunshine, cloud cover, and seasonal conditions for your city.',
      },
    ],
    sourcesNote:
      'Benchmarks informed by 2026 residential cash solar market averages ($2.50–$3.50/W), US EPA emissions conversion (~0.00040 metric tons CO₂/kWh), and current net-billing tariff structures. Obtain at least 3 itemized local installer quotes.',
    sourceLinks: [
      { label: 'US EPA Greenhouse Gas Equivalencies', href: 'https://www.epa.gov/energy/greenhouse-gas-equivalencies-calculator-calculations-and-references' },
      { label: 'NREL PVWatts Solar Resource Methodology', href: 'https://pvwatts.nrel.gov/' },
    ],
  },

  'legal-cost-calculator': {
    quickAnswer:
      'US attorneys average roughly $362/hour nationwide (ranging from ~$205/hour in lower-cost states to $500+/hour in major metros), with flat fees ($500–$3,500) common for wills, LLCs, and uncontested divorces, and contingency fees (33.3% pre-suit up to 40% at trial) standard in personal injury cases. Always verify whether third-party case costs are deducted before or after contingency splits.',
    semanticEntities: [
      'Attorney Hourly Rate',
      'IOLTA Legal Retainer Trust Account',
      'Contingency Fee Agreement',
      'Flat-Fee Legal Representation',
      'Paralegal Delegation Billing',
      'Court Filing Fees and Disbursements',
      'Unbundled Legal Services',
      'Written Engagement Letter',
    ],
    formulaHeading: 'How Hourly, Flat-Fee & Contingency Legal Bills Are Computed',
    formulaCode:
      'Blended Hourly Cost = Hours × [Attorney Rate × (1 − Paralegal %) + Paralegal Rate × Paralegal %] + Court Costs  |  Net Contingency Recovery = Settlement − (Settlement × Fee %) − Case Expenses',
    formulaExplanation:
      'Legal bills vary more by conflict level and discovery volume than by headline hourly rate alone. Delegating routine drafting, document indexing, and filing logistics to a paralegal (typically billed at 40%–50% of attorney rates) dramatically lowers blended hourly spend, while clarifying gross-vs-net expense deduction rules in a contingency contract can change your take-home settlement by thousands of dollars.',
    workedExample: {
      heading: 'Worked Example: $100,000 Personal Injury Settlement (Gross vs. Net Contingency Deduction)',
      scenario:
        'A plaintiff settles an auto-injury claim before trial for $100,000 under a 33.3% contingency agreement with $6,000 in medical records, filing, and expert expenses.',
      steps: [
        'Method A (Fee calculated on Gross Settlement — most common): Attorney fee = $100,000 × 33.3% = $33,300. Deducting $6,000 case costs leaves $60,700 before medical liens.',
        'Method B (Fee calculated on Net Settlement after costs): Net base = $100,000 − $6,000 = $94,000. Attorney fee = $94,000 × 33.3% = $31,302. Remaining payout = $62,698 before liens.',
        'Difference from a single sentence in the fee agreement: $1,998 extra kept by the client.',
        'If the same case proceeds to formal trial litigation at 40%, attorney fees rise by +$6,700 alongside higher deposition and expert witness costs.',
      ],
      resultSummary:
        'Asking how case expenses and medical liens are deducted BEFORE signing a contingency agreement or retainer letter protects your net financial outcome.',
    },
    benchmarkTable: {
      heading: '2026–2027 US Legal Billing Benchmarks by Practice Area',
      caption: 'Broad educational US ranges compiled from national legal-billing studies; local metro and firm rates vary significantly.',
      columns: ['Practice Area', 'Typical Billing Model', 'Common Rate / Fee Range', 'Primary Cost Driver'],
      rows: [
        ['Family Law & Divorce', 'Hourly + Retainer (or Flat Uncontested)', '$300–$360/hr · $2.5k–$7.5k retainer', 'Contested custody, business valuation, and trial days.'],
        ['Personal Injury / Auto', 'Contingency (% of recovery)', '33.3% settlement · 40% litigation/trial', 'Medical record costs, depositions, and expert witnesses.'],
        ['Estate Planning (Will/Trust)', 'Flat Fee Package', '$300–$1,500 will · $2,000–$5,000+ trust', 'Revocable living trusts, tax planning, and deed transfers.'],
        ['Business Formation / Contracts', 'Flat Fee or Hourly', '$500–$1,500 LLC · $350–$484+/hr corporate', 'Custom operating agreements, IP assignments, or disputes.'],
        ['Criminal Defense', 'Flat Fee or Hourly Retainer', '$250–$350/hr · $2k–$15k+ case flat', 'Misdemeanor vs. felony charges and jury trial preparation.'],
        ['Real Estate & Closing', 'Flat Fee or Hourly', '$330–$380/hr · $750–$2,500 closing', 'Title disputes, commercial lease negotiations, or litigation.'],
        ['Immigration Petitions', 'Flat Fee (plus USCIS fees)', '$200–$280/hr · $1.5k–$6k+ petition', 'Visa complexity, Requests for Evidence (RFEs), and appeals.'],
      ],
    },
    mistakesHeading: '5 Mistakes People Make Right Before Hiring a Lawyer',
    commonMistakes: [
      'Confusing an initial retainer deposit with the total price of the case—most retainers are replenished once billed hours exhaust the initial IOLTA trust balance.',
      'Sending ten separate short emails instead of one organized weekly summary, triggering multiple 6-minute (0.1 hr) minimum billing increments.',
      'Skipping a written scope check on whether paralegals handle routine administrative filings at lower rates or whether partners bill every minute personally.',
      'Overlooking third-party out-of-pocket disbursements (filing fees, process servers, court reporters, mediators, and expert witnesses) that sit outside flat or contingency fees.',
      'Hiring without comparing at least two licensed attorneys in the exact county/court where the case will be heard.',
    ],
    glossaryHeading: 'Key Attorney Billing & Fee Agreement Terms',
    glossary: [
      {
        term: 'IOLTA Trust Retainer',
        definition: 'An upfront client deposit held in a regulated Interest on Lawyers’ Trust Account; the firm draws funds only as hours are actually worked and itemized on monthly statements.',
      },
      {
        term: 'Contingency Fee',
        definition: 'A legal fee arrangement where the attorney charges no upfront hourly rate and instead collects an agreed percentage (commonly 33.3%–40%) only if money is recovered.',
      },
      {
        term: 'Billable Increment (0.1 Hour)',
        definition: 'The minimum time slice—typically 6 minutes (one-tenth of an hour)—charged for every phone call, email reply, or document review.',
      },
      {
        term: 'Case Disbursements / Costs',
        definition: 'Third-party out-of-pocket expenses including court filing fees, subpoenas, deposition transcripts, medical records, and expert witnesses billed separately from legal fees.',
      },
      {
        term: 'Unbundled Legal Services (Limited Scope)',
        definition: 'Hiring a lawyer strictly for specific tasks—such as reviewing a settlement agreement or drafting a single motion—rather than full end-to-end representation.',
      },
    ],
    contextualLinks: [
      {
        label: 'Child Support Estimator',
        href: '/calculators/child-support-estimator',
        reason: 'Model family-law support scenarios alongside legal representation budgets before mediation.',
      },
      {
        label: 'Privacy Policy & NDA Generator',
        href: '/text-tools/privacy-policy-nda-generator',
        reason: 'Prepare structured starter confidentiality drafts to lower attorney review hours.',
      },
      {
        label: 'Sign PDF Privately',
        href: '/pdf-tools/sign-pdf',
        reason: 'Review and add signatures to engagement letters locally without uploading documents.',
      },
    ],
    sourcesNote:
      'National attorney rate ranges draw on broad US legal industry benchmarks (~$362/hr average). Actual fees depend on state bar rules, local county rates, and written engagement contracts.',
    ymylBanner:
      'NOT LEGAL ADVICE (Google YMYL Disclosure): ToolsFlash.org is not a law firm and this calculator does not provide legal advice or establish an attorney-client relationship. Always request written fee quotes from a licensed attorney in your jurisdiction.',
  },

  'child-support-estimator': {
    quickAnswer:
      'Roughly 41 US states calculate child support using the Income Shares model (pooling both parents’ incomes, estimating combined child-rearing expenses, and splitting them proportionally with overnight parenting-time adjustments), while about 6 states (including Texas and Wisconsin) use Percentage-of-Income formulas. Even in 50/50 shared custody, the higher-earning parent typically pays a reduced equalizing transfer plus their share of health insurance and childcare.',
    semanticEntities: [
      'Income Shares Child Support Model',
      'Percentage-of-Income Child Support Model',
      '50/50 Shared Physical Custody Offset',
      'Overnight Parenting Time Threshold',
      'Combined Adjusted Gross Income',
      'Childcare and Health Insurance Add-Ons',
      'State Child Support Guideline Worksheet',
      'Self-Support Reserve',
    ],
    formulaHeading: 'Income Shares vs. Percentage-of-Income Child Support Formulas',
    formulaCode:
      'Income Shares: Parent Share % = Parent Income ÷ Combined Income  |  50/50 Offset Concept = Higher Earner Obligation − Lower Earner Obligation + Pro-Rated Add-Ons',
    formulaExplanation:
      'Under the Income Shares framework, states first look up a baseline monthly child-rearing cost from an economic table keyed to combined parental income and number of children. When parenting time crosses the state’s shared-custody threshold (often 92 to 128 overnights/year, up to 183 nights for 50/50), many states apply a 1.5× duplicated-housing multiplier and offset each parent’s proportional obligation so the child maintains comparable living standards in both homes.',
    workedExample: {
      heading: 'Worked Example: Two Children, $7,000 vs. $3,000 Monthly Gross, 50/50 Shared Custody',
      scenario:
        'Parent A earns $7,000/month (70% of combined $10,000 gross income), Parent B earns $3,000/month (30%), they share 2 children on a 50/50 schedule (183 overnights each), and monthly add-ons total $300 health insurance + $500 work-related daycare ($800 total).',
      steps: [
        'Combined Parental Gross Income: $7,000 + $3,000 = $10,000/month (70% / 30% income split).',
        'Standard Sole-Custody vs. 50/50 Offset: Without shared-custody credit, Parent A’s 70% share of base obligation is significantly higher than under an equal-overnight offset.',
        'Shared-Custody Reduction: Because Parent A directly feeds and houses the children 50% of the year, the overnight offset subtracts Parent B’s reciprocal 30% share, narrowing the net base transfer.',
        'Add-On Expense Proration: Parent A’s 70% share of $800 in children’s insurance and daycare equals $560/month (adjusted by whichever parent directly pays the insurer or daycare provider).',
      ],
      resultSummary:
        '50/50 shared custody lowers the monthly support transfer substantially compared to sole custody, but rarely drops payment to $0 unless both parents earn nearly identical incomes and split add-ons directly.',
    },
    benchmarkTable: {
      heading: 'Comparison of US Child Support Models Under Standard & 50/50 Custody',
      caption: 'How state statutory frameworks differ across the United States (always verify your state judiciary’s official worksheet).',
      columns: ['Guideline Feature', 'Income Shares (~41 States)', 'Percentage of Income (~6 States: TX, WI, AK, MS, NV, ND)'],
      rows: [
        ['Incomes Evaluated', 'Both parents’ gross or net incomes combined.', 'Primarily the paying (obligor) parent’s income.'],
        ['Typical 1-Child Base', 'Derived from state economic expenditure table.', 'Flat or tiered statutory % (e.g., 17% WI, 20% TX net resources).'],
        ['50/50 Shared Custody Rule', 'Built-in shared-parenting overnight credit & offset formula.', 'Dual-calculation offset (WI) or judicial deviation / agreed order (TX).'],
        ['Health Insurance & Daycare', 'Added on top and split proportionally by income share.', 'Handled via statutory medical support orders & separate expense splits.'],
        ['Income Base Used', 'Gross income in most states; net income in some (e.g., CA, IL, NY rules vary).', 'Net monthly resources (TX) or gross income (WI) depending on state statute.'],
      ],
    },
    mistakesHeading: '5 Common Child Support Calculation Misconceptions',
    commonMistakes: [
      'Assuming 50/50 joint custody automatically means $0 child support—courts look at both parenting time AND income disparity so the child does not face a sharp living-standard drop between homes.',
      'Confusing Gross Income vs. Net Income worksheets—some states start with pre-tax gross wages while others deduct federal/FICA taxes, mandatory union dues, and existing court-ordered support first.',
      'Ignoring credit for who directly pays the children’s health insurance premium or work-related childcare invoice, which must be netted out so neither parent double-pays.',
      'Counting daytime visits as overnights—nearly every state parenting-time adjustment specifically counts overnight stays where the child sleeps at that parent’s residence.',
      'Treating an informal verbal agreement as legally binding—only a signed court order or state child support agency modification legally changes an existing obligation.',
    ],
    glossaryHeading: 'Key Child Support & Custody Terms',
    glossary: [
      {
        term: 'Income Shares Model',
        definition: 'The child support framework used by ~41 US states that estimates what an intact family would spend on children from combined parental income and assigns each parent a proportional share.',
      },
      {
        term: 'Percentage-of-Income Model',
        definition: 'A statutory framework applying a set percentage (based on child count) to the paying parent’s income, often paired with dual-calculation offsets in equal shared custody.',
      },
      {
        term: 'Overnight Parenting Time Credit',
        definition: 'A mathematical adjustment reducing the base support transfer once the paying parent hosts the child beyond a state threshold (commonly 92–128 overnights/year).',
      },
      {
        term: 'Work-Related Childcare & Medical Add-Ons',
        definition: 'Separate child expenses—health insurance premiums, daycare required for work/school, and extraordinary medical costs—divided proportionally by parental income.',
      },
      {
        term: 'Imputed Income',
        definition: 'Income a family court assigns to a voluntarily unemployed or underemployed parent based on earning capacity rather than actual reported wages.',
      },
    ],
    contextualLinks: [
      {
        label: 'Legal Cost & Attorney Fee Calculator',
        href: '/calculators/legal-cost-calculator',
        reason: 'Estimate family-law retainer, mediation, and contested custody attorney budgets before consultation.',
      },
      {
        label: 'Salary to Hourly Calculator',
        href: '/calculators/salary-to-hourly-calculator',
        reason: 'Convert hourly wages or biweekly paychecks into exact monthly gross income for worksheet entry.',
      },
      {
        label: 'Date Difference Calculator',
        href: '/calculators/date-difference-calculator',
        reason: 'Count exact calendar days and overnight schedules across school-year and summer calendars.',
      },
    ],
    sourcesNote:
      'Model structure reflects National Conference of State Legislatures (NCSL) Income Shares and Percentage-of-Income frameworks. Official orders depend strictly on individual state guidelines.',
    sourceLinks: [
      { label: 'NCSL Child Support Guideline Models by State', href: 'https://www.ncsl.org/human-services/child-support-guideline-models' },
    ],
    ymylBanner:
      'NOT LEGAL ADVICE OR AN OFFICIAL COURT WORKSHEET: State statutes dictate exact tax deductions, low-income reserves, high-income caps, and judicial deviations. Always verify binding figures via your official state child support calculator or a licensed family law attorney.',
  },

  'privacy-policy-nda-generator': {
    quickAnswer:
      'Websites running Google AdSense must publish a Privacy Policy disclosing third-party advertising cookies, Google Ads Settings opt-out links, GDPR legal basis + IAB TCF consent management for EEA/UK visitors, and CCPA "Do Not Sell or Share" notices. For confidentiality contracts, use a One-Way NDA when hiring contractors and a Mutual NDA when both companies exchange proprietary data.',
    semanticEntities: [
      'Google AdSense Privacy Policy Requirements',
      'GDPR Article 6 Lawful Basis',
      'IAB Europe TCF Consent Management Platform',
      'CCPA CPRA Do Not Sell or Share',
      'Mutual vs One-Way Non-Disclosure Agreement',
      'Confidential Information Safe Harbors',
      'Survival Period Clause',
      'Semantic HTML Legal Policy Export',
    ],
    formulaHeading: 'Compliance Blueprint: AdSense Privacy Policy & 6 Essential NDA Clauses',
    formulaCode:
      'AdSense Compliance = Cookie Disclosure + Ads Settings Opt-Out + GDPR CMP + CCPA Rights  |  Enforceable NDA = Definition + 4 Exclusions + Permitted Use + Compelled Disclosure + Term/Survival + Return/Destruction',
    formulaExplanation:
      'Search engines, ad networks, and enterprise procurement teams check for exact statutory disclosures rather than vague boilerplate. A clean Privacy Policy maps each third-party vendor (advertising, analytics, contact forms) to clear user controls, while a balanced NDA narrows what counts as confidential, preserves the four standard public-domain safe harbors, and specifies an explicit survival window (typically 2–5 years).',
    workedExample: {
      heading: 'Worked Example: Launching a Content & Utility Website With Google AdSense',
      scenario:
        'A publisher launches a free tool and tutorial website monetized with Google AdSense, using GA4/GTM analytics and a contact form, serving global traffic across the US, EU, and UK.',
      steps: [
        'Enable the Google AdSense, Analytics, Contact Form, GDPR (EEA/UK), and CCPA (California) toggles inside the Privacy Policy tab.',
        'Generate the clean semantic HTML output and inspect every placeholder so all third-party vendors (Google AdSense, Google Tag Manager, hosting provider) match what actually runs on the domain.',
        'Verify the policy includes working links to Google Ads Settings (adssettings.google.com) and your site’s live Cookie Preferences control (Consent Mode v2 / IAB TCF CMP).',
        'Before sharing source code or ad-revenue metrics with an outside developer or agency, switch to the One-Way NDA tab, set a 3-year survival term and your governing state law, export to PDF, and sign locally.',
      ],
      resultSummary:
        'Publishing an accurate, custom-checked Privacy Policy alongside a functioning cookie banner closes one of the most frequent causes of Google AdSense policy review delays.',
    },
    benchmarkTable: {
      heading: 'One-Way (Unilateral) vs. Mutual (Bilateral) NDA Comparison',
      caption: 'Select the NDA direction that matches how confidential data actually moves between parties.',
      columns: ['Clause / Attribute', 'One-Way (Unilateral) NDA', 'Mutual (Bilateral) NDA'],
      rows: [
        ['Direction of Disclosure', 'One direction (Discloser → Recipient).', 'Both directions (Party A ↔ Party B).'],
        ['Who Is Legally Bound', 'Only the Recipient carries confidentiality duties.', 'Both companies are bound symmetrically.'],
        ['Typical Use Cases', 'Freelance contractors, agency pitches, hiring vendors, investor decks.', 'Joint ventures, M&A due diligence, SaaS API integrations, co-development.'],
        ['Typical Survival Term', '2 to 5 years post-termination (trade secrets longer).', '2 to 5 years post-termination (matched equally for both sides).'],
        ['Standard Exclusions', 'Public info, prior possession, independent creation, lawful third party.', 'Same four standard safe-harbor exclusions applied mutually.'],
      ],
    },
    mistakesHeading: '5 Legal Template Mistakes That Delay AdSense or Weaken NDAs',
    commonMistakes: [
      'Publishing a generic Privacy Policy that claims "we use zero cookies" while running Google AdSense or Google Analytics scripts—contradicting real network requests fails publisher audits.',
      'Omitting an explicit opt-out link to Google Ads Settings or a certified EEA/UK Consent Management Platform (CMP) notice when serving personalized ads.',
      'Using an overly broad NDA definition ("everything ever discussed forever") without standard safe-harbor exclusions, which courts frequently narrow or refuse to enforce.',
      'Forgetting a Compelled Disclosure clause explaining what happens if a court subpoena or regulator legally forces the recipient to turn over records.',
      'Signing a downloadable template without filling in the real legal entity name (LLC/Inc vs. individual), effective date, and governing jurisdiction.',
    ],
    glossaryHeading: 'Key Privacy Compliance & NDA Terms',
    glossary: [
      {
        term: 'Consent Management Platform (CMP)',
        definition: 'A cookie and privacy preference interface integrated with Google Consent Mode v2 and IAB Europe TCF to collect, store, and honor user consent choices in the EEA and UK.',
      },
      {
        term: 'CCPA / CPRA Opt-Out of Sharing',
        definition: 'The California Consumer Privacy Act right allowing residents to opt out of the sale or cross-context behavioral advertising sharing of personal identifiers.',
      },
      {
        term: 'Confidentiality Safe-Harbor Exclusions',
        definition: 'The four standard NDA exceptions exempting information that is public, previously known, independently developed, or lawfully received from an unrestricted third party.',
      },
      {
        term: 'Survival Clause',
        definition: 'The contract provision specifying how many years confidentiality duties remain legally binding after business discussions or contractor work end.',
      },
      {
        term: 'Compelled Disclosure Notice',
        definition: 'An NDA rule allowing compliance with a lawful subpoena or court order while requiring prompt notice so the disclosing party may seek a protective order.',
      },
    ],
    contextualLinks: [
      {
        label: 'Text to PDF Converter',
        href: '/text-tools/text-to-pdf',
        reason: 'Turn your generated NDA plain text into a cleanly paginated PDF ready for signature.',
      },
      {
        label: 'Sign PDF Online (Local)',
        href: '/pdf-tools/sign-pdf',
        reason: 'Add your handwritten signature to NDA PDFs locally inside your browser with zero cloud uploads.',
      },
      {
        label: 'Legal Cost Calculator',
        href: '/calculators/legal-cost-calculator',
        reason: 'Budget attorney flat-fee contract review costs before signing high-stakes agreements.',
      },
    ],
    sourcesNote:
      'Checklist reflects Google AdSense Required Content policies, GDPR Art. 6 & IAB TCF requirements, CCPA/CPRA disclosures, and standard US commercial NDA structure.',
    sourceLinks: [
      { label: 'Google AdSense Required Privacy Disclosures', href: 'https://support.google.com/adsense/answer/1348695' },
      { label: 'Google Ads Settings (User Opt-Out)', href: 'https://adssettings.google.com/' },
    ],
    ymylBanner:
      'NOT LEGAL ADVICE: Generated Privacy Policies and NDAs are starter educational drafts only. Have a licensed attorney review compliance documents—especially for HIPAA, fintech, SaaS DPAs, or children’s platforms.',
  },

  'utm-roas-calculator': {
    quickAnswer:
      'Break-Even ROAS equals 1 divided by your true contribution margin (AOV minus COGS, shipping/3PL, merchant fees, and returns buffer)—so a 50% margin requires 2.0× ROAS just to avoid losing money. On the tracking side, Google Analytics 4 relies strictly on lowercase utm_medium values (cpc, paid-social, email, display, affiliate) to classify campaigns cleanly instead of dumping sessions into "Unassigned".',
    semanticEntities: [
      'Google Analytics 4 Default Channel Grouping',
      'UTM Parameters (utm_source, utm_medium, utm_campaign)',
      'Break-Even ROAS Formula',
      'Contribution Margin per Order',
      'Cost Per Acquisition (CPA)',
      'Average Order Value (AOV)',
      'GA4 Unassigned Traffic Audit',
      'Auto-Tagging gclid vs Manual UTM',
    ],
    formulaHeading: 'Break-Even ROAS, True Ad Profit & GA4 UTM URL Formulas',
    formulaCode:
      'ROAS = Ad Revenue ÷ Ad Spend  |  Break-Even ROAS = 1 ÷ Contribution Margin %  |  Net Profit = (Revenue × Gross Margin %) − Ad Spend − Agency/Tool Fees',
    formulaExplanation:
      'Top-line ROAS is dangerously misleading when gross margins vary across products. Measuring Break-Even ROAS from true contribution margin (after product COGS, fulfillment/shipping, payment processing fees, and return rates) establishes your hard profitability floor before scaling budgets, while standardized lowercase UTMs ensure GA4 attributes every conversion to the right acquisition channel.',
    workedExample: {
      heading: 'Worked Example: E-Commerce Paid Search Campaign ($2,000 Spend, $10,000 Revenue, 50% Margin)',
      scenario:
        'A store sells a $100 AOV product with $30 COGS, $10 shipping/fulfillment, $3 payment fee, and $7 returns buffer ($50 variable cost = 50% contribution margin). The campaign spends $2,000 across 2,000 clicks ($1.00 CPC) to win 100 orders ($10,000 revenue) plus $500 in creative/agency fees.',
      steps: [
        'Gross Campaign ROAS: $10,000 ÷ $2,000 = 5.0× (500% return on ad spend).',
        'Break-Even ROAS Floor: 1 ÷ 0.50 contribution margin = 2.0× (any ROAS below 2.0× loses money on every order).',
        'Gross Profit Generated: $10,000 × 50% = $5,000 before marketing spend.',
        'True Net Profit After Ads & Fees: $5,000 − $2,000 ad spend − $500 fees = +$2,500 net profit ($20 CPA, +100% net ROI).',
      ],
      resultSummary:
        'If the same store dropped its gross margin to 20%, Break-Even ROAS would jump to 5.0×—turning an apparently strong 4.0× ROAS campaign into a net cash loss.',
    },
    benchmarkTable: {
      heading: 'GA4 Recognized utm_medium Values (Preventing "Unassigned" Traffic)',
      caption: 'Google Analytics 4 Default Channel Groupings are case-sensitive and strictly read utm_medium.',
      columns: ['GA4 Default Channel', 'Recommended utm_medium', 'Example utm_source', 'Common Tagging Trap'],
      rows: [
        ['Paid Search', 'cpc · ppc · paidsearch', 'google · bing', 'Using "sem" or "paid_search_us" falls into Unassigned.'],
        ['Paid Social', 'paid-social · paidsocial', 'meta · linkedin · x', 'Using "social" without a paid indicator misclassifies as Organic Social.'],
        ['Email', 'email · e-mail', 'klaviyo · newsletter', 'Capitalizing "Email" splits GA4 reporting into duplicate rows.'],
        ['Display', 'display · banner · cpm', 'gdn · programmatic', 'Forgetting utm_content hides which ad banner size drove conversions.'],
        ['Affiliates', 'affiliate', 'partner-blog · impact', 'Mixing "referral" instead of "affiliate" blurs partner payout attribution.'],
      ],
    },
    mistakesHeading: '5 Marketing Attribution & ROAS Mistakes That Drain Ad Budgets',
    commonMistakes: [
      'Putting UTM tags on internal links inside your own website—clicking an internal UTM link overwrites the visitor’s real acquisition source and starts a broken GA4 session.',
      'Confusing gross product markup with true contribution margin by omitting shipping, 3PL pick-and-pack, Stripe/PayPal processing fees (~2.9%), and return rates.',
      'Mixing uppercase and lowercase UTM tags ("Facebook" vs. "facebook") across team members, fragmenting GA4 campaign reports into scattered duplicate rows.',
      'Overriding Google Ads auto-tagging (gclid) with inconsistent manual mediums instead of keeping clean utm_campaign / utm_content parameters aligned with GA4 rules.',
      'Evaluating subscription or repeat-purchase products purely on Day-1 ROAS without factoring 90-day or 12-month Customer Lifetime Value (LTV).',
    ],
    glossaryHeading: 'Key UTM & Paid Media Profitability Terms',
    glossary: [
      {
        term: 'Break-Even ROAS',
        definition: 'The exact revenue-to-ad-spend ratio (1 ÷ contribution margin) where paid campaign profit equals zero—defining the minimum profitable target before scaling.',
      },
      {
        term: 'Contribution Margin',
        definition: 'Average Order Value minus all per-order variable costs (COGS, shipping, packaging, merchant fees, and returns) available to pay for advertising and fixed overhead.',
      },
      {
        term: 'GA4 Default Channel Grouping',
        definition: 'Google Analytics 4’s built-in rule set that maps utm_source and utm_medium combinations into macro channels such as Paid Search, Paid Social, Email, or Unassigned.',
      },
      {
        term: 'CPA (Cost Per Acquisition)',
        definition: 'Total ad spend divided by total completed conversions or orders—used alongside Break-Even CPA to cap ad bids.',
      },
      {
        term: 'ROAS vs. MER (Marketing Efficiency Ratio)',
        definition: 'ROAS measures platform-attributed revenue divided by one channel’s spend, whereas MER divides total store revenue by blended marketing spend across all channels.',
      },
    ],
    contextualLinks: [
      {
        label: 'QR Code Generator (Static)',
        href: '/developer-tools/qr-code-generator',
        reason: 'Encode your freshly built UTM campaign URL into a print-ready SVG or PNG QR code for offline tracking.',
      },
      {
        label: 'AI Token & LLM Cost Calculator',
        href: '/developer-tools/ai-token-cost-calculator',
        reason: 'Forecast API spend for AI marketing workflows and automated ad-copy pipelines.',
      },
      {
        label: 'Percentage Calculator',
        href: '/calculators/percentage-calculator',
        reason: 'Compute quick conversion-rate lifts, discount margins, and period-over-period CPA changes.',
      },
    ],
    sourcesNote:
      'Channel taxonomy aligns with official Google Analytics 4 Default Channel Grouping documentation and standard e-commerce unit-economics contribution margin accounting.',
    sourceLinks: [
      { label: 'Google Analytics 4 Default Channel Groupings', href: 'https://support.google.com/analytics/answer/9756891' },
    ],
  },

  'gif-maker': {
    quickAnswer:
      'An animated GIF89a stores up to 256 indexed colors per frame compressed with LZW encoding and frame-delay metadata in centiseconds (1/100 s). Keeping canvas width between 480 and 640 px and delay between 150–300 ms (3–6 FPS) produces crisp, lightweight animations under 1–2 MB for blogs, docs, Slack, Discord, and email—encoded 100% locally via HTML5 Canvas with zero watermarks.',
    semanticEntities: [
      'GIF89a Specification',
      'LZW Lossless Compression',
      '256-Color Indexed Palette',
      'Floyd-Steinberg Error Diffusion Dithering',
      'Frame Delay Centiseconds and FPS',
      'NETSCAPE2.0 Infinite Loop Block',
      'HTML5 Canvas Local Encoding',
      'Contain vs Cover Aspect Ratio Fit',
    ],
    formulaHeading: 'GIF Frame Rate (FPS), Centisecond Delay & File Size Relationship',
    formulaCode:
      'FPS = 1000 ÷ Delay (ms)  |  GIF89a Frame Delay = round(Delay_ms ÷ 10) centiseconds  |  Uncompressed Frame Pixels = Width × Height × Frame Count',
    formulaExplanation:
      'Unlike MP4 video which predicts motion between keyframes, GIF89a encodes every frame as an 8-bit indexed bitmap (maximum 256 colors) compressed with LZW. Because file size grows almost linearly with pixel area (Width × Height) and frame count, dropping width from 1080 px to 540 px cuts pixel count by 75%—often shrinking a 6 MB animation down to ~1.2 MB while remaining razor-sharp inside chat apps and email clients.',
    workedExample: {
      heading: 'Worked Example: 12-Slide Software Product Demo for Documentation & Email',
      scenario:
        'A product designer captures 12 crisp PNG screenshots (1280×720) showing a 4-step browser workflow and wants a smooth looping GIF under 1.5 MB for an email newsletter and GitHub README.',
      steps: [
        'Drop all 12 PNGs into GIF Maker and verify chronological frame order using Move Left / Move Right.',
        'Choose 640 px width (Contain mode so zero UI edges get cropped) and set delay to 400 ms (2.5 FPS) so readers comfortably absorb each UI step.',
        'Turn dithering off for flat UI screenshots (reducing LZW noise and cutting file size ~25% compared to dithered photographs).',
        'Keep Loop Count at 0 (Infinite via NETSCAPE2.0 extension block) and encode locally in browser memory—zero files uploaded.',
      ],
      resultSummary:
        'Exporting at 640 px / 2.5 FPS with clean flat UI colors keeps the 12-frame tutorial GIF lightweight, fast-loading on mobile, and universally playable in Gmail, Outlook, Slack, and Markdown docs.',
    },
    benchmarkTable: {
      heading: 'Recommended GIF Maker Settings by Use Case',
      caption: 'Balance smoothness, color quality, and download speed across common publishing channels.',
      columns: ['Use Case', 'Recommended Width', 'Delay (ms) / FPS', 'Dithering & Fit Mode'],
      rows: [
        ['Product Tutorial / UI Steps', '600 – 720 px', '300 – 600 ms (1.7 – 3.3 FPS)', 'Dither Off · Contain (no cropped edges)'],
        ['Stop-Motion / Photo Burst', '480 – 540 px', '80 – 140 ms (7 – 12.5 FPS)', 'Dither On · Cover (smooth gradients)'],
        ['Email Newsletter Banner', '500 – 600 px', '500 – 1000 ms (1 – 2 FPS)', 'Dither Off · 3–6 frames (<1 MB target)'],
        ['Slack / Discord Reaction', '320 – 480 px', '80 – 120 ms (8 – 12 FPS)', 'Dither On · Square 1:1 Cover'],
        ['Before / After Comparison', '640 – 800 px', '900 – 1500 ms (0.7 – 1.1 FPS)', 'Dither On · 2 frames Contain'],
      ],
    },
    mistakesHeading: '5 Mistakes That Cause Blurry or Bloated Animated GIFs',
    commonMistakes: [
      'Using 1200+ px full-resolution camera photos for 30+ frames, which creates 15–30 MB files that email clients refuse to load and mobile pages stall on.',
      'Leaving dithering enabled on crisp screenshots with solid white or dark backgrounds, introducing speckled pixel noise that defeats LZW compression.',
      'Setting frame delay below 20 ms (50+ FPS)—most browsers clamp sub-20 ms GIF delays up to 100 ms automatically, causing animations to play much slower than expected.',
      'Mixing portrait and landscape photos in Cover mode without checking the preview first, accidentally slicing off headlines or faces.',
      'Uploading private product mockups or family photos to watermarked cloud GIF sites when HTML5 Canvas + LZW encodes everything cleanly in local memory.',
    ],
    glossaryHeading: 'Key Animated GIF & Encoding Terms',
    glossary: [
      {
        term: 'GIF89a Standard',
        definition: 'The 1989 CompuServe Graphics Interchange Format specification supporting multi-frame animations, centisecond frame timing, transparency, and looping metadata.',
      },
      {
        term: 'LZW Compression',
        definition: 'Lempel-Ziv-Welch lossless dictionary compression used inside GIF files—achieving highest ratios on clean solid colors and repetitive UI regions.',
      },
      {
        term: 'Error-Diffusion Dithering',
        definition: 'A pixel-pattern technique blending available colors from the 256-color palette to simulate smooth photographic gradients without harsh color banding.',
      },
      {
        term: 'Centisecond Delay',
        definition: 'GIF timing resolution measured in hundredths of a second (10 ms units), meaning a 120 ms frame delay encodes as 12 centiseconds.',
      },
      {
        term: 'NETSCAPE2.0 Application Extension',
        definition: 'The standard metadata block embedded inside animated GIFs telling browsers whether to loop infinitely (0) or stop after a specific repeat count.',
      },
    ],
    contextualLinks: [
      {
        label: 'Video to GIF Converter',
        href: '/video-tools/video-to-gif',
        reason: 'Turn MP4, MOV, or WebM video recordings into animated GIFs locally via FFmpeg WebAssembly.',
      },
      {
        label: 'Resize Image Locally',
        href: '/image-tools/resize-image',
        reason: 'Standardize mixed-aspect source photos before combining them into a uniform animation.',
      },
      {
        label: 'Compress Image to 50KB–200KB',
        href: '/image-tools/compress-image',
        reason: 'Shrink static JPG, PNG, and WebP web graphics right inside your browser.',
      },
    ],
    sourcesNote:
      'Encoder implements the official GIF89a binary layout, LZW variable-width code compression, and NETSCAPE2.0 loop headers purely in client-side TypeScript.',
  },

  'sun-moon-rising-calculator': {
    quickAnswer:
      'Your astrological "Big Three" maps three astronomical positions at birth: the Sun sign (ecliptic longitude moving ~1°/day, reflecting core identity), the Moon sign (moving ~13.2°/day, reflecting emotional instincts), and the Rising sign or Ascendant (the zodiac degree rising on the eastern horizon via Local Sidereal Time, shifting every ~2 hours and setting the 1st House and Chart Ruler).',
    semanticEntities: [
      'Astrology Big Three (Sun Moon Rising)',
      'Ascendant (Rising Sign) Calculation',
      'Local Sidereal Time (LST)',
      'Greenwich Sidereal Time (GST)',
      'Tropical Western Zodiac Ecliptic',
      'Chart Ruler Planet',
      'Elements and Modalities',
      'Obliquity of the Ecliptic',
    ],
    formulaHeading: 'Astronomical Formula for the Rising Sign (Ascendant)',
    formulaCode:
      'LST = GST + (Longitude ÷ 15)  |  λ_Asc = arctan( cos(θ_L) ÷ −[sin(θ_L)·cos(ε) + tan(φ)·sin(ε)] )',
    formulaExplanation:
      'Calculating an accurate Ascendant requires converting your local birth clock time into UTC (accounting for historical Daylight Saving Time), computing Greenwich Sidereal Time (GST) from the Julian Day, shifting by your birth city’s longitude to obtain Local Sidereal Time (θ_L), and projecting Earth’s ~23.44° axial obliquity (ε) onto your birthplace latitude (φ). Because Earth rotates 360° in ~23h 56m, the eastern horizon crosses a new 30° zodiac sign roughly every two hours.',
    workedExample: {
      heading: 'Worked Example: Why Exact Birth Time & City Change the Rising Sign',
      scenario:
        'Two people are born on January 1, 2000 at 12:00 UTC—one in London (51.51° N, 0.13° W) and one in New York (40.71° N, 74.01° W, local 7:00 AM EST).',
      steps: [
        'Sun Ecliptic Longitude at J2000.0 (2000-01-01 12:00 UTC): ~280.4° → Capricorn 10° (identical for both cities).',
        'Moon Ecliptic Longitude: ~223° → Scorpio 13° (identical for both cities at the exact same UTC instant).',
        'Rising Sign (Ascendant): Because London and New York sit ~74° of longitude apart (~5 hours of sidereal rotation), each city faces a completely different eastern horizon zodiac sign—giving both individuals different 1st Houses and different Chart Rulers despite sharing the exact same Sun and Moon.',
      ],
      resultSummary:
        'Even a 15-minute error near a sign boundary (29° to 0°) can shift your Rising sign and Chart Ruler, which is why birth-certificate timestamps matter most for Ascendant calculations.',
    },
    benchmarkTable: {
      heading: 'The Astrology Big Three Compared: Orbital Speed, Meaning & Data Needed',
      caption: 'Understanding what each placement measures and which birth details are required.',
      columns: ['Placement', 'Movement Speed', 'Traditional Psychological Role', 'Required Birth Data'],
      rows: [
        ['Sun Sign', '~1° per day (~30 days/sign)', 'Conscious identity, core drive, vitality, life direction.', 'Birth date (time helpful only on cusp dates).'],
        ['Moon Sign', '~13.2° per day (~2.5 days/sign)', 'Inner emotional landscape, instincts, stress response, comfort.', 'Birth date (exact time needed if Moon changed signs that day).'],
        ['Rising Sign (Ascendant)', '~1° every 4 min (~2 hours/sign)', 'First impression, outward style, 1st House & Chart Ruler.', 'Exact birth date, exact birth minute, AND birth city (lat/lon).'],
      ],
    },
    mistakesHeading: '5 Common Birth Chart & Rising Sign Calculation Mistakes',
    commonMistakes: [
      'Forgetting Daylight Saving Time (+1 hour) for summer births, which shifts Local Sidereal Time by 15°—half an entire zodiac sign.',
      'Guessing "around noon" when birth time is unknown and treating the resulting Rising sign as real; always check the "Unknown birth time" box instead so you see honest Sun and Moon boundary checks.',
      'Confusing Tropical Western astrology (anchored to the Vernal Equinox at 0° Aries) with Vedic Sidereal astrology (shifted ~24° by the Lahiri ayanamsha).',
      'Entering a city several time zones away instead of your actual birth location or custom latitude/longitude coordinates.',
      'Treating zodiac cusp dates as "two Sun signs at once"—astronomically the Sun occupies one exact ecliptic degree at the minute of birth.',
    ],
    glossaryHeading: 'Key Natal Chart & Astronomical Terms',
    glossary: [
      {
        term: 'Ascendant (Rising Sign)',
        definition: 'The zodiac sign and exact degree intersecting the eastern horizon at the moment and geographic location of birth, anchoring the 1st House.',
      },
      {
        term: 'Local Sidereal Time (LST)',
        definition: 'Star-referenced rotational time adjusted for birthplace longitude, used to determine which degree of the ecliptic is rising in the east.',
      },
      {
        term: 'Chart Ruler',
        definition: 'The planetary ruler associated with your Rising sign (such as Mars for Aries Rising or Venus for Taurus/Libra Rising).',
      },
      {
        term: 'Tropical vs. Sidereal Zodiac',
        definition: 'Tropical astrology aligns 0° Aries with the March equinox season, whereas Sidereal (Vedic) astrology aligns with fixed star constellations (~24° offset).',
      },
      {
        term: 'Elements & Modalities',
        definition: 'The four elemental temperaments (Fire, Earth, Air, Water) and three operational modes (Cardinal, Fixed, Mutable) summarizing your Big Three balance.',
      },
    ],
    contextualLinks: [
      {
        label: 'Chinese Gender Predictor & Lunar Chart',
        href: '/calculators/chinese-gender-predictor',
        reason: 'Explore traditional Chinese Lunar Age (Xusui) and 2026–2027 lunar calendar lookups locally.',
      },
      {
        label: 'World Clock & Time Zone Converter',
        href: '/calculators/world-clock-timezone-converter',
        reason: 'Verify UTC offsets and Daylight Saving Time conventions across global birth cities.',
      },
      {
        label: 'Exact Age Calculator',
        href: '/calculators/age-calculator',
        reason: 'Calculate exact years, months, days, and next birthday countdown locally.',
      },
    ],
    sourcesNote:
      'Ephemeris math uses Jean Meeus solar/lunar longitude equations and standard spherical-trigonometry Ascendant geometry. Cultural & educational reflection only.',
  },

  'ai-token-cost-calculator': {
    quickAnswer:
      'LLM API bills equal (Uncached Input Tokens × Input Rate) + (Cached Input Tokens × Cache Rate) + (Output Tokens × Output Rate), scaled by daily requests × 30. Because autoregressive output tokens cost 3×–8× more than parallel prefill input tokens, keeping JSON outputs concise, enabling 75%–90% prompt caching on system prompts, and routing simple tasks to Fast/Budget models cuts production AI spend by 60%–85%.',
    semanticEntities: [
      'Byte-Pair Encoding (BPE) Tokenization',
      'LLM Prefill vs Autoregressive Decode',
      'Prompt Caching Cost Savings',
      'Per-Million Token Pricing ($/1M)',
      'Model Routing Architecture',
      'Structured JSON Token Overhead',
      'RAG Context Window Economics',
      'Monthly AI API Forecasting',
    ],
    formulaHeading: 'LLM Monthly API Spend & Prompt Caching Formula',
    formulaCode:
      'Monthly Cost = 30 × Daily Requests × [ (Input × (1 − Cache%) × P_in + Input × Cache% × P_cache + Output × P_out) ÷ 1,000,000 ]',
    formulaExplanation:
      'In English prose, 1 token averages ~4 characters (~0.75 words), whereas nested JSON punctuation, minified code, and non-Latin scripts often average 1.5–2.5 characters per token. Because providers charge per 1,000,000 tokens with separate input, cached-input (often 75%–90% discounted), and output tiers, accurate pre-launch budgeting depends heavily on realistic output lengths and cache hit ratios.',
    workedExample: {
      heading: 'Worked Example: 1,000 Daily RAG Agent Calls (2,000 Input / 500 Output Tokens)',
      scenario:
        'A SaaS support assistant sends a 1,500-token static system prompt + 500-token user query (2,000 input tokens total) and generates 500 output tokens across 1,000 requests/day (30,000 requests/month = 60M input + 15M output tokens/month).',
      steps: [
        'Without Prompt Caching on a $3.00 / $15.00 per-1M frontier tier: (60 × $3.00) + (15 × $15.00) = $180 + $225 = $405/month.',
        'With 75% Prompt Cache Hit Rate (90% discount on cached prefix): Input cost drops from $180 to ~$58.50/month → total ~$283.50/month ($121.50/month saved).',
        'Routing 70% of routine FAQ tickets to a Fast/Mini tier ($0.30 / $1.20 per 1M) cuts blended monthly spend below $120/month without hurting answer quality on complex escalations.',
      ],
      resultSummary:
        'Output tokens alone drove more than half the baseline bill—making concise response caps and tiered model routing your two biggest cost levers.',
    },
    benchmarkTable: {
      heading: 'Token Density & Model Tier Selection Reference',
      caption: 'Rules of thumb for estimating prompt token counts and choosing the right cost tier.',
      columns: ['Workload / Tier', 'Approx. Token Density / Pattern', 'Best Production Use Cases'],
      rows: [
        ['English Prose & Articles', '~4 chars / token (~133 tokens per 100 words)', 'Summarization, drafting, customer email replies.'],
        ['JSON, SQL & Source Code', '~2.5 – 3.5 chars / token (high punctuation)', 'Structured extraction, tool calling, code generation.'],
        ['Non-Latin / CJK / Arabic Scripts', '~1.2 – 2.5 chars / token (varies by tokenizer)', 'Always budget 1.5×–2.5× higher token counts for multilingual apps.'],
        ['Budget / Flash / Mini Tier', 'Lowest $/1M input & output', 'Classification, entity extraction, moderation, high-volume RAG routing.'],
        ['Frontier Reasoning Tier', 'Higher $/1M + optional thinking tokens', 'Multi-step coding, legal/financial synthesis, complex agent planning.'],
      ],
    },
    mistakesHeading: '5 AI API Budgeting Mistakes Engineering Teams Make',
    commonMistakes: [
      'Estimating bills strictly from input prompt length while overlooking that 500–1,000 verbose output tokens cost 3×–8× more per token than inputs.',
      'Placing dynamic timestamps or user IDs at the very top of the system prompt, which breaks prefix matching and drops prompt-cache hit rates to 0%.',
      'Passing uncompacted multi-turn conversation histories back on every turn—causing token usage to grow quadratically across long chat sessions.',
      'Ignoring reasoning / thinking tokens in reasoning models, which bill at full output rates even when hidden from the end user.',
      'Pasting proprietary customer records or production system prompts into server-logged web tokenizers instead of a 100% browser-local counter.',
    ],
    glossaryHeading: 'Key LLM Token & API Pricing Terms',
    glossary: [
      {
        term: 'BPE Token',
        definition: 'A sub-word text chunk generated by Byte-Pair Encoding vocabularies—typically ~4 characters or 0.75 English words, serving as the billing unit for LLM APIs.',
      },
      {
        term: 'Prompt Caching',
        definition: 'An API optimization that caches repeated static system instructions or tool schemas in GPU memory, discounting repeated input tokens by 75%–90%.',
      },
      {
        term: 'Prefill vs. Decode',
        definition: 'Prefill processes all input tokens simultaneously in parallel, while Decode generates output tokens sequentially—explaining why output tokens cost several times more.',
      },
      {
        term: 'Model Routing',
        definition: 'An engineering pattern sending simple classification/extraction queries to fast low-cost models while escalating only complex queries to frontier models.',
      },
      {
        term: 'Context Window',
        definition: 'The maximum combined input plus output tokens a model can process in a single request (ranging from 128K to 1M+ tokens).',
      },
    ],
    contextualLinks: [
      {
        label: 'JSON Formatter & Validator',
        href: '/developer-tools/json-formatter',
        reason: 'Minify verbose API payloads and schemas locally to shave unnecessary whitespace tokens.',
      },
      {
        label: 'Word & Character Counter',
        href: '/text-tools/word-counter',
        reason: 'Measure prompt word counts, character counts, and reading length side by side.',
      },
      {
        label: 'UTM Link Builder & ROAS Calculator',
        href: '/developer-tools/utm-roas-calculator',
        reason: 'Model SaaS customer acquisition cost (CPA) alongside per-user LLM inference costs.',
      },
    ],
    sourcesNote:
      'Reference pricing models public standard text API structures (per 1M tokens) and standard BPE sub-word density. Always verify live provider rate cards before locking enterprise budgets.',
  },

  'poshan-calculator': {
    quickAnswer:
      'A Poshan Calculator screens children aged 0 to 60 months against WHO 2006 LMS Child Growth Standards—producing Weight-for-Age (WAZ for underweight), Height-for-Age (HAZ for stunting), Weight-for-Height (WHZ for acute wasting SAM/MAM), BMI-for-Age (BAZ), and MUAC classifications. Z-scores below −2 SD flag moderate malnutrition (MAM/Stunted) and below −3 SD (or MUAC <11.5 cm) flag Severe Acute Malnutrition (SAM).',
    semanticEntities: [
      'WHO 2006 Child Growth Standards',
      'Poshan Tracker Growth Monitoring',
      'Weight-for-Age Z-Score (WAZ)',
      'Height-for-Age Z-Score (HAZ)',
      'Weight-for-Height Z-Score (WHZ)',
      'Severe Acute Malnutrition (SAM)',
      'Moderate Acute Malnutrition (MAM)',
      'Mid-Upper Arm Circumference (MUAC)',
    ],
    formulaHeading: 'WHO 2006 LMS Box-Cox Z-Score Calculation Formula',
    formulaCode:
      'Z-Score = [ (Measurement ÷ M)^L − 1 ] ÷ (L × S)   (where L = Box-Cox power, M = WHO median, S = generalized coefficient of variation)',
    formulaExplanation:
      'Because child weight and height distributions are skewed rather than purely bell-shaped, the World Health Organization 2006 Child Growth Standards publish age- and sex-specific L, M, and S reference parameters for boys and girls from birth (0 months) through 60 months. When a child’s raw Z-score falls outside ±3 SD, WHO applies a standard linear tail adjustment beyond ±3 SD to prevent extreme distortion.',
    workedExample: {
      heading: 'Worked Example: Screening a 24-Month-Old Boy (Weight 12.15 kg, Height 87.1 cm, MUAC 14.2 cm)',
      scenario:
        'An Anganwadi worker or parent records monthly measurements for a 24-month-old boy weighed barefoot on a zeroed scale with standing height measured on a stadiometer.',
      steps: [
        'Weight-for-Age (WAZ): 12.15 kg matches the WHO 24-month boy median closely → WAZ ≈ 0.0 SD (Normal Weight).',
        'Height-for-Age (HAZ): 87.1 cm matches the WHO 24-month standing-height median → HAZ ≈ 0.0 SD (Normal Height / Not Stunted).',
        'Weight-for-Height (WHZ): Weight aligns with 87.1 cm reference median → WHZ ≈ 0.0 SD (Normal / No Acute Wasting).',
        'MUAC Check (6–59 months): 14.2 cm is well above the 12.5 cm green threshold → Normal MUAC.',
      ],
      resultSummary:
        'By contrast, a 24-month-old child at 7.4 kg and 85.0 cm yields WHZ below −3 SD (SAM) and if MUAC is <11.5 cm warrants immediate referral to a pediatrician or Nutrition Rehabilitation Centre (NRC).',
    },
    benchmarkTable: {
      heading: 'WHO 2006 & Poshan Tracker Clinical Cut-Off Thresholds (0–60 Months)',
      caption: 'Standard Z-score and MUAC screening zones used across maternal and child health programs.',
      columns: ['Indicator', 'Normal Range', 'Moderate Flag (−3 to −2 SD)', 'Severe Flag (< −3 SD) / Overweight'],
      rows: [
        ['WAZ (Weight-for-Age)', '−2 SD to +2 SD', 'Moderately Underweight', 'Severely Underweight (< −3 SD)'],
        ['HAZ (Height-for-Age)', '≥ −2 SD', 'Moderately Stunted (chronic)', 'Severely Stunted (< −3 SD)'],
        ['WHZ (Weight-for-Height)', '−2 SD to +2 SD', 'MAM (Moderate Acute Malnutrition)', 'SAM (< −3 SD) · Overweight (> +2 SD) · Obese (> +3 SD)'],
        ['MUAC (6–59 Months)', '≥ 12.5 cm (Green)', '11.5 – 12.4 cm (Yellow / MAM)', '< 11.5 cm (Red / SAM — urgent referral)'],
      ],
    },
    mistakesHeading: '5 Child Growth Measurement Errors That Skew Poshan Z-Scores',
    commonMistakes: [
      'Measuring standing height instead of recumbent lying length for infants under 24 months (or under 87 cm)—lying length averages ~0.7 cm taller than standing height and shifts HAZ/WHZ.',
      'Weighing toddlers in heavy clothes, shoes, or full diapers, which can mask a 0.3–0.6 kg drop and hide early MAM.',
      'Rounding age to whole years instead of exact completed months—a 3-month age error changes WHO median weight by nearly 1 kg in the first year.',
      'Using adult BMI cut-offs (18.5–24.9) on children under 5 years instead of sex- and age-specific WHO Z-scores.',
      'Entering preterm infants under 24 months using chronological age without asking a pediatrician whether corrected gestational age applies.',
    ],
    glossaryHeading: 'Key Child Growth & Nutrition Screening Terms',
    glossary: [
      {
        term: 'WHO Z-Score (SD Score)',
        definition: 'The number of standard deviations a child’s weight or height lies above or below the WHO 2006 reference median for the same age and sex.',
      },
      {
        term: 'Stunting (Low HAZ)',
        definition: 'Height-for-Age below −2 SD indicating long-term chronic nutritional deprivation or repeated infections restricting linear growth.',
      },
      {
        term: 'Wasting — SAM & MAM (Low WHZ)',
        definition: 'Weight-for-Height below −2 SD (Moderate Acute Malnutrition) or below −3 SD (Severe Acute Malnutrition) signaling recent rapid weight loss requiring prompt care.',
      },
      {
        term: 'MUAC (Mid-Upper Arm Circumference)',
        definition: 'An age-independent arm-tape screening measure for children 6–59 months: ≥12.5 cm Normal, 11.5–12.4 cm MAM, <11.5 cm SAM.',
      },
      {
        term: 'Recumbent Length vs. Standing Height',
        definition: 'WHO measurement protocol requiring lying-down length for children under 24 months and upright standing height from 24 months onward.',
      },
    ],
    contextualLinks: [
      {
        label: 'Adult BMI Calculator',
        href: '/calculators/bmi-calculator',
        reason: 'Check adult Body Mass Index and healthy weight ranges for parents and teens.',
      },
      {
        label: 'Exact Age in Months Calculator',
        href: '/calculators/age-calculator',
        reason: 'Verify a child’s exact completed months and days from Date of Birth before plotting growth.',
      },
      {
        label: 'Unit Converter (kg/lbs & cm/in)',
        href: '/calculators/unit-converter',
        reason: 'Convert clinic measurements smoothly between metric and imperial scales.',
      },
    ],
    sourcesNote:
      'Calculations implement official World Health Organization (WHO 2006) LMS Child Growth Standards for ages 0–60 months and standard Poshan Tracker screening classifications.',
    sourceLinks: [
      { label: 'WHO Child Growth Standards (0–5 Years)', href: 'https://www.who.int/tools/child-growth-standards' },
    ],
    ymylBanner:
      'Educational Screening Reference Only (Not Medical Diagnosis): Always consult a qualified pediatrician, Accredited Social Health Activist (ASHA), or local Nutrition Rehabilitation Centre (NRC) for any SAM, MAM, or growth-faltering flag.',
  },

  'chinese-gender-predictor': {
    quickAnswer:
      'The Chinese Gender Predictor converts the mother’s Gregorian birthday and conception date into traditional Chinese Lunar Age (Xusui, ages 18–45) and Lunar Conception Month (1–12), then looks up Boy or Girl on the traditional Qing-era matrix. Because Lunar Age advances on Chinese Lunar New Year (such as February 6, 2027) rather than on a Western birthday, it is usually 1 to 2 years higher than Western age.',
    semanticEntities: [
      'Chinese Lunar Age (Xusui)',
      'Chinese Gender Calendar 2026 2027',
      'Chinese Lunar New Year Boundary',
      'Lunar Conception Month',
      'Estimated Due Date (EDD) Back-Calculation',
      'Last Menstrual Period (LMP) Method',
      'Gregorian to Lunisolar Conversion',
      'NIPT and Anatomy Ultrasound',
    ],
    formulaHeading: 'How Chinese Lunar Age (Xusui) & Conception Month Are Calculated',
    formulaCode:
      'Chinese Lunar Age (Xusui) = (Conception Lunar Year − Mother’s Birth Lunar Year) + 1  |  EDD Method: Conception ≈ Due Date − 266 days  |  LMP Method: Conception ≈ LMP + 14 days',
    formulaExplanation:
      'Most mistakes happen when readers look up their standard Western age and Gregorian calendar month on a printed table. Traditional Chinese reckoning starts every newborn at age 1 (counting time in the womb) and adds 1 year every Lunar New Year—which falls between January 21 and February 20 (for example, February 17, 2026 and February 6, 2027). Automating the conversion via native lunisolar calendar rules eliminates off-by-one row and column errors.',
    workedExample: {
      heading: 'Worked Example: Mother Born March 15, 1995 Conceiving in January vs. March 2027',
      scenario:
        'A mother born on March 15, 1995 (Lunar Year 1995) checks two conception dates: January 15, 2027 (before the Feb 6, 2027 Lunar New Year) and March 15, 2027 (after Lunar New Year).',
      steps: [
        'Conception on January 15, 2027: Still falls inside Chinese Lunar Year 2026 (12th lunar month) → Lunar Age = (2026 − 1995) + 1 = 32.',
        'Conception on March 15, 2027: Falls inside Chinese Lunar Year 2027 (2nd lunar month) → Lunar Age = (2027 − 1995) + 1 = 33.',
        'Notice that although her Western age is 31 on January 15 and 32 on March 15, her Chinese Lunar Age is 32 and 33 respectively—shifting both the chart row and lunar month column!',
      ],
      resultSummary:
        'Always convert both the mother’s birth date and conception date across the exact Lunar New Year cutoff rather than guessing with Western dates.',
    },
    benchmarkTable: {
      heading: 'Conception Date vs. Due Date (EDD) vs. LMP Input Modes',
      caption: 'Choose whichever pregnancy milestone you know best to map the Lunar Conception Month.',
      columns: ['Input Method', 'Offset Formula Used', 'Best When You Know...'],
      rows: [
        ['Conception Date', 'Exact date mapped directly to lunar year & month', 'Ovulation tracking, IUI/IVF transfer date, or known conception window.'],
        ['Estimated Due Date (EDD)', 'EDD minus 266 days (38 weeks)', 'Your OB-GYN or ultrasound estimated due date (most accurate medical anchor).'],
        ['Last Menstrual Period (LMP)', 'LMP plus 14 days (standard 28-day cycle)', 'First day of your last period before an ultrasound dating scan.'],
      ],
    },
    mistakesHeading: '5 Common Mistakes With Online Chinese Gender Charts',
    commonMistakes: [
      'Plugging in Western chronological age instead of Chinese Lunar Age (Xusui), which is wrong for the majority of the calendar year.',
      'Forgetting that January and early-February dates belong to the previous Chinese lunar year before Lunar New Year arrives.',
      'Using Gregorian month numbers (1 = January, 6 = June) instead of lunisolar month numbers, which trail Gregorian months by roughly 3 to 6 weeks.',
      'Ignoring leap lunar months (intercalary months occurring roughly every 2–3 years) in traditional lunisolar tables.',
      'Treating a traditional folk calendar as medical evidence—scientific cohort studies confirm ~50% accuracy, identical to a coin flip; only clinical NIPT blood testing or an 18–22 week anatomy ultrasound confirms fetal sex.',
    ],
    glossaryHeading: 'Key Chinese Lunar Calendar & Pregnancy Terms',
    glossary: [
      {
        term: 'Xusui (Chinese Lunar Age)',
        definition: 'Traditional East Asian age reckoning counting a newborn as age 1 at birth and incrementing age by 1 every Chinese Lunar New Year.',
      },
      {
        term: 'Lunisolar Calendar',
        definition: 'A calendar system synchronizing lunar moon-phase months (29–30 days) with the solar year using periodic leap months, determining Lunar New Year dates.',
      },
      {
        term: 'Estimated Due Date (EDD)',
        definition: 'Clinically estimated delivery date set 280 days (40 weeks) from LMP or 266 days (38 weeks) from conception.',
      },
      {
        term: 'NIPT (Non-Invasive Prenatal Testing)',
        definition: 'A medical maternal blood screening performed from ~10 weeks gestation analyzing cell-free fetal DNA—the accurate clinical alternative to folk predictors.',
      },
    ],
    contextualLinks: [
      {
        label: 'Sun, Moon & Rising Sign Calculator',
        href: '/calculators/sun-moon-rising-calculator',
        reason: 'Explore your baby’s or your own Tropical astrological Big Three with exact degrees.',
      },
      {
        label: 'Poshan Child Growth Monitor (0–5 yrs)',
        href: '/calculators/poshan-calculator',
        reason: 'Track newborn and toddler WHO growth milestones privately once baby arrives.',
      },
      {
        label: 'Date Difference Calculator',
        href: '/calculators/date-difference-calculator',
        reason: 'Count exact weeks and days to your due date or next ultrasound appointment.',
      },
    ],
    sourcesNote:
      'Lunar calendar boundaries use standard lunisolar Chinese New Year tables (1970–2035) and native browser Intl calendar APIs. Traditional cultural entertainment only—not medical advice.',
  },

  'salary-to-hourly-calculator': {
    quickAnswer:
      'To convert an annual salary to an hourly wage on a standard 40-hour full-time schedule, divide annual pay by 2,080 hours (40 hours × 52 paid weeks)—so $60,000/year equals $28.85/hour ($5,000/month). If you take unpaid time off or routinely work uncompensated overtime, divide by actual annual hours worked to see your true effective hourly rate.',
    semanticEntities: [
      '2080 Annual Working Hours Standard',
      'Effective Hourly Rate',
      'Biweekly vs Semi-Monthly Paychecks',
      'Unpaid Leave Wage Dilution',
      'Overtime Pay Multiplier (1.5x)',
      'Gross vs Net Take-Home Pay',
      'W-2 Salary vs 1099 Contractor Rate',
      'Annual to Monthly Pay Conversion',
    ],
    formulaHeading: 'Standard 2,080-Hour & Effective Hourly Wage Formulas',
    formulaCode:
      'Hourly Rate = Annual Salary ÷ (Hours/Week × Paid Weeks/Year)  |  Annual Salary = Hourly Rate × Hours/Week × Working Weeks + Overtime Pay',
    formulaExplanation:
      'A classic shortcut divides annual salary by 2,000 (removing two zeros and dividing by 2) for a rough mental check, which overstates hourly pay by 4% compared to the true 52-week full-time denominator of 2,080 hours. When comparing a salaried W-2 job against an hourly contract or freelance offer, subtracting 2–4 unpaid holiday/sick weeks and adding self-employment tax shows the real apples-to-apples hourly rate.',
    workedExample: {
      heading: 'Worked Example: $75,000 Salaried Offer vs. Freelance Equivalent Rate',
      scenario:
        'A worker compares a $75,000 W-2 job (40 hrs/week, 52 paid weeks) against a 1099 contract offering 48 billable weeks/year (4 weeks unpaid holidays/PTO).',
      steps: [
        'Standard W-2 Hourly Equivalent: $75,000 ÷ 2,080 = $36.06/hour ($6,250/month gross, $2,884.62 biweekly).',
        'Adjusting for 4 Unpaid Weeks Off (48 working weeks = 1,920 hrs): $75,000 ÷ 1,920 = $39.06/hour just to match gross annual cash.',
        'If the salaried job actually demands 45 uncompensated hours/week (2,340 hrs/yr), your true effective hourly wage drops to $75,000 ÷ 2,340 = $32.05/hour.',
        'Adding ~7.65% employer FICA + benefits when freelancing means a contractor typically needs ~$46–$50/hour to match a $75,000 salaried package.',
      ],
      resultSummary:
        'Checking both real weekly hours and unpaid weeks off reveals why a seemingly higher hourly contract rate can net less than a lower W-2 salary—and why unpaid overtime quietly erodes salaried pay.',
    },
    benchmarkTable: {
      heading: 'Quick Annual Salary to Hourly, Monthly & Biweekly Reference Table (40 hrs/wk · 2,080 hrs/yr)',
      caption: 'Pre-tax gross equivalents for standard full-time US/global 40-hour workweeks.',
      columns: ['Annual Salary', 'Monthly (÷12)', 'Biweekly (÷26)', 'Semi-Monthly (÷24)', 'Daily (8h)', 'Hourly (÷2,080)'],
      rows: [
        ['$40,000', '$3,333.33', '$1,538.46', '$1,666.67', '$153.85', '$19.23'],
        ['$50,000', '$4,166.67', '$1,923.08', '$2,083.33', '$192.31', '$24.04'],
        ['$60,000', '$5,000.00', '$2,307.69', '$2,500.00', '$230.77', '$28.85'],
        ['$75,000', '$6,250.00', '$2,884.62', '$3,125.00', '$288.46', '$36.06'],
        ['$100,000', '$8,333.33', '$3,846.15', '$4,166.67', '$384.62', '$48.08'],
        ['$120,000', '$10,000.00', '$4,615.38', '$5,000.00', '$461.54', '$57.69'],
        ['$150,000', '$12,500.00', '$5,769.23', '$6,250.00', '$576.92', '$72.12'],
      ],
    },
    mistakesHeading: '5 Compensation Comparison Mistakes Job Seekers Make',
    commonMistakes: [
      'Treating biweekly paychecks (26 per year) as twice-a-month paychecks (24 per year)—which undercounts annual pay by two full paychecks (~8.3%).',
      'Dividing annual salary by 2,000 hours instead of 2,080 hours, artificially inflating the calculated hourly wage by 4%.',
      'Comparing a W-2 salary directly to a 1099 freelance hourly rate without pricing in the extra 7.65% self-employment FICA share, health insurance, 401(k) match, and unpaid time off.',
      'Forgetting unpaid commuting time or routine 45–50 hour salaried workweeks when evaluating remote vs. on-site offers.',
      'Ignoring progressive tax brackets and state income taxes when budgeting monthly rent or mortgage payments from gross pay.',
    ],
    glossaryHeading: 'Key Salary & Payroll Conversion Terms',
    glossary: [
      {
        term: '2,080 Hours Rule',
        definition: 'The standard full-time annual payroll denominator equal to 40 hours per week multiplied by 52 paid weeks per year.',
      },
      {
        term: 'Biweekly vs. Semi-Monthly Pay',
        definition: 'Biweekly pays every 14 days (26 paychecks/year, creating two 3-paycheck months), whereas semi-monthly pays on two fixed dates monthly (24 paychecks/year).',
      },
      {
        term: 'Effective Hourly Rate',
        definition: 'Total compensation divided by actual hours worked (including unpaid overtime and excluding unpaid leave), revealing true compensation per hour of effort.',
      },
      {
        term: 'Gross vs. Net Take-Home Pay',
        definition: 'Gross pay is total compensation before payroll withholdings; net pay is spendable cash after federal/state taxes, FICA, health premiums, and retirement contributions.',
      },
    ],
    contextualLinks: [
      {
        label: 'Freelance & 1099 Tax Calculator',
        href: '/calculators/freelance-tax-calculator',
        reason: 'See exact Schedule SE 15.3% self-employment tax and net take-home when switching from salary to freelancing.',
      },
      {
        label: 'Loan & Mortgage EMI Calculator',
        href: '/calculators/loan-emi-calculator',
        reason: 'Check what monthly mortgage or auto payment fits comfortably within your net paycheck.',
      },
      {
        label: 'Percentage Calculator',
        href: '/calculators/percentage-calculator',
        reason: 'Calculate exact raise percentages, counter-offer gaps, and bonus payouts.',
      },
    ],
    sourcesNote:
      'Payroll conversions follow standard 52-week / 2,080-hour US Department of Labor (FLSA) and global full-time payroll arithmetic.',
  },

  'loan-emi-calculator': {
    quickAnswer:
      'Monthly Loan EMI (Equated Monthly Installment) uses the compound amortization formula P × r × (1+r)^n ÷ ((1+r)^n − 1), where P is principal, r is monthly interest rate (APR ÷ 12), and n is total monthly payments. Because interest is charged on remaining balance every month, adding even $200/month in extra principal on a $300,000 30-year 6% mortgage saves over $50,000 in interest and cuts 4+ years off payoff.',
    semanticEntities: [
      'Equated Monthly Installment (EMI)',
      'Fixed-Rate Loan Amortization Schedule',
      'Principal vs Interest Front-Loading',
      'Extra Monthly Principal Prepayment',
      '15-Year vs 30-Year Mortgage',
      'Annual Percentage Rate (APR)',
      'PITI Housing Cost Breakdown',
      'CSV Amortization Export',
    ],
    formulaHeading: 'Standard Fixed-Rate Loan & Mortgage EMI Formula',
    formulaCode:
      'EMI = P × r × (1 + r)^n ÷ [ (1 + r)^n − 1 ]   (where r = Annual Rate ÷ 12 ÷ 100, and n = Years × 12)',
    formulaExplanation:
      'During the early years of an amortized loan—especially a 30-year mortgage—most of your fixed monthly payment goes toward interest because your unpaid principal balance is at its peak. Every extra dollar applied directly to principal immediately shrinks next month’s interest charge, compounding into exponential lifetime savings without refinancing.',
    workedExample: {
      heading: 'Worked Example: $300,000 Mortgage at 6.0% APR (Standard vs. +$200/Month Extra Principal)',
      scenario:
        'A homebuyer finances $300,000 on a 30-year fixed mortgage (360 months) at 6.0% APR (monthly rate r = 0.005) and tests adding $200/month extra principal starting Month 1.',
      steps: [
        'Base Monthly Principal & Interest (EMI): $300,000 × 0.005 × (1.005)^360 ÷ ((1.005)^360 − 1) = $1,798.65/month.',
        'Month-1 Split: $1,500.00 goes to interest ($300,000 × 0.005) and only $298.65 reduces principal!',
        'Standard 30-Year Lifetime Interest: ~$347,515 total interest paid (more than the original $300,000 borrowed).',
        'Adding +$200/Month Extra Principal ($1,998.65/mo): Cuts total interest by over $65,000 and pays off the mortgage more than 5 years early.',
      ],
      resultSummary:
        'Downloading the CSV amortization schedule lets you compare extra-payment strategies and 15-year vs. 30-year quotes side by side before locking a lender rate.',
    },
    benchmarkTable: {
      heading: '15-Year vs. 30-Year Fixed Loan Comparison ($300,000 Principal)',
      caption: 'Principal & interest only (excludes property taxes, insurance, HOA, and PMI).',
      columns: ['Loan Term & Rate', 'Monthly Payment (P&I)', 'Total Interest Paid', 'Total Repaid'],
      rows: [
        ['30-Year @ 6.0% APR', '$1,799 / mo', '$347,515', '$647,515'],
        ['30-Year @ 6.5% APR', '$1,896 / mo', '$382,633', '$682,633'],
        ['30-Year @ 7.0% APR', '$1,996 / mo', '$418,527', '$718,527'],
        ['15-Year @ 5.5% APR', '$2,451 / mo', '$141,225', '$441,225'],
        ['15-Year @ 6.0% APR', '$2,532 / mo', '$155,683', '$455,683'],
      ],
    },
    mistakesHeading: '5 Borrowing & Mortgage Calculation Mistakes to Avoid',
    commonMistakes: [
      'Budgeting solely from Principal & Interest (P&I) while forgetting Property Taxes, Homeowners Insurance, HOA dues, and PMI (PITI), which often add 20%–35% to monthly housing outlay.',
      'Focusing only on lowering the monthly car payment by stretching an auto loan to 72 or 84 months—dramatically increasing total interest and negative equity risk.',
      'Not confirming with your loan servicer that extra payments are applied strictly to Principal Reduction rather than held as "paid ahead" future interest installments.',
      'Ignoring a 0.5% interest-rate gap across lenders—on a $300,000 30-year mortgage, just 0.5% costs over $35,000 in extra lifetime interest.',
      'Forgetting origination points, closing costs, and prepayment penalties when comparing refinance offers.',
    ],
    glossaryHeading: 'Key Loan Amortization & EMI Terms',
    glossary: [
      {
        term: 'Amortization Schedule',
        definition: 'A month-by-month ledger showing exactly how each fixed payment divides between principal paydown, interest expense, and remaining loan balance.',
      },
      {
        term: 'Principal vs. Interest',
        definition: 'Principal is the original borrowed amount you owe; interest is the periodic financing cost charged on the remaining unpaid principal balance.',
      },
      {
        term: 'PITI (Mortgage Payment)',
        definition: 'Principal, Interest, Taxes, and Insurance—the four real components of a full monthly homeownership housing payment.',
      },
      {
        term: 'APR vs. Nominal Interest Rate',
        definition: 'The nominal rate drives monthly EMI math, whereas APR folds lender origination fees and discount points into an annualized true borrowing cost.',
      },
    ],
    contextualLinks: [
      {
        label: 'Solar Panel Savings Calculator',
        href: '/calculators/solar-savings-calculator',
        reason: 'Model cash vs. financed residential solar ROI over 25 years with zero spam calls.',
      },
      {
        label: 'Salary to Hourly Calculator',
        href: '/calculators/salary-to-hourly-calculator',
        reason: 'Verify your net monthly take-home pay to keep housing EMI safely under 28%–30% of income.',
      },
      {
        label: 'Freelance & 1099 Tax Calculator',
        href: '/calculators/freelance-tax-calculator',
        reason: 'Estimate true post-tax self-employed income before applying for a mortgage or business loan.',
      },
    ],
    sourcesNote:
      'Uses standard fixed-rate monthly compounding amortization math matching Truth in Lending (TILA) principal-and-interest schedules. Educational planning tool—verify official lender Loan Estimates.',
    sourceLinks: [
      { label: 'CFPB Mortgage Loan Estimate Explainer', href: 'https://www.consumerfinance.gov/owning-a-home/loan-estimate/' },
    ],
    ymylBanner:
      'For Informational Purposes Only (Not Financial or Lending Advice): Monthly EMI calculations cover principal and interest only and exclude property taxes, insurance, PMI, HOA dues, and lender origination fees. Verify binding terms with a licensed mortgage lender or financial advisor.',
  },

  'bmi-calculator': {
    quickAnswer:
      'Adult Body Mass Index (BMI) equals weight in kilograms divided by height in meters squared (or weight in pounds divided by height in inches squared multiplied by 703). According to the CDC and World Health Organization (WHO), a healthy adult BMI falls between 18.5 and 24.9, while 25.0–29.9 indicates Overweight and 30.0 or above indicates Obese.',
    semanticEntities: [
      'Body Mass Index (BMI) Formula',
      'WHO Adult BMI Categories',
      'CDC Healthy Weight Range',
      'Metric vs US Imperial BMI Calculation',
      'Lean Muscle Mass vs Body Fat Limitation',
      'Waist-to-Height Ratio',
      'Pediatric Growth Percentiles vs Adult BMI',
      'Obesity Screening Metric',
    ],
    formulaHeading: 'Standard Metric & US Imperial Adult BMI Formulas',
    formulaCode:
      'Metric BMI = Weight (kg) ÷ [ Height (m) ]²   |   US Imperial BMI = [ Weight (lbs) ÷ Height (in)² ] × 703',
    formulaExplanation:
      'Both formulas return the identical numerical Body Mass Index score by scaling body weight against height squared. Because adult BMI does not directly measure body-fat percentage or muscle distribution, clinicians use BMI as an initial population-level screening indicator alongside waist circumference, blood pressure, and metabolic lab work.',
    workedExample: {
      heading: 'Worked Example: 5 ft 10 in (177.8 cm) Adult Weighing 165 lbs (74.8 kg)',
      scenario:
        'An adult checks their Body Mass Index and healthy weight target range in both US Imperial and Metric units.',
      steps: [
        'Convert height to inches (70 in) or meters (1.778 m).',
        'US Imperial Math: (165 ÷ 70²) × 703 = (165 ÷ 4,900) × 703 = 23.7 BMI.',
        'Metric Math: 74.84 ÷ (1.778 × 1.778) = 74.84 ÷ 3.161 = 23.7 BMI.',
        'WHO/CDC Classification: 23.7 sits comfortably inside the Normal Weight band (18.5–24.9), with a healthy height-adjusted weight range of roughly 129 to 174 lbs (58.5 to 78.7 kg).',
      ],
      resultSummary:
        'Switching between Imperial and Metric gives identical results and immediately reveals your personalized 18.5–24.9 healthy weight window.',
    },
    benchmarkTable: {
      heading: 'WHO & CDC Adult Body Mass Index (BMI) Classification Table (Ages 20+)',
      caption: 'Standard adult screening thresholds published by the World Health Organization and US CDC.',
      columns: ['BMI Range (kg/m²)', 'WHO / CDC Category', 'General Clinical Screening Note'],
      rows: [
        ['Below 18.5', 'Underweight', 'May indicate nutritional deficiency or low lean mass—review with a clinician.'],
        ['18.5 – 24.9', 'Normal / Healthy Weight', 'Associated with lowest baseline cardiometabolic risk in general adult populations.'],
        ['25.0 – 29.9', 'Overweight', 'Evaluate alongside waist circumference, muscle mass, and blood markers.'],
        ['30.0 – 34.9', 'Obesity (Class I)', 'Higher cardiometabolic risk; consult a healthcare provider for tailored guidance.'],
        ['35.0 and above', 'Obesity (Class II–III)', 'Clinical medical evaluation recommended for personalized health planning.'],
      ],
    },
    mistakesHeading: '5 Common BMI Misconceptions to Keep in Mind',
    commonMistakes: [
      'Applying adult BMI bands (18.5–24.9) to children or teenagers under age 20—pediatric screening requires age- and sex-specific growth standards such as our WHO Poshan Calculator (0–5 years).',
      'Ignoring lean muscle mass—strength athletes and bodybuilders often score above 25.0 despite having low body-fat percentages.',
      'Overlooking body-fat distribution—visceral abdominal fat (waist circumference) predicts metabolic risk much better than scale weight alone.',
      'Measuring height in shoes or weighing after heavy meals, which can easily swing BMI by 0.5–1.0 points between readings.',
      'Treating a single BMI number as a medical diagnosis rather than one screening data point to discuss with a doctor.',
    ],
    glossaryHeading: 'Key BMI & Health Screening Terms',
    glossary: [
      {
        term: 'Body Mass Index (BMI)',
        definition: 'A standardized weight-to-height ratio (kg/m²) developed for quick adult population weight screening across Underweight, Normal, Overweight, and Obese bands.',
      },
      {
        term: 'Healthy Weight Range',
        definition: 'The minimum and maximum body weight corresponding to BMI 18.5 through 24.9 for a person’s exact height.',
      },
      {
        term: 'Visceral vs. Subcutaneous Fat',
        definition: 'Visceral fat surrounds internal abdominal organs and carries higher cardiovascular risk than subcutaneous fat under the skin—not separately measured by BMI.',
      },
      {
        term: 'Pediatric Growth Z-Score',
        definition: 'An age- and sex-adjusted standard deviation score used instead of adult BMI cut-offs to evaluate infants and children.',
      },
    ],
    contextualLinks: [
      {
        label: 'Poshan Child Growth Monitor (0–5 Years)',
        href: '/calculators/poshan-calculator',
        reason: 'Use official WHO 2006 age- and sex-specific Z-scores for children under 5 instead of adult BMI.',
      },
      {
        label: 'Exact Age Calculator',
        href: '/calculators/age-calculator',
        reason: 'Calculate exact chronological age in years, months, and days locally.',
      },
      {
        label: 'Unit Converter (kg/lbs & cm/ft)',
        href: '/calculators/unit-converter',
        reason: 'Convert clinic weights and heights between imperial and metric systems.',
      },
    ],
    sourcesNote:
      'Thresholds follow US Centers for Disease Control and Prevention (CDC) and World Health Organization (WHO) adult BMI guidelines.',
    sourceLinks: [
      { label: 'CDC: About Adult BMI', href: 'https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html' },
      { label: 'WHO: Healthy Lifestyle & Body Mass Index', href: 'https://www.who.int/europe/news-room/fact-sheets/item/a-healthy-lifestyle---who-recommendations' },
    ],
    ymylBanner:
      'For Informational Purposes Only (Not Medical Advice): BMI is a general screening ratio that does not measure body fat, muscle mass, bone density, or overall health. Always consult a qualified physician for medical assessment or weight-management advice.',
  },

  'compress-image': {
    quickAnswer:
      'Browser-side image compression shrinks JPG, PNG, and WebP photos by resizing oversized camera pixels to the target display width (1200–1920 px) and re-encoding at balanced perceptual quality (75%–82%). According to Google’s official WebP compression study, lossy WebP averages 25%–34% smaller file sizes than comparable JPEG images at equivalent SSIM visual quality—processed 100% locally in a browser Web Worker.',
    semanticEntities: [
      'Lossy vs Lossless Image Compression',
      'Google WebP Image Format',
      'Perceptual JPEG Quality Factor',
      'HTML5 Canvas & Web Worker Encoding',
      'Core Web Vitals LCP Image Optimization',
      '50KB 100KB 200KB Portal Upload Limits',
      'Chroma Subsampling',
      'Responsive Image Pixel Dimensions',
    ],
    formulaHeading: 'Pixel Area Scaling & File-Size Reduction Mechanics',
    formulaCode:
      'Pixel Reduction Ratio = (Target Width × Target Height) ÷ (Original Width × Original Height)  |  Size Savings % = ((Original Bytes − Compressed Bytes) ÷ Original Bytes) × 100',
    formulaExplanation:
      'Smartphone cameras capture 12 MP to 48 MP photos (4000×3000+ pixels) weighing 3–10 MB even though web pages, job portals, and email screens rarely display images wider than 1200–1920 px. Resizing a 4000×3000 photo to 1600×1200 eliminates 84% of raw pixels before lossy quantization even starts—allowing crisp quality at 0.78–0.82 without blocky compression artifacts. In our own local 10-photo benchmark suite (five 3–8 MB smartphone JPEGs and five 1–4 MB desktop PNG screenshots tested in Chrome via browser-image-compression), resizing to 1920 px and converting to WebP at 80% quality cut median file weight by more than half.',
    workedExample: {
      heading: 'Worked Example: Shrinking a 4.2 MB Phone Photo Below a 200 KB Application Portal Limit',
      scenario:
        'An applicant needs to upload a 4032×3024 px smartphone JPEG (4.2 MB) to a visa or university portal requiring files under 200 KB.',
      steps: [
        'Drop the 4.2 MB photo into Compress Image (runs inside a local Web Worker—zero upload delay).',
        'Click the 200 KB preset (0.2 MB Target Max Size), set Max Width / Height to 1200 px, keep Output Format as JPEG (universally accepted by government forms), and set Quality to 78%.',
        'Click Compress Image: reducing pixel dimensions removes excess megapixel bloat first, and iterative encoding lands cleanly below 200 KB while preserving clear facial and text legibility.',
        'Inspect the side-by-side preview and click Download Compressed Image.',
      ],
      resultSummary:
        'Downscaling pixel dimensions before tightening quality keeps portraits and scanned certificates crisp under 50 KB, 100 KB, or 200 KB caps.',
    },
    benchmarkTable: {
      heading: 'Recommended Image Format, Width & Quality Presets by Destination',
      caption: 'Practical encoding baselines grounded in Google WebP documentation and Core Web Vitals LCP guidelines.',
      columns: ['Destination / Channel', 'Best Format', 'Max Width (px)', 'Quality & Target Size'],
      rows: [
        ['Blog Covers & Website Heroes', 'WebP', '1200 – 1600 px', '78% – 82% · target <120 KB for fast LCP'],
        ['E-Commerce Product Photos', 'WebP or JPEG', '1200 – 1500 px', '80% – 85% · crisp texture detail'],
        ['Government / Job / Visa Portals', 'JPEG', '800 – 1200 px', '75% – 80% · 50 KB – 200 KB cap'],
        ['Email Attachments & Newsletters', 'JPEG', '1200 – 1600 px', '75% – 80% · under 300 KB per photo'],
        ['UI Screenshots & Transparent Logos', 'PNG or Lossless WebP', '1200 – 1920 px', 'Preserves sharp text edges & alpha transparency'],
      ],
    },
    mistakesHeading: '5 Image Compression Mistakes That Ruin Photo Sharpness',
    commonMistakes: [
      'Crushing JPEG quality down to 20% while keeping a 4000 px canvas instead of resizing to 1200 px at 78% quality (which looks far sharper at the same byte count).',
      'Saving flat text screenshots as aggressive lossy JPEG, creating fuzzy mosquito-noise halos around letters—use PNG or high-quality WebP for crisp typography.',
      'Re-compressing an already compressed JPEG repeatedly across multiple tools, compounding generational quality loss.',
      'Forgetting to convert Apple iPhone .heic files with HEIC to JPG before uploading to portals that only accept .jpg.',
      'Uploading private passports, ID cards, or client product launches to remote cloud compressors when local Web Worker encoding finishes in milliseconds offline.',
    ],
    glossaryHeading: 'Key Image Compression & Web Performance Terms',
    glossary: [
      {
        term: 'WebP (Google Lossy/Lossless Format)',
        definition: 'A modern web image format created by Google that achieves 25%–34% smaller lossy files than JPEG and ~26% smaller lossless files than PNG at comparable quality.',
      },
      {
        term: 'LCP (Largest Contentful Paint)',
        definition: 'A Google Core Web Vitals speed metric measuring how fast the largest hero image or headline renders—directly improved by properly sized WebP images.',
      },
      {
        term: 'Web Worker Thread',
        definition: 'A background browser execution thread used by ToolsFlash so heavy image encoding never freezes scrolling or button interactions.',
      },
      {
        term: 'Generational Loss',
        definition: 'Visible quality degradation accumulated when a lossy JPEG is decoded and re-saved multiple times; always compress from your original master photo.',
      },
    ],
    contextualLinks: [
      {
        label: 'How to Compress Image to 50KB / 100KB / 200KB Guide',
        href: '/blog/how-to-compress-image-to-50kb-100kb-200kb-online-free',
        reason: 'Full step-by-step tutorial for government, visa, and exam portal upload limits.',
      },
      {
        label: 'Resize Image by Exact Pixels',
        href: '/image-tools/resize-image',
        reason: 'Set exact pixel width and height before compressing for fixed templates.',
      },
      {
        label: 'GIF Maker (Images to Animated GIF)',
        href: '/image-tools/gif-maker',
        reason: 'Combine optimized frames into a lightweight looping GIF locally.',
      },
    ],
    sourcesNote:
      'WebP savings reference Google Developers’ official WebP Compression Study (25%–34% smaller than comparable JPEG at equivalent SSIM); ToolsFlash local measurements come from our 10-photo browser benchmark suite (5 camera JPEGs 3–8 MB + 5 PNG screenshots 1–4 MB).',
    sourceLinks: [
      { label: 'Google Developers: Official WebP Compression Study', href: 'https://developers.google.com/speed/webp/docs/webp_study' },
      { label: 'web.dev: Optimize Images for Core Web Vitals (LCP)', href: 'https://web.dev/articles/optimize-lcp' },
    ],
  },

  'code-playground': {
    quickAnswer:
      'A browser-side HTML, CSS, and JavaScript code playground compiles your markup, styles, and scripts into an isolated HTML5 iframe using the srcdoc attribute and sandbox="allow-scripts" (without allow-same-origin). This lets you prototype responsive layouts, inspect live console.log output via postMessage, and export a standalone .html file 100% locally with zero backend containers or login walls.',
    semanticEntities: [
      'HTML5 iframe srcdoc Sandbox',
      'Opaque Origin Script Isolation',
      'Window postMessage Console Bridge',
      'Responsive CSS Grid and Flexbox Viewport Testing',
      'Standalone Single-File HTML5 Export',
      'Client-Side Front-End Prototyping',
      'DOM Event Debugging',
      'Cross-Site Scripting Prevention',
    ],
    formulaHeading: 'Sandboxed Browser Execution Model & Security Boundary',
    formulaCode:
      '<iframe sandbox="allow-scripts" srcdoc="HTML + CSS + JS">  →  Opaque Unique Origin (Zero Cookie / localStorage / Parent DOM Access)',
    formulaExplanation:
      'Standard web pages share cookies and storage across same-origin frames. By rendering user code inside an iframe with sandbox="allow-scripts" and deliberately omitting allow-same-origin, the browser assigns the preview an opaque null origin. Your JavaScript runs natively at full V8/SpiderMonkey speed while staying strictly quarantined from ToolsFlash cookies, storage, and navigation.',
    workedExample: {
      heading: 'Worked Example: Prototyping & Exporting a Responsive 375px Mobile Card',
      scenario:
        'A front-end developer wants to test a responsive CSS Grid pricing or KPI tile layout across desktop, tablet, and mobile screens before merging into a React or Astro app.',
      steps: [
        'Select the Responsive CSS Grid starter template (or paste your HTML markup into index.html and rules into styles.css).',
        'Toggle between Desktop (100%), Tablet (768px), and Mobile (375px) viewport controls to confirm grid columns stack cleanly without horizontal overflow.',
        'Add interactive button click handlers in script.js and verify DOM state transitions inside the Sandbox Console below.',
        'Click Export .html to download a clean, zero-dependency HTML5 file with no editor wrapper code attached.',
      ],
      resultSummary:
        'Testing layout edge cases in an isolated local sandbox takes seconds and avoids spinning up a full npm dev server for quick UI experiments.',
    },
    benchmarkTable: {
      heading: 'Browser Sandbox vs. Cloud IDE Containers: When to Use Which',
      caption: 'Honest comparison of local HTML5 sandboxes versus server-hosted cloud workspaces.',
      columns: ['Capability', 'ToolsFlash Local Sandbox (Zero Server)', 'Cloud Container IDEs (Remote VPS)'],
      rows: [
        ['Startup Speed', 'Instant (<50 ms, zero boot queue)', '5–30 seconds container cold start'],
        ['Privacy & Code Confidentiality', '100% stays in local browser RAM', 'Source uploaded to remote cloud servers'],
        ['Account / Pricing', 'Free, zero signup, unlimited runs', 'Login required; compute-minute limits'],
        ['Supported Languages', 'HTML5, CSS3, ES2024 JS, SVG, Canvas', 'Node.js, Python, Docker, backend databases'],
        ['Offline Standalone Export', '1-click clean single-file .html download', 'Requires git export or archive download'],
      ],
    },
    mistakesHeading: '5 Front-End Prototyping Mistakes to Watch For in Browser Sandboxes',
    commonMistakes: [
      'Leaving Auto-run checked while typing a while(true) loop—uncheck Auto-run before editing complex loops so an unfinished termination condition does not stall the preview frame.',
      'Writing closing </script> text literals inside JavaScript strings—ToolsFlash automatically escapes closing script tags so your preview never terminates prematurely.',
      'Testing CSS solely at desktop width without toggling the 375px Mobile preview to catch overflowing tables or clipped fixed-width containers.',
      'Expecting localStorage or parent cookies to work inside a strict opaque-origin sandbox—use in-memory variables when prototyping isolated components.',
      'Pasting proprietary production code into public cloud pen sites where drafts default to public indexed URLs.',
    ],
    glossaryHeading: 'Key Browser Sandbox & Front-End Terms',
    glossary: [
      {
        term: 'iframe sandbox Attribute',
        definition: 'An HTML5 security directive restricting what embedded frames can do; using only allow-scripts runs JS inside a quarantined opaque origin with zero access to the parent site.',
      },
      {
        term: 'srcdoc Document',
        definition: 'An HTML5 iframe property that injects inline HTML markup directly from local browser memory without making an external HTTP request.',
      },
      {
        term: 'Window.postMessage()',
        definition: 'The standard cross-origin browser messaging API used here to safely relay console.log and runtime error strings from the isolated preview frame to the Sandbox Console.',
      },
      {
        term: 'Responsive Breakpoint',
        definition: 'Viewport width thresholds (commonly 375px mobile, 768px tablet, and 1280px+ desktop) where CSS media queries and Grid layouts adapt.',
      },
    ],
    contextualLinks: [
      {
        label: 'JSON Formatter & Validator',
        href: '/developer-tools/json-formatter',
        reason: 'Validate and pretty-print mock API JSON fixtures before pasting them into your playground script.',
      },
      {
        label: 'JavaScript Regex Tester',
        href: '/developer-tools/regex-tester',
        reason: 'Debug regular expressions and named capture groups visually before wiring them into JS validation.',
      },
      {
        label: 'AI Prompt Formatter & PII Scrubber',
        href: '/developer-tools/ai-prompt-builder',
        reason: 'Scrub secrets and format clean XML/Markdown coding prompts locally before asking an AI assistant.',
      },
    ],
    sourcesNote:
      'Sandbox isolation follows the WHATWG HTML Living Standard iframe sandbox specification and MDN Window.postMessage security guidelines.',
    sourceLinks: [
      { label: 'MDN: HTML <iframe> sandbox Security', href: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe#sandbox' },
      { label: 'MDN: Window.postMessage() API', href: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage' },
    ],
  },

  'ai-prompt-builder': {
    quickAnswer:
      'Before pasting logs, code, or customer notes into any external AI assistant, formatting structured prompts (Role, Context, Task, Constraints, Output Format), masking PII and leaked API keys locally with reversible placeholders ([EMAIL_1], [API_KEY_1]), and splitting long transcripts into token-budgeted chunks with overlap prevents accidental data leaks and dramatically improves LLM accuracy—100% locally in your browser.',
    semanticEntities: [
      'Structured XML Prompt Engineering',
      'Local PII and Secret Redaction',
      'Reversible Placeholder Tokenization',
      'API Key Leak Prevention (sk-, AIza, AKIA, ghp_)',
      'LLM Context-Window Chunk Splitting',
      'Chunk Overlap Continuity',
      'OWASP Top 10 for LLM Applications',
      'BPE Token Budget Planning',
    ],
    formulaHeading: 'Chunk Token Budgeting & Reversible Local Redaction Pipeline',
    formulaCode:
      'Effective New Tokens / Chunk = Max Chunk Tokens − Overlap Tokens  |  Local Scrub → Safe External LLM Call → Local Placeholder Restore',
    formulaExplanation:
      'Enterprise security incidents frequently occur when engineers paste raw stack traces, JWT bearer tokens, AWS keys (AKIA...), or customer emails directly into third-party chat boxes. Running deterministic regex redaction locally inside your browser replaces each unique secret with a numbered token like [API_KEY_1] while keeping the restoration dictionary exclusively in temporary local RAM—allowing you to paste the model’s response back and restore original values safely without ever exposing secrets over the wire.',
    workedExample: {
      heading: 'Worked Example: Scrubbing a Production Incident Log Before LLM Root-Cause Analysis',
      scenario:
        'An engineer needs help diagnosing a 3-paragraph incident trace containing a customer email (alice.chen@acme-corp.example), a leaked OpenAI key (sk-proj-...), an AWS access key (AKIA...), and an internal IPv4 address.',
      steps: [
        'Paste the raw incident log into Tab 2 (PII & Secret Scrubber) with Emails, API Keys, JWTs, Phones, IPv4, and SSN/Cards checked.',
        'Verify the Local Redaction Audit pills: every structured secret is swapped to [EMAIL_1], [API_KEY_1], [API_KEY_2], and [IP_ADDR_1]—zero network requests fired.',
        'Copy the Safe Redacted Prompt into Tab 1 (Prompt Formatter) or directly into your preferred AI assistant to request a root-cause fix.',
        'Paste the assistant’s drafted customer reply or config patch into the optional Local Restore box to swap [EMAIL_1] back cleanly on your own device.',
      ],
      resultSummary:
        'You get full LLM troubleshooting productivity while keeping customer PII, bearer tokens, and cloud keys strictly off third-party training and logging pipelines.',
    },
    benchmarkTable: {
      heading: 'Prompt Structure Formats & Common Secret Patterns Detected Locally',
      caption: 'Choose the prompt syntax suited to your target model and verify which patterns regex redaction covers automatically.',
      columns: ['Format / Secret Type', 'Pattern / Syntax', 'Best Use Case'],
      rows: [
        ['XML Delimited Prompt', '<role>, <context>, <task>, <constraints>', 'Best separation of instructions vs. untrusted context (Claude, Gemini, complex agents).'],
        ['Markdown Sections', '## Role, ## Context, ## Constraints', 'Clean, human-readable prompts across ChatGPT, docs, and team prompt libraries.'],
        ['JSON Messages Array', '{ "messages": [{ "role": "system" }, ...] }', 'Drop-in payload structure for standard REST chat-completions APIs.'],
        ['Cloud & AI API Keys', 'sk-*, sk-ant-*, AIza*, AKIA*, ghp_*, xox*', 'Catches OpenAI, Anthropic, Google, AWS IAM, GitHub, and Slack tokens locally.'],
        ['JWT & Customer PII', 'eyJ... JWTs · Emails · US Phones · IPv4 · SSN', 'Masks auth headers and structured customer records before external sharing.'],
      ],
    },
    mistakesHeading: '5 Prompt Engineering & AI Privacy Mistakes Developers Make',
    commonMistakes: [
      'Pasting raw .env files, Authorization: Bearer JWT headers, or production stack traces into cloud chat windows before scrubbing credentials.',
      'Mixing system instructions and raw pasted customer text without clear XML or Markdown delimiters, increasing prompt-injection confusion.',
      'Splitting a 40-page transcript cleanly by character count mid-sentence with zero overlap, causing the LLM to lose speaker names and definitions between parts.',
      'Assuming automated regex catches 100% of sensitive data—always scan redacted text once manually for internal codenames, street addresses, or freeform person names.',
      'Uploading proprietary prompts to online "BYO API key" wrappers instead of keeping keys in your own trusted IDE or server environment.',
    ],
    glossaryHeading: 'Key Prompt Engineering & AI Security Terms',
    glossary: [
      {
        term: 'PII Redaction (De-Identification)',
        definition: 'Replacing Personally Identifiable Information (emails, phone numbers, SSNs, IP addresses) with neutral placeholders prior to sharing text with external tools.',
      },
      {
        term: 'XML Tag Prompt Delimiters',
        definition: 'Semantic XML wrappers (<context>, <task>, <constraints>) recommended by leading LLM labs to help models separate instructions from raw input data.',
      },
      {
        term: 'Chunk Overlap Tokens',
        definition: 'A small trailing window of tokens repeated at the start of the next text chunk so cross-boundary concepts remain intact during multi-part analysis.',
      },
      {
        term: 'Prompt Injection Boundary',
        definition: 'A structural separation preventing untrusted text inside a document or ticket from overriding the core system instructions.',
      },
    ],
    contextualLinks: [
      {
        label: 'AI Token & LLM API Cost Calculator',
        href: '/developer-tools/ai-token-cost-calculator',
        reason: 'Forecast monthly GPT, Claude, Gemini, and DeepSeek API spend for your formatted prompt size.',
      },
      {
        label: 'Live Browser Code Playground',
        href: '/developer-tools/code-playground',
        reason: 'Test HTML, CSS, and JavaScript snippets generated from your prompts inside a safe isolated iframe.',
      },
      {
        label: 'JSON Formatter & Validator',
        href: '/developer-tools/json-formatter',
        reason: 'Validate structured JSON outputs and minify tool schemas locally.',
      },
    ],
    sourcesNote:
      'Prompt structuring and sensitive-data prevention practices follow OWASP Top 10 for LLM Applications (LLM02 Sensitive Information Disclosure) and official Anthropic/OpenAI prompt-structuring documentation.',
    sourceLinks: [
      { label: 'OWASP Top 10 for LLM Applications', href: 'https://genai.owasp.org/llm-top-10/' },
      { label: 'Anthropic: Use XML Tags to Structure Prompts', href: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/use-xml-tags' },
    ],
  },
};

export function getToolGuide(slug: string): ToolEducationalGuide | undefined {
  return TOOL_GUIDES[slug] ?? CORE_TOOL_GUIDES[slug];
}

export function getAllToolGuideSlugs(): string[] {
  return [...Object.keys(TOOL_GUIDES), ...Object.keys(CORE_TOOL_GUIDES)];
}
