/**
 * Flagship SEO / GEO / AEO guides seeded idempotently (ON CONFLICT (slug) DO NOTHING).
 * Keyword targets come from Search Console (impressions) + Semrush (iLovePDF / TinyWow top non-brand clusters).
 */
export const FLAGSHIP_GUIDES = [
  {
    slug: 'how-to-convert-pdf-to-word-free-without-losing-formatting',
    title: 'How to Convert PDF to Word Free Without Losing Formatting (2026)',
    excerpt:
      'Convert a text-based PDF into an editable Word (.docx) file in your browser with clean paragraphs and page breaks. No uploads, no signup, no watermark.',
    categorySlug: 'pdf-workflows',
    relatedTool: 'pdf-to-word',
    primaryKeyword: 'convert pdf to word free',
    secondaryKeywords: [
      'pdf to word',
      'pdf to docx',
      'convert pdf to editable word',
      'pdf to word without uploading',
      'scanned pdf to word',
    ],
    searchIntent: 'how-to',
    tags: ['pdf-to-word', 'pdf-tools', 'docx', 'privacy'],
    seoTitle: 'Convert PDF to Word Free - Keep Formatting | ToolsFlash',
    seoDescription:
      'Convert PDF to editable Word (.docx) free in your browser. Step-by-step guide for text PDFs and scanned PDFs with zero uploads or watermarks.',
    coverAlt: 'PDF document converting into an editable Word docx file inside a browser, zero uploads',
    coverCaption: 'Turn a text-based PDF into an editable Word document locally in your browser.',
    content: `<p><strong>Quick answer:</strong> To convert a PDF to an editable Word file for free, open <a href="/pdf-tools/pdf-to-word">ToolsFlash PDF to Word</a>, drop in your PDF, click <strong>Convert to Word (.docx)</strong>, and download the result. Text is extracted locally with <code>PDF.js</code> and written to a real OpenXML <code>.docx</code> with the <code>docx</code> library, so your file never leaves your device.</p>

<h2>When PDF to Word Works Best</h2>
<p>Conversion quality depends on how the PDF was created. Digitally exported PDFs (from Word, Google Docs, or a web page) contain real text objects, so paragraphs convert cleanly. Scanned PDFs are only pictures of pages, so they need OCR first.</p>
<table>
  <thead>
    <tr><th>PDF type</th><th>How to tell</th><th>Expected result</th><th>Best workflow</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Digital / exported PDF</strong></td><td>You can select and copy text</td><td>Clean editable paragraphs and page breaks</td><td>Use <a href="/pdf-tools/pdf-to-word">PDF to Word</a> directly</td></tr>
    <tr><td><strong>Scanned PDF</strong></td><td>Text cannot be selected</td><td>No text without OCR</td><td><a href="/pdf-tools/pdf-to-jpg">PDF to JPG</a> then <a href="/text-tools/ocr-image-to-text">OCR Image to Text</a></td></tr>
    <tr><td><strong>Multi-column or magazine layout</strong></td><td>Several text columns, floating images</td><td>Simplified into linear paragraphs</td><td>Convert, then re-style in Word</td></tr>
    <tr><td><strong>Password-locked PDF</strong></td><td>Asks for a password to open</td><td>Cannot be read</td><td><a href="/pdf-tools/unlock-pdf">Unlock PDF</a> first</td></tr>
  </tbody>
</table>

<h2>How to Convert PDF to Word in 4 Steps</h2>
<ol>
  <li><strong>Open the converter:</strong> Go to <a href="/pdf-tools/pdf-to-word">ToolsFlash PDF to Word</a> in Chrome, Edge, Safari, or Firefox.</li>
  <li><strong>Add your PDF:</strong> Drag and drop the file or click to choose it from your computer or phone.</li>
  <li><strong>Convert locally:</strong> Click <strong>Convert to Word (.docx)</strong>. Text lines are grouped into paragraphs and each PDF page is separated by a page break.</li>
  <li><strong>Download and edit:</strong> Open the .docx in Microsoft Word, Google Docs, Apple Pages, or LibreOffice and polish fonts and headings.</li>
</ol>

<h2>Tips for Cleaner Results</h2>
<ul>
  <li><strong>Check text is selectable first.</strong> If you can highlight words in your PDF viewer, conversion will work well.</li>
  <li><strong>Remove unneeded pages before converting.</strong> Trim a long report with <a href="/pdf-tools/split-pdf">Split PDF</a> or <a href="/pdf-tools/delete-pdf-pages">Delete PDF Pages</a>.</li>
  <li><strong>Send the finished version back to PDF.</strong> After editing, export a stable copy with <a href="/pdf-tools/word-to-pdf">Word to PDF</a>.</li>
  <li><strong>Keep sensitive files private.</strong> Contracts, CVs, and statements are processed in browser memory only. Read our <a href="/blog/are-free-online-pdf-tools-safe-browser-vs-cloud">browser vs cloud PDF safety guide</a>.</li>
</ul>

<h2>Privacy &amp; Honest Browser Limits</h2>
<p>ToolsFlash uses <code>PDF.js</code> and the <code>docx</code> library entirely inside your tab. Be aware of the real limits: complex layouts with tables, columns, and floating graphics are simplified into linear paragraphs, scanned pages need OCR, and files above roughly 100 MB can be slow on phones.</p>`,
    faqs: [
      {
        question: 'How do I convert a PDF to Word for free without losing formatting?',
        answer:
          'Use a converter on a text-based PDF. ToolsFlash PDF to Word groups lines into paragraphs and keeps page breaks, then outputs a real .docx. Complex multi-column layouts are simplified and may need light re-styling in Word.',
      },
      {
        question: 'Can I convert a scanned PDF to Word?',
        answer:
          'A scanned PDF is an image, so it must go through OCR first. Export pages with PDF to JPG, extract the text with OCR Image to Text, then paste it into Word.',
      },
      {
        question: 'Is my PDF uploaded to a server?',
        answer:
          'No. PDF.js reads the file and the docx library builds the Word file inside your browser. Nothing is sent to ToolsFlash servers.',
      },
      {
        question: 'Does the converted Word file open in Google Docs and Pages?',
        answer:
          'Yes. The output is a standard OpenXML .docx file compatible with Microsoft Word, Google Docs, Apple Pages, and LibreOffice Writer.',
      },
      {
        question: 'Is there a page limit or watermark?',
        answer:
          'No watermark and no signup. For smooth performance keep files under about 100 MB.',
      },
    ],
  },
  {
    slug: 'how-to-compress-image-to-50kb-100kb-200kb-online-free',
    title: 'How to Compress an Image to 50KB, 100KB or 200KB Online Free',
    excerpt:
      'Shrink JPG, PNG, and WebP photos to 50 KB, 100 KB, or 200 KB for government forms, job portals, and websites. Works in your browser with no uploads.',
    categorySlug: 'image-optimization',
    relatedTool: 'compress-image',
    primaryKeyword: 'compress image to 50kb',
    secondaryKeywords: [
      'compress image to 100kb',
      'reduce image size in kb',
      'image compressor online',
      'compress jpg to 200kb',
      'reduce photo size for form upload',
    ],
    searchIntent: 'how-to',
    tags: ['compress-image', 'image-optimization', 'jpg', 'webp'],
    seoTitle: 'Compress Image to 50KB, 100KB, 200KB Free | ToolsFlash',
    seoDescription:
      'Compress JPG, PNG and WebP images to 50KB, 100KB or 200KB free in your browser. Step-by-step settings for forms and web, no uploads.',
    coverAlt: 'Photo being compressed to 50KB, 100KB and 200KB targets inside a browser, no uploads',
    coverCaption: 'Hit strict KB limits for portals and websites without uploading your photos.',
    content: `<p><strong>Quick answer:</strong> To compress an image to 50 KB, 100 KB, or 200 KB, open <a href="/image-tools/compress-image">ToolsFlash Compress Image</a>, set the <strong>Max Size</strong> to your target (0.05, 0.1, or 0.2 MB), pick <strong>JPEG</strong> or <strong>WebP</strong>, and download. If the file is still too large, lower the maximum dimension first and only then reduce quality.</p>

<h2>Recommended Settings by Target Size</h2>
<table>
  <thead>
    <tr><th>Target</th><th>Typical use</th><th>Max Size (MB)</th><th>Max Dimension</th><th>Format</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>50 KB</strong></td><td>Exam forms, ID photos, signatures</td><td>0.05</td><td>600&ndash;800 px</td><td>JPEG</td></tr>
    <tr><td><strong>100 KB</strong></td><td>Job portals, profile pictures</td><td>0.1</td><td>1000&ndash;1200 px</td><td>JPEG</td></tr>
    <tr><td><strong>200 KB</strong></td><td>Email attachments, application forms</td><td>0.2</td><td>1400&ndash;1600 px</td><td>JPEG or WebP</td></tr>
    <tr><td><strong>Under 150 KB</strong></td><td>Blog and website images</td><td>0.15</td><td>1200 px wide</td><td>WebP</td></tr>
  </tbody>
</table>

<h2>How to Compress an Image to a Specific KB Size</h2>
<ol>
  <li><strong>Open the tool:</strong> Visit <a href="/image-tools/compress-image">Compress Image</a> and drop in your JPG, PNG, or WebP file.</li>
  <li><strong>Set the size budget:</strong> Enter your target in <strong>Max Size (MB)</strong>. For 50 KB use 0.05.</li>
  <li><strong>Choose dimensions and format:</strong> Cap the maximum dimension using the table above and select JPEG for the best compatibility.</li>
  <li><strong>Compare and download:</strong> Check the before-and-after file size and preview, then download the compressed image.</li>
</ol>

<h2>If the Image Is Still Too Big</h2>
<ul>
  <li><strong>Reduce pixel dimensions first.</strong> Resizing with <a href="/image-tools/resize-image">Resize Image</a> saves far more bytes than dropping quality below 40%.</li>
  <li><strong>Crop out empty margins.</strong> Trim backgrounds using <a href="/image-tools/crop-image">Crop Image</a>.</li>
  <li><strong>Convert PNG screenshots to JPG or WebP.</strong> Use <a href="/image-tools/image-converter">Image Converter</a>; photos compress much better as JPEG or WebP.</li>
  <li><strong>Convert iPhone photos first.</strong> Turn HEIC files into JPG with <a href="/image-tools/heic-to-jpg">HEIC to JPG</a>.</li>
  <li><strong>Need a PDF under a size cap?</strong> See <a href="/blog/how-to-compress-pdf-without-losing-quality">how to compress a PDF</a>.</li>
</ul>

<h2>Privacy &amp; Honest Browser Limits</h2>
<p>Compression runs in a Web Worker using <code>browser-image-compression</code>, so photos and ID scans stay on your device. Limits to know: animated GIFs are flattened to one frame, very small targets like 20 KB can visibly soften detail, and files above about 50 MB depend on device memory.</p>`,
    faqs: [
      {
        question: 'How do I compress an image to 50KB online for free?',
        answer:
          'Open ToolsFlash Compress Image, set Max Size to 0.05 MB, cap the dimension to about 600 to 800 pixels, choose JPEG, and download. Reducing pixel size first gives the best quality at 50 KB.',
      },
      {
        question: 'Will compressing an image reduce its quality?',
        answer:
          'Lossy formats such as JPEG and WebP trade some detail for size. At 75 to 85 percent quality the difference is usually invisible, and resizing first lets you keep quality higher.',
      },
      {
        question: 'Are my photos uploaded when I compress them?',
        answer:
          'No. Compression runs in a Web Worker in your browser, so your images are never sent to ToolsFlash servers.',
      },
      {
        question: 'Which format gives the smallest file size?',
        answer:
          'WebP is usually smallest for websites, JPEG is the safest for forms and email, and PNG is best only for sharp graphics that need transparency.',
      },
      {
        question: 'Can I compress several images at once?',
        answer:
          'Process files one after another in the tool. Each result shows the saved bytes so you can verify it meets your limit.',
      },
    ],
  },
  {
    slug: 'how-to-split-pdf-and-extract-pages-free-online',
    title: 'How to Split a PDF and Extract Pages Free Online (No Upload)',
    excerpt:
      'Split a PDF by page range or extract specific pages into a new file directly in your browser. Private, free, and no watermark.',
    categorySlug: 'pdf-workflows',
    relatedTool: 'split-pdf',
    primaryKeyword: 'split pdf online free',
    secondaryKeywords: [
      'extract pages from pdf',
      'split pdf by page range',
      'separate pdf pages',
      'split pdf without uploading',
      'remove pages from pdf',
    ],
    searchIntent: 'how-to',
    tags: ['split-pdf', 'pdf-tools', 'extract-pages', 'privacy'],
    seoTitle: 'Split PDF Online Free - Extract Pages | ToolsFlash',
    seoDescription:
      'Split a PDF by page range or extract pages into a new file free in your browser. Step-by-step guide with no uploads, signup, or watermark.',
    coverAlt: 'PDF document being split into separate page ranges inside a browser, zero uploads',
    coverCaption: 'Extract just the pages you need from a large PDF, locally and privately.',
    content: `<p><strong>Quick answer:</strong> To split a PDF online for free, open <a href="/pdf-tools/split-pdf">ToolsFlash Split PDF</a>, drop in your file, enter the page ranges you want such as <code>1-3, 7, 10-12</code>, and download the new PDF. Pages are copied at the PDF object level with <code>pdf-lib</code> in your browser, so text stays selectable and nothing is uploaded.</p>

<h2>Split vs Extract vs Delete: Which Do You Need?</h2>
<table>
  <thead>
    <tr><th>Goal</th><th>Best tool</th><th>Example</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Keep only certain pages</strong></td><td><a href="/pdf-tools/split-pdf">Split PDF</a></td><td>Pages 1-3 and 8 from a 40-page report</td></tr>
    <tr><td><strong>Remove unwanted pages</strong></td><td><a href="/pdf-tools/delete-pdf-pages">Delete PDF Pages</a></td><td>Drop blank or cover pages</td></tr>
    <tr><td><strong>Change page order</strong></td><td><a href="/pdf-tools/rearrange-pdf">Rearrange PDF</a></td><td>Move the summary to page 1</td></tr>
    <tr><td><strong>Combine several files</strong></td><td><a href="/pdf-tools/merge-pdf">Merge PDF</a></td><td>Join a cover letter and CV</td></tr>
  </tbody>
</table>

<h2>How to Split a PDF in 4 Steps</h2>
<ol>
  <li><strong>Open Split PDF:</strong> Go to <a href="/pdf-tools/split-pdf">ToolsFlash Split PDF</a>.</li>
  <li><strong>Add your PDF:</strong> Drag the file into the workspace or choose it from your device.</li>
  <li><strong>Enter page ranges:</strong> Use commas and dashes, for example <code>1-3, 7, 10-12</code>.</li>
  <li><strong>Download:</strong> Click split, then save your new PDF.</li>
</ol>

<h2>Practical Tips</h2>
<ul>
  <li><strong>Email size limits:</strong> Send only the pages that matter, then shrink the file with <a href="/pdf-tools/compress-pdf">Compress PDF</a>.</li>
  <li><strong>Sensitive documents:</strong> Remove pages with personal data before sharing and add a <a href="/pdf-tools/watermark-pdf">watermark</a> if needed.</li>
  <li><strong>Rotated scans:</strong> Fix sideways pages with <a href="/pdf-tools/rotate-pdf">Rotate PDF</a> before splitting.</li>
  <li><strong>Learn more about privacy:</strong> Read <a href="/blog/how-to-merge-pdf-files-privately">how to merge PDF files privately</a>.</li>
</ul>

<h2>Privacy &amp; Honest Browser Limits</h2>
<p>Everything runs in your browser using <code>pdf-lib</code>. PDFs protected with an open password must be unlocked first, and very large files above about 100 MB may be slow on phones.</p>`,
    faqs: [
      {
        question: 'How do I split a PDF into separate pages for free?',
        answer:
          'Open ToolsFlash Split PDF, add your file, enter the page ranges to keep such as 1-3, 7, 10-12, and download the new PDF. No signup or watermark is required.',
      },
      {
        question: 'Can I extract specific pages from a PDF without uploading it?',
        answer:
          'Yes. Pages are copied in your browser with pdf-lib, so the document stays on your device.',
      },
      {
        question: 'Will splitting reduce PDF quality?',
        answer:
          'No. Pages are copied at the object level without re-rendering, so text stays selectable and images keep their original quality.',
      },
      {
        question: 'Can I split a password-protected PDF?',
        answer:
          'PDFs with an open password must be unlocked first using Unlock PDF, then split normally.',
      },
      {
        question: 'Is there a page limit?',
        answer:
          'There is no artificial limit. For smooth performance keep files under about 100 MB.',
      },
    ],
  },
];
