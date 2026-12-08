import type { ToolConfig } from '@/lib/tool-types';

export const trimVideoConfig: ToolConfig = {
  slug: 'trim-video',
  name: 'Trim Video',
  category: 'video',
  status: 'planned',
  tier: 'free',
  source: 'registry',
  library: 'ffmpeg.wasm',
  applicationCategory: 'MultimediaApplication',
  privacyBadge: 'Media stays local — FFmpeg WASM loads once',
  seoTitle: 'Trim Video Online Free - Fast Cut & Re-Encode | ToolsFlash',
  seoDescription:
    'Cut or trim MP4, MOV, WebM, and MKV videos between exact start and end timestamps locally in your browser with instant stream copy or frame-accurate mode.',
  h1: 'Trim & Cut Video Online (Fast or Frame-Accurate)',
  intro:
    'Trim Video cuts away unwanted intros, pauses, or trailing footage between exact start and end timestamps right inside your browser.',
  shortDescription: 'Cut videos to exact start and end times with instant stream copy or re-encode.',
  icon: 'trim',
  howTo: [
    'Drop an MP4, MOV, WebM, or MKV clip into the workspace or click "Choose File".',
    'Scrub the built-in preview player or type exact Start Time and End Time timestamps (HH:MM:SS or seconds).',
    'Choose Fast Stream Copy for near-instant lossless cutting, or Accurate Re-encode for frame-exact boundaries.',
    'Click "Trim Video" to process locally, verify the clipped preview, and download your trimmed file.',
  ],
  whyUse: [
    'Offers instant stream-copy cutting (-c copy) that trims clips in seconds without re-encoding or losing a single bit of quality.',
    'Includes a frame-accurate H.264 re-encode toggle for moments when you need a cut on an exact split-second regardless of keyframes.',
    'Lets you grab Start and End timestamps directly from the video playhead so you do not have to guess seconds.',
    'Keeps personal clips, screen demos, and client footage completely private inside local browser memory.',
  ],
  tips: [
    'Use Fast Stream Copy first for trimming dead space off screen recordings—it finishes almost immediately and preserves original quality.',
    'Switch to Accurate Re-encode if a fast trim starts slightly early or shows a brief frozen frame at the beginning due to keyframe spacing.',
    'Use the "Set Start" and "Set End" buttons underneath the preview video while paused at your desired frame for quick precision.',
  ],
  privacyNote:
    'Your browser downloads the open-source FFmpeg WebAssembly engine (~30 MB) once and caches it locally, while your video clip stays 100% on your device with zero server uploads.',
  limitations: [
    'Clips over 50 MB display a mobile RAM warning, and files above 200 MB are blocked to protect browser tab stability.',
    'Fast Stream Copy snaps cuts to the nearest video keyframe, which can vary by 1 to 5 seconds depending on the source encoder.',
    'Accurate Re-encode outputs H.264/AAC MP4 and runs slower than stream copy because every output frame is re-encoded in WebAssembly.',
  ],
  faq: [
    {
      q: 'What is the difference between Fast Stream Copy and Accurate Re-encode?',
      a: 'Fast Stream Copy slices existing encoded packets without re-encoding, making it lossless and nearly instant, though cuts align to keyframes. Accurate Re-encode decodes and re-encodes frames for exact timestamp accuracy.',
    },
    {
      q: 'Are my videos uploaded to a server when I trim them?',
      a: 'No. Your browser loads the open-source FFmpeg WebAssembly runtime once, and all trimming happens strictly inside your device memory.',
    },
    {
      q: 'What timestamp formats can I type into Start Time and End Time?',
      a: 'You can enter plain seconds like 12.5, minutes and seconds like 01:15, or full HH:MM:SS timestamps such as 00:00:10.',
    },
    {
      q: 'Why is there a 50 MB mobile warning and a 200 MB file cap?',
      a: 'Because browser trimming loads the source file into local tab RAM, capping files at 200 MB prevents crashes on laptops and phones.',
    },
    {
      q: 'Does Fast Stream Copy reduce video resolution or audio quality?',
      a: 'No. Stream copy copies the original video and audio bitstreams unchanged into the trimmed container with zero generational loss.',
    },
  ],
  related: ['compress-video', 'video-converter', 'video-to-gif', 'mp4-to-mp3'],
  keywords: [
    'trim video online',
    'cut mp4 video browser',
    'lossless video trimmer',
    'clip video start end time',
    'ffmpeg trim video free',
  ],
};
