export type Mp4ToWavFormat = 'wav' | 'ogg';
export type WavSampleRate = 44100 | 48000;
export type AudioChannels = 1 | 2;

export const SAMPLE_RATE_OPTIONS: { value: WavSampleRate; label: string; detail: string }[] = [
  { value: 44100, label: '44.1 kHz', detail: 'CD & music standard' },
  { value: 48000, label: '48 kHz', detail: 'Video & broadcast editing standard' },
];

export const CHANNEL_OPTIONS: { value: AudioChannels; label: string; detail: string }[] = [
  { value: 2, label: 'Stereo (2 ch)', detail: 'Preserves left & right channels' },
  { value: 1, label: 'Mono (1 ch)', detail: 'Half size — ideal for speech & voice' },
];

/**
 * Builds deterministic FFmpeg CLI arguments for exporting 16-bit PCM WAV or OGG Vorbis from video.
 */
export function buildMp4ToWavArgs(
  inPath: string,
  outPath: string,
  format: Mp4ToWavFormat = 'wav',
  sampleRate: WavSampleRate = 44100,
  channels: AudioChannels = 2
): string[] {
  if (!inPath.trim() || !outPath.trim()) {
    throw new Error('Input and output file paths are required.');
  }

  if (format === 'ogg') {
    return [
      '-i',
      inPath,
      '-vn',
      '-c:a',
      'libvorbis',
      '-q:a',
      '5',
      '-ar',
      String(sampleRate),
      '-ac',
      String(channels),
      outPath,
    ];
  }

  return [
    '-i',
    inPath,
    '-vn',
    '-c:a',
    'pcm_s16le',
    '-ar',
    String(sampleRate),
    '-ac',
    String(channels),
    outPath,
  ];
}
