export type TextPdfFont = 'helvetica' | 'times' | 'courier';
export type TextPdfPageSize = 'a4' | 'letter';

export interface TextToPdfOptions {
  title?: string;
  font?: TextPdfFont;
  fontSize?: number;
  pageSize?: TextPdfPageSize;
  marginMm?: number;
  includePageNumbers?: boolean;
}

export interface TextToPdfResult {
  bytes: Uint8Array;
  pageCount: number;
}

/**
 * Pure function that converts plain text into a paginated PDF using jsPDF.
 * Works cleanly in both browser and Node/Vitest environments.
 */
export async function textToPdfBytes(
  text: string,
  options: TextToPdfOptions = {}
): Promise<TextToPdfResult> {
  const normalizedText = text.replace(/\r\n/g, '\n');
  if (!normalizedText.trim() && !options.title?.trim()) {
    throw new Error('Please enter some text before generating a PDF.');
  }

  const { jsPDF } = await import('jspdf');

  const font = options.font ?? 'helvetica';
  const fontSize = Math.min(24, Math.max(8, options.fontSize ?? 11));
  const pageSize = options.pageSize ?? 'a4';
  const margin = Math.min(40, Math.max(10, options.marginMm ?? 18));
  const includePageNumbers = options.includePageNumbers ?? true;

  const doc = new jsPDF({
    unit: 'mm',
    format: pageSize,
    orientation: 'portrait',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const usableWidth = pageWidth - margin * 2;
  const bottomLimit = pageHeight - margin - (includePageNumbers ? 8 : 0);

  let cursorY = margin;

  // Optional title header
  if (options.title && options.title.trim()) {
    doc.setFont(font, 'bold');
    const titleSize = Math.min(24, fontSize + 6);
    doc.setFontSize(titleSize);
    const titleLines = doc.splitTextToSize(options.title.trim(), usableWidth) as string[];
    const titleLineHeight = titleSize * 0.45;
    for (const line of titleLines) {
      if (cursorY + titleLineHeight > bottomLimit) {
        doc.addPage();
        cursorY = margin;
      }
      doc.text(line, margin, cursorY);
      cursorY += titleLineHeight;
    }
    cursorY += 4;
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, cursorY - 2, pageWidth - margin, cursorY - 2);
    cursorY += 4;
  }

  // Body paragraphs with pagination
  doc.setFont(font, 'normal');
  doc.setFontSize(fontSize);
  const lineHeight = fontSize * 0.48;
  const paragraphs = normalizedText.split('\n');

  for (const para of paragraphs) {
    if (para.trim() === '') {
      cursorY += lineHeight * 0.7;
      if (cursorY > bottomLimit) {
        doc.addPage();
        cursorY = margin;
      }
      continue;
    }

    const wrappedLines = doc.splitTextToSize(para, usableWidth) as string[];
    for (const line of wrappedLines) {
      if (cursorY + lineHeight > bottomLimit) {
        doc.addPage();
        cursorY = margin;
      }
      doc.text(line, margin, cursorY);
      cursorY += lineHeight;
    }
  }

  const totalPages = doc.getNumberOfPages();

  if (includePageNumbers) {
    doc.setFont(font, 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      doc.setPage(pageNum);
      doc.text(`Page ${pageNum} of ${totalPages}`, pageWidth / 2, pageHeight - 10, {
        align: 'center',
      });
    }
  }

  const arrayBuffer = doc.output('arraybuffer');
  return {
    bytes: new Uint8Array(arrayBuffer),
    pageCount: totalPages,
  };
}

/**
 * Convenience Blob wrapper matching the project requirements helper signature.
 */
export async function textToPdf(text: string, options: TextToPdfOptions = {}): Promise<Blob> {
  const { bytes } = await textToPdfBytes(text, options);
  return new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
}
