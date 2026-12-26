import type { ToolConfig } from '@/lib/tool-types';

export const tiffToJpgConfig: ToolConfig = {
  slug: 'tiff-to-jpg',
  name: 'TIFF to JPG',
  category: 'image',
  privacyBadge: 'Decoded in your browser - no uploads',
  seoTitle: 'TIFF to JPG Converter Free - TIF to PNG/WebP | ToolsFlash',
  seoDescription:
    'Decode .tif and .tiff scanner or studio files directly in your browser using UTIF2 and export to JPG, PNG, or WebP with quality control and zero uploads.',
  h1: 'TIFF to JPG Converter Online Free',
  intro:
    'TIFF to JPG decodes heavy .tif and .tiff scans, print masters, and studio images right inside your browser using UTIF2, then exports lightweight JPG, PNG, or WebP copies with zero uploads.',
  shortDescription: 'Decode .tif/.tiff scans locally via UTIF2 and save as JPG, PNG, or WebP.',
  icon: 'image-convert',
  status: 'planned',
  tier: 'free',
  library: 'utif2 + HTML5 Canvas',
  applicationCategory: 'MultimediaApplication',
  source: 'registry',
  howTo: [
    'Drop one or more .tif or .tiff files into the browser TIFF decoder.',
    'Choose JPG for lightweight sharing, PNG for lossless archival copies, or WebP for compact web graphics.',
    'Adjust the quality slider (50%–100%) and set a white or custom matte fill if your TIFF contains transparency.',
    'Click Convert TIFF Files to decode locally with UTIF2 and save single outputs or download a batch ZIP.',
  ],
  whyUse: [
    'Opens and converts TIFF scans directly in Chrome, Firefox, Edge, and Safari even though browsers do not render TIFF natively in standard image tags.',
    'Turns huge 30–80 MB uncompressed scanner TIFFs into manageable JPG or WebP files ready for email, portals, and websites.',
    'Keeps sensitive medical records, tax scans, and unreleased print proofs strictly on your device instead of uploading them to online converters.',
    'Supports batch processing with automatic ZIP packaging using dynamic browser-only libraries.',
  ],
  tips: [
    'Use JPG at 88%–92% quality when shrinking large high-DPI document or photograph scans for email attachments.',
    'Select PNG output if you are converting line-art drawings, blueprints, or archival scans that require lossless sharp text.',
    'If a TIFF comes from a multi-page fax or scanner batch, note that the primary first page decodes automatically.',
  ],
  privacyNote:
    'TIFF to JPG parses raw TIFF binary strips in local memory via UTIF2 and draws pixels onto HTML5 Canvas. Confidential scanner files and print proofs never leave your device.',
  limitations: [
    'Multi-page TIFF containers decode and export the first primary page (IFD 0) rather than splitting every page.',
    'Specialized 16-bit floating-point, proprietary Adobe layered TIFFs, or uncommon CMYK JPEG-in-TIFF variants may fail to decode cleanly in UTIF2.',
    'Very large uncompressed TIFFs above 80 MB can require significant browser RAM on mobile phones during RGBA decoding.',
  ],
  faq: [
    {
      q: 'How can my browser convert TIFF files when Chrome does not open TIFF natively?',
      a: 'ToolsFlash dynamically loads UTIF2 inside your browser tab to parse TIFF image directories and unpack pixel strips directly into an HTML5 Canvas without any server.',
    },
    {
      q: 'Can I convert TIFF to lossless PNG or WebP instead of JPG?',
      a: 'Yes. Switch the target format dropdown between JPG, PNG, and WebP before clicking Convert.',
    },
    {
      q: 'Why did my 25 MB TIFF shrink to less than 1 MB as a JPG?',
      a: 'Scanners frequently save TIFF images uncompressed or with gentle LZW compression, whereas JPG compresses photographic tones aggressively with minimal visible difference.',
    },
    {
      q: 'Are scanned legal or financial TIFF documents uploaded anywhere?',
      a: 'No. UTIF2 decoding, Canvas encoding, and ZIP archiving happen 100% locally inside your web browser.',
    },
  ],
  related: ['image-converter', 'compress-image', 'jpg-to-pdf', 'resize-image'],
  keywords: [
    'tiff to jpg',
    'convert tif to jpeg online',
    'tiff to png browser converter',
    'open and convert tiff locally',
  ],
};
