import type { ToolConfig } from '@/lib/tool-types';

export const imageMetadataViewerConfig: ToolConfig = {
  slug: 'image-metadata-viewer',
  name: 'Image Metadata Viewer',
  category: 'image',
  privacyBadge: 'Inspected locally in your browser - no uploads',
  seoTitle: 'Image Metadata Viewer & EXIF Stripper Free | ToolsFlash',
  seoDescription:
    'Inspect hidden EXIF camera tags, GPS coordinates, and PNG chunks locally in your browser, then strip metadata and download a clean copy.',
  h1: 'Image Metadata & EXIF Viewer',
  intro:
    'Image Metadata Viewer inspects hidden camera EXIF tags, GPS coordinates, timestamps, and PNG chunks right in your browser, and lets you export a clean metadata-free copy.',
  shortDescription: 'Read EXIF camera details, GPS coordinates, and PNG chunks — or strip them.',
  icon: 'metadata',
  status: 'live',
  tier: 'free',
  library: 'Pure TypeScript + HTML5 Canvas',
  applicationCategory: 'MultimediaApplication',
  source: 'registry',
  howTo: [
    'Drop a JPG, PNG, WebP, or GIF image into the local browser inspector.',
    'Review image dimensions, file size, MIME type, camera EXIF settings, GPS location tags, and PNG metadata chunks.',
    'Check whether sensitive location coordinates or device software details are embedded in the file header.',
    'Click "Strip Metadata & Download Clean Copy" to re-encode pixels via HTML5 Canvas with all EXIF and GPS tags removed.',
  ],
  whyUse: [
    'Reveals hidden GPS latitude and longitude tags before you post photos on classified listings, forums, or public portfolios.',
    'Reads exposure time, aperture f-stop, ISO sensitivity, focal length, camera make, and capture timestamps for photography review.',
    'Parses PNG IHDR header properties and embedded text chunks alongside JPEG APP1 EXIF segments without external libraries.',
    'Strips metadata cleanly in one click while keeping every byte inside your local browser session.',
  ],
  tips: [
    'Always inspect smartphone photos before sharing them publicly because default camera settings often embed exact GPS coordinates.',
    'If a JPEG has no EXIF tags shown, messaging apps or web exports may have already stripped the header before you downloaded it.',
    'Use PNG output when stripping metadata from graphics with transparency, or keep JPEG format for everyday camera photographs.',
  ],
  privacyNote:
    'Image Metadata Viewer parses raw binary headers directly in browser memory using pure TypeScript and strips metadata via HTML5 Canvas. Photos and GPS coordinates are never uploaded.',
  limitations: [
    'Pure-TypeScript parser covers standard JPEG EXIF/APP1 tags, GPS IFD coordinates, and PNG IHDR/text chunks; proprietary RAW maker notes are not decoded.',
    'Stripping metadata re-encodes pixels through HTML5 Canvas, which resets JPEG compression headers and removes ICC color profiles.',
    'Animated GIFs or multi-frame formats flatten to a single static image if you run the Canvas metadata stripper.',
  ],
  faq: [
    {
      q: 'What hidden data can a smartphone photo contain?',
      a: 'Camera JPEGs commonly store phone make and model, lens focal length, shutter speed, aperture, ISO, capture date, editing software, and exact GPS latitude and longitude.',
    },
    {
      q: 'How does Strip Metadata & Download Clean Copy work?',
      a: 'ToolsFlash renders only the visible image pixels onto a fresh HTML5 Canvas and encodes a brand-new image file, leaving behind EXIF, GPS, and text header chunks.',
    },
    {
      q: 'Why do some images show no EXIF metadata?',
      a: 'Many websites, screenshot utilities, and chat apps strip EXIF tags automatically. Basic file details like pixel dimensions, byte size, and format still display.',
    },
    {
      q: 'Does viewing my GPS coordinates send my location anywhere?',
      a: 'No. Byte parsing happens completely offline inside your browser tab, so neither your image nor your coordinates ever leave your device.',
    },
  ],
  related: ['compress-image', 'image-converter', 'crop-image', 'heic-to-jpg'],
  keywords: [
    'image metadata viewer',
    'exif viewer online',
    'remove exif data from photo',
    'strip gps metadata image',
  ],
};
