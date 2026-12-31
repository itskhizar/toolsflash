import type { ToolConfig } from '@/lib/tool-types';

export const gifMakerConfig: ToolConfig = {
  slug: 'gif-maker',
  name: 'GIF Maker',
  category: 'image',
  badge: 'Popular',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'HTML5 Canvas + Pure TypeScript GIF89a LZW',
  applicationCategory: 'MultimediaApplication',
  privacyBadge: 'Processed in your browser — zero uploads',
  seoTitle: 'GIF Maker Online Free — Images to GIF | ToolsFlash.org',
  seoDescription:
    'Create animated GIFs from JPG, PNG, and WebP photos free in your browser. Control frame speed, canvas size, order, and loops with zero uploads.',
  h1: 'Free Online GIF Maker (Images to Animated GIF)',
  intro:
    'GIF Maker combines JPG, PNG, and WebP photos into a smooth, watermark-free animated GIF right inside your browser with live preview, frame reordering, custom animation speed, and loop controls.',
  shortDescription: 'Turn JPG, PNG, and WebP images into an animated GIF locally.',
  icon: 'gif',
  howTo: [
    'Drop two or more JPG, PNG, or WebP images into the workspace, or click "Choose Files" to load your frames.',
    'Arrange the frame sequence using the move left, move right, duplicate, reverse, or remove controls.',
    'Choose your canvas size preset, Contain or Cover fit mode, animation delay in milliseconds (FPS), and infinite or fixed loop count.',
    'Preview the animation live, click "Create Animated GIF" to encode locally, and download your watermark-free .gif file.',
  ],
  whyUse: [
    'Encodes spec-compliant GIF89a animations directly in browser memory using HTML5 Canvas and LZW compression with zero server uploads.',
    'Adds zero watermarks, requires zero account signup, and previews your exact frame timing before exporting.',
    'Gives full control over canvas dimensions, background fill color, dithering, frame order, and repeat count.',
    'Pairs seamlessly with Video to GIF, Crop Image, and Compress Image when preparing lightweight animations for Slack, Discord, email, or docs.',
  ],
  tips: [
    'Use 150–300 ms delay (3–6 FPS) for crisp software walkthroughs and product slideshows, or 80–120 ms (8–12 FPS) for smooth stop-motion loops.',
    'Keep canvas dimensions around 480–640 px wide so multi-frame animated GIFs stay lightweight for blogs, email newsletters, and chat apps.',
    'Choose Contain mode to prevent cropping screenshots or diagrams, and Cover mode to fill square frames edge to edge.',
  ],
  privacyNote:
    'GIF Maker renders and encodes every image frame strictly inside your local browser tab. Your personal photos, UI mockups, and client screenshots never touch ToolsFlash servers.',
  limitations: [
    'The GIF89a format supports up to 256 colors per frame, so complex photographic gradients may show subtle dithering compared to MP4 video.',
    'Creating animations with more than 40 high-resolution frames can consume significant mobile memory and produce multi-megabyte files.',
    'For converting MP4, MOV, or WebM video clips into GIFs, use our dedicated Video to GIF converter instead.',
  ],
  faq: [
    {
      q: 'How do I make an animated GIF from multiple images for free?',
      a: 'Drop your JPG, PNG, or WebP photos into ToolsFlash GIF Maker, arrange the frame order, choose your canvas size and animation speed, and click Create Animated GIF to download a clean .gif with no watermark.',
    },
    {
      q: 'Are my photos uploaded to a remote server when creating a GIF?',
      a: 'No. Every frame is drawn on HTML5 Canvas and encoded with our local GIF89a LZW encoder right inside your browser memory, so zero files leave your device.',
    },
    {
      q: 'What animation delay or FPS works best for GIFs?',
      a: 'A 200 to 500 ms delay (2 to 5 FPS) is ideal for step-by-step product slides and presentations, while 80 to 120 ms (8 to 12 FPS) delivers fluid motion for bursts and stop-motion clips.',
    },
    {
      q: 'Can I make a GIF loop forever or stop after a few repeats?',
      a: 'Yes. Leave Loop Count set to Infinite (0) for endless looping in chat apps and websites, or choose 1 to 10 repeats for email banners and slide decks.',
    },
    {
      q: 'How can I turn an MP4 video into a GIF instead of still photos?',
      a: 'Use ToolsFlash Video to GIF under Video & Audio Tools to convert MP4, MOV, or WebM clips into animated GIFs locally using FFmpeg WebAssembly.',
    },
  ],
  related: ['video-to-gif', 'crop-image', 'resize-image', 'compress-image'],
  keywords: [
    'gif maker',
    'animated gif maker online free',
    'images to gif converter',
    'make a gif from photos',
    'create gif without watermark',
    'browser gif creator no upload',
  ],
};
