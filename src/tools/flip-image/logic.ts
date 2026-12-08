import { canvasToBlob, loadImageFromFile } from '@/lib/canvas-utils';

export type RotationDegrees = 0 | 90 | 180 | 270;
export type FlipOutputFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export interface FlipTransformOptions {
  flipH: boolean;
  flipV: boolean;
  rotationDeg: number;
}

export function normalizeRotation(deg: number): RotationDegrees {
  const mod = ((Math.round(deg / 90) * 90) % 360 + 360) % 360;
  if (mod === 90 || mod === 180 || mod === 270) return mod;
  return 0;
}

/**
 * Pure helper computing output canvas dimensions after a 0/90/180/270-degree rotation.
 */
export function computeTransformedDimensions(
  w: number,
  h: number,
  rotationDeg: number
): { width: number; height: number } {
  const safeW = Math.max(1, Math.round(w));
  const safeH = Math.max(1, Math.round(h));
  const norm = normalizeRotation(rotationDeg);
  if (norm === 90 || norm === 270) {
    return { width: safeH, height: safeW };
  }
  return { width: safeW, height: safeH };
}

export function renderTransformedToCanvas(
  img: HTMLImageElement,
  srcW: number,
  srcH: number,
  canvas: HTMLCanvasElement,
  opts: FlipTransformOptions,
  targetW: number,
  targetH: number,
  fillBg?: string
): void {
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Browser Canvas 2D context is unavailable.');

  ctx.clearRect(0, 0, targetW, targetH);
  if (fillBg) {
    ctx.fillStyle = fillBg;
    ctx.fillRect(0, 0, targetW, targetH);
  }

  const norm = normalizeRotation(opts.rotationDeg);
  const drawW = norm === 90 || norm === 270 ? targetH : targetW;
  const drawH = norm === 90 || norm === 270 ? targetW : targetH;

  ctx.save();
  ctx.translate(targetW / 2, targetH / 2);
  ctx.rotate((norm * Math.PI) / 180);
  ctx.scale(opts.flipH ? -1 : 1, opts.flipV ? -1 : 1);
  ctx.drawImage(img, 0, 0, srcW, srcH, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();
}

export async function exportTransformedImage(
  file: File,
  opts: FlipTransformOptions,
  format: FlipOutputFormat,
  quality = 0.92
): Promise<{ blob: Blob; width: number; height: number }> {
  const loaded = await loadImageFromFile(file);
  try {
    const dims = computeTransformedDimensions(loaded.width, loaded.height, opts.rotationDeg);
    const canvas = document.createElement('canvas');
    renderTransformedToCanvas(
      loaded.img,
      loaded.width,
      loaded.height,
      canvas,
      opts,
      dims.width,
      dims.height,
      format === 'image/jpeg' ? '#ffffff' : undefined
    );
    const blob = await canvasToBlob(canvas, format, format === 'image/png' ? undefined : quality);
    return { blob, width: dims.width, height: dims.height };
  } finally {
    loaded.revoke();
  }
}
