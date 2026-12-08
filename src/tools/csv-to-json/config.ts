import type { ToolConfig } from '@/lib/tool-types';

export const csvToJsonConfig: ToolConfig = {
  slug: 'csv-to-json',
  name: 'CSV to JSON',
  category: 'developer',
  badge: 'Dev',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'CSV to JSON Converter Free - Local PapaParse | ToolsFlash',
  seoDescription:
    'Convert CSV files or pasted rows into structured JSON right inside your browser with auto delimiter detection, header mapping, and type inference.',
  h1: 'CSV to JSON Converter (Browser-Side)',
  intro:
    'CSV to JSON converts uploaded .csv files or pasted spreadsheet text into clean JSON arrays locally inside your browser using PapaParse with automatic delimiter detection and optional type inference.',
  shortDescription: 'Convert CSV files or pasted tables into structured JSON locally.',
  icon: 'csv',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'PapaParse',
  applicationCategory: 'DeveloperApplication',
  howTo: [
    'Drop a local .csv file onto the uploader or paste comma-, semicolon-, tab-, or pipe-separated text into the editor.',
    'Keep Delimiter on Auto-detect or manually force comma, semicolon, tab, or pipe parsing.',
    'Toggle First Row as Headers to produce JSON objects, enable Dynamic Typing to convert numbers and booleans, and pick indentation.',
    'Inspect the row count and formatted JSON output, then copy to clipboard or download as a .json file.',
  ],
  whyUse: [
    'Powered by RFC-4180 compliant PapaParse so quoted fields containing embedded commas, quotes, and newlines parse cleanly.',
    'Automatically converts numeric columns and true/false values into real JSON types when Dynamic Typing is turned on.',
    'Supports European semicolon CSVs, tab-separated TSV exports, and pipe-delimited logs out of the box.',
    'Processes payroll tables, customer lists, and analytics dumps strictly in browser memory with zero uploads.',
  ],
  tips: [
    'Turn off Dynamic Typing if your CSV contains ZIP codes, phone numbers, or SKU IDs with leading zeros that must stay strings.',
    'Switch First Row as Headers off when converting headerless tables so every row becomes a clean JSON array.',
    'Use Minified indentation when preparing compact JSON fixtures for API payloads or environment configurations.',
  ],
  privacyNote:
    'CSV to JSON parses files and generates JSON locally inside your browser tab using PapaParse. Your spreadsheets and records never leave your computer.',
  limitations: [
    'Large multi-ten-megabyte CSV files can slow down syntax rendering inside a browser textarea; split oversized datasets first.',
    'Duplicate column header names in the first row are overwritten by the final column unless renamed beforehand.',
    'Reads plain UTF-8 delimited text files only; convert binary .xlsx workbooks using Excel to CSV first.',
  ],
  faq: [
    {
      q: 'How does CSV to JSON handle commas inside quoted text values?',
      a: 'PapaParse follows the RFC-4180 CSV standard, keeping commas and line breaks inside double-quoted cells together as a single field value.',
    },
    {
      q: 'What does Dynamic Type Inference do?',
      a: 'When enabled, numeric strings like 42 or 19.99 become JSON numbers and true or false become booleans instead of staying quoted strings.',
    },
    {
      q: 'Can I convert semicolon-delimited CSV or tab-separated TSV files?',
      a: 'Yes. Auto-detect recognizes commas, semicolons, tabs, and pipes automatically, or you can lock a specific delimiter from the dropdown.',
    },
    {
      q: 'Are my uploaded CSV records sent to any remote server?',
      a: 'Never. Reading, parsing, and JSON serialization execute completely in your local browser memory with zero network transfers.',
    },
  ],
  related: ['json-formatter', 'csv-to-excel', 'excel-to-csv', 'regex-tester'],
  keywords: [
    'csv to json',
    'convert csv to json online',
    'tsv to json converter',
    'papaparse browser tool',
  ],
};
