import type { ToolConfig } from '@/lib/tool-types';

export const base64Config: ToolConfig = {
  slug: 'base64-encoder-decoder',
  name: 'Base64 Encoder / Decoder',
  category: 'developer',
  badge: 'Dev',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Base64 Encoder & Decoder Free - UTF-8 & Files | ToolsFlash',
  seoDescription:
    'Encode or decode UTF-8 text, JWT segments, and images or files to Base64 Data URIs directly in your browser. Supports URL-safe Base64 with zero uploads.',
  h1: 'Base64 Encoder & Decoder (Text & Files)',
  intro:
    'Base64 Encoder / Decoder converts UTF-8 text, URL-safe tokens, and binary files to and from Base64 strings, in your browser.',
  shortDescription: 'UTF-8 safe Base64 text & file/image Data URI encoder and decoder.',
  icon: 'base64',
  howTo: [
    'Choose either the "Text Encode / Decode" tab or the "File / Image to Base64" tab.',
    'Paste plain text or a Base64 string and toggle URL-Safe Base64 if working with JWTs or query parameters.',
    'For files or icons, drop a file to generate both raw Base64 and a ready-to-use Data URI (`data:<mime>;base64,...`).',
    'Click "Copy Output" to copy the encoded or decoded result to your clipboard.',
  ],
  whyUse: [
    'Handles full UTF-8 Unicode text—including emojis and accented characters—without failing like raw window.btoa().',
    'Supports RFC 4648 URL-safe Base64 (- and _ without = padding) for JWTs, cookies, and URL parameters.',
    'Generates copy-ready CSS/HTML Data URIs from small icons, SVGs, or PNG assets in one step.',
    'Runs strictly inside your browser tab so auth headers, API tokens, and private files are never logged on a server.',
  ],
  tips: [
    'Enable URL-Safe Base64 when decoding JWT header or payload segments that contain "-" or "_" characters.',
    'Keep inline Data URIs under a few kilobytes (such as tiny UI icons) because Base64 adds roughly 33% size overhead.',
    'Remember that Base64 is an encoding format, not encryption—never treat Base64 alone as security for secrets.',
  ],
  privacyNote:
    'Base64 Encoder / Decoder runs exclusively in local browser memory using TextEncoder, TextDecoder, and FileReader. Your text, credentials, and files are never uploaded.',
  limitations: [
    'Base64 increases payload size by approximately 33%, so encoding very large files (over 10 MB) can create huge strings that strain clipboard pasting.',
    'Decoding corrupted or non-Base64 text produces a clear error instead of guessing bytes.',
    'Decoding binary payloads (such as images or ZIP files) inside the text decoder will display garbled characters because they are not UTF-8 text.',
  ],
  faq: [
    {
      q: 'Does this Base64 tool handle emojis and non-ASCII UTF-8 characters properly?',
      a: 'Yes. Unlike raw window.btoa() which throws errors on Unicode, ToolsFlash encodes text via TextEncoder UTF-8 byte arrays first so emojis, accents, and international scripts encode and decode losslessly.',
    },
    {
      q: 'What is URL-safe Base64?',
      a: 'URL-safe Base64 (RFC 4648 §5) replaces "+" with "-", "/" with "_", and trims "=" padding so tokens can be placed safely in query strings, cookies, and JSON Web Tokens (JWT).',
    },
    {
      q: 'Is it safe to encode HTTP Basic Auth headers or secrets here?',
      a: 'Yes. Encoding and decoding run strictly inside your browser tab with zero network traffic.',
    },
    {
      q: 'Can I convert a small icon or PNG into an inline CSS/HTML Data URI?',
      a: 'Yes—switch to the "File to Base64" tab, drop your icon, and copy either the raw Base64 payload or the complete Data URI.',
    },
  ],
  related: ['json-formatter', 'password-generator', 'text-case-converter'],
  keywords: ['base64 encode', 'base64 decode', 'image to base64', 'utf8 base64 converter'],
};
