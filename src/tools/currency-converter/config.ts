import type { ToolConfig } from '@/lib/tool-types';

export const currencyConverterConfig: ToolConfig = {
  slug: 'currency-converter',
  name: 'Currency Converter',
  category: 'calculator',
  badge: 'Finance',
  privacyBadge: 'Runs in your browser - fetches public exchange rates',
  seoTitle: 'Currency Converter Free - Live Exchange Rates | ToolsFlash',
  seoDescription:
    'Convert USD, EUR, GBP, CAD, AUD, JPY, CHF, INR, PKR, and AED instantly with live exchange rates and quick reference tables in your browser.',
  h1: 'Live Currency Converter',
  intro:
    'Currency Converter converts between major global currencies using public mid-market exchange rates with offline fallback, in your browser.',
  shortDescription: 'Convert USD, EUR, GBP, CAD, AUD & more with live exchange rates.',
  icon: 'currency',
  howTo: [
    'Enter the amount you want to convert in the Amount field.',
    'Choose your source ("From") currency and destination ("To") currency.',
    'Click the Swap button anytime to flip the currency pair instantly.',
    'Review the live unit exchange rate and quick reference table (1, 10, 100, 1,000 units) below.',
  ],
  whyUse: [
    'Checks mid-market exchange rates across USD, EUR, GBP, CAD, AUD, JPY, INR, PKR, AED, and more in one click.',
    'Helps you spot hidden 1% to 4% foreign-exchange markups on bank wires, cards, and travel quotes.',
    'Includes a built-in offline reference rate fallback so conversions still work on flaky travel Wi-Fi.',
    'Shows a quick denomination table underneath so you do not have to retype common amounts.',
  ],
  tips: [
    'Compare your bank or remittance app quote against the mid-market rate shown here to calculate the true transfer fee.',
    'Use the Swap button to quickly check how much a foreign-currency invoice equals in your home currency.',
    'Check the rate timestamp displayed in the tool—if offline fallback rates are active, verify live pricing before wiring large sums.',
  ],
  privacyNote:
    'Currency Converter performs all amount calculations locally in your browser. On load, your browser fetches only public mid-market rate data from open.er-api.com (with built-in offline fallback); your conversion amounts are never sent to ToolsFlash servers.',
  limitations: [
    'Displays informational mid-market rates, not guaranteed bank buy/sell quotes or live sub-second forex trading feeds.',
    'Covers major global currencies rather than every regional currency or cryptocurrency.',
    'When offline or when the public rate feed is unavailable, built-in static reference rates are used and clearly indicated.',
  ],
  faq: [
    {
      q: 'Where do the live exchange rates come from?',
      a: 'ToolsFlash fetches public mid-market exchange rates directly in your browser from open.er-api.com, with a built-in offline reference rate fallback if the network is unavailable.',
    },
    {
      q: 'Why is the mid-market rate slightly different from my bank’s rate?',
      a: 'Mid-market (interbank) rates represent the midpoint between global buy and sell prices. Banks, credit cards, and transfer apps typically add a 1% to 4% spread on top of this rate.',
    },
    {
      q: 'Which currencies are supported?',
      a: 'Major global currencies including USD, EUR, GBP, CAD, AUD, NZD, CHF, JPY, CNY, INR, PKR, AED, SAR, SGD, MXN, and BRL.',
    },
    {
      q: 'Is this currency converter free to use without sign-up?',
      a: 'Yes, it is completely free with unlimited conversions and no account required.',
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
};
