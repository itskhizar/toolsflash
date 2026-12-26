export type RotationDegrees = 90 | -90 | 180;

export interface RotatePdfResult {
  bytes: Uint8Array;
  totalPages: number;
  rotatedCount: number;
}

/**
 * Parses a page selection ("all" or 1-based range string like "1-3, 5")
 * into sorted, unique 0-based page indices.
 */
export function parsePageSelection(
  selection: string | undefined,
  totalPages: number
): number[] {
  if (totalPages <= 0) {
    throw new Error('The PDF has no pages.');
  }

  const normalized = (selection ?? 'all').trim();
  if (!normalized || normalized.toLowerCase() === 'all') {
    return Array.from({ length: totalPages }, (_, idx) => idx);
  }

  const tokens = normalized
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length === 0) {
    throw new Error('Enter "all" or a valid page range such as "1-3, 5".');
  }

  const seen = new Set<number>();

  for (const token of tokens) {
    if (/^\d+$/.test(token)) {
      const page = Number.parseInt(token, 10);
      if (page < 1 || page > totalPages) {
        throw new Error(`Page ${page} is out of bounds. This PDF has ${totalPages} pages.`);
      }
      seen.add(page - 1);
    } else if (/^\d+\s*-\s*\d+$/.test(token)) {
      const [startStr, endStr] = token.split('-').map((part) => part.trim());
      const start = Number.parseInt(startStr, 10);
      const end = Number.parseInt(endStr, 10);
      if (start < 1 || end < 1 || start > totalPages || end > totalPages) {
        throw new Error(
          `Range "${token}" is out of bounds. Valid pages are 1 to ${totalPages}.`
        );
      }
      if (start > end) {
        throw new Error(
          `Invalid range "${token}": start page must be less than or equal to end page.`
        );
      }
      for (let p = start; p <= end; p++) {
        seen.add(p - 1);
      }
    } else {
      throw new Error(`Invalid page syntax "${token}". Use formats like "1-3, 5".`);
    }
  }

  return Array.from(seen).sort((a, b) => a - b);
}

/**
 * Inspects a PDF and returns its page count.
 */
export async function getRotatePdfPageCount(
  pdfBytes: ArrayBuffer | Uint8Array
): Promise<number> {
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
  return doc.getPageCount();
}

/**
 * Rotates all or selected PDF pages by a multiple of 90 degrees.
 */
export async function rotatePdfBytes(
  pdfBytes: ArrayBuffer | Uint8Array,
  deltaDegrees: number,
  pageSelection: string = 'all'
): Promise<RotatePdfResult> {
  if (!Number.isFinite(deltaDegrees) || deltaDegrees % 90 !== 0) {
    throw new Error('Rotation angle must be a multiple of 90 degrees (90, -90, or 180).');
  }

  const { PDFDocument, degrees } = await import('pdf-lib');
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
  const totalPages = pdfDoc.getPageCount();
  const targetIndices = parsePageSelection(pageSelection, totalPages);

  for (const idx of targetIndices) {
    const page = pdfDoc.getPage(idx);
    const current = page.getRotation().angle;
    const nextAngle = (((current + deltaDegrees) % 360) + 360) % 360;
    page.setRotation(degrees(nextAngle));
  }

  const bytes = await pdfDoc.save();
  return {
    bytes,
    totalPages,
    rotatedCount: targetIndices.length,
  };
}
