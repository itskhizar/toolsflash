import type { ToolConfig } from '@/lib/tool-types';

export const backgroundRemoverConfig: ToolConfig = {
  slug: 'background-remover',
  name: 'Background Remover',
  category: 'image',
  badge: 'Popular',
  seoTitle: 'Free Background Remover — Transparent PNG Online | ToolsFlash',
  seoDescription:
    'Remove solid, white, or studio backgrounds from logos, signatures, and product photos right in your browser. Instant transparent PNG export with zero uploads.',
  h1: 'Free Online Background Remover',
  intro:
    'Make logos, signatures, product photos, and studio shots transparent in seconds. Automatically samples the backdrop or lets you click any color to erase—exporting crisp transparent PNGs 100% inside your browser.',
  shortDescription: 'Remove image backgrounds and export transparent PNGs locally.',
  icon: 'bg-remove',
  howTo: [
    'Upload a JPG, PNG, or WebP logo, signature, icon, or product photo.',
    'ToolsFlash automatically detects the outer edge background color—or click anywhere on the original preview to pick the exact color to remove.',
    'Fine-tune the Tolerance and Edge Softness sliders while watching the live checkerboard preview update.',
    'Click "Download Transparent PNG" to save your clean cutout immediately.',
  ],
  faq: [
    {
      q: 'What types of images work best with this instant browser background remover?',
      a: 'Logos, scanned handwritten signatures, e-commerce product shots on white/light backdrops, icons, and studio portraits with consistent backgrounds produce razor-sharp transparent cutouts instantly.',
    },
    {
      q: 'What is the difference between Edge Flood Fill and Global Color Remove?',
      a: 'Edge Flood Fill only removes background pixels connected to the outside borders—so white text or eyes inside your subject stay untouched! Global Color Remove erases matching pixels everywhere (great for letters with enclosed holes like "O" or "A").',
    },
    {
      q: 'Are my photos or signatures uploaded to an AI server?',
      a: 'Never. Pixel analysis runs strictly inside your browser Canvas memory with zero network transfers.',
    },
    {
      q: 'Does it output a real transparent PNG?',
      a: 'Yes! Your download is a full 32-bit RGBA PNG file with smooth feathered alpha edges ready for Canva, Photoshop, Figma, or websites.',
    },
  ],
  related: ['image-converter', 'resize-image', 'compress-image'],
  keywords: [
    'background remover',
    'remove white background',
    'transparent png maker',
    'signature background remover',
  ],
  sections: [
    {
      heading: 'Instant Transparent PNGs for Logos, Signatures, and Product Listings',
      body: 'Need to place a scanned handwritten signature onto a PDF contract, strip the white box behind a company logo, or prep clean product photos for Shopify, Etsy, or Amazon? ToolsFlash removes solid and studio backdrops in milliseconds right inside your browser—with zero signup walls or blurry low-resolution download traps.',
    },
    {
      heading: 'Smart Edge Flood Fill + Smooth Alpha Feathering',
      body: 'Unlike naive threshold filters that accidentally punch holes inside your subject, Edge Flood Fill walks inward from the image perimeter and softly feathers semi-transparent edge pixels so curves look smooth against both light and dark designs.',
    },
    {
      heading: 'Click-to-Sample Any Background Color',
      body: 'Working with a green screen, light gray studio paper, or colored backdrop? Simply click the background area on the original preview to sample its exact RGB value and dial the tolerance slider until the cutout looks spotless.',
    },
  ],
};
