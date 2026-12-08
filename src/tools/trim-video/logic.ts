import { formatSecondsToTimestamp } from '@/lib/ffmpeg-client';

/**
 * Builds deterministic FFmpeg CLI arguments for trimming a video between startSec and endSec.
 * Supports fast stream copy (`accurate = false`) and frame-accurate H.264 re-encode (`accurate = true`).
 */
export function buildTrimVideoArgs(
  inPath: string,
  outPath: string,
  startSec: number,
  endSec: number,
  accurate: boolean = false
): string[] {
  if (!inPath.trim() || !outPath.trim()) {
    throw new Error('Input and output file paths are required.');
  }
  if (!Number.isFinite(startSec) || startSec < 0) {
    throw new Error('Start time must be 0 or greater.');
  }
  if (!Number.isFinite(endSec) || endSec <= startSec) {
    throw new Error('End time must be greater than start time.');
  }

  const duration = Number((endSec - startSec).toFixed(3));
  const startStamp = formatSecondsToTimestamp(startSec);

  if (!accurate) {
    return [
      '-ss',
      startStamp,
      '-i',
      inPath,
      '-t',
      String(duration),
      '-c',
      'copy',
      '-avoid_negative_ts',
      'make_zero',
      outPath,
    ];
  }

  return [
    '-ss',
    startStamp,
    '-i',
    inPath,
    '-t',
    String(duration),
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '22',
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
