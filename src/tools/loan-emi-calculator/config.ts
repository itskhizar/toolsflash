import type { ToolConfig } from '@/lib/tool-types';

export const loanEmiCalculatorConfig: ToolConfig = {
  slug: 'loan-emi-calculator',
  name: 'Loan & EMI Calculator',
  category: 'calculator',
  badge: 'Finance',
  privacyBadge: 'Calculated in your browser - no data sent',
  seoTitle: 'Loan & Mortgage EMI Calculator Free | ToolsFlash',
  seoDescription:
    'Calculate monthly mortgage, auto, or personal loan payments (EMI), total interest paid, extra payment savings, and download full amortization schedule CSV.',
  h1: 'Loan, Mortgage & EMI Calculator',
  intro:
    'Loan & EMI Calculator estimates monthly payments, total interest, extra-payment savings, and full amortization schedules, in your browser.',
  shortDescription: 'Mortgage, auto & personal loan EMI, total interest & amortization.',
  icon: 'loan',
  howTo: [
    'Choose your currency (USD, GBP, CAD, EUR, or INR) and enter the total Loan Amount.',
    'Enter the annual Interest Rate (%) and Loan Tenure in years or months.',
    'Optionally add an Extra Monthly Payment to compare payoff time and total interest saved.',
    'Review the principal-vs-interest breakdown and download the month-by-month amortization schedule as CSV.',
  ],
  whyUse: [
    'Compares 15-year vs. 30-year mortgages, car loans, and personal loans instantly with clear total-interest math.',
    'Shows exactly how many months and dollars an extra monthly principal payment shaves off your loan.',
    'Exports a clean month-by-month amortization CSV ready for Excel, Google Sheets, or budgeting.',
    'Runs completely in your browser so your loan figures and financial plans stay private.',
  ],
  tips: [
    'Compare two interest rates separated by just 0.5% to see the real lifetime interest difference—not only the monthly payment.',
    'Test adding $100 to $250 in the Extra Monthly Payment field to see how early principal reductions compound.',
    'Export the Amortization CSV before speaking with a lender so you can compare principal paydown year by year.',
  ],
  privacyNote:
    'Loan & EMI Calculator runs all amortization math locally in your browser. Your loan amounts, rates, and schedules are never sent to or saved on ToolsFlash servers.',
  limitations: [
    'Models standard fixed-rate, monthly-compounded loans; adjustable-rate mortgages (ARMs) and interest-only periods vary by lender.',
    'Covers principal and interest only—property taxes, homeowners insurance, PMI, and lender origination fees are excluded.',
    'Provided for educational estimation only and does not replace official lender Truth-in-Lending disclosures.',
  ],
  faq: [
    {
      q: 'What is the formula used to calculate monthly loan EMI?',
      a: 'Standard fixed-rate amortized loans use EMI = P × r × (1 + r)^n / ((1 + r)^n − 1), where P is the loan principal, r is the monthly interest rate (annual rate / 12 / 100), and n is the total number of monthly payments.',
    },
    {
      q: 'How much can an extra monthly payment save on a mortgage or auto loan?',
      a: 'Extra monthly payments go straight toward principal, compounding every month to cut thousands in interest and shorten payoff by months or years. Test any figure in the Extra Monthly Payment field.',
    },
    {
      q: 'Does this calculator work for US 30-year fixed mortgages, UK mortgages, and auto loans?',
      a: 'Yes. Switch between USD ($), GBP (£), CAD (C$), EUR (€), and INR (₹) and enter any term from 1 year to 40 years.',
    },
    {
      q: 'Can I export the full payment schedule for Excel or Google Sheets?',
      a: 'Yes. Click "Download Amortization CSV" to export every month’s principal, interest, and remaining balance directly from your browser.',
    },
  ],
  related: [
    'solar-savings-calculator',
    'freelance-tax-calculator',
    'salary-to-hourly-calculator',
    'percentage-calculator',
    'legal-cost-calculator',
    'invoice-generator',
  ],
  keywords: [
    'loan calculator',
    'emi calculator',
    'home loan emi calculator',
    'mortgage payment calculator',
    'auto loan calculator',
    'personal loan calculator',
    'amortization schedule calculator',
    'monthly interest calculator',
  ],
};
