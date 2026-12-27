import type { ToolConfig } from '@/lib/tool-types';

export const mp4ToMp3Config: ToolConfig = {
  slug: 'mp4-to-mp3',
  name: 'MP4 to MP3',
  category: 'video',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'ffmpeg.wasm',
  applicationCategory: 'MultimediaApplication',
  privacyBadge: 'Media stays local — FFmpeg WASM loads once',
  seoTitle: 'MP4 to MP3 Converter Online Free - No Uploads | ToolsFlash',
  seoDescription:
    'Convert MP4, MOV, MKV, and WebM videos into crisp MP3 audio files at 128k to 320k bitrate locally in your browser using FFmpeg WebAssembly.',
  h1: 'MP4 to MP3 Audio Converter Online',
  intro:
    'MP4 to MP3 strips the video track and encodes the audio stream from MP4, MOV, MKV, or WebM clips into portable MP3 files right inside your browser.',
  shortDescription: 'Convert MP4, MOV, MKV, or WebM video files to MP3 locally.',
  icon: 'audio',
  howTo: [
    'Drag and drop an MP4, MOV, MKV, or WebM video file into the converter, or click "Choose File".',
    'Pick your preferred MP3 audio bitrate from 128 kbps (voice and lectures) up to 320 kbps (maximum stereo fidelity).',
    'Click "Convert to MP3" to decode the audio track locally with FFmpeg WebAssembly.',
    'Listen in the built-in audio player to verify playback, then click "Download MP3".',
  ],
  whyUse: [
    'Turns recorded lectures, interviews, voice memos, and meeting captures into lightweight audio files for offline listening.',
    'Keeps confidential board calls, classroom sessions, and personal recordings strictly on your device instead of remote cloud queues.',
    'Gives you full bitrate control (128k, 192k, 256k, or 320k) using the trusted LAME MP3 encoder.',
    'Works instantly across Windows, macOS, Linux, iOS, and Android browsers with zero registration or audio watermarks.',
  ],
  tips: [
    'Select 128 kbps for spoken interviews, webinars, or voice notes where smaller download size matters most.',
    'Choose 192 kbps or 256 kbps for music rehearsals and soundtracks to preserve crisp treble and stereo imaging.',
    'If a source video has no audio track at all, FFmpeg will stop and display an error rather than writing a silent file.',
  ],
  privacyNote:
    'Your browser downloads the open-source FFmpeg WebAssembly runtime (~30 MB) once and caches it locally, while your video and resulting MP3 stay 100% on your device with zero uploads.',
  limitations: [
    'Videos larger than 50 MB display a mobile RAM warning, and files above 200 MB are blocked to protect browser tab stability.',
    'Source clips must contain a readable audio stream; muted videos or DRM-protected containers cannot be converted.',
    'MP3 is a lossy format, so exporting at 320 kbps cannot restore detail already lost in a low-bitrate source clip.',
  ],
  faq: [
    {
      q: 'Are my MP4 files sent to a server to extract the MP3?',
      a: 'No. Your browser loads the open-source FFmpeg WebAssembly engine once, and all audio extraction runs locally inside your device memory.',
    },
    {
      q: 'What MP3 bitrate should I choose for voice versus music?',
      a: 'For speech, meetings, and podcasts, 128 kbps sounds clear and keeps files compact. For music or rich soundscapes, 192 kbps to 320 kbps preserves much finer audio detail.',
    },
    {
      q: 'Can I also convert MOV, MKV, or WebM videos with this tool?',
      a: 'Yes. Even though MP4 is the most common input, the converter also reads MOV, MKV, and WebM recordings cleanly and exports a standard 44.1 kHz MP3.',
    },
    {
      q: 'Why is there a 50 MB mobile warning and a 200 MB hard limit?',
      a: 'Browser tabs hold the input file and WebAssembly heap in memory at once. The 200 MB cap keeps desktop and mobile browsers from crashing mid-conversion.',
    },
    {
      q: 'Does converting MP4 to MP3 modify my original video file?',
      a: 'Never. Your original file remains untouched on your device; ToolsFlash simply generates a brand-new .mp3 download from a copy in browser memory.',
    },
  ],
  related: ['video-converter', 'compress-video', 'video-to-gif'],
  keywords: [
    'mp4 to mp3',
    'convert mp4 to mp3 online',
    'online video converter mp4 to mp3',
    'video to mp3 browser',
    'extract mp3 from mp4',
    'local mp4 to mp3',
  ],
};
