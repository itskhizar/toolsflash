import type { ToolConfig } from '@/lib/tool-types';

export const resizeImageConfig: ToolConfig = {
  slug: 'resize-image',
  name: 'Resize Image',
  category: 'image',
  seoTitle: 'Resize Image Online Free — Exact Pixels & Presets | ToolsFlash',
  seoDescription:
    'Resize JPG, PNG, and WebP photos by pixels, percentage, or social media presets right in your browser. Lock aspect ratio with zero uploads.',
  h1: 'Resize Image Online Free',
  intro:
    'Resize any JPG, PNG, or WebP picture to exact pixel dimensions, a percentage scale, or ready-made social media presets (Instagram, YouTube Thumbnail, LinkedIn, Open Graph)—100% locally in your browser.',
  shortDescription: 'Resize photos by exact pixels, percentage, or social presets.',
  icon: 'image-resize',
  howTo: [
    'Upload or drop a JPG, PNG, or WebP image into the browser workspace.',
    'Enter custom Width and Height in pixels, pick a percentage (50%, 75%), or click a one-tap social media preset.',
    'Keep "Lock Aspect Ratio" enabled to prevent stretching or distortion.',
    'Click "Resize Image" and download your crisp resized file instantly.',
  ],
  faq: [
    {
      q: 'Does resizing an image reduce its file size too?',
      a: 'Yes! Lowering a 4000 × 3000 smartphone photo down to 1200 × 900 pixels drastically cuts pixel count and often reduces file size by 75% or more.',
    },
    {
      q: 'How do I avoid stretching or distorting my photo?',
      a: 'Leave "Lock aspect ratio" checked. Whenever you change the width, ToolsFlash automatically computes the exact proportional height.',
    },
    {
      q: 'Are my pictures uploaded to a server?',
      a: 'Never. All resizing uses your browser’s high-quality HTML5 Canvas smoothing locally on your own device.',
    },
    {
      q: 'What presets are included?',
      a: 'Quick one-click presets include Instagram Square (1080×1080), YouTube Thumbnail (1280×720), Full HD (1920×1080), and Open Graph / Blog Cover (1200×630).',
    },
  ],
  related: ['compress-image', 'image-converter', 'background-remover'],
  keywords: ['resize image', 'image resizer', 'change image dimensions', 'resize photo to pixels'],
  sections: [
    {
      heading: 'Hit Exact Pixel Requirements for Websites, Passports, and Social Media',
      body: 'Job portals, passport photo forms, YouTube thumbnails, and Shopify product listings all demand specific pixel widths and heights. ToolsFlash lets you type exact target dimensions or tap a preset and download a razor-sharp resized JPG, PNG, or WebP in one second.',
    },
    {
      heading: 'High-Quality Browser Resampling',
      body: 'ToolsFlash enables high-quality bicubic canvas smoothing (`imageSmoothingQuality = "high"`) so resized portraits, UI screenshots, and logos stay clean without jagged stair-stepping.',
    },
    {
      heading: '100% Private Local Processing',
      body: 'Personal portraits, ID photos, and unpublished marketing assets never leave your browser tab.',
    },
  ],
};
