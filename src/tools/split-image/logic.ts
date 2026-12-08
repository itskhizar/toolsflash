import { canvasToBlob, clamp, loadImageFromFile } from '@/lib/canvas-utils';
import { sanitizeFilename } from '@/lib/download';

export type SplitOutputFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export interface GridTile {
  index: number;
  row: number; // 1-based
  col: number; // 1-based
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SlicedTileItem {
  tile: GridTile;
  filename: string;
  blob: Blob;
  previewUrl: string;
}

/**
 * Pure grid calculator dividing (w, h) into `rows x cols` contiguous integer tiles
 * covering every single pixel without gaps or overlap.
 */
export function computeGridTiles(
  w: number,
  h: number,
  rows: number,
  cols: number
): GridTile[] {
  const safeW = Math.max(1, Math.floor(w));
  const safeH = Math.max(1, Math.floor(h));
  const rCount = clamp(Math.round(rows), 1, 8);
  const cCount = clamp(Math.round(cols), 1, 8);

  const tiles: GridTile[] = [];
  let index = 0;

  for (let r = 0; r < rCount; r++) {
    const y0 = Math.round((r * safeH) / rCount);
    const y1 = Math.round(((r + 1) * safeH) / rCount);
    const tileH = Math.max(1, y1 - y0);

    for (let c = 0; c < cCount; c++) {
      const x0 = Math.round((c * safeW) / cCount);
      const x1 = Math.round(((c + 1) * safeW) / cCount);
      const tileW = Math.max(1, x1 - x0);

      tiles.push({
        index,
        row: r + 1,
        col: c + 1,
        x: x0,
        y: y0,
        width: tileW,
        height: tileH,
      });
      index += 1;
    }
  }

  return tiles;
}

export async function sliceImageIntoTiles(
  file: File,
  rows: number,
  cols: number,
  format: SplitOutputFormat,
  quality = 0.92
): Promise<SlicedTileItem[]> {
  const loaded = await loadImageFromFile(file);
  try {
    const tiles = computeGridTiles(loaded.width, loaded.height, rows, cols);
    const baseName = sanitizeFilename(file.name, 'tile');
    const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
    const results: SlicedTileItem[] = [];

    for (const tile of tiles) {
      const canvas = document.createElement('canvas');
      canvas.width = tile.width;
      canvas.height = tile.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Browser Canvas 2D context is unavailable.');

      if (format === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, tile.width, tile.height);
      }
      ctx.drawImage(
        loaded.img,
        tile.x,
        tile.y,
        tile.width,
        tile.height,
        0,
        0,
        tile.width,
        tile.height
      );

      const blob = await canvasToBlob(canvas, format, format === 'image/png' ? undefined : quality);
      results.push({
        tile,
        filename: `${baseName}-r${tile.row}-c${tile.col}.${ext}`,
        blob,
        previewUrl: URL.createObjectURL(blob),
      });
    }

    return results;
  } finally {
    loaded.revoke();
  }
}
