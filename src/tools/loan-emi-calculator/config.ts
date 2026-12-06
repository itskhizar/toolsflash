import type { ToolConfig } from '@/lib/tool-types';

export const loanEmiCalculatorConfig: ToolConfig = {
  slug: 'loan-emi-calculator',
  name: 'Loan & EMI Calculator',
  category: 'calculator',
  badge: 'Finance',
  seoTitle: 'Loan & Mortgage EMI Calculator Free — Amortization | ToolsFlash',
  seoDescription:
    'Calculate monthly mortgage, auto, or personal loan payments (EMI), total interest paid, extra payment savings, and download full amortization schedule CSV.',
  h1: 'Loan, Mortgage & EMI Calculator',
  intro:
    'Estimate your exact monthly loan payment (EMI), total interest cost, and payoff timeline for mortgages, car loans, student loans, or personal loans—complete with an extra-payment savings simulator and downloadable amortization table.',
  shortDescription: 'Mortgage, auto & personal loan EMI, total interest & amortization.',
  icon: 'loan',
  howTo: [
    'Select your currency (USD $, GBP £, CAD C$, EUR €, or INR ₹) and enter the Loan Amount.',
    'Enter the annual Interest Rate (%) and Loan Tenure in years (or months).',
    'Optional: add an Extra Monthly Payment to see how much interest and how many months you can shave off your loan.',
    'Inspect the principal-vs-interest visual split and scroll down to view or export the full amortization schedule as CSV.',
  ],
  faq: [
    {
      q: 'What is the formula used to calculate monthly loan EMI?',
      a: 'Standard fixed-rate amortized loans use EMI = P × r × (1 + r)^n / ((1 + r)^n − 1), where P is the loan principal, r is the monthly interest rate (annual rate / 12 / 100), and n is the total number of monthly payments.',
    },
    {
      q: 'How much can an extra monthly payment save on a mortgage or auto loan?',
      a: 'Even $100–$250 extra per month goes straight toward reducing loan principal, which compounds every month to cut thousands of dollars in interest and shorten payoff by years. Test any amount in the Extra Monthly Payment field.',
    },
    {
      q: 'Does this calculator work for US 30-year fixed mortgages, UK mortgages, and auto loans?',
      a: 'Yes! Switch between USD ($), GBP (£), CAD (C$), EUR (€), and INR (₹) and enter any term from 1 year to 40 years.',
    },
    {
      q: 'Can I export the full payment schedule for Excel or Google Sheets?',
      a: 'Yes—click "Download Amortization CSV" to export every month’s principal, interest, and remaining balance directly from your browser.',
    },
  ],
  related: ['percentage-calculator', 'currency-converter', 'invoice-generator'],
  keywords: [
    'loan calculator',
    'emi calculator',
    'mortgage payment calculator',
    'auto loan calculator',
    'amortization schedule calculator',
  ],
  sections: [
    {
      heading: 'Make Smarter Borrowing Decisions Before Signing Any Loan Agreement',
      body: 'Whether you are comparing 15-year vs. 30-year home mortgages in the US or UK, financing a car, or evaluating a personal consolidation loan, understanding the true lifetime interest cost matters just as much as the monthly payment. A difference of even 0.5% in APR on a $350,000 mortgage can add tens of thousands of dollars over 30 years.',
    },
    {
      heading: 'Test Extra Principal Payments Instantly',
      body: 'Enter any additional monthly contribution in the Extra Payment box to immediately see how many months earlier you become debt-free and the exact dollar amount of interest saved.',
    },
    {
      heading: 'Complete Month-by-Month Amortization Breakdown',
      body: 'In the early years of a long-term loan, most of each payment covers interest while principal shrinks slowly. Our built-in amortization table—and one-click CSV download—lets you inspect every payment period clearly.',
    },
  ],
};
