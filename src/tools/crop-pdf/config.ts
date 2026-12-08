import type { ToolConfig } from '@/lib/tool-types';

export const cropPdfConfig: ToolConfig = {
  slug: 'crop-pdf',
  name: 'Crop PDF',
  category: 'pdf',
  status: 'planned',
  tier: 'free',
  library: 'pdf-lib',
  applicationCategory: 'UtilitiesApplication',
  source: 'registry',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Crop PDF Margins Online Free - Trim PDF Pages | ToolsFlash',
  seoDescription:
    'Trim excess white margins from PDF pages in points or millimeters right in your browser. Crop all pages or custom ranges privately with zero uploads.',
  h1: 'Crop PDF Margins Online',
  intro:
    'Crop PDF trims oversized white borders, printer bleed marks, or scanner edges in points or millimeters right inside your browser.',
  shortDescription: 'Trim top, right, bottom, and left PDF margins locally in pt or mm.',
  icon: 'crop',
  howTo: [
    'Drop your PDF into the workspace or click "Choose File" to read its page dimensions locally.',
    'Choose your measurement unit—PDF points (pt) or millimeters (mm)—and enter top, right, bottom, and left trim margins.',
    'Select whether to crop every page or target a custom page range like "1-3, 5".',
    'Click "Crop PDF" to adjust each page CropBox cleanly, then download the trimmed document.',
  ],
  whyUse: [
    'Adjusts the native PDF CropBox directly so text stays crisp and selectable without converting pages into bitmaps.',
    'Supports exact millimeter and typographic point measurements (1 mm = 2.83465 pt) for print-ready accuracy.',
    'Prevents broken exports by validating that your trim margins never exceed any target page width or height.',
    'Keeps academic papers, shipping labels, and confidential briefs strictly inside your browser tab.',
  ],
  tips: [
    'Use 36 pt (0.5 inch) or 12–15 mm on all four sides to make wide-margin academic articles easier to read on e-readers and tablets.',
    'If only a title page or appendix has extra borders, switch to Custom Page Range so other pages keep their original margins.',
    'Remember that PDF CropBox hides area outside the visible frame rather than redacting underlying text—never use cropping to hide sensitive data.',
  ],
  privacyNote:
    'Crop PDF updates page CropBox coordinates locally in your browser using pdf-lib. Your PDF bytes are never uploaded to any external server.',
  limitations: [
    'Updating the PDF CropBox changes the visible viewport without permanently deleting text or graphics outside the cropped region.',
    'Mixed-size PDFs validate every targeted page individually; margins larger than the smallest selected page will be rejected safely.',
    'Password-encrypted PDFs that require an open password must be unlocked before margins can be adjusted.',
  ],
  faq: [
    {
      q: 'What is the difference between cropping in points (pt) and millimeters (mm)?',
      a: 'PDF geometry natively uses typographic points where 72 pt equals 1 inch. Selecting millimeters automatically converts your inputs using 1 mm = 2.83465 pt.',
    },
    {
      q: 'Does Crop PDF permanently redact hidden text outside the margins?',
      a: 'No. Standard PDF cropping adjusts the /CropBox display rectangle, which hides outside borders visually while keeping underlying objects intact. Use dedicated redaction tools for confidential removals.',
    },
    {
      q: 'Can I crop only specific pages instead of the whole PDF?',
      a: 'Yes. Switch the target scope to Custom Page Range and enter page numbers or ranges such as "2-4, 7" to trim only those pages.',
    },
    {
      q: 'Will cropping a PDF blur diagrams or reduce text clarity?',
      a: 'No. Because only the page CropBox coordinates are updated, every font, link, and vector drawing keeps its original resolution.',
    },
  ],
  related: ['split-pdf', 'rotate-pdf', 'compress-pdf', 'delete-pdf-pages'],
  keywords: [
    'crop pdf',
    'trim pdf margins',
    'crop pdf online free',
    'remove white borders pdf',
    'pdf cropbox editor',
  ],
};
