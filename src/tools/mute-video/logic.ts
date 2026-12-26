/**
 * Builds deterministic FFmpeg CLI arguments to strip audio losslessly via stream copy.
 */
export function buildMuteVideoArgs(inPath: string, outPath: string): string[] {
  if (!inPath.trim() || !outPath.trim()) {
    throw new Error('Input and output file paths are required.');
  }

  return ['-i', inPath, '-c:v', 'copy', '-an', outPath];
}
