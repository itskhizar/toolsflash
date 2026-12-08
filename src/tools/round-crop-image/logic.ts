import { canvasToBlob, clamp, loadImageFromFile } from '@/lib/canvas-utils';

export type RoundCropMode = 'circle' | 'rounded-rect';
export type RoundCropFormat = 'image/png' | 'image/webp';

export interface SquareCropRect {
  x: number;
  y: number;
  size: number;
}

export interface RoundCropOptions {
  mode: RoundCropMode;
  /** Corner radius percentage (0..50) for rounded-rect mode */
  radiusPercent: number;
  ringEnabled: boolean;
  ringColor: string;
  ringWidth: number;
}

/**
 * Pure helper returning the centered square crop region inside (w, h).
 */
export function computeSquareCenterCrop(w: number, h: number): SquareCropRect {
  const safeW = Math.max(1, Math.floor(w));
  const safeH = Math.max(1, Math.floor(h));
  const size = Math.min(safeW, safeH);
  const x = Math.floor((safeW - size) / 2);
  const y = Math.floor((safeH - size) / 2);
  return { x, y, size };
}

function traceRoundedPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = clamp(r, 0, Math.min(w, h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function renderRoundCropToCanvas(
  img: HTMLImageElement,
  srcW: number,
  srcH: number,
  canvas: HTMLCanvasElement,
  opts: RoundCropOptions,
  scale = 1
): { width: number; height: number } {
  const isCircle = opts.mode === 'circle';
  const sq = computeSquareCenterCrop(srcW, srcH);

  const outFullW = isCircle ? sq.size : srcW;
  const outFullH = isCircle ? sq.size : srcH;

  const drawW = Math.max(1, Math.round(outFullW * scale));
  const drawH = Math.max(1, Math.round(outFullH * scale));
  const strokeW = opts.ringEnabled ? Math.max(1, Math.round(opts.ringWidth * scale)) : 0;

  canvas.width = drawW;
  canvas.height = drawH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Browser Canvas 2D context is unavailable.');

  ctx.clearRect(0, 0, drawW, drawH);

  const inset = strokeW / 2;
  const radiusPx = isCircle
    ? Math.min(drawW, drawH) / 2 - inset
    : (clamp(opts.radiusPercent, 0, 50) / 100) * Math.min(drawW, drawH);

  ctx.save();
  if (isCircle) {
    ctx.beginPath();
    ctx.arc(drawW / 2, drawH / 2, Math.max(1, Math.min(drawW, drawH) / 2 - inset), 0, Math.PI * 2);
    ctx.closePath();
  } else {
    traceRoundedPath(ctx, inset, inset, drawW - strokeW, drawH - strokeW, radiusPx);
  }
  ctx.clip();

  if (isCircle) {
    ctx.drawImage(img, sq.x, sq.y, sq.size, sq.size, 0, 0, drawW, drawH);
  } else {
    ctx.drawImage(img, 0, 0, srcW, srcH, 0, 0, drawW, drawH);
  }
  ctx.restore();

  if (opts.ringEnabled && strokeW > 0) {
    ctx.save();
    ctx.strokeStyle = opts.ringColor;
    ctx.lineWidth = strokeW;
    if (isCircle) {
      ctx.beginPath();
      ctx.arc(drawW / 2, drawH / 2, Math.max(1, Math.min(drawW, drawH) / 2 - inset), 0, Math.PI * 2);
      ctx.stroke();
    } else {
      traceRoundedPath(ctx, inset, inset, drawW - strokeW, drawH - strokeW, radiusPx);
      ctx.stroke();
    }
    ctx.restore();
  }

  return { width: outFullW, height: outFullH };
}

export async function exportRoundCropImage(
  file: File,
  opts: RoundCropOptions,
  format: RoundCropFormat,
  quality = 0.92
): Promise<{ blob: Blob; width: number; height: number }> {
  const loaded = await loadImageFromFile(file);
  try {
    const canvas = document.createElement('canvas');
    const dims = renderRoundCropToCanvas(loaded.img, loaded.width, loaded.height, canvas, opts, 1);
    const blob = await canvasToBlob(canvas, format, format === 'image/png' ? undefined : quality);
    return { blob, width: dims.width, height: dims.height };
  } finally {
    loaded.revoke();
  }
}
