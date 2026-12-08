import type { ToolConfig } from '@/lib/tool-types';

export const mp4ToWavConfig: ToolConfig = {
  slug: 'mp4-to-wav',
  name: 'MP4 to WAV / OGG',
  category: 'video',
  status: 'planned',
  tier: 'free',
  source: 'registry',
  library: 'ffmpeg.wasm',
  applicationCategory: 'MultimediaApplication',
  privacyBadge: 'Media stays local — FFmpeg WASM loads once',
  seoTitle: 'MP4 to WAV & OGG Converter Online Free | ToolsFlash',
  seoDescription:
    'Convert MP4 and local videos into uncompressed 16-bit PCM WAV (44.1 kHz or 48 kHz, stereo or mono) or OGG Vorbis directly in your browser.',
  h1: 'MP4 to WAV (16-Bit PCM) & OGG Converter',
  intro:
    'MP4 to WAV extracts studio-ready uncompressed 16-bit PCM WAV or compact OGG Vorbis audio from MP4, MOV, MKV, and WebM videos in your browser.',
  shortDescription: 'Export 16-bit PCM WAV (44.1/48 kHz) or OGG Vorbis from MP4 locally.',
  icon: 'audio',
  howTo: [
    'Drop an MP4, MOV, MKV, or WebM video into the workspace or click "Choose File".',
    'Choose Uncompressed WAV (16-bit PCM) for editing workflows or OGG Vorbis for compact open-source web audio.',
    'Configure sample rate (44.1 kHz CD standard or 48 kHz video standard) and channels (Stereo or Mono).',
    'Click "Convert Video" to process locally in FFmpeg WebAssembly, audition the playback, and download.',
  ],
  whyUse: [
    'Produces editing-grade 16-bit PCM WAV files ready for DAWs, podcast editors, transcription engines, and sound design pipelines.',
    'Gives direct control over 44.1 kHz versus 48 kHz sample rates and stereo-to-mono downmixing without command-line flags.',
    'Offers OGG Vorbis alongside WAV when you need open-format audio at a fraction of PCM file size.',
    'Processes confidential interviews, recordings, and rehearsal videos strictly in local browser memory.',
  ],
  tips: [
    'Pick 48 kHz stereo WAV when syncing extracted dialogue back into video timelines like DaVinci Resolve, Final Cut, or Premiere.',
    'Choose Mono (1 channel) for voice-only interviews or speech transcription—it cuts uncompressed WAV file size directly in half.',
    'Switch to OGG Vorbis if your WAV export feels too large to attach in email or upload into a browser game engine.',
  ],
  privacyNote:
    'Your browser downloads the open-source FFmpeg WebAssembly engine (~30 MB) once and caches it locally, while your video and exported WAV or OGG stay 100% on your device with zero uploads.',
  limitations: [
    'Videos over 50 MB show a mobile RAM warning, and source files over 200 MB are blocked to protect browser tab memory.',
    'Uncompressed stereo WAV occupies roughly 10 MB per minute at 44.1 kHz, so long clips produce large local downloads.',
    'Source clips without an audio track or protected by DRM cannot be exported to WAV or OGG.',
  ],
  faq: [
    {
      q: 'Should I choose 44.1 kHz or 48 kHz for my WAV export?',
      a: 'Use 44.1 kHz for music distribution and standard audio players, or 48 kHz when bringing extracted audio back into video editing timelines.',
    },
    {
      q: 'Why does Mono cut a WAV file size exactly in half?',
      a: 'Uncompressed PCM WAV stores raw sample amplitudes per channel. Downmixing two stereo channels to one mono channel writes half as many samples per second.',
    },
    {
      q: 'Are my MP4 recordings sent to a remote server during WAV conversion?',
      a: 'No. Your browser loads the open-source FFmpeg WebAssembly core once, and all audio decoding and PCM encoding happen strictly on your device.',
    },
    {
      q: 'When should I pick OGG Vorbis instead of WAV?',
      a: 'Pick OGG Vorbis when you want royalty-free, compact audio for web applications or sharing, and pick WAV when you need uncompressed PCM for editing.',
    },
    {
      q: 'Why is there a 50 MB mobile warning and a 200 MB file cap?',
      a: 'Browser tabs must fit both the input video and uncompressed output inside local memory. The 200 MB cap keeps laptops and phones from crashing.',
    },
  ],
  related: ['mp4-to-mp3', 'video-converter', 'compress-video'],
  keywords: [
    'mp4 to wav',
    'convert mp4 to wav online',
    'mp4 to ogg vorbis',
    'video to 16-bit pcm wav',
    'extract wav from mp4 browser',
  ],
};
