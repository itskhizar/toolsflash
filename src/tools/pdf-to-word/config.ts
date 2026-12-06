import type { ToolConfig } from '@/lib/tool-types';

export const pdfToWordConfig: ToolConfig = {
  slug: 'pdf-to-word',
  name: 'PDF to Word',
  category: 'pdf',
  badge: 'Popular',
  seoTitle: 'PDF to Word Converter Free — Export .docx Online | ToolsFlash',
  seoDescription:
    'Convert PDF documents into editable Microsoft Word (.docx) files directly in your browser. Zero uploads, preserves paragraphs and page breaks.',
  h1: 'Convert PDF to Word (.docx) Online',
  intro:
    'Transform text-based PDF reports, contracts, and resumes into clean, editable Microsoft Word (.docx) documents directly inside your browser—zero server uploads and zero watermarks.',
  shortDescription: 'Convert PDF documents to editable Word (.docx) files locally.',
  icon: 'pdf-word',
  howTo: [
    'Drop a PDF file into the workspace or click to pick one from your computer or phone.',
    'Click "Convert to Word (.docx)" to extract structured lines and paragraphs locally.',
    'Preview the extracted text summary and page count right on the page.',
    'Click "Download .docx" to open and edit your document in Microsoft Word, Google Docs, or LibreOffice.',
  ],
  faq: [
    {
      q: 'Does PDF to Word produce a real Microsoft Word .docx file?',
      a: 'Yes. ToolsFlash builds a genuine OpenXML .docx document right inside your browser using the docx library, compatible with Microsoft Word, Google Docs, Apple Pages, and LibreOffice Writer.',
    },
    {
      q: 'Are my PDF contracts or resumes uploaded anywhere?',
      a: 'No. Text extraction and .docx generation happen 100% locally in your browser memory. Nothing is transmitted over the internet.',
    },
    {
      q: 'What if my PDF is a scanned photo with no selectable text?',
      a: 'PDF to Word works best on digitally created PDFs with selectable text. For scanned images or camera photos, run your file through our OCR (Image to Text) tool first.',
    },
    {
      q: 'Are page breaks preserved in the Word document?',
      a: 'Yes. Each PDF page is neatly structured with clean paragraph spacing and page breaks so multi-page reports stay organized.',
    },
  ],
  related: ['word-to-pdf', 'ocr-image-to-text', 'compress-pdf'],
  keywords: ['pdf to word', 'pdf to docx', 'convert pdf to word free', 'editable word from pdf'],
  sections: [
    {
      heading: 'Edit Locked PDF Text in Microsoft Word or Google Docs',
      body: 'PDFs are designed for consistent viewing and printing, not quick editing. When you need to update a contract clause, revise an old resume, or reuse text from a report, ToolsFlash extracts the text flow page by page and packages it into a genuine .docx document you can edit immediately.',
    },
    {
      heading: '100% Browser-Side Document Privacy',
      body: 'Legal briefs, HR resumes, medical paperwork, and financial statements should never sit on third-party conversion servers. By combining PDF.js text extraction with client-side .docx assembly, ToolsFlash converts your files strictly on your own machine.',
    },
    {
      heading: 'Clean Paragraph Grouping Without Cluttered Text Boxes',
      body: 'Instead of dumping dozens of rigid, uneditable floating text boxes onto a page, ToolsFlash groups lines by vertical layout into natural paragraphs—making editing in Word or Google Docs effortless.',
    },
  ],
};
