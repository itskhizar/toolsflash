import { canvasToBlob, loadImageFromFile } from '@/lib/canvas-utils';
import { sanitizeFilename } from '@/lib/download';

export type GifTargetFormat = 'image/png' | 'image/jpeg';

export interface GifConvertedItem {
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
 * Pure filename builder producing a clean .png or .jpg filename from a .gif input.
 */
export function buildGifOutputName(name: string, ext: string): string {
  const cleanExt = ext.replace(/^\.+/, '').toLowerCase() || 'png';
  return `${sanitizeFilename(name, 'gif-frame')}.${cleanExt}`;
}

export async function convertGifFile(
  file: File,
  format: GifTargetFormat,
  quality = 0.92,
  bgColor = '#ffffff'
): Promise<GifConvertedItem> {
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
    const ext = format === 'image/jpeg' ? 'jpg' : 'png';
    const filename = buildGifOutputName(file.name, ext);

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
