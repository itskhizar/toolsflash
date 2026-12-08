import type { ToolConfig } from '@/lib/tool-types';

export const splitImageConfig: ToolConfig = {
  slug: 'split-image',
  name: 'Split Image Grid',
  category: 'image',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Split Image into Grid Free - Tiles & ZIP Export | ToolsFlash',
  seoDescription:
    'Slice any picture into a clean rows-by-columns grid (2x2, 3x3, 1x3, up to 8x8) with live overlay preview and one-click ZIP download in your browser.',
  h1: 'Split Image into Grid Tiles Online',
  intro:
    'Split Image slices any JPG, PNG, or WebP picture into clean equal grid tiles from 1×2 up to 8×8, with live cut-line previews and single or bundled ZIP downloads.',
  shortDescription: 'Cut an image into 2×2, 3×3, panoramic, or custom grid tiles with ZIP export.',
  icon: 'grid-split',
  status: 'planned',
  tier: 'free',
  library: 'HTML5 Canvas + jszip',
  applicationCategory: 'MultimediaApplication',
  source: 'registry',
  howTo: [
    'Drop a JPG, PNG, or WebP image into the browser grid slicer.',
    'Choose a quick preset (2×2, 3×3, 1×3 panorama, 3×1 stack) or set custom Rows (1–8) and Columns (1–8).',
    'Inspect the numbered tile cut lines overlaid directly on the live Canvas preview.',
    'Click Split Image to generate every tile locally, then save individual pieces or download the full set as a ZIP archive.',
  ],
  whyUse: [
    'Splits square artwork into crisp 3×3 tiles for social profile grids or wide landscapes into seamless 1×3 carousel slides.',
    'Divides tall infographics and long webpage captures into readable vertical 3×1 or 4×1 segments.',
    'Packages up to 64 tiles into a single cleanly named ZIP archive using client-side JSZip so you avoid dozens of separate browser prompts.',
    'Runs completely inside your browser tab so original artwork and photography stay private on your device.',
  ],
  tips: [
    'Start with Crop Image using a 1:1 Square preset before running a 3×3 split so every tile exports as a clean square.',
    'Use the 1×3 preset on wide 3:1 banners to create seamless horizontal swipeable carousel strips.',
    'Keep PNG selected when slicing crisp illustrations or charts so tile borders never pick up JPEG compression artifacts.',
  ],
  privacyNote:
    'Split Image slices pixel regions on local HTML5 Canvases and zips tiles right in browser memory with JSZip. Your artwork and photos never leave your device.',
  limitations: [
    'Maximum grid size is 8 rows × 8 columns (64 tiles) to keep browser canvas encoding and ZIP packaging responsive on mobile devices.',
    'When image dimensions are not evenly divisible by the row or column count, edge tiles absorb the remaining 1–7 pixels so zero image content is lost.',
    'Animated GIFs slice their first static frame rather than preserving frame-by-frame animation.',
  ],
  faq: [
    {
      q: 'How are split tile filenames numbered in the ZIP archive?',
      a: 'Each tile is named with its row and column index (such as photo-r1-c1.png through photo-r3-c3.png) so tiles stay cleanly ordered from top-left to bottom-right.',
    },
    {
      q: 'Will any pixels be dropped if my photo width does not divide evenly by 3?',
      a: 'No. ToolsFlash distributes integer pixel boundaries continuously across the full width and height so adjacent tiles meet edge-to-edge without gaps or lost pixels.',
    },
    {
      q: 'Can I download just one tile instead of the whole ZIP?',
      a: 'Yes. Every sliced tile appears in a preview gallery with its own Save button alongside the Download All as ZIP button.',
    },
    {
      q: 'Does splitting an image upload my file to a server?',
      a: 'Never. Grid rendering and ZIP compression happen completely offline inside your browser using HTML5 Canvas and JSZip.',
    },
  ],
  related: ['crop-image', 'resize-image', 'compress-image', 'image-converter'],
  keywords: [
    'split image into grid',
    'image grid splitter 3x3',
    'slice photo into tiles zip',
    'split panorama into slides',
  ],
};
