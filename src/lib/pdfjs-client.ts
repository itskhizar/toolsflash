/**
 * Lazily loads pdfjs-dist only inside the browser and configures its worker URL
 * cleanly so Astro SSR and Vitest never choke on DOMMatrix/Canvas globals.
 */
export async function loadPdfJs() {
  const pdfjs = await import('pdfjs-dist');
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url
    ).toString();
  }
  return pdfjs;
}
