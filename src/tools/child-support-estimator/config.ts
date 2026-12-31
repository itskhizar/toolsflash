import type { ToolConfig } from '@/lib/tool-types';

export const childSupportEstimatorConfig: ToolConfig = {
  slug: 'child-support-estimator',
  name: 'Child Support Estimator',
  category: 'calculator',
  badge: 'Family',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript',
  applicationCategory: 'FinanceApplication',
  privacyBadge: 'Calculated in your browser — zero data sent',
  seoTitle: 'Child Support Estimator (50/50 & Shares) | ToolsFlash.org',
  seoDescription:
    'Estimate monthly child support using Income Shares or Percentage models with 50/50 custody overnights, childcare & health insurance. Not legal advice.',
  h1: 'Child Support Estimator (Income Shares & 50/50 Custody)',
  intro:
    'Child Support Estimator calculates an educational monthly and annual child support range using the two primary US guideline models—Income Shares and Percentage-of-Income—with overnight custody splits, health insurance, and childcare add-ons.',
  shortDescription: 'Estimate monthly child support with income shares, overnights, and childcare.',
  icon: 'percent',
  howTo: [
    'Select the guideline methodology used in your state: Income Shares (used by roughly 41 US states) or Percentage-of-Income.',
    'Choose the number of children (1 to 6) and enter monthly gross incomes plus any court-ordered prior support deductions.',
    'Adjust the annual overnights slider (from 0 nights up to 50/50 shared custody at 183 nights/year).',
    'Add monthly children’s health insurance, work-related daycare, or medical costs to view the itemized breakdown and export a CSV worksheet.',
  ],
  whyUse: [
    'Transparently shows how combined parental income shares, overnight parenting time, and pro-rated childcare or health insurance interact.',
    'Helps parents prepare financial numbers before family mediation or an initial consultation with a family law attorney.',
    'Supports instant 50/50 shared-custody comparisons alongside standard parenting schedules without login walls.',
    'Executes 100% inside your browser memory so personal salaries and family finances are never uploaded or logged.',
  ],
  tips: [
    'Verify whether your state calculates guidelines on gross income or net after-tax income before relying on any ballpark estimate.',
    'Document actual annual overnights carefully—many state shared-parenting offsets begin only once a parent reaches 92 to 128 overnights per year.',
    'Compare potential legal representation budgets alongside support numbers using our Legal Cost Calculator before hiring counsel.',
  ],
  privacyNote:
    'Every income, custody, and child expense calculation runs strictly locally inside your web browser. ToolsFlash never collects, stores, or transmits family financial information.',
  limitations: [
    'NOT LEGAL ADVICE OR AN OFFICIAL COURT WORKSHEET: Child support formulas are strictly set by state statutes and vary significantly across all 50 states and countries.',
    'Does not calculate state-specific tax brackets, FICA deductions, mandatory union dues, low-income self-support reserves, or high-earner judicial deviations.',
    'Always verify binding numbers using your state judiciary’s official child support calculator or a licensed family law attorney.',
  ],
  faq: [
    {
      q: 'Is this Child Support Estimator an official court order or legal advice?',
      a: 'No. This tool is strictly an educational planning worksheet based on generalized US Income Shares and Percentage-of-Income formulas. It is not legal advice; only a family court or state child support agency can establish a binding order.',
    },
    {
      q: 'What is the difference between the Income Shares and Percentage-of-Income models?',
      a: 'The Income Shares model (used in about 41 states) combines both parents’ incomes to estimate what an intact household would spend on children, then splits that obligation proportionally. The Percentage-of-Income model applies a statutory percentage primarily to the paying parent’s income.',
    },
    {
      q: 'Do you still pay child support with 50/50 shared custody?',
      a: 'Often yes when one parent earns significantly more than the other. Under 50/50 shared custody, courts typically offset each parent’s obligation so the higher-earning parent pays a reduced equalizing amount plus their share of insurance and childcare.',
    },
    {
      q: 'How are health insurance and daycare costs factored into child support?',
      a: 'Most state guidelines treat children’s health insurance premiums and work-related childcare as add-on expenses divided between both parents in proportion to each parent’s percentage share of combined income.',
    },
    {
      q: 'Are my family income figures saved or sent to a server?',
      a: 'No. All calculations happen completely in your local browser tab with zero server uploads or tracking.',
    },
  ],
  related: [
    'legal-cost-calculator',
    'salary-to-hourly-calculator',
    'percentage-calculator',
    'date-difference-calculator',
  ],
  keywords: [
    'child support estimator',
    'child support calculator',
    '50 50 custody child support calculator',
    'income shares child support calculator',
    'estimate monthly child support',
    'child support worksheet online',
  ],
};
