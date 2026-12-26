import type { ToolConfig } from '@/lib/tool-types';

export const compressVideoConfig: ToolConfig = {
  slug: 'compress-video',
  name: 'Compress Video',
  category: 'video',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'ffmpeg.wasm',
  applicationCategory: 'MultimediaApplication',
  privacyBadge: 'Media stays local — FFmpeg WASM loads once',
  seoTitle: 'Compress Video Online Free - Reduce MP4 Size | ToolsFlash',
  seoDescription:
    'Shrink MP4, MOV, WebM, and MKV video file sizes locally in your browser using CRF compression presets and optional resolution scaling. Zero uploads.',
  h1: 'Compress Video Online (Reduce MP4 & MOV File Size)',
  intro:
    'Compress Video shrinks heavy MP4, MOV, WebM, and MKV clips using predictable H.264 CRF presets and optional resolution downscaling directly inside your browser.',
  shortDescription: 'Shrink MP4, MOV, WebM, and MKV video size locally with CRF presets.',
  icon: 'compress',
  howTo: [
    'Drop an MP4, MOV, WebM, or MKV clip into the compressor or click "Choose File".',
    'Select a CRF compression preset: Light (CRF 24), Balanced (CRF 28), or Strong (CRF 33).',
    'Optionally cap the maximum output height at 1080p, 720p, or 480p to save even more space on oversized recordings.',
    'Click "Compress Video" to re-encode locally, review exact original-versus-compressed byte savings, and download your smaller MP4.',
  ],
  whyUse: [
    'Makes smartphone videos and screen captures small enough for email attachments, support tickets, chat apps, and portal upload limits.',
    'Displays transparent original versus compressed sizes and exact percentage reduction immediately after encoding.',
    'Combines Constant Rate Factor (CRF) compression with optional resolution downscaling so visual clarity stays balanced.',
    'Processes private demos and personal recordings strictly on your device with zero cloud queues or file retention.',
  ],
  tips: [
    'Start with Balanced (CRF 28) and Keep Resolution for most screen recordings and camera clips; it typically trims 40% to 70% without obvious artifacts.',
    'Downscaling a 4K or 1080p phone video to 720p cuts file size dramatically while remaining sharp on laptops and mobile screens.',
    'If a clip is already heavily compressed, try Strong (CRF 33) paired with 720p or 480p scaling for meaningful extra reduction.',
  ],
  privacyNote:
    'Your browser downloads the open-source FFmpeg WebAssembly engine (~30 MB) once and caches it locally, while your video stays 100% on your device with zero uploads.',
  limitations: [
    'Clips over 50 MB display a mobile RAM warning, and a 200 MB hard limit protects your browser tab from crashing.',
    'Browser WebAssembly re-encoding runs single-threaded on your CPU, so compressing high-resolution clips takes longer than desktop software.',
    'Files already encoded at very low bitrates may not shrink further at Light (CRF 24) and can occasionally grow slightly.',
  ],
  faq: [
    {
      q: 'What does CRF mean in video compression?',
      a: 'Constant Rate Factor (CRF) controls perceptual quality for H.264 encoding. Lower numbers preserve more detail in larger files, while higher values like CRF 28 or CRF 33 produce smaller downloads.',
    },
    {
      q: 'Are my videos uploaded to ToolsFlash servers to be compressed?',
      a: 'No. Your browser loads the open-source FFmpeg WebAssembly core once, and every frame is re-encoded locally in your device memory.',
    },
    {
      q: 'Will lowering the max resolution shrink my file faster and smaller?',
      a: 'Yes. Capping a 1080p or 4K clip to 720p or 480p reduces the total pixels per frame, speeding up browser encoding and dramatically lowering the final MP4 file size.',
    },
    {
      q: 'Why can I not compress videos larger than 200 MB?',
      a: 'Web browsers limit per-tab memory. Showing a mobile warning past 50 MB and enforcing a 200 MB hard cap prevents out-of-memory errors while processing locally.',
    },
    {
      q: 'What output format does Compress Video produce?',
      a: 'It exports a universal H.264/AAC MP4 with fast-start streaming metadata so your compressed clip opens smoothly on every phone, browser, and desktop player.',
    },
  ],
  related: ['video-converter', 'mp4-to-mp3', 'video-to-gif', 'compress-image'],
  keywords: [
    'compress video online',
    'reduce mp4 file size',
    'shrink video browser',
    'video compressor free',
    'crf video compression',
  ],
};
