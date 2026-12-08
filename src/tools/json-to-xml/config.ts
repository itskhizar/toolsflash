import type { ToolConfig } from '@/lib/tool-types';

export const jsonToXmlConfig: ToolConfig = {
  slug: 'json-to-xml',
  name: 'JSON to XML',
  category: 'developer',
  badge: 'Dev',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'JSON to XML Converter Free - Custom Root Tag | ToolsFlash',
  seoDescription:
    'Convert JSON objects and arrays into valid XML locally in your browser with custom root and array tags, entity escaping, and XML declaration control.',
  h1: 'JSON to XML Converter (Browser-Side)',
  intro:
    'JSON to XML transforms nested JSON objects and arrays into well-formed XML documents locally inside your browser with customizable root and array-item element names, proper entity escaping, and clean indentation.',
  shortDescription: 'Convert JSON objects and arrays into clean, well-formed XML locally.',
  icon: 'xml',
  status: 'planned',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript',
  applicationCategory: 'DeveloperApplication',
  howTo: [
    'Paste a valid JSON payload into the left editor or upload a local .json file from your machine.',
    'Customize the Root Element Name and Array Item Tag Name to match your target XML schema.',
    'Choose 2-space, 4-space, or minified formatting and toggle the optional <?xml version="1.0"?> header.',
    'Copy the generated XML markup in one click or download it directly as a .xml document.',
  ],
  whyUse: [
    'Escapes XML special entities (&, <, >, quotes, and apostrophes) automatically so payloads containing HTML or symbols never break XML parsers.',
    'Sanitizes invalid JSON keys such as spaces or leading digits into standards-compliant XML element names automatically.',
    'Handles deeply nested objects, multi-dimensional arrays, numbers, booleans, and null values consistently.',
    'Converts enterprise SOAP payloads, feeds, and config files strictly in browser memory with zero uploads.',
  ],
  tips: [
    'Set custom root and item names like catalog and product when preparing structured XML feeds for partner integrations.',
    'Turn off the XML declaration header when embedding the generated XML fragment inside a larger parent template.',
    'Validate tricky JSON syntax first in JSON Formatter if your input contains trailing commas or unquoted keys.',
  ],
  privacyNote:
    'JSON to XML parses JSON and serializes XML strictly inside your browser tab in pure TypeScript. Your API payloads and configuration documents are never uploaded.',
  limitations: [
    'Accepts strict RFC 8259 JSON only; JavaScript comments, single-quoted strings, and trailing commas must be fixed before conversion.',
    'Converts JSON keys strictly into child XML elements rather than inferring XML attributes or XSD namespaces automatically.',
    'Null values serialize as empty self-closing tags (<field/>), which does not distinguish null from empty strings if round-tripped back without a schema.',
  ],
  faq: [
    {
      q: 'How are JSON arrays represented in the generated XML?',
      a: 'Root-level arrays wrap every entry inside your configured Array Item Tag inside the root tag, while named array properties repeat or wrap items cleanly using well-formed element tags.',
    },
    {
      q: 'What happens if a JSON key contains spaces or starts with a number?',
      a: 'Because XML element names cannot contain spaces or begin with digits, ToolsFlash sanitizes disallowed characters to underscores and prefixes leading digits with an underscore.',
    },
    {
      q: 'Are special XML characters like & and < escaped safely?',
      a: 'Yes. Every text value escapes &, <, >, ", and apostrophes into standard XML entities so the resulting file validates cleanly in any XML parser.',
    },
    {
      q: 'Can I upload a local .json file without sending it to a server?',
      a: 'Yes. Clicking Upload .json reads the file directly via browser File APIs and converts everything locally on your own device.',
    },
  ],
  related: ['json-formatter', 'csv-to-json', 'base64-encoder-decoder', 'regex-tester'],
  keywords: [
    'json to xml',
    'convert json to xml online',
    'json xml serializer',
    'browser json to xml converter',
  ],
};
