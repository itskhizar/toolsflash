import type { ToolConfig } from '@/lib/tool-types';

export const compressPdfConfig: ToolConfig = {
  slug: 'compress-pdf',
  name: 'Compress PDF',
  category: 'pdf',
  badge: 'Popular',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Compress PDF Under 1MB–2MB (No Upload) | ToolsFlash.org',
  seoDescription:
    'Compress PDF without losing quality directly in your browser. Reduce PDF file size under 2 MB or 1 MB with zero server uploads and instant download.',
  h1: 'Compress PDF Online Free',
  intro:
    'Compress PDF reduces the file size of large PDF documents for email attachments and portal uploads, right in your browser.',
  shortDescription: 'Reduce PDF size for email and uploads without leaving your browser.',
  icon: 'pdf-compress',
  howTo: [
    'Drag and drop your PDF file into the workspace or click to browse from your device.',
    'Choose a compression level: Lossless Structure (keeps selectable text), Balanced (150 DPI JPEG), or Maximum Compression (110 DPI JPEG).',
    'Click "Compress PDF" to optimize the file locally in your browser.',
    'Review the before-and-after file size reduction and click "Download Compressed PDF".',
  ],
  whyUse: [
    'Keeps contracts, tax records, and ID scans strictly on your device with zero server uploads.',
    'Shows exact original size, compressed size, and percentage saved before you download.',
    'Offers both lossless structural cleanup for text PDFs and image re-encoding for heavy scans.',
    'Free to use with no account signup, daily file limits, or added watermarks.',
  ],
  tips: [
    'Use Lossless Structure for digital resumes, invoices, and reports where crisp vector text and clickable links must stay intact.',
    'Use Balanced mode (150 DPI) for scanned contracts or slide decks that need a 40% to 70% size reduction while staying clear to read.',
    'Switch to Maximum Compression (110 DPI) when you need to fit multi-page mobile scans beneath strict 2 MB or 5 MB upload caps.',
  ],
  privacyNote:
    'Compress PDF runs locally in your browser using pdf-lib and PDF.js. Your PDF file is never uploaded to ToolsFlash servers or stored online.',
  limitations: [
    'Very small, text-only PDFs are already compact and may not shrink further in image-based modes; use Lossless Structure for those.',
    'Balanced and Maximum modes rasterize pages into optimized JPEG images, which removes selectable text and interactive hyperlinks.',
    'Password-protected PDFs that require an open password must be unlocked before compressing; keep batches under 100 MB for smooth browser memory usage.',
  ],
  faq: [
    {
      q: 'Are my PDF documents uploaded to a server during compression?',
      a: 'No. Every step of compression runs inside your own browser tab using pdf-lib and PDF.js. Confidential contracts, tax forms, and ID scans stay on your device.',
    },
    {
      q: 'What is the difference between Lossless Structure and Balanced or Maximum compression?',
      a: 'Lossless Structure strips unused metadata and optimizes PDF object streams while preserving selectable vector text. Balanced and Maximum modes re-render photo-heavy or scanned pages at lower JPEG resolution for much smaller file sizes.',
    },
    {
      q: 'Why did a tiny text-only PDF not shrink much in Balanced mode?',
      a: 'Pure text PDFs are already tiny, so converting vector text to raster images can increase size. ToolsFlash warns you and recommends Lossless Structure for text-heavy files.',
    },
    {
      q: 'Can I compress PDFs to fit under 2 MB, 5 MB, or 10 MB portal limits?',
      a: 'Yes. Choosing Balanced or Maximum Compression shrinks scanned packets and photo-rich PDFs cleanly below common email and portal attachment limits.',
    },
  ],
  related: ['merge-pdf', 'split-pdf', 'pdf-to-jpg'],
  keywords: [
    'compress pdf',
    'compress pdf without losing quality',
    'reduce pdf file size',
    'compress pdf to 2mb',
    'compress pdf under 1mb',
    'pdf compressor online free',
    'shrink pdf without uploading',
    'compress scanned pdf',
  ],
};
