import type { ToolConfig } from '@/lib/tool-types';

export const excelToCsvConfig: ToolConfig = {
  slug: 'excel-to-csv',
  name: 'Excel to CSV',
  category: 'data',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'SheetJS + jszip',
  applicationCategory: 'BusinessApplication',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Excel to CSV Converter - Multi-Sheet & ZIP | ToolsFlash',
  seoDescription:
    'Convert .xlsx and .xls Excel workbooks to UTF-8 CSV directly in your browser. Preview every worksheet, pick delimiter or BOM, or export all sheets as ZIP.',
  h1: 'Excel to CSV Converter Online (.xlsx & .xls)',
  intro:
    'Excel to CSV reads single- or multi-sheet .xlsx and .xls workbooks in your browser and exports clean CSV files or a combined ZIP archive.',
  shortDescription: 'Export single or multi-sheet Excel workbooks to UTF-8 CSV or ZIP.',
  icon: 'csv',
  howTo: [
    'Drop an .xlsx or .xls Excel workbook into the dropzone or click "Choose File".',
    'Inspect the detected worksheet tabs with row counts and click any tab to preview its first 10 rows.',
    'Choose your target delimiter (Comma, Semicolon, or Tab) and optionally check UTF-8 BOM for accented text.',
    'Click "Download Selected Sheet (.csv)" or "Download All Sheets (.zip)" to save immediately.',
  ],
  whyUse: [
    'Handles multi-tab workbooks effortlessly by letting you inspect every sheet and export all sheets into one neatly named ZIP archive.',
    'Includes an optional UTF-8 BOM toggle so accented names, currency symbols, and non-Latin text display properly when reopened in Excel.',
    'Lets you pick comma, semicolon, or tab separators to match SQL loaders, CRM importers, Python scripts, or regional spreadsheets.',
    'Keeps payroll registers, sales pipelines, and inventory workbooks strictly inside your browser with zero server uploads.',
  ],
  tips: [
    'Check "Include UTF-8 BOM" when sending CSVs to colleagues who open them by double-clicking in Microsoft Excel on Windows.',
    'Leave UTF-8 BOM unchecked when feeding CSV files into command-line tools, PostgreSQL COPY, or older APIs that dislike leading byte-order marks.',
    'Need to break a huge single worksheet into smaller import chunks? Export it to CSV first and open Split CSV next.',
  ],
  privacyNote:
    'Excel to CSV runs completely inside your web browser using SheetJS (xlsx) and JSZip. Your Excel workbooks and extracted CSV records are never uploaded to external servers.',
  limitations: [
    'CSV is a flat text format, so formulas export as their cached values while charts, pivot tables, cell colors, and macros are omitted.',
    'Password-encrypted Excel workbooks cannot be opened in the browser and must be unlocked in desktop Excel first.',
    'Workbooks exceeding 50 MB or containing hundreds of thousands of styled cells may take several seconds in browser RAM.',
  ],
  faq: [
    {
      q: 'Are my Excel workbooks uploaded to a remote server during conversion?',
      a: 'No. SheetJS and JSZip execute locally inside your browser tab, so sensitive spreadsheets never leave your computer or phone.',
    },
    {
      q: 'How does Excel to CSV handle workbooks with multiple worksheets?',
      a: 'Every worksheet tab is listed with its exact row count. You can preview and download any individual tab as a .csv file or export every sheet together in one .zip archive.',
    },
    {
      q: 'What does the UTF-8 BOM checkbox do?',
      a: 'It prepends the Unicode Byte Order Mark (EF BB BF) to the CSV file so Microsoft Excel automatically decodes UTF-8 characters like accented letters and euro signs.',
    },
    {
      q: 'Are both modern .xlsx and older .xls Excel files supported?',
      a: 'Yes. SheetJS reads both Office Open XML (.xlsx) and legacy binary Microsoft Excel 97–2003 (.xls) workbooks cleanly.',
    },
    {
      q: 'Can I export with semicolons or tabs instead of commas?',
      a: 'Yes. Switch the delimiter selector to Semicolon (;) for European regional CSV imports or Tab (\\t) for TSV output.',
    },
  ],
  related: ['csv-to-excel', 'split-csv', 'csv-to-json', 'json-formatter'],
  keywords: [
    'excel to csv',
    'xlsx to csv online',
    'convert multi sheet excel to csv',
    'xls to csv utf8 bom',
    'private excel to csv browser',
  ],
};
