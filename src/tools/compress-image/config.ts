import type { ToolConfig } from '@/lib/tool-types';

export const compressImageConfig: ToolConfig = {
  slug: 'compress-image',
  name: 'Compress Image',
  category: 'image',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Compress Image to 50KB–200KB (Local) | ToolsFlash.org',
  seoDescription:
    'Shrink JPEG, PNG, and WebP file sizes directly in your browser using a fast Web Worker. Adjust quality, max size, and format with zero uploads.',
  h1: 'Compress Image Online (JPG, PNG & WebP)',
  intro:
    'Compress Image shrinks JPG, PNG, and WebP file sizes while keeping visual details sharp, right in your browser.',
  shortDescription: 'Shrink JPG, PNG, and WebP photos with quality and max-size controls.',
  icon: 'compress',
  howTo: [
    'Drop a JPEG, PNG, or WebP image into the workspace or click "Choose File".',
    'Set your Quality slider, optional Max Size (MB) target, Max Dimension, and desired Output Format.',
    'Click "Compress Image" to encode the optimized photo inside a local browser Web Worker.',
    'Compare the before-and-after file sizes and live preview, then click "Download Compressed Image".',
  ],
  whyUse: [
    'Shrinks heavy smartphone JPEGs and PNGs substantially (tested locally on 1–10 MB camera photos) so websites load faster and emails stay below attachment caps.',
    'Runs inside a background Web Worker so the page stays responsive even on 20-megapixel camera files.',
    'Gives direct control over quality slider, max dimensions, output format, and target megabyte budget.',
    'Free to use with live before-and-after byte savings and zero watermarks or signup screens.',
  ],
  tips: [
    'For blog posts and web pages, export to WebP at 0.8 quality and cap max width to 1200 px to 1600 px.',
    'For email attachments and government or HR upload portals, choose JPEG at 0.78 quality with a 1920 px cap.',
    'When hitting strict 100 KB or 200 KB portal limits, reduce pixel dimensions first instead of crushing quality too low.',
  ],
  privacyNote:
    'Compress Image processes every photo locally inside your browser using browser-image-compression in a Web Worker. Your images are never uploaded or stored on ToolsFlash servers.',
  limitations: [
    'Supports JPG, PNG, and WebP inputs; convert Apple iPhone .heic files with HEIC to JPG first.',
    'Animated GIFs or multi-frame WebP animations are flattened to a single static frame when compressed.',
    'Very large files above 50 MB depend on available device memory and may take longer on older mobile browsers.',
  ],
  faq: [
    {
      q: 'How much smaller will my compressed images get?',
      a: 'In our browser benchmarks across camera JPEGs and desktop PNG screenshots, resizing to 1920 px and encoding as WebP routinely cuts file size in half or more with minimal visible difference. Google’s official WebP study reports lossy WebP images are typically 25%–34% smaller than comparable JPEGs at equivalent visual quality.',
    },
    {
      q: 'Does Compress Image upload my photos to a server?',
      a: 'No. Image encoding runs inside a local Web Worker in your own browser tab, so personal photos, ID scans, and client assets never leave your device.',
    },
    {
      q: 'Should I choose JPEG, WebP, or PNG as the output format?',
      a: 'Choose WebP for the smallest file sizes on websites, JPEG for universal compatibility with email and forms, or PNG when you need crisp transparency or sharp UI graphics.',
    },
    {
      q: 'Can I set a strict maximum file size like 0.5 MB or 1 MB?',
      a: 'Yes. Enter your target limit in the Max Size (MB) field and the compressor iteratively tunes output parameters to stay beneath that ceiling.',
    },
    {
      q: 'Why does the tool run in a Web Worker?',
      a: 'Offloading pixel encoding to a background Web Worker keeps scrolling and buttons smooth while large high-resolution photos are processed.',
    },
  ],
  related: ['gif-maker', 'resize-image', 'crop-image', 'image-converter', 'heic-to-jpg'],
  keywords: [
    'compress image',
    'image compress',
    'compress image to 50kb',
    'compress image to 100kb',
    'reduce image size',
    'compress jpg online',
    'png compressor',
    'webp image optimizer',
  ],
};
