import { canvasToBlob, clamp, loadImageFromFile } from '@/lib/canvas-utils';

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type CropOutputFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export interface AspectPreset {
  id: string;
  label: string;
  ratio: number | null;
}

export const ASPECT_PRESETS: AspectPreset[] = [
  { id: 'free', label: 'Free', ratio: null },
  { id: '1:1', label: '1:1 Square', ratio: 1 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
  { id: '3:2', label: '3:2', ratio: 3 / 2 },
  { id: '9:16', label: '9:16', ratio: 9 / 16 },
];

/**
 * Computes the largest centered crop rectangle within (srcW, srcH)
 * matching the requested aspectRatio (width / height).
 * If aspectRatio is null or <= 0, returns the full image rectangle.
 */
export function computeCenteredCrop(
  srcW: number,
  srcH: number,
  aspectRatio: number | null
): CropRect {
  const safeW = Math.max(1, Math.floor(srcW));
  const safeH = Math.max(1, Math.floor(srcH));

  if (aspectRatio === null || !Number.isFinite(aspectRatio) || aspectRatio <= 0) {
    return { x: 0, y: 0, width: safeW, height: safeH };
  }

  const srcRatio = safeW / safeH;
  let width: number;
  let height: number;

  if (srcRatio > aspectRatio) {
    height = safeH;
    width = Math.max(1, Math.round(height * aspectRatio));
  } else {
    width = safeW;
    height = Math.max(1, Math.round(width / aspectRatio));
  }

  width = Math.min(safeW, width);
  height = Math.min(safeH, height);

  const x = Math.floor((safeW - width) / 2);
  const y = Math.floor((safeH - height) / 2);

  return { x, y, width, height };
}

/**
 * Clamps an arbitrary crop rectangle so it stays completely inside [0..srcW] x [0..srcH]
 * with at least a 1x1 pixel area.
 */
export function clampCropRect(rect: CropRect, srcW: number, srcH: number): CropRect {
  const safeSrcW = Math.max(1, Math.floor(srcW));
  const safeSrcH = Math.max(1, Math.floor(srcH));

  const x = clamp(Math.round(Number.isFinite(rect.x) ? rect.x : 0), 0, safeSrcW - 1);
  const y = clamp(Math.round(Number.isFinite(rect.y) ? rect.y : 0), 0, safeSrcH - 1);
  const width = clamp(Math.round(Number.isFinite(rect.width) ? rect.width : safeSrcW), 1, safeSrcW - x);
  const height = clamp(Math.round(Number.isFinite(rect.height) ? rect.height : safeSrcH), 1, safeSrcH - y);

  return { x, y, width, height };
}

export function extForCropFormat(format: CropOutputFormat): string {
  if (format === 'image/png') return 'png';
  if (format === 'image/webp') return 'webp';
  return 'jpg';
}

export async function cropImageInBrowser(
  file: File,
  rect: CropRect,
  format: CropOutputFormat,
  quality = 0.92
): Promise<Blob> {
  const loaded = await loadImageFromFile(file);
  try {
    const safeRect = clampCropRect(rect, loaded.width, loaded.height);
    const canvas = document.createElement('canvas');
    canvas.width = safeRect.width;
    canvas.height = safeRect.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Browser Canvas 2D context is unavailable.');

    if (format === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.drawImage(
      loaded.img,
      safeRect.x,
      safeRect.y,
      safeRect.width,
      safeRect.height,
      0,
      0,
      safeRect.width,
      safeRect.height
    );

    return await canvasToBlob(canvas, format, format === 'image/png' ? undefined : quality);
  } finally {
    loaded.revoke();
  }
}
