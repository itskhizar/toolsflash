import type { ToolConfig } from '@/lib/tool-types';

export const heicToJpgConfig: ToolConfig = {
  slug: 'heic-to-jpg',
  name: 'HEIC to JPG',
  category: 'image',
  badge: 'iPhone',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'HEIC to JPG Converter Free - iPhone Photos | ToolsFlash',
  seoDescription:
    'Convert Apple iPhone HEIC and HEIF photos to universal JPG or PNG directly in your browser. Batch convert with zero cloud uploads.',
  h1: 'Convert HEIC to JPG Online Free',
  intro:
    'HEIC to JPG converts Apple iPhone and iPad .heic or .heif photos into universal JPG or PNG files, right in your browser.',
  shortDescription: 'Convert Apple iPhone .heic and .heif photos to JPG or PNG locally.',
  icon: 'heic',
  howTo: [
    'Drag and drop one or more .heic or .heif photos from your iPhone, iPad, or computer.',
    'Choose JPG (ideal for email and web forms) or PNG output and set your desired JPEG quality.',
    'Click "Convert HEIC" to decode and convert each photo locally inside your browser.',
    'Download converted photos individually or save the entire batch in one ZIP archive.',
  ],
  whyUse: [
    'Fixes "unsupported file format" errors when opening iPhone photos on Windows PCs, Android devices, or web upload forms.',
    'Requires no paid Windows Store HEVC extensions, desktop apps, or cloud accounts.',
    'Supports multi-photo batch conversion with live previews and one-click ZIP download.',
    'Keeps personal family pictures and ID photos strictly inside your browser memory.',
  ],
  tips: [
    'Keep JPEG quality between 90% and 95% to preserve crisp detail and accurate colors from modern iPhone cameras.',
    'Pick JPG for everyday sharing and upload portals; pick PNG only if you plan to edit the photo further without JPEG re-compression.',
    'If converted JPGs are still too large for email or a portal limit, pass them through Compress Image next.',
  ],
  privacyNote:
    'HEIC to JPG decodes HEIF/HEIC image containers locally in your browser using heic2any. Your personal iPhone photos are never uploaded to ToolsFlash servers.',
  limitations: [
    'Decoding HEVC inside JavaScript is CPU-intensive, so large 12 MP to 48 MP ProRAW or multi-photo batches take a few seconds per photo.',
    'Apple Live Photo video clips embedded alongside a HEIC file are not exported; only the still image frame is converted.',
    'Keeping batches to 10 to 20 photos at a time helps prevent memory spikes on older phones or laptops.',
  ],
  faq: [
    {
      q: 'Why can’t Windows or older websites open iPhone .HEIC photos?',
      a: 'Apple saves photos in HEIC (High Efficiency Image Container) by default to save phone storage. Converting them to JPG ensures compatibility with Windows, Android, and upload forms.',
    },
    {
      q: 'Are my personal iPhone photos uploaded to a server?',
      a: 'No. HEIC decoding runs completely inside your browser tab using client-side JavaScript, so private photos never leave your device.',
    },
    {
      q: 'Can I convert multiple HEIC photos at once?',
      a: 'Yes. Drop multiple .heic files together and download each converted image individually or bundled inside one ZIP file.',
    },
    {
      q: 'Does converting HEIC to JPG lose photo quality?',
      a: 'Exporting at 90% to 95% JPEG quality preserves sharp detail and color fidelity while giving you a universally readable file.',
    },
  ],
  related: ['image-converter', 'compress-image', 'resize-image', 'jpg-to-pdf'],
  keywords: [
    'heic to jpg',
    'heic to jpg converter free',
    'convert iphone photo to jpg',
    'convert heic to jpg on windows',
    'heif to jpeg',
    'heic to png online',
    'batch heic converter no upload',
  ],
};
