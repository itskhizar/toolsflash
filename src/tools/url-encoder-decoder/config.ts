import type { ToolConfig } from '@/lib/tool-types';

export const urlEncoderDecoderConfig: ToolConfig = {
  slug: 'url-encoder-decoder',
  name: 'URL Encoder & Decoder',
  category: 'developer',
  badge: 'Dev',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'URL Encoder & Decoder - Query Params Parser | ToolsFlash',
  seoDescription:
    'Encode and decode URLs or query components locally with encodeURIComponent and encodeURI, plus an interactive query string parameter parser table.',
  h1: 'URL Encoder, Decoder & Query Parameter Parser',
  intro:
    'URL Encoder & Decoder percent-encodes and decodes full links or individual query values using standard browser APIs while breaking complex query strings into an editable key-value parameter table.',
  shortDescription: 'Percent-encode/decode URLs and edit query parameters interactively.',
  icon: 'url',
  status: 'planned',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript',
  applicationCategory: 'DeveloperApplication',
  howTo: [
    'Select either the Encode tab or the Decode tab depending on whether you are preparing or inspecting a percent-encoded string.',
    'Choose encodeURIComponent for individual query values or encodeURI to keep protocol slashes, colons, and separators intact.',
    'Paste a full URL or query string into the Query Parameter Parser below to inspect and edit every decoded key-value pair.',
    'Copy the encoded result, copy the reconstructed URL, or swap output back into the input editor in one click.',
  ],
  whyUse: [
    'Clearly separates encodeURIComponent from encodeURI so reserved URL characters like ? and & are never broken accidentally.',
    'Parses messy tracking links and OAuth redirect strings into clean, editable key-value rows you can modify and rebuild instantly.',
    'Handles UTF-8 accented characters, spaces, and plus-encoded form parameters reliably according to RFC 3986.',
    'Keeps signed URLs, API tokens, and private webhook callbacks strictly inside your local browser tab.',
  ],
  tips: [
    'Use encodeURIComponent whenever embedding another URL inside a redirect or callback query parameter.',
    'Use encodeURI when encoding a complete web address that already contains https://, path slashes, and query delimiters.',
    'Click Add Parameter inside the Query Parameter Parser to build clean UTM or API filter URLs without manual percent-escaping.',
  ],
  privacyNote:
    'URL Encoder & Decoder runs completely locally using native JavaScript URL and encoding APIs. Your URLs, tokens, and query parameters never leave your browser.',
  limitations: [
    'Invalid percent sequences such as %ZZ or trailing incomplete %2 tokens trigger a URIError when decoding.',
    'Plus signs (+) inside form-encoded query strings represent spaces only in the Query Parameter Parser, not in raw decodeURIComponent mode.',
    'Does not validate whether an encoded destination URL is reachable or resolve shortened redirects over the network.',
  ],
  faq: [
    {
      q: 'What is the difference between encodeURIComponent and encodeURI?',
      a: 'encodeURIComponent escapes structural symbols like :, /, ?, &, and = so a string fits safely inside a query parameter, whereas encodeURI preserves those delimiters for full URLs.',
    },
    {
      q: 'Why does decoding sometimes throw a malformed URI error?',
      a: 'Percent-decoding expects every % sign to be followed by two valid hexadecimal digits forming valid UTF-8 bytes. Literal % characters must be encoded as %25 first.',
    },
    {
      q: 'Can I edit query parameters and rebuild the encoded URL automatically?',
      a: 'Yes. Paste any URL or ?key=value string into the Query Parameter Parser, edit, add, or remove rows, and copy the freshly encoded URL immediately.',
    },
    {
      q: 'Are signed URLs or API keys sent to a backend server?',
      a: 'Never. All encoding, decoding, and query string parsing run directly in TypeScript inside your browser with zero network calls.',
    },
  ],
  related: ['base64-encoder-decoder', 'json-formatter', 'regex-tester', 'qr-code-generator'],
  keywords: [
    'url encoder decoder',
    'percent encoding online',
    'query string parser',
    'encodeURIComponent tool',
  ],
};
