import type { ToolConfig } from '@/lib/tool-types';

export const rearrangePdfConfig: ToolConfig = {
  slug: 'rearrange-pdf',
  name: 'Rearrange PDF Pages',
  category: 'pdf',
  status: 'planned',
  tier: 'free',
  library: 'pdf-lib',
  applicationCategory: 'UtilitiesApplication',
  source: 'registry',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Rearrange PDF Pages Online - Reorder PDF Free | ToolsFlash',
  seoDescription:
    'Reorder, reverse, or sort pages inside any PDF document directly in your browser. Move pages up or down or type a custom sequence with zero uploads.',
  h1: 'Rearrange and Reorder PDF Pages Online',
  intro:
    'Rearrange PDF Pages lets you move, reverse, or sort pages into any custom sequence directly inside your web browser.',
  shortDescription: 'Reorder, reverse, or type a custom page sequence for any PDF locally.',
  icon: 'rearrange',
  howTo: [
    'Drop a PDF file into the workspace or click "Choose File" to load its pages locally.',
    'Use the Move Up and Move Down controls, click "Reverse All", or type a custom page sequence like "3, 1, 2".',
    'Verify the updated reading order in the interactive page list.',
    'Click "Save Reordered PDF" to build the new document locally, then download your sorted file.',
  ],
  whyUse: [
    'Fixes backward scanner feeds with a single click using the Reverse All action.',
    'Supports both step-by-step button reordering and direct comma-separated sequence entry for long reports.',
    'Copies pages cleanly at the PDF object level so text, bookmarks-compatible page geometry, and vector artwork stay razor sharp.',
    'Processes legal briefs, portfolios, and student submissions privately without transmitting files to a server.',
  ],
  tips: [
    'When a sheet-fed scanner outputs pages from last to first, click "Reverse All" to flip the entire packet immediately.',
    'You can also duplicate or omit pages by typing a custom order—for instance, entering "1, 4, 2, 3" moves page 4 right behind the cover.',
    'Need to combine separate files before sorting? Join them first with Merge PDF, then reorder the combined packet here.',
  ],
  privacyNote:
    'Rearrange PDF Pages runs completely inside your browser tab via pdf-lib. Your document never leaves your computer or touches external servers.',
  limitations: [
    'Encrypted PDFs that require a user open password must be unlocked before their pages can be reordered.',
    'Interactive table-of-contents bookmarks from the original PDF may not automatically remap after page positions change.',
    'Large image-heavy PDFs over 100 MB can require extra processing time on phones with modest memory.',
  ],
  faq: [
    {
      q: 'Does rearranging PDF pages affect print resolution or selectable text?',
      a: 'No. Pages are copied directly into the new sequence using pdf-lib without converting them to images, so text stays searchable and crisp.',
    },
    {
      q: 'How can I reverse the entire order of a backward-scanned PDF?',
      a: 'Load your PDF and click the "Reverse All" button. The tool flips the full page list from last to first in one click so you can save immediately.',
    },
    {
      q: 'Can I type a custom page sequence instead of clicking arrows repeatedly?',
      a: 'Yes. Enter any comma-separated sequence such as "4, 1, 2, 3" into the manual order box and click "Apply Order" to jump straight to that layout.',
    },
    {
      q: 'Are my files stored on ToolsFlash when I reorder pages?',
      a: 'Never. All page copying happens in temporary local browser memory and zero bytes are sent across the internet.',
    },
  ],
  related: ['merge-pdf', 'split-pdf', 'rotate-pdf', 'delete-pdf-pages'],
  keywords: [
    'rearrange pdf pages',
    'reorder pdf pages',
    'reverse pdf page order',
    'organize pdf pages online',
    'sort pdf pages free',
  ],
};
