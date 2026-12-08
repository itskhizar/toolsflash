import type { ToolConfig } from '@/lib/tool-types';

export const avifToJpgConfig: ToolConfig = {
  slug: 'avif-to-jpg',
  name: 'AVIF to JPG',
  category: 'image',
  privacyBadge: 'Converted in your browser - no uploads',
  seoTitle: 'AVIF to JPG Converter Free - PNG & WebP Local | ToolsFlash',
  seoDescription:
    'Convert next-gen AVIF photos to universal JPG, PNG, or WebP right in your browser with quality control, batch ZIP export, and zero file uploads.',
  h1: 'AVIF to JPG Converter Online Free',
  intro:
    'AVIF to JPG converts modern AV1-encoded .avif web photos into universally readable JPG, lossless PNG, or WebP files using your browser’s built-in codec and HTML5 Canvas.',
  shortDescription: 'Convert .avif images to universal JPG, PNG, or WebP right in your browser.',
  icon: 'image-convert',
  status: 'planned',
  tier: 'free',
  library: 'HTML5 Canvas',
  applicationCategory: 'MultimediaApplication',
  source: 'registry',
  howTo: [
    'Drop one or more .avif photos into the local browser converter workspace.',
    'Pick JPG for universal sharing across email and desktop apps, PNG for lossless graphics with transparency, or WebP for websites.',
    'Adjust the quality slider (50%–100%) and optional matte color for transparent AVIF graphics.',
    'Click Convert AVIF Files and download your converted images individually or as a single ZIP bundle.',
  ],
  whyUse: [
    'Solves immediate compatibility errors when desktop photo editors, legacy printers, or upload portals cannot open newly saved .avif images.',
    'Uses hardware-accelerated native AVIF decoding built into modern Chrome, Edge, Firefox, and Safari 16.4+ browsers.',
    'Handles batch conversions cleanly and packs multi-file results into a ZIP archive with client-side JSZip.',
    'Keeps personal downloads and work graphics strictly on your own machine with zero server uploads.',
  ],
  tips: [
    'Choose JPG at 88%–92% quality when converting photographic AVIF downloads for presentations, email, or print shops.',
    'Pick PNG output if your AVIF file contains transparent logos or crisp UI artwork that should stay sharp without compression ringing.',
    'If an older browser cannot decode AVIF, open ToolsFlash in current Chrome, Firefox, Edge, or Safari 16.4+ where native AVIF decoding is supported.',
  ],
  privacyNote:
    'AVIF to JPG relies exclusively on your browser’s native AVIF decoder and local HTML5 Canvas encoder. Your photos are never transmitted to any external conversion server.',
  limitations: [
    'Requires a browser with native AVIF image support (Chrome 85+, Firefox 93+, Edge 121+, or Safari 16.4+); older browsers display a clear compatibility notice.',
    'High-dynamic-range (10-bit or 12-bit HDR) AVIF photos tone-map down to standard 8-bit sRGB when drawn onto HTML5 Canvas.',
    'Animated AVIF sequences (.avifs) export their initial static frame rather than an animated video or GIF.',
  ],
  faq: [
    {
      q: 'Why can my browser display an AVIF photo while my desktop photo editor rejects it?',
      a: 'Modern browsers added AV1 image decoding early to speed up web pages, but many older office suites, CMS tools, and print software still require classic JPG or PNG files.',
    },
    {
      q: 'What if my browser shows an unsupported AVIF decode error?',
      a: 'That indicates your current browser version lacks a built-in AVIF decoder. Updating to recent Chrome, Firefox, Edge, or Safari 16.4+ enables instant local conversion.',
    },
    {
      q: 'Why is the output JPG bigger than the original AVIF file?',
      a: 'AVIF uses next-generation AV1 video keyframes that compress far tighter than legacy JPEG. Converting to JPG trades extra bytes for universal compatibility everywhere.',
    },
    {
      q: 'Are my AVIF photos uploaded to a cloud converter?',
      a: 'No. Decoding and re-encoding run entirely inside your local browser tab with zero file uploads.',
    },
  ],
  related: ['image-converter', 'compress-image', 'resize-image', 'heic-to-jpg'],
  keywords: [
    'avif to jpg',
    'convert avif to jpeg online',
    'avif to png free browser',
    'batch avif converter local',
  ],
};
