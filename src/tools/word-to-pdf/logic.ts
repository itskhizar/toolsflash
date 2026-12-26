import { textToPdfBytes, type TextPdfFont, type TextPdfPageSize } from '@/tools/text-to-pdf/logic';

export interface WordToPdfOptions {
  font: TextPdfFont;
  fontSize: number;
  pageSize: TextPdfPageSize;
  includePageNumbers: boolean;
}

export interface WordToPdfResult {
  bytes: Uint8Array;
  pageCount: number;
  wordCount: number;
}

export async function convertDocxBufferToPdf(
  arrayBuffer: ArrayBuffer,
  title: string,
  options: WordToPdfOptions
): Promise<WordToPdfResult> {
  const mammoth = await import('mammoth');
  const extracted = await mammoth.extractRawText({ arrayBuffer });
  const rawText = (extracted.value || '').trim();
  if (!rawText) {
    throw new Error('Could not find readable text inside this .docx file.');
  }

  const wordCount = rawText.split(/\s+/).filter(Boolean).length;
  const pdf = await textToPdfBytes(rawText, {
    title,
    font: options.font,
    fontSize: options.fontSize,
    pageSize: options.pageSize,
    includePageNumbers: options.includePageNumbers,
  });

  return {
    bytes: pdf.bytes,
    pageCount: pdf.pageCount,
    wordCount,
  };
}
