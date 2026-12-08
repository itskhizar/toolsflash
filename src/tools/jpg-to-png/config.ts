import type { ToolConfig } from '@/lib/tool-types';

export const jpgToPngConfig: ToolConfig = {
  slug: 'jpg-to-png',
  name: 'JPG to PNG',
  category: 'image',
  privacyBadge: 'Converted in your browser - no uploads',
  seoTitle: 'JPG to PNG Converter Free - Lossless & Batch | ToolsFlash',
  seoDescription:
    'Convert JPG and JPEG photos into lossless PNG files locally in your browser with instant thumbnail previews, exact dimensions, and batch ZIP export.',
  h1: 'JPG to PNG Converter Online Free',
  intro:
    'JPG to PNG converts single or multiple JPG and JPEG photographs into uncompressed lossless PNG files right in your browser, preparing images cleanly for editing, graphic design, or background removal.',
  shortDescription: 'Batch convert JPG/JPEG photos to lossless PNG with single or ZIP download.',
  icon: 'image-convert',
  status: 'planned',
  tier: 'free',
  library: 'HTML5 Canvas',
  applicationCategory: 'MultimediaApplication',
  source: 'registry',
  howTo: [
    'Drop one or more .jpg or .jpeg photos into the local browser converter.',
    'Click Convert to PNG to re-encode every file losslessly via HTML5 Canvas without additional JPEG generation loss.',
    'Review each thumbnail preview, pixel dimension readout, and resulting PNG file size.',
    'Save individual PNG files or click Download All (ZIP) to collect an entire converted batch at once.',
  ],
  whyUse: [
    'Prepares JPEG photos cleanly for repeated graphic edits, transparent masking, or platforms that specifically request .png assets.',
    'Prevents further generational JPEG compression degradation whenever you need to annotate or re-save an image multiple times.',
    'Processes unlimited batches directly in browser memory and packages multi-file outputs neatly with client-side JSZip.',
    'Keeps personal portraits, product images, and confidential scans completely private with zero server uploads.',
  ],
  tips: [
    'Convert JPG to PNG before opening an asset in Background Remover or Round Crop Image when you plan to export transparent cutouts.',
    'Expect PNG file sizes to be significantly larger than source JPEGs because PNG stores pixels losslessly without photographic subsampling.',
    'Use Image Metadata Viewer afterward if you want to inspect the freshly generated PNG header and confirm EXIF camera tags were stripped.',
  ],
  privacyNote:
    'JPG to PNG renders images onto local HTML5 Canvases and encodes PNG files right inside your browser tab. Your photographs are never transmitted to any remote server.',
  limitations: [
    'Converting an existing JPEG to PNG stops future compression loss but cannot restore fine detail already discarded by original JPEG compression.',
    'PNG files derived from complex camera photographs are substantially heavier than JPGs and may slow down web pages if used unoptimized.',
    'Batch conversion runs locally inside browser RAM, so converting dozens of 20-megapixel photos simultaneously can take several seconds.',
  ],
  faq: [
    {
      q: 'Does converting a JPG to PNG automatically make the background transparent?',
      a: 'No. Converting changes the file container to lossless PNG with an alpha channel ready, while keeping the original backdrop intact. Use Background Remover afterward to erase solid backgrounds.',
    },
    {
      q: 'Why is the converted PNG larger than my original JPG?',
      a: 'JPG uses lossy photographic compression, whereas PNG compresses pixel grids losslessly so every subsequent save preserves exact pixel fidelity.',
    },
    {
      q: 'Does JPG to PNG strip EXIF camera metadata too?',
      a: 'Yes. Drawing the photo onto an HTML5 Canvas and encoding a fresh PNG strips original JPEG EXIF camera and GPS headers automatically.',
    },
    {
      q: 'Can I batch convert many JPEG photos into a single ZIP file?',
      a: 'Yes. Drop multiple .jpg or .jpeg files together, run the local converter, and click Download All (ZIP) to download every PNG in one archive.',
    },
  ],
  related: ['background-remover', 'image-converter', 'compress-image', 'resize-image'],
  keywords: [
    'jpg to png',
    'jpeg to png converter free',
    'batch jpg to png browser',
    'convert photo to lossless png',
  ],
};
