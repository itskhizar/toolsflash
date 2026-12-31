import type { ToolConfig } from '@/lib/tool-types';

export const regexTesterConfig: ToolConfig = {
  slug: 'regex-tester',
  name: 'Regex Tester',
  category: 'developer',
  badge: 'Dev',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Regex Tester Online - Live Matches & Groups | ToolsFlash',
  seoDescription:
    'Test JavaScript regular expressions locally in your browser with live highlighted matches, capture groups table, replacement preview, and starter presets.',
  h1: 'JavaScript Regex Tester & Capture Group Inspector',
  intro:
    'Regex Tester evaluates JavaScript regular expressions in real time inside your browser with safe highlighted match spans, positional and named capture group tables, replacement previews, and starter presets.',
  shortDescription: 'Test regular expressions live with highlighted matches, groups, and replace preview.',
  icon: 'regex',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript',
  applicationCategory: 'DeveloperApplication',
  howTo: [
    'Type your regular expression pattern or click one of the five starter presets (Email, URL, ISO Date, IPv4, or Hex Color).',
    'Toggle JavaScript regex flags—g (global), i (ignore case), m (multiline), s (dotAll), and u (Unicode)—as required.',
    'Paste or edit sample lines in the Test String editor to inspect live color-coded match highlights and capture groups.',
    'Optionally type a replacement pattern using $1 or $<name> tokens to preview transformed output and copy it.',
  ],
  whyUse: [
    'Guards automatically against zero-length match loops so patterns like ^ or a* never freeze your browser tab.',
    'Lists every match alongside its start index, full substring, numbered capture groups, and ES2018 named groups.',
    'Renders match highlights via pure React text segments instead of raw HTML injection, safely displaying HTML or code samples.',
    'Keeps proprietary log lines, API keys, and authentication tokens strictly on your local computer with zero network transmission.',
  ],
  tips: [
    'Enable the g (global) flag whenever you want to inspect every match across your test input instead of stopping at the first hit.',
    'Use named groups such as (?<year>\\d{4}) to label complex extractions clearly inside the Capture Groups table.',
    'Turn on the m (multiline) flag when testing ^ and $ anchors against multi-line logs or configuration files.',
  ],
  privacyNote:
    'Regex Tester evaluates patterns exclusively using your browser’s built-in JavaScript RegExp engine. No expressions, test payloads, or replacement strings are ever transmitted.',
  limitations: [
    'Uses the browser’s ECMAScript RegExp dialect; PCRE-only features such as possessive quantifiers (*+) or recursive subpatterns are not supported.',
    'Caps match enumeration at 5,000 matches per run to keep highlighting responsive on massive test strings.',
    'Catastrophically backtracking expressions like (a+)+$ can still run slowly in JavaScript because RegExp executes synchronously.',
  ],
  faq: [
    {
      q: 'What do the g, i, m, s, and u regex flags control?',
      a: 'Global (g) finds all matches instead of stopping at the first, Ignore Case (i) matches letters case-insensitively, Multiline (m) makes ^ and $ match line boundaries, DotAll (s) allows dots to match newlines, and Unicode (u) enables full Unicode escapes.',
    },
    {
      q: 'How does the tool prevent infinite loops on zero-length matches?',
      a: 'Whenever a global regex matches an empty string, the evaluator advances lastIndex by one character and enforces an iteration ceiling so patterns like a* never hang the tab.',
    },
    {
      q: 'Does Regex Tester support named capture groups and replacement tokens?',
      a: 'Yes. Named groups such as (?<domain>[^/]+) appear in the capture table and can be referenced in the Replacement Preview using $<domain> or positional $1 tokens.',
    },
    {
      q: 'Is it safe to paste production logs or HTML markup into the test box?',
      a: 'Yes. All matching happens locally in your browser tab, and match highlights are rendered as escaped React spans so pasted HTML is never executed.',
    },
  ],
  related: ['ai-prompt-builder', 'code-playground', 'json-formatter', 'text-diff', 'base64-encoder-decoder'],
  keywords: [
    'regex tester',
    'javascript regexp tester',
    'regular expression debugger',
    'regex capture group viewer',
  ],
};
