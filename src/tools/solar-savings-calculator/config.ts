import type { ToolConfig } from '@/lib/tool-types';

export const solarSavingsCalculatorConfig: ToolConfig = {
  slug: 'solar-savings-calculator',
  name: 'Solar Panel Savings Calculator',
  category: 'calculator',
  badge: 'Solar',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript',
  applicationCategory: 'FinanceApplication',
  privacyBadge: 'Calculated in your browser — zero lead spam',
  seoTitle: 'Solar Panel Savings & Payback Calculator | ToolsFlash.org',
  seoDescription:
    'Calculate solar panel system size (kW), installation cost, incentives, payback period, and 25-year electricity savings locally in your browser.',
  h1: 'Solar Panel Savings & 25-Year Payback Calculator',
  intro:
    'Solar Panel Savings Calculator estimates the right residential kW system size, panel count, net installation cost after incentives, breakeven payback years, and 25-year electricity bill savings right in your browser—with zero phone-number lead forms or spam calls.',
  shortDescription: 'Estimate solar kW size, payback period, and 25-year energy savings locally.',
  icon: 'loan',
  howTo: [
    'Enter your average monthly electricity bill and local utility rate ($/kWh).',
    'Select your region’s average peak sun hours per day and your desired electricity offset percentage (typically 80%–100%).',
    'Adjust installed cost per watt ($/W), available federal/state solar tax incentives or rebates (%), and expected annual utility inflation.',
    'Review your recommended kW array size, panel count, payback period, 25-year net profit, and download the 25-year CSV cash-flow table.',
  ],
  whyUse: [
    'Gives instant residential solar math without forcing you to submit your phone number or home address to aggressive lead-generation call centers.',
    'Models realistic 0.80 AC/DC system derating, 0.5% annual panel degradation, and compounding utility rate inflation across 25 full years.',
    'Estimates both required roof area (sq ft) and number of modern 400W solar panels so you can sanity-check contractor quotes immediately.',
    'Exports a clean 25-year CSV payback schedule to compare competing installer proposals objectively.',
  ],
  tips: [
    'Always gather at least three itemized cash quotes ($/watt before financing dealer fees) from local licensed installers before signing a solar contract.',
    'Verify net-metering export credit rules with your local utility—areas with lower export tariffs often achieve faster payback when sized for 75%–85% offset or paired with battery storage.',
    'Use our Loan & EMI Calculator alongside your net system cost if you plan to finance your solar array with a home equity or solar loan.',
  ],
  privacyNote:
    'Every solar sizing and payback calculation executes strictly in your browser tab. ToolsFlash never collects your address, phone number, or utility bills.',
  limitations: [
    'Does not perform satellite roof-shade modeling, pitch/azimuth correction, or time-of-use utility rate tier simulation.',
    'Federal, state, and local solar tax credits and utility net-metering rules change periodically—confirm current eligibility with a tax advisor and your local utility.',
    'Excludes optional home battery storage, main electrical panel upgrades, or roof replacement costs unless factored into cost per watt.',
  ],
  faq: [
    {
      q: 'How many solar panels do I need for a $200 monthly electric bill?',
      a: 'At $0.17/kWh and 4.8 peak sun hours per day, a $200 monthly bill uses roughly 1,176 kWh/month. Offsetting 90% typically requires about a 9.2 kW system—around 23 modern 400W panels covering roughly 425 square feet of unshaded roof space.',
    },
    {
      q: 'What is a typical residential solar payback period?',
      a: 'Most cash-purchased residential solar systems pay for themselves in 6 to 11 years depending on local electricity rates, sunlight hours, installed cost per watt, and available rebates or tax credits.',
    },
    {
      q: 'Why does the calculator include a 0.5% annual panel degradation factor?',
      a: 'Modern monocrystalline solar panels gradually lose roughly 0.4% to 0.5% of peak output each year, meaning they still produce around 88% of original capacity in year 25.',
    },
    {
      q: 'Will ToolsFlash ask for my phone number or send installer spam calls?',
      a: 'Never. ToolsFlash Solar Savings Calculator runs 100% locally in your browser with zero lead-capture forms, phone prompts, or data sharing.',
    },
    {
      q: 'How do utility rate increases affect 25-year solar savings?',
      a: 'Every 3% to 4% annual electricity price increase raises the value of each kilowatt-hour your roof generates, shortening your payback period and increasing cumulative 25-year net profit.',
    },
  ],
  related: [
    'loan-emi-calculator',
    'percentage-calculator',
    'unit-converter',
    'weather-forecast',
  ],
  keywords: [
    'solar panel savings calculator',
    'solar payback calculator',
    'how many solar panels do i need',
    'solar system size kw calculator',
    '25 year solar roi calculator',
    'solar calculator no phone number',
  ],
};
