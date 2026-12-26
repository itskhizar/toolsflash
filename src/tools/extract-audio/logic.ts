export type ExtractAudioFormat = 'mp3' | 'wav' | 'ogg' | 'm4a';
export type ExtractAudioBitrate = '128k' | '192k' | '256k' | '320k';

export interface ExtractFormatMeta {
  value: ExtractAudioFormat;
  label: string;
  extension: string;
  mimeType: string;
  lossy: boolean;
  description: string;
}

export const EXTRACT_AUDIO_FORMATS: ExtractFormatMeta[] = [
  {
    value: 'mp3',
    label: 'MP3',
    extension: 'mp3',
    mimeType: 'audio/mpeg',
    lossy: true,
    description: 'Universal portable audio (LAME MP3)',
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
    description: 'Open-source Vorbis audio for web & games',
  },
  {
    value: 'm4a',
    label: 'M4A',
    extension: 'm4a',
    mimeType: 'audio/mp4',
    lossy: true,
    description: 'Efficient AAC audio for Apple & mobile',
  },
];

export const EXTRACT_BITRATES: ExtractAudioBitrate[] = ['128k', '192k', '256k', '320k'];

export function getExtractFormatMeta(format: ExtractAudioFormat): ExtractFormatMeta {
  return EXTRACT_AUDIO_FORMATS.find((f) => f.value === format) ?? EXTRACT_AUDIO_FORMATS[0];
}

/**
 * Builds deterministic FFmpeg CLI arguments for extracting audio into MP3, WAV, OGG, or M4A.
 */
export function buildExtractAudioArgs(
  inPath: string,
  outPath: string,
  format: ExtractAudioFormat = 'mp3',
  bitrate: ExtractAudioBitrate = '192k'
): string[] {
  if (!inPath.trim() || !outPath.trim()) {
    throw new Error('Input and output file paths are required.');
  }

  switch (format) {
    case 'wav':
      return ['-i', inPath, '-vn', '-c:a', 'pcm_s16le', '-ar', '44100', '-ac', '2', outPath];
    case 'ogg':
      return ['-i', inPath, '-vn', '-c:a', 'libvorbis', '-b:a', bitrate, outPath];
    case 'm4a':
      return ['-i', inPath, '-vn', '-c:a', 'aac', '-b:a', bitrate, '-movflags', '+faststart', outPath];
    case 'mp3':
    default:
      return ['-i', inPath, '-vn', '-c:a', 'libmp3lame', '-b:a', bitrate, outPath];
  }
}
