import type { ToolConfig } from '@/lib/tool-types';

export const svgToPngConfig: ToolConfig = {
  slug: 'svg-to-png',
  name: 'SVG to PNG',
  category: 'image',
  privacyBadge: 'Rendered in your browser - no uploads',
  seoTitle: 'SVG to PNG Converter - Crisp 1x to 4x Export | ToolsFlash',
  seoDescription:
    'Convert SVG vector files or pasted SVG markup to crisp high-DPI PNG images (1x, 2x, 3x, 4x, or custom pixels) with transparency in your browser.',
  h1: 'SVG to PNG Converter Online',
  intro:
    'SVG to PNG rasterizes scalable SVG vector files or pasted XML markup into sharp lossless PNG images at 1x, 2x, 3x, 4x, or custom pixel dimensions locally in your browser.',
  shortDescription: 'Render SVG files or pasted markup to high-DPI transparent PNGs.',
  icon: 'svg',
  status: 'live',
  tier: 'free',
  library: 'HTML5 Canvas',
  applicationCategory: 'MultimediaApplication',
  source: 'registry',
  howTo: [
    'Upload a local .svg file or switch to the Paste SVG Markup tab and paste raw vector XML.',
    'Check the detected viewBox or intrinsic width and height displayed automatically.',
    'Choose a crisp retina scale multiplier (1x, 2x, 3x, or 4x) or enter exact custom pixel dimensions with aspect ratio lock.',
    'Pick a transparent or solid background color, then click Convert to PNG to download your raster image.',
  ],
  whyUse: [
    'Produces razor-sharp icons, logos, and diagrams at retina resolutions without blurriness from scaling up a low-res bitmap.',
    'Accepts both local SVG files and raw SVG XML snippets copied from design tools or code editors.',
    'Strips embedded script elements automatically before rendering so pasted markup stays safe inside your browser.',
    'Supports alpha transparency or custom solid backdrops with instant local HTML5 Canvas rendering.',
  ],
  tips: [
    'Use 2x or 3x scale for app icons, pitch decks, and retina displays so thin strokes remain crisp on high-DPI screens.',
    'Keep Transparent Background selected for website logos and overlays, or set a white matte when sending graphics into email clients.',
    'Make sure your SVG includes a viewBox attribute so aspect ratio scaling calculates exact proportions cleanly.',
  ],
  privacyNote:
    'SVG to PNG parses markup and draws vector graphics directly onto your local browser HTML5 Canvas. Brand logos, diagrams, and source SVG code are never sent to any server.',
  limitations: [
    'External web fonts linked via remote URLs inside an SVG may fall back to system fonts because browser canvas security blocks cross-origin sub-resources.',
    'Interactive scripts and SMIL animations are stripped or frozen to their initial frame during static PNG export.',
    'Exporting extremely large outputs above 8192 × 8192 pixels can hit browser canvas memory caps on mobile phones.',
  ],
  faq: [
    {
      q: 'Why does SVG to PNG look sharper than resizing a small PNG?',
      a: 'SVG paths are mathematical vectors rather than fixed pixels, so ToolsFlash rasterizes the curves directly at your target 2x, 3x, or 4x pixel grid without interpolation blur.',
    },
    {
      q: 'Can I paste inline SVG code instead of uploading a file?',
      a: 'Yes. Switch to the Paste SVG Markup tab, paste any valid <svg> snippet, and adjust scale or custom dimensions immediately.',
    },
    {
      q: 'Does the converter preserve transparent backgrounds?',
      a: 'Yes. Transparent background mode is active by default so icons and logos export as alpha-channel PNGs, or you can toggle a solid fill color.',
    },
    {
      q: 'Is pasting third-party SVG markup safe here?',
      a: 'Yes. ToolsFlash sanitizes script blocks and inline event attributes before loading the vector into an isolated image object for Canvas rasterization.',
    },
  ],
  related: ['resize-image', 'compress-image', 'image-converter', 'crop-image'],
  keywords: [
    'svg to png',
    'convert svg to png online',
    'high dpi svg rasterizer',
    'paste svg to png transparent',
  ],
};
