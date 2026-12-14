import type { ToolConfig } from '@/lib/tool-types';

export const pdfToWordConfig: ToolConfig = {
  slug: 'pdf-to-word',
  name: 'PDF to Word',
  category: 'pdf',
  badge: 'Popular',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'PDF to Word Converter Free - Export .docx | ToolsFlash',
  seoDescription:
    'Convert text-based PDF documents into editable Microsoft Word (.docx) files directly in your browser. Zero uploads, clean paragraphs and page breaks.',
  h1: 'Convert PDF to Word (.docx) Online',
  intro:
    'PDF to Word converts text-based PDF documents into editable Microsoft Word (.docx) files, right in your browser.',
  shortDescription: 'Convert PDF documents to editable Word (.docx) files locally.',
  icon: 'pdf-word',
  howTo: [
    'Drop a PDF file into the workspace or click to pick one from your computer or phone.',
    'Click "Convert to Word (.docx)" to extract text lines and group paragraphs locally.',
    'Review the extracted page count and text preview directly on the screen.',
    'Click "Download .docx" to open and edit your document in Microsoft Word, Google Docs, or LibreOffice.',
  ],
  whyUse: [
    'Produces a genuine OpenXML .docx file compatible with Word, Google Docs, Apple Pages, and LibreOffice.',
    'Keeps contracts, legal drafts, and resumes private by extracting text strictly on your own machine.',
    'Groups text into clean, editable paragraphs instead of cluttered floating text boxes.',
    'Preserves page breaks between PDF pages so multi-page reports stay structured.',
  ],
  tips: [
    'Test whether text is selectable in your PDF viewer first—digitally exported PDFs convert with the cleanest paragraph structure.',
    'For scanned paper documents or camera photos with no selectable text, convert pages with PDF to JPG and extract text using OCR (Image to Text).',
    'After editing your .docx file, convert it back to a clean final PDF with Word to PDF.',
  ],
  privacyNote:
    'PDF to Word uses PDF.js and the client-side docx library inside your browser tab. Your PDF and exported Word file never leave your device.',
  limitations: [
    'Designed for text-based PDFs; image-only scanned PDFs require OCR before editable text can be extracted.',
    'Complex multi-column magazine layouts, floating graphics, and embedded vector tables are simplified into linear editable paragraphs.',
    'Password-locked PDFs must be unlocked before conversion; keep files under 100 MB for reliable browser performance.',
  ],
  faq: [
    {
      q: 'Does PDF to Word produce a real Microsoft Word .docx file?',
      a: 'Yes. ToolsFlash builds a genuine OpenXML .docx document inside your browser using the docx library, compatible with Microsoft Word, Google Docs, Apple Pages, and LibreOffice Writer.',
    },
    {
      q: 'Are my PDF contracts or resumes uploaded anywhere?',
      a: 'No. Text extraction and .docx generation happen locally in your browser memory. Nothing is transmitted over the internet.',
    },
    {
      q: 'What if my PDF is a scanned photo with no selectable text?',
      a: 'PDF to Word works best on digitally created PDFs with selectable text. For scanned images or camera photos, use our OCR (Image to Text) tool.',
    },
    {
      q: 'Are page breaks preserved in the Word document?',
      a: 'Yes. Each PDF page is separated cleanly with paragraph spacing and page breaks so multi-page reports remain organized.',
    },
  ],
  related: ['word-to-pdf', 'ocr-image-to-text', 'compress-pdf'],
  keywords: [
    'pdf to word',
    'pdf to docx converter free',
    'export pdf to word',
    'convert pdf to doc online',
    'convert pdf to word without uploading',
    'editable word from pdf',
    'pdf to word online private',
  ],
};
