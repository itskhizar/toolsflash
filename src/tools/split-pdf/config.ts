import type { ToolConfig } from '@/lib/tool-types';

export const splitPdfConfig: ToolConfig = {
  slug: 'split-pdf',
  name: 'Split PDF',
  category: 'pdf',
  seoTitle: 'Split PDF Online Free — Extract PDF Pages | ToolsFlash',
  seoDescription:
    'Extract specific pages or split a PDF into separate files right in your browser. Fast, private, free, and zero server uploads.',
  h1: 'Split PDF & Extract Pages',
  intro:
    'Extract specific page ranges into a new PDF or split a multi-page document into individual page files—all directly inside your browser with complete privacy.',
  shortDescription: 'Extract page ranges or split a PDF into individual pages locally.',
  icon: 'split',
  howTo: [
    'Drop a PDF file into the upload area or click "Choose File" to open it from your device.',
    'Check the detected total page count and choose either "Extract Page Range" or "Split Into Individual Pages".',
    'For range extraction, type pages or ranges separated by commas—for example: 1-3, 5, 8-10.',
    'Click "Split PDF" and download your extracted PDF or individual page files immediately.',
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
      a: 'Yes. Switch the mode to "Split Every Page" to generate separate single-page PDFs that you can download individually right from the results list.',
    },
    {
      q: 'What if I type a page number larger than the document length?',
      a: 'ToolsFlash validates your range against the document page count before processing and shows a clear error message if any page number is out of bounds.',
    },
  ],
  related: ['merge-pdf', 'jpg-to-pdf', 'text-to-pdf'],
  keywords: ['split pdf', 'extract pdf pages', 'pdf splitter free', 'cut pdf pages', 'separate pdf'],
  sections: [
    {
      heading: 'Precision Page Extraction Without Cloud Uploads',
      body: 'Often you only need two signed pages from a 60-page contract, a single chapter from a digital handbook, or one invoice from a monthly batch export. ToolsFlash Split PDF lets you pull out exact pages or custom ranges in seconds without sending confidential documents to an external server. Because everything executes locally in browser memory, you get instant turnaround and total control over sensitive files.',
    },
    {
      heading: 'Two Flexible Modes for Any Workflow',
      body: 'Use Extract Page Range when you want a single clean PDF made from specific pages—such as pages 1 to 4 plus page 9. Switch to Split Into Individual Pages when you need each page as its own standalone PDF file, ideal for separating scanned receipts, student worksheets, or individual certificates.',
    },
    {
      heading: 'Zero Quality Degradation',
      body: 'Unlike screenshot workarounds or print-to-PDF workarounds that alter margins or downsample charts, ToolsFlash copies native PDF page objects directly. Fonts, selectable text, embedded graphics, and crisp vector diagrams stay identical to the source file.',
    },
  ],
};
