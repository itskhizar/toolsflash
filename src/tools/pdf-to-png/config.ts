import type { ToolConfig } from '@/lib/tool-types';

export const pdfToPngConfig: ToolConfig = {
  slug: 'pdf-to-png',
  name: 'PDF to PNG',
  category: 'pdf',
  status: 'planned',
  tier: 'free',
  library: 'pdfjs-dist + Canvas + jszip',
  applicationCategory: 'UtilitiesApplication',
  source: 'registry',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'PDF to PNG Converter Online Free - Lossless | ToolsFlash',
  seoDescription:
    'Convert PDF pages into lossless high-resolution PNG images right in your browser. Choose 1x to 3x scale and download single PNGs or a ZIP locally.',
  h1: 'Convert PDF Pages to Lossless PNG Online',
  intro:
    'PDF to PNG renders every page of your PDF into crisp, lossless PNG images at selectable 1x to 3x resolution right inside your browser.',
  shortDescription: 'Render PDF pages to lossless PNG images locally with single or ZIP export.',
  icon: 'pdf-jpg',
  howTo: [
    'Drop a PDF file into the workspace or click "Choose File" to load it inside your browser.',
    'Choose a rendering scale—1x for quick previews, 1.5x for web docs, 2x for sharp HD slides, or 3x for print-grade clarity.',
    'Click "Convert to PNG" to render every page locally using pdfjs-dist and HTML5 Canvas.',
    'Preview the rendered thumbnails, then save individual PNG pages or download the full set in one ZIP archive.',
  ],
  whyUse: [
    'Outputs lossless PNG images that keep fine typography, line art, charts, and diagrams free from JPEG compression halos.',
    'Lets you pick exact render scales (1x, 1.5x, 2x, 3x) with live megapixel estimates so you balance sharpness and memory cleanly.',
    'Bundles multi-page PDF exports into a single neatly named ZIP file locally via JSZip.',
    'Keeps proprietary slide decks, UI mockups, invoices, and confidential reports strictly on your own device.',
  ],
  tips: [
    'Pick 2x scale (144 DPI equivalent) for sharp screenshots, blog illustrations, and presentation graphics without excessive file size.',
    'Uncheck "White page background" if your PDF contains artwork on a transparent canvas and you want transparent PNG margins.',
    'For photograph-heavy PDFs where smaller file size matters more than pixel-perfect text edges, try PDF to JPG instead.',
  ],
  privacyNote:
    'PDF to PNG renders every page inside your local browser tab using pdfjs-dist, HTML5 Canvas, and JSZip. Zero pages or images are ever uploaded to a server.',
  limitations: [
    'Lossless PNG files are significantly larger than JPGs; rendering 50+ pages at 3x scale may consume substantial browser memory.',
    'Password-protected PDFs requiring an open password must be unlocked before PDF.js can render their pages.',
    'Very obscure custom embedded fonts or interactive XFA form layers may fall back to standard browser fonts during rendering.',
  ],
  faq: [
    {
      q: 'Why convert a PDF to PNG instead of JPG?',
      a: 'PNG uses lossless compression, keeping crisp edges around small fonts, CAD schematics, tables, and UI screenshots without the fuzzy artifacts that JPEG introduces around text.',
    },
    {
      q: 'Which render scale should I pick: 1x, 1.5x, 2x, or 3x?',
      a: '1x matches 72 DPI for quick thumbnails, 1.5x works well for web previews, 2x (144 DPI) is ideal for crisp HD sharing, and 3x (216 DPI) delivers print-ready detail.',
    },
    {
      q: 'Can I download all converted PNG pages at once?',
      a: 'Yes. For multi-page PDFs, click "Download All as ZIP" to package every zero-padded PNG file locally using JSZip, or download single pages individually.',
    },
    {
      q: 'Are my PDF files sent to a cloud server during PNG conversion?',
      a: 'No. PDF parsing, canvas rasterization, and ZIP packaging all run inside your browser tab with zero network uploads.',
    },
  ],
  related: ['pdf-to-jpg', 'jpg-to-pdf', 'compress-image', 'image-converter'],
  keywords: [
    'pdf to png',
    'convert pdf to png',
    'pdf to png online free',
    'lossless pdf to png',
    'save pdf pages as png',
  ],
};
