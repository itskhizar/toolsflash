import type { ToolConfig } from '@/lib/tool-types';

export const percentageCalculatorConfig: ToolConfig = {
  slug: 'percentage-calculator',
  name: 'Percentage Calculator',
  category: 'calculator',
  badge: 'Finance',
  seoTitle: 'Percentage Calculator Free — % Increase, Change & Discount | ToolsFlash',
  seoDescription:
    'Calculate percentage of a number, percentage increase or decrease, tip/sales tax, and discount savings instantly with step-by-step formulas.',
  h1: 'Free Online Percentage Calculator',
  intro:
    'Solve everyday percentage math in seconds—find X% of a number, calculate percentage increase or decrease, compute sales tax, discounts, tips, or profit margins with clear formulas.',
  shortDescription: 'Calculate % of a number, % change, discounts, tax, and margins.',
  icon: 'percent',
  howTo: [
    'Pick the calculation mode you need: "% of a Number", "X is What % of Y", "Percentage Increase/Decrease", or "Add / Subtract % (Tax & Discounts)".',
    'Type your numbers into the input boxes—results update live on every keystroke.',
    'Review the step-by-step formula beneath the answer to verify the math.',
    'Use the Reset button anytime or switch tabs to run multiple financial comparisons.',
  ],
  faq: [
    {
      q: 'How do I calculate a percentage increase or decrease?',
      a: 'Subtract the starting value from the ending value, divide by the absolute starting value, and multiply by 100: ((New − Old) / |Old|) × 100. ToolsFlash computes this automatically.',
    },
    {
      q: 'How do I quickly calculate a store discount or sales tax?',
      a: 'Use the "Add / Subtract %" tab: enter the item price and percentage rate (e.g., 20% off or 8.25% sales tax) to see both the final price and exact dollar difference.',
    },
    {
      q: 'Can this calculate stock return or salary raise percentages?',
      a: 'Yes! Enter your old salary or stock purchase price as the Starting Value and the new figure as the Ending Value in the Percentage Change card.',
    },
    {
      q: 'Is the percentage calculator free and accurate to decimal places?',
      a: 'Yes, it is 100% free and supports full floating-point decimal inputs with clean rounded output up to 4 decimal places.',
    },
  ],
  related: ['loan-emi-calculator', 'currency-converter', 'invoice-generator'],
  keywords: [
    'percentage calculator',
    'percent increase calculator',
    'discount calculator',
    'percentage change formula',
  ],
  sections: [
    {
      heading: 'Four Everyday Percentage Formulas in One Clean Tool',
      body: 'From checking a 25% Black Friday sale price to calculating year-over-year revenue growth, quarterly investment returns, or restaurant tips, percentages show up everywhere in personal finance and business. ToolsFlash puts all four core percentage calculators side by side with clear step-by-step formulas so you never second-guess a decimal point.',
    },
    {
      heading: 'Built for Personal Finance, Business Margins, and Students',
      body: 'Retail shoppers verify discounts and state sales tax before checkout. Small business owners calculate gross profit markups and seasonal growth rates. Students check homework answers alongside the exact algebraic formula.',
    },
    {
      heading: 'Instant Calculations Inside Your Browser',
      body: 'No page reloads or slow server round-trips—answers update instantaneously as you type on both mobile and desktop.',
    },
  ],
};
