import type { ToolConfig } from '@/lib/tool-types';

export const mergePdfConfig: ToolConfig = {
  slug: 'merge-pdf',
  name: 'Merge PDF',
  category: 'pdf',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Merge PDF Online Free - Combine PDFs Instantly | ToolsFlash',
  seoDescription:
    'Combine multiple PDF files into one document directly in your browser. Reorder pages, merge instantly, and keep files private with zero uploads.',
  h1: 'Merge PDF Files Online',
  intro:
    'Merge PDF combines several PDF files into one organized document, right in your browser.',
  shortDescription: 'Combine multiple PDFs into one file, reorder freely, zero uploads.',
  icon: 'merge',
  howTo: [
    'Drag and drop two or more PDF files into the workspace, or click "Choose Files" to select them from your device.',
    'Check the detected page count on each file and use the up and down buttons to arrange them in the exact reading order.',
    'Enter an optional custom filename for the combined PDF document.',
    'Click "Merge PDFs" to join the files locally, then click "Download Merged PDF".',
  ],
  whyUse: [
    'Keeps sensitive resumes, bank statements, leases, and tax packets on your device without cloud uploads.',
    'Copies pages directly at the PDF object level so selectable text, fonts, and vector graphics stay crisp.',
    'Displays each file size and page count upfront so you never merge the wrong draft by mistake.',
    'Works instantly on desktop and mobile browsers with zero watermarks or registration walls.',
  ],
  tips: [
    'Place cover letters or summary sheets first using the reorder buttons before clicking Merge PDFs.',
    'If one of your source attachments is a JPG or PNG photo, convert it with JPG to PDF first so every page shares matching dimensions.',
    'If the combined packet exceeds an email or portal upload limit, run the merged file through Compress PDF afterward.',
  ],
  privacyNote:
    'Merge PDF runs completely inside your browser tab using pdf-lib. Zero document bytes are transmitted over the network or stored on ToolsFlash servers.',
  limitations: [
    'Accepts standard .pdf files only; convert Word documents or images to PDF first before merging.',
    'PDFs locked with a user open password must be unlocked prior to merging in the browser.',
    'There is no artificial file count limit, though keeping combined totals under 100 MB ensures fast processing on phones and laptops.',
  ],
  faq: [
    {
      q: 'Are my PDF files uploaded to a server when I merge them?',
      a: 'No. ToolsFlash runs inside your web browser using client-side JavaScript (pdf-lib). Your PDF files never leave your computer or phone.',
    },
    {
      q: 'Is there a limit on how many PDF files I can combine?',
      a: 'There is no artificial count limit or daily cap. Practical limits depend only on your device memory—keeping total batches under 100 MB is recommended for smooth speed.',
    },
    {
      q: 'Will merging PDFs reduce document quality or remove selectable text?',
      a: 'No. Pages are copied directly at the PDF object level without rasterizing them to images, so text stays searchable and vector graphics stay sharp.',
    },
    {
      q: 'Can I merge password-protected or encrypted PDFs?',
      a: 'PDFs with edit restrictions that open without a password usually merge fine, while PDFs locked with a user open password must be unlocked first.',
    },
    {
      q: 'Does Merge PDF work on mobile phones and tablets?',
      a: 'Yes. It runs smoothly in modern Chrome, Safari, Edge, and Firefox browsers on iOS, Android, Windows, macOS, and Linux.',
    },
  ],
  related: ['split-pdf', 'compress-pdf', 'jpg-to-pdf'],
  keywords: [
    'merge pdf',
    'combine pdf files free',
    'join pdf files online',
    'pdf combiner free',
    'merge pdf without uploading',
    'merge pdf online no limit',
  ],
};
