import type { ToolConfig } from '@/lib/tool-types';

export const textToPdfConfig: ToolConfig = {
  slug: 'text-to-pdf',
  name: 'Text to PDF',
  category: 'text',
  seoTitle: 'Text to PDF Converter Free — Plain Text to PDF | ToolsFlash',
  seoDescription:
    'Convert plain text, notes, or .txt files into a clean multi-page PDF with custom fonts, margins, and page numbers right in your browser.',
  h1: 'Convert Text to PDF Online',
  intro:
    'Turn plain text, meeting notes, drafts, or .txt files into a clean, automatically paginated PDF document right inside your browser. Choose font style, size, margins, and page numbers—zero uploads.',
  shortDescription: 'Convert plain text or .txt files into clean, paginated PDFs.',
  icon: 'text-pdf',
  howTo: [
    'Type or paste your text into the editor, or click "Load .txt File" to import a plain text document from your device.',
    'Add an optional document title to appear cleanly at the top of page one.',
    'Choose your preferred Page Size (A4 or US Letter), Font Family, Font Size, and toggle Page Numbers.',
    'Click "Generate PDF" to create your paginated document locally and download it immediately.',
  ],
  faq: [
    {
      q: 'Does Text to PDF automatically split long documents across multiple pages?',
      a: 'Yes. ToolsFlash measures line heights and margins automatically so long articles, essays, or log files wrap cleanly onto new pages without cutting text off at the bottom.',
    },
    {
      q: 'Can I upload a .txt or .md file instead of pasting text?',
      a: 'Yes. Click "Load .txt File" to read any plain text or Markdown file directly into the browser editor—still with zero server uploads.',
    },
    {
      q: 'Are my notes or private drafts sent anywhere?',
      a: 'No. The PDF is generated completely inside your browser tab using jsPDF. Nothing you type or import leaves your computer.',
    },
    {
      q: 'Which fonts and page sizes are supported?',
      a: 'You can pick between clean sans-serif (Helvetica), classic serif (Times), or monospace (Courier) fonts on either A4 or US Letter paper with customizable font sizes.',
    },
    {
      q: 'Can I add page numbers to my generated PDF?',
      a: 'Yes. Keep "Include page numbers" enabled to print a subtle "Page X of Y" footer on every page.',
    },
  ],
  related: ['merge-pdf', 'split-pdf', 'jpg-to-pdf'],
  keywords: ['text to pdf', 'txt to pdf', 'plain text to pdf converter', 'notes to pdf free'],
  sections: [
    {
      heading: 'Instant Multi-Page PDFs From Plain Text',
      body: 'Sometimes you have raw notes, source code snippets, a draft cover letter, or a .txt export and simply want a clean, shareable PDF without opening a heavy desktop word processor. ToolsFlash Text to PDF wraps paragraphs automatically, respects blank lines between sections, and breaks pages cleanly so multi-page documents look tidy on the very first try.',
    },
    {
      heading: 'Clean Typography for Notes, Code, and Reports',
      body: 'Pick Helvetica for modern memos and study notes, Times for formal letters and essays, or Courier monospace when exporting logs, checklists, or code snippets. Adjust font size, page format (A4 for international printing or US Letter for North America), and optional page numbering in seconds.',
    },
    {
      heading: '100% Client-Side Privacy',
      body: 'Whether you are converting personal journal entries, client briefs, or internal server logs, every character stays strictly inside your local browser session. No accounts, no uploads, and no watermarks.',
    },
  ],
};
