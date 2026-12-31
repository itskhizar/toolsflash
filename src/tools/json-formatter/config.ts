import type { ToolConfig } from '@/lib/tool-types';

export const jsonFormatterConfig: ToolConfig = {
  slug: 'json-formatter',
  name: 'JSON Formatter',
  category: 'developer',
  badge: 'Dev',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'JSON Formatter & Validator Free - Beautify | ToolsFlash',
  seoDescription:
    'Format, beautify, minify, validate, and sort JSON keys right inside your browser with zero server uploads. Instant syntax error diagnostics.',
  h1: 'JSON Formatter, Validator & Minifier',
  intro:
    'JSON Formatter validates, pretty-prints, minifies, and alphabetically sorts JSON payloads locally, in your browser.',
  shortDescription: 'Beautify, minify, validate, and sort JSON locally in your browser.',
  icon: 'json',
  howTo: [
    'Paste your JSON payload into the input editor or click "Load Sample" to try an example.',
    'Choose 2-space or 4-space indentation, then click "Format / Beautify", "Minify", or "Sort Keys".',
    'If the JSON is invalid, read the highlighted syntax error diagnostic banner to locate the issue.',
    'Copy the cleaned JSON in one click or download it as a .json file.',
  ],
  whyUse: [
    'Keeps private API responses, JWT claims, webhook payloads, and config files strictly inside your browser tab.',
    'Recursively sorts object keys alphabetically so comparing two JSON payloads in Git diffs is effortless.',
    'Switches between readable 2- or 4-space formatting and compact single-line minification in one click.',
    'Displays live key count, nesting depth, and exact byte size for valid JSON payloads.',
  ],
  tips: [
    'Use "Sort Keys" before pasting two API responses into a diff tool so key ordering noise disappears.',
    'Use "Minify" when packing JSON into HTTP headers, environment variables, or compact database fields.',
    'If validation fails, check for common strict-JSON mistakes: trailing commas, single quotes instead of double quotes, or JavaScript comments.',
  ],
  privacyNote:
    'JSON Formatter parses and formats payloads exclusively in your browser using native JavaScript JSON APIs. No keys, tokens, or payloads are ever sent over the network.',
  limitations: [
    'Enforces strict RFC 8259 JSON syntax—JSON5 features like comments, unquoted keys, or trailing commas are flagged as errors.',
    'Very large JSON files (over 10 MB) may slow down browser textareas; use a local CLI tool like jq for multi-hundred-megabyte dumps.',
    'JavaScript numbers lose precision on integers larger than 2^53 − 1 (Number.MAX_SAFE_INTEGER), so keep 64-bit IDs quoted as strings.',
  ],
  faq: [
    {
      q: 'Is my JSON payload or API response sent to a server?',
      a: 'Never. JSON parsing and formatting execute strictly inside your browser tab via native JavaScript JSON APIs—safe for private webhook payloads, JWT claims, and config files.',
    },
    {
      q: 'Can I sort JSON object keys alphabetically?',
      a: 'Yes. Click "Sort Keys" to recursively sort every object’s keys alphabetically, making diffs between two JSON files much easier to read.',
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
  related: ['code-playground', 'ai-prompt-builder', 'ai-token-cost-calculator', 'utm-roas-calculator', 'csv-to-json', 'regex-tester'],
  keywords: ['json formatter', 'json validator', 'json beautifier', 'minify json online'],
};
