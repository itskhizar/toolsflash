import type { ToolConfig } from '@/lib/tool-types';

export const currencyConverterConfig: ToolConfig = {
  slug: 'currency-converter',
  name: 'Currency Converter',
  category: 'calculator',
  badge: 'Finance',
  seoTitle: 'Currency Converter Free — Live USD, EUR, GBP, CAD | ToolsFlash',
  seoDescription:
    'Convert USD, EUR, GBP, CAD, AUD, JPY, CHF, INR, PKR, and AED instantly with live exchange rates and quick conversion tables right in your browser.',
  h1: 'Live Currency Converter',
  intro:
    'Convert between major global currencies—including USD, EUR, GBP, CAD, AUD, JPY, INR, PKR, and AED—using live mid-market exchange rates with one-click swap and quick reference tables.',
  shortDescription: 'Convert USD, EUR, GBP, CAD, AUD & more with live exchange rates.',
  icon: 'currency',
  howTo: [
    'Enter the amount you want to convert.',
    'Choose your source ("From") currency and destination ("To") currency.',
    'Click the Swap button anytime to invert the pair instantly.',
    'Check the live unit rate and quick conversion table ($1, $10, $100, $1,000) below.',
  ],
  faq: [
    {
      q: 'Where do the live exchange rates come from?',
      a: 'ToolsFlash refreshes mid-market exchange rates directly in your browser from open exchange-rate feeds, with an automatic built-in reference rate table if you are offline.',
    },
    {
      q: 'Why is the mid-market rate slightly different from my bank’s rate?',
      a: 'Mid-market (interbank) rates represent the real midpoint between global buy and sell prices. Banks, credit cards, and remittance apps often add a 1%–4% markup on top of this rate.',
    },
    {
      q: 'Which currencies are supported?',
      a: 'Major Tier-1 and global currencies including USD, EUR, GBP, CAD, AUD, NZD, CHF, JPY, CNY, INR, PKR, AED, SAR, SGD, MXN, and BRL.',
    },
    {
      q: 'Is this currency converter free to use without sign-up?',
      a: 'Yes, 100% free with unlimited conversions and zero ads over the calculator controls.',
    },
  ],
  related: ['loan-emi-calculator', 'percentage-calculator', 'invoice-generator'],
  keywords: [
    'currency converter',
    'usd to eur',
    'usd to gbp',
    'exchange rate calculator',
    'foreign exchange converter',
  ],
  sections: [
    {
      heading: 'Compare International Prices, Freelance Invoices, and Travel Budgets',
      body: 'Whether you are pricing a freelance project for a US or UK client, checking European hotel rates, or comparing international wire transfer quotes, fast mid-market conversions help you spot hidden bank markups immediately.',
    },
    {
      heading: 'Live Mid-Market Rates With Instant Offline Fallback',
      body: 'ToolsFlash fetches updated daily mid-market rates directly on page load and caches them smoothly inside your session—so even on flaky travel Wi-Fi, your converter still responds instantaneously.',
    },
    {
      heading: 'Quick Conversion Reference Table',
      body: 'Scroll below the main output to scan common denominations (1, 10, 50, 100, 500, and 1,000 units) side by side without retyping numbers.',
    },
  ],
};
