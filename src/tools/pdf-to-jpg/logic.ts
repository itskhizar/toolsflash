export interface RenderedPdfPage {
  pageNumber: number;
  filename: string;
  dataUrl: string;
  blob: Blob;
  width: number;
  height: number;
}

export interface PdfToImageOptions {
  format: 'image/jpeg' | 'image/png';
  scale: number;
  quality: number;
  baseName: string;
}

export async function renderPdfToImages(
  file: File,
  options: PdfToImageOptions,
  onProgress?: (percent: number, label: string) => void
): Promise<RenderedPdfPage[]> {
  const { loadPdfJs } = await import('@/lib/pdfjs-client');
  const pdfjs = await loadPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data }).promise;
  const total = pdf.numPages;
  const ext = options.format === 'image/png' ? 'png' : 'jpg';
  const results: RenderedPdfPage[] = [];

  for (let i = 1; i <= total; i++) {
    onProgress?.(Math.round(((i - 1) / total) * 95), `Rendering page ${i} of ${total}...`);
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: options.scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context is unavailable.');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport, canvas }).promise;

    const dataUrl = canvas.toDataURL(options.format, options.quality);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed to encode image.'))),
        options.format,
        options.quality
      );
    });

    const padded = String(i).padStart(2, '0');
    results.push({
      pageNumber: i,
      filename: `${options.baseName}-page-${padded}.${ext}`,
      dataUrl,
      blob,
      width: canvas.width,
      height: canvas.height,
    });
  }

  onProgress?.(100, `Rendered ${total} page(s)!`);
  return results;
}

export async function bundleImagesAsZip(pages: RenderedPdfPage[]): Promise<Blob> {
  const JSZip = (await import('jszip')).default;
  const zip = new JSZip();
  for (const page of pages) {
    zip.file(page.filename, page.blob);
  }
  return zip.generateAsync({ type: 'blob' });
}
