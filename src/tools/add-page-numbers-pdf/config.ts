import type { ToolConfig } from '@/lib/tool-types';

export const addPageNumbersPdfConfig: ToolConfig = {
  slug: 'add-page-numbers-pdf',
  name: 'Add Page Numbers to PDF',
  category: 'pdf',
  status: 'planned',
  tier: 'free',
  library: 'pdf-lib',
  applicationCategory: 'UtilitiesApplication',
  source: 'registry',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Add Page Numbers to PDF Online - Free Tool | ToolsFlash',
  seoDescription:
    'Stamp customizable page numbers onto any PDF directly in your browser. Choose format, corner or center position, starting number, and skip cover page.',
  h1: 'Add Page Numbers to a PDF Online',
  intro:
    'Add Page Numbers to PDF stamps clean, searchable pagination across every page of your report, packet, or manual directly in your browser.',
  shortDescription: 'Stamp customizable page numbers at 6 positions locally in your browser.',
  icon: 'numbers',
  howTo: [
    'Drop a PDF file into the workspace or click "Choose File" to load it locally.',
    'Choose a numbering style such as "1", "Page 1", "1 / N", or "Page 1 of N" and pick any of the 6 header or footer positions.',
    'Customize the starting number, optional cover-page skip, font size, margin distance, and ink color.',
    'Click "Add Page Numbers" to stamp the document locally, then download the numbered PDF.',
  ],
  whyUse: [
    'Draws crisp vector Helvetica typography via pdf-lib so numbers stay sharp at any zoom level or print DPI.',
    'Supports skipping the cover page and adjusting the starting number for multi-part binders and legal exhibits.',
    'Respects each page CropBox so headers and footers align cleanly even on cropped or mixed-orientation sheets.',
    'Keeps board decks, dissertations, and confidential contracts offline inside your local browser session.',
  ],
  tips: [
    'Turn on "Skip first page" when your PDF begins with a title cover so pagination starts neatly on page 2.',
    'Set a custom starting number (such as 15) when numbering a standalone chapter that follows an earlier section.',
    'Use at least 20–30 pt margin distance so footers stay well clear of printer non-printable edges.',
  ],
  privacyNote:
    'Add Page Numbers to PDF runs strictly inside your browser tab using pdf-lib. Zero document bytes are transmitted to ToolsFlash or third-party servers.',
  limitations: [
    'Uses the standard built-in Helvetica PDF font (Latin characters and numerals) to keep exported files tiny and universal.',
    'Does not detect or erase pre-existing printed page numbers; adjust margin or position if your file already has footers.',
    'Encrypted PDFs locked with an open password must be unlocked before pagination can be stamped.',
  ],
  faq: [
    {
      q: 'Can I skip numbering the cover page of my PDF report?',
      a: 'Yes. Enable the "Skip first page (cover page)" checkbox so page 1 remains unmarked while numbering starts cleanly on page 2.',
    },
    {
      q: 'Which numbering formats are supported?',
      a: 'You can pick compact numerals ("1"), prefixed labels ("Page 1"), slash totals ("1 / 12"), or full labels ("Page 1 of 12").',
    },
    {
      q: 'Can I begin numbering at a number higher than 1?',
      a: 'Yes. Set the Starting Number input to any positive integer—helpful when numbering appendices or separate chapters of a larger book.',
    },
    {
      q: 'Will stamping page numbers alter existing text or images on my pages?',
      a: 'No. Page numbers are overlaid onto the existing page stream using pdf-lib without re-rendering or degrading underlying text and artwork.',
    },
  ],
  related: ['merge-pdf', 'split-pdf', 'rotate-pdf', 'compress-pdf'],
  keywords: [
    'add page numbers to pdf',
    'number pdf pages',
    'pdf pagination tool',
    'insert page numbers pdf free',
    'stamp page numbers pdf',
  ],
};
