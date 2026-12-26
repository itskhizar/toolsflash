import type { ToolConfig } from '@/lib/tool-types';

export const splitCsvConfig: ToolConfig = {
  slug: 'split-csv',
  name: 'Split CSV',
  category: 'data',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'PapaParse + jszip',
  applicationCategory: 'BusinessApplication',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Split CSV File Online Free - By Rows or Parts | ToolsFlash',
  seoDescription:
    'Split large CSV files into smaller chunks by max rows per file or N equal parts, repeating header rows in every file and downloading as ZIP. Zero uploads.',
  h1: 'Split CSV Files Online (By Rows or Equal Parts)',
  intro:
    'Split CSV divides oversized CSV exports into smaller, import-ready chunks by row limit or equal part count while preserving headers inside your browser.',
  shortDescription: 'Break huge CSV files into chunks by row count or N parts with headers.',
  icon: 'split',
  howTo: [
    'Upload a .csv file or switch to Paste CSV to paste tabular rows directly.',
    'Choose a split strategy: Max Rows per File (such as 500, 1,000, or 5,000) or N Equal Parts.',
    'Keep "Repeat header row in every file" enabled so every chunk stays ready for CRM, database, or email imports.',
    'Click "Split CSV" to inspect every generated chunk count, then download individual files or one combined ZIP archive.',
  ],
  whyUse: [
    'Solves strict platform upload caps imposed by CRMs, Shopify, Mailchimp, Stripe, and accounting importers without writing Python scripts.',
    'Preserves quoted multi-line cells safely using PapaParse instead of naive line splitting that breaks rows containing line breaks.',
    'Automatically duplicates the column header row into every output file so each chunk imports without manual editing.',
    'Processes customer lists, lead sheets, and analytics logs strictly in local browser memory with zero server uploads.',
  ],
  tips: [
    'Use the 1,000 or 5,000 rows-per-file presets when preparing bulk contact imports for marketing or CRM tools with row limits.',
    'Choose "Into N Equal Parts" when dividing a single sales lead list evenly among teammates or regional representatives.',
    'Uncheck "Repeat header row in every file" only if your source CSV has no header row at all.',
  ],
  privacyNote:
    'Split CSV runs completely inside your browser tab using PapaParse and JSZip. Your CSV rows, emails, and business datasets are never uploaded or stored on any server.',
  limitations: [
    'Very large CSV files (above 50 MB or several hundred thousand rows) consume significant browser tab memory and may take several seconds to split and zip.',
    'All output chunks preserve the detected source delimiter (comma, semicolon, or tab) in standard RFC-4180 CSV format.',
    'Files with malformed unclosed quotes may parse unexpectedly until the broken quotation mark is repaired.',
  ],
  faq: [
    {
      q: 'Are my CSV contact lists or datasets uploaded to a server?',
      a: 'No. PapaParse parses and splits your CSV locally inside your browser memory, and JSZip packages your download on your device with zero uploads.',
    },
    {
      q: 'Will every split CSV file keep the header row at the top?',
      a: 'Yes. "Repeat header row in every file" is turned on by default so every part starts with the exact same column names as the original file.',
    },
    {
      q: 'Why is splitting with PapaParse safer than cutting text by newline?',
      a: 'Many real CSV exports contain line breaks inside quoted notes or street addresses. Naive line splitting breaks those rows in half, whereas PapaParse splits cleanly on true record boundaries.',
    },
    {
      q: 'Can I download all split chunks at once instead of clicking each one?',
      a: 'Yes. Click "Download All as ZIP" to bundle every generated chunk into a single neatly numbered ZIP archive.',
    },
    {
      q: 'What happens if I choose N Equal Parts and the rows do not divide evenly?',
      a: 'ToolsFlash distributes remainder rows evenly across the earliest parts so no part is left empty and every single data row is accounted for.',
    },
  ],
  related: ['csv-to-excel', 'excel-to-csv', 'csv-to-json', 'remove-duplicate-lines'],
  keywords: [
    'split csv online',
    'split large csv file',
    'divide csv by rows',
    'csv splitter repeat header',
    'private csv splitter browser',
  ],
};
