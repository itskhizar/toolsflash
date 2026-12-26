import type { ToolConfig } from '@/lib/tool-types';

export const uuidGeneratorConfig: ToolConfig = {
  slug: 'uuid-generator',
  name: 'UUID Generator',
  category: 'developer',
  badge: 'Dev',
  privacyBadge: 'Generated locally with Web Crypto API',
  seoTitle: 'UUID Generator Online - Bulk UUID v4 & v7 | ToolsFlash',
  seoDescription:
    'Generate 1 to 100 cryptographically random RFC 4122 UUID v4 or time-ordered RFC 9562 UUID v7 IDs locally in your browser with formatting toggles.',
  h1: 'Bulk UUID v4 & UUID v7 Generator',
  intro:
    'UUID Generator creates 1 to 100 standards-compliant random UUID v4 (RFC 4122) or time-ordered UUID v7 (RFC 9562) identifiers directly inside your browser using the Web Crypto API.',
  shortDescription: 'Generate bulk RFC 4122 UUID v4 and time-ordered RFC 9562 UUID v7 IDs.',
  icon: 'uuid',
  status: 'planned',
  tier: 'free',
  source: 'registry',
  library: 'Web Crypto API',
  applicationCategory: 'DeveloperApplication',
  howTo: [
    'Select either UUID v4 (purely random) or UUID v7 (Unix-millisecond time-ordered) for your application.',
    'Choose how many identifiers to generate in one batch—anywhere from 1 up to 100 UUIDs.',
    'Optionally toggle Uppercase letters, Remove Hyphens for 32-character hex keys, or Wrap in Quotes for SQL and JSON lists.',
    'Click Generate New Batch, copy an individual UUID, copy the entire list, or download a .txt file.',
  ],
  whyUse: [
    'Uses browser crypto.getRandomValues cryptographically secure randomness rather than weak Math.random calls.',
    'Supports modern RFC 9562 UUID v7 identifiers whose leading 48-bit millisecond timestamp improves database B-tree index locality.',
    'Formats batches immediately for SQL IN clauses, JSON seed arrays, or compact 32-character database tokens.',
    'Generates every identifier strictly on your own device so newly minted database keys are never exposed over the network.',
  ],
  tips: [
    'Pick UUID v7 for primary keys in PostgreSQL, MySQL, or SQLite tables where chronological sorting and insert throughput matter.',
    'Pick UUID v4 when you intentionally want unguessable identifiers that leak zero creation timestamp information.',
    'Turn on Wrap in Quotes before clicking Copy All to paste a clean list straight into JSON fixtures or test scripts.',
  ],
  privacyNote:
    'UUID Generator produces every identifier locally inside your browser tab using the Web Crypto API. Generated UUIDs are never logged, cached remotely, or transmitted.',
  limitations: [
    'Caps batch output at 100 identifiers per click to keep rendering and clipboard operations snappy.',
    'UUID v7 encodes your device clock millisecond timestamp in its first 48 bits, so clients with skewed clocks produce slightly offset ordering.',
    'Does not support namespace-based deterministic UUID v3 or UUID v5 hashing.',
  ],
  faq: [
    {
      q: 'What is the main difference between UUID v4 and UUID v7?',
      a: 'UUID v4 uses 122 purely random bits, whereas RFC 9562 UUID v7 places a 48-bit Unix epoch millisecond timestamp at the start followed by random bits so IDs sort chronologically.',
    },
    {
      q: 'Are UUIDs generated in the browser cryptographically random?',
      a: 'Yes. ToolsFlash reads random bytes directly from window.crypto.getRandomValues, backed by your operating system’s cryptographically secure pseudorandom number generator.',
    },
    {
      q: 'Why would I remove hyphens from a UUID?',
      a: 'Some legacy systems, compact tokens, or 32-character hex database columns store raw 128-bit UUIDs without standard 8-4-4-4-12 dashes.',
    },
    {
      q: 'Can two generated UUID v4 values ever collide?',
      a: 'With 122 random bits (over 5.3 × 10^36 combinations), accidental collision probability across normal application lifetimes is practically zero.',
    },
  ],
  related: ['password-generator', 'base64-encoder-decoder', 'json-formatter', 'regex-tester'],
  keywords: [
    'uuid generator',
    'uuid v7 generator',
    'bulk uuid v4 online',
    'rfc 9562 guid maker',
  ],
};
