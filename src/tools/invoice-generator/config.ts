import type { ToolConfig } from '@/lib/tool-types';

export const invoiceGeneratorConfig: ToolConfig = {
  slug: 'invoice-generator',
  name: 'Invoice Generator',
  category: 'pdf',
  badge: 'Business',
  seoTitle: 'Free Invoice Generator — Download Branded PDF | ToolsFlash',
  seoDescription:
    'Create professional PDF invoices with tax, discounts, line items, and multi-currency support (USD, GBP, EUR, CAD) right in your browser. Zero uploads.',
  h1: 'Free Online PDF Invoice Generator',
  intro:
    'Generate crisp, client-ready PDF invoices for freelancing, consulting, and small businesses in seconds. Supports USD, GBP, EUR, CAD, tax rates, discounts, payment terms, and instant PDF export—100% locally in your browser.',
  shortDescription: 'Create branded PDF invoices with tax, discounts & line items.',
  icon: 'invoice',
  howTo: [
    'Enter your Business / Sender Name & Address and your Client’s Billing details.',
    'Set the Invoice Number, Currency (USD $, GBP £, EUR €, CAD C$), Issue Date, and Due Date.',
    'Add itemized services or products with Quantity and Unit Rate—Subtotal, Tax, Discount, and Total update automatically.',
    'Click "Download Invoice PDF" to generate a crisp, watermark-free PDF ready to email to your client.',
  ],
  faq: [
    {
      q: 'Does ToolsFlash store my client billing details or invoice amounts?',
      a: 'No! All invoice math and PDF rendering run strictly inside your browser tab using jsPDF. Your financial records stay 100% private on your own device.',
    },
    {
      q: 'Are there any watermarks or monthly limits on generated invoices?',
      a: 'Never. Generate unlimited clean PDF invoices completely free without creating an account.',
    },
    {
      q: 'Can I add sales tax / VAT and percentage discounts?',
      a: 'Yes! Enter any Tax / VAT rate (%) and optional Discount (%)—ToolsFlash computes Subtotal, Discount, Tax Amount, and Grand Total automatically.',
    },
    {
      q: 'Which currencies are supported?',
      a: 'Switch cleanly between USD ($), GBP (£), EUR (€), CAD (C$), AUD (A$), and INR (₹).',
    },
  ],
  related: ['loan-emi-calculator', 'currency-converter', 'resume-builder'],
  keywords: [
    'free invoice generator',
    'pdf invoice maker',
    'freelance invoice template',
    'small business invoice generator',
  ],
  sections: [
    {
      heading: 'Get Paid Faster With Crisp, Itemized PDF Invoices',
      body: 'Freelancers, agencies, contractors, and consultants lose hours formatting spreadsheets every billing cycle. ToolsFlash calculates line-item totals, sales tax or VAT, and discounts automatically and outputs a clean, professional PDF invoice ready to attach to any client email.',
    },
    {
      heading: 'Multi-Currency Support for US, UK, Canadian, and Global Clients',
      body: 'Billing international clients in USD, GBP, EUR, or CAD? Switch currencies with one click and include wire details, PayPal instructions, or Net-30 payment terms neatly in the Notes footer.',
    },
    {
      heading: 'Private Financial Document Creation',
      body: 'Client names, rates, bank details, and revenue totals are never uploaded to a cloud server—everything renders locally inside your browser.',
    },
  ],
};
