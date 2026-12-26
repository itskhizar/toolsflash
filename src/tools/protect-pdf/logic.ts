export interface ProtectPdfPermissions {
  printing?: boolean;
  copying?: boolean;
  modifying?: boolean;
}

export interface ProtectPdfOptions {
  userPassword: string;
  ownerPassword?: string;
  permissions?: ProtectPdfPermissions;
}

export interface ProtectPdfResult {
  bytes: Uint8Array;
  totalPages: number;
}

/**
 * Inspects an unencrypted PDF and returns its page count.
 */
export async function getProtectPdfPageCount(
  pdfBytes: ArrayBuffer | Uint8Array
): Promise<number> {
  const { PDFDocument } = await import('@cantoo/pdf-lib');
  const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
  return doc.getPageCount();
}

/**
 * Encrypts a PDF locally with AES-256 using @cantoo/pdf-lib.
 */
export async function protectPdfBytes(
  pdfBytes: ArrayBuffer | Uint8Array,
  options: ProtectPdfOptions
): Promise<ProtectPdfResult> {
  const userPassword = options.userPassword ?? '';
  if (!userPassword.trim()) {
    throw new Error('Please enter a user open password.');
  }

  const ownerPassword =
    options.ownerPassword && options.ownerPassword.trim().length > 0
      ? options.ownerPassword
      : userPassword;

  const allowPrinting = options.permissions?.printing ?? true;
  const allowCopying = options.permissions?.copying ?? false;
  const allowModifying = options.permissions?.modifying ?? false;

  const { PDFDocument } = await import('@cantoo/pdf-lib');
  let pdfDoc;
  try {
    pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    if (msg.includes('encrypted')) {
      throw new Error(
        'This PDF is already encrypted. Unlock it first before setting a new password.'
      );
    }
    throw new Error('Could not open this PDF. Ensure the file is a valid PDF document.');
  }

  pdfDoc.encrypt({
    userPassword,
    ownerPassword,
    permissions: {
      printing: allowPrinting ? 'highResolution' : false,
      copying: allowCopying,
      modifying: allowModifying,
      annotating: allowModifying,
      fillingForms: allowModifying,
      documentAssembly: allowModifying,
      contentAccessibility: allowCopying,
    },
  });

  const bytes = await pdfDoc.save();
  return {
    bytes,
    totalPages: pdfDoc.getPageCount(),
  };
}
