export interface SplitOutputFile {
  filename: string;
  bytes: Uint8Array;
  pageCount: number;
  label: string;
}

/**
 * Parses a 1-based page range string such as "1-3, 5, 8-10" into 0-based page indices.
 * Throws a descriptive error if any page is invalid or out of range.
 */
export function parsePageRange(rangeInput: string, totalPages: number): number[] {
  if (totalPages <= 0) {
    throw new Error('The PDF has no pages.');
  }

  const trimmed = rangeInput.trim();
  if (!trimmed) {
    throw new Error('Please enter at least one page or range (e.g., 1-3, 5).');
  }

  const tokens = trimmed
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length === 0) {
    throw new Error('Please enter valid page numbers or ranges.');
  }

  const result: number[] = [];
  const seen = new Set<number>();

  for (const token of tokens) {
    if (/^\d+$/.test(token)) {
      const page = Number.parseInt(token, 10);
      if (page < 1 || page > totalPages) {
        throw new Error(`Page ${page} is out of bounds. This PDF has ${totalPages} pages.`);
      }
      const zeroIdx = page - 1;
      if (!seen.has(zeroIdx)) {
        seen.add(zeroIdx);
        result.push(zeroIdx);
      }
    } else if (/^\d+\s*-\s*\d+$/.test(token)) {
      const [startStr, endStr] = token.split('-').map((s) => s.trim());
      const start = Number.parseInt(startStr, 10);
      const end = Number.parseInt(endStr, 10);
      if (start < 1 || end < 1 || start > totalPages || end > totalPages) {
        throw new Error(
          `Range "${token}" is out of bounds. Valid pages are 1 to ${totalPages}.`
        );
      }
      if (start > end) {
        throw new Error(`Invalid range "${token}": start page must be less than or equal to end page.`);
      }
      for (let p = start; p <= end; p++) {
        const zeroIdx = p - 1;
        if (!seen.has(zeroIdx)) {
          seen.add(zeroIdx);
          result.push(zeroIdx);
        }
      }
    } else {
      throw new Error(`Invalid range syntax "${token}". Use formats like "1-3, 5, 8-10".`);
    }
  }

  return result;
}

/**
 * Extracts selected 0-based page indices into a single PDF byte array.
 */
export async function extractPdfPages(
  input: ArrayBuffer | Uint8Array,
  rangeInput: string,
  baseFilename = 'document'
): Promise<SplitOutputFile> {
  const { PDFDocument } = await import('pdf-lib');
  const sourceDoc = await PDFDocument.load(input, { ignoreEncryption: false });
  const totalPages = sourceDoc.getPageCount();
  const indices = parsePageRange(rangeInput, totalPages);

  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(sourceDoc, indices);
  for (const page of copied) {
    outDoc.addPage(page);
  }
  outDoc.setProducer('ToolsFlash (toolsflash.org)');
  outDoc.setCreator('ToolsFlash Split PDF');

  const bytes = await outDoc.save();
  return {
    filename: `${baseFilename}-pages-${rangeInput.replace(/\s+/g, '').replace(/,/g, '_')}.pdf`,
    bytes,
    pageCount: indices.length,
    label: `Extracted ${indices.length} ${indices.length === 1 ? 'page' : 'pages'} (${rangeInput.trim()})`,
  };
}

/**
 * Splits every page of a PDF into its own standalone PDF file.
 */
export async function splitPdfIntoSinglePages(
  input: ArrayBuffer | Uint8Array,
  baseFilename = 'document',
  onProgress?: (percent: number) => void
): Promise<SplitOutputFile[]> {
  const { PDFDocument } = await import('pdf-lib');
  const sourceDoc = await PDFDocument.load(input, { ignoreEncryption: false });
  const totalPages = sourceDoc.getPageCount();
  const outputs: SplitOutputFile[] = [];

  for (let i = 0; i < totalPages; i++) {
    const outDoc = await PDFDocument.create();
    const [copied] = await outDoc.copyPages(sourceDoc, [i]);
    outDoc.addPage(copied);
    outDoc.setProducer('ToolsFlash (toolsflash.org)');
    const bytes = await outDoc.save();
    outputs.push({
      filename: `${baseFilename}-page-${i + 1}.pdf`,
      bytes,
      pageCount: 1,
      label: `Page ${i + 1} of ${totalPages}`,
    });
    if (onProgress) {
      onProgress(Math.round(((i + 1) / totalPages) * 100));
    }
  }

  return outputs;
}
