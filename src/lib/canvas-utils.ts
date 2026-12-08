/**
 * Shared client-side HTML5 Canvas image helpers.
 * Runs 100% locally in the browser with clear error handling for corrupt files.
 */

export interface LoadedImage {
  img: HTMLImageElement;
  width: number;
  height: number;
  revoke: () => void;
}

export async function loadImageFromFile(file: File): Promise<LoadedImage> {
  if (file.size === 0) {
    throw new Error('The selected image file is empty (0 bytes).');
  }

  // Handle TIFF files via dynamic utif2 decoder
  const lower = file.name.toLowerCase();
  if (file.type === 'image/tiff' || lower.endsWith('.tif') || lower.endsWith('.tiff')) {
    const dataUrl = await decodeTiffFileToDataUrl(file);
    return loadImageFromSrc(dataUrl, () => {});
  }

  const objectUrl = URL.createObjectURL(file);
  return loadImageFromSrc(objectUrl, () => URL.revokeObjectURL(objectUrl));
}

export function loadImageFromSrc(src: string, revoke: () => void): Promise<LoadedImage> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      if (!img.naturalWidth || !img.naturalHeight) {
        revoke();
        reject(new Error('Could not read valid image dimensions. The file may be corrupted.'));
        return;
      }
      resolve({
        img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        revoke,
      });
    };
    img.onerror = () => {
      revoke();
      reject(
        new Error(
          'Your browser could not decode this image file. It may be corrupted or use an unsupported codec.'
        )
      );
    };
    img.src = src;
  });
}

export async function decodeTiffFileToDataUrl(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const UTIF = (await import('utif2')).default;
  const ifds = UTIF.decode(buffer);
  if (!ifds || ifds.length === 0) {
    throw new Error('Could not decode TIFF file. The file may be corrupted or unsupported.');
  }
  UTIF.decodeImage(buffer, ifds[0]);
  const rgba = UTIF.toRGBA8(ifds[0]);
  const width = ifds[0].width;
  const height = ifds[0].height;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Browser Canvas 2D context is unavailable.');
  const imageData = ctx.createImageData(width, height);
  imageData.data.set(rgba);
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality = 0.92
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(
            new Error(
              `Your browser could not encode ${mimeType}. Try selecting PNG or JPG as the output format.`
            )
          );
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
