export type OutputImageFormat = 'original' | 'image/jpeg' | 'image/webp' | 'image/png';

export interface CompressImageOptions {
  quality: number; // 0.1 to 1.0
  maxSizeMB: number;
  maxWidthOrHeight: number;
  outputFormat: OutputImageFormat;
}

export interface CompressionSavings {
  originalBytes: number;
  compressedBytes: number;
  savedBytes: number;
  savedPercent: number;
}

/**
 * Pure helper to calculate compression savings cleanly.
 */
export function calculateSavings(originalBytes: number, compressedBytes: number): CompressionSavings {
  const savedBytes = Math.max(0, originalBytes - compressedBytes);
  const savedPercent =
    originalBytes > 0 ? Math.round(((originalBytes - compressedBytes) / originalBytes) * 100) : 0;
  return {
    originalBytes,
    compressedBytes,
    savedBytes,
    savedPercent,
  };
}

/**
 * Resolves the right file extension for a given MIME type and original filename.
 */
export function getOutputExtension(format: OutputImageFormat, originalFilename: string): string {
  if (format === 'image/jpeg') return 'jpg';
  if (format === 'image/webp') return 'webp';
  if (format === 'image/png') return 'png';
  const match = originalFilename.toLowerCase().match(/\.([a-z0-9]+)$/);
  return match ? match[1] : 'jpg';
}

/**
 * Compresses an image File in a browser Web Worker using browser-image-compression.
 */
export async function compressImageFile(
  file: File,
  options: CompressImageOptions,
  onProgress?: (percent: number) => void
): Promise<File> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid JPEG, PNG, or WebP image.');
  }

  const targetType = options.outputFormat === 'original' ? file.type : options.outputFormat;

  const { default: imageCompression } = await import('browser-image-compression');
  const compressed = await imageCompression(file, {
    maxSizeMB: Math.max(0.05, options.maxSizeMB),
    maxWidthOrHeight: Math.max(100, options.maxWidthOrHeight),
    initialQuality: Math.min(1, Math.max(0.1, options.quality)),
    useWebWorker: true,
    fileType: targetType,
    onProgress: (p) => {
      if (onProgress) onProgress(p);
    },
  });

  return compressed;
}
