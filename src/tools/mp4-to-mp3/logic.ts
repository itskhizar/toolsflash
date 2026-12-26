export type Mp3Bitrate = '128k' | '192k' | '256k' | '320k';

export interface Mp3BitrateOption {
  value: Mp3Bitrate;
  label: string;
  description: string;
}

export const MP3_BITRATE_OPTIONS: Mp3BitrateOption[] = [
  { value: '128k', label: '128 kbps', description: 'Compact — great for voice, lectures & podcasts' },
  { value: '192k', label: '192 kbps', description: 'Balanced — recommended everyday audio quality' },
  { value: '256k', label: '256 kbps', description: 'High — crisp stereo music & soundtracks' },
  { value: '320k', label: '320 kbps', description: 'Maximum — highest standard MP3 fidelity' },
];

/**
 * Builds FFmpeg CLI arguments to extract and encode an MP3 audio track using libmp3lame.
 */
export function buildMp4ToMp3Args(
  inPath: string,
  outPath: string,
  bitrate: Mp3Bitrate = '192k'
): string[] {
  if (!inPath.trim() || !outPath.trim()) {
    throw new Error('Input and output file paths are required.');
  }

  return [
    '-i',
    inPath,
    '-vn',
    '-c:a',
    'libmp3lame',
    '-b:a',
    bitrate,
    '-ar',
    '44100',
    outPath,
  ];
}
