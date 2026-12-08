export type WatermarkOrientation = 'diagonal' | 'horizontal';
export type WatermarkLayout = 'center' | 'tiled';

export interface WatermarkPdfOptions {
  text: string;
  orientation?: WatermarkOrientation;
  /** Opacity between 0.05 and 0.8 (default: 0.25). */
  opacity?: number;
  /** Font size in PDF points (default: 48 for centered, 28 for tiled). */
  fontSize?: number;
  colorHex?: string;
  layout?: WatermarkLayout;
}

export interface WatermarkPdfResult {
  bytes: Uint8Array;
  totalPages: number;
}

/**
 * Converts a CSS hex color (#RGB or #RRGGBB) into normalized 0..1 RGB components.
 */
export function hexToRgbNormalized(hex: string): { r: number; g: number; b: number } {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return {
      r: Number.parseInt(cleaned[0] + cleaned[0], 16) / 255,
      g: Number.parseInt(cleaned[1] + cleaned[1], 16) / 255,
      b: Number.parseInt(cleaned[2] + cleaned[2], 16) / 255,
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return {
      r: Number.parseInt(cleaned.slice(0, 2), 16) / 255,
      g: Number.parseInt(cleaned.slice(2, 4), 16) / 255,
      b: Number.parseInt(cleaned.slice(4, 6), 16) / 255,
    };
  }
  return { r: 0.39, g: 0.45, b: 0.55 };
}

/**
 * Inspects a PDF and returns its page count.
 */
export async function getWatermarkPdfPageCount(
  pdfBytes: ArrayBuffer | Uint8Array
): Promise<number> {
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
  return doc.getPageCount();
}

/**
 * Stamps a customizable text watermark across every page of a PDF document.
 */
export async function watermarkPdfBytes(
  pdfBytes: ArrayBuffer | Uint8Array,
  options: WatermarkPdfOptions
): Promise<WatermarkPdfResult> {
  const label = options.text.trim();
  if (!label) {
    throw new Error('Please enter watermark text before applying.');
  }

  const orientation = options.orientation ?? 'diagonal';
  const layout = options.layout ?? 'center';
  const opacity = Math.min(0.8, Math.max(0.05, options.opacity ?? 0.25));
  const defaultSize = layout === 'tiled' ? 28 : 48;
  const fontSize = Math.min(120, Math.max(10, options.fontSize ?? defaultSize));
  const { r, g, b } = hexToRgbNormalized(options.colorHex ?? '#64748b');

  const { PDFDocument, StandardFonts, rgb, degrees } = await import('pdf-lib');
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
  const totalPages = pdfDoc.getPageCount();
  if (totalPages === 0) {
    throw new Error('The uploaded PDF has no pages.');
  }

  const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const angleDeg = orientation === 'diagonal' ? 45 : 0;
  const theta = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);

  const textWidth = font.widthOfTextAtSize(label, fontSize);
  const halfW = textWidth / 2;
  const halfH = fontSize * 0.35;
  const dx = halfW * cos - halfH * sin;
  const dy = halfW * sin + halfH * cos;

  const drawCenteredAt = (
    page: ReturnType<typeof pdfDoc.getPage>,
    cx: number,
    cy: number
  ) => {
    page.drawText(label, {
      x: cx - dx,
      y: cy - dy,
      size: fontSize,
      font,
      color: rgb(r, g, b),
      opacity,
      rotate: degrees(angleDeg),
    });
  };

  for (let i = 0; i < totalPages; i++) {
    const page = pdfDoc.getPage(i);
    const { width, height } = page.getSize();

    if (layout === 'tiled') {
      const cols = 2;
      const rows = 3;
      for (let col = 0; col < cols; col++) {
        for (let row = 0; row < rows; row++) {
          const cx = ((col + 0.5) / cols) * width;
          const cy = ((row + 0.5) / rows) * height;
          drawCenteredAt(page, cx, cy);
        }
      }
    } else {
      drawCenteredAt(page, width / 2, height / 2);
    }
  }

  const bytes = await pdfDoc.save();
  return { bytes, totalPages };
}
