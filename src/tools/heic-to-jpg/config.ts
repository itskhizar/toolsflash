import type { ToolConfig } from '@/lib/tool-types';

export const heicToJpgConfig: ToolConfig = {
  slug: 'heic-to-jpg',
  name: 'HEIC to JPG',
  category: 'image',
  badge: 'iPhone',
  seoTitle: 'HEIC to JPG Converter Free — Convert iPhone Photos | ToolsFlash',
  seoDescription:
    'Convert Apple iPhone HEIC and HEIF photos to universal JPG or PNG directly in your browser. Batch convert with zero cloud uploads.',
  h1: 'Convert HEIC to JPG Online Free',
  intro:
    'Convert Apple iPhone and iPad .heic / .heif photos into universal JPG or PNG files directly inside your browser. Zero uploads, zero apps to install, works on Windows, Mac, and Android.',
  shortDescription: 'Convert Apple iPhone .heic / .heif photos to JPG or PNG locally.',
  icon: 'heic',
  howTo: [
    'Drag and drop one or more .heic or .heif photos from your iPhone or computer.',
    'Choose JPG (recommended for email and web) or PNG output and set your JPEG quality.',
    'Click "Convert HEIC" to decode and convert each photo right inside your browser.',
    'Download converted images individually or all together as a ZIP archive.',
  ],
  faq: [
    {
      q: 'Why can’t Windows or older websites open iPhone .HEIC photos?',
      a: 'Apple saves iPhone photos in HEIC (High Efficiency Image Container) by default to save storage space. Converting them to JPG makes them open effortlessly on Windows PCs, Android devices, and every upload form.',
    },
    {
      q: 'Are my personal iPhone photos uploaded to a server?',
      a: 'Never. HEIC decoding runs 100% inside your own browser tab using heic2any. Your private family photos never leave your device.',
    },
    {
      q: 'Can I convert multiple HEIC photos at once?',
      a: 'Yes! Drop multiple .heic files in one batch and download them individually or in a single ZIP file.',
    },
    {
      q: 'Does converting HEIC to JPG lose photo quality?',
      a: 'Setting JPEG quality to 90%–95% keeps sharp details and accurate colors while staying compatible everywhere.',
    },
  ],
  related: ['image-converter', 'compress-image', 'jpg-to-pdf'],
  keywords: ['heic to jpg', 'convert iphone photo to jpg', 'heif to jpeg', 'heic converter free'],
  sections: [
    {
      heading: 'Open iPhone Photos Everywhere Without Installing Paid Codecs',
      body: 'Transferring photos from an iPhone to a Windows laptop or uploading them to job, banking, or real-estate portals often triggers an "unsupported file format" error for .HEIC files. ToolsFlash converts your HEIC and HEIF photos straight to crisp JPG or PNG inside your browser—no Windows Store codecs or desktop software required.',
    },
    {
      heading: 'Zero-Upload Privacy for Personal Photos',
      body: 'Family portraits, ID cards, and travel photos belong strictly on your device. ToolsFlash decodes the HEVC/HEIC container locally in browser memory with zero network transfers.',
    },
    {
      heading: 'Batch Convert & Download as ZIP',
      body: 'Drop a handful of vacation shots or scanned receipts at once, preview each converted photo immediately, and save them individually or bundled in a clean ZIP archive.',
    },
  ],
};
