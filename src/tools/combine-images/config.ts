import type { ToolConfig } from '@/lib/tool-types';

export const combineImagesConfig: ToolConfig = {
  slug: 'combine-images',
  name: 'Combine Images',
  category: 'image',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Combine Images Free - Stitch Side by Side | ToolsFlash',
  seoDescription:
    'Join two or more photos side by side horizontally or stacked vertically with custom spacing, background fill, and matched alignment in your browser.',
  h1: 'Combine & Stitch Images Side by Side',
  intro:
    'Combine Images stitches two or more JPG, PNG, or WebP pictures horizontally or vertically with customizable spacing, background color, and proportional scaling directly in your browser.',
  shortDescription: 'Merge photos side by side or stacked vertically with gap and alignment controls.',
  icon: 'combine',
  status: 'planned',
  tier: 'free',
  library: 'HTML5 Canvas',
  applicationCategory: 'MultimediaApplication',
  source: 'registry',
  howTo: [
    'Upload two or more JPG, PNG, or WebP images and reorder them with the up/down arrows.',
    'Choose Horizontal (side-by-side) or Vertical (stacked) stitching direction.',
    'Select Match Dimension to scale photos evenly along the shared edge, or choose Center or Start alignment with custom gap spacing and background color.',
    'Pick PNG, JPG, or WebP output format and click Combine Images to download your joined graphic.',
  ],
  whyUse: [
    'Builds clean before-and-after comparisons, step-by-step screenshot strips, and multi-photo product panels in seconds.',
    'Automatically scales mismatched image heights or widths cleanly when Match Dimension alignment is selected.',
    'Lets you reorder photos and add extra files without restarting your project.',
    'Composites full-resolution images locally in HTML5 Canvas with zero cloud queues, signups, or watermarks.',
  ],
  tips: [
    'Use Horizontal + Match Dimension with a 12–24 px white gap to create crisp side-by-side before-and-after comparisons.',
    'Pick Vertical stacking for long tutorial walkthroughs or receipt pages before exporting to JPG to PDF.',
    'Keep PNG output when stitching crisp UI screenshots containing text, or choose JPG/WebP for lighter multi-photo strips.',
  ],
  privacyNote:
    'Combine Images decodes and stitches every selected image locally inside your browser HTML5 Canvas. Receipts, screenshots, and personal photos are never uploaded to external servers.',
  limitations: [
    'Combining many ultra-high-resolution camera images in one strip can create canvases wider or taller than 16,000 pixels, which some mobile browsers cap.',
    'When using Match Dimension on very small and very large photos together, the smaller photo scales up to match the larger cross-axis.',
    'Animated GIFs stitch using their first static frame because HTML5 Canvas outputs a single static image.',
  ],
  faq: [
    {
      q: 'What does Match Dimension alignment do?',
      a: 'In Horizontal mode, Match Dimension scales every photo proportionally to the same height so rows align flush. In Vertical mode, it scales every photo to the same width.',
    },
    {
      q: 'Can I reorder or add more photos after uploading?',
      a: 'Yes. Use the arrow buttons beside each thumbnail to change the sequence, remove individual images, or drop additional files into the list before stitching.',
    },
    {
      q: 'How do I add white space between combined photos?',
      a: 'Increase the Gap slider (in pixels) and select white or any custom hex color in the Background Fill picker.',
    },
    {
      q: 'Are my photos uploaded to join them together?',
      a: 'No. Image decoding, canvas layout computation, and final PNG/JPG/WebP encoding run 100% locally in your browser tab.',
    },
  ],
  related: ['crop-image', 'resize-image', 'jpg-to-pdf', 'compress-image'],
  keywords: [
    'combine images side by side',
    'stitch photos together online',
    'merge two pictures vertically',
    'join screenshots into one image',
  ],
};
