import type { ToolConfig } from '@/lib/tool-types';

export const cropImageConfig: ToolConfig = {
  slug: 'crop-image',
  name: 'Crop Image',
  category: 'image',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Crop Image Free — Aspect Ratio & PX | ToolsFlash.org',
  seoDescription:
    'Crop JPG, PNG, and WebP photos free online to 1:1, 4:3, 16:9, or 9:16 aspect ratios or exact pixels. Runs locally in your browser with zero uploads.',
  h1: 'Crop Image Online Free',
  intro:
    'Crop Image lets you trim unwanted margins, reframe subjects, and cut JPG, PNG, or WebP photos to exact pixel coordinates or aspect ratios directly inside your browser.',
  shortDescription: 'Trim photos by aspect ratio presets or exact X, Y, width, and height pixels.',
  icon: 'crop',
  status: 'live',
  tier: 'free',
  library: 'HTML5 Canvas',
  applicationCategory: 'MultimediaApplication',
  source: 'registry',
  howTo: [
    'Drop a JPG, PNG, or WebP photo into the browser canvas workspace.',
    'Select Free crop or choose a fixed ratio preset such as 1:1 Square, 4:3, 16:9, 3:2, or 9:16.',
    'Fine-tune the crop box using the X, Y, Width, and Height inputs or drag directly on the preview.',
    'Choose PNG, JPG, or WebP output with your preferred quality and download your cropped image.',
  ],
  whyUse: [
    'Centers fixed aspect ratio frames automatically so portraits, banners, and widescreen thumbnails line up cleanly.',
    'Displays a live dimmed preview with rule-of-thirds guides before you export the final pixels.',
    'Gives exact pixel control over X offset, Y offset, width, and height for pixel-accurate UI and store assets.',
    'Processes every pixel locally in HTML5 Canvas with no file uploads, watermarks, or signups.',
  ],
  tips: [
    'Pick the 1:1 Square preset for profile avatars and product thumbnails, or 16:9 for widescreen presentations and hero banners.',
    'Export as PNG when cropping UI screenshots with sharp text, or choose WebP and JPG for lighter photography downloads.',
    'Combine Crop Image with Resize Image afterward if your destination requires both a specific framing ratio and exact output pixel dimensions.',
  ],
  privacyNote:
    'Crop Image executes all canvas drawing and encoding locally inside your web browser. Your personal photos, screenshots, and scanned documents never touch any external server.',
  limitations: [
    'Cropping discards pixels outside the selected rectangle permanently from the downloaded copy, though your original local file stays untouched.',
    'Supports browser-decodable raster formats (JPG, PNG, WebP, GIF, BMP); convert iPhone HEIC files first using HEIC to JPG.',
    'Very large camera images above 8000 pixels per side can use significant browser RAM on older mobile devices.',
  ],
  faq: [
    {
      q: 'Can I crop a photo to exact pixel dimensions?',
      a: 'Yes. Switch to Free mode or start from any ratio preset, then type exact pixel numbers into the X, Y, Width, and Height controls.',
    },
    {
      q: 'What aspect ratio presets are built in?',
      a: 'You can switch between Free crop, 1:1 Square, 4:3 Classic, 16:9 Widescreen, 3:2 Photo, and 9:16 Vertical framing with one click.',
    },
    {
      q: 'Does cropping lower the sharpness of the remaining area?',
      a: 'The cropped region keeps full original pixel resolution. Choosing lossless PNG preserves exact pixels, while JPG and WebP let you adjust quality.',
    },
    {
      q: 'How much does online photo cropping cost compared to paid tools?',
      a: 'ToolsFlash Crop Image is completely free with no watermarks, signup, or usage limits, whereas cloud suites like Canva Pro or Adobe Express require paid subscriptions for full export workflows.',
    },
    {
      q: 'Are my photos uploaded to a cloud service during cropping?',
      a: 'No. Everything runs locally on your device via HTML5 Canvas so private images never leave your browser tab.',
    },
  ],
  related: ['gif-maker', 'resize-image', 'compress-image', 'image-converter', 'background-remover'],
  keywords: [
    'crop image',
    'photo cropper online',
    'free image cropper tool',
    'crop image to aspect ratio',
    'crop picture by pixels',
    'cropping tool online free',
    'best online photo cropper',
  ],
};
