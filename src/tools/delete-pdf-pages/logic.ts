export interface DeletePdfPagesResult {
  bytes: Uint8Array;
  originalPageCount: number;
  removedCount: number;
  remainingPageCount: number;
}

/**
 * Parses a 1-based range string like "1, 3-5, 8" into sorted unique 1-based page numbers.
 * Returns an empty array when the input is blank.
 */
export function parsePagesToDelete(rangeInput: string, totalPages: number): number[] {
  if (totalPages <= 0) {
    throw new Error('The PDF has no pages.');
  }

  const trimmed = rangeInput.trim();
  if (!trimmed) {
    return [];
  }

  const tokens = trimmed
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  const selected = new Set<number>();

  for (const token of tokens) {
    if (/^\d+$/.test(token)) {
      const page = Number.parseInt(token, 10);
      if (page < 1 || page > totalPages) {
        throw new Error(`Page ${page} is out of bounds. Valid pages are 1 to ${totalPages}.`);
      }
      selected.add(page);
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
        selected.add(p);
      }
    } else {
      throw new Error(`Invalid syntax "${token}". Use formats like "1, 3-5, 8".`);
    }
  }

  return Array.from(selected).sort((a, b) => a - b);
}

/**
 * Formats sorted 1-based page numbers into compact range notation (e.g., [1,2,3,5] -> "1-3, 5").
 */
export function formatPageNumbersCompact(oneBasedPages: number[]): string {
  const uniqueSorted = Array.from(new Set(oneBasedPages)).sort((a, b) => a - b);
  if (uniqueSorted.length === 0) return '';

  const parts: string[] = [];
  let rangeStart = uniqueSorted[0];
  let prev = uniqueSorted[0];

  for (let i = 1; i < uniqueSorted.length; i++) {
    const current = uniqueSorted[i];
    if (current === prev + 1) {
      prev = current;
    } else {
      parts.push(rangeStart === prev ? `${rangeStart}` : `${rangeStart}-${prev}`);
      rangeStart = current;
      prev = current;
    }
  }
  parts.push(rangeStart === prev ? `${rangeStart}` : `${rangeStart}-${prev}`);
  return parts.join(', ');
}

/**
 * Inspects a PDF and returns its page count.
 */
export async function getDeletePdfPageCount(
  pdfBytes: ArrayBuffer | Uint8Array
): Promise<number> {
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
  return doc.getPageCount();
}

/**
 * Removes the specified 1-based page numbers from a PDF and returns the rebuilt PDF bytes.
 * Guards against deleting every page (requires at least 1 remaining page).
 */
export async function deletePdfPagesBytes(
  pdfBytes: ArrayBuffer | Uint8Array,
  pagesToRemoveOneBased: number[]
): Promise<DeletePdfPagesResult> {
  const { PDFDocument } = await import('pdf-lib');
  const sourceDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
  const totalPages = sourceDoc.getPageCount();

  if (totalPages === 0) {
    throw new Error('The uploaded PDF has no pages.');
  }

  const removeSet = new Set<number>();
  for (const pageNum of pagesToRemoveOneBased) {
    if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > totalPages) {
      throw new Error(`Page ${pageNum} is out of bounds. Valid pages are 1 to ${totalPages}.`);
    }
    removeSet.add(pageNum - 1);
  }

  if (removeSet.size === 0) {
    throw new Error('Select at least one page to delete.');
  }

  if (removeSet.size >= totalPages) {
    throw new Error('Cannot delete every page. At least 1 page must remain in the PDF.');
  }

  const keepIndices: number[] = [];
  for (let i = 0; i < totalPages; i++) {
    if (!removeSet.has(i)) {
      keepIndices.push(i);
    }
  }

  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(sourceDoc, keepIndices);
  for (const page of copied) {
    outDoc.addPage(page);
  }
  outDoc.setProducer('ToolsFlash (toolsflash.org)');
  outDoc.setCreator('ToolsFlash Delete PDF Pages');

  const bytes = await outDoc.save();
  return {
    bytes,
    originalPageCount: totalPages,
    removedCount: removeSet.size,
    remainingPageCount: keepIndices.length,
  };
}
