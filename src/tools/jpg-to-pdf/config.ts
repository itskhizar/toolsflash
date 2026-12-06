import type { ToolConfig } from '@/lib/tool-types';

export const jpgToPdfConfig: ToolConfig = {
  slug: 'jpg-to-pdf',
  name: 'JPG to PDF',
  category: 'pdf',
  seoTitle: 'JPG to PDF Converter Free — Images to PDF | ToolsFlash',
  seoDescription:
    'Convert JPG, PNG, and WebP images into a single clean PDF right in your browser. Customize page size, orientation, and margins with zero uploads.',
  h1: 'Convert JPG & Images to PDF',
  intro:
    'Turn one or multiple JPG, PNG, or WebP photos into a polished PDF document locally in your browser. Choose page size, orientation, and margins—your images stay completely private.',
  shortDescription: 'Turn JPG, PNG, or WebP photos into a multi-page PDF with margins.',
  icon: 'image-pdf',
  howTo: [
    'Drag and drop one or more JPG, PNG, or WebP images into the dropzone, or click "Choose Files".',
    'Reorder the image thumbnails using the up and down arrows to set the exact page order.',
    'Select your preferred Page Size (A4, US Letter, or Fit to Image), Orientation, and Page Margin.',
    'Click "Convert to PDF" to generate the document locally, then download your ready-to-share PDF.',
  ],
  faq: [
    {
      q: 'Which image formats are supported by JPG to PDF?',
      a: 'You can upload JPG/JPEG, PNG, and WebP images. JPG and PNG files are embedded natively with pdf-lib, while WebP files are converted smoothly in your browser before embedding.',
    },
    {
      q: 'What does "Fit to Image" page size do?',
      a: 'Fit to Image sizes each PDF page to match the exact dimensions of the image (plus any margin you choose), preventing white letterboxing bars around wide or tall photos.',
    },
    {
      q: 'Are my photos uploaded to a cloud server?',
      a: 'No. Every image is read and assembled into a PDF strictly inside your browser tab. Sensitive scans like IDs, receipts, or handwritten notes never leave your device.',
    },
    {
      q: 'Can I combine photos of different sizes into uniform A4 pages?',
      a: 'Yes. Select "A4" or "US Letter" and set Orientation to "Auto" so portrait photos sit neatly on portrait pages and landscape photos sit on landscape pages without cropping.',
    },
    {
      q: 'Is there any watermark added to the output PDF?',
      a: 'Never. Your generated PDF is completely clean and free of watermarks, branding overlays, or usage limits.',
    },
  ],
  related: ['merge-pdf', 'compress-image', 'split-pdf'],
  keywords: ['jpg to pdf', 'image to pdf', 'png to pdf', 'photos to pdf free', 'combine images to pdf'],
  sections: [
    {
      heading: 'Convert Photos, Scans, and Screenshots Into Clean PDFs',
      body: 'Sharing dozens of individual JPG files via email or messaging apps quickly becomes messy—attachments arrive out of order and print inconsistently across devices. Converting your photos into a single PDF locks in the exact reading sequence, standardizes page dimensions, and guarantees that recipients see the same clean layout whether they open it on desktop or mobile.',
    },
    {
      heading: 'Smart Scaling Without Distortion or Cropping',
      body: 'ToolsFlash automatically preserves every image’s original aspect ratio. When you pick A4 or US Letter with Auto Orientation, horizontal photos automatically get a landscape page while vertical scans get a portrait page, centered inside your chosen margin. Need full-bleed slides or exact pixel-matched pages? Choose Fit to Image with No Margin.',
    },
    {
      heading: 'Private Enough for Passports, Receipts, and Contracts',
      body: 'Because many image-to-PDF conversions involve scanned identity cards, medical bills, or signed paper agreements, privacy matters. ToolsFlash builds the PDF directly in browser memory using pdf-lib, so zero files are uploaded, logged, or stored anywhere online.',
    },
  ],
};
