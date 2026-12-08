export interface RearrangePdfResult {
  bytes: Uint8Array;
  originalPageCount: number;
  outputPageCount: number;
}

/**
 * Parses a manual comma/space-separated 1-based page order string (e.g. "3, 1, 2").
 */
export function parsePageOrder(orderInput: string, totalPages: number): number[] {
  if (totalPages <= 0) {
    throw new Error('The PDF has no pages.');
  }

  const trimmed = orderInput.trim();
  if (!trimmed) {
    throw new Error('Enter a page order such as "3, 1, 2".');
  }

  const tokens = trimmed
    .split(/[\s,]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length === 0) {
    throw new Error('Enter at least one valid page number.');
  }

  const order: number[] = [];
  for (const token of tokens) {
    if (!/^\d+$/.test(token)) {
      throw new Error(`Invalid page number "${token}". Use positive integers separated by commas.`);
    }
    const pageNum = Number.parseInt(token, 10);
    if (pageNum < 1 || pageNum > totalPages) {
      throw new Error(`Page ${pageNum} is out of bounds. Valid pages are 1 to ${totalPages}.`);
    }
    order.push(pageNum);
  }

  return order;
}

/**
 * Inspects a PDF and returns its page count.
 */
export async function getRearrangePdfPageCount(
  pdfBytes: ArrayBuffer | Uint8Array
): Promise<number> {
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
  return doc.getPageCount();
}

/**
 * Builds a new PDF with pages arranged according to the given 1-based page sequence.
 */
export async function rearrangePdfPages(
  pdfBytes: ArrayBuffer | Uint8Array,
  newOrderOneBased: number[]
): Promise<RearrangePdfResult> {
  if (newOrderOneBased.length === 0) {
    throw new Error('Page order cannot be empty.');
  }

  const { PDFDocument } = await import('pdf-lib');
  const sourceDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
  const totalPages = sourceDoc.getPageCount();

  if (totalPages === 0) {
    throw new Error('The uploaded PDF has no pages.');
  }

  const zeroBasedIndices: number[] = [];
  for (const pageNum of newOrderOneBased) {
    if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > totalPages) {
      throw new Error(`Page ${pageNum} is out of bounds. Valid pages are 1 to ${totalPages}.`);
    }
    zeroBasedIndices.push(pageNum - 1);
  }

  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(sourceDoc, zeroBasedIndices);
  for (const page of copied) {
    outDoc.addPage(page);
  }
  outDoc.setProducer('ToolsFlash (toolsflash.org)');
  outDoc.setCreator('ToolsFlash Rearrange PDF');

  const bytes = await outDoc.save();
  return {
    bytes,
    originalPageCount: totalPages,
    outputPageCount: copied.length,
  };
}
