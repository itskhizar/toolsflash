import type { ToolConfig } from '@/lib/tool-types';

export const addTextToImageConfig: ToolConfig = {
  slug: 'add-text-to-image',
  name: 'Add Text to Image',
  category: 'image',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Add Text to Image Free - Captions & Watermarks | ToolsFlash',
  seoDescription:
    'Overlay multi-line text, captions, or watermarks on photos with custom fonts, outline stroke, drop shadow, opacity, and 9-point placement locally.',
  h1: 'Add Text to Image Online Free',
  intro:
    'Add Text to Image places multi-line captions, labels, or subtle watermarks directly onto JPG, PNG, and WebP graphics with custom fonts, stroke outlines, shadows, and precise positioning.',
  shortDescription: 'Stamp captions, callouts, or watermarks on photos with full font controls.',
  icon: 'text-overlay',
  status: 'planned',
  tier: 'free',
  library: 'HTML5 Canvas',
  applicationCategory: 'MultimediaApplication',
  source: 'registry',
  howTo: [
    'Drop a JPG, PNG, or WebP picture into the browser caption editor.',
    'Type one or more lines of text and select Sans, Serif, or Monospace font family, size, weight, color, and opacity.',
    'Optionally enable an outline stroke or soft drop shadow so light lettering remains readable over busy scenes.',
    'Tap any of the 9-point anchor presets or nudge the X% and Y% sliders, then export as PNG, JPG, or WebP.',
  ],
  whyUse: [
    'Makes quick social graphics, product callouts, tutorial annotations, and copyright watermarks without installing desktop software.',
    'Combines stroke outlines and drop shadows so captions stay crisp against both bright skies and dark shadows.',
    'Offers instant 9-point corner/center alignment alongside fine horizontal and vertical percentage sliders.',
    'Composites text straight onto your local HTML5 Canvas with zero uploads and zero brand watermarks.',
  ],
  tips: [
    'Use white fill with a 3–5 px dark stroke outline for high-contrast caption readability over colorful photography.',
    'Drop opacity down to 25–40% in the bottom-right corner to stamp subtle portfolio proof watermarks before sharing drafts.',
    'Insert line breaks manually or adjust wrap width when writing multi-line headlines so text stays balanced inside margins.',
  ],
  privacyNote:
    'Add Text to Image draws typography directly onto your local browser HTML5 Canvas. Draft banners, client proofs, and family photos never leave your computer or phone.',
  limitations: [
    'Typography uses crisp built-in Sans, Serif, and Monospace system font stacks rather than loading third-party web font files.',
    'Text is flattened into image pixels upon download and cannot be edited again inside the exported PNG or JPG.',
    'Supports single static images; animated GIF files render only their first frame when adding text.',
  ],
  faq: [
    {
      q: 'How do I make white text readable over bright photos?',
      a: 'Increase the Outline Stroke Width to 3–6 px with a dark color or toggle Drop Shadow on. Both render directly behind your text fill for sharp contrast.',
    },
    {
      q: 'Can I add multi-line captions or stacked titles?',
      a: 'Yes. Press Enter inside the text box to start a new line, and ToolsFlash also wraps long sentences automatically to fit comfortably across your canvas.',
    },
    {
      q: 'How can I create a semi-transparent watermark?',
      a: 'Lower the Text Opacity slider to 25%–45%, pick Bottom-Right or Center from the 9-point position grid, and turn off heavy outlines for a clean proof stamp.',
    },
    {
      q: 'Do my photos get sent to a server when adding text?',
      a: 'No. All canvas text measurement, shadow drawing, and file encoding run locally inside your browser tab.',
    },
  ],
  related: ['crop-image', 'resize-image', 'compress-image', 'image-converter'],
  keywords: [
    'add text to image',
    'write text on photo online',
    'photo caption maker',
    'add watermark to image browser',
  ],
};
