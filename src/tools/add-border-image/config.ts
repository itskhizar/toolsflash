import type { ToolConfig } from '@/lib/tool-types';

export const addBorderImageConfig: ToolConfig = {
  slug: 'add-border-image',
  name: 'Add Border to Image',
  category: 'image',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Add Border to Image Free - Solid & Polaroid | ToolsFlash',
  seoDescription:
    'Add clean solid borders, classic Polaroid frames, or rounded frames to photos locally in your browser with custom colors, width, and corner radius.',
  h1: 'Add Border or Frame to Image Online',
  intro:
    'Add Border to Image wraps photos and screenshots in uniform solid borders, vintage Polaroid frames, or rounded matte frames with custom thickness and colors directly in your browser.',
  shortDescription: 'Wrap photos in solid borders, Polaroid frames, or rounded mats locally.',
  icon: 'border',
  status: 'planned',
  tier: 'free',
  library: 'HTML5 Canvas',
  applicationCategory: 'MultimediaApplication',
  source: 'registry',
  howTo: [
    'Drop a JPG, PNG, or WebP picture into the browser framing studio.',
    'Choose Uniform Solid Border, Classic Polaroid Frame, or Rounded Frame style.',
    'Pick a border color, adjust border thickness in pixels, and dial in corner radius if using rounded edges.',
    'Select PNG, JPG, or WebP format and export your framed image immediately.',
  ],
  whyUse: [
    'Makes screenshots, product photos, and portfolio prints stand out cleanly against light or dark page backgrounds.',
    'Creates authentic Polaroid-style instant photo framing with an automatically expanded bottom chin margin.',
    'Adds soft rounded corners around your photo or outer frame without opening complex desktop design suites.',
    'Renders everything locally in HTML5 Canvas so private family snapshots and client mockups stay on your device.',
  ],
  tips: [
    'Choose a crisp white (#ffffff) or off-white (#faf8f5) Polaroid frame for travel snapshots, scrapbooks, and invitations.',
    'Use PNG export when applying Rounded Frame outer corners so the exterior corner triangles remain truly transparent.',
    'Match a subtle slate or neutral border on white UI screenshots so documentation guides show clear visual separation.',
  ],
  privacyNote:
    'Add Border to Image expands canvas margins and renders frames strictly inside your web browser. Your uploaded photographs and screenshots are never transmitted over the network.',
  limitations: [
    'Exporting rounded outer corners as JPG fills the exterior corner cutouts with white because JPG does not support transparency.',
    'Very thick borders added to already high-resolution photos increase total output canvas pixels proportionally.',
    'Supports single static images; animated GIF files flatten to their initial frame when framed via Canvas.',
  ],
  faq: [
    {
      q: 'Does adding a border crop any part of my original photo?',
      a: 'No. ToolsFlash expands the canvas outward around your original image dimensions so every single original pixel remains visible inside the border.',
    },
    {
      q: 'How is the Polaroid frame proportioned?',
      a: 'The Classic Polaroid style keeps equal left, right, and top border widths while expanding the bottom margin to 3.5× the border thickness for an instant-print silhouette.',
    },
    {
      q: 'Which export format should I pick for rounded outer corners?',
      a: 'Choose PNG or WebP so the areas outside the rounded frame stay transparent on any webpage or slide deck.',
    },
    {
      q: 'Are my pictures stored anywhere when framing them?',
      a: 'Never. All frame layout math and pixel compositing run completely client-side inside your browser tab.',
    },
  ],
  related: ['crop-image', 'resize-image', 'compress-image', 'image-converter'],
  keywords: [
    'add border to image',
    'polaroid photo frame online',
    'add white border to photo',
    'rounded border image maker',
  ],
};
