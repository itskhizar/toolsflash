export interface PdfToWordResult {
  blob: Blob;
  pageCount: number;
  wordCount: number;
  previewText: string;
}

/**
 * Pure helper to build a valid .docx Blob from pages of paragraph arrays.
 * Unit-testable in Node & runs identically in browsers.
 */
export async function buildDocxFromPages(pagesParagraphs: string[][]): Promise<Uint8Array> {
  const { Document, Packer, Paragraph, TextRun, PageBreak } = await import('docx');
  const children: InstanceType<typeof Paragraph>[] = [];

  pagesParagraphs.forEach((paragraphs, pageIdx) => {
    if (pageIdx > 0) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    }
    if (paragraphs.length === 0) {
      children.push(new Paragraph({ children: [new TextRun('')] }));
    } else {
      for (const text of paragraphs) {
        children.push(
          new Paragraph({
            spacing: { after: 160 },
            children: [
              new TextRun({
                text,
                font: 'Calibri',
                size: 22, // 11pt
              }),
            ],
          })
        );
      }
    }
  });

  const doc = new Document({
    creator: 'ToolsFlash',
    sections: [{ children }],
  });

  const buf = await Packer.toArrayBuffer(doc);
  return new Uint8Array(buf);
}

/**
 * Extracts text grouped by vertical lines/paragraphs from a PDF in the browser
 * and generates an editable .docx file.
 */
export async function convertPdfToWordInBrowser(
  file: File,
  onProgress?: (percent: number, label: string) => void
): Promise<PdfToWordResult> {
  const { loadPdfJs } = await import('@/lib/pdfjs-client');
  const pdfjs = await loadPdfJs();

  onProgress?.(10, 'Loading PDF...');
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data }).promise;
  const totalPages = pdf.numPages;

  const pagesParagraphs: string[][] = [];
  let totalWords = 0;

  for (let i = 1; i <= totalPages; i++) {
    onProgress?.(
      15 + Math.round(((i - 1) / totalPages) * 70),
      `Extracting text from page ${i} of ${totalPages}...`
    );
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();

    const lines: string[] = [];
    let currentLine = '';
    let lastY: number | null = null;

    for (const rawItem of textContent.items) {
      if (!('str' in rawItem)) continue;
      const item = rawItem as { str: string; transform?: number[] };
      const str = item.str;
      const y = item.transform ? Math.round(item.transform[5]) : null;

      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = str;
      } else {
        currentLine += (currentLine && str && !currentLine.endsWith(' ') ? ' ' : '') + str;
      }
      if (y !== null) lastY = y;
    }
    if (currentLine.trim()) lines.push(currentLine.trim());

    pagesParagraphs.push(lines);
    for (const l of lines) {
      totalWords += l.split(/\s+/).filter(Boolean).length;
    }
  }

  onProgress?.(90, 'Building Word (.docx) document...');
  const bytes = await buildDocxFromPages(pagesParagraphs);
  const blob = new Blob([new Uint8Array(bytes)], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
  onProgress?.(100, 'Done!');

  const previewText = pagesParagraphs.flat().slice(0, 12).join('\n');
  return { blob, pageCount: totalPages, wordCount: totalWords, previewText };
}
