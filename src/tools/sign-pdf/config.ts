import type { ToolConfig } from '@/lib/tool-types';

export const signPdfConfig: ToolConfig = {
  slug: 'sign-pdf',
  name: 'Sign PDF',
  category: 'pdf',
  status: 'live',
  tier: 'free',
  library: 'pdf-lib',
  applicationCategory: 'UtilitiesApplication',
  source: 'registry',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Sign PDF Online Free - Add Signature Locally | ToolsFlash',
  seoDescription:
    'Draw, type, or upload a signature and stamp it onto any PDF page directly in your browser. Choose exact placement and size with zero uploads.',
  h1: 'Sign PDF Documents Online Privately',
  intro:
    'Sign PDF lets you draw, type, or upload a handwritten signature and place it onto any PDF page entirely inside your browser.',
  shortDescription: 'Draw, type, or upload a signature and embed it into any PDF locally.',
  icon: 'sign',
  howTo: [
    'Drop a PDF contract, release form, or letter into the workspace or click "Choose File".',
    'Create your signature by drawing on the touch-friendly pad, typing your name in script style, or uploading a PNG/JPG image.',
    'Select the target page (such as the last page), pick a corner preset or custom X/Y coordinates, and adjust signature width.',
    'Click "Sign PDF" to embed your signature image locally, then download the signed PDF.',
  ],
  whyUse: [
    'Offers three flexible signing methods—freehand drawing, styled typed signatures, and transparent image uploads—in one workspace.',
    'Embeds crisp transparent PNG ink cleanly over existing PDF content without rasterizing document text.',
    'Keeps sensitive agreements, HR onboarding packets, and your personal signature image strictly on your own device.',
    'Works smoothly with mouse, trackpad, finger touch, and stylus input on phones, tablets, and laptops.',
  ],
  tips: [
    'Use dark blue ink on drawn or typed signatures to make the signature stand out clearly against printed black body text.',
    'For scanned paper signatures, upload a PNG with a transparent background so the signature blends seamlessly above dotted lines.',
    'Use Custom X% / Y% placement when the signature line sits mid-page rather than near the bottom margin.',
  ],
  privacyNote:
    'Sign PDF draws and embeds your signature locally using HTML5 Canvas and pdf-lib. Neither your PDF nor your signature image is ever uploaded or stored.',
  limitations: [
    'Embeds a visual signature image onto the PDF; it does not apply cryptographic PKI digital certificates or tamper-evident X.509 seals.',
    'Stamps one signature placement per pass; download and re-open the output if you need signatures on multiple pages.',
    'PDFs secured with an open password must be unlocked before a signature can be embedded.',
  ],
  faq: [
    {
      q: 'Is my drawn or uploaded signature saved on ToolsFlash servers?',
      a: 'No. Your signature canvas, typed name, uploaded PNG, and PDF file live strictly in temporary browser memory and vanish as soon as you reset or close the tab.',
    },
    {
      q: 'What is the difference between a visual e-signature and a cryptographic digital signature?',
      a: 'Sign PDF places a visual handwritten or typed signature graphic onto the page, ideal for standard agreements, school forms, and leases. Formal notarized workflows may additionally require a PKI certificate.',
    },
    {
      q: 'Can I sign a PDF using a touch screen or stylus on my phone?',
      a: 'Yes. The drawing pad uses Pointer Events with touch scrolling locked inside the canvas, giving smooth, natural strokes on smartphones, tablets, and trackpads.',
    },
    {
      q: 'Will adding a signature blur text or ruin links in my PDF?',
      a: 'No. Only the transparent signature image is added to the target page via pdf-lib, keeping all surrounding PDF text selectable and crisp.',
    },
    {
      q: 'Which image formats work in Upload Signature mode?',
      a: 'Standard PNG and JPG images work out of the box. Transparent PNG signatures produce the cleanest result over lines and shaded boxes.',
    },
  ],
  related: ['privacy-policy-nda-generator', 'merge-pdf', 'rotate-pdf', 'compress-pdf', 'pdf-to-word'],
  keywords: [
    'sign pdf',
    'how to sign a pdf',
    'sign pdf online free',
    'sign pdf without printing',
    'add signature to pdf',
    'draw signature on pdf',
    'electronic signature pdf browser',
    'free pdf signer no upload',
  ],
};
