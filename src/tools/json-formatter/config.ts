import type { ToolConfig } from '@/lib/tool-types';

export const jsonFormatterConfig: ToolConfig = {
  slug: 'json-formatter',
  name: 'JSON Formatter',
  category: 'developer',
  badge: 'Dev',
  seoTitle: 'JSON Formatter & Validator Free — Beautify & Minify | ToolsFlash',
  seoDescription:
    'Format, beautify, minify, validate, and sort JSON keys right inside your browser with zero server uploads. Instant syntax error diagnostics.',
  h1: 'JSON Formatter, Validator & Minifier',
  intro:
    'Beautify messy API payloads, validate JSON syntax with clear error messages, sort object keys alphabetically, or minify JSON for production—100% client-side so API keys and configs never leave your machine.',
  shortDescription: 'Beautify, minify, validate, and sort JSON locally in your browser.',
  icon: 'json',
  howTo: [
    'Paste your JSON string into the input box or click "Load Sample" to test.',
    'Choose 2-space or 4-space indentation, then click "Format / Beautify", "Minify", or "Sort Keys".',
    'If syntax is invalid, inspect the exact error diagnostic banner immediately.',
    'Copy the formatted JSON in one click or download it as a clean .json file.',
  ],
  faq: [
    {
      q: 'Is my JSON payload or API response sent to a server?',
      a: 'Never. JSON parsing and formatting execute strictly inside your browser tab via native JavaScript JSON APIs—safe for private webhook payloads, JWT claims, and config files.',
    },
    {
      q: 'Can I sort JSON object keys alphabetically?',
      a: 'Yes! Click "Sort Keys" to recursively sort every object’s keys alphabetically—making diffs between two JSON files much easier to read.',
    },
    {
      q: 'What does Minify JSON do?',
      a: 'Minify strips all unnecessary whitespace and newlines to produce the smallest possible JSON payload for HTTP requests, environment variables, or storage.',
    },
    {
      q: 'Does it show JSON structure stats?',
      a: 'Yes—valid JSON automatically displays total keys, nesting depth, and byte size.',
    },
  ],
  related: ['base64-encoder-decoder', 'password-generator', 'text-case-converter'],
  keywords: ['json formatter', 'json validator', 'json beautifier', 'minify json online'],
  sections: [
    {
      heading: 'Debug API Payloads Safely Without Leaking Secrets',
      body: 'Software developers constantly inspect REST API responses, GraphQL payloads, package manifests, and database dumps. Pasting proprietary JSON into server-backed formatter websites risks exposing tokens or customer records. ToolsFlash runs 100% locally inside your browser tab.',
    },
    {
      heading: 'Format, Minify, Validate, and Recursively Sort Keys',
      body: 'Switch seamlessly between readable 2-space or 4-space pretty-printing, compact single-line minification, and deterministic alphabetical key sorting for clean Git diffs.',
    },
    {
      heading: 'Instant Structural Diagnostics',
      body: 'See valid status, total key count, maximum nesting depth, and exact byte size immediately, or get clear native parser diagnostics whenever a trailing comma or unquoted key breaks your JSON.',
    },
  ],
};
