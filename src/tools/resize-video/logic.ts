export interface VideoWidthPreset {
  label: string;
  width: number;
  hint: string;
}

export const VIDEO_WIDTH_PRESETS: VideoWidthPreset[] = [
  { label: '1080p', width: 1920, hint: '1920 px wide (Full HD)' },
  { label: '720p', width: 1280, hint: '1280 px wide (HD)' },
  { label: '480p', width: 854, hint: '854 px wide (SD)' },
  { label: '360p', width: 640, hint: '640 px wide (Compact)' },
];

export const MIN_VIDEO_WIDTH = 160;
export const MAX_VIDEO_WIDTH = 3840;

/**
 * Clamps and snaps any requested pixel width to an H.264-compatible even integer.
 */
export function normalizeEvenWidth(targetWidth: number): number {
  if (!Number.isFinite(targetWidth) || targetWidth <= 0) {
    throw new Error('Target width must be a positive number of pixels.');
  }
  const clamped = Math.min(MAX_VIDEO_WIDTH, Math.max(MIN_VIDEO_WIDTH, Math.round(targetWidth)));
  return clamped % 2 === 0 ? clamped : clamped - 1;
}

/**
 * Builds deterministic FFmpeg CLI arguments for proportional resizing (`scale=W:-2`).
 */
export function buildResizeVideoArgs(
  inPath: string,
  outPath: string,
  targetWidth: number
): string[] {
  if (!inPath.trim() || !outPath.trim()) {
    throw new Error('Input and output file paths are required.');
  }

  const evenWidth = normalizeEvenWidth(targetWidth);

  return [
    '-i',
    inPath,
    '-vf',
    `scale=${evenWidth}:-2`,
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '23',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    '128k',
    '-movflags',
    '+faststart',
    outPath,
  ];
}
