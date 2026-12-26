export type PageNumberFormat =
  | 'number'
  | 'page-n'
  | 'n-of-total-slash'
  | 'page-n-of-total';

export type PageNumberPosition =
  | 'bottom-center'
  | 'bottom-right'
  | 'bottom-left'
  | 'top-center'
  | 'top-right'
  | 'top-left';

export interface AddPageNumbersOptions {
  format?: PageNumberFormat;
  position?: PageNumberPosition;
  startNumber?: number;
  skipFirstPage?: boolean;
  fontSize?: number;
  marginPt?: number;
  colorHex?: string;
}

export interface AddPageNumbersResult {
  bytes: Uint8Array;
  totalPages: number;
  numberedCount: number;
}

/**
 * Formats the visible label string for a numbered PDF page.
 */
export function formatPageNumberLabel(
  displayNum: number,
  displayTotal: number,
  format: PageNumberFormat
): string {
  switch (format) {
    case 'page-n':
      return `Page ${displayNum}`;
    case 'n-of-total-slash':
      return `${displayNum} / ${displayTotal}`;
    case 'page-n-of-total':
      return `Page ${displayNum} of ${displayTotal}`;
    case 'number':
    default:
      return `${displayNum}`;
  }
}

function parseHexColor(hex: string): { r: number; g: number; b: number } {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = Number.parseInt(cleaned[0] + cleaned[0], 16) / 255;
    const g = Number.parseInt(cleaned[1] + cleaned[1], 16) / 255;
    const b = Number.parseInt(cleaned[2] + cleaned[2], 16) / 255;
    return { r, g, b };
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    const r = Number.parseInt(cleaned.slice(0, 2), 16) / 255;
    const g = Number.parseInt(cleaned.slice(2, 4), 16) / 255;
    const b = Number.parseInt(cleaned.slice(4, 6), 16) / 255;
    return { r, g, b };
  }
  return { r: 0.2, g: 0.25, b: 0.33 };
}

/**
 * Inspects a PDF and returns its page count.
 */
export async function getPageNumbersPdfCount(
  pdfBytes: ArrayBuffer | Uint8Array
): Promise<number> {
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
  return doc.getPageCount();
}

/**
 * Stamps customizable page numbers onto a PDF document locally via pdf-lib.
 */
export async function addPageNumbersToPdf(
  pdfBytes: ArrayBuffer | Uint8Array,
  options: AddPageNumbersOptions = {}
): Promise<AddPageNumbersResult> {
  const format = options.format ?? 'number';
  const position = options.position ?? 'bottom-center';
  const startNumber = Math.max(1, Math.floor(options.startNumber ?? 1));
  const skipFirstPage = Boolean(options.skipFirstPage);
  const fontSize = Math.min(36, Math.max(6, options.fontSize ?? 11));
  const marginPt = Math.min(144, Math.max(4, options.marginPt ?? 24));
  const { r, g, b } = parseHexColor(options.colorHex ?? '#334155');

  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
  const totalPages = pdfDoc.getPageCount();
  if (totalPages === 0) {
    throw new Error('The uploaded PDF has no pages.');
  }

  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const numberedTotal = skipFirstPage ? Math.max(0, totalPages - 1) : totalPages;
  const displayTotal = startNumber + Math.max(0, numberedTotal - 1);

  let numberedCount = 0;

  for (let i = 0; i < totalPages; i++) {
    if (skipFirstPage && i === 0) continue;

    const offset = skipFirstPage ? i - 1 : i;
    const displayNum = startNumber + offset;
    const label = formatPageNumberLabel(displayNum, displayTotal, format);

    const page = pdfDoc.getPage(i);
    const box = page.getCropBox();
    const textWidth = font.widthOfTextAtSize(label, fontSize);

    let x = box.x + (box.width - textWidth) / 2;
    if (position.endsWith('-left')) {
      x = box.x + marginPt;
    } else if (position.endsWith('-right')) {
      x = box.x + box.width - marginPt - textWidth;
    }

    const y = position.startsWith('top-')
      ? box.y + box.height - marginPt - fontSize
      : box.y + marginPt;

    page.drawText(label, {
      x,
      y,
      size: fontSize,
      font,
      color: rgb(r, g, b),
    });

    numberedCount++;
  }

  const bytes = await pdfDoc.save();
  return {
    bytes,
    totalPages,
    numberedCount,
  };
}
