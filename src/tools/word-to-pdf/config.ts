import type { ToolConfig } from '@/lib/tool-types';

export const wordToPdfConfig: ToolConfig = {
  slug: 'word-to-pdf',
  name: 'Word to PDF',
  category: 'pdf',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Word to PDF Converter Free - .docx to PDF | ToolsFlash',
  seoDescription:
    'Convert Microsoft Word (.docx) documents into clean, print-ready PDF files directly in your browser. Zero uploads, instant download.',
  h1: 'Convert Word (.docx) to PDF Online',
  intro:
    'Word to PDF converts Microsoft Word (.docx) documents into cleanly paginated PDF files, right in your browser.',
  shortDescription: 'Convert Word (.docx) files into clean, paginated PDFs locally.',
  icon: 'word-pdf',
  howTo: [
    'Drag and drop your Microsoft Word (.docx) file into the workspace or click to select it.',
    'Choose your preferred Page Size (A4 or US Letter), font family, and optional page numbering.',
    'Click "Convert to PDF" to parse the document and paginate it locally in your browser.',
    'Click "Download PDF" to save your ready-to-share document.',
  ],
  whyUse: [
    'Turns .docx resumes, essays, and contracts into universal PDFs without needing Microsoft Office installed.',
    'Prevents font shifts, broken margins, and accidental edits when sharing files with recruiters or clients.',
    'Processes sensitive employment and academic files locally in browser memory with zero server uploads.',
    'Supports A4 and US Letter layouts plus optional automatic footer page numbers.',
  ],
  tips: [
    'Choose US Letter for North American job portals and schools, or A4 for UK, European, and international submissions.',
    'Use clear Word heading styles (Heading 1, Heading 2) and standard bullet lists for the cleanest visual hierarchy in the exported PDF.',
    'After exporting, combine your PDF resume with a cover letter or portfolio using Merge PDF.',
  ],
  privacyNote:
    'Word to PDF parses your .docx file locally using Mammoth and generates the PDF in your browser with jsPDF. Your document is never uploaded.',
  limitations: [
    'Supports modern .docx files only; legacy binary .doc files must be saved as .docx first.',
    'Focuses on clean text, headings, paragraphs, and lists—complex floating text boxes, custom macros, or multi-column desktop publishing layouts may simplify.',
    'Keep source documents under 50 MB for instant browser rendering.',
  ],
  faq: [
    {
      q: 'Does Word to PDF send my .docx document to an external server?',
      a: 'Never. ToolsFlash parses your .docx archive inside your browser using Mammoth and builds the PDF locally using jsPDF.',
    },
    {
      q: 'Which Word file formats are supported?',
      a: 'Modern Microsoft Word documents (.docx) saved from Microsoft Word, Google Docs, Apple Pages, or LibreOffice Writer are supported.',
    },
    {
      q: 'Will long multi-page Word files automatically break across pages?',
      a: 'Yes. Headings, paragraphs, and lists flow across as many A4 or US Letter pages as needed with optional footer page numbers.',
    },
    {
      q: 'Why convert Word to PDF before emailing a resume or proposal?',
      a: 'PDFs lock layout and prevent font substitution or accidental edits so recipients see a consistent document on any computer or phone.',
    },
  ],
  related: ['pdf-to-word', 'merge-pdf', 'resume-builder'],
  keywords: [
    'word to pdf',
    'docx to pdf',
    'convert word to pdf free',
    'convert doc to pdf online',
    'microsoft word to pdf no upload',
    'docx to pdf browser',
  ],
};
