import type { ToolConfig } from '@/lib/tool-types';

export const jpgToPdfConfig: ToolConfig = {
  slug: 'jpg-to-pdf',
  name: 'JPG to PDF',
  category: 'pdf',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'JPG to PDF Free — A4 & Letter (Local) | ToolsFlash.org',
  seoDescription:
    'Convert JPG, JPEG, PNG, and WebP images into one clean PDF right in your browser. Customize A4/Letter size, orientation, and margins with zero uploads.',
  h1: 'Convert JPG & Images to PDF',
  intro:
    'JPG to PDF combines one or more JPG, PNG, or WebP images into a cleanly sized PDF document, in your browser.',
  shortDescription: 'Turn JPG, PNG, or WebP photos into a multi-page PDF with margins.',
  icon: 'image-pdf',
  howTo: [
    'Drag and drop one or more JPG, PNG, or WebP images into the workspace, or click "Choose Files".',
    'Reorder image thumbnails using the up and down arrows to set the exact page sequence.',
    'Choose your preferred Page Size (A4, US Letter, or Fit to Image), Orientation, and Page Margin.',
    'Click "Convert to PDF" to build the document locally, then download your PDF.',
  ],
  whyUse: [
    'Packages multiple receipts, ID scans, or portfolio photos into one properly ordered PDF attachment.',
    'Preserves original aspect ratios without cropping or distorting portrait and landscape photos.',
    'Runs strictly inside your browser tab so sensitive scans never touch a remote cloud server.',
    'Adds zero watermarks, branding overlays, or daily page limits.',
  ],
  tips: [
    'Select A4 or US Letter with Auto Orientation so portrait photos get portrait pages and landscape photos get landscape pages automatically.',
    'Pick "Fit to Image" with No Margin when converting presentation slides or full-bleed artwork without white borders.',
    'If your smartphone photos are huge (5 MB+ each), run them through Compress Image first so the final PDF stays lightweight for email.',
  ],
  privacyNote:
    'JPG to PDF embeds your images into a PDF locally in browser memory using pdf-lib. Your photos and scans are never uploaded to any server.',
  limitations: [
    'Supports JPG/JPEG, PNG, and WebP images; convert Apple HEIC photos with our HEIC to JPG tool first.',
    'Embedded images remain raster pictures inside the PDF (text inside photos is not searchable unless run through OCR).',
    'For fast mobile performance, keep total batch sizes under 100 MB.',
  ],
  faq: [
    {
      q: 'Which image formats are supported by JPG to PDF?',
      a: 'You can add JPG/JPEG, PNG, and WebP images. JPG and PNG files are embedded natively with pdf-lib, while WebP images are converted locally in your browser before embedding.',
    },
    {
      q: 'What does "Fit to Image" page size do?',
      a: 'Fit to Image sizes each PDF page to match the exact dimensions of the image (plus any margin you choose), preventing white bars around wide or tall photos.',
    },
    {
      q: 'Are my photos uploaded to a cloud server?',
      a: 'No. Every image is read and assembled into a PDF strictly inside your browser tab, keeping IDs, receipts, and personal photos private.',
    },
    {
      q: 'Can I combine photos of different sizes into uniform A4 pages?',
      a: 'Yes. Select "A4" or "US Letter" and set Orientation to "Auto" so every image fits neatly on consistent paper dimensions without cropping.',
    },
    {
      q: 'Is there any watermark added to the output PDF?',
      a: 'Never. Your generated PDF is completely clean and free of watermarks or branding overlays.',
    },
  ],
  related: ['merge-pdf', 'compress-image', 'heic-to-jpg'],
  keywords: [
    'jpg to pdf',
    'jpeg to pdf',
    'image to pdf',
    'png to pdf',
    'convert jpg to pdf online free',
    'photos to pdf free',
    'combine images to pdf',
    'jpg to pdf without uploading',
  ],
};
