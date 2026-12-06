import type { ToolConfig } from '@/lib/tool-types';

export const base64Config: ToolConfig = {
  slug: 'base64-encoder-decoder',
  name: 'Base64 Encoder / Decoder',
  category: 'developer',
  badge: 'Dev',
  seoTitle: 'Base64 Encode & Decode Online Free — UTF-8 & Files | ToolsFlash',
  seoDescription:
    'Encode or decode UTF-8 text, JWT segments, and images/files to Base64 Data URIs directly in your browser. Supports URL-safe Base64 with zero uploads.',
  h1: 'Base64 Encoder & Decoder (Text & Files)',
  intro:
    'Encode or decode UTF-8 text, API credentials, and binary files/images into Base64 or URL-safe Base64 strings instantaneously—100% locally inside your browser so secrets never leave your device.',
  shortDescription: 'UTF-8 safe Base64 text & file/image Data URI encoder and decoder.',
  icon: 'base64',
  howTo: [
    'Switch between "Text Encode / Decode" or "File / Image to Base64" tabs.',
    'Paste plain text to encode—or paste a Base64 string to decode—and toggle URL-Safe Base64 if working with JWTs or URLs.',
    'For images or files, drop any file to instantly get its Base64 string and ready-to-use Data URI (`data:image/...;base64,...`).',
    'Click "Copy Output" to place the result straight on your clipboard.',
  ],
  faq: [
    {
      q: 'Does this Base64 tool handle emojis and non-ASCII UTF-8 characters properly?',
      a: 'Yes! Unlike raw window.btoa() which throws errors on Unicode, ToolsFlash encodes text via TextEncoder UTF-8 byte arrays first so emojis, accents, and international scripts encode and decode losslessly.',
    },
    {
      q: 'What is URL-safe Base64?',
      a: 'URL-safe Base64 (RFC 4648 §5) replaces "+" with "-", "/" with "_", and trims "=" padding so tokens can be safely placed in query strings, cookies, and JSON Web Tokens (JWT).',
    },
    {
      q: 'Is it safe to encode HTTP Basic Auth headers or secrets here?',
      a: 'Yes! Encoding and decoding run strictly inside your browser tab with zero network traffic.',
    },
    {
      q: 'Can I convert a small icon or PNG into an inline CSS/HTML Data URI?',
      a: 'Yes—switch to the "File to Base64" tab, drop your icon, and copy either the raw Base64 payload or the complete Data URI.',
    },
  ],
  related: ['json-formatter', 'password-generator', 'text-case-converter'],
  keywords: ['base64 encode', 'base64 decode', 'image to base64', 'utf8 base64 converter'],
  sections: [
    {
      heading: 'UTF-8 Safe Text & Binary Base64 Encoding in One Place',
      body: 'Developers regularly encode HTTP Basic Authorization headers, inspect JWT claims, embed inline SVG/PNG Data URIs in CSS, or decode webhook payloads. ToolsFlash handles full UTF-8 strings, standard Base64, and RFC 4648 URL-safe Base64 cleanly.',
    },
    {
      heading: 'Zero Server Logs for Credentials and Tokens',
      body: 'Never paste API keys, auth headers, or private certificates into server-hosted Base64 tools. ToolsFlash performs every bit conversion in your local browser memory.',
    },
    {
      heading: 'Instant File-to-Data-URI Conversion',
      body: 'Drop any image, font, or small asset onto the File tab to copy either the full `data:<mime>;base64,...` URI or pure Base64 string in one click.',
    },
  ],
};
