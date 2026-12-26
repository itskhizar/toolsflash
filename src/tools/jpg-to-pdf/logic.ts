export type PdfPageSizeOption = 'a4' | 'letter' | 'fit';
export type PdfOrientationOption = 'auto' | 'portrait' | 'landscape';
export type PdfMarginOption = 'none' | 'small' | 'medium' | 'large';

export interface ImagePdfInput {
  bytes: Uint8Array;
  mimeType: 'image/jpeg' | 'image/png';
  name?: string;
}

export interface ImagesToPdfOptions {
  pageSize: PdfPageSizeOption;
  orientation: PdfOrientationOption;
  margin: PdfMarginOption;
}

const MARGIN_PT: Record<PdfMarginOption, number> = {
  none: 0,
  small: 24,
  medium: 48,
  large: 72,
};

/**
 * Pure function that converts an array of JPEG/PNG byte arrays into a single PDF.
 */
export async function imagesToPdf(
  images: ImagePdfInput[],
  options: ImagesToPdfOptions,
  onProgress?: (percent: number) => void
): Promise<Uint8Array> {
  if (images.length === 0) {
    throw new Error('Please add at least one image to convert.');
  }

  const { PDFDocument, PageSizes } = await import('pdf-lib');
  const pdfDoc = await PDFDocument.create();
  const margin = MARGIN_PT[options.margin] ?? 24;

  for (let i = 0; i < images.length; i++) {
    const item = images[i];
    const embedded =
      item.mimeType === 'image/png'
        ? await pdfDoc.embedPng(item.bytes)
        : await pdfDoc.embedJpg(item.bytes);

    const imgWidth = embedded.width;
    const imgHeight = embedded.height;

    let pageWidth: number;
    let pageHeight: number;

    if (options.pageSize === 'fit') {
      pageWidth = imgWidth + margin * 2;
      pageHeight = imgHeight + margin * 2;
    } else {
      const [baseW, baseH] = options.pageSize === 'letter' ? PageSizes.Letter : PageSizes.A4;
      const isLandscape =
        options.orientation === 'landscape' ||
        (options.orientation === 'auto' && imgWidth > imgHeight);
      pageWidth = isLandscape ? baseH : baseW;
      pageHeight = isLandscape ? baseW : baseH;
    }

    const page = pdfDoc.addPage([pageWidth, pageHeight]);
    const availW = Math.max(1, pageWidth - margin * 2);
    const availH = Math.max(1, pageHeight - margin * 2);

    const scale = Math.min(availW / imgWidth, availH / imgHeight);
    const drawW = imgWidth * scale;
    const drawH = imgHeight * scale;
    const x = (pageWidth - drawW) / 2;
    const y = (pageHeight - drawH) / 2;

    page.drawImage(embedded, { x, y, width: drawW, height: drawH });

    if (onProgress) {
      onProgress(Math.round(((i + 1) / images.length) * 90));
    }
  }

  pdfDoc.setProducer('ToolsFlash (toolsflash.org)');
  pdfDoc.setCreator('ToolsFlash JPG to PDF');

  const bytes = await pdfDoc.save();
  if (onProgress) onProgress(100);
  return bytes;
}
