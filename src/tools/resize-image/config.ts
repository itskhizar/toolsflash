import type { ToolConfig } from '@/lib/tool-types';

export const resizeImageConfig: ToolConfig = {
  slug: 'resize-image',
  name: 'Resize Image',
  category: 'image',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Resize Image Free - Exact Pixels & Presets | ToolsFlash',
  seoDescription:
    'Resize JPG, PNG, and WebP photos by pixels, percentage, or social media presets right in your browser. Lock aspect ratio with zero uploads.',
  h1: 'Resize Image Online Free',
  intro:
    'Resize Image scales JPG, PNG, and WebP photos to exact pixel dimensions, percentages, or social media presets in your browser.',
  shortDescription: 'Resize photos by exact pixels, percentage, or social presets.',
  icon: 'image-resize',
  howTo: [
    'Upload or drop a JPG, PNG, or WebP image into the browser workspace.',
    'Enter custom Width and Height in pixels, select a percentage scale, or tap a social media preset.',
    'Keep "Lock Aspect Ratio" enabled so the image scales proportionally without stretching.',
    'Click "Resize Image" to render locally and download your resized file immediately.',
  ],
  whyUse: [
    'Matches exact pixel requirements for websites, job portals, video thumbnails, square social posts, and Open Graph covers.',
    'Uses high-quality browser canvas resampling to keep text, portraits, and product edges smooth.',
    'Reduces bloated camera dimensions immediately, often cutting file size by over 70% before extra compression.',
    'Runs privately on your device with no account required and zero watermarks.',
  ],
  tips: [
    'Keep "Lock Aspect Ratio" turned on whenever scaling photos so faces and products never look stretched.',
    'Downscaling a 4000 px phone photo to 1200 px or 1600 px before uploading to a blog drastically improves mobile load speed.',
    'Export as WebP for websites, JPG for email attachments, or PNG if your graphic relies on transparency.',
  ],
  privacyNote:
    'Resize Image performs all pixel resampling inside your browser HTML5 Canvas. Your personal portraits, ID photos, and design assets are never sent to any server.',
  limitations: [
    'Upscaling a small image far beyond its original pixel dimensions cannot invent missing detail and will appear softer.',
    'Accepts browser-supported raster formats (JPG, PNG, WebP); convert Apple .heic photos first with HEIC to JPG.',
    'Extreme output canvas dimensions above 8000 × 8000 pixels may exceed browser canvas memory limits on mobile devices.',
  ],
  faq: [
    {
      q: 'Does resizing an image reduce its file size too?',
      a: 'Yes. Scaling a 4000 × 3000 smartphone photo down to 1200 × 900 removes more than 90% of the total pixels, dramatically reducing file size even at high quality.',
    },
    {
      q: 'How do I avoid stretching or distorting my photo?',
      a: 'Leave "Lock aspect ratio" checked. Whenever you edit the width or height, ToolsFlash calculates the matching proportional dimension automatically.',
    },
    {
      q: 'Are my pictures uploaded to a server?',
      a: 'No. Every resize runs locally inside your browser using HTML5 Canvas with zero file uploads.',
    },
    {
      q: 'What one-click presets are included?',
      a: 'Built-in presets include Square Post (1080×1080), HD Video Thumbnail (1280×720), Full HD (1920×1080), and Open Graph / Blog Cover (1200×630).',
    },
  ],
  related: ['compress-image', 'image-converter', 'background-remover', 'heic-to-jpg'],
  keywords: ['resize image', 'image resizer', 'change image dimensions', 'resize photo to pixels'],
};
