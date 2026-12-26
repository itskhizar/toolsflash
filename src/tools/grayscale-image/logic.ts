import { canvasToBlob, clamp, loadImageFromFile } from '@/lib/canvas-utils';

export type GrayscaleOutputFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export interface GrayscaleOptions {
  /** 0 to 100 */
  intensity: number;
  /** -50 to +50 */
  contrast: number;
  /** -50 to +50 */
  brightness: number;
  /** Apply warm vintage sepia toning */
  sepia: boolean;
}

/**
 * Pure RGBA pixel buffer transform using luminance weighting (0.299R + 0.587G + 0.114B),
 * intensity blend, brightness/contrast adjustment, and optional warm sepia tint.
 * Preserves alpha channel intact. Returns a new Uint8ClampedArray.
 */
export function applyGrayscaleToRgba(
  rgba: Uint8ClampedArray,
  opts: GrayscaleOptions
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(rgba.length);
  const t = clamp(opts.intensity, 0, 100) / 100;
  const brightOffset = clamp(opts.brightness, -50, 50) * 2.55;
  const cVal = clamp(opts.contrast, -50, 50) * 2.55;
  const contrastFactor = (259 * (cVal + 255)) / (255 * (259 - cVal));

  for (let i = 0; i < rgba.length; i += 4) {
    const r0 = rgba[i];
    const g0 = rgba[i + 1];
    const b0 = rgba[i + 2];
    const a0 = rgba[i + 3];

    const lum = 0.299 * r0 + 0.587 * g0 + 0.114 * b0;

    let r = r0 + (lum - r0) * t;
    let g = g0 + (lum - g0) * t;
    let b = b0 + (lum - b0) * t;

    if (opts.sepia) {
      const sr = r * 0.393 + g * 0.769 + b * 0.189;
      const sg = r * 0.349 + g * 0.686 + b * 0.168;
      const sb = r * 0.272 + g * 0.534 + b * 0.131;
      r = r + (sr - r) * 0.65;
      g = g + (sg - g) * 0.65;
      b = b + (sb - b) * 0.65;
    }

    r = contrastFactor * (r + brightOffset - 128) + 128;
    g = contrastFactor * (g + brightOffset - 128) + 128;
    b = contrastFactor * (b + brightOffset - 128) + 128;

    out[i] = clamp(Math.round(r), 0, 255);
    out[i + 1] = clamp(Math.round(g), 0, 255);
    out[i + 2] = clamp(Math.round(b), 0, 255);
    out[i + 3] = a0;
  }

  return out;
}

export function renderGrayscaleOnCanvas(
  img: HTMLImageElement,
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  opts: GrayscaleOptions,
  fillBg?: string
): void {
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Browser Canvas 2D context is unavailable.');

  ctx.clearRect(0, 0, width, height);
  if (fillBg) {
    ctx.fillStyle = fillBg;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(img, 0, 0, width, height);

  const imgData = ctx.getImageData(0, 0, width, height);
  const transformed = applyGrayscaleToRgba(imgData.data, opts);
  imgData.data.set(transformed);
  ctx.putImageData(imgData, 0, 0);
}

export async function exportGrayscaleImage(
  file: File,
  opts: GrayscaleOptions,
  format: GrayscaleOutputFormat,
  quality = 0.92
): Promise<{ blob: Blob; width: number; height: number }> {
  const loaded = await loadImageFromFile(file);
  try {
    const canvas = document.createElement('canvas');
    renderGrayscaleOnCanvas(
      loaded.img,
      canvas,
      loaded.width,
      loaded.height,
      opts,
      format === 'image/jpeg' ? '#ffffff' : undefined
    );
    const blob = await canvasToBlob(canvas, format, format === 'image/png' ? undefined : quality);
    return { blob, width: loaded.width, height: loaded.height };
  } finally {
    loaded.revoke();
  }
}
