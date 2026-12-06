import type { ToolConfig } from '@/lib/tool-types';

export const compressImageConfig: ToolConfig = {
  slug: 'compress-image',
  name: 'Compress Image',
  category: 'image',
  seoTitle: 'Compress Image Online Free — Reduce JPG, PNG, WebP | ToolsFlash',
  seoDescription:
    'Shrink JPEG, PNG, and WebP file sizes directly in your browser using a fast Web Worker. Adjust quality, max size, and format with zero uploads.',
  h1: 'Compress Image Online (JPG, PNG & WebP)',
  intro:
    'Dramatically reduce photo file sizes for email attachments, websites, and forms while keeping visual clarity sharp. Powered by browser Web Workers—your photos never leave your device.',
  shortDescription: 'Shrink JPG, PNG, and WebP photos with quality & max-size controls.',
  icon: 'compress',
  howTo: [
    'Drop a JPEG, PNG, or WebP image into the workspace or click "Choose File".',
    'Adjust the Quality slider, target Max Size (MB), Max Dimension, and desired Output Format (or keep the original format).',
    'Click "Compress Image" to optimize the photo inside a background Web Worker in your browser.',
    'Compare the before-and-after file sizes and preview, then click "Download Compressed Image".',
  ],
  faq: [
    {
      q: 'How much smaller will my compressed images get?',
      a: 'Typical smartphone JPEGs and high-resolution PNG screenshots shrink by 50% to 85% at 75–85% quality with almost no visible difference. Converting to WebP often achieves even greater savings.',
    },
    {
      q: 'Does image compression keep my photos private?',
      a: 'Yes. ToolsFlash compresses images using browser-image-compression inside a local Web Worker. Your images are never transmitted to or stored on any server.',
    },
    {
      q: 'Should I choose JPEG, WebP, or PNG as the output format?',
      a: 'Choose WebP for the smallest file size on websites and modern apps, JPEG for universal compatibility with email and forms, or PNG when you need lossless graphics or crisp transparency.',
    },
    {
      q: 'Why does the tool run in a Web Worker?',
      a: 'Running heavy image encoding inside a background Web Worker keeps the browser interface smooth and responsive so the page never freezes even on large 20-megapixel photos.',
    },
    {
      q: 'Can I set a strict maximum file size like 0.5 MB or 1 MB?',
      a: 'Yes. Enter your target limit in the "Max Size (MB)" input and the compressor will iteratively optimize the image to stay under that size.',
    },
  ],
  related: ['jpg-to-pdf', 'qr-code-generator', 'merge-pdf'],
  keywords: [
    'compress image',
    'reduce image size',
    'compress jpg online',
    'png compressor',
    'webp image optimizer',
  ],
  sections: [
    {
      heading: 'Faster Websites, Smaller Email Attachments, Instant Privacy',
      body: 'Modern phone cameras capture crisp 4 MB to 12 MB photos—great for printing, but far too heavy for web pages, job portals, government upload forms, or email size limits. ToolsFlash Compress Image reduces file weight dramatically while maintaining clean visual detail, helping websites pass Core Web Vitals (LCP) and helping you beat strict upload caps in seconds.',
    },
    {
      heading: 'Fine-Tuned Quality, Dimension, and Format Controls',
      body: 'Unlike one-click black-box compressors, ToolsFlash puts you in full control. Dial in your exact compression quality from 10% to 100%, cap maximum pixel dimensions for web thumbnails, set a maximum megabyte target, or switch output format between JPEG, WebP, and PNG. You see the exact byte savings and live visual preview before saving.',
    },
    {
      heading: 'Powered by Local Web Workers',
      body: 'All resizing and encoding runs locally inside a dedicated Web Worker thread in your browser. Even if you are compressing personal IDs, product prototypes, or unpublished client photography, zero bytes are uploaded to external servers.',
    },
  ],
};
