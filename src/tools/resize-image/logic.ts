export function calculateProportionalDimension(
  origWidth: number,
  origHeight: number,
  changedAxis: 'width' | 'height',
  newValue: number
): { width: number; height: number } {
  const safeVal = Math.max(1, Math.round(newValue));
  if (origWidth <= 0 || origHeight <= 0) return { width: safeVal, height: safeVal };
  if (changedAxis === 'width') {
    return {
      width: safeVal,
      height: Math.max(1, Math.round((safeVal / origWidth) * origHeight)),
    };
  }
  return {
    width: Math.max(1, Math.round((safeVal / origHeight) * origWidth)),
    height: safeVal,
  };
}

export async function resizeImageInBrowser(
  file: File,
  width: number,
  height: number,
  format: 'image/jpeg' | 'image/png' | 'image/webp',
  quality = 0.9
): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode image.'));
      el.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (format === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed to encode resized image.'))),
        format,
        format === 'image/png' ? undefined : quality
      );
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
