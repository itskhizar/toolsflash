import type { ToolConfig } from '@/lib/tool-types';

export const flipImageConfig: ToolConfig = {
  slug: 'flip-image',
  name: 'Flip & Rotate Image',
  category: 'image',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Flip & Rotate Image Online Free - Mirror Photos | ToolsFlash',
  seoDescription:
    'Flip images horizontally or vertically and rotate photos 90° clockwise, counter-clockwise, or 180° locally in your browser with PNG, JPG, and WebP export.',
  h1: 'Flip & Rotate Image Online',
  intro:
    'Flip & Rotate Image mirrors pictures horizontally or vertically and turns sideways photos by 90° or 180° with live canvas preview directly inside your browser.',
  shortDescription: 'Mirror horizontally or vertically and rotate images 90° or 180° locally.',
  icon: 'flip',
  status: 'planned',
  tier: 'free',
  library: 'HTML5 Canvas',
  applicationCategory: 'MultimediaApplication',
  source: 'registry',
  howTo: [
    'Drop a JPG, PNG, WebP, GIF, or BMP picture into the local editor.',
    'Click Flip Horizontal, Flip Vertical, Rotate 90° CW, Rotate 90° CCW, or Rotate 180° to adjust orientation.',
    'Check the live HTML5 Canvas preview and updated output pixel dimensions automatically swapped on 90° turns.',
    'Choose PNG, JPG, or WebP output format and click Export Image to save your corrected copy.',
  ],
  whyUse: [
    'Fixes inverted front-camera selfies immediately by mirroring horizontal text back to readable direction.',
    'Corrects sideways document scans and portrait photos taken without orientation metadata.',
    'Combines multiple flips and 90-degree rotations in a single clean canvas pass without repeated lossy saves.',
    'Keeps personal portraits and ID scans strictly inside your browser with zero server uploads.',
  ],
  tips: [
    'Use Flip Horizontal to fix reversed lettering on signs, shirts, or whiteboards captured with a front-facing phone lens.',
    'Export lossless PNG if your graphic contains crisp text or transparent edges, or pick JPG and WebP for standard photos.',
    'Combine Rotate 90° turns with Crop Image afterward when framing sideways scans for print or document portals.',
  ],
  privacyNote:
    'Flip & Rotate Image applies every mirror and rotation matrix locally on your browser HTML5 Canvas. Your personal snapshots and scanned documents never leave your device.',
  limitations: [
    'Rotations are restricted to crisp 90-degree increments (0°, 90°, 180°, 270°) so pixel edges stay razor-sharp without resampling blur.',
    'Animated GIFs export as a single static frame because HTML5 Canvas renders the initial image frame.',
    'Re-saving a JPEG file through Canvas re-encodes compression rather than performing lossless EXIF orientation header rewriting.',
  ],
  faq: [
    {
      q: 'What is the difference between flipping and rotating an image?',
      a: 'Flipping creates a mirror reflection across the horizontal or vertical axis, while rotating turns the entire picture 90° or 180° around its center without mirroring.',
    },
    {
      q: 'Does rotating 90 degrees swap the width and height automatically?',
      a: 'Yes. Rotating a 1920 × 1080 image by 90° clockwise or counter-clockwise automatically resizes the canvas to 1080 × 1920 pixels without clipping.',
    },
    {
      q: 'Can I combine both a flip and a rotation in one download?',
      a: 'Yes. You can toggle horizontal flip, vertical flip, and multiple 90° rotations together, preview the live result, and export in a single pass.',
    },
    {
      q: 'Are my photos uploaded to external servers?',
      a: 'No. All canvas matrix transforms and image encoding run locally inside your browser tab with zero network transfers.',
    },
  ],
  related: ['crop-image', 'resize-image', 'compress-image', 'image-converter'],
  keywords: [
    'flip image online',
    'mirror photo horizontally',
    'rotate image 90 degrees',
    'flip picture vertically free',
  ],
};
