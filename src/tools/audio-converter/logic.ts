export type AudioOutputFormat = 'mp3' | 'wav' | 'ogg' | 'm4a' | 'aac';
export type AudioConvertBitrate = '96k' | '128k' | '192k' | '256k' | '320k';

export interface AudioFormatMeta {
  value: AudioOutputFormat;
  label: string;
  extension: string;
  mimeType: string;
  lossy: boolean;
  description: string;
}

export const AUDIO_OUTPUT_FORMATS: AudioFormatMeta[] = [
  {
    value: 'mp3',
    label: 'MP3',
    extension: 'mp3',
    mimeType: 'audio/mpeg',
    lossy: true,
    description: 'Universal compatibility everywhere (LAME)',
  },
  {
    value: 'wav',
    label: 'WAV',
    extension: 'wav',
    mimeType: 'audio/wav',
    lossy: false,
    description: 'Uncompressed 16-bit PCM for editing',
  },
  {
    value: 'ogg',
    label: 'OGG',
    extension: 'ogg',
    mimeType: 'audio/ogg',
    lossy: true,
    description: 'Open Vorbis audio for web & games',
  },
  {
    value: 'm4a',
    label: 'M4A',
    extension: 'm4a',
    mimeType: 'audio/mp4',
    lossy: true,
    description: 'AAC inside MP4 container (Apple & mobile)',
  },
  {
    value: 'aac',
    label: 'AAC',
    extension: 'aac',
    mimeType: 'audio/aac',
    lossy: true,
    description: 'Raw ADTS AAC audio stream',
  },
];

export const AUDIO_BITRATE_OPTIONS: AudioConvertBitrate[] = ['96k', '128k', '192k', '256k', '320k'];

export function getAudioFormatMeta(format: AudioOutputFormat): AudioFormatMeta {
  return AUDIO_OUTPUT_FORMATS.find((f) => f.value === format) ?? AUDIO_OUTPUT_FORMATS[0];
}

/**
 * Builds deterministic FFmpeg CLI arguments for audio-to-audio transcoding.
 */
export function buildAudioConvertArgs(
  inPath: string,
  outPath: string,
  format: AudioOutputFormat = 'mp3',
  bitrate: AudioConvertBitrate = '192k'
): string[] {
  if (!inPath.trim() || !outPath.trim()) {
    throw new Error('Input and output file paths are required.');
  }

  switch (format) {
    case 'wav':
      return ['-i', inPath, '-vn', '-c:a', 'pcm_s16le', '-ar', '44100', outPath];
    case 'ogg':
      return ['-i', inPath, '-vn', '-c:a', 'libvorbis', '-b:a', bitrate, outPath];
    case 'm4a':
      return ['-i', inPath, '-vn', '-c:a', 'aac', '-b:a', bitrate, '-movflags', '+faststart', outPath];
    case 'aac':
      return ['-i', inPath, '-vn', '-c:a', 'aac', '-b:a', bitrate, outPath];
    case 'mp3':
    default:
      return ['-i', inPath, '-vn', '-c:a', 'libmp3lame', '-b:a', bitrate, outPath];
  }
}
