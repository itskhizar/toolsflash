import type { ToolConfig } from '@/lib/tool-types';

export const imageConverterConfig: ToolConfig = {
  slug: 'image-converter',
  name: 'Image Converter',
  category: 'image',
  badge: 'Popular',
  seoTitle: 'Free Image Converter — PNG, JPG, WebP Online | ToolsFlash',
  seoDescription:
    'Convert PNG to JPG, JPG to WebP, WebP to PNG, and more directly in your browser. Batch convert multiple images instantly with zero server uploads.',
  h1: 'Free Online Image Converter',
  intro:
    'Convert photos, screenshots, and graphics between PNG, JPG, and WebP formats in one click—right inside your web browser with batch support, quality controls, and zero uploads.',
  shortDescription: 'Batch convert images between JPG, PNG, and WebP locally.',
  icon: 'image-convert',
  howTo: [
    'Drop one or more images (PNG, JPG, WebP, GIF, BMP) onto the upload zone.',
    'Choose your target format (JPG, PNG, or WebP) and adjust the quality slider if exporting JPG or WebP.',
    'Click "Convert Images" to re-encode every file locally using HTML5 Canvas.',
    'Download converted files individually or all at once as a ZIP archive.',
  ],
  faq: [
    {
      q: 'Are my photos uploaded to a server when converting formats?',
      a: 'No. Image decoding and re-encoding run exclusively inside your browser tab using the Canvas API. Your pictures never leave your computer or smartphone.',
    },
    {
      q: 'What happens to transparent PNG backgrounds when converting to JPG?',
      a: 'Because JPG does not support transparency, ToolsFlash automatically fills transparent areas with a clean white (or custom background) color instead of black.',
    },
    {
      q: 'Why should I convert PNG or JPG images to WebP?',
      a: 'WebP typically reduces file size by 25%–35% compared to JPG and up to 70% compared to PNG while keeping sharp visual clarity—boosting website loading speed and SEO.',
    },
    {
      q: 'Can I convert multiple images at the same time?',
      a: 'Yes! Drop an entire batch of images and download them individually or bundled inside a single ZIP file.',
    },
  ],
  related: ['compress-image', 'resize-image', 'heic-to-jpg'],
  keywords: ['image converter', 'png to jpg', 'webp to png', 'jpg to webp', 'free photo converter'],
  sections: [
    {
      heading: 'Fast Format Conversion for Web, Print, and Everyday Apps',
      body: 'With over 850,000 monthly searches for image conversion worldwide, switching between WebP, PNG, and JPG is one of the most common tasks on the web. Whether a government form rejects WebP uploads or your website needs modern lightweight WebP assets, ToolsFlash converts single files or full folders in seconds.',
    },
    {
      heading: 'Zero Upload Delays, Zero Daily Caps',
      body: 'Cloud converters throttle free users to 3–5 files per day and make you wait in upload queues. Because ToolsFlash runs locally on your own device, conversions finish almost instantly with no artificial file limits.',
    },
    {
      heading: 'Clean Transparency Handling & Quality Control',
      body: 'Exporting transparent logos to JPG? Choose a crisp white background fill automatically. Converting photographs to JPG or WebP? Dial in quality from 50% to 100% to hit the exact sweet spot between clarity and file weight.',
    },
  ],
};
