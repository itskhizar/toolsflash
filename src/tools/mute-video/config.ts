import type { ToolConfig } from '@/lib/tool-types';

export const muteVideoConfig: ToolConfig = {
  slug: 'mute-video',
  name: 'Mute Video',
  category: 'video',
  status: 'planned',
  tier: 'free',
  source: 'registry',
  library: 'ffmpeg.wasm',
  applicationCategory: 'MultimediaApplication',
  privacyBadge: 'Media stays local — FFmpeg WASM loads once',
  seoTitle: 'Mute Video Online - Remove Audio Losslessly | ToolsFlash',
  seoDescription:
    'Remove audio from MP4, MOV, WebM, and MKV videos losslessly in seconds using FFmpeg stream copy directly in your browser. Zero quality loss, zero uploads.',
  h1: 'Mute Video Online (Remove Audio Losslessly)',
  intro:
    'Mute Video permanently strips the sound track from MP4, MOV, WebM, and MKV clips using lossless stream copy so video quality stays untouched.',
  shortDescription: 'Strip audio from videos losslessly in seconds with zero re-encoding.',
  icon: 'mute',
  howTo: [
    'Drop an MP4, MOV, WebM, or MKV video file into the workspace or click "Choose File".',
    'Confirm the filename and source size displayed in the summary panel.',
    'Click "Remove Audio Track" to remux the video stream without audio (-c:v copy -an) locally inside your browser.',
    'Play the muted preview to confirm complete silence, then click "Download Muted Video".',
  ],
  whyUse: [
    'Copies the video stream bit-for-bit (-c:v copy) instead of re-encoding, preserving 100% of original sharpness, frame rate, and color.',
    'Finishes almost instantaneously once FFmpeg WebAssembly is loaded because no pixel decoding or video compression is required.',
    'Eliminates accidental microphone hum, background chatter, or desk noise from screen recordings and product demos before sharing.',
    'Keeps unreleased clips and private camera recordings strictly inside your local browser memory.',
  ],
  tips: [
    'Mute screen captures before embedding them as autoplaying background loops on landing pages or documentation portals.',
    'Because stream copy keeps the original container format, your muted file also becomes slightly smaller by shedding the audio bitstream.',
    'If you also want to shrink the video file size after removing sound, follow up with Compress Video.',
  ],
  privacyNote:
    'Your browser downloads the open-source FFmpeg WebAssembly engine (~30 MB) once and caches it locally, while your video stays 100% on your device with zero uploads.',
  limitations: [
    'Files above 50 MB trigger a mobile RAM warning, and a 200 MB hard cap prevents browser tab memory crashes.',
    'Removing the audio track is permanent on the exported copy; keep your original file if you may need the original sound later.',
    'Corrupted containers or DRM-locked files cannot be remuxed cleanly by FFmpeg WebAssembly.',
  ],
  faq: [
    {
      q: 'Does muting a video reduce picture quality or resolution?',
      a: 'No. Mute Video runs FFmpeg with -c:v copy -an, which leaves every single video frame untouched while discarding only the audio stream.',
    },
    {
      q: 'Why is Mute Video so much faster than converting or compressing?',
      a: 'Because FFmpeg remuxes the existing encoded video stream straight into a new file instead of decoding and re-encoding pixels, making processing nearly instant.',
    },
    {
      q: 'Are my videos uploaded anywhere when I strip the audio?',
      a: 'Never. After your browser fetches the open-source FFmpeg WebAssembly core once, all remuxing runs completely inside local browser memory.',
    },
    {
      q: 'Why is there a 50 MB mobile warning and a 200 MB maximum file size?',
      a: 'Even lossless remuxing loads the full input and output files inside your browser tab RAM. The 200 MB cap keeps tabs stable on phones and laptops.',
    },
    {
      q: 'What happens if I upload a clip that is already silent?',
      a: 'FFmpeg still copies the video stream cleanly and outputs a valid muted container with no audio track attached.',
    },
  ],
  related: ['compress-video', 'video-converter', 'mp4-to-mp3', 'video-to-gif'],
  keywords: [
    'mute video online',
    'remove audio from video',
    'strip sound from mp4',
    'silent video lossless',
    'remove sound browser',
  ],
};
