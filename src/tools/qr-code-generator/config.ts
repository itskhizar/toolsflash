import type { ToolConfig } from '@/lib/tool-types';

export const qrCodeGeneratorConfig: ToolConfig = {
  slug: 'qr-code-generator',
  name: 'QR Code Generator',
  category: 'qr',
  seoTitle: 'Free QR Code Generator — PNG & SVG Download | ToolsFlash',
  seoDescription:
    'Create crisp, permanent QR codes for URLs, Wi-Fi, email, and text right in your browser. Customize size and colors and download high-res PNG or SVG.',
  h1: 'Free QR Code Generator',
  intro:
    'Generate permanent, scannable QR codes for links, Wi-Fi networks, email addresses, or plain text directly inside your browser. Customize size, colors, and download crisp PNG or vector SVG files with zero tracking.',
  shortDescription: 'Generate custom PNG & SVG QR codes for URLs, Wi-Fi, and text.',
  icon: 'qr',
  howTo: [
    'Choose a QR content mode (Website URL / Text, Wi-Fi Network, or Email) and enter your content.',
    'Customize the image size (up to 1024px), error correction level, quiet-zone margin, and foreground/background colors.',
    'Check the live scannable preview on the right to verify contrast and readability.',
    'Click "Download PNG" for web/documents or "Download SVG" for sharp, infinitely scalable print designs.',
  ],
  faq: [
    {
      q: 'Do QR codes created with ToolsFlash ever expire?',
      a: 'No. ToolsFlash creates static QR codes that encode your URL or text directly into the pattern with zero redirect links. They work forever and never require a paid subscription.',
    },
    {
      q: 'Should I download my QR code as PNG or SVG?',
      a: 'Download PNG for websites, presentations, social media, and digital documents. Download SVG if you plan to print flyers, posters, menus, or product packaging where sharp vector edges matter at any size.',
    },
    {
      q: 'What does Error Correction Level (L, M, Q, H) mean?',
      a: 'Error correction adds redundancy so a QR code still scans even if partially smudged or scratched. Level M (15%) is ideal for most uses; Level H (30%) is best for outdoor signage or printed labels.',
    },
    {
      q: 'Is my Wi-Fi password or private link sent to a server?',
      a: 'Never. QR code generation runs completely inside your web browser using the qrcode JavaScript library. Your Wi-Fi credentials or private URLs never leave your device.',
    },
    {
      q: 'Why should I keep high contrast between foreground and background colors?',
      a: 'Phone cameras rely on contrast to locate the three corner squares. Always keep the foreground significantly darker than the background—dark navy, charcoal, or black on white scans fastest.',
    },
  ],
  related: ['compress-image', 'jpg-to-pdf', 'text-to-pdf'],
  keywords: [
    'qr code generator',
    'free qr code maker',
    'wifi qr code',
    'svg qr code',
    'static qr code generator',
  ],
  sections: [
    {
      heading: 'Permanent Static QR Codes With Zero Tracking Redirects',
      body: 'Many "free" QR code websites silently wrap your link inside a third-party tracking shortener—and deactivate your printed flyers two weeks later unless you upgrade to a monthly plan. ToolsFlash generates 100% static QR codes directly in your browser. Your exact URL, Wi-Fi network payload, or message is encoded straight into the matrix, meaning it scans instantaneously, respects visitor privacy, and works permanently.',
    },
    {
      heading: 'Print-Ready SVG Vector and High-Resolution PNG Exports',
      body: 'Whether you are adding a quick link to a slide deck or sending a restaurant menu to a commercial printer, format quality matters. Export crisp raster PNGs up to 1024 × 1024 pixels for digital sharing, or grab a lightweight vector SVG that scales cleanly from a business card to a billboard without a single blurry pixel.',
    },
    {
      heading: 'Built-In Wi-Fi and Email Presets',
      body: 'Skip manual syntax formatting. Switch to the Wi-Fi tab to create a scannable guest network card (WPA/WPA2, WEP, or open) so visitors can join your router with one camera tap. Or use the Email tab to pre-fill a recipient address, subject line, and starter message for customer support cards and event posters.',
    },
  ],
};
