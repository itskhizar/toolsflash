import type { ToolConfig } from '@/lib/tool-types';

export const pngToJpgConfig: ToolConfig = {
  slug: 'png-to-jpg',
  name: 'PNG to JPG',
  category: 'image',
  privacyBadge: 'Converted in your browser - no uploads',
  seoTitle: 'PNG to JPG Converter Free - Batch & Matte Fill | ToolsFlash',
  seoDescription:
    'Convert heavy PNG files to lightweight JPG photos in batches locally in your browser with custom background fill color, quality slider, and size savings.',
  h1: 'PNG to JPG Converter Online Free',
  intro:
    'PNG to JPG converts bulky lossless PNG screenshots and graphics into lightweight JPG files with customizable background fill for transparent pixels, live byte-savings stats, and batch ZIP download.',
  shortDescription: 'Shrink heavy PNGs to lightweight JPGs with custom background matte fill.',
  icon: 'image-convert',
  status: 'planned',
  tier: 'free',
  library: 'HTML5 Canvas',
  applicationCategory: 'MultimediaApplication',
  source: 'registry',
  howTo: [
    'Upload one or multiple .png files into the local browser workspace.',
    'Choose a solid background color (default crisp white #ffffff) to fill any transparent regions cleanly.',
    'Drag the JPG quality slider between 50% and 100% to balance photographic detail against file size.',
    'Click Convert to JPG to review byte savings per image and save individually or download all as a ZIP.',
  ],
  whyUse: [
    'Cuts large photographic PNG file sizes by 60%–85% immediately for faster webpage loads, portal uploads, and email attachments.',
    'Eliminates ugly black boxes behind transparent PNG cutouts by painting a clean chosen background matte before JPEG encoding.',
    'Reports exact bytes saved and percentage reduction across every image in your batch.',
    'Runs strictly inside your local browser with HTML5 Canvas and JSZip so private captures stay on your device.',
  ],
  tips: [
    'Use 85%–90% JPG quality for desktop screenshots and camera stills to achieve major size reductions with minimal visual artifacts.',
    'Match the Transparency Background Fill picker to your slide deck or website color before converting transparent brand logos.',
    'Keep a copy of your original PNG whenever you might later need transparent cutouts or lossless editing.',
  ],
  privacyNote:
    'PNG to JPG flattens transparency and compresses every file inside your browser HTML5 Canvas. Screenshots, financial records, and personal graphics are never transmitted to any server.',
  limitations: [
    'JPG format cannot store transparency; every transparent pixel in your PNG flattens permanently onto your chosen background color.',
    'Converting crisp single-color diagrams or tiny pixel icons to low-quality JPG can introduce mild mosquito noise around sharp edges.',
    'Large batches of ultra-high-resolution PNGs run sequentially inside your tab and depend on available local device memory.',
  ],
  faq: [
    {
      q: 'Why does converting a PNG photo to JPG shrink the file size so much?',
      a: 'PNG uses lossless compression designed for sharp graphics and transparency, which makes detailed photos huge. JPG discards imperceptible high-frequency color detail to shrink files dramatically.',
    },
    {
      q: 'What happens to transparent areas in my PNG file?',
      a: 'ToolsFlash paints your selected Background Fill Color (#ffffff white by default) behind the canvas before encoding JPG so transparent corners never turn pitch black.',
    },
    {
      q: 'Can I convert a whole folder of PNG screenshots at once?',
      a: 'Yes. Drop multiple PNG files together to convert them in one local pass and click Download All (ZIP) to collect every JPG inside one archive.',
    },
    {
      q: 'Do my PNG files leave my computer during conversion?',
      a: 'No. Canvas compositing, JPEG encoding, and ZIP archiving all happen 100% locally inside your web browser.',
    },
  ],
  related: ['compress-image', 'image-converter', 'resize-image', 'jpg-to-pdf'],
  keywords: [
    'png to jpg',
    'convert png to jpeg online',
    'batch png to jpg converter',
    'flatten transparent png to jpg',
  ],
};
