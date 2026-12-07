import type { ToolConfig } from '@/lib/tool-types';

export const splitPdfConfig: ToolConfig = {
  slug: 'split-pdf',
  name: 'Split PDF',
  category: 'pdf',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Split PDF Online Free - Extract PDF Pages | ToolsFlash',
  seoDescription:
    'Extract specific pages or split a PDF into separate files right in your browser. Fast, private, free, and zero server uploads.',
  h1: 'Split PDF & Extract Pages',
  intro:
    'Split PDF extracts specific page ranges into a new PDF or separates every page into individual files, in your browser.',
  shortDescription: 'Extract page ranges or split a PDF into individual pages locally.',
  icon: 'split',
  howTo: [
    'Drop a PDF file into the workspace or click "Choose File" to open it from your device.',
    'Review the detected page count and select either "Extract Page Range" or "Split Into Individual Pages".',
    'For range extraction, enter page numbers or ranges separated by commas—for example: 1-3, 5, 8-10.',
    'Click "Split PDF" and download your extracted PDF or individual page files right away.',
  ],
  whyUse: [
    'Pulls out signed signature pages, single chapters, or specific receipts without uploading private files.',
    'Copies native PDF page objects directly so original fonts, vector charts, and searchable text remain untouched.',
    'Supports both custom multi-range extraction and one-click splitting into single-page PDFs.',
    'Validates your entered page numbers against the real page count before exporting.',
  ],
  tips: [
    'Use comma-separated ranges like "1-2, 7, 12-14" to combine non-adjacent sections into one clean document in that exact order.',
    'Use "Split Into Individual Pages" when separating a batch of scanned receipts, invoices, or student certificates.',
    'Pair with Merge PDF when you want to extract pages from two different files and combine them into one packet.',
  ],
  privacyNote:
    'Split PDF parses and rebuilds pages strictly inside your local browser memory using pdf-lib. Your source PDF never leaves your device.',
  limitations: [
    'Accepts standard unencrypted .pdf files; user-password-protected PDFs must be unlocked before splitting.',
    'Splitting very long PDFs (hundreds of pages) into individual files generates many downloads, so consider extracting ranges instead.',
    'For smooth browser memory usage on mobile devices, keep individual input PDFs under 100 MB.',
  ],
  faq: [
    {
      q: 'How do I format page ranges when extracting pages?',
      a: 'Enter single page numbers and hyphenated ranges separated by commas. For example, "1-3, 5, 10-12" extracts pages 1, 2, 3, 5, 10, 11, and 12 in that exact order.',
    },
    {
      q: 'Does splitting a PDF send my file over the internet?',
      a: 'Never. All page parsing and PDF creation happens locally inside your browser using pdf-lib. Your original document stays strictly on your device.',
    },
    {
      q: 'Will extracted pages keep their original layout and selectable text?',
      a: 'Yes. Extracted pages retain their original vector text, images, margins, and resolution without any compression loss.',
    },
    {
      q: 'Can I split a large PDF into individual single-page PDFs?',
      a: 'Yes. Switch the mode to "Split Every Page" to generate separate single-page PDFs that you can download right from the results list.',
    },
    {
      q: 'What if I type a page number larger than the document length?',
      a: 'ToolsFlash validates your range against the document page count before processing and shows a clear error message if any page number is out of bounds.',
    },
  ],
  related: ['merge-pdf', 'compress-pdf', 'pdf-to-jpg'],
  keywords: ['split pdf', 'extract pdf pages', 'pdf splitter free', 'cut pdf pages', 'separate pdf'],
};
