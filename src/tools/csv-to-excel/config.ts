import type { ToolConfig } from '@/lib/tool-types';

export const csvToExcelConfig: ToolConfig = {
  slug: 'csv-to-excel',
  name: 'CSV to Excel',
  category: 'data',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'PapaParse + SheetJS',
  applicationCategory: 'BusinessApplication',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'CSV to Excel (.xlsx) Converter Free - Local | ToolsFlash',
  seoDescription:
    'Convert CSV or TSV files and pasted tables into formatted .xlsx Excel workbooks with auto-sized columns right in your browser. Zero server uploads.',
  h1: 'CSV to Excel (.xlsx) Converter Online',
  intro:
    'CSV to Excel converts comma-, semicolon-, or tab-separated datasets into clean .xlsx Microsoft Excel workbooks with auto-sized columns directly in your browser.',
  shortDescription: 'Convert CSV files or pasted tables into clean .xlsx Excel workbooks.',
  icon: 'excel',
  howTo: [
    'Drop a .csv or .tsv file into the workspace, or switch to Paste CSV to paste tabular text directly.',
    'Keep Auto-detect delimiter enabled, or pick Comma, Semicolon, or Tab if your regional export uses a specific separator.',
    'Review the live 10-row preview table and enter a custom worksheet name (up to 31 characters).',
    'Click "Convert to Excel (.xlsx)" to build the workbook locally, then click "Download Excel Workbook".',
  ],
  whyUse: [
    'Eliminates Excel double-click import headaches where semicolon-delimited European CSVs collapse into a single column.',
    'Automatically sizes column widths based on cell text length so headings and account numbers are readable immediately upon opening.',
    'Keeps sensitive payroll exports, CRM leads, order ledgers, and customer lists strictly on your computer with zero cloud uploads.',
    'Accepts both local file uploads and quick clipboard pastes with instant delimiter detection and table previews.',
  ],
  tips: [
    'If your CSV uses European semicolons (;) or tab-separated database output, double-check the preview table before downloading to confirm columns align cleanly.',
    'Keep worksheet names concise and free of Excel-forbidden characters such as brackets, slashes, colons, or question marks.',
    'For massive CSV exports with hundreds of thousands of rows, split the dataset first using Split CSV so Excel stays fast and responsive.',
  ],
  privacyNote:
    'CSV to Excel runs entirely inside your web browser using PapaParse and SheetJS (xlsx). Your spreadsheet rows and financial records are never uploaded or logged on any external server.',
  limitations: [
    'Microsoft Excel restricts worksheet names to 31 characters and disallows special symbols (\\ / ? * [ ] :), which this tool strips automatically.',
    'Plain CSV files carry raw text values only, so formulas, cell colors, and charts are not present in the source input.',
    'Very large CSV files (above 50 MB or 250,000+ rows) may slow down browser memory when generating compressed .xlsx XML.',
  ],
  faq: [
    {
      q: 'Are my CSV customer or financial files uploaded to a server?',
      a: 'No. PapaParse and SheetJS execute locally inside your browser tab, so zero spreadsheet data ever leaves your device.',
    },
    {
      q: 'Does CSV to Excel support semicolon-delimited and tab-delimited files?',
      a: 'Yes. Auto-detection recognizes commas, semicolons, and tabs automatically, and you can manually override the delimiter at any time.',
    },
    {
      q: 'Why does the converted Excel file look cleaner than opening a CSV directly?',
      a: 'ToolsFlash builds a true OpenXML .xlsx workbook with proper column separation, UTF-8 character handling, and automatically calculated column widths.',
    },
    {
      q: 'Will quotes and commas inside address fields break columns?',
      a: 'No. PapaParse parses RFC-4180 quoted fields accurately, keeping embedded commas, spaces, and multi-line values safely inside their intended cells.',
    },
    {
      q: 'Can I open the downloaded .xlsx file in Google Sheets and LibreOffice Calc?',
      a: 'Yes. The generated .xlsx file follows the standard Office Open XML format supported by Microsoft Excel, Apple Numbers, LibreOffice Calc, and Google Sheets.',
    },
  ],
  related: ['excel-to-csv', 'split-csv', 'csv-to-json', 'json-formatter'],
  keywords: [
    'csv to excel',
    'convert csv to xlsx',
    'csv to xlsx online free',
    'tab separated to excel',
    'private csv to excel browser',
  ],
};
