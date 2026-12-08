export type GifOutputFormat = 'gif' | 'webp';
export type GifFps = 8 | 10 | 12 | 15;
export type GifWidth = 320 | 480 | 640;

export interface VideoToGifOptions {
  startSec: number;
  durationSec: number;
  fps: GifFps;
  width: GifWidth;
  format?: GifOutputFormat;
}

export const GIF_FPS_OPTIONS: GifFps[] = [8, 10, 12, 15];
export const GIF_WIDTH_OPTIONS: GifWidth[] = [320, 480, 640];
export const MAX_GIF_DURATION_SEC = 30;

/**
 * Builds deterministic FFmpeg CLI arguments for palette-optimized GIF or animated WebP output.
 */
export function buildVideoToGifArgs(
  inPath: string,
  outPath: string,
  opts: VideoToGifOptions
): string[] {
  if (!inPath.trim() || !outPath.trim()) {
    throw new Error('Input and output file paths are required.');
  }

  const start = Math.max(0, Number.isFinite(opts.startSec) ? opts.startSec : 0);
  const rawDuration = Number.isFinite(opts.durationSec) ? opts.durationSec : 5;
  const duration = Math.min(MAX_GIF_DURATION_SEC, Math.max(0.5, rawDuration));
  const fps = opts.fps;
  const width = opts.width;
  const format: GifOutputFormat = opts.format ?? 'gif';

  if (format === 'webp') {
    return [
      '-ss',
      String(Number(start.toFixed(2))),
      '-t',
      String(Number(duration.toFixed(2))),
      '-i',
      inPath,
      '-vf',
      `fps=${fps},scale=${width}:-1:flags=lanczos`,
      '-c:v',
      'libwebp',
      '-loop',
      '0',
      '-preset',
      'default',
      '-q:v',
      '75',
      '-an',
      outPath,
    ];
  }

  const filterGraph = `fps=${fps},scale=${width}:-1:flags=lanczos,split[s0][s1];[s0]palettegen=stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3`;

  return [
    '-ss',
    String(Number(start.toFixed(2))),
    '-t',
    String(Number(duration.toFixed(2))),
    '-i',
    inPath,
    '-vf',
    filterGraph,
    '-loop',
    '0',
    outPath,
  ];
}
