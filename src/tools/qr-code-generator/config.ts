import type { ToolConfig } from '@/lib/tool-types';

export const qrCodeGeneratorConfig: ToolConfig = {
  slug: 'qr-code-generator',
  name: 'QR Code Generator',
  category: 'developer',
  privacyBadge: 'Processed in your browser - no tracking redirects',
  seoTitle: 'Free QR Code Generator - PNG & SVG Download | ToolsFlash',
  seoDescription:
    'Create crisp, permanent static QR codes for URLs, Wi-Fi, email, and text right in your browser. Customize size and colors and download PNG or SVG.',
  h1: 'Free QR Code Generator',
  intro:
    'QR Code Generator creates permanent static QR codes for URLs, Wi-Fi networks, email, and text with PNG and vector SVG export, in your browser.',
  shortDescription: 'Generate custom PNG & SVG QR codes for URLs, Wi-Fi, and text.',
  icon: 'qr',
  howTo: [
    'Pick a content mode (Website URL / Text, Wi-Fi Network, or Email) and enter your details.',
    'Choose image size (up to 1024 px), error correction level (L, M, Q, or H), quiet-zone margin, and colors.',
    'Scan the live preview with your phone camera to confirm fast recognition and contrast.',
    'Click "Download PNG" for screens and slides, or "Download SVG" for sharp scalable printing.',
  ],
  whyUse: [
    'Generates permanent static QR codes with zero redirect links, so printed flyers and menus never expire.',
    'Exports both high-resolution PNGs (up to 1024 × 1024 px) and infinitely scalable vector SVG files.',
    'Includes structured Wi-Fi (WPA/WPA2, WEP, Open) and Email presets without memorizing QR payload syntax.',
    'Runs strictly inside your browser tab so private URLs and guest Wi-Fi passwords never leave your device.',
  ],
  tips: [
    'Keep a dark foreground (black, charcoal, or deep navy) on a pure white background with a quiet-zone margin of at least 2 to 4 modules for fastest phone scanning.',
    'Choose Error Correction Level M (15%) for normal digital and office use, or Level H (30%) for outdoor signs and stickers that may get scuffed.',
    'Use SVG whenever sending artwork to a print shop for business cards, posters, or product packaging.',
  ],
  privacyNote:
    'QR Code Generator encodes your payload locally inside your browser using the qrcode library. Your URLs, messages, and Wi-Fi credentials are never sent to or tracked by ToolsFlash servers.',
  limitations: [
    'Static QR codes encode the destination directly, so you cannot edit the destination link after printing and there is no built-in scan analytics dashboard.',
    'Very long text payloads create dense dot grids that require larger print sizes to scan cleanly on older phones—keep URLs short where possible.',
    'Low-contrast or inverted color combinations (light dots on dark backgrounds) fail to scan on some older camera apps.',
  ],
  faq: [
    {
      q: 'Do QR codes created with ToolsFlash ever expire?',
      a: 'No. ToolsFlash creates static QR codes that encode your URL or text directly into the pattern with zero redirect links. They work permanently with no subscription.',
    },
    {
      q: 'Should I download my QR code as PNG or SVG?',
      a: 'Download PNG for websites, presentations, social media, and digital documents. Download SVG for flyers, posters, menus, or packaging where sharp vector edges matter at any print size.',
    },
    {
      q: 'What does Error Correction Level (L, M, Q, H) mean?',
      a: 'Error correction adds redundancy so a QR code still scans even if partially smudged or scratched. Level M (15%) suits most uses; Level H (30%) is best for outdoor signage or labels.',
    },
    {
      q: 'Is my Wi-Fi password or private link sent to a server?',
      a: 'Never. QR code generation runs completely inside your web browser using the qrcode JavaScript library. Your Wi-Fi credentials or private URLs stay on your device.',
    },
    {
      q: 'Why should I keep high contrast between foreground and background colors?',
      a: 'Phone cameras rely on contrast to locate the three corner squares. Always keep the foreground significantly darker than the background—dark navy, charcoal, or black on white scans fastest.',
    },
  ],
  related: ['utm-roas-calculator', 'base64-encoder-decoder', 'password-generator', 'compress-image'],
  keywords: [
    'qr code generator',
    'free qr code maker',
    'wifi qr code',
    'svg qr code',
    'static qr code generator',
  ],
};
