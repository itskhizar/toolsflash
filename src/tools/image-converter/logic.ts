import { sanitizeFilename } from '@/lib/download';

export type TargetImageFormat = 'image/jpeg' | 'image/png' | 'image/webp';

export interface ConvertedImageItem {
  id: string;
  originalName: string;
  originalSize: number;
  filename: string;
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
}

export function extForFormat(format: TargetImageFormat): string {
  if (format === 'image/png') return 'png';
  if (format === 'image/webp') return 'webp';
  return 'jpg';
}

export async function convertImageFile(
  file: File,
  format: TargetImageFormat,
  quality: number,
  bgColor = '#ffffff'
): Promise<ConvertedImageItem> {
  const srcUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Could not decode "${file.name}".`));
      el.src = srcUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');

    if (format === 'image/jpeg') {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed to encode output image.'))),
        format,
        format === 'image/png' ? undefined : quality
      );
    });

    const ext = extForFormat(format);
    const filename = `${sanitizeFilename(file.name, 'image')}.${ext}`;
    return {
      id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      originalName: file.name,
      originalSize: file.size,
      filename,
      blob,
      previewUrl: URL.createObjectURL(blob),
      width: canvas.width,
      height: canvas.height,
    };
  } finally {
    URL.revokeObjectURL(srcUrl);
  }
}
