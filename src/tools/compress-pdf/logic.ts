export type PdfCompressionPreset = 'lossless' | 'balanced' | 'extreme';

export interface CompressPdfResult {
  bytes: Uint8Array;
  originalSize: number;
  compressedSize: number;
  savedPercent: number;
  pageCount: number;
}

/**
 * Lossless structural optimization (works in both Node/Vitest and browser):
 * copies pages into a clean PDF with object streams enabled and strips bloated metadata.
 */
export async function compressPdfLossless(inputBytes: Uint8Array): Promise<CompressPdfResult> {
  const { PDFDocument } = await import('pdf-lib');
  const src = await PDFDocument.load(inputBytes, { ignoreEncryption: true });
  const out = await PDFDocument.create();
  const indices = src.getPageIndices();
  const copied = await out.copyPages(src, indices);
  for (const page of copied) {
    out.addPage(page);
  }
  out.setProducer('ToolsFlash');
  out.setCreator('ToolsFlash');
  const bytes = await out.save({ useObjectStreams: true, addDefaultPage: false });
  const savedBytes = Math.max(0, inputBytes.byteLength - bytes.byteLength);
  const savedPercent =
    inputBytes.byteLength > 0 ? Math.round((savedBytes / inputBytes.byteLength) * 100) : 0;

  return {
    bytes,
    originalSize: inputBytes.byteLength,
    compressedSize: bytes.byteLength,
    savedPercent,
    pageCount: indices.length,
  };
}

/**
 * Browser-only raster compression using PDF.js + Canvas JPEG re-encoding + pdf-lib.
 * Ideal for image-heavy scans and photo PDFs.
 */
export async function compressPdfInBrowser(
  file: File,
  preset: PdfCompressionPreset,
  onProgress?: (percent: number, label: string) => void
): Promise<CompressPdfResult> {
  const inputBytes = new Uint8Array(await file.arrayBuffer());

  if (preset === 'lossless') {
    onProgress?.(40, 'Optimizing PDF object streams...');
    const res = await compressPdfLossless(inputBytes);
    onProgress?.(100, 'Compression complete!');
    return res;
  }

  const { loadPdfJs } = await import('@/lib/pdfjs-client');
  const pdfjs = await loadPdfJs();
  onProgress?.(10, 'Loading PDF pages...');
  const loadingTask = pdfjs.getDocument({ data: inputBytes.slice() });
  const pdf = await loadingTask.promise;

  const scale = preset === 'extreme' ? 1.15 : 1.5;
  const quality = preset === 'extreme' ? 0.55 : 0.75;

  const { PDFDocument } = await import('pdf-lib');
  const outPdf = await PDFDocument.create();
  const totalPages = pdf.numPages;

  for (let i = 1; i <= totalPages; i++) {
    onProgress?.(
      15 + Math.round(((i - 1) / totalPages) * 75),
      `Compressing page ${i} of ${totalPages}...`
    );
    const page = await pdf.getPage(i);
    const origViewport = page.getViewport({ scale: 1 });
    const renderViewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(renderViewport.width));
    canvas.height = Math.max(1, Math.floor(renderViewport.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: renderViewport, canvas }).promise;

    const jpegDataUrl = canvas.toDataURL('image/jpeg', quality);
    const jpegBytes = Uint8Array.from(atob(jpegDataUrl.split(',')[1]), (c) => c.charCodeAt(0));
    const embedded = await outPdf.embedJpg(jpegBytes);
    const outPage = outPdf.addPage([origViewport.width, origViewport.height]);
    outPage.drawImage(embedded, {
      x: 0,
      y: 0,
      width: origViewport.width,
      height: origViewport.height,
    });
  }

  onProgress?.(95, 'Finalizing compressed PDF...');
  const bytes = await outPdf.save({ useObjectStreams: true });
  onProgress?.(100, 'Done!');

  const savedBytes = Math.max(0, inputBytes.byteLength - bytes.byteLength);
  const savedPercent =
    inputBytes.byteLength > 0 ? Math.round((savedBytes / inputBytes.byteLength) * 100) : 0;

  return {
    bytes,
    originalSize: inputBytes.byteLength,
    compressedSize: bytes.byteLength,
    savedPercent,
    pageCount: totalPages,
  };
}
