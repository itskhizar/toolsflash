import { canvasToBlob, loadImageFromFile } from '@/lib/canvas-utils';

export type CombineDirection = 'horizontal' | 'vertical';
export type CombineAlignment = 'match' | 'center' | 'start';
export type CombineOutputFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export interface CombineInputDim {
  width: number;
  height: number;
}

export interface CombinedItemPlacement {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CombinedLayout {
  canvasWidth: number;
  canvasHeight: number;
  placements: CombinedItemPlacement[];
}

/**
 * Pure layout calculator for horizontal or vertical multi-image stitching.
 * When matchSize is true, every image scales proportionally to match the max cross-axis dimension.
 * When matchSize is false, items keep natural dimensions aligned by `alignment` ('center' | 'start').
 */
export function computeCombinedLayout(
  items: CombineInputDim[],
  direction: CombineDirection,
  gap: number,
  matchSize: boolean,
  alignment: Exclude<CombineAlignment, 'match'> = 'center'
): CombinedLayout {
  if (items.length === 0) {
    return { canvasWidth: 0, canvasHeight: 0, placements: [] };
  }

  const safeGap = Math.max(0, Math.round(gap));
  const safeItems = items.map((item) => ({
    width: Math.max(1, Math.round(item.width)),
    height: Math.max(1, Math.round(item.height)),
  }));

  const placements: CombinedItemPlacement[] = [];

  if (direction === 'horizontal') {
    const targetH = Math.max(...safeItems.map((it) => it.height));
    let cursorX = 0;

    for (let i = 0; i < safeItems.length; i++) {
      const it = safeItems[i];
      const drawH = matchSize ? targetH : it.height;
      const drawW = matchSize ? Math.max(1, Math.round((it.width / it.height) * targetH)) : it.width;
      const y = matchSize || alignment === 'start' ? 0 : Math.floor((targetH - drawH) / 2);

      placements.push({ x: cursorX, y, width: drawW, height: drawH });
      cursorX += drawW + (i < safeItems.length - 1 ? safeGap : 0);
    }

    return {
      canvasWidth: cursorX,
      canvasHeight: targetH,
      placements,
    };
  }

  // Vertical stitching
  const targetW = Math.max(...safeItems.map((it) => it.width));
  let cursorY = 0;

  for (let i = 0; i < safeItems.length; i++) {
    const it = safeItems[i];
    const drawW = matchSize ? targetW : it.width;
    const drawH = matchSize ? Math.max(1, Math.round((it.height / it.width) * targetW)) : it.height;
    const x = matchSize || alignment === 'start' ? 0 : Math.floor((targetW - drawW) / 2);

    placements.push({ x, y: cursorY, width: drawW, height: drawH });
    cursorY += drawH + (i < safeItems.length - 1 ? safeGap : 0);
  }

  return {
    canvasWidth: targetW,
    canvasHeight: cursorY,
    placements,
  };
}

export async function renderCombinedImages(
  files: File[],
  options: {
    direction: CombineDirection;
    gap: number;
    bgColor: string;
    alignment: CombineAlignment;
    format: CombineOutputFormat;
    quality: number;
  }
): Promise<{ blob: Blob; width: number; height: number }> {
  if (files.length < 2) {
    throw new Error('Please add at least 2 images to combine.');
  }

  const loadedList = await Promise.all(files.map((f) => loadImageFromFile(f)));
  try {
    const dims = loadedList.map((l) => ({ width: l.width, height: l.height }));
    const matchSize = options.alignment === 'match';
    const fallbackAlign = options.alignment === 'start' ? 'start' : 'center';
    const layout = computeCombinedLayout(
      dims,
      options.direction,
      options.gap,
      matchSize,
      fallbackAlign
    );

    const canvas = document.createElement('canvas');
    canvas.width = layout.canvasWidth;
    canvas.height = layout.canvasHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Browser Canvas 2D context is unavailable.');

    ctx.fillStyle = options.bgColor;
    ctx.fillRect(0, 0, layout.canvasWidth, layout.canvasHeight);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    for (let i = 0; i < loadedList.length; i++) {
      const p = layout.placements[i];
      ctx.drawImage(loadedList[i].img, p.x, p.y, p.width, p.height);
    }

    const blob = await canvasToBlob(
      canvas,
      options.format,
      options.format === 'image/png' ? undefined : options.quality
    );
    return { blob, width: layout.canvasWidth, height: layout.canvasHeight };
  } finally {
    loadedList.forEach((l) => l.revoke());
  }
}
