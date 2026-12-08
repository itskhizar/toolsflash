import type { ToolConfig } from '@/lib/tool-types';

export const resizeVideoConfig: ToolConfig = {
  slug: 'resize-video',
  name: 'Resize Video',
  category: 'video',
  status: 'planned',
  tier: 'free',
  source: 'registry',
  library: 'ffmpeg.wasm',
  applicationCategory: 'MultimediaApplication',
  privacyBadge: 'Media stays local — FFmpeg WASM loads once',
  seoTitle: 'Resize Video Online - 1080p, 720p & 480p | ToolsFlash',
  seoDescription:
    'Scale MP4, MOV, WebM, and MKV videos to 1080p, 720p, 480p, 360p, or any custom even pixel width locally in your browser with aspect ratio locked.',
  h1: 'Resize Video Resolution Online (1080p, 720p, 480p, Custom)',
  intro:
    'Resize Video scales local MP4, MOV, WebM, and MKV footage to 1080p, 720p, 480p, 360p, or custom even widths while keeping exact aspect ratio.',
  shortDescription: 'Scale videos to 1080p, 720p, 480p, 360p, or custom width locally.',
  icon: 'image-resize',
  howTo: [
    'Drop an MP4, MOV, WebM, or MKV video file into the resizer or click "Choose File".',
    'Pick a standard preset (1080p, 720p, 480p, or 360p) or type a custom target pixel width.',
    'Click "Resize Video" to scale with FFmpeg while automatically keeping H.264-compatible even dimensions.',
    'Review the resized MP4 preview and click "Download Resized Video".',
  ],
  whyUse: [
    'Prevents distortion and encoder failures by locking aspect ratio and computing valid even heights via FFmpeg scale=W:-2.',
    'Downsizes bulky 4K smartphone clips or ultrawide monitor captures into tidy 1080p or 720p videos ready for slide decks and web embeds.',
    'Re-encodes cleanly to universal H.264/AAC MP4 with fast-start streaming metadata for instant browser playback.',
    'Runs strictly inside your browser tab so private footage and unreleased demos never touch a remote server.',
  ],
  tips: [
    'Choose 720p (1280 px wide) for crisp tutorials, bug reports, and email demos—it looks sharp on laptops while cutting pixel count in half compared to 1080p.',
    'When resizing vertical 9:16 portrait videos, enter a custom width such as 720 or 540 pixels rather than a landscape 1920 preset.',
    'Avoid upscaling small clips to 1920 px; scaling upward increases file size without adding genuine visual detail.',
  ],
  privacyNote:
    'Your browser downloads the open-source FFmpeg WebAssembly engine (~30 MB) once and caches it locally, while your video stays 100% on your device with zero uploads.',
  limitations: [
    'Videos larger than 50 MB show a mobile RAM warning, and files above 200 MB are blocked to protect browser tab stability.',
    'Target widths are automatically snapped to even numbers between 160 px and 3840 px because H.264 yuv420p requires divisible-by-2 dimensions.',
    'Single-threaded WebAssembly video scaling is CPU-intensive on long high-resolution footage compared to native GPU encoders.',
  ],
  faq: [
    {
      q: 'Why must resized video dimensions be even numbers?',
      a: 'Standard H.264 video uses 4:2:0 chroma subsampling (yuv420p), which stores color blocks across 2x2 pixel groups. Using scale=W:-2 guarantees both width and height are valid even integers.',
    },
    {
      q: 'Will resizing stretch or crop my video?',
      a: 'No. FFmpeg computes the matching proportional height automatically from your target width, preserving the exact original aspect ratio without cropping or black bars.',
    },
    {
      q: 'Are my videos uploaded to ToolsFlash servers to change resolution?',
      a: 'No. Once your browser caches the open-source FFmpeg WebAssembly runtime, every frame is scaled and encoded strictly inside local memory.',
    },
    {
      q: 'Why is there a 50 MB mobile warning and a 200 MB hard file cap?',
      a: 'Browser tabs have strict RAM limits. Warning at 50 MB for mobile devices and capping input files at 200 MB prevents crashes during local encoding.',
    },
    {
      q: 'Can I resize a portrait phone recording without turning it sideways?',
      a: 'Yes. Pick a custom width such as 720 px or 480 px and FFmpeg automatically calculates the proportional portrait height.',
    },
  ],
  related: ['compress-video', 'video-converter', 'video-to-gif', 'resize-image'],
  keywords: [
    'resize video online',
    'change video resolution',
    'downscale video to 720p',
    'scale mp4 width browser',
    'video resizer free',
  ],
};
