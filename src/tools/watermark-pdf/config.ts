import type { ToolConfig } from '@/lib/tool-types';

export const watermarkPdfConfig: ToolConfig = {
  slug: 'watermark-pdf',
  name: 'Watermark PDF',
  category: 'pdf',
  status: 'planned',
  tier: 'free',
  library: 'pdf-lib',
  applicationCategory: 'UtilitiesApplication',
  source: 'registry',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Add Watermark to PDF Online Free Locally | ToolsFlash',
  seoDescription:
    'Add custom text watermarks to every page of your PDF right in your browser. Pick diagonal or horizontal angle, opacity, color, and centered or tiled.',
  h1: 'Add Text Watermarks to PDF Online',
  intro:
    'Watermark PDF stamps customizable diagonal or tiled text labels across every page of your PDF completely inside your browser.',
  shortDescription: 'Stamp diagonal, horizontal, or tiled text watermarks onto PDFs locally.',
  icon: 'watermark',
  howTo: [
    'Drop your PDF into the workspace or click "Choose File" to load it locally.',
    'Type your watermark label such as "CONFIDENTIAL", "DRAFT", or your company name.',
    'Adjust orientation (diagonal 45° or horizontal), layout (centered or 2×3 tiled grid), opacity, font size, and hex color.',
    'Click "Apply Watermark" to stamp all pages in browser memory, then download your watermarked PDF.',
  ],
  whyUse: [
    'Draws crisp semi-transparent vector text across every page without flattening or blurring the document.',
    'Supports both classic centered diagonal banners and a full-page 2×3 repeating grid for extra visibility.',
    'Lets you fine-tune opacity from a subtle 5% ghost mark up to a bold 80% review stamp.',
    'Protects unpublished manuscripts, client quotes, and internal financial drafts without uploading them anywhere.',
  ],
  tips: [
    'Keep opacity between 15% and 30% so recipients can still read body text comfortably beneath the watermark.',
    'Choose the 2×3 tiled grid layout with a smaller font size (24–32 pt) when sharing sample portfolios or draft specs.',
    'Use red (#dc2626) for "DRAFT" or "VOID" stamps and neutral slate (#64748b) for subtle ownership notices.',
  ],
  privacyNote:
    'Watermark PDF renders and embeds your watermark directly in your browser using pdf-lib. Your document never leaves your device or touches external servers.',
  limitations: [
    'Supports standard Latin text stamps via built-in Helvetica Bold; custom logo image overlays can be added using Sign PDF instead.',
    'Text watermarks act as a visible notice rather than cryptographic DRM; combine with Protect PDF to restrict editing or copying.',
    'Password-locked PDFs requiring an open password must be unlocked before a watermark can be applied.',
  ],
  faq: [
    {
      q: 'Will adding a watermark block or hide the text underneath it?',
      a: 'No. You control the exact opacity between 5% and 80%, letting underlying tables, charts, and paragraphs remain legible through the stamp.',
    },
    {
      q: 'What is the difference between Centered and Tiled 2×3 Grid layouts?',
      a: 'Centered places one large watermark in the middle of each page, whereas Tiled repeats six evenly spaced stamps in a 2-column by 3-row pattern across every page.',
    },
    {
      q: 'Does Watermark PDF degrade image resolution or disable text selection?',
      a: 'No. Because pdf-lib appends lightweight vector text operators to each page, original text stays searchable and existing images stay untouched.',
    },
    {
      q: 'Can I watermark sensitive client contracts safely here?',
      a: 'Yes. Everything runs locally inside your browser tab with zero server uploads, zero accounts, and zero third-party file storage.',
    },
  ],
  related: ['sign-pdf', 'merge-pdf', 'compress-pdf', 'rotate-pdf'],
  keywords: [
    'watermark pdf',
    'add watermark to pdf',
    'stamp confidential pdf',
    'draft watermark pdf online',
    'pdf text watermark free',
  ],
};
