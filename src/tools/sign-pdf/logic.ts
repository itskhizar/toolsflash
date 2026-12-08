export type SignaturePlacement =
  | 'bottom-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'top-right'
  | 'custom';

export interface EmbedSignatureOptions {
  /** 1-based page number or 'last' (default: 'last'). */
  pageNumber?: number | 'last';
  placement?: SignaturePlacement;
  /** Width as a percentage of the page width (5 to 80, default: 28). */
  widthPercent?: number;
  /** Horizontal center percent from left edge (0 to 100) for 'custom' placement. */
  customXPercent?: number;
  /** Vertical center percent from top edge (0 to 100) for 'custom' placement. */
  customYPercent?: number;
  /** Edge margin in PDF points for preset placements (default: 36 pt = 0.5 in). */
  marginPt?: number;
}

export interface SignatureRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface EmbedSignatureResult {
  bytes: Uint8Array;
  pageNumber: number;
  totalPages: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Computes PDF-space coordinates (origin at bottom-left) for embedding a signature image.
 */
export function calculateSignatureRect(
  pageWidth: number,
  pageHeight: number,
  imgWidth: number,
  imgHeight: number,
  options: Pick<
    EmbedSignatureOptions,
    'placement' | 'widthPercent' | 'customXPercent' | 'customYPercent' | 'marginPt'
  > = {}
): SignatureRect {
  const safeImgW = Math.max(1, imgWidth);
  const safeImgH = Math.max(1, imgHeight);
  const margin = Math.max(0, options.marginPt ?? 36);
  const widthPct = clamp(options.widthPercent ?? 28, 5, 80);

  let width = (pageWidth * widthPct) / 100;
  let height = width * (safeImgH / safeImgW);

  const maxAllowedHeight = Math.max(20, pageHeight - margin * 2);
  if (height > maxAllowedHeight) {
    height = maxAllowedHeight;
    width = height * (safeImgW / safeImgH);
  }

  const maxAllowedWidth = Math.max(20, pageWidth - margin * 2);
  if (width > maxAllowedWidth) {
    width = maxAllowedWidth;
    height = width * (safeImgH / safeImgW);
  }

  const placement = options.placement ?? 'bottom-right';
  let x = pageWidth - width - margin;
  let y = margin;

  switch (placement) {
    case 'bottom-left':
      x = margin;
      y = margin;
      break;
    case 'bottom-center':
      x = (pageWidth - width) / 2;
      y = margin;
      break;
    case 'top-right':
      x = pageWidth - width - margin;
      y = pageHeight - height - margin;
      break;
    case 'custom': {
      const cxPct = clamp(options.customXPercent ?? 75, 0, 100);
      const cyPct = clamp(options.customYPercent ?? 82, 0, 100);
      const centerX = (pageWidth * cxPct) / 100;
      // Convert intuitive top-down Y% into bottom-up PDF coordinate space
      const centerY = pageHeight - (pageHeight * cyPct) / 100;
      x = clamp(centerX - width / 2, 0, Math.max(0, pageWidth - width));
      y = clamp(centerY - height / 2, 0, Math.max(0, pageHeight - height));
      break;
    }
    case 'bottom-right':
    default:
      x = pageWidth - width - margin;
      y = margin;
      break;
  }

  return { x, y, width, height };
}

function isJpegSignature(bytes: Uint8Array): boolean {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

/**
 * Inspects a PDF and returns its page count.
 */
export async function getSignPdfPageCount(
  pdfBytes: ArrayBuffer | Uint8Array
): Promise<number> {
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
  return doc.getPageCount();
}

/**
 * Embeds a PNG (or JPEG) signature image onto the chosen page of a PDF document.
 */
export async function embedSignatureOnPdf(
  pdfBytes: ArrayBuffer | Uint8Array,
  signaturePngBytes: ArrayBuffer | Uint8Array,
  options: EmbedSignatureOptions = {}
): Promise<EmbedSignatureResult> {
  const sigBytes =
    signaturePngBytes instanceof Uint8Array
      ? signaturePngBytes
      : new Uint8Array(signaturePngBytes);

  if (sigBytes.length === 0) {
    throw new Error('Signature image is empty. Draw, type, or upload a signature first.');
  }

  const { PDFDocument } = await import('pdf-lib');
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
  const totalPages = pdfDoc.getPageCount();
  if (totalPages === 0) {
    throw new Error('The uploaded PDF has no pages.');
  }

  const targetPageNumber =
    options.pageNumber === undefined || options.pageNumber === 'last'
      ? totalPages
      : options.pageNumber;

  if (
    !Number.isInteger(targetPageNumber) ||
    targetPageNumber < 1 ||
    targetPageNumber > totalPages
  ) {
    throw new Error(
      `Target page ${targetPageNumber} is out of bounds. Valid pages are 1 to ${totalPages}.`
    );
  }

  const embeddedImage = isJpegSignature(sigBytes)
    ? await pdfDoc.embedJpg(sigBytes)
    : await pdfDoc.embedPng(sigBytes);

  const page = pdfDoc.getPage(targetPageNumber - 1);
  const { width: pageWidth, height: pageHeight } = page.getSize();
  const rect = calculateSignatureRect(
    pageWidth,
    pageHeight,
    embeddedImage.width,
    embeddedImage.height,
    options
  );

  page.drawImage(embeddedImage, rect);

  const bytes = await pdfDoc.save();
  return {
    bytes,
    pageNumber: targetPageNumber,
    totalPages,
  };
}
