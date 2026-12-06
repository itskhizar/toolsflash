import type { ToolConfig } from '@/lib/tool-types';

export const ocrImageToTextConfig: ToolConfig = {
  slug: 'ocr-image-to-text',
  name: 'OCR (Image to Text)',
  category: 'text',
  badge: 'AI OCR',
  seoTitle: 'Free Image to Text (OCR) Online — Extract Text | ToolsFlash',
  seoDescription:
    'Extract editable text from screenshots, scanned pages, and photos right in your browser using Tesseract.js OCR. 100% private with zero uploads.',
  h1: 'Image to Text Converter (Free Online OCR)',
  intro:
    'Turn screenshots, photos of printed pages, receipts, and scanned documents into editable, copyable text directly inside your browser—powered by client-side Tesseract OCR with zero server uploads.',
  shortDescription: 'Extract copyable text from screenshots and scanned photos locally.',
  icon: 'ocr',
  howTo: [
    'Upload or drop a JPG, PNG, or WebP screenshot or scanned document photo.',
    'Choose the document language (English, Spanish, French, German, or Portuguese).',
    'Click "Extract Text (OCR)"—the lightweight WebAssembly engine loads on demand and reads the image locally.',
    'Copy the extracted text in one click or download it as a clean .txt file.',
  ],
  faq: [
    {
      q: 'Are my screenshots or receipts uploaded to a cloud OCR API?',
      a: 'No! ToolsFlash runs Tesseract.js (WebAssembly OCR) directly inside your browser tab. Only the language model file is fetched once and cached locally; your image never leaves your device.',
    },
    {
      q: 'How can I get the highest OCR text accuracy?',
      a: 'Use well-lit, straight, high-contrast images with clear dark text on a light background. Cropping out noisy borders before scanning also improves recognition accuracy.',
    },
    {
      q: 'Why does the first OCR run take a few seconds?',
      a: 'To keep the page blazing fast for every visitor, the Tesseract OCR engine and language model lazy-load only when you click "Extract Text". Subsequent scans run much faster.',
    },
    {
      q: 'Can I turn the extracted text directly into a PDF?',
      a: 'Yes! Copy the extracted text and paste it into our free Text to PDF tool to export a cleanly formatted, paginated PDF.',
    },
  ],
  related: ['text-to-pdf', 'word-counter', 'pdf-to-word'],
  keywords: ['ocr online', 'image to text', 'extract text from image', 'screenshot to text free'],
  sections: [
    {
      heading: 'Copy Text From Any Screenshot, Photo, or Scanned Receipt',
      body: 'Retyping paragraphs from a screenshot, book page, whiteboard slide, or paper invoice wastes time and invites typos. ToolsFlash Optical Character Recognition (OCR) scans printed letters directly in your browser and converts them into clean editable text ready to paste into emails, spreadsheets, or notes.',
    },
    {
      heading: 'Lazy-Loaded WebAssembly OCR for Speed & Privacy',
      body: 'Because the Tesseract.js engine loads strictly on demand inside your browser, the page stays lightweight and instant—and sensitive documents such as bills, IDs, or study notes are never uploaded to third-party servers.',
    },
    {
      heading: 'Multi-Language Support + One-Click Export',
      body: 'Switch seamlessly between English, Spanish, French, German, and Portuguese recognition packs, review confidence scores, edit the output right in the box, or export straight to a .txt file.',
    },
  ],
};
