import { canvasToBlob, loadImageFromFile } from '@/lib/canvas-utils';
import { sanitizeFilename } from '@/lib/download';

export interface CompressionDelta {
  savedBytes: number;
  savedPercent: number;
  isSmaller: boolean;
}

export interface PngToJpgItem {
  id: string;
  originalName: string;
  originalSize: number;
  filename: string;
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
  delta: CompressionDelta;
}

/**
 * Pure byte-savings calculation comparing original PNG bytes to output JPG bytes.
 */
export function computeCompressionDelta(origBytes: number, outBytes: number): CompressionDelta {
  const safeOrig = Math.max(0, origBytes);
  const safeOut = Math.max(0, outBytes);
  const savedBytes = safeOrig - safeOut;
  const savedPercent = safeOrig > 0 ? Math.round((savedBytes / safeOrig) * 100) : 0;
  return {
    savedBytes,
    savedPercent,
    isSmaller: savedBytes > 0,
  };
}

export async function convertPngToJpgFile(
  file: File,
  quality: number,
  bgColor = '#ffffff'
): Promise<PngToJpgItem> {
  const loaded = await loadImageFromFile(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = loaded.width;
    canvas.height = loaded.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Browser Canvas 2D context is unavailable.');

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(loaded.img, 0, 0);

    const blob = await canvasToBlob(canvas, 'image/jpeg', quality);
    const filename = `${sanitizeFilename(file.name, 'image')}.jpg`;
    const delta = computeCompressionDelta(file.size, blob.size);

    return {
      id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      originalName: file.name,
      originalSize: file.size,
      filename,
      blob,
      previewUrl: URL.createObjectURL(blob),
      width: loaded.width,
      height: loaded.height,
      delta,
    };
  } finally {
    loaded.revoke();
  }
}
