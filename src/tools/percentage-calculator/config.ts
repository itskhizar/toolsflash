import type { ToolConfig } from '@/lib/tool-types';

export const percentageCalculatorConfig: ToolConfig = {
  slug: 'percentage-calculator',
  name: 'Percentage Calculator',
  category: 'calculator',
  badge: 'Finance',
  privacyBadge: 'Calculated in your browser - no data sent',
  seoTitle: 'Percentage Calculator Free - % Change & Off | ToolsFlash',
  seoDescription:
    'Calculate percentage of a number, percentage increase or decrease, tip or sales tax, and discount savings instantly with step-by-step formulas.',
  h1: 'Free Online Percentage Calculator',
  intro:
    'Percentage Calculator solves percent of a number, percentage change, discounts, tax, and markups with step-by-step formulas, in your browser.',
  shortDescription: 'Calculate % of a number, % change, discounts, tax, and margins.',
  icon: 'percent',
  howTo: [
    'Select the calculation mode: "% of a Number", "X is What % of Y", "Percentage Increase/Decrease", or "Add / Subtract %".',
    'Enter your starting numbers or percentage rate into the input fields.',
    'Read the live result as you type along with the exact formula displayed underneath.',
    'Switch tabs or click Reset anytime to run another comparison.',
  ],
  whyUse: [
    'Puts all four everyday percentage formulas in one uncluttered workspace with instant live updates.',
    'Shows the underlying algebraic formula beside each result so students and shoppers can verify the math.',
    'Handles decimals cleanly for state sales tax rates, salary raises, investment returns, and profit markups.',
    'Runs locally inside your browser with zero page reloads and zero data collection.',
  ],
  tips: [
    'Use "Add / Subtract %" to check both the dollar amount saved and final checkout price on store discounts or sales tax.',
    'Remember that percentage increase and decrease are not symmetric: a 50% drop from 100 to 50 requires a 100% increase to return to 100.',
    'Use "X is What % of Y" to quickly calculate test scores, budget shares, or project completion percentages.',
  ],
  privacyNote:
    'Percentage Calculator computes all results locally in JavaScript inside your browser. None of your entered numbers are transmitted to ToolsFlash servers.',
  limitations: [
    'Percentage change cannot be calculated when the starting value is 0 because division by zero is undefined.',
    'Displays answers rounded cleanly up to 4 decimal places for readability.',
    'Does not compound multi-step sequential percentage changes automatically—run each step or use Loan & EMI Calculator for compound interest.',
  ],
  faq: [
    {
      q: 'How do I calculate a percentage increase or decrease?',
      a: 'Subtract the starting value from the ending value, divide by the absolute starting value, and multiply by 100: ((New − Old) / |Old|) × 100. ToolsFlash computes this automatically.',
    },
    {
      q: 'How do I quickly calculate a store discount or sales tax?',
      a: 'Use the "Add / Subtract %" tab: enter the item price and percentage rate (for example, 20% off or 8.25% sales tax) to see both the final price and exact dollar difference.',
    },
    {
      q: 'Can this calculate stock return or salary raise percentages?',
      a: 'Yes. Enter your old salary or purchase price as the Starting Value and the new figure as the Ending Value in the Percentage Change mode.',
    },
    {
      q: 'Is the percentage calculator free and accurate to decimal places?',
      a: 'Yes, it is free and supports decimal inputs with clean rounded output up to 4 decimal places.',
    },
  ],
  related: [
    'utm-roas-calculator',
    'freelance-tax-calculator',
    'loan-emi-calculator',
    'salary-to-hourly-calculator',
    'solar-savings-calculator',
  ],
  keywords: [
    'percentage calculator',
    'how to calculate percentage',
    'percent increase calculator',
    'percentage decrease calculator',
    'percentage difference calculator',
    'discount calculator',
    'sales tax calculator',
    'percentage change formula',
  ],
};
