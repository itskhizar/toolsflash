export interface MergePdfResult {
  bytes: Uint8Array;
  totalPages: number;
}

/**
 * Inspects a PDF byte array and returns its page count.
 */
export async function getPdfPageCount(bytes: ArrayBuffer | Uint8Array): Promise<number> {
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
  return doc.getPageCount();
}

/**
 * Pure function that merges multiple PDF documents (as ArrayBuffer/Uint8Array)
 * in the exact order provided.
 */
export async function mergePdfBuffers(
  inputs: (ArrayBuffer | Uint8Array)[],
  onProgress?: (percent: number) => void
): Promise<MergePdfResult> {
  if (inputs.length < 2) {
    throw new Error('Please select at least two PDF files to merge.');
  }

  const { PDFDocument } = await import('pdf-lib');
  const mergedPdf = await PDFDocument.create();
  let totalPages = 0;

  for (let i = 0; i < inputs.length; i++) {
    let sourceDoc: Awaited<ReturnType<typeof PDFDocument.load>>;
    try {
      sourceDoc = await PDFDocument.load(inputs[i], { ignoreEncryption: false });
    } catch {
      throw new Error(
        `File #${i + 1} could not be read. It may be corrupted or protected with an open password.`
      );
    }

    const pageIndices = sourceDoc.getPageIndices();
    const copiedPages = await mergedPdf.copyPages(sourceDoc, pageIndices);
    for (const page of copiedPages) {
      mergedPdf.addPage(page);
    }
    totalPages += pageIndices.length;

    if (onProgress) {
      onProgress(Math.round(((i + 1) / inputs.length) * 90));
    }
  }

  mergedPdf.setProducer('ToolsFlash (toolsflash.org)');
  mergedPdf.setCreator('ToolsFlash Merge PDF');

  const bytes = await mergedPdf.save();
  if (onProgress) onProgress(100);

  return { bytes, totalPages };
}
