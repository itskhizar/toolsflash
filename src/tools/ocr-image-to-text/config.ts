import type { ToolConfig } from '@/lib/tool-types';

export const ocrImageToTextConfig: ToolConfig = {
  slug: 'ocr-image-to-text',
  name: 'OCR (Image to Text)',
  category: 'text',
  badge: 'OCR',
  privacyBadge: 'Image stays local — language data loads on demand',
  seoTitle: 'OCR Online Image to Text Free - Extract Text | ToolsFlash',
  seoDescription:
    'Free online OCR image to text converter. Extract editable text from JPG, PNG screenshots, receipts, and scanned pages locally in your browser—zero uploads.',
  h1: 'Image to Text Converter (Free Online OCR)',
  intro:
    'OCR (Image to Text) extracts copyable, editable text from screenshots, receipts, and scanned document photos in your browser.',
  shortDescription: 'Extract copyable text from screenshots and scanned photos locally.',
  icon: 'ocr',
  howTo: [
    'Upload or drop a JPG, PNG, or WebP screenshot, receipt, or scanned page photo.',
    'Select the language that matches your document (English, Spanish, French, German, or Portuguese).',
    'Click "Extract Text (OCR)" to run the WebAssembly Tesseract.js recognition engine inside your browser.',
    'Review the extracted text, edit if needed, and click "Copy Text" or download as a .txt file.',
  ],
  whyUse: [
    'Eliminates manual retyping from screenshots, book pages, presentation slides, and printed receipts.',
    'Runs optical character recognition locally in WebAssembly so your image file itself is never uploaded to a cloud OCR server.',
    'Lazy-loads the OCR engine only when you click scan, keeping initial page load fast and light.',
    'Supports five major languages with confidence readout and one-click copy or .txt download.',
  ],
  tips: [
    'Use crisp, well-lit, straight-on images with high contrast (dark text on a light background) for the highest word accuracy.',
    'Crop out dark borders, desk backgrounds, or skewed edges before scanning so Tesseract focuses strictly on the text block.',
    'If you are scanning a multi-page PDF, export individual pages with PDF to JPG first and then run OCR on the page you need.',
  ],
  privacyNote:
    'Your image stays strictly on your device and is never uploaded to ToolsFlash or a cloud OCR API. When you click Extract Text, your browser downloads open-source Tesseract.js WebAssembly and language training data on demand to process the image locally.',
  limitations: [
    'Works best on clear printed or typed text; cursive handwriting, decorative fonts, blurry camera shots, or heavy shadows reduce accuracy.',
    'First-time runs for a selected language require an internet connection to fetch the open-source language model (typically a few megabytes) before scanning locally.',
    'Complex multi-column tables, spreadsheets, and mathematical formulas are extracted as plain text and may require light manual cleanup.',
  ],
  faq: [
    {
      q: 'Are my screenshots or receipts uploaded to a cloud OCR server?',
      a: 'No. Tesseract.js runs locally in your browser via WebAssembly. Your browser fetches only the open-source language data file on demand, while your scanned image stays completely on your device.',
    },
    {
      q: 'How can I get the highest OCR accuracy?',
      a: 'Use a straight, sharp, high-contrast image with printed dark text on a clean light background, and select the exact document language before scanning.',
    },
    {
      q: 'Why does the first OCR scan take a few seconds?',
      a: 'To keep pages fast, the WebAssembly engine and language training file lazy-load only when you start a scan. Additional scans in the same language run much faster.',
    },
    {
      q: 'Can I turn extracted text directly into a PDF?',
      a: 'Yes. Copy the extracted text and paste it into ToolsFlash Text to PDF to export a clean paginated PDF document.',
    },
  ],
  related: ['text-to-pdf', 'word-counter', 'pdf-to-jpg', 'pdf-to-word'],
  keywords: [
    'ocr online',
    'image to text',
    'image to text converter',
    'extract text from image',
    'extract text from jpg png images',
    'jpg to text ocr free',
    'screenshot to text free',
  ],
};
