import { canvasToBlob, clamp, loadImageFromFile } from '@/lib/canvas-utils';

export type CollageLayoutId =
  | '2-side-by-side'
  | '2-stacked'
  | '3-columns'
  | '2x2-grid'
  | '1-left-2-right'
  | '3x2-grid';

export type CollageOutputFormat = 'image/png' | 'image/jpeg';

export interface CollageCell {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CollageLayoutPreset {
  id: CollageLayoutId;
  label: string;
  slotCount: number;
  defaultAspect: number; // width / height
}

export const COLLAGE_PRESETS: CollageLayoutPreset[] = [
  { id: '2-side-by-side', label: '2 Side-by-Side', slotCount: 2, defaultAspect: 16 / 9 },
  { id: '2-stacked', label: '2 Stacked', slotCount: 2, defaultAspect: 4 / 5 },
  { id: '3-columns', label: '3 Columns', slotCount: 3, defaultAspect: 3 / 2 },
  { id: '2x2-grid', label: '2×2 Grid', slotCount: 4, defaultAspect: 1 },
  { id: '1-left-2-right', label: '1 Left + 2 Right', slotCount: 3, defaultAspect: 4 / 3 },
  { id: '3x2-grid', label: '3×2 Grid (6 Photos)', slotCount: 6, defaultAspect: 3 / 2 },
];

/**
 * Pure cell geometry calculator for each collage template given canvas dimensions and gap px.
 * Includes outer padding equal to `gap` around the perimeter for clean framing.
 */
export function computeCollageCells(
  layout: CollageLayoutId,
  canvasW: number,
  canvasH: number,
  gap: number
): CollageCell[] {
  const W = Math.max(10, Math.round(canvasW));
  const H = Math.max(10, Math.round(canvasH));
  const g = clamp(Math.round(gap), 0, Math.floor(Math.min(W, H) / 6));

  if (layout === '2-side-by-side') {
    const cellW = Math.max(1, Math.floor((W - g * 3) / 2));
    const cellH = Math.max(1, H - g * 2);
    return [
      { x: g, y: g, width: cellW, height: cellH },
      { x: g * 2 + cellW, y: g, width: W - g * 3 - cellW, height: cellH },
    ];
  }

  if (layout === '2-stacked') {
    const cellW = Math.max(1, W - g * 2);
    const cellH = Math.max(1, Math.floor((H - g * 3) / 2));
    return [
      { x: g, y: g, width: cellW, height: cellH },
      { x: g, y: g * 2 + cellH, width: cellW, height: H - g * 3 - cellH },
    ];
  }

  if (layout === '3-columns') {
    const cellW = Math.max(1, Math.floor((W - g * 4) / 3));
    const cellH = Math.max(1, H - g * 2);
    const lastW = Math.max(1, W - g * 4 - cellW * 2);
    return [
      { x: g, y: g, width: cellW, height: cellH },
      { x: g * 2 + cellW, y: g, width: cellW, height: cellH },
      { x: g * 3 + cellW * 2, y: g, width: lastW, height: cellH },
    ];
  }

  if (layout === '1-left-2-right') {
    const leftW = Math.max(1, Math.floor((W - g * 3) * 0.55));
    const rightW = Math.max(1, W - g * 3 - leftW);
    const fullH = Math.max(1, H - g * 2);
    const halfH = Math.max(1, Math.floor((H - g * 3) / 2));
    const bottomH = Math.max(1, H - g * 3 - halfH);
    return [
      { x: g, y: g, width: leftW, height: fullH },
      { x: g * 2 + leftW, y: g, width: rightW, height: halfH },
      { x: g * 2 + leftW, y: g * 2 + halfH, width: rightW, height: bottomH },
    ];
  }

  if (layout === '2x2-grid') {
    const cellW = Math.max(1, Math.floor((W - g * 3) / 2));
    const cellH = Math.max(1, Math.floor((H - g * 3) / 2));
    const rightW = Math.max(1, W - g * 3 - cellW);
    const bottomH = Math.max(1, H - g * 3 - cellH);
    return [
      { x: g, y: g, width: cellW, height: cellH },
      { x: g * 2 + cellW, y: g, width: rightW, height: cellH },
      { x: g, y: g * 2 + cellH, width: cellW, height: bottomH },
      { x: g * 2 + cellW, y: g * 2 + cellH, width: rightW, height: bottomH },
    ];
  }

  // 3x2-grid (3 columns x 2 rows)
  const cellW = Math.max(1, Math.floor((W - g * 4) / 3));
  const lastW = Math.max(1, W - g * 4 - cellW * 2);
  const cellH = Math.max(1, Math.floor((H - g * 3) / 2));
  const bottomH = Math.max(1, H - g * 3 - cellH);
  return [
    { x: g, y: g, width: cellW, height: cellH },
    { x: g * 2 + cellW, y: g, width: cellW, height: cellH },
    { x: g * 3 + cellW * 2, y: g, width: lastW, height: cellH },
    { x: g, y: g * 2 + cellH, width: cellW, height: bottomH },
    { x: g * 2 + cellW, y: g * 2 + cellH, width: cellW, height: bottomH },
    { x: g * 3 + cellW * 2, y: g * 2 + cellH, width: lastW, height: bottomH },
  ];
}

function traceRoundedCell(
  ctx: CanvasRenderingContext2D,
  cell: CollageCell,
  radius: number
): void {
  const r = clamp(radius, 0, Math.min(cell.width, cell.height) / 2);
  ctx.beginPath();
  ctx.moveTo(cell.x + r, cell.y);
  ctx.arcTo(cell.x + cell.width, cell.y, cell.x + cell.width, cell.y + cell.height, r);
  ctx.arcTo(cell.x + cell.width, cell.y + cell.height, cell.x, cell.y + cell.height, r);
  ctx.arcTo(cell.x, cell.y + cell.height, cell.x, cell.y, r);
  ctx.arcTo(cell.x, cell.y, cell.x + cell.width, cell.y, r);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  srcW: number,
  srcH: number,
  cell: CollageCell
): void {
  const srcRatio = srcW / srcH;
  const dstRatio = cell.width / cell.height;
  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;

  if (srcRatio > dstRatio) {
    sw = srcH * dstRatio;
    sx = (srcW - sw) / 2;
  } else {
    sh = srcW / dstRatio;
    sy = (srcH - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, cell.x, cell.y, cell.width, cell.height);
}

export interface CollageRenderOptions {
  layout: CollageLayoutId;
  canvasW: number;
  canvasH: number;
  gap: number;
  borderRadius: number;
  bgColor: string;
}

export function renderCollageToCanvas(
  images: { img: HTMLImageElement; width: number; height: number }[],
  canvas: HTMLCanvasElement,
  opts: CollageRenderOptions
): void {
  canvas.width = opts.canvasW;
  canvas.height = opts.canvasH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Browser Canvas 2D context is unavailable.');

  ctx.fillStyle = opts.bgColor;
  ctx.fillRect(0, 0, opts.canvasW, opts.canvasH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const cells = computeCollageCells(opts.layout, opts.canvasW, opts.canvasH, opts.gap);
  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    const source = images[i];
    ctx.save();
    traceRoundedCell(ctx, cell, opts.borderRadius);
    ctx.clip();
    if (source) {
      drawCoverImage(ctx, source.img, source.width, source.height, cell);
    } else {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
      ctx.fillRect(cell.x, cell.y, cell.width, cell.height);
    }
    ctx.restore();
  }
}

export async function exportCollageImage(
  files: File[],
  opts: CollageRenderOptions,
  format: CollageOutputFormat,
  quality = 0.92
): Promise<Blob> {
  const loaded = await Promise.all(files.map((f) => loadImageFromFile(f)));
  try {
    const canvas = document.createElement('canvas');
    renderCollageToCanvas(loaded, canvas, opts);
    return await canvasToBlob(canvas, format, format === 'image/png' ? undefined : quality);
  } finally {
    loaded.forEach((l) => l.revoke());
  }
}
