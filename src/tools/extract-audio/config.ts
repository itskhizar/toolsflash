import type { ToolConfig } from '@/lib/tool-types';

export const extractAudioConfig: ToolConfig = {
  slug: 'extract-audio',
  name: 'Extract Audio from Video',
  category: 'video',
  status: 'planned',
  tier: 'free',
  source: 'registry',
  library: 'ffmpeg.wasm',
  applicationCategory: 'MultimediaApplication',
  privacyBadge: 'Media stays local — FFmpeg WASM loads once',
  seoTitle: 'Extract Audio from Video - MP3, WAV, OGG, M4A | ToolsFlash',
  seoDescription:
    'Separate audio tracks from MP4, MOV, MKV, AVI, or WebM videos into MP3, WAV, OGG, or M4A directly in your browser using FFmpeg WebAssembly.',
  h1: 'Extract Audio from Video Online (MP3, WAV, OGG, M4A)',
  intro:
    'Extract Audio pulls the sound track out of any local video file and saves it as MP3, uncompressed WAV, OGG Vorbis, or M4A right inside your browser.',
  shortDescription: 'Pull MP3, WAV, OGG, or M4A audio tracks from any video locally.',
  icon: 'audio',
  howTo: [
    'Drop an MP4, MOV, MKV, AVI, or WebM video file into the workspace or click "Choose File".',
    'Select your target audio format: MP3 for universal listening, WAV for editing, OGG for web/games, or M4A for Apple devices.',
    'Choose a bitrate (128k to 320k) for lossy formats, or keep full uncompressed 16-bit PCM for WAV.',
    'Click "Extract Audio" to run FFmpeg locally, preview the track in the player, and click download.',
  ],
  whyUse: [
    'Saves time when you need clean voiceovers, podcast clips, music cues, or lecture audio pulled from camera recordings.',
    'Supports four distinct export formats—MP3, WAV, OGG, and M4A—so your extracted file fits both everyday players and audio editors.',
    'Runs completely in local WebAssembly memory so private meetings and unpublished studio clips are never uploaded.',
    'Includes an instant audio preview right in the page so you can verify sync and clarity before saving.',
  ],
  tips: [
    'Export to WAV (16-bit PCM) if you plan to run noise reduction, slicing, or mastering in Audacity, Logic Pro, or Premiere.',
    'Pick M4A (AAC) or MP3 at 192 kbps when you want smaller audio tracks that play smoothly across smartphones and car stereos.',
    'Confirm your source clip actually includes sound before extracting, since muted screen recordings will halt FFmpeg with an error.',
  ],
  privacyNote:
    'Your browser downloads the open-source FFmpeg WebAssembly core (~30 MB) once and caches it locally, while your video and extracted audio file remain 100% on your device with zero uploads.',
  limitations: [
    'Videos over 50 MB show a mobile RAM warning, and files above 200 MB are blocked to protect browser tab stability.',
    'Extracts the primary default audio track; multi-language videos with secondary commentary streams require desktop FFmpeg stream mapping.',
    'Uncompressed WAV outputs can be roughly 10 MB per minute of stereo audio, which still counts toward browser memory limits.',
  ],
  faq: [
    {
      q: 'What is the difference between extracting to MP3, M4A, OGG, and WAV?',
      a: 'MP3, M4A (AAC), and OGG use lossy compression for small files, whereas WAV stores uncompressed 16-bit PCM samples ideal for sound editing and transcription pipelines.',
    },
    {
      q: 'Does Extract Audio upload my video file to a cloud server?',
      a: 'No. Your browser loads the open-source FFmpeg WebAssembly engine once, and your media bytes never leave your local device.',
    },
    {
      q: 'Why does the tool warn at 50 MB and cap source videos at 200 MB?',
      a: 'Browser tabs hold both the input video and extracted audio buffer in RAM. The 50 MB mobile alert and 200 MB ceiling prevent unexpected browser crashes.',
    },
    {
      q: 'Can I extract audio from an iPhone MOV video or screen recording?',
      a: 'Yes. Drop any standard MOV, MP4, MKV, AVI, or WebM clip with an audio track and pick your preferred output format.',
    },
    {
      q: 'Does extracting WAV improve the sound quality of a low-bitrate video?',
      a: 'No, WAV prevents additional compression loss during export and editing, though it cannot recover frequencies absent in the original recording.',
    },
  ],
  related: ['mp4-to-mp3', 'video-converter', 'compress-video'],
  keywords: [
    'extract audio from video',
    'rip audio from video locally',
    'video to wav online',
    'video to m4a browser',
    'separate audio track from video',
  ],
};
