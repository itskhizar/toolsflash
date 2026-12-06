import type { ToolConfig } from '@/lib/tool-types';

export const mergePdfConfig: ToolConfig = {
  slug: 'merge-pdf',
  name: 'Merge PDF',
  category: 'pdf',
  seoTitle: 'Merge PDF Online Free — Combine PDFs Instantly | ToolsFlash',
  seoDescription:
    'Combine multiple PDF files into one document directly in your browser. Reorder pages, merge instantly, and keep files 100% private with zero uploads.',
  h1: 'Merge PDF Files Online',
  intro:
    'Combine two or more PDF documents into a single organized file right inside your browser. Reorder files before merging and download immediately—your documents never touch a remote server.',
  shortDescription: 'Combine multiple PDFs into one file, reorder freely, zero uploads.',
  icon: 'merge',
  howTo: [
    'Drag and drop two or more PDF files into the dropzone, or click "Choose Files" to select them from your device.',
    'Review the page counts and use the up and down arrow buttons to put your PDFs in the exact order you want.',
    'Enter an optional custom output filename for your combined PDF document.',
    'Click "Merge PDFs" to combine all pages locally in your browser, then click "Download Merged PDF" to save the file.',
  ],
  faq: [
    {
      q: 'Are my PDF files uploaded to a server when I merge them?',
      a: 'No. ToolsFlash runs entirely inside your web browser using client-side JavaScript (pdf-lib). Your PDF files never leave your computer or phone, making it safe for contracts, invoices, tax forms, and personal records.',
    },
    {
      q: 'Is there a limit on how many PDF files I can combine?',
      a: 'There is no artificial count limit or daily cap. Practical limits depend only on your device memory—for very large sets over 100 MB, processing may take a few extra seconds.',
    },
    {
      q: 'Will merging PDFs reduce document quality or remove selectable text?',
      a: 'No. Pages are copied directly at the PDF object level without rasterizing them to images, so text remains searchable, vector graphics stay sharp, and original page dimensions are preserved.',
    },
    {
      q: 'Can I merge password-protected or encrypted PDFs?',
      a: 'PDFs with owner/edit restrictions that do not require an open password can usually be read, while PDFs locked with a user open password must be unlocked first before merging in the browser.',
    },
    {
      q: 'Does Merge PDF work on mobile phones and tablets?',
      a: 'Yes. The tool works in modern versions of Chrome, Safari, Edge, and Firefox across Windows, macOS, Linux, iOS, and Android.',
    },
  ],
  related: ['split-pdf', 'jpg-to-pdf', 'text-to-pdf'],
  keywords: ['merge pdf', 'combine pdf', 'join pdf files', 'pdf combiner free', 'merge pdf locally'],
  sections: [
    {
      heading: 'Why Merge PDFs Locally in Your Browser?',
      body: 'Most online PDF mergers require you to upload confidential contracts, bank statements, resumes, or medical records to third-party cloud servers, wait in a queue, and trust that your files are eventually deleted. ToolsFlash takes a privacy-first approach: the entire merging engine runs directly inside your browser tab. Because zero bytes are transmitted over the network, combining files is not only private by design—it is also dramatically faster on slow or metered internet connections.',
    },
    {
      heading: 'Exact Page Fidelity and Flexible File Ordering',
      body: 'When you add PDFs to the workspace, ToolsFlash inspects each file locally to show its size and total page count so you can verify everything before combining. You can rearrange documents in any sequence using the reorder buttons or add additional files mid-session. Because pages are copied directly between PDF structures rather than re-rendered, embedded fonts, hyperlinks, vector charts, and crisp print layouts stay intact in the final output.',
    },
    {
      heading: 'Common Everyday Use Cases',
      body: 'Students and researchers use Merge PDF to assemble title pages, chapters, and appendices into a single submission file. Small businesses bundle monthly receipts, invoices, and purchase orders for bookkeeping. Job applicants combine a cover letter, resume, and portfolio PDF into one clean attachment ready for hiring portals.',
    },
  ],
};
