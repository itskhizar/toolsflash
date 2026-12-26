import { canvasToBlob, loadImageFromFile } from '@/lib/canvas-utils';
import { sanitizeFilename } from '@/lib/download';

export type TiffTargetFormat = 'image/jpeg' | 'image/png' | 'image/webp';

export interface TiffConvertedItem {
  id: string;
  originalName: string;
  originalSize: number;
  filename: string;
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
}

/**
 * Pure filename validator checking for .tif or .tiff extension.
 */
export function isTiffFilename(name: string): boolean {
  const lower = name.trim().toLowerCase();
  return lower.endsWith('.tif') || lower.endsWith('.tiff');
}

/**
 * Pure output filename builder replacing .tif/.tiff with the chosen target extension.
 */
export function buildTiffOutputName(name: string, ext: string): string {
  const cleanExt = ext.replace(/^\.+/, '').toLowerCase() || 'jpg';
  return `${sanitizeFilename(name, 'tiff-image')}.${cleanExt}`;
}

export function extForTiffFormat(format: TiffTargetFormat): string {
  if (format === 'image/png') return 'png';
  if (format === 'image/webp') return 'webp';
  return 'jpg';
}

export async function convertTiffFile(
  file: File,
  format: TiffTargetFormat,
  quality = 0.9,
  bgColor = '#ffffff'
): Promise<TiffConvertedItem> {
  // Uses shared loadImageFromFile which dynamically imports utif2 for .tif/.tiff
  const loaded = await loadImageFromFile(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = loaded.width;
    canvas.height = loaded.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Browser Canvas 2D context is unavailable.');

    if (format === 'image/jpeg') {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(loaded.img, 0, 0);

    const blob = await canvasToBlob(canvas, format, format === 'image/png' ? undefined : quality);
    const filename = buildTiffOutputName(file.name, extForTiffFormat(format));

    return {
      id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      originalName: file.name,
      originalSize: file.size,
      filename,
      blob,
      previewUrl: URL.createObjectURL(blob),
      width: loaded.width,
      height: loaded.height,
    };
  } finally {
    loaded.revoke();
  }
}
