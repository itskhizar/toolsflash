import { canvasToBlob, clamp, loadImageFromFile } from '@/lib/canvas-utils';

export type BorderStyle = 'solid' | 'polaroid' | 'rounded';
export type BorderOutputFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export interface FramedCanvasSize {
  canvasWidth: number;
  canvasHeight: number;
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface FrameRenderOptions {
  style: BorderStyle;
  borderPx: number;
  borderColor: string;
  cornerRadius: number;
}

/**
 * Pure layout calculator for uniform solid, Polaroid (thicker bottom chin),
 * or rounded frame canvas dimensions.
 */
export function computeFramedCanvasSize(
  w: number,
  h: number,
  borderPx: number,
  style: BorderStyle
): FramedCanvasSize {
  const safeW = Math.max(1, Math.round(w));
  const safeH = Math.max(1, Math.round(h));
  const b = Math.max(0, Math.round(borderPx));

  const top = b;
  const right = b;
  const left = b;
  const bottom = style === 'polaroid' ? Math.round(b * 3.5) : b;

  return {
    canvasWidth: safeW + left + right,
    canvasHeight: safeH + top + bottom,
    top,
    right,
    bottom,
    left,
  };
}

function traceRoundedRect(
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

export function renderFramedImageToCanvas(
  img: HTMLImageElement,
  srcW: number,
  srcH: number,
  canvas: HTMLCanvasElement,
  opts: FrameRenderOptions,
  scale = 1,
  opaqueFallbackBg?: string
): FramedCanvasSize {
  const scaledW = Math.max(1, Math.round(srcW * scale));
  const scaledH = Math.max(1, Math.round(srcH * scale));
  const scaledBorder = Math.max(0, Math.round(opts.borderPx * scale));
  const scaledRadius = Math.max(0, Math.round(opts.cornerRadius * scale));

  const layout = computeFramedCanvasSize(scaledW, scaledH, scaledBorder, opts.style);
  canvas.width = layout.canvasWidth;
  canvas.height = layout.canvasHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Browser Canvas 2D context is unavailable.');

  ctx.clearRect(0, 0, layout.canvasWidth, layout.canvasHeight);
  if (opaqueFallbackBg) {
    ctx.fillStyle = opaqueFallbackBg;
    ctx.fillRect(0, 0, layout.canvasWidth, layout.canvasHeight);
  }

  ctx.save();
  if (opts.style === 'rounded' && scaledRadius > 0) {
    traceRoundedRect(ctx, 0, 0, layout.canvasWidth, layout.canvasHeight, scaledRadius);
    ctx.clip();
  }

  ctx.fillStyle = opts.borderColor;
  ctx.fillRect(0, 0, layout.canvasWidth, layout.canvasHeight);

  if (opts.style === 'rounded' && scaledRadius > 0) {
    const innerRadius = Math.max(0, scaledRadius - Math.round(scaledBorder * 0.4));
    ctx.save();
    traceRoundedRect(ctx, layout.left, layout.top, scaledW, scaledH, innerRadius);
    ctx.clip();
    ctx.drawImage(img, layout.left, layout.top, scaledW, scaledH);
    ctx.restore();
  } else {
    ctx.drawImage(img, layout.left, layout.top, scaledW, scaledH);
  }

  // Subtle hairline around inner photo for Polaroid look
  if (opts.style === 'polaroid') {
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
    ctx.lineWidth = Math.max(1, Math.round(scale));
    ctx.strokeRect(layout.left, layout.top, scaledW, scaledH);
  }

  ctx.restore();

  return computeFramedCanvasSize(srcW, srcH, opts.borderPx, opts.style);
}

export async function exportFramedImage(
  file: File,
  opts: FrameRenderOptions,
  format: BorderOutputFormat,
  quality = 0.92
): Promise<{ blob: Blob; width: number; height: number }> {
  const loaded = await loadImageFromFile(file);
  try {
    const canvas = document.createElement('canvas');
    const layout = renderFramedImageToCanvas(
      loaded.img,
      loaded.width,
      loaded.height,
      canvas,
      opts,
      1,
      format === 'image/jpeg' ? '#ffffff' : undefined
    );
    const blob = await canvasToBlob(canvas, format, format === 'image/png' ? undefined : quality);
    return { blob, width: layout.canvasWidth, height: layout.canvasHeight };
  } finally {
    loaded.revoke();
  }
}
