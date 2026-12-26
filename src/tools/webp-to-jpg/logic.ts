import { canvasToBlob, loadImageFromFile } from '@/lib/canvas-utils';
import { sanitizeFilename } from '@/lib/download';

export type WebpTargetFormat = 'image/jpeg' | 'image/png';

export interface WebpConvertedItem {
  id: string;
  originalName: string;
  originalSize: number;
  filename: string;
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
  deltaBytes: number;
  deltaPercent: number;
}

/**
 * Pure filename builder replacing the source extension with `ext` cleanly.
 */
export function buildConvertedFilename(name: string, ext: string): string {
  const cleanExt = ext.replace(/^\.+/, '').toLowerCase() || 'jpg';
  return `${sanitizeFilename(name, 'converted-image')}.${cleanExt}`;
}

export async function convertWebpFile(
  file: File,
  format: WebpTargetFormat,
  quality: number,
  matteColor = '#ffffff'
): Promise<WebpConvertedItem> {
  const loaded = await loadImageFromFile(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = loaded.width;
    canvas.height = loaded.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Browser Canvas 2D context is unavailable.');

    if (format === 'image/jpeg') {
      ctx.fillStyle = matteColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(loaded.img, 0, 0);

    const blob = await canvasToBlob(canvas, format, format === 'image/png' ? undefined : quality);
    const ext = format === 'image/png' ? 'png' : 'jpg';
    const filename = buildConvertedFilename(file.name, ext);
    const deltaBytes = blob.size - file.size;
    const deltaPercent = file.size > 0 ? Math.round((deltaBytes / file.size) * 100) : 0;

    return {
      id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      originalName: file.name,
      originalSize: file.size,
      filename,
      blob,
      previewUrl: URL.createObjectURL(blob),
      width: loaded.width,
      height: loaded.height,
      deltaBytes,
      deltaPercent,
    };
  } finally {
    loaded.revoke();
  }
}
