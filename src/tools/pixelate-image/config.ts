import type { ToolConfig } from '@/lib/tool-types';

export const pixelateImageConfig: ToolConfig = {
  slug: 'pixelate-image',
  name: 'Pixelate Image',
  category: 'image',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Pixelate Image Free - Censor Faces & Regions | ToolsFlash',
  seoDescription:
    'Pixelate a full photo or censor rectangular regions like license plates, faces, or account numbers with adjustable mosaic block size in your browser.',
  h1: 'Pixelate & Redact Image Online',
  intro:
    'Pixelate Image applies clean mosaic pixelation across an entire photo or inside a targeted rectangular privacy box to obscure faces, license plates, or sensitive screen details right in your browser.',
  shortDescription: 'Censor faces, plates, or full photos with adjustable pixel mosaic blocks.',
  icon: 'pixelate',
  status: 'planned',
  tier: 'free',
  library: 'HTML5 Canvas',
  applicationCategory: 'MultimediaApplication',
  source: 'registry',
  howTo: [
    'Drop a JPG, PNG, or WebP photo or screenshot into the local browser pixelation workspace.',
    'Choose Full Image mode for retro 8-bit styling, or select Custom Privacy Region to redact one specific rectangular zone.',
    'Adjust the X%, Y%, Width%, and Height% sliders to frame the area inside the highlighted overlay box and set Pixel Block Size (4–48 px).',
    'Select PNG, JPG, or WebP output format and download your permanently pixelated copy.',
  ],
  whyUse: [
    'Hides license plates, email addresses, invoice totals, or bystander faces before sharing screenshots online.',
    'Averages block colors cleanly inside the raw RGBA buffer so redacted pixels are replaced permanently rather than merely overlaid.',
    'Creates crisp retro mosaic and low-resolution pixel-art aesthetics quickly across entire photos.',
    'Runs strictly on your device with zero uploads so sensitive documents never leave your browser tab.',
  ],
  tips: [
    'When redacting printed text or digits in screenshots, pick a larger block size (20–36 px) so letter shapes cannot be inferred.',
    'Inspect the zoomed live preview carefully before downloading to confirm the dashed selection covers every corner of the sensitive area.',
    'Need to hide multiple separate areas in one screenshot? Export after the first region, then drop the exported file back in for the second zone.',
  ],
  privacyNote:
    'Pixelate Image overwrites RGBA pixel blocks locally in browser memory via HTML5 Canvas. Confidential screenshots, IDs, and private photos never touch any external server.',
  limitations: [
    'Supports one custom rectangular privacy region per pass; redact multiple disconnected zones by exporting and applying a second pass.',
    'Very small block sizes (4–8 px) on high-resolution text may still leave large characters partially legible—always verify legibility visually.',
    'Animated GIFs export as a single static frame because HTML5 Canvas processes the initial image frame.',
  ],
  faq: [
    {
      q: 'Is pixelation permanent in the downloaded image?',
      a: 'Yes. ToolsFlash averages and replaces every underlying RGBA pixel inside each mosaic block on a fresh canvas, so original sharp details are discarded in the exported copy.',
    },
    {
      q: 'What block size should I use to hide sensitive numbers or faces?',
      a: 'Use at least 16–24 px for faces in typical phone photos and 20–40 px when obscuring text or account numbers on high-DPI desktop screenshots.',
    },
    {
      q: 'Can I pixelate only a rectangle while keeping the rest of the image crisp?',
      a: 'Yes. Select Custom Privacy Region and position the dashed target box with the X%, Y%, Width%, and Height% sliders while watching the live canvas preview.',
    },
    {
      q: 'Are sensitive screenshots uploaded to any server?',
      a: 'Never. All pixel averaging and image re-encoding occur locally in your browser memory with zero network requests.',
    },
  ],
  related: ['crop-image', 'image-metadata-viewer', 'compress-image', 'resize-image'],
  keywords: [
    'pixelate image online',
    'censor part of photo',
    'blur license plate in photo',
    'redact screenshot privately',
  ],
};
