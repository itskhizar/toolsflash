export type CompressVideoPreset = 'light' | 'balanced' | 'strong';
export type MaxVideoHeight = 'keep' | '1080' | '720' | '480';

export interface CompressPresetMeta {
  value: CompressVideoPreset;
  label: string;
  crf: number;
  audioBitrate: string;
  description: string;
}

export const COMPRESS_VIDEO_PRESETS: CompressPresetMeta[] = [
  {
    value: 'light',
    label: 'Light (CRF 24)',
    crf: 24,
    audioBitrate: '128k',
    description: 'High visual fidelity with moderate size reduction',
  },
  {
    value: 'balanced',
    label: 'Balanced (CRF 28)',
    crf: 28,
    audioBitrate: '96k',
    description: 'Best mix of sharp playback and compact file size',
  },
  {
    value: 'strong',
    label: 'Strong (CRF 33)',
    crf: 33,
    audioBitrate: '64k',
    description: 'Maximum shrinkage for strict email & chat limits',
  },
];

export const MAX_HEIGHT_OPTIONS: { value: MaxVideoHeight; label: string }[] = [
  { value: 'keep', label: 'Keep Original Resolution' },
  { value: '1080', label: 'Max 1080p (Full HD)' },
  { value: '720', label: 'Max 720p (HD — Recommended for sharing)' },
  { value: '480', label: 'Max 480p (Compact mobile size)' },
];

/**
 * Builds deterministic FFmpeg CLI arguments for H.264 CRF compression and optional downscaling.
 */
export function buildCompressVideoArgs(
  inPath: string,
  outPath: string,
  preset: CompressVideoPreset = 'balanced',
  maxHeight: MaxVideoHeight = 'keep'
): string[] {
  if (!inPath.trim() || !outPath.trim()) {
    throw new Error('Input and output file paths are required.');
  }

  const presetMeta =
    COMPRESS_VIDEO_PRESETS.find((p) => p.value === preset) ?? COMPRESS_VIDEO_PRESETS[1];

  const args: string[] = [
    '-i',
    inPath,
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    String(presetMeta.crf),
    '-pix_fmt',
    'yuv420p',
  ];

  if (maxHeight !== 'keep') {
    const heightNum = Number(maxHeight);
    args.push('-vf', `scale=-2:trunc(min(${heightNum}\\,ih)/2)*2`);
  }

  args.push('-c:a', 'aac', '-b:a', presetMeta.audioBitrate, '-movflags', '+faststart', outPath);
  return args;
}

export function calculateVideoSavings(
  originalBytes: number,
  compressedBytes: number
): { savedBytes: number; savedPercent: number } {
  if (originalBytes <= 0) {
    return { savedBytes: 0, savedPercent: 0 };
  }
  const savedBytes = originalBytes - compressedBytes;
  const savedPercent = Math.round((savedBytes / originalBytes) * 100);
  return { savedBytes, savedPercent };
}
