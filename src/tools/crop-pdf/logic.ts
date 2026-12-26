export const PT_PER_MM = 2.83465;

export interface CropMarginsPt {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface CropPdfInfo {
  pageCount: number;
  firstPageWidthPt: number;
  firstPageHeightPt: number;
}

export interface CropPdfResult {
  bytes: Uint8Array;
  totalPages: number;
  croppedCount: number;
}

/**
 * Converts millimeters to PDF typographic points (1 mm = 2.83465 pt).
 */
export function mmToPt(mm: number): number {
  return mm * PT_PER_MM;
}

/**
 * Parses "all" or a 1-based range string like "1-3, 5" into sorted 0-based page indices.
 */
export function parseCropPageSelection(
  selection: string | undefined,
  totalPages: number
): number[] {
  if (totalPages <= 0) {
    throw new Error('The PDF has no pages.');
  }

  const normalized = (selection ?? 'all').trim();
  if (!normalized || normalized.toLowerCase() === 'all') {
    return Array.from({ length: totalPages }, (_, i) => i);
  }

  const tokens = normalized
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length === 0) {
    throw new Error('Enter "all" or a valid page range such as "1-3, 5".');
  }

  const indices = new Set<number>();
  for (const token of tokens) {
    if (/^\d+$/.test(token)) {
      const p = Number.parseInt(token, 10);
      if (p < 1 || p > totalPages) {
        throw new Error(`Page ${p} is out of bounds. Valid pages are 1 to ${totalPages}.`);
      }
      indices.add(p - 1);
    } else if (/^\d+\s*-\s*\d+$/.test(token)) {
      const [startStr, endStr] = token.split('-').map((s) => s.trim());
      const start = Number.parseInt(startStr, 10);
      const end = Number.parseInt(endStr, 10);
      if (start < 1 || end < 1 || start > totalPages || end > totalPages) {
        throw new Error(`Range "${token}" is out of bounds. Valid pages are 1 to ${totalPages}.`);
      }
      if (start > end) {
        throw new Error(`Invalid range "${token}": start page must not exceed end page.`);
      }
      for (let p = start; p <= end; p++) {
        indices.add(p - 1);
      }
    } else {
      throw new Error(`Invalid page syntax "${token}". Use formats like "1-3, 5".`);
    }
  }

  return Array.from(indices).sort((a, b) => a - b);
}

/**
 * Inspects a PDF and returns page count and first page dimensions in points.
 */
export async function inspectCropPdf(
  pdfBytes: ArrayBuffer | Uint8Array
): Promise<CropPdfInfo> {
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
  const pageCount = doc.getPageCount();
  if (pageCount === 0) {
    throw new Error('The PDF has no pages.');
  }
  const box = doc.getPage(0).getCropBox();
  return {
    pageCount,
    firstPageWidthPt: box.width,
    firstPageHeightPt: box.height,
  };
}

/**
 * Trims top, right, bottom, and left margins (in points) via page.setCropBox()
 * across all pages or a custom page selection.
 */
export async function cropPdfMargins(
  pdfBytes: ArrayBuffer | Uint8Array,
  marginsPt: CropMarginsPt,
  pageSelection: string = 'all'
): Promise<CropPdfResult> {
  const { top, right, bottom, left } = marginsPt;
  const values = [top, right, bottom, left];

  if (values.some((v) => !Number.isFinite(v) || v < 0)) {
    throw new Error('All crop margins must be non-negative numbers.');
  }

  if (top === 0 && right === 0 && bottom === 0 && left === 0) {
    throw new Error('Enter at least one margin greater than 0 to crop.');
  }

  const { PDFDocument } = await import('pdf-lib');
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
  const totalPages = pdfDoc.getPageCount();
  const targetIndices = parseCropPageSelection(pageSelection, totalPages);

  for (const idx of targetIndices) {
    const page = pdfDoc.getPage(idx);
    const box = page.getCropBox();
    const newWidth = box.width - left - right;
    const newHeight = box.height - top - bottom;

    if (newWidth <= 1 || newHeight <= 1) {
      throw new Error(
        `Crop margins exceed page ${idx + 1} dimensions (${Math.round(box.width)} × ${Math.round(
          box.height
        )} pt). Reduce the margins and try again.`
      );
    }

    page.setCropBox(box.x + left, box.y + bottom, newWidth, newHeight);
  }

  const bytes = await pdfDoc.save();
  return {
    bytes,
    totalPages,
    croppedCount: targetIndices.length,
  };
}
