import type { ToolConfig } from '@/lib/tool-types';

export const xmlToCsvConfig: ToolConfig = {
  slug: 'xml-to-csv',
  name: 'XML to CSV',
  category: 'developer',
  badge: 'Dev',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'XML to CSV Converter Free - Flatten Nested XML | ToolsFlash',
  seoDescription:
    'Convert repeating XML records into RFC-4180 CSV locally in your browser with dot-notation nested flattening, delimiter options, and live table preview.',
  h1: 'XML to CSV Converter & Nested Field Flattener',
  intro:
    'XML to CSV detects repeating XML record elements, flattens nested child tags and attributes into clean dot-notation columns, and exports RFC-4180 compliant CSV files locally in your browser.',
  shortDescription: 'Flatten repeating XML records and nested fields into RFC-4180 CSV tables.',
  icon: 'csv',
  status: 'planned',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript',
  applicationCategory: 'DeveloperApplication',
  howTo: [
    'Paste an XML feed, product catalog, or export into the input editor or upload a local .xml file.',
    'Keep the automatically detected repeating record element tag or choose a specific nested tag from the Record Tag selector.',
    'Select your CSV delimiter (comma, semicolon, tab, or pipe) and decide whether to include element attributes and the header row.',
    'Inspect the live spreadsheet preview table, then copy the raw CSV text or download it as a .csv file.',
  ],
  whyUse: [
    'Automatically discovers repeating record elements inside wrapper containers such as <catalog><product> or <rss><channel><item>.',
    'Flattens arbitrarily nested sub-elements into readable dot-notation column headers like author.name or shipping.cost.',
    'Follows strict RFC-4180 CSV quoting so cells containing delimiters, line breaks, or double quotes open cleanly in Excel and Google Sheets.',
    'Converts confidential inventory feeds, billing records, and API dumps locally on your device with zero uploads.',
  ],
  tips: [
    'Switch the delimiter to Semicolon (;) if you open downloaded CSV files in European versions of Microsoft Excel.',
    'Use the Record Tag selector when an XML file contains multiple nested lists and you want rows built from a deeper element.',
    'After downloading your .csv file, open it in CSV to Excel if you want a formatted .xlsx workbook with styled columns.',
  ],
  privacyNote:
    'XML to CSV parses XML trees and builds CSV rows strictly in pure TypeScript inside your browser tab. No uploaded feeds or business records are transmitted remotely.',
  limitations: [
    'Deeply irregular XML hierarchies with varying repeated sub-lists produce indexed columns (such as tag.0 and tag.1) that can widen the table.',
    'Table preview caps rendering at the first 50 rows for browser smoothness while Copy and Download export every parsed row.',
    'Does not fetch external DTD files or resolve remote XSD namespaces; inputs must be self-contained well-formed XML.',
  ],
  faq: [
    {
      q: 'How does XML to CSV flatten nested XML elements into spreadsheet columns?',
      a: 'Nested child elements are joined with dots—for example, <author><name>Ada</name></author> becomes the column header author.name—while attributes appear with an @ prefix such as @id.',
    },
    {
      q: 'How does the tool choose which XML tag represents each CSV row?',
      a: 'It scans your XML tree from the top down to find the first repeating sibling element group, and you can override that choice anytime using the Record Tag dropdown.',
    },
    {
      q: 'Are commas and quotation marks inside XML text properly escaped for Excel?',
      a: 'Yes. Output follows RFC-4180 CSV rules, wrapping any cell containing the delimiter, quotes, or newlines in double quotes and escaping embedded quotes as doubled quotes.',
    },
    {
      q: 'Can I convert an RSS feed or sitemap XML into CSV?',
      a: 'Yes. Paste any RSS or sitemap XML and verify that the Record Tag selects item or url to produce a clean spreadsheet table immediately.',
    },
  ],
  related: ['csv-to-json', 'csv-to-excel', 'excel-to-csv', 'json-formatter'],
  keywords: [
    'xml to csv',
    'convert xml to csv online',
    'flatten nested xml to table',
    'xml spreadsheet converter',
  ],
};
