import type { ToolConfig } from '@/lib/tool-types';

export const pdfToJpgConfig: ToolConfig = {
  slug: 'pdf-to-jpg',
  name: 'PDF to JPG',
  category: 'pdf',
  seoTitle: 'PDF to JPG Converter Free — Extract Pages as Images | ToolsFlash',
  seoDescription:
    'Convert PDF pages to high-resolution JPG or PNG images directly in your browser. Download individual pages or all images in one ZIP file with zero uploads.',
  h1: 'Convert PDF to JPG Online',
  intro:
    'Turn every page of a PDF document into sharp, shareable JPG or PNG images inside your browser. Download individual page images or grab every page bundled into a single ZIP archive—zero uploads.',
  shortDescription: 'Export every PDF page as crisp JPG or PNG images (with ZIP download).',
  icon: 'pdf-jpg',
  howTo: [
    'Upload or drop a PDF document into the browser workspace.',
    'Choose JPG or PNG output format and pick your desired resolution (Standard 1.5x or High-Res 2.5x).',
    'Click "Convert Pages" to render each PDF page locally using your device.',
    'Download any single page image directly or click "Download All as ZIP".',
  ],
  faq: [
    {
      q: 'Does PDF to JPG upload my document to a remote server?',
      a: 'Never. Pages are rendered locally onto an HTML5 Canvas inside your browser using PDF.js. Your files remain 100% private.',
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
      a: 'Select High-Res (2.5x scale) for print-ready clarity and razor-sharp small typography, or Standard (1.5x) for fast web sharing.',
    },
  ],
  related: ['jpg-to-pdf', 'compress-image', 'split-pdf'],
  keywords: ['pdf to jpg', 'convert pdf to image', 'pdf to png', 'extract pdf pages as jpg'],
  sections: [
    {
      heading: 'Convert PDF Pages to Images for Slides, Social Media, and Messaging',
      body: 'Many chat apps, presentation tools, and social networks do not embed PDF files cleanly—they expect standard JPG or PNG pictures. ToolsFlash renders every page of your PDF at crisp retina resolution right in your browser so you can share flyers, receipts, infographics, or charts anywhere in seconds.',
    },
    {
      heading: 'One-Click Batch ZIP Downloads',
      body: 'Instead of clicking twenty separate save prompts on a multi-page catalog or brochure, click "Download All as ZIP" to package every rendered page neatly named page-01.jpg, page-02.jpg, and so on.',
    },
    {
      heading: 'Private Local Rendering With Zero Watermarks',
      body: 'Every conversion happens inside your local browser tab with no sign-up required, no daily limits, and zero watermarks stamped onto your images.',
    },
  ],
};
