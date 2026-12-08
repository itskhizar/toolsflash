import type { ToolConfig } from '@/lib/tool-types';

export const rotatePdfConfig: ToolConfig = {
  slug: 'rotate-pdf',
  name: 'Rotate PDF',
  category: 'pdf',
  status: 'live',
  tier: 'free',
  library: 'pdf-lib',
  applicationCategory: 'UtilitiesApplication',
  source: 'registry',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Rotate PDF Online Free - Fix Page Orientation | ToolsFlash',
  seoDescription:
    'Rotate all pages or specific page ranges in a PDF by 90° or 180° directly in your browser. Save permanent orientation fixes with zero file uploads.',
  h1: 'Rotate PDF Pages Permanently Online',
  intro:
    'Rotate PDF fixes sideways scans, upside-down receipts, and mixed landscape sheets by permanently updating page orientation in your browser.',
  shortDescription: 'Rotate all or chosen PDF pages 90° or 180° locally with zero uploads.',
  icon: 'rotate',
  howTo: [
    'Drop a PDF file into the workspace or click "Choose File" to load it from your device.',
    'Pick a rotation angle: 90° clockwise, 90° counter-clockwise, or 180° upside-down flip.',
    'Choose whether to rotate every page or enter a custom page selection such as "1-3, 5".',
    'Click "Rotate PDF" to apply the change locally, then save your permanently rotated document.',
  ],
  whyUse: [
    'Writes the new page rotation directly into the PDF dictionary so every reader opens pages upright.',
    'Supports selective page ranges so landscape spreadsheets can stay wide while portrait scans turn upright.',
    'Preserves selectable text, embedded fonts, hyperlinks, and crisp vector diagrams without rasterizing pages.',
    'Keeps contracts, medical records, and tax scans completely offline on your computer or phone.',
  ],
  tips: [
    'Use a custom page range like "2, 4-6" when only a few scanned inserts inside a packet were fed sideways.',
    'Check whether a page already carries an existing 90° tag—Rotate PDF adds your chosen turn relative to its current orientation.',
    'Combine rotated pages with Merge PDF or remove blank backsides afterward using Delete PDF Pages.',
  ],
  privacyNote:
    'Rotate PDF executes locally inside your browser tab using pdf-lib. Your PDF bytes never travel across a network or touch ToolsFlash servers.',
  limitations: [
    'Rotates pages in standard 90-degree increments (90°, -90°, and 180°) as defined by the PDF page specification.',
    'Files locked with a user open password must be unlocked before their page dictionaries can be edited.',
    'Extremely large scanned PDFs above 100 MB may take extra seconds depending on available browser memory.',
  ],
  faq: [
    {
      q: 'Does Rotate PDF permanently save the new page orientation?',
      a: 'Yes. Unlike temporary viewer rotation buttons, this tool updates the /Rotate property inside the exported PDF file so every viewer and printer opens it upright.',
    },
    {
      q: 'Can I rotate just a few pages instead of the entire document?',
      a: 'Yes. Switch the target scope to Custom Pages and enter individual page numbers or hyphenated ranges such as "1-3, 5, 8" to turn only those pages.',
    },
    {
      q: 'Will rotating a PDF reduce text sharpness or inflate file size?',
      a: 'No. Page rotation updates lightweight page metadata without re-rendering text or recompressing embedded images, so quality stays identical and size barely changes.',
    },
    {
      q: 'Are my confidential PDF scans uploaded to any external server?',
      a: 'Never. All parsing and saving happens inside your local browser memory via pdf-lib with zero network uploads.',
    },
    {
      q: 'What if I rotated a page the wrong way?',
      a: 'Simply pick the opposite angle or start over with the original file—your source PDF on disk is never overwritten automatically.',
    },
  ],
  related: ['merge-pdf', 'split-pdf', 'delete-pdf-pages', 'compress-pdf'],
  keywords: [
    'rotate pdf',
    'rotate pdf pages',
    'turn pdf permanently',
    'fix sideways pdf',
    'rotate pdf online free',
  ],
};
