import type { ToolConfig } from '@/lib/tool-types';

export const backgroundRemoverConfig: ToolConfig = {
  slug: 'background-remover',
  name: 'Background Remover',
  category: 'image',
  badge: 'Popular',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Background Remover & Image Color Changer Free | ToolsFlash',
  seoDescription:
    'Remove white or solid backgrounds, change PNG/JPG background colors, and export transparent PNGs free in your browser. Zero uploads or watermarks.',
  h1: 'Free Online Background Remover',
  intro:
    'Background Remover strips solid or studio backdrops from logos, signatures, and product photos to export transparent PNGs in your browser.',
  shortDescription: 'Remove solid image backgrounds and export transparent PNGs locally.',
  icon: 'bg-remove',
  howTo: [
    'Upload a JPG, PNG, or WebP logo, handwritten signature, icon, or product photo.',
    'Let ToolsFlash auto-sample the outer background color, or click anywhere on the original preview to pick the exact color to erase.',
    'Choose Edge Flood Fill or Global Color Remove and tune the Tolerance and Edge Softness sliders with the live preview.',
    'Click "Download Transparent PNG" to save your full-resolution cutout immediately.',
  ],
  whyUse: [
    'Creates crisp transparent PNGs for handwritten contract signatures, brand logos, icons, and studio product shots in milliseconds.',
    'Exports full original image resolution with zero watermarks, signup traps, or paid HD download paywalls.',
    'Protects sensitive signatures and unpublished branding by running pixel math locally inside your browser.',
    'Includes smooth alpha feathering so edges blend cleanly onto both light and dark designs.',
  ],
  tips: [
    'Use Edge Flood Fill for logos or subjects that contain white interior details (such as white lettering or eyes) so inner pixels stay untouched.',
    'Switch to Global Color Remove for signatures or text logos with enclosed loops (like "O", "A", or "B") so inner background holes become transparent too.',
    'Start with Tolerance around 25 to 40 and add slight Edge Softness (1 to 3) to eliminate crisp white halo fringes.',
  ],
  privacyNote:
    'Background Remover analyzes pixels strictly inside your browser HTML5 Canvas memory. Your signatures, logos, and product photos are never uploaded to external servers.',
  limitations: [
    'Uses color-distance and edge flood-fill algorithms rather than cloud AI segmentation, so busy multicolored backgrounds behind complex hair or outdoor scenes will not separate cleanly.',
    'Works best when the subject has clear contrast against a relatively uniform solid, white, green-screen, or studio backdrop.',
    'Outputs transparent 32-bit PNG files, which are naturally larger in kilobytes than lossy JPGs.',
  ],
  faq: [
    {
      q: 'What types of images work best with this background remover?',
      a: 'Logos, scanned handwritten signatures, icons, and product photos shot on white, light gray, or uniform colored backdrops produce clean cutouts immediately.',
    },
    {
      q: 'What is the difference between Edge Flood Fill and Global Color Remove?',
      a: 'Edge Flood Fill removes only background pixels connected to the outside border, keeping interior matching colors safe. Global Color Remove erases matching colors everywhere, including enclosed letters.',
    },
    {
      q: 'Are my photos or handwritten signatures uploaded to a server?',
      a: 'No. Every pixel operation runs locally in your browser Canvas with zero network requests.',
    },
    {
      q: 'Does it output a real transparent PNG?',
      a: 'Yes. The download is a standard 32-bit RGBA PNG file with feathered alpha edges ready for Canva, Figma, PowerPoint, or web pages.',
    },
  ],
  related: ['image-converter', 'resize-image', 'compress-image'],
  keywords: [
    'background remover',
    'remove white background',
    'transparent png maker',
    'signature background remover',
    'change image background color',
    'change png color online',
    'erase background online free',
  ],
};
