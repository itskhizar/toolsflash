import type { ToolConfig } from '@/lib/tool-types';

export const grayscaleImageConfig: ToolConfig = {
  slug: 'grayscale-image',
  name: 'Grayscale Image',
  category: 'image',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Grayscale Image Converter - Black & White Free | ToolsFlash',
  seoDescription:
    'Convert photos to luminance-accurate black and white with intensity, contrast, brightness, and optional warm sepia tint right in your browser.',
  h1: 'Grayscale & Black and White Image Converter',
  intro:
    'Grayscale Image converts color photos into balanced black and white using perceptual luminance weighting, with adjustable intensity, contrast, brightness, and warm sepia tint.',
  shortDescription: 'Turn photos black and white with luminance accuracy, contrast, and sepia tint.',
  icon: 'grayscale',
  status: 'planned',
  tier: 'free',
  library: 'HTML5 Canvas',
  applicationCategory: 'MultimediaApplication',
  source: 'registry',
  howTo: [
    'Drop a JPG, PNG, or WebP photograph into the browser workspace.',
    'Keep Grayscale Intensity at 100% for full monochrome or lower it for a subtle desaturated editorial look.',
    'Fine-tune Contrast (-50 to +50), Brightness (-50 to +50), and optional Warm Sepia Tint while watching the side-by-side preview.',
    'Pick PNG, JPG, or WebP export format and download your black-and-white copy.',
  ],
  whyUse: [
    'Uses standard ITU-R BT.601 perceptual luminance weights (0.299 R + 0.587 G + 0.114 B) rather than flat RGB averaging so skin tones and foliage stay natural.',
    'Displays Original and Filtered canvases side by side so you judge shadow detail and highlights accurately.',
    'Pairs contrast, brightness, and classic warm sepia toning inside one fast pixel pass.',
    'Runs completely offline on your computer or phone so personal portraits never touch an external server.',
  ],
  tips: [
    'Boost contrast slightly (+10 to +20) on flat overcast landscapes to add depth between skies and shadows.',
    'Dial intensity down to 65–80% instead of 100% when you want a muted film aesthetic that preserves hints of natural color.',
    'Enable Warm Sepia Tint for vintage portrait prints, wedding keepsakes, or archival presentation slides.',
  ],
  privacyNote:
    'Grayscale Image manipulates pixel buffers directly in browser memory via HTML5 Canvas ImageData. Your original photographs stay private on your device and are never uploaded.',
  limitations: [
    'Outputs standard 8-bit sRGB grayscale images rather than 16-bit print-house CMYK or single-channel monochrome TIFF files.',
    'Extreme brightness or contrast boosts can clip pure highlight or shadow detail permanently in the downloaded copy.',
    'Very large high-megapixel photos may take a second to recompute pixel arrays on entry-level mobile browsers.',
  ],
  faq: [
    {
      q: 'Why does perceptual luminance look better than averaging R, G, and B?',
      a: 'Human eyes are most sensitive to green light and least sensitive to blue. Weighting 29.9% red, 58.7% green, and 11.4% blue preserves natural perceived brightness across portraits and skies.',
    },
    {
      q: 'Can I make a partially desaturated photo instead of full monochrome?',
      a: 'Yes. Move the Grayscale Intensity slider anywhere between 0% and 100% to blend the monochrome luminance smoothly with the original colors.',
    },
    {
      q: 'Does converting to black and white preserve PNG transparency?',
      a: 'Yes. The pixel processor leaves every pixel alpha channel untouched, so transparent PNG icons and logos keep crisp transparent backgrounds.',
    },
    {
      q: 'Are my photos uploaded to convert them to grayscale?',
      a: 'No. Every pixel calculation happens locally in JavaScript inside your browser tab with zero server communication.',
    },
  ],
  related: ['crop-image', 'resize-image', 'compress-image', 'image-converter'],
  keywords: [
    'grayscale image online',
    'black and white photo converter',
    'make picture monochrome',
    'sepia photo filter browser',
  ],
};
