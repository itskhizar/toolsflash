import type { ToolConfig } from '@/lib/tool-types';

export const salaryToHourlyCalculatorConfig: ToolConfig = {
  slug: 'salary-to-hourly-calculator',
  name: 'Salary to Hourly Calculator',
  category: 'calculator',
  badge: 'Pay',
  privacyBadge: 'Calculated in your browser - zero tracking',
  seoTitle: 'Salary to Hourly Calculator — Annual & Monthly | ToolsFlash',
  seoDescription:
    'Convert annual or monthly salary to hourly, daily, weekly & biweekly pay free. Adjust 2080 hours, unpaid leave, overtime, and net taxes locally.',
  h1: 'Salary to Hourly Calculator (Annual, Monthly & Daily)',
  intro:
    'Convert any monthly salary, annual income, or hourly wage into a complete hourly, daily, weekly, biweekly, monthly, and yearly breakdown in your browser.',
  shortDescription: 'Convert monthly or annual salary to hourly, daily, weekly, and net pay.',
  icon: 'loan',
  howTo: [
    'Enter your pay amount and select whether it is a Monthly Salary, Annual Salary, Hourly Wage, Daily Rate, Weekly, or Biweekly pay.',
    'Choose your currency and adjust your typical Hours per Week and Workdays per Week (default 40 hours across 5 days).',
    'Optionally add unpaid vacation weeks, weekly overtime hours with multiplier, or an estimated tax percentage.',
    'Review the instant gross and net breakdown cards, then click Copy Summary or Export CSV to save the table.',
  ],
  whyUse: [
    'Works in every direction so you can compare a monthly salary offer against a freelance hourly or daily contract rate immediately.',
    'Accounts for unpaid weeks off and weekly overtime multipliers rather than assuming a flat 2,080-hour year.',
    'Includes an optional tax and deduction percentage so you can estimate take-home pay across hourly, monthly, and annual schedules.',
    'Exports a clean CSV spreadsheet for job offer comparisons or personal budgeting with no account signup.',
  ],
  tips: [
    'When comparing a full-time salary to freelance hourly work, add 2 to 4 unpaid weeks off to reflect holidays and sick days.',
    'Check both biweekly (26 paychecks per year) and semi-monthly (24 paychecks per year) rows when planning monthly rent or bills.',
    'Use the Loan & EMI Calculator alongside your monthly net pay to verify affordable mortgage or car payment ratios.',
  ],
  privacyNote:
    'All salary, overtime, and tax calculations execute strictly inside your local browser tab. Your compensation figures are never transmitted to ToolsFlash servers.',
  limitations: [
    'The optional tax percentage applies a flat effective rate rather than progressive country-specific federal, state, or regional brackets.',
    'Does not automatically model employer benefits such as health insurance, retirement matching, or annual performance bonuses.',
    'Assumes a consistent weekly work schedule across the working weeks entered.',
  ],
  faq: [
    {
      q: 'How do I convert a monthly salary to an hourly rate?',
      a: 'Multiply your monthly salary by 12 to find your annual income, then divide by your total annual working hours (Hours per Week multiplied by Working Weeks per Year, typically 2,080 hours for a 40-hour full-time schedule).',
    },
    {
      q: 'How much is $5,000 a month per hour?',
      a: 'At 40 hours per week for 52 paid weeks, $5,000 per month equals $60,000 per year, $1,153.85 per week, $230.77 per workday, and $28.85 per hour before taxes.',
    },
    {
      q: 'What is the difference between biweekly and semi-monthly pay?',
      a: 'Biweekly pay occurs every two weeks (26 paychecks per year), while semi-monthly pay occurs twice per month on fixed dates like the 1st and 15th (24 paychecks per year).',
    },
    {
      q: 'Can I convert an hourly wage back into a monthly or annual salary?',
      a: 'Yes. Select "Hourly Wage" from the Pay Frequency menu, enter your hourly rate and weekly hours, and the calculator displays your daily, weekly, monthly, and annual totals immediately.',
    },
    {
      q: 'Why does unpaid time off or overtime change my effective hourly rate?',
      a: 'A standard full-time year assumes 2,080 paid hours (40 hours × 52 weeks). If you take 3 unpaid weeks off or routinely work 45 uncompensated hours, dividing your fixed salary by real hours worked changes your true effective hourly wage.',
    },
  ],
  related: [
    'freelance-tax-calculator',
    'loan-emi-calculator',
    'legal-cost-calculator',
    'child-support-estimator',
    'percentage-calculator',
    'date-difference-calculator',
  ],
  keywords: [
    'salary to hourly calculator',
    'annual salary to hourly wage',
    'monthly salary to hourly',
    '2080 hours salary calculator',
    'hourly to monthly pay converter',
    'effective hourly rate calculator',
  ],
};
