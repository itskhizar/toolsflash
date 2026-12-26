import { canvasToBlob, loadImageFromFile } from '@/lib/canvas-utils';
import { sanitizeFilename } from '@/lib/download';

export type AvifTargetFormat = 'image/jpeg' | 'image/png' | 'image/webp';

export interface AvifConvertedItem {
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
 * Pure filename builder producing a clean target filename from an .avif source name.
 */
export function buildAvifOutputName(name: string, ext: string): string {
  const cleanExt = ext.replace(/^\.+/, '').toLowerCase() || 'jpg';
  return `${sanitizeFilename(name, 'avif-image')}.${cleanExt}`;
}

export function extForAvifFormat(format: AvifTargetFormat): string {
  if (format === 'image/png') return 'png';
  if (format === 'image/webp') return 'webp';
  return 'jpg';
}

export async function convertAvifFile(
  file: File,
  format: AvifTargetFormat,
  quality = 0.9,
  bgColor = '#ffffff'
): Promise<AvifConvertedItem> {
  let loaded;
  try {
    loaded = await loadImageFromFile(file);
  } catch {
    throw new Error(
      `Your browser could not decode "${file.name}". AVIF conversion requires a modern browser with native AVIF support (Chrome 85+, Firefox 93+, Edge 121+, or Safari 16.4+).`
    );
  }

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
    const filename = buildAvifOutputName(file.name, extForAvifFormat(format));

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
