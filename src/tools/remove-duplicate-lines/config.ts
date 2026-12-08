import type { ToolConfig } from '@/lib/tool-types';

export const removeDuplicateLinesConfig: ToolConfig = {
  slug: 'remove-duplicate-lines',
  name: 'Remove Duplicate Lines',
  category: 'text',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Remove Duplicate Lines Online - Dedupe Lists | ToolsFlash',
  seoDescription:
    'Remove duplicate lines from pasted lists or .txt files locally in your browser. Trim whitespace, ignore case, drop blanks, and sort results fast.',
  h1: 'Remove Duplicate Lines from Text Lists',
  intro:
    'Remove Duplicate Lines cleans repeated entries from pasted lists or uploaded .txt files instantly while giving you full control over case matching, spacing, and sort order.',
  shortDescription: 'Deduplicate text lists with case, trim, blank-line, and sort controls.',
  icon: 'dedupe',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript',
  applicationCategory: 'UtilitiesApplication',
  howTo: [
    'Paste your line-separated list into the input box or upload a local .txt file from your computer.',
    'Choose matching options including case-insensitive comparison, whitespace trimming, and blank-line removal.',
    'Select whether to keep the first or last occurrence of repeated lines and pick an optional alphabetical sort order.',
    'Review the live duplicate statistics, then copy the cleaned list or download it as a .txt file.',
  ],
  whyUse: [
    'Deduplicates email lists, product SKUs, log lines, and keyword exports instantaneously without writing spreadsheet formulas.',
    'Supports keeping either the first or the last matching line so chronological log records retain the newest state.',
    'Normalizes accidental trailing spaces and mixed capitalization so near-identical lines do not slip through.',
    'Keeps subscriber lists, customer IDs, and internal server logs private inside your local browser session.',
  ],
  tips: [
    'Turn on Trim Leading and Trailing Spaces alongside Case-Insensitive Matching when cleaning email lists exported from multiple spreadsheets.',
    'Choose Keep Last Occurrence when deduplicating append-only audit logs where later entries override earlier records.',
    'After deduplicating your list, paste the output into Text Diff to verify exact entries removed against your original file.',
  ],
  privacyNote:
    'Remove Duplicate Lines executes entirely in TypeScript inside your browser tab. Uploaded .txt files and pasted lists are never transmitted to or stored on ToolsFlash servers.',
  limitations: [
    'Matches whole lines strictly; lines with minor typos or reordered words inside the same row are treated as distinct entries.',
    'Very large multi-megabyte text logs can make browser textareas sluggish; use command-line utilities like sort -u for gigabyte datasets.',
    'Uploads read plain UTF-8 text files and do not parse rich binary formats such as Word documents or Excel workbooks.',
  ],
  faq: [
    {
      q: 'Does removing duplicates preserve my original line order?',
      a: 'Yes. By default the Sort setting stays on Keep Original Order, so unique lines remain in the exact sequence they appeared in your input.',
    },
    {
      q: 'What is the difference between keeping the first versus last occurrence?',
      a: 'Keep First retains the earliest matching line and drops later repeats, whereas Keep Last discards earlier duplicates and keeps the final instance in place.',
    },
    {
      q: 'Can I upload a .txt file instead of pasting thousands of lines?',
      a: 'Yes. Click Upload .txt to read any local plain text file directly into your browser without sending the file over the internet.',
    },
    {
      q: 'Are blank lines counted as duplicates?',
      a: 'When Remove Blank Lines is checked, empty or whitespace-only rows are filtered out and counted separately so your duplicate count reflects real repeated entries.',
    },
  ],
  related: ['text-diff', 'word-counter', 'text-case-converter', 'csv-to-json'],
  keywords: [
    'remove duplicate lines',
    'deduplicate text list',
    'delete repeated lines online',
    'unique lines cleaner',
  ],
};
