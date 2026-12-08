import { canvasToBlob, clamp, loadImageFromFile } from '@/lib/canvas-utils';

export type AnchorPreset =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'middle-left'
  | 'center'
  | 'middle-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export type FontFamilyChoice = 'sans' | 'serif' | 'mono';
export type TextOutputFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export interface TextOverlayOptions {
  text: string;
  fontFamily: FontFamilyChoice;
  fontSize: number;
  bold: boolean;
  textColor: string;
  strokeColor: string;
  strokeWidth: number;
  dropShadow: boolean;
  /** 0.05 to 1 */
  opacity: number;
  preset: AnchorPreset;
  /** Fine offset in percentage of canvas width/height (-50..50) */
  offsetXPercent: number;
  offsetYPercent: number;
  maxCharsPerLine: number;
}

export interface AnchorResult {
  x: number;
  y: number;
  textAlign: CanvasTextAlign;
  textBaseline: CanvasTextBaseline;
}

const FONT_STACKS: Record<FontFamilyChoice, string> = {
  sans: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  serif: 'Georgia, "Times New Roman", Times, serif',
  mono: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
};

/**
 * Pure multi-line word wrapper respecting explicit newline characters
 * and wrapping lines longer than maxCharsPerLine on word boundaries.
 */
export function wrapTextLines(text: string, maxCharsPerLine: number): string[] {
  const limit = Math.max(4, Math.floor(maxCharsPerLine));
  const rawParagraphs = text.replace(/\r\n/g, '\n').split('\n');
  const lines: string[] = [];

  for (const paragraph of rawParagraphs) {
    if (paragraph.trim().length === 0) {
      lines.push('');
      continue;
    }
    const words = paragraph.split(/\s+/);
    let current = '';
    for (const word of words) {
      if (!current) {
        current = word;
      } else if (current.length + 1 + word.length <= limit) {
        current = `${current} ${word}`;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }

  return lines.length > 0 ? lines : [''];
}

/**
 * Pure 9-point anchor calculator returning exact (x, y) coordinates and alignment hints.
 */
export function getAnchorCoordinates(
  w: number,
  h: number,
  preset: AnchorPreset,
  padding: number
): AnchorResult {
  const safeW = Math.max(1, w);
  const safeH = Math.max(1, h);
  const pad = Math.max(0, Math.min(padding, Math.min(safeW, safeH) / 3));

  let x = safeW / 2;
  let textAlign: CanvasTextAlign = 'center';
  if (preset.endsWith('left')) {
    x = pad;
    textAlign = 'left';
  } else if (preset.endsWith('right')) {
    x = safeW - pad;
    textAlign = 'right';
  }

  let y = safeH / 2;
  let textBaseline: CanvasTextBaseline = 'middle';
  if (preset.startsWith('top')) {
    y = pad;
    textBaseline = 'top';
  } else if (preset.startsWith('bottom')) {
    y = safeH - pad;
    textBaseline = 'bottom';
  }

  return { x, y, textAlign, textBaseline };
}

export function renderTextOverlayToCanvas(
  img: HTMLImageElement,
  srcW: number,
  srcH: number,
  canvas: HTMLCanvasElement,
  opts: TextOverlayOptions,
  scale = 1,
  fillBg?: string
): void {
  const drawW = Math.max(1, Math.round(srcW * scale));
  const drawH = Math.max(1, Math.round(srcH * scale));
  canvas.width = drawW;
  canvas.height = drawH;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Browser Canvas 2D context is unavailable.');

  ctx.clearRect(0, 0, drawW, drawH);
  if (fillBg) {
    ctx.fillStyle = fillBg;
    ctx.fillRect(0, 0, drawW, drawH);
  }
  ctx.drawImage(img, 0, 0, drawW, drawH);

  const trimmed = opts.text.trim();
  if (!trimmed) return;

  const lines = wrapTextLines(opts.text, opts.maxCharsPerLine);
  const scaledFontSize = Math.max(8, Math.round(opts.fontSize * scale));
  const lineHeight = Math.round(scaledFontSize * 1.25);
  const padding = Math.round(Math.min(drawW, drawH) * 0.05);

  const anchor = getAnchorCoordinates(drawW, drawH, opts.preset, padding);
  const x = anchor.x + (opts.offsetXPercent / 100) * drawW;
  const y = anchor.y + (opts.offsetYPercent / 100) * drawH;

  const totalHeight = lines.length * lineHeight;
  let startY = y;
  if (anchor.textBaseline === 'middle') {
    startY = y - totalHeight / 2 + lineHeight / 2;
  } else if (anchor.textBaseline === 'bottom') {
    startY = y - totalHeight + lineHeight;
  }

  ctx.save();
  ctx.globalAlpha = clamp(opts.opacity, 0.05, 1);
  ctx.font = `${opts.bold ? '700' : '400'} ${scaledFontSize}px ${FONT_STACKS[opts.fontFamily]}`;
  ctx.textAlign = anchor.textAlign;
  ctx.textBaseline = anchor.textBaseline === 'bottom' ? 'bottom' : anchor.textBaseline === 'top' ? 'top' : 'middle';
  ctx.lineJoin = 'round';

  if (opts.dropShadow) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = Math.max(3, Math.round(scaledFontSize * 0.18));
    ctx.shadowOffsetX = Math.max(1, Math.round(scaledFontSize * 0.06));
    ctx.shadowOffsetY = Math.max(2, Math.round(scaledFontSize * 0.08));
  }

  const scaledStroke = Math.round(opts.strokeWidth * scale);
  for (let i = 0; i < lines.length; i++) {
    const lineY = startY + i * lineHeight;
    if (scaledStroke > 0) {
      ctx.strokeStyle = opts.strokeColor;
      ctx.lineWidth = scaledStroke * 2;
      ctx.strokeText(lines[i], x, lineY);
    }
    ctx.fillStyle = opts.textColor;
    ctx.fillText(lines[i], x, lineY);
  }
  ctx.restore();
}

export async function exportTextOverlayImage(
  file: File,
  opts: TextOverlayOptions,
  format: TextOutputFormat,
  quality = 0.92
): Promise<{ blob: Blob; width: number; height: number }> {
  const loaded = await loadImageFromFile(file);
  try {
    const canvas = document.createElement('canvas');
    renderTextOverlayToCanvas(
      loaded.img,
      loaded.width,
      loaded.height,
      canvas,
      opts,
      1,
      format === 'image/jpeg' ? '#ffffff' : undefined
    );
    const blob = await canvasToBlob(canvas, format, format === 'image/png' ? undefined : quality);
    return { blob, width: loaded.width, height: loaded.height };
  } finally {
    loaded.revoke();
  }
}
