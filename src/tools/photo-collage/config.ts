import type { ToolConfig } from '@/lib/tool-types';

export const photoCollageConfig: ToolConfig = {
  slug: 'photo-collage',
  name: 'Photo Collage Maker',
  category: 'image',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Photo Collage Maker Free - Grid Layouts Local | ToolsFlash',
  seoDescription:
    'Arrange 2 to 6 photos into clean collage grids (2x2, 3-columns, 1-left-2-right, 3x2) with custom gap, corner radius, and background color in your browser.',
  h1: 'Photo Collage Maker Online Free',
  intro:
    'Photo Collage Maker arranges 2 to 6 pictures into balanced multi-photo grid templates with customizable output width, spacing gaps, rounded cell corners, and background color directly in your browser.',
  shortDescription: 'Build 2 to 6 photo grid collages with custom gap, radius, and background.',
  icon: 'collage',
  status: 'planned',
  tier: 'free',
  library: 'HTML5 Canvas',
  applicationCategory: 'MultimediaApplication',
  source: 'registry',
  howTo: [
    'Upload between 2 and 6 JPG, PNG, or WebP photos into the browser collage canvas.',
    'Choose a layout preset such as 2 Side-by-Side, 2 Stacked, 3 Columns, 2×2 Grid, 1 Left + 2 Right, or 3×2 Grid.',
    'Customize output width, spacing gap, rounded cell corners, background color, and photo order.',
    'Inspect the live HTML5 Canvas preview, then download your finished collage as PNG or JPG.',
  ],
  whyUse: [
    'Center-crops each photograph automatically inside its grid cell so mixed portrait and landscape shots fill frames cleanly without distortion.',
    'Includes six versatile collage layouts covering duo comparisons, triptychs, feature spotlights, and six-photo albums.',
    'Gives instant control over border spacing, rounded tile corners, and mat colors with zero signups or branding marks.',
    'Processes every photo locally inside your browser so family memories and client lookbooks stay private.',
  ],
  tips: [
    'Use the 1 Left + 2 Right layout when showcasing one hero portrait alongside two supporting detail shots.',
    'Add a 16–24 px spacing gap with 16 px rounded corners over a white or warm cream background for clean editorial scrapbooks.',
    'Reorder uploaded photos with the move arrows to place your strongest subject in the largest feature cell.',
  ],
  privacyNote:
    'Photo Collage Maker composes grid layouts and crops photos entirely on your local browser HTML5 Canvas. Personal albums and product shoots never leave your computer or phone.',
  limitations: [
    'Each cell uses automatic center-cover cropping to prevent stretching; pre-crop off-center photos with Crop Image if a subject sits near an edge.',
    'Accepts up to 6 active photos at once across the six built-in layout templates to keep browser memory light.',
    'Output width is capped at 2400 pixels wide so mobile browsers can render rounded clipping masks smoothly without running out of RAM.',
  ],
  faq: [
    {
      q: 'What happens if my photos have different aspect ratios?',
      a: 'ToolsFlash automatically scales and center-crops each image to cover its assigned collage cell cleanly without stretching faces or leaving empty bars.',
    },
    {
      q: 'Can I make a collage with fewer photos than cells in a layout?',
      a: 'Yes. Unused cells remain neatly filled with your chosen background mat color, or you can pick a template matching your exact photo count.',
    },
    {
      q: 'Will ToolsFlash stamp any logo or watermark on my collage?',
      a: 'No. Every exported PNG or JPG collage is completely clean and free of watermarks or promotional footers.',
    },
    {
      q: 'Are my pictures uploaded to a cloud editor to build the collage?',
      a: 'Never. All image decoding, grid cell layout calculation, and canvas rendering execute strictly inside your local browser tab.',
    },
  ],
  related: ['crop-image', 'resize-image', 'compress-image', 'image-converter'],
  keywords: [
    'photo collage maker free',
    'online grid photo collage',
    '2x2 photo collage no watermark',
    'combine 6 pictures into collage',
  ],
};
