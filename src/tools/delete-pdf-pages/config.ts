import type { ToolConfig } from '@/lib/tool-types';

export const deletePdfPagesConfig: ToolConfig = {
  slug: 'delete-pdf-pages',
  name: 'Delete PDF Pages',
  category: 'pdf',
  status: 'live',
  tier: 'free',
  library: 'pdf-lib',
  applicationCategory: 'UtilitiesApplication',
  source: 'registry',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Delete PDF Pages Online Free - Remove Pages | ToolsFlash',
  seoDescription:
    'Remove unwanted or blank pages from any PDF directly in your browser. Click page numbers or type ranges to delete pages cleanly with zero uploads.',
  h1: 'Delete Pages from a PDF Online',
  intro:
    'Delete PDF Pages strips blank scans, cover sheets, or outdated appendices from your PDF without uploading the document anywhere.',
  shortDescription: 'Select page chips or ranges to delete unwanted PDF pages locally.',
  icon: 'delete',
  howTo: [
    'Drop your PDF file into the upload area or click "Choose File" to inspect its page count locally.',
    'Click individual page chips to mark them for removal, or type ranges such as "1, 4-6" into the text box.',
    'Review the live summary showing how many pages will be removed and how many will remain.',
    'Click "Delete Selected Pages" to rebuild a clean PDF, then download your trimmed file.',
  ],
  whyUse: [
    'Combines visual clickable page chips with a fast text range box so both small edits and long reports stay effortless.',
    'Copies only the kept pages into a fresh PDF structure so dropped content and heavy orphaned assets are truly gone.',
    'Guards against accidentally emptying a file by always requiring at least one page to remain.',
    'Keeps bank statements, medical forms, and client agreements completely private inside your browser tab.',
  ],
  tips: [
    'Use the "Select Even" or "Select Odd" quick actions to remove blank reverse sides from duplex scanner batches.',
    'Typing a range such as "2-5, 9" automatically highlights the matching chips so you can double-check before exporting.',
    'Need to keep only a few chapters as separate files instead? Try Split PDF for range extraction or per-page splitting.',
  ],
  privacyNote:
    'Delete PDF Pages processes your document entirely inside your browser using pdf-lib. No pages, metadata, or file bytes are uploaded to ToolsFlash servers.',
  limitations: [
    'Requires at least one page to remain in the exported PDF; you cannot delete every page of a document.',
    'Password-protected PDFs that require an open password must be unlocked before their pages can be removed.',
    'Very large scanned PDFs exceeding 100 MB may take several seconds to copy on devices with limited RAM.',
  ],
  faq: [
    {
      q: 'Are deleted pages permanently removed from the new PDF file?',
      a: 'Yes. Delete PDF Pages builds a brand-new PDF document containing only the pages you kept, so removed pages and their private text or images are excluded from the output.',
    },
    {
      q: 'Can I remove non-consecutive pages like pages 2, 5, and 8-10 at once?',
      a: 'Yes. Click those page chips directly or type "2, 5, 8-10" into the page range field and remove every selected page in a single pass.',
    },
    {
      q: 'Will deleting pages change formatting or text searchability on the pages I keep?',
      a: 'No. Kept pages are copied intact at the PDF object level, preserving selectable text, vector charts, fonts, and layout fidelity.',
    },
    {
      q: 'Why does the tool stop me from selecting every page?',
      a: 'A valid PDF document must contain at least one page. To prevent creating a broken zero-page file, the tool enforces keeping at least one page.',
    },
    {
      q: 'Does removing pages shrink the PDF file size?',
      a: 'Usually yes—especially when you drop image-heavy scans or appendices—because resources referenced only by removed pages are left out of the new file.',
    },
  ],
  related: ['split-pdf', 'rotate-pdf', 'merge-pdf', 'compress-pdf'],
  keywords: [
    'delete pdf pages',
    'remove pages from pdf',
    'cut pdf pages online',
    'delete blank pdf pages',
    'remove pdf pages free',
  ],
};
