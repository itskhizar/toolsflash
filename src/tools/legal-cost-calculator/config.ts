import type { ToolConfig } from '@/lib/tool-types';

export const legalCostCalculatorConfig: ToolConfig = {
  slug: 'legal-cost-calculator',
  name: 'Legal Cost Calculator',
  category: 'calculator',
  badge: 'Legal',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript',
  applicationCategory: 'FinanceApplication',
  privacyBadge: 'Calculated in your browser — zero data sent',
  seoTitle: 'Legal Cost & Attorney Fee Calculator | ToolsFlash.org',
  seoDescription:
    'Estimate attorney fees, upfront retainers, flat fees, and contingency costs before hiring a lawyer. Educational browser tool—not legal advice.',
  h1: 'Legal Cost & Attorney Fee Calculator (Before Hiring a Lawyer)',
  intro:
    'Legal Cost Calculator helps you estimate attorney hourly rates, upfront retainers, flat fees, court filing expenses, and contingency settlement splits across 8 practice areas before signing a fee agreement—strictly for educational budgeting, not legal advice.',
  shortDescription: 'Estimate lawyer fees, retainers, flat fees, and contingency splits locally.',
  icon: 'loan',
  howTo: [
    'Select your legal matter (such as Family Law, Personal Injury, Estate Planning, Business/LLC, Real Estate, Criminal Defense, Immigration, or Employment).',
    'Choose the billing structure you want to compare: Hourly + Retainer, Flat Fee, or Contingency Fee (% of settlement).',
    'Adjust your geographic market tier, case complexity (Uncontested to Full Trial), paralegal delegation share, and court filing costs.',
    'Review the Low, Mid, and High budget range plus the tailored 5-question attorney consultation checklist, then copy or export CSV.',
  ],
  whyUse: [
    'Answers the most urgent budget questions right before your initial legal consultation so you know what to expect for retainers and total spend.',
    'Compares hourly billing, flat-fee packages, and contingency percentages (including net settlement take-home after expenses) side by side.',
    'Generates five practice-specific fee agreement questions to help prevent surprise billing during discovery, mediation, or trial.',
    'Runs 100% locally inside your browser tab so sensitive case details, settlement figures, and personal finances never leave your device.',
  ],
  tips: [
    'Ask every prospective lawyer whether routine filings and document review can be delegated to a paralegal at 40%–50% of the partner hourly rate.',
    'For contingency cases, clarify in writing whether the attorney percentage is calculated before or after deducting court costs and medical liens.',
    'Always request a written engagement letter explaining how unused retainer funds are refunded if your matter settles early.',
  ],
  privacyNote:
    'All legal fee, retainer, and settlement calculations execute strictly inside your browser. Zero case details or financial numbers are transmitted to ToolsFlash servers.',
  limitations: [
    'NOT LEGAL ADVICE: This tool provides general educational cost estimates based on broad US market ranges and does not create an attorney-client relationship.',
    'Actual attorney rates, local court filing fees, mandatory mediation costs, and expert witness charges vary dramatically by jurisdiction, firm size, and opposing party conduct.',
    'Never rely on an online estimator to make legal strategy or settlement decisions—always obtain written fee quotes from a licensed attorney in your jurisdiction.',
  ],
  faq: [
    {
      q: 'Is this Legal Cost Calculator considered legal advice?',
      a: 'No. This calculator is strictly an educational budgeting tool built on generalized market ranges. It is not legal advice and cannot predict the exact fee any licensed attorney or law firm will charge for your specific case.',
    },
    {
      q: 'How does an attorney retainer work?',
      a: 'A retainer is an upfront trust deposit placed into an attorney trust account (IOLTA). As the lawyer and paralegal log billable hours or pay filing fees, they deduct earned charges from the retainer and issue itemized statements.',
    },
    {
      q: 'What is the difference between hourly, flat-fee, and contingency legal billing?',
      a: 'Hourly billing charges per hour worked (common in contested divorce and civil disputes), flat-fee billing charges a fixed amount for predictable tasks (like wills, LLC formations, or real estate closings), and contingency billing takes a percentage (often 33.3%–40%) only if you win a settlement or award.',
    },
    {
      q: 'What hidden costs exist besides the lawyer’s hourly fee?',
      a: 'Clients are typically responsible for separate third-party expenses such as court filing fees, service of process, deposition transcripts, mediation sessions, medical record copies, and expert witness fees.',
    },
    {
      q: 'How can I lower my legal bill responsibly before hiring an attorney?',
      a: 'Organize all documents chronologically before your first meeting, communicate concise bullet-point updates instead of fragmented emails, ask about paralegal delegation, and inquire about mediation or unbundled flat-fee services.',
    },
  ],
  related: [
    'child-support-estimator',
    'salary-to-hourly-calculator',
    'loan-emi-calculator',
    'percentage-calculator',
  ],
  keywords: [
    'legal cost calculator',
    'attorney fee calculator',
    'how much does a lawyer cost',
    'lawyer retainer estimator',
    'contingency fee calculator',
    'divorce lawyer cost estimator',
    'flat fee vs hourly lawyer cost',
  ],
};
