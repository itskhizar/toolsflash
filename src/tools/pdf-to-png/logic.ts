export interface RenderedPngPage {
  pageNumber: number;
  filename: string;
  dataUrl: string;
  blob: Blob;
  width: number;
  height: number;
}

export interface PdfToPngOptions {
  scale: number;
  baseName: string;
  whiteBackground?: boolean;
}

/**
 * Builds a clean, zero-padded PNG filename for a rendered PDF page.
 */
export function buildPngFilename(
  baseName: string,
  pageNumber: number,
  totalPages: number
): string {
  const cleanedBase =
    baseName
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9-_]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase() || 'document';
  const digits = Math.max(2, String(Math.max(1, Math.floor(totalPages))).length);
  const safePage = Math.max(1, Math.floor(pageNumber));
  const padded = String(safePage).padStart(digits, '0');
  return `${cleanedBase}-page-${padded}.png`;
}

/**
 * Estimates rasterized output size in megapixels for a PDF page in points at a given scale.
 */
export function estimateRasterMegapixels(
  widthPt: number,
  heightPt: number,
  scale: number
): number {
  if (
    !Number.isFinite(widthPt) ||
    !Number.isFinite(heightPt) ||
    !Number.isFinite(scale) ||
    widthPt <= 0 ||
    heightPt <= 0 ||
    scale <= 0
  ) {
    return 0;
  }
  const pixels = widthPt * scale * (heightPt * scale);
  return Math.round((pixels / 1_000_000) * 100) / 100;
}

/**
 * Renders every page of a PDF file to lossless PNG via pdfjs-dist + HTML5 Canvas.
 */
export async function renderPdfToPngs(
  file: File,
  options: PdfToPngOptions,
  onProgress?: (percent: number, label: string) => void
): Promise<RenderedPngPage[]> {
  const { loadPdfJs } = await import('@/lib/pdfjs-client');
  const pdfjs = await loadPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data }).promise;
  const total = pdf.numPages;
  const whiteBg = options.whiteBackground ?? true;
  const results: RenderedPngPage[] = [];

  for (let i = 1; i <= total; i++) {
    onProgress?.(Math.round(((i - 1) / total) * 95), `Rendering page ${i} of ${total} to PNG...`);
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: options.scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context is unavailable.');
    }

    if (whiteBg) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    await page.render({ canvasContext: ctx, viewport, canvas }).promise;

    const dataUrl = canvas.toDataURL('image/png');
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed to encode PNG image.'))),
        'image/png'
      );
    });

    results.push({
      pageNumber: i,
      filename: buildPngFilename(options.baseName, i, total),
      dataUrl,
      blob,
      width: canvas.width,
      height: canvas.height,
    });
  }

  onProgress?.(100, `Rendered ${total} lossless PNG ${total === 1 ? 'page' : 'pages'}!`);
  return results;
}

/**
 * Bundles rendered PNG pages into a single ZIP archive locally via JSZip.
 */
export async function bundlePngsAsZip(pages: RenderedPngPage[]): Promise<Blob> {
  const JSZip = (await import('jszip')).default;
  const zip = new JSZip();
  for (const page of pages) {
    zip.file(page.filename, page.blob);
  }
  return zip.generateAsync({ type: 'blob' });
}
