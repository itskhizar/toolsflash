export type OcrLanguage = 'eng' | 'spa' | 'fra' | 'deu' | 'por';

export interface OcrResult {
  text: string;
  confidence: number;
}

/**
 * Lazy-loads tesseract.js strictly inside the browser when the user starts OCR.
 */
export async function runBrowserOcr(
  file: File,
  language: OcrLanguage,
  onProgress?: (percent: number, label: string) => void
): Promise<OcrResult> {
  onProgress?.(5, 'Loading Tesseract OCR engine...');
  const Tesseract = await import('tesseract.js');
  const res = await Tesseract.recognize(file, language, {
    logger: (msg) => {
      if (typeof msg.progress === 'number') {
        const pct = Math.max(5, Math.min(99, Math.round(msg.progress * 100)));
        onProgress?.(pct, msg.status || 'Recognizing text...');
      }
    },
  });
  onProgress?.(100, 'OCR complete!');
  return {
    text: (res.data.text || '').trim(),
    confidence: Math.round(res.data.confidence || 0),
  };
}
