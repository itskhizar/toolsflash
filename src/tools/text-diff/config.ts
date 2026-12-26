import type { ToolConfig } from '@/lib/tool-types';

export const textDiffConfig: ToolConfig = {
  slug: 'text-diff',
  name: 'Text Diff',
  category: 'text',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Text Diff Checker Online - Compare Two Texts | ToolsFlash',
  seoDescription:
    'Compare two blocks of text line by line in your browser. Highlight added and removed lines, ignore case or whitespace, and keep drafts private.',
  h1: 'Free Online Text Diff Checker',
  intro:
    'Text Diff compares an original draft against a modified version line by line, highlighting every addition, deletion, and unchanged line right inside your browser.',
  shortDescription: 'Compare two text drafts line by line with color-coded additions and removals.',
  icon: 'diff',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript',
  applicationCategory: 'UtilitiesApplication',
  howTo: [
    'Paste or type the baseline version into the Original Text panel on the left.',
    'Paste the updated draft, configuration file, or code snippet into the Modified Text panel on the right.',
    'Toggle Ignore Case or Ignore Whitespace whenever you want to focus strictly on meaningful content changes.',
    'Inspect the color-coded unified diff output, check the added and removed counters, or copy the patch.',
  ],
  whyUse: [
    'Computes exact Longest Common Subsequence line alignments so moved or inserted paragraphs stay accurately synchronized.',
    'Highlights additions in green and deletions in red with paired original and modified line numbers for quick review.',
    'Lets you swap panes or strip case and leading or trailing space noise with a single click.',
    'Processes legal contracts, source code, and editorial drafts completely offline in browser memory.',
  ],
  tips: [
    'Enable Ignore Whitespace when comparing indented configuration files or copy-pasted paragraphs with trailing spaces.',
    'Use the Swap button if you accidentally pasted the newer revision on the left and want additions and removals inverted.',
    'Before diffing two JSON payloads, run both through JSON Formatter with Sort Keys enabled to eliminate key-order noise.',
  ],
  privacyNote:
    'Text Diff runs pure TypeScript diff calculations locally inside your browser tab. Neither your original document nor your revised text ever leaves your device.',
  limitations: [
    'Compares text strictly on a line-by-line basis rather than highlighting single-character edits inside a long paragraph.',
    'Very large files exceeding several thousand changed lines fall back to a windowed matching strategy to keep browser tabs responsive.',
    'Plain text mode does not inspect formatting styles, comments, or tracked changes stored inside Word or PDF files.',
  ],
  faq: [
    {
      q: 'Are my compared documents or code snippets uploaded to a server?',
      a: 'No. Every line comparison executes directly in JavaScript inside your browser tab, so confidential drafts, contracts, and source files remain strictly on your device.',
    },
    {
      q: 'How does the line comparison algorithm work?',
      a: 'Text Diff uses a Longest Common Subsequence (LCS) algorithm to find the minimal sequence of inserted and removed lines that transforms the original text into the modified text.',
    },
    {
      q: 'What does Ignore Whitespace actually ignore?',
      a: 'Ignore Whitespace trims leading and trailing spaces or tabs on each line before checking equality, while still displaying your original line text in the diff preview.',
    },
    {
      q: 'Can I compare Windows CRLF and Unix LF files cleanly?',
      a: 'Yes. Line endings are normalized internally before diffing so differing newline conventions between operating systems do not mark every line as changed.',
    },
  ],
  related: ['word-counter', 'remove-duplicate-lines', 'text-case-converter', 'json-formatter'],
  keywords: [
    'text diff',
    'compare two texts',
    'online diff checker',
    'line by line text comparison',
  ],
};
