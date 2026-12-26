import type { ToolConfig } from '@/lib/tool-types';

export const gifToPngConfig: ToolConfig = {
  slug: 'gif-to-png',
  name: 'GIF to PNG',
  category: 'image',
  privacyBadge: 'Converted in your browser - no uploads',
  seoTitle: 'GIF to PNG Converter Free - Static Frame Local | ToolsFlash',
  seoDescription:
    'Convert static or animated .gif files into crisp lossless PNG or JPG images (first frame) locally in your browser with transparency and ZIP batch export.',
  h1: 'GIF to PNG Converter Online Free',
  intro:
    'GIF to PNG converts .gif icons, stickers, and graphics into clean static lossless PNG or JPG images directly inside your browser while preserving transparent backgrounds cleanly.',
  shortDescription: 'Extract clean lossless PNG or JPG still frames from GIF files locally.',
  icon: 'image-convert',
  status: 'planned',
  tier: 'free',
  library: 'HTML5 Canvas',
  applicationCategory: 'MultimediaApplication',
  source: 'registry',
  howTo: [
    'Drop one or more .gif files into the local browser converter workspace.',
    'Choose PNG to preserve lossless pixel sharpness and GIF transparency, or pick JPG with a custom background fill color.',
    'Click Convert GIF Files to render each GIF’s clean initial frame onto HTML5 Canvas.',
    'Save individual PNG or JPG images or bundle a multi-file batch with Download All (ZIP).',
  ],
  whyUse: [
    'Upgrades legacy 256-color indexed GIF icons and charts into full 24-bit lossless PNG assets ready for modern design editors.',
    'Grabs a clean static thumbnail frame from animated GIFs without taking manual screenshots.',
    'Preserves transparent GIF cutout edges accurately in PNG format or fills them cleanly with your chosen matte color in JPG.',
    'Runs 100% locally in HTML5 Canvas so private graphics and internal reaction stickers never leave your device.',
  ],
  tips: [
    'Pick PNG whenever converting retro sprites, diagrams, or transparent stickers so flat colors and crisp pixel borders remain razor-sharp.',
    'Use JPG only when converting photographic GIF stills where smaller file size matters more than transparency.',
    'Combine GIF to PNG with Resize Image afterward if you want to scale up pixel art or match exact thumbnail dimensions.',
  ],
  privacyNote:
    'GIF to PNG draws GIF frames onto local browser HTML5 Canvases and packages batches with client-side JSZip. Your graphics stay completely offline on your own device.',
  limitations: [
    'Animated GIFs extract only the first static frame cleanly onto HTML5 Canvas; multi-frame sprite sheet extraction is not supported in this tool.',
    'GIF’s 256-color palette limit cannot be retroactively expanded into missing gradients when saved as PNG, though PNG supports full color for future edits.',
    'Exporting to JPG replaces transparent GIF backgrounds with your selected solid fill color because JPG lacks an alpha channel.',
  ],
  faq: [
    {
      q: 'What happens when I upload an animated GIF?',
      a: 'HTML5 Canvas renders the clean first frame of the animated GIF and saves it as a crisp static PNG or JPG still image.',
    },
    {
      q: 'Does converting a transparent GIF to PNG preserve transparency?',
      a: 'Yes. Selecting PNG output preserves GIF transparent pixels as a true PNG alpha channel so stickers and icons sit cleanly on any background.',
    },
    {
      q: 'Why convert a static GIF into PNG?',
      a: 'PNG supports millions of colors, partial alpha transparency, and universal compatibility across modern web workflows and editors without GIF’s 256-color palette ceiling.',
    },
    {
      q: 'Are my GIF files uploaded to convert them?',
      a: 'No. Every frame render, PNG or JPG encode, and batch ZIP download runs completely locally inside your web browser.',
    },
  ],
  related: ['image-converter', 'resize-image', 'compress-image', 'background-remover'],
  keywords: [
    'gif to png',
    'convert gif to static png',
    'extract first frame from gif',
    'gif to jpg converter browser',
  ],
};
