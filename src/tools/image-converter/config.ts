import type { ToolConfig } from '@/lib/tool-types';

export const imageConverterConfig: ToolConfig = {
  slug: 'image-converter',
  name: 'Image Converter',
  category: 'image',
  badge: 'Popular',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Free Image Converter - PNG, JPG, WebP Online | ToolsFlash',
  seoDescription:
    'Convert PNG to JPG, JPG to WebP, WebP to PNG, and more directly in your browser. Batch convert multiple images instantly with zero server uploads.',
  h1: 'Free Online Image Converter',
  intro:
    'Image Converter switches single or multiple images between JPG, PNG, and WebP formats, right in your browser.',
  shortDescription: 'Batch convert images between JPG, PNG, and WebP locally.',
  icon: 'image-convert',
  howTo: [
    'Drop one or more JPG, PNG, WebP, GIF, or BMP images into the workspace.',
    'Select your target output format (JPG, PNG, or WebP) and adjust the quality slider for lossy exports.',
    'Click "Convert Images" to re-encode every file locally using HTML5 Canvas.',
    'Download converted files one by one or grab the whole batch as a single ZIP archive.',
  ],
  whyUse: [
    'Converts incompatible WebP downloads into universal JPG or PNG files accepted by legacy forms and print apps.',
    'Turns heavy PNG or JPG photos into lightweight WebP assets for faster web pages and Core Web Vitals.',
    'Handles batch conversions in one pass with ZIP export and zero daily file caps.',
    'Automatically fills transparent areas cleanly with white when converting PNG to JPG instead of black.',
  ],
  tips: [
    'Use 80% to 88% quality when converting photos to JPG or WebP for a strong balance of sharpness and small size.',
    'Keep logos, icons, and crisp UI screenshots in PNG or lossless-quality WebP to preserve sharp edges and transparency.',
    'If you also need to shrink dimensions for web or email after converting, run the output through Resize Image or Compress Image.',
  ],
  privacyNote:
    'Image Converter decodes and re-encodes every file strictly inside your browser Canvas memory. No photos or graphics are uploaded to ToolsFlash servers.',
  limitations: [
    'Converts standard browser-readable formats (JPG, PNG, WebP, GIF, BMP); use HEIC to JPG for Apple iPhone .heic photos.',
    'Converting animated GIFs exports the first frame as a still image rather than an animated sequence.',
    'Very large batches (over 40 high-resolution photos at once) depend on your browser RAM and may process faster in smaller groups.',
  ],
  faq: [
    {
      q: 'Are my photos uploaded to a server when converting formats?',
      a: 'No. All image decoding and re-encoding run locally inside your browser tab using the HTML5 Canvas API, so your pictures never leave your device.',
    },
    {
      q: 'What happens to transparent PNG backgrounds when converting to JPG?',
      a: 'Because JPG does not support transparency, ToolsFlash fills transparent pixels with a clean white background automatically so logos do not turn black.',
    },
    {
      q: 'Why should I convert PNG or JPG images to WebP?',
      a: 'WebP typically reduces image weight by 25% to 35% compared to JPG and up to 70% compared to PNG while preserving visual sharpness for web pages.',
    },
    {
      q: 'Can I convert multiple images at the same time?',
      a: 'Yes. Drop a full batch of images into the workspace and download them individually or bundled inside one ZIP file.',
    },
  ],
  related: ['compress-image', 'resize-image', 'heic-to-jpg', 'background-remover'],
  keywords: ['image converter', 'png to jpg', 'webp to png', 'jpg to webp', 'free photo converter'],
};
