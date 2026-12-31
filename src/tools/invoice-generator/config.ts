import type { ToolConfig } from '@/lib/tool-types';

export const invoiceGeneratorConfig: ToolConfig = {
  slug: 'invoice-generator',
  name: 'Invoice Generator',
  category: 'pdf',
  badge: 'Business',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Free Invoice Generator - Download Branded PDF | ToolsFlash',
  seoDescription:
    'Create professional PDF invoices with tax, discounts, line items, and multi-currency support (USD, GBP, EUR, CAD) right in your browser. Zero uploads.',
  h1: 'Free Online PDF Invoice Generator',
  intro:
    'Invoice Generator builds itemized, multi-currency PDF invoices with automatic tax and discount math, right in your browser.',
  shortDescription: 'Create itemized PDF invoices with tax, discounts, and currency support.',
  icon: 'invoice',
  howTo: [
    'Enter your business sender details along with your client’s billing name and address.',
    'Set the invoice number, currency (USD, GBP, EUR, CAD, AUD, or INR), issue date, and payment due date.',
    'Add itemized products or services with quantities and unit rates, plus optional percentage discounts and sales tax or VAT.',
    'Click "Download Invoice PDF" to export a clean, watermark-free PDF ready to send to your client.',
  ],
  whyUse: [
    'Automates subtotal, percentage discount, tax or VAT, and grand total math so billing errors do not slip through.',
    'Exports print-ready PDF invoices immediately with zero watermarks, account signups, or monthly invoicing subscriptions.',
    'Supports common international currencies so freelancers and consultants can bill global clients cleanly.',
    'Keeps client names, project rates, and bank instructions strictly private on your device.',
  ],
  tips: [
    'Use sequential invoice numbers (such as INV-2026-001) to keep bookkeeping and client accounting teams organized.',
    'Include clear payment terms (for example, Net 14 or Net 30) and wire, ACH, or PayPal details in the Notes section.',
    'If you need to attach receipts or a signed statement of work to your invoice, combine them afterward with Merge PDF.',
  ],
  privacyNote:
    'Invoice Generator runs entirely inside your browser using jsPDF. Your client billing addresses, line-item rates, and payment details are never uploaded or stored on ToolsFlash servers.',
  limitations: [
    'Generates PDF documents on demand without cloud accounting sync, recurring auto-reminders, or online payment gateway links.',
    'Does not store invoice history across different devices; save downloaded PDFs in your own bookkeeping folder.',
    'Designed for clean single-page or short multi-line invoices rather than complex multi-tax-tier ERP billing.',
  ],
  faq: [
    {
      q: 'Does ToolsFlash store my client billing details or invoice amounts?',
      a: 'No. All invoice calculations and PDF generation run strictly inside your browser tab using jsPDF, so your financial data stays on your device.',
    },
    {
      q: 'Are there any watermarks or monthly limits on generated invoices?',
      a: 'No. You can create and download unlimited clean PDF invoices completely free without creating an account.',
    },
    {
      q: 'Can I add sales tax, VAT, and percentage discounts?',
      a: 'Yes. Enter any tax or VAT percentage and optional discount percentage—ToolsFlash calculates subtotal, discount, tax amount, and grand total automatically.',
    },
    {
      q: 'Which currencies are supported?',
      a: 'You can switch cleanly between USD ($), GBP (£), EUR (€), CAD (C$), AUD (A$), and INR (₹).',
    },
  ],
  related: [
    'freelance-tax-calculator',
    'privacy-policy-nda-generator',
    'merge-pdf',
    'sign-pdf',
    'resume-builder',
    'percentage-calculator',
  ],
  keywords: [
    'free invoice generator',
    'pdf invoice maker',
    'freelance invoice template',
    'small business invoice generator',
  ],
};
