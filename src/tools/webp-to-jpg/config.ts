import type { ToolConfig } from '@/lib/tool-types';

export const webpToJpgConfig: ToolConfig = {
  slug: 'webp-to-jpg',
  name: 'WebP to JPG',
  category: 'image',
  privacyBadge: 'Converted in your browser - no uploads',
  seoTitle: 'WebP to JPG Converter Free - Batch & ZIP Local | ToolsFlash',
  seoDescription:
    'Convert WebP images to universal JPG or lossless PNG in batches locally in your browser with quality slider, custom matte color, and ZIP download.',
  h1: 'WebP to JPG Converter Online Free',
  intro:
    'WebP to JPG transforms modern browser-saved .webp graphics into universally compatible JPG or lossless PNG images in single or batch mode right inside your browser.',
  shortDescription: 'Batch convert WebP files to universal JPG or PNG with matte color control.',
  icon: 'image-convert',
  status: 'planned',
  tier: 'free',
  library: 'HTML5 Canvas',
  applicationCategory: 'MultimediaApplication',
  source: 'registry',
  howTo: [
    'Drop one or more .webp images into the local browser converter workspace.',
    'Choose JPG for maximum compatibility across older apps and printers, or PNG if your graphic needs transparent edges.',
    'Adjust the JPG quality slider (50%–100%) and select a matte fill color for any transparent WebP pixels.',
    'Click Convert WebP Files and save images individually or bundle the batch into one ZIP archive.',
  ],
  whyUse: [
    'Fixes annoying compatibility rejections when older slide editors, print kiosks, or job upload portals refuse .webp files saved from websites.',
    'Handles multi-file batches effortlessly and bundles finished photos into a single ZIP via dynamic client-side JSZip.',
    'Lets you paint custom background matte colors behind transparent WebP stickers instead of defaulting to jarring black boxes.',
    'Shows side-by-side size comparisons and converts every file privately on your device with zero uploads.',
  ],
  tips: [
    'Keep quality around 88%–92% for photographic WebP files to maintain crisp detail without creating oversized JPGs.',
    'Switch the target format to PNG whenever converting transparent logos or product cutouts saved as WebP.',
    'If converted JPGs turn out slightly heavier than the original WebP files, run Compress Image afterward for smaller email attachments.',
  ],
  privacyNote:
    'WebP to JPG decodes and re-encodes every file locally via HTML5 Canvas and client-side JSZip. Downloaded images and personal photos never leave your browser.',
  limitations: [
    'Animated WebP sequences convert to a single static image showing the first frame because HTML5 Canvas renders one raster frame.',
    'JPG output does not support alpha transparency, so transparent WebP regions flatten onto your selected matte color.',
    'Because WebP compression is more efficient than legacy JPEG, converting WebP to high-quality JPG may occasionally increase byte size.',
  ],
  faq: [
    {
      q: 'Why do websites save photos as WebP when some desktop apps cannot open them?',
      a: 'WebP shrinks web pages significantly, so browsers serve it widely. However, legacy office software, email templates, and print services still expect standard JPG or PNG files.',
    },
    {
      q: 'What happens to transparency when converting a WebP sticker to JPG?',
      a: 'JPG lacks an alpha channel, so ToolsFlash fills transparent pixels with your chosen matte color (white by default). Switch the output option to PNG if you want to keep transparency.',
    },
    {
      q: 'Can I convert dozens of WebP files at once?',
      a: 'Yes. Select multiple .webp files together, convert them locally in one pass, and click Download All (ZIP) to save the entire batch at once.',
    },
    {
      q: 'Are my WebP images uploaded during conversion?',
      a: 'No. Your browser decodes WebP natively and encodes JPG or PNG straight on your own computer or phone.',
    },
  ],
  related: ['image-converter', 'compress-image', 'resize-image', 'heic-to-jpg'],
  keywords: [
    'webp to jpg',
    'convert webp to jpeg free',
    'batch webp to jpg converter',
    'change webp to png online',
  ],
};
