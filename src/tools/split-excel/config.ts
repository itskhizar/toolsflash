import type { ToolConfig } from '@/lib/tool-types';

export const splitExcelConfig: ToolConfig = {
  slug: 'split-excel',
  name: 'Split Excel',
  category: 'data',
  status: 'planned',
  tier: 'free',
  source: 'registry',
  library: 'SheetJS + jszip',
  applicationCategory: 'BusinessApplication',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Split Excel Workbook Online - By Sheet or Rows | ToolsFlash',
  seoDescription:
    'Split .xlsx or .xls workbooks into separate files per sheet or divide a sheet by rows with repeated headers, locally in your browser. Zero uploads.',
  h1: 'Split Excel Workbook Online (By Worksheet or Rows)',
  intro:
    'Split Excel breaks multi-tab .xlsx and .xls workbooks into individual Excel files per worksheet or splits one long sheet into row-capped .xlsx workbooks.',
  shortDescription: 'Split Excel workbooks by worksheet tab or by rows per file locally.',
  icon: 'excel',
  howTo: [
    'Drop an .xlsx or .xls Excel workbook into the workspace or click "Choose File".',
    'Inspect the detected worksheet list with row counts for each tab.',
    'Choose either "Split Every Worksheet Into Separate Files" or "Split One Worksheet by Rows" with your desired row limit and repeated header toggle.',
    'Click "Split Excel Workbook" to build standalone .xlsx files locally, then download individual files or one ZIP archive.',
  ],
  whyUse: [
    'Separates department budgets, regional sales tabs, or client schedules into standalone .xlsx workbooks in one click without manual copy-paste.',
    'Breaks massive single-sheet inventory exports into clean row-capped Excel workbooks while repeating column headings on every chunk.',
    'Packages every generated .xlsx file into a single downloadable ZIP archive or lets you grab only the individual file you need.',
    'Keeps proprietary company financials, HR rosters, and supplier pricing sheets completely inside your local browser with zero uploads.',
  ],
  tips: [
    'Use "Split Every Worksheet" when distributing individual quarterly tabs to separate managers who should only view their own department.',
    'Keep "Repeat header row in every file" checked when splitting a single table by rows so every resulting workbook stays self-contained.',
    'If you prefer lightweight plain-text CSV files instead of .xlsx workbooks for database ingestion, try Excel to CSV.',
  ],
  privacyNote:
    'Split Excel executes 100% inside your browser tab using SheetJS (xlsx) and JSZip. Your spreadsheets, customer tables, and financial workbooks are never uploaded to any remote server.',
  limitations: [
    'Password-protected Excel workbooks cannot be decrypted in browser memory and must be unlocked in desktop Excel first.',
    'Splitting by rows extracts tabular cell values into fresh auto-sized worksheets; complex macros, pivot tables, and embedded charts are not carried into row chunks.',
    'Very large workbooks exceeding 50 MB or hundreds of thousands of rows may require extra seconds in browser RAM while building multiple .xlsx archives.',
  ],
  faq: [
    {
      q: 'Are my Excel spreadsheets uploaded to ToolsFlash servers when splitting?',
      a: 'No. SheetJS and JSZip run strictly in your local browser tab, so every worksheet and row stays private on your device.',
    },
    {
      q: 'What are the two ways I can split an Excel workbook?',
      a: 'You can split every worksheet tab into its own standalone .xlsx file, or select one long worksheet and divide its rows into multiple .xlsx files by a custom rows-per-file limit.',
    },
    {
      q: 'Does row splitting repeat the header row in every output Excel file?',
      a: 'Yes. The "Repeat header row" option is enabled by default so every split .xlsx workbook begins with your original column headers.',
    },
    {
      q: 'Can I download all split Excel workbooks together?',
      a: 'Yes. Click "Download All as ZIP" to save every generated .xlsx file inside one neatly named ZIP archive, or download individual files one by one.',
    },
    {
      q: 'Are legacy .xls workbooks supported in addition to .xlsx?',
      a: 'Yes. Both .xlsx and legacy .xls workbooks can be opened locally, and all split outputs are written as modern OpenXML .xlsx workbooks.',
    },
  ],
  related: ['excel-to-csv', 'csv-to-excel', 'split-csv'],
  keywords: [
    'split excel workbook',
    'split excel sheets into separate files',
    'split xlsx by rows online',
    'divide excel spreadsheet browser',
    'private excel splitter free',
  ],
};
