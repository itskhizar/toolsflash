import type { ToolConfig } from '@/lib/tool-types';

export const wordToPdfConfig: ToolConfig = {
  slug: 'word-to-pdf',
  name: 'Word to PDF',
  category: 'pdf',
  seoTitle: 'Word to PDF Converter Free — .docx to PDF Online | ToolsFlash',
  seoDescription:
    'Convert Microsoft Word (.docx) documents into clean, print-ready PDF files directly in your browser. Zero uploads, instant download.',
  h1: 'Convert Word (.docx) to PDF Online',
  intro:
    'Turn Microsoft Word (.docx) resumes, essays, and business reports into cleanly paginated, universal PDF files right inside your browser—zero cloud uploads and zero watermarks.',
  shortDescription: 'Convert Word (.docx) files into clean, paginated PDFs locally.',
  icon: 'word-pdf',
  howTo: [
    'Drag and drop your Microsoft Word (.docx) file into the upload zone.',
    'Select your preferred PDF Page Size (A4 or US Letter), font style, and optional page numbers.',
    'Click "Convert to PDF" to parse the document and render paginated PDF pages locally.',
    'Click "Download PDF" to save your ready-to-share document.',
  ],
  faq: [
    {
      q: 'Does Word to PDF send my .docx document to an external server?',
      a: 'Never. ToolsFlash parses your .docx archive inside your browser using Mammoth and builds the PDF locally using jsPDF.',
    },
    {
      q: 'Which Word file formats are supported?',
      a: 'Standard modern Microsoft Word documents (.docx) created in Word, Google Docs, Apple Pages, or LibreOffice are supported.',
    },
    {
      q: 'Will long multi-page Word files automatically break across pages?',
      a: 'Yes. Headings, paragraphs, and lists flow cleanly across as many A4 or US Letter pages as needed with automatic footer page numbers.',
    },
    {
      q: 'Why convert Word to PDF before emailing a resume or proposal?',
      a: 'PDFs prevent font substitution, margin shifts, and accidental edits—ensuring recruiters and clients see a crisp, consistent document on any device.',
    },
  ],
  related: ['pdf-to-word', 'merge-pdf', 'resume-builder'],
  keywords: ['word to pdf', 'docx to pdf', 'convert word to pdf free', 'docx to pdf browser'],
  sections: [
    {
      heading: 'Share Consistent PDFs From Word Documents Without Installing Office',
      body: 'Need to submit a .docx resume, cover letter, or client contract in PDF format on a computer without Microsoft Word installed? ToolsFlash reads the XML structure inside your .docx file directly in the browser and outputs a crisp, automatically paginated PDF in seconds.',
    },
    {
      heading: 'Zero Cloud Exposure for Sensitive Files',
      body: 'Employment agreements, academic papers, and financial proposals contain private details. Converting locally in your browser guarantees that no copy of your Word file is ever uploaded or retained on a third-party server.',
    },
    {
      heading: 'Customizable Paper Size & Page Numbering',
      body: 'Choose US Letter for North American submissions or A4 for UK/European/international formatting, pick clean typography, and toggle automatic page numbering before exporting.',
    },
  ],
};
