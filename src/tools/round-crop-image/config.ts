import type { ToolConfig } from '@/lib/tool-types';

export const roundCropImageConfig: ToolConfig = {
  slug: 'round-crop-image',
  name: 'Round Crop Image',
  category: 'image',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Round Crop Image - Circle & Avatar Maker Free | ToolsFlash',
  seoDescription:
    'Crop photos into crisp circles or rounded rectangles with transparent PNG/WebP backgrounds and optional ring borders directly in your browser.',
  h1: 'Round & Circle Crop Image Maker',
  intro:
    'Round Crop Image masks portraits, logos, and product shots into clean circles or rounded squares with optional colored ring borders and transparent PNG or WebP export.',
  shortDescription: 'Make circle avatars and rounded-corner PNGs with optional colored rings.',
  icon: 'round-crop',
  status: 'planned',
  tier: 'free',
  library: 'HTML5 Canvas',
  applicationCategory: 'MultimediaApplication',
  source: 'registry',
  howTo: [
    'Drop a JPG, PNG, or WebP portrait or logo into the browser crop tool.',
    'Choose Circle Crop for a centered 1:1 round avatar, or Rounded Rectangle to keep your full aspect ratio with curved corners.',
    'Adjust corner radius percentage and optionally enable a colored border ring with custom thickness.',
    'Select transparent PNG or WebP output and download your ready-to-use profile image.',
  ],
  whyUse: [
    'Centers rectangular portraits automatically into balanced 1:1 circular avatars ready for resumes, author bios, and team directories.',
    'Preserves genuine alpha-channel transparency outside the clipped shape so avatars sit smoothly over any dark or light background.',
    'Adds crisp decorative ring borders in brand colors without opening heavyweight vector editors.',
    'Processes all pixels locally in HTML5 Canvas so personal headshots never leave your device.',
  ],
  tips: [
    'Use Circle Crop with a 4–8 px white or brand-colored ring stroke to make headshots stand out in email signatures and slide decks.',
    'Keep PNG selected for maximum compatibility in presentations and chat apps, or pick WebP for lightweight website author badges.',
    'If your subject is off-center in a wide shot, use Crop Image first to center the face before applying the round mask.',
  ],
  privacyNote:
    'Round Crop Image clips masks and strokes rings entirely on your local browser HTML5 Canvas. Headshots, employee photos, and private graphics are never uploaded anywhere.',
  limitations: [
    'Transparency outside the circle requires PNG or WebP; converting the output back to JPG elsewhere will fill the transparent corners with a solid color.',
    'Circle mode crops automatically from the centered square of rectangular photos; shift framing first in Crop Image if the subject sits near an edge.',
    'Very high-resolution images above 4096 × 4096 pixels may consume extra memory while rendering anti-aliased clipping paths on mobile.',
  ],
  faq: [
    {
      q: 'Will the area outside the circle be truly transparent?',
      a: 'Yes. ToolsFlash renders onto a transparent HTML5 Canvas and exports lossless PNG or alpha-enabled WebP so only the clipped circle or rounded shape is opaque.',
    },
    {
      q: 'Can I make rounded corners without forcing a square circle?',
      a: 'Yes. Switch to Rounded Rectangle mode to keep the original image proportions while smoothly rounding all four corners from 0% to 50% radius.',
    },
    {
      q: 'How does the optional colored ring stroke work?',
      a: 'Enable Ring Border, pick any color, and choose a pixel stroke width. The ring draws neatly along the inner edge of the circle or rounded rectangle without clipping.',
    },
    {
      q: 'Are my headshots uploaded to any server?',
      a: 'No. Every mask clip, ring stroke, and PNG encode happens 100% locally in your browser with zero file uploads.',
    },
  ],
  related: ['crop-image', 'background-remover', 'resize-image', 'compress-image'],
  keywords: [
    'round crop image',
    'circle crop photo online',
    'circular avatar maker',
    'transparent rounded corners png',
  ],
};
