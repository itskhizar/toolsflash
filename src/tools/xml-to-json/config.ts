import type { ToolConfig } from '@/lib/tool-types';

export const xmlToJsonConfig: ToolConfig = {
  slug: 'xml-to-json',
  name: 'XML to JSON',
  category: 'developer',
  badge: 'Dev',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'XML to JSON Converter Free - Local Parser | ToolsFlash',
  seoDescription:
    'Parse and convert XML documents into clean JSON locally in your browser with support for @attributes, CDATA sections, comments, and syntax diagnostics.',
  h1: 'XML to JSON Converter & Syntax Validator',
  intro:
    'XML to JSON parses XML documents locally in your browser with a dedicated TypeScript parser, preserving element attributes, CDATA blocks, and repeated sibling arrays while reporting clear tag errors.',
  shortDescription: 'Parse XML with attributes, CDATA, and arrays into formatted JSON locally.',
  icon: 'xml',
  status: 'planned',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript',
  applicationCategory: 'DeveloperApplication',
  howTo: [
    'Paste an XML payload into the left editor or click Upload .xml to load a local file from your device.',
    'Configure indentation (2 spaces, 4 spaces, or minified), @attributes preservation, and automatic number or boolean parsing.',
    'If the XML contains unclosed or mismatched tags, inspect the exact line and column error banner to fix it fast.',
    'Copy the structured JSON output in one click or download it directly as a .json file.',
  ],
  whyUse: [
    'Preserves XML element attributes neatly inside an @attributes object without colliding with child tag names.',
    'Groups repeated sibling elements into JSON arrays automatically while decoding CDATA blocks and numeric entities accurately.',
    'Reports precise line and column diagnostics whenever closing tags mismatch or quotes remain unclosed.',
    'Runs purely in TypeScript inside your browser tab so private SOAP feeds, sitemaps, and manifests never leave your machine.',
  ],
  tips: [
    'Disable Auto-Parse Numbers & Booleans if your XML carries postal codes, version numbers, or padded IDs that must remain strings.',
    'Turn off Include @attributes when you only want clean tag-and-value JSON objects stripped of XML metadata.',
    'After converting XML to JSON, copy the result into JSON Formatter to sort keys or inspect nested depth and byte size.',
  ],
  privacyNote:
    'XML to JSON runs a standalone pure TypeScript XML parser completely inside your browser tab. Your XML feeds, SOAP messages, and local files are never uploaded.',
  limitations: [
    'Does not fetch external DTD schemas or expand custom ENTITY declarations for security against XXE-style payloads.',
    'XML comments and processing instructions are ignored during JSON serialization since standard JSON has no comment syntax.',
    'Mixed-content paragraphs with interleaved inline tags (such as XHTML bold spans inside text) flatten child text segments rather than preserving document order.',
  ],
  faq: [
    {
      q: 'How are XML attributes represented in the output JSON?',
      a: 'When Include @attributes is enabled, element attributes appear inside an @attributes object on that node, while the element’s own text appears under #text whenever attributes or children coexist.',
    },
    {
      q: 'Does XML to JSON handle CDATA sections and XML comments?',
      a: 'Yes. CDATA sections preserve literal characters such as < and & without entity escaping, while XML comments are cleanly stripped during parsing.',
    },
    {
      q: 'How are repeated sibling XML elements converted?',
      a: 'Whenever multiple sibling elements share the same tag name—such as several <book> entries inside <catalog>—they are grouped into a JSON array automatically.',
    },
    {
      q: 'What happens if my XML has an unclosed or mismatched closing tag?',
      a: 'The strict parser stops immediately and shows an actionable syntax error pinpointing the mismatched tag name along with its line and column number.',
    },
  ],
  related: ['json-formatter', 'csv-to-json', 'regex-tester', 'base64-encoder-decoder'],
  keywords: [
    'xml to json',
    'convert xml to json online',
    'xml parser browser',
    'xml attributes to json',
  ],
};
