import type { ToolConfig } from '@/lib/tool-types';

export const compressPdfConfig: ToolConfig = {
  slug: 'compress-pdf',
  name: 'Compress PDF',
  category: 'pdf',
  badge: 'Popular',
  seoTitle: 'Compress PDF Free Online — Reduce PDF Size | ToolsFlash',
  seoDescription:
    'Shrink PDF file size directly in your browser without uploading private documents. Choose Low, Recommended, or Extreme compression with instant download.',
  h1: 'Compress PDF Online Free',
  intro:
    'Reduce PDF file sizes in seconds for email attachments, job portals, and government uploads. Choose lossless structural optimization or aggressive image re-encoding—100% locally inside your browser.',
  shortDescription: 'Reduce PDF size for email and uploads without leaving your browser.',
  icon: 'pdf-compress',
  howTo: [
    'Drag and drop your PDF file into the upload zone or click to browse from your device.',
    'Select a compression level: Lossless Structure (preserves selectable text), Balanced (150 DPI JPEG), or Maximum Compression (110 DPI JPEG).',
    'Click "Compress PDF" to optimize your document locally inside your browser.',
    'Review the exact before-and-after file size reduction and click "Download Compressed PDF".',
  ],
  faq: [
    {
      q: 'Are my PDF documents uploaded to a server during compression?',
      a: 'No. Every byte of compression runs inside your own browser tab using pdf-lib and PDF.js. Confidential contracts, tax forms, and ID scans never leave your device.',
    },
    {
      q: 'What is the difference between Lossless Structure and Balanced / Maximum compression?',
      a: 'Lossless Structure strips unused metadata and optimizes PDF object streams while keeping selectable vector text intact. Balanced and Maximum compression re-render heavy scanned or photo-rich pages at optimized JPEG quality for dramatic size drops (often 50%–85% smaller).',
    },
    {
      q: 'Why did a tiny text-only PDF not shrink much in Balanced mode?',
      a: 'Pure text PDFs are already very compact, so converting text to raster images can make them larger. ToolsFlash automatically warns you and offers Lossless Structure optimization for text-heavy files.',
    },
    {
      q: 'Can I compress PDFs for US/UK/Canada email attachment limits (e.g. under 10 MB or 2 MB)?',
      a: 'Yes. Choosing Maximum Compression shrinks large scanned packets and multi-page receipts cleanly below strict portal and email size caps.',
    },
  ],
  related: ['merge-pdf', 'split-pdf', 'pdf-to-jpg'],
  keywords: ['compress pdf', 'pdf compressor', 'reduce pdf file size', 'shrink pdf free'],
  sections: [
    {
      heading: 'Why Compressing PDFs Privately Matters',
      body: 'PDF compressor searches exceed hundreds of thousands every month because scanned contracts, mortgage paperwork, academic transcripts, and visa packets routinely exceed 10 MB portal limits. Uploading those sensitive files to remote cloud compressors exposes personal data to third-party servers. ToolsFlash performs the entire compression workflow inside your browser so your documents stay strictly on your computer or phone.',
    },
    {
      heading: 'Pick the Ideal Mode for Your Document Type',
      body: 'Use Lossless Structure mode when compressing digital reports, resumes, or invoices where crisp selectable text and links matter most. Switch to Balanced or Maximum Compression when shrinking photo-heavy portfolios, mobile camera scans, or slide decks that contain oversized embedded bitmaps.',
    },
    {
      heading: 'Built for Fast Email and Portal Uploads',
      body: 'Before you download, ToolsFlash displays the original file size, compressed size, and exact percentage saved so you can immediately verify whether your file fits beneath 2 MB, 5 MB, or 10 MB attachment caps.',
    },
  ],
};
