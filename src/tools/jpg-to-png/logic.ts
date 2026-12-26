import { canvasToBlob, loadImageFromFile } from '@/lib/canvas-utils';
import { sanitizeFilename } from '@/lib/download';

export interface JpgToPngItem {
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
 * Pure output filename builder generating a clean .png filename.
 */
export function buildPngOutputName(filename: string): string {
  return `${sanitizeFilename(filename, 'image')}.png`;
}

export async function convertJpgToPngFile(file: File): Promise<JpgToPngItem> {
  const loaded = await loadImageFromFile(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = loaded.width;
    canvas.height = loaded.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Browser Canvas 2D context is unavailable.');

    ctx.drawImage(loaded.img, 0, 0);
    const blob = await canvasToBlob(canvas, 'image/png');
    const filename = buildPngOutputName(file.name);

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
