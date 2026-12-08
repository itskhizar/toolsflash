import type { ToolConfig } from '@/lib/tool-types';

export const audioConverterConfig: ToolConfig = {
  slug: 'audio-converter',
  name: 'Audio Converter',
  category: 'video',
  status: 'planned',
  tier: 'free',
  source: 'registry',
  library: 'ffmpeg.wasm',
  applicationCategory: 'MultimediaApplication',
  privacyBadge: 'Media stays local — FFmpeg WASM loads once',
  seoTitle: 'Audio Converter Free - MP3, WAV, OGG, M4A, AAC | ToolsFlash',
  seoDescription:
    'Convert M4A, AAC, OGG, WAV, MP3, and FLAC audio files into MP3, WAV, OGG, M4A, or AAC locally in your browser with custom bitrate settings.',
  h1: 'Online Audio Converter (MP3, WAV, OGG, M4A, AAC)',
  intro:
    'Audio Converter transcodes M4A, AAC, OGG, WAV, MP3, and FLAC tracks between MP3, WAV, OGG, M4A, and AAC formats right inside your browser.',
  shortDescription: 'Convert M4A, FLAC, WAV, OGG, AAC, and MP3 audio files locally.',
  icon: 'audio',
  howTo: [
    'Drop an M4A, AAC, OGG, WAV, MP3, or FLAC audio file into the converter or click "Choose File".',
    'Select your desired output format: MP3, WAV (uncompressed PCM), OGG Vorbis, M4A, or raw AAC.',
    'Choose a target bitrate (96 kbps to 320 kbps) when exporting to a compressed format.',
    'Click "Convert Audio" to transcode locally with FFmpeg, listen in the preview player, and download.',
  ],
  whyUse: [
    'Turns iPhone Voice Memos (.m4a) or studio FLAC masters into universally playable MP3 files without installing desktop apps.',
    'Converts compressed tracks into uncompressed 16-bit WAV when audio editors, slide decks, or hardware samplers require PCM.',
    'Keeps private dictations, music demos, and client voiceovers completely on your local machine instead of uploading them.',
    'Gives straightforward bitrate selection from 96 kbps voice presets up to 320 kbps stereo music.',
  ],
  tips: [
    'Convert Apple M4A voice recordings to MP3 at 128 kbps when sharing transcripts or interviews with Windows or Android colleagues.',
    'Use WAV when importing audio into editing software so you avoid stacking multiple generations of lossy compression.',
    'Choose OGG Vorbis at 192 kbps for open-source web apps and indie game sound effects where royalty-free codecs matter.',
  ],
  privacyNote:
    'Your browser downloads the open-source FFmpeg WebAssembly engine (~30 MB) once and caches it locally, while your audio files stay 100% on your device with zero uploads.',
  limitations: [
    'Audio files over 50 MB show a mobile RAM warning, and files above 200 MB are blocked to protect browser tab memory.',
    'Converting from one lossy format (such as 128k MP3) to WAV or 320k MP3 increases file size without restoring previously discarded frequencies.',
    'DRM-protected tracks from subscription streaming stores cannot be decoded by open-source FFmpeg.',
  ],
  faq: [
    {
      q: 'Can I convert Apple Voice Memos (.m4a) to MP3 with this tool?',
      a: 'Yes. Drop your .m4a recording, pick MP3 as the output format, choose 128 kbps or 192 kbps, and download a universal MP3 seconds later.',
    },
    {
      q: 'Does Audio Converter upload my recordings to the cloud?',
      a: 'No. Your browser fetches the open-source FFmpeg WebAssembly runtime once, and all audio decoding and encoding stay completely local.',
    },
    {
      q: 'What is the difference between M4A and AAC output?',
      a: 'Both use the AAC audio codec. M4A wraps AAC inside a standard MP4 audio container with broad player compatibility, whereas .aac stores raw ADTS frames.',
    },
    {
      q: 'Why is there a 50 MB mobile warning and a 200 MB file limit?',
      a: 'Uncompressed WAV and long FLAC recordings consume significant browser tab RAM during decoding. The 200 MB limit prevents tabs from running out of memory.',
    },
    {
      q: 'Can I convert lossless FLAC files to WAV or 320 kbps MP3?',
      a: 'Yes. FLAC decodes cleanly in FFmpeg WebAssembly, letting you export uncompressed 16-bit WAV or high-bitrate 320 kbps MP3 locally.',
    },
  ],
  related: ['mp4-to-mp3', 'video-converter', 'compress-video'],
  keywords: [
    'audio converter online',
    'm4a to mp3 browser',
    'flac to mp3 converter',
    'wav to mp3 locally',
    'convert ogg to wav free',
  ],
};
