import { canvasToBlob, clamp, loadImageFromFile } from '@/lib/canvas-utils';

export type PixelateOutputFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export interface PixelateRegion {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Pure RGBA mosaic pixelator. Averages each (blockSize x blockSize) cell inside `region`
 * and fills every pixel in that block with the cell's mean RGBA value.
 * Returns a new Uint8ClampedArray leaving pixels outside `region` untouched.
 */
export function pixelateRgbaRegion(
  rgba: Uint8ClampedArray,
  imgW: number,
  imgH: number,
  region: PixelateRegion,
  blockSize: number
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(rgba);
  const w = Math.max(1, Math.floor(imgW));
  const h = Math.max(1, Math.floor(imgH));
  const step = clamp(Math.round(blockSize), 2, 128);

  const rx0 = clamp(Math.floor(region.x), 0, w);
  const ry0 = clamp(Math.floor(region.y), 0, h);
  const rx1 = clamp(Math.ceil(region.x + region.width), rx0, w);
  const ry1 = clamp(Math.ceil(region.y + region.height), ry0, h);

  if (rx1 <= rx0 || ry1 <= ry0) return out;

  for (let by = ry0; by < ry1; by += step) {
    const yEnd = Math.min(by + step, ry1);
    for (let bx = rx0; bx < rx1; bx += step) {
      const xEnd = Math.min(bx + step, rx1);
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let aSum = 0;
      let count = 0;

      for (let py = by; py < yEnd; py++) {
        for (let px = bx; px < xEnd; px++) {
          const idx = (py * w + px) * 4;
          rSum += rgba[idx];
          gSum += rgba[idx + 1];
          bSum += rgba[idx + 2];
          aSum += rgba[idx + 3];
          count += 1;
        }
      }

      if (count === 0) continue;
      const rAvg = Math.round(rSum / count);
      const gAvg = Math.round(gSum / count);
      const bAvg = Math.round(bSum / count);
      const aAvg = Math.round(aSum / count);

      for (let py = by; py < yEnd; py++) {
        for (let px = bx; px < xEnd; px++) {
          const idx = (py * w + px) * 4;
          out[idx] = rAvg;
          out[idx + 1] = gAvg;
          out[idx + 2] = bAvg;
          out[idx + 3] = aAvg;
        }
      }
    }
  }

  return out;
}

export function percentRegionToPixels(
  imgW: number,
  imgH: number,
  fullImage: boolean,
  pct: { x: number; y: number; w: number; h: number }
): PixelateRegion {
  if (fullImage) {
    return { x: 0, y: 0, width: imgW, height: imgH };
  }
  const x = Math.round((clamp(pct.x, 0, 99) / 100) * imgW);
  const y = Math.round((clamp(pct.y, 0, 99) / 100) * imgH);
  const width = Math.max(1, Math.min(imgW - x, Math.round((clamp(pct.w, 1, 100) / 100) * imgW)));
  const height = Math.max(1, Math.min(imgH - y, Math.round((clamp(pct.h, 1, 100) / 100) * imgH)));
  return { x, y, width, height };
}

export async function exportPixelatedImage(
  file: File,
  opts: {
    fullImage: boolean;
    pct: { x: number; y: number; w: number; h: number };
    blockSize: number;
    format: PixelateOutputFormat;
    quality: number;
  }
): Promise<{ blob: Blob; width: number; height: number }> {
  const loaded = await loadImageFromFile(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = loaded.width;
    canvas.height = loaded.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Browser Canvas 2D context is unavailable.');

    if (opts.format === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, loaded.width, loaded.height);
    }
    ctx.drawImage(loaded.img, 0, 0);

    const imgData = ctx.getImageData(0, 0, loaded.width, loaded.height);
    const region = percentRegionToPixels(loaded.width, loaded.height, opts.fullImage, opts.pct);
    const pixelated = pixelateRgbaRegion(
      imgData.data,
      loaded.width,
      loaded.height,
      region,
      opts.blockSize
    );
    imgData.data.set(pixelated);
    ctx.putImageData(imgData, 0, 0);

    const blob = await canvasToBlob(
      canvas,
      opts.format,
      opts.format === 'image/png' ? undefined : opts.quality
    );
    return { blob, width: loaded.width, height: loaded.height };
  } finally {
    loaded.revoke();
  }
}
