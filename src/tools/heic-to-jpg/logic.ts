import { sanitizeFilename } from '@/lib/download';

export interface HeicConvertedItem {
  id: string;
  originalName: string;
  originalSize: number;
  filename: string;
  blob: Blob;
  previewUrl: string;
}

export async function convertHeicFileInBrowser(
  file: File,
  toType: 'image/jpeg' | 'image/png',
  quality: number
): Promise<HeicConvertedItem> {
  const heic2anyMod = await import('heic2any');
  const heic2any = heic2anyMod.default;
  const output = await heic2any({
    blob: file,
    toType,
    quality,
  });

  const blob = Array.isArray(output) ? output[0] : output;
  const ext = toType === 'image/png' ? 'png' : 'jpg';
  const filename = `${sanitizeFilename(file.name, 'iphone-photo')}.${ext}`;

  return {
    id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    originalName: file.name,
    originalSize: file.size,
    filename,
    blob,
    previewUrl: URL.createObjectURL(blob),
  };
}
