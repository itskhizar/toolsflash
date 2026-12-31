import type { ToolConfig } from '@/lib/tool-types';

export const textToPdfConfig: ToolConfig = {
  slug: 'text-to-pdf',
  name: 'Text to PDF',
  category: 'text',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Text to PDF Converter Free - Plain Text to PDF | ToolsFlash',
  seoDescription:
    'Convert plain text, notes, or .txt files into a clean multi-page PDF with custom fonts, margins, and page numbers right in your browser.',
  h1: 'Convert Text to PDF Online',
  intro:
    'Text to PDF formats plain text, notes, or .txt files into a cleanly paginated PDF document, right in your browser.',
  shortDescription: 'Convert plain text or .txt files into clean, paginated PDFs.',
  icon: 'text-pdf',
  howTo: [
    'Type or paste your plain text into the workspace, or click "Load .txt File" to open a text file from your device.',
    'Enter an optional document title to display neatly at the top of page one.',
    'Choose your Page Size (A4 or US Letter), Font Family (Helvetica, Times, or Courier), Font Size, and optional Page Numbers.',
    'Click "Generate PDF" to create the multi-page document locally and download it immediately.',
  ],
  whyUse: [
    'Turns raw notes, meeting summaries, logs, or .txt exports into clean shareable PDFs without opening heavy word processors.',
    'Automatically wraps lines and breaks long documents across multiple pages with optional "Page X of Y" footers.',
    'Offers sans-serif, serif, and monospace fonts to match essays, formal letters, or code snippets.',
    'Produces selectable-text PDFs locally with zero watermarks, uploads, or account prompts.',
  ],
  tips: [
    'Choose Courier (monospace) at 10 pt or 11 pt when exporting terminal logs, CSV snippets, or indented source code.',
    'Choose US Letter for North American printing and A4 for international sharing, essays, and handouts.',
    'Leave a blank line between paragraphs in your input text so sections breathe cleanly on the printed PDF.',
  ],
  privacyNote:
    'Text to PDF builds your PDF completely inside your browser tab using jsPDF. Imported .txt files and typed drafts never leave your computer or phone.',
  limitations: [
    'Formats plain text only; Markdown syntax, HTML tags, inline images, and custom bold/italic spans are rendered literally as plain text.',
    'Uses standard built-in PDF fonts (Helvetica, Times, Courier), which focus on Latin character sets and may not render emojis or non-Latin scripts.',
    'Very large files with tens of thousands of lines take a few seconds to wrap and paginate in browser memory.',
  ],
  faq: [
    {
      q: 'Does Text to PDF automatically split long documents across multiple pages?',
      a: 'Yes. ToolsFlash calculates line heights and margins automatically so long notes, essays, or log files flow cleanly onto new pages without clipping text.',
    },
    {
      q: 'Can I upload a .txt or .md file instead of pasting text?',
      a: 'Yes. Click "Load .txt File" to read a local plain text file directly into the browser editor with zero server uploads.',
    },
    {
      q: 'Are my notes or private drafts sent anywhere?',
      a: 'No. PDF rendering runs completely inside your browser via jsPDF, so nothing you paste or import leaves your device.',
    },
    {
      q: 'Which fonts and page sizes are supported?',
      a: 'Pick Helvetica (sans-serif), Times (serif), or Courier (monospace) on either A4 or US Letter pages with adjustable font sizes.',
    },
    {
      q: 'Can I add page numbers to my generated PDF?',
      a: 'Yes. Keep "Include page numbers" enabled to add a clean "Page X of Y" footer to every page.',
    },
  ],
  related: ['privacy-policy-nda-generator', 'sign-pdf', 'word-counter', 'text-case-converter', 'merge-pdf'],
  keywords: ['text to pdf', 'txt to pdf', 'plain text to pdf converter', 'notes to pdf free'],
};
