import type { ToolConfig } from '@/lib/tool-types';

export const videoConverterConfig: ToolConfig = {
  slug: 'video-converter',
  name: 'Video Converter',
  category: 'video',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'ffmpeg.wasm',
  applicationCategory: 'MultimediaApplication',
  privacyBadge: 'Media stays local — FFmpeg WASM loads once',
  seoTitle: 'Free Browser Video Converter — MP4, MOV, WebM | ToolsFlash',
  seoDescription:
    'Convert MOV, AVI, MKV, WebM, and MP4 videos locally in your browser with FFmpeg WebAssembly. Free H.264/AAC video converter with zero uploads.',
  h1: 'Free Browser Video Converter (MP4, WebM, MOV, MKV)',
  intro:
    'Video Converter transcodes MOV, AVI, MKV, WebM, and MP4 recordings into universally playable MP4, WebM, MOV, or MKV files directly inside your browser.',
  shortDescription: 'Convert MOV, AVI, MKV, WebM, and MP4 videos locally with FFmpeg.',
  icon: 'video',
  howTo: [
    'Drop a MOV, AVI, MKV, WebM, or MP4 video into the workspace or click "Choose File" to load a clip from your device.',
    'Choose your target container format: MP4 (H.264/AAC), WebM (VP8/Opus), MOV (QuickTime), or MKV (Matroska).',
    'Select a quality preset (High, Balanced, or Compact) depending on whether clarity or file size matters more.',
    'Click "Convert Video" to transcode locally in your browser, preview the output, and click "Download Converted Video".',
  ],
  whyUse: [
    'Fixes playback incompatibility when sharing iPhone MOV clips, screen recordings, or legacy AVI files across Windows, macOS, and web apps.',
    'Transcodes locally with H.264/AAC or VP8/Opus codecs so private recordings, client demos, and family videos never leave your device.',
    'Offers three transparent quality presets without hidden watermarks, account signups, or server wait queues.',
    'Streams fast-start metadata into MP4 and MOV outputs so web players begin playback immediately.',
  ],
  tips: [
    'Choose MP4 (H.264/AAC) with Balanced quality when you need maximum compatibility across phones, slide decks, and browsers.',
    'Pick WebM (VP8/Opus) when publishing lightweight looping clips or product demos directly on modern websites.',
    'If your converted video is still too large for email or chat limits, run it through Compress Video afterward to shrink the bitrate.',
  ],
  privacyNote:
    'Your browser downloads the open-source FFmpeg WebAssembly engine (~30 MB) once and caches it locally, while your video file stays 100% on your device with zero server uploads.',
  limitations: [
    'Files over 50 MB trigger a mobile performance warning, and a 200 MB hard cap protects your browser tab from running out of RAM.',
    'Single-threaded WebAssembly encoding runs slower than native desktop FFmpeg, especially for 4K footage or long VP8 WebM exports.',
    'DRM-encrypted videos or exotic proprietary camera codecs cannot be decoded inside standard browser FFmpeg builds.',
  ],
  faq: [
    {
      q: 'Are my videos uploaded to a remote server during conversion?',
      a: 'No. Your browser loads the open-source FFmpeg WebAssembly runtime once, and all decoding and encoding happen strictly in your local device memory.',
    },
    {
      q: 'Which output format works best on almost every phone and computer?',
      a: 'MP4 using H.264 video (yuv420p) and AAC audio is the most universal choice, playing natively in Chrome, Safari, Windows Media Player, QuickTime, and messaging apps.',
    },
    {
      q: 'Why does the first conversion take a few extra seconds to start?',
      a: 'On your first run, your browser fetches the ~30 MB FFmpeg WebAssembly core file. Subsequent conversions in the same session reuse the loaded engine right away.',
    },
    {
      q: 'Why is there a 200 MB file size limit?',
      a: 'Browser tabs allocate both the source video and converted output inside virtual memory. Enforcing a 200 MB ceiling and a 50 MB mobile warning prevents tab crashes.',
    },
    {
      q: 'Can I convert an iPhone MOV screen recording to MP4?',
      a: 'Yes. Select your .mov file, pick MP4 as the target format, and convert it to a standard H.264 MP4 that opens smoothly on Windows and Android devices.',
    },
    {
      q: 'Why does browser video conversion slow down on 4K or iPhone HEVC MOV files?',
      a: '4K HEVC clips demand heavy CPU decoding inside single-threaded WebAssembly memory. Keeping clips under 100 MB (or 50 MB on mobile) and selecting MP4 Balanced preset finishes reliably without exhausting browser RAM.',
    },
  ],
  related: ['compress-video', 'mp4-to-mp3', 'video-to-gif', 'compress-image'],
  keywords: [
    'free browser video converter',
    'video converter online no upload',
    'mov to mp4 converter',
    'avi to mp4',
    'mkv to mp4 browser',
    'webm converter free',
    'ffmpeg wasm video converter',
  ],
};
