export interface UnlockPdfResult {
  bytes: Uint8Array;
  totalPages: number;
  wasEncrypted: boolean;
}

/**
 * Removes password protection from a PDF when the valid known password is supplied.
 * Never cracks or bypasses unknown passwords. Copies pages into a clean fresh PDFDocument.
 */
export async function unlockPdfBytes(
  pdfBytes: ArrayBuffer | Uint8Array,
  password: string
): Promise<UnlockPdfResult> {
  const { PDFDocument } = await import('@cantoo/pdf-lib');

  let sourceDoc;
  try {
    sourceDoc = await PDFDocument.load(pdfBytes, {
      password: password || undefined,
      ignoreEncryption: false,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    if (msg.includes('password') || msg.includes('incorrect') || msg.includes('decrypt')) {
      throw new Error(
        'Incorrect password. Please verify your PDF password and try again. Unlock PDF only removes protection when you supply the valid password.'
      );
    }
    if (msg.includes('encrypted')) {
      throw new Error(
        'This PDF requires a valid open password. Enter the known password for this document and try again.'
      );
    }
    throw new Error(
      'Could not read this PDF. It may be corrupted or use an unsupported DRM wrapper.'
    );
  }

  const wasEncrypted = Boolean(sourceDoc.context.trailerInfo.Encrypt) || password.length > 0;
  const totalPages = sourceDoc.getPageCount();
  if (totalPages === 0) {
    throw new Error('The PDF contains no pages.');
  }

  const outDoc = await PDFDocument.create();
  const copiedPages = await outDoc.copyPages(sourceDoc, sourceDoc.getPageIndices());
  for (const page of copiedPages) {
    outDoc.addPage(page);
  }
  outDoc.setProducer('ToolsFlash (toolsflash.org)');
  outDoc.setCreator('ToolsFlash Unlock PDF');

  const bytes = await outDoc.save();
  return {
    bytes,
    totalPages: copiedPages.length,
    wasEncrypted,
  };
}
