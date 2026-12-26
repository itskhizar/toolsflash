import type { ToolConfig } from '@/lib/tool-types';

export const extractPdfImagesConfig: ToolConfig = {
  slug: 'extract-pdf-images',
  name: 'Extract PDF Images',
  category: 'pdf',
  status: 'planned',
  tier: 'free',
  library: 'pdf-lib + jszip',
  applicationCategory: 'UtilitiesApplication',
  source: 'registry',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Extract Images from PDF Online Free Locally | ToolsFlash',
  seoDescription:
    'Extract embedded JPEG and raster images directly from PDF files in your browser at original pixel resolution. Preview and download images or ZIP.',
  h1: 'Extract Embedded Images from PDF Online',
  intro:
    'Extract PDF Images inspects embedded XObject image streams inside your PDF and exports original JPEGs and lossless raster PNGs right in your browser.',
  shortDescription: 'Pull original embedded JPEG and PNG images out of PDFs locally.',
  icon: 'extract-img',
  howTo: [
    'Drop a PDF file containing photos, scans, or embedded diagrams into the workspace.',
    'Click "Extract Images" to scan page XObject image streams locally using pdf-lib.',
    'Preview every discovered image thumbnail along with its original pixel dimensions, format, and page number.',
    'Save individual photos or click "Download All as ZIP" to package every extracted image locally.',
  ],
  whyUse: [
    'Pulls original embedded JPEG streams directly without re-encoding or taking blurry screenshots.',
    'Decodes Flate-compressed raster images along with their soft alpha masks into clean transparent PNG files.',
    'Automatically deduplicates repeated logos or headers referenced across multiple pages so your export stays uncluttered.',
    'Processes brochures, real estate decks, and scanned records offline inside your browser tab with zero uploads.',
  ],
  tips: [
    'If a PDF consists purely of vector shapes, charts, or text without embedded raster photos, use PDF to JPG or PDF to PNG to render whole pages instead.',
    'Check the pixel dimensions beneath each thumbnail—embedded print brochures often contain high-resolution source photos much larger than their on-page display size.',
    'Need to shrink extracted raw PNGs for faster web publishing? Run them through Compress Image or Image Converter afterward.',
  ],
  privacyNote:
    'Extract PDF Images parses PDF XObject streams and builds ZIP downloads strictly inside your browser using pdf-lib and JSZip. No files ever leave your device.',
  limitations: [
    'Extracts embedded raster XObject images (JPEG / DCTDecode and Flate / raw RGB, Grayscale, CMYK, and Indexed streams); vector drawings are not raster images.',
    'Specialized fax or archival codecs such as JBIG2Decode, CCITTFaxDecode, and JPXDecode (JPEG 2000) are skipped safely rather than decoded.',
    'Password-protected PDFs requiring an open password must be unlocked before embedded image streams can be read.',
  ],
  faq: [
    {
      q: 'What is the difference between Extract PDF Images and PDF to JPG / PDF to PNG?',
      a: 'Extract PDF Images pulls out the individual embedded photo assets stored inside the PDF at their native resolution. PDF to JPG and PDF to PNG render each entire page—including text and vector graphics—as a full-page image.',
    },
    {
      q: 'Why did the tool find zero images in my PDF even though I see charts or logos?',
      a: 'Many PDFs draw charts, icons, and logos using pure vector paths rather than embedded raster bitmaps. For vector-only pages, use PDF to JPG or PDF to PNG to capture the rendered page.',
    },
    {
      q: 'Does extracting JPEG images from a PDF reduce image quality?',
      a: 'No. Embedded DCTDecode JPEG streams are extracted byte-for-byte directly from the PDF stream with zero recompression.',
    },
    {
      q: 'Are extracted images uploaded or cached on ToolsFlash servers?',
      a: 'Never. All stream inspection, PNG encoding, thumbnail previewing, and ZIP archiving occur solely inside your browser memory.',
    },
  ],
  related: ['pdf-to-jpg', 'compress-image', 'image-converter', 'split-pdf'],
  keywords: [
    'extract images from pdf',
    'pdf image extractor',
    'save photos from pdf',
    'get embedded images pdf',
    'extract jpg from pdf free',
  ],
};
