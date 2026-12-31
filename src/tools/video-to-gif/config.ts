import type { ToolConfig } from '@/lib/tool-types';

export const videoToGifConfig: ToolConfig = {
  slug: 'video-to-gif',
  name: 'Video to GIF',
  category: 'video',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'ffmpeg.wasm',
  applicationCategory: 'MultimediaApplication',
  privacyBadge: 'Media stays local — FFmpeg WASM loads once',
  seoTitle: 'Video to GIF Converter - Crisp GIF & WebP | ToolsFlash',
  seoDescription:
    'Convert MP4, MOV, WebM, or MKV clips into crisp palette-optimized GIF or animated WebP loops locally in your browser with FPS and width controls.',
  h1: 'Video to GIF & Animated WebP Converter',
  intro:
    'Video to GIF turns short video segments into crisp, custom-palette animated GIFs or compact animated WebP loops right inside your browser.',
  shortDescription: 'Turn video clips into palette-optimized GIF or animated WebP locally.',
  icon: 'gif',
  howTo: [
    'Drop an MP4, MOV, WebM, or MKV clip into the workspace or click "Choose File".',
    'Set the start time and clip duration (default 5 seconds, up to 30 seconds maximum).',
    'Pick your output format (Animated GIF or Animated WebP), frame rate (8 to 15 FPS), and output width (320, 480, or 640 px).',
    'Click "Create Animated GIF" to render locally with FFmpeg palette optimization, inspect the live loop, and download.',
  ],
  whyUse: [
    'Builds a dedicated per-clip 256-color palette using FFmpeg palettegen and paletteuse filters so gradients and UI text look sharp instead of grainy.',
    'Also exports animated WebP files, which retain full 24-bit color at a fraction of standard GIF file size.',
    'Lets you slice only the exact highlight seconds you need for product docs, bug reports, pull requests, and chat reactions.',
    'Runs strictly inside your browser memory without uploading unreleased software demos or screen captures to third-party sites.',
  ],
  tips: [
    'Use 10 FPS at 480 px width for clean software walkthroughs and bug demos that stay lightweight in documentation and issue trackers.',
    'Keep GIF clips between 3 and 8 seconds; longer loops inflate rapidly because classic GIF lacks modern inter-frame video compression.',
    'Switch from Animated GIF to Animated WebP when embedding loops on modern websites to save up to 70% bandwidth with smoother color.',
  ],
  privacyNote:
    'Your browser downloads the open-source FFmpeg WebAssembly engine (~30 MB) once and caches it locally, while your video clip and generated GIF stay 100% on your device with zero uploads.',
  limitations: [
    'Source videos over 50 MB show a mobile RAM warning, and files above 200 MB are blocked to prevent browser tab crashes.',
    'Animated clip length is capped at 30 seconds because uncompressed GIF frames grow quickly in browser memory.',
    'Classic GIF supports at most 256 colors per frame and no audio; choose Animated WebP if you want richer color depth.',
  ],
  faq: [
    {
      q: 'Why do GIFs from this tool look cleaner than basic online converters?',
      a: 'ToolsFlash runs an FFmpeg palettegen and paletteuse filtergraph with Lanczos scaling and Bayer dithering, computing a tailored color table for your exact clip instead of using a flat generic palette.',
    },
    {
      q: 'Should I choose Animated GIF or Animated WebP?',
      a: 'Choose GIF when you need universal support inside legacy email clients, chat tools, or GitHub READMEs. Choose Animated WebP for modern web pages where smaller size and smoother gradients matter.',
    },
    {
      q: 'Are my screen recordings uploaded to any server?',
      a: 'No. Once your browser loads the open-source FFmpeg WebAssembly core, all frame extraction, scaling, and palette generation happen strictly on your device.',
    },
    {
      q: 'Why is clip duration capped at 30 seconds and file size at 200 MB?',
      a: 'Palette calculation buffers decoded frames inside browser RAM. Capping clips at 30 seconds and source files at 200 MB (with a 50 MB mobile warning) keeps rendering reliable.',
    },
    {
      q: 'How can I make my exported GIF file smaller?',
      a: 'Trim the duration to the exact moment needed, lower frame rate to 8 or 10 FPS, and choose 320 px or 480 px width before rendering.',
    },
  ],
  related: ['gif-maker', 'compress-video', 'video-converter', 'mp4-to-mp3', 'resize-image'],
  keywords: [
    'video to gif',
    'mp4 to gif converter',
    'make gif from video',
    'video to animated webp',
    'browser gif maker',
  ],
};
