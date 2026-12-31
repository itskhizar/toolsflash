import type { ToolConfig } from '@/lib/tool-types';

export const pdfToJpgConfig: ToolConfig = {
  slug: 'pdf-to-jpg',
  name: 'PDF to JPG',
  category: 'pdf',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'PDF to JPG & PNG High-Res (ZIP, Local) | ToolsFlash.org',
  seoDescription:
    'Convert PDF pages to high-resolution JPG or PNG images free in your browser. Download single pages or all images in one ZIP—zero uploads or watermarks.',
  h1: 'Convert PDF to JPG Online',
  intro:
    'PDF to JPG renders every page of a PDF document into shareable JPG or PNG images, right in your browser.',
  shortDescription: 'Export every PDF page as crisp JPG or PNG images (with ZIP download).',
  icon: 'pdf-jpg',
  howTo: [
    'Drag and drop a PDF document into the workspace or click to select one from your device.',
    'Choose JPG or PNG output format and pick your scale (Standard 1.5x or High-Res 2.5x).',
    'Click "Convert Pages" to render each PDF page locally on your device.',
    'Download any single page image or click "Download All as ZIP" for multi-page documents.',
  ],
  whyUse: [
    'Turns PDF slides, flyers, and receipts into standard JPG or PNG images ready for chat apps and social media.',
    'Bundles multi-page PDF exports into a single neatly named ZIP archive with one click.',
    'Renders privately in your browser tab with zero server uploads and zero watermarks.',
    'Lets you pick higher resolution (2.5x) when small text or diagrams need extra sharpness.',
  ],
  tips: [
    'Choose JPG at Standard (1.5x) for quick web sharing and smaller file sizes on photo-heavy flyers.',
    'Choose PNG at High-Res (2.5x) when exporting dense text tables, architectural diagrams, or slides where crisp edges matter.',
    'Need only 2 pages from a 50-page PDF? Extract those pages with Split PDF first to speed up rendering.',
  ],
  privacyNote:
    'PDF to JPG renders pages locally onto an HTML5 Canvas using PDF.js and zips them with JSZip inside your browser. No files are uploaded.',
  limitations: [
    'Very large PDFs rendered at High-Res (2.5x) use substantial browser memory; split documents over 50 pages into smaller chunks if needed.',
    'Exported JPG/PNG files are flat images, so text is no longer selectable after conversion.',
    'User-password-encrypted PDFs must be unlocked before rendering.',
  ],
  faq: [
    {
      q: 'Does PDF to JPG upload my document to a remote server?',
      a: 'Never. Pages are rendered locally onto an HTML5 Canvas inside your browser using PDF.js. Your files remain private on your device.',
    },
    {
      q: 'Can I download all converted pages at once?',
      a: 'Yes. Multi-page PDFs automatically include a one-click "Download All as ZIP" button powered by JSZip right in your browser.',
    },
    {
      q: 'Should I choose JPG or PNG output?',
      a: 'Choose JPG for smaller file sizes, social sharing, and photos. Choose PNG for crisp diagrams, screenshots, and documents with small text.',
    },
    {
      q: 'How sharp are the exported images?',
      a: 'Select High-Res (2.5x scale) for print-ready clarity and sharp small typography, or Standard (1.5x) for fast web sharing.',
    },
  ],
  related: ['jpg-to-pdf', 'compress-image', 'split-pdf'],
  keywords: [
    'pdf to jpg',
    'pdf to jpeg',
    'convert pdf to image',
    'save pdf as jpg',
    'pdf to png',
    'extract pdf pages as jpg',
    'pdf to jpg high resolution free',
  ],
};
