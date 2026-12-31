import type { ToolConfig } from '@/lib/tool-types';

export const freelanceTaxCalculatorConfig: ToolConfig = {
  slug: 'freelance-tax-calculator',
  name: 'Freelance Tax Calculator',
  category: 'calculator',
  badge: 'Tax',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript',
  applicationCategory: 'FinanceApplication',
  privacyBadge: 'Calculated in your browser — zero data sent',
  seoTitle: 'Freelance & 1099 Self-Employment Tax Tool | ToolsFlash.org',
  seoDescription:
    'Estimate US 1099 self-employment tax (15.3%), federal/state income tax, and quarterly 1040-ES payments locally in your browser. Not tax advice.',
  h1: 'Freelance & 1099 Self-Employment Tax Calculator',
  intro:
    'Freelance Tax Calculator estimates your 15.3% self-employment tax (Social Security and Medicare on 92.35% of net profit), progressive federal income tax, state tax, Section 199A QBI deduction, and quarterly Form 1040-ES payments strictly inside your browser.',
  shortDescription: 'Estimate 1099 self-employment tax, quarterly 1040-ES, and take-home pay.',
  icon: 'loan',
  howTo: [
    'Enter your annual gross 1099 freelance or contractor income and deductible business expenses (software, equipment, home office, mileage).',
    'Select your filing status (Single, Married Filing Jointly, or Head of Household) and enter any optional W-2 day-job wages.',
    'Set your state income tax percentage, optional Solo 401(k) or SEP-IRA contributions, and Section 199A QBI 20% deduction toggle.',
    'Review your quarterly Form 1040-ES payment, recommended invoice tax set-aside percentage, and net take-home pay, then export CSV.',
  ],
  whyUse: [
    'Models the real IRS Schedule SE formula (92.35% taxable base, Social Security wage cap with W-2 overlap, and the 50% self-employment tax deduction).',
    'Tells you both your exact quarterly 1040-ES target and what percentage of every client invoice to transfer into a dedicated tax savings account.',
    'Shows how legitimate business expenses, Solo 401(k) contributions, and the 20% QBI deduction lower your effective rate instantly.',
    'Executes 100% locally in browser memory so your revenue, expenses, and W-2 earnings are never uploaded or tracked.',
  ],
  tips: [
    'Transfer your recommended invoice set-aside percentage into a separate high-yield savings account every time a client pays so quarterly deadlines never hurt cash flow.',
    'Remember the four standard US Form 1040-ES quarterly due dates: April 15, June 15, September 15, and January 15 of the following year.',
    'Pair this estimator with our Invoice Generator and Salary to Hourly Calculator when setting sustainable freelance hourly or project rates.',
  ],
  privacyNote:
    'All freelance revenue, deduction, and tax calculations happen locally in your browser tab. Zero financial numbers ever leave your device.',
  limitations: [
    'NOT TAX OR CPA ADVICE: This tool provides educational US federal/state tax estimates and does not substitute for a licensed CPA or tax attorney.',
    'Does not model itemized deductions, child tax credits, local city taxes (such as NYC), phase-out limits on QBI for high-income specified service trades, or exact state progressive brackets.',
    'Always verify binding quarterly tax payments with IRS Publication 505, Form 1040-ES, or a qualified tax professional.',
  ],
  faq: [
    {
      q: 'How is 1099 self-employment tax calculated?',
      a: 'Self-employment tax is 15.3% (12.4% Social Security up to the annual wage cap plus 2.9% Medicare) applied to 92.35% of your net business profit. You may then deduct half of your self-employment tax when calculating adjusted gross income.',
    },
    {
      q: 'How much should a freelancer set aside from each invoice for taxes?',
      a: 'Most US freelancers set aside 25% to 35% of net profit depending on their federal bracket and state income tax rate. This calculator computes a tailored set-aside percentage based on your exact numbers.',
    },
    {
      q: 'How does having a W-2 day job affect freelance taxes?',
      a: 'Your W-2 wages count toward the annual Social Security wage cap (so you avoid overpaying the 12.4% Social Security portion) and stack underneath your freelance profit when determining your marginal federal income tax bracket.',
    },
    {
      q: 'When are quarterly estimated taxes (Form 1040-ES) due?',
      a: 'Standard IRS quarterly estimated payments are due April 15 (Q1), June 15 (Q2), September 15 (Q3), and January 15 of the following year (Q4), shifting to the next business day on weekends or holidays.',
    },
    {
      q: 'Is this Freelance Tax Calculator official tax advice?',
      a: 'No. It is an educational planning worksheet only. Consult a licensed CPA or Enrolled Agent before filing returns or remitting quarterly IRS payments.',
    },
  ],
  related: [
    'salary-to-hourly-calculator',
    'invoice-generator',
    'percentage-calculator',
    'loan-emi-calculator',
  ],
  keywords: [
    'freelance tax calculator',
    '1099 tax calculator',
    'self employment tax calculator us',
    'quarterly estimated tax calculator',
    '1040 es calculator',
    'freelancer net income calculator',
  ],
};
