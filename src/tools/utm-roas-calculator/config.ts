import type { ToolConfig } from '@/lib/tool-types';

export const utmRoasCalculatorConfig: ToolConfig = {
  slug: 'utm-roas-calculator',
  name: 'UTM Link Builder & ROAS Calculator',
  category: 'developer',
  badge: 'Marketing',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript',
  applicationCategory: 'BusinessApplication',
  privacyBadge: 'Runs in your browser — zero campaign logging',
  seoTitle: 'UTM Link Builder & Ad ROAS Calculator | ToolsFlash.org',
  seoDescription:
    'Build clean GA4 UTM campaign tracking URLs and calculate Ad ROAS, break-even ROAS, CPA, and net profit margin free in your browser. Zero uploads.',
  h1: 'UTM Link Builder & Ad ROAS / Break-Even Calculator',
  intro:
    'UTM Link Builder & ROAS Calculator combines a GA4-compliant campaign URL builder (with lowercase hygiene and CSV batch export) and an interactive Ad ROAS, break-even ROAS, CPA, and net profit calculator—all locally in your browser.',
  shortDescription: 'Build clean GA4 UTM campaign links and calculate break-even Ad ROAS.',
  icon: 'percent',
  howTo: [
    'In the UTM Link Builder tab, enter your destination URL, utm_source, utm_medium, and utm_campaign (or click a channel preset).',
    'Optionally add utm_term, utm_content, or utm_id, copy your clean tagged URL, or save multiple links to export a campaign CSV sheet.',
    'Switch to the Ad ROAS Calculator tab and enter your ad spend, revenue, conversions, clicks, and gross product margin percentage.',
    'Inspect your live ROAS, break-even ROAS threshold, CPA, net profit/loss, and ROI percentage immediately.',
  ],
  whyUse: [
    'Enforces consistent lowercase UTM naming conventions so GA4 traffic reports never fragment across capitalized duplicates like "Email" vs "email".',
    'Preserves existing query parameters and anchor hashes cleanly without corrupting landing-page URLs.',
    'Calculates true break-even ROAS (1 ÷ gross margin %) and net profit after COGS and agency fees so you never mistake high revenue for real profit.',
    'Keeps proprietary client ad budgets, campaign structures, and conversion rates 100% private inside your browser tab.',
  ],
  tips: [
    'Stick to GA4 default channel grouping medium values such as cpc, email, paid_social, display, and affiliate so analytics channels classify accurately.',
    'A 3.0× ROAS actually loses money if your gross margin is 25% (which requires a 4.0× break-even ROAS). Always check break-even ROAS before scaling ad budgets.',
    'Export your UTM batch to CSV so media buyers, agencies, and email marketers share one consistent naming sheet.',
  ],
  privacyNote:
    'All UTM URLs, saved campaign batches, and ROAS profitability figures stay strictly inside your browser tab. ToolsFlash never logs or shortens your marketing links.',
  limitations: [
    'UTM Builder creates direct standard destination URLs with query parameters rather than server-hosted short redirect links.',
    'ROAS profitability excludes customer lifetime value (LTV), recurring subscription renewals, and multi-touch attribution delays unless added to your revenue figure.',
    'Verify landing pages do not strip query strings during server-side redirects before launching paid ad campaigns.',
  ],
  faq: [
    {
      q: 'What are the three required UTM parameters for Google Analytics 4 (GA4)?',
      a: 'Always include utm_source (where traffic comes from, such as google or newsletter), utm_medium (channel type, such as cpc or email), and utm_campaign (specific promotion name). Optional parameters include utm_term, utm_content, and utm_id.',
    },
    {
      q: 'How do you calculate Break-Even ROAS?',
      a: 'Divide 1 by your gross profit margin expressed as a decimal. For example, a 50% gross margin gives a 2.0× break-even ROAS (1 ÷ 0.50), while a 40% gross margin requires 2.5× ROAS just to cover product costs and ad spend.',
    },
    {
      q: 'Why should UTM tags always be lowercase?',
      a: 'Google Analytics treats UTM parameters as case-sensitive, so "Google" and "google" split into two separate rows in reports. Enabling automatic lowercase normalization prevents fragmented campaign reporting.',
    },
    {
      q: 'What is the difference between ROAS and ROI?',
      a: 'ROAS (Return on Ad Spend) divides gross campaign revenue by direct ad spend (for example, $4,000 revenue ÷ $1,000 spend = 4.0×). ROI factors in cost of goods sold (COGS) and agency or software fees to measure true net profit percentage.',
    },
    {
      q: 'Are my client campaign URLs or ad spend figures uploaded to a server?',
      a: 'No. Everything runs purely in local JavaScript inside your browser tab with zero server tracking.',
    },
  ],
  related: [
    'ai-token-cost-calculator',
    'ai-prompt-builder',
    'code-playground',
    'percentage-calculator',
    'qr-code-generator',
    'json-formatter',
  ],
  keywords: [
    'utm link builder',
    'ga4 utm builder free',
    'roas calculator',
    'break even roas calculator',
    'ad profit margin calculator',
    'campaign url builder',
  ],
};
