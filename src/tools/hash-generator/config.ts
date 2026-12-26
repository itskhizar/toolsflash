import type { ToolConfig } from '@/lib/tool-types';

export const hashGeneratorConfig: ToolConfig = {
  slug: 'hash-generator',
  name: 'Hash Generator',
  category: 'developer',
  badge: 'Dev',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Hash Generator - SHA-256, SHA-512 & MD5 Check | ToolsFlash',
  seoDescription:
    'Compute SHA-256, SHA-384, SHA-512, SHA-1, and MD5 digests for UTF-8 text or local files right inside your browser, plus instant checksum verification.',
  h1: 'SHA-256, SHA-512 & MD5 Hash Generator',
  intro:
    'Hash Generator computes SHA-256, SHA-384, SHA-512, SHA-1, and MD5 cryptographic digests simultaneously for pasted UTF-8 strings or local files inside your browser with built-in checksum verification.',
  shortDescription: 'Generate SHA-256, SHA-384, SHA-512, SHA-1, and MD5 hashes for text or files.',
  icon: 'hash',
  status: 'planned',
  tier: 'free',
  source: 'registry',
  library: 'Web Crypto API',
  applicationCategory: 'DeveloperApplication',
  howTo: [
    'Switch between Text Input to hash UTF-8 strings or File Input to drop any local installer, archive, or document.',
    'Wait a moment while the browser computes SHA-256, SHA-384, SHA-512, SHA-1, and MD5 digests in parallel.',
    'Toggle lowercase or uppercase hexadecimal output and copy individual digests or the complete hash summary.',
    'Paste a publisher checksum into the Compare / Verify Checksum box to confirm an exact match or spot a mismatch instantly.',
  ],
  whyUse: [
    'Uses hardware-accelerated browser Web Crypto SubtleCrypto for SHA-family digests alongside a pure TypeScript RFC 1321 MD5 implementation.',
    'Verifies downloaded disk images, software packages, and backups against official checksums without installing command-line utilities.',
    'Detects automatically which hash algorithm matches your pasted verification string, ignoring case and surrounding spaces.',
    'Processes private keys, configuration files, and local archives purely in device memory with zero server uploads.',
  ],
  tips: [
    'Prefer SHA-256 or SHA-512 for security-sensitive integrity checks; use MD5 and SHA-1 only for legacy checksum compatibility.',
    'When hashing text copied from editors, remember that a single trailing newline changes every cryptographic digest completely.',
    'Drop downloaded software archives directly into File Input and paste the official SHA-256 hash into the verifier before running installers.',
  ],
  privacyNote:
    'Hash Generator computes all SHA and MD5 digests strictly inside your browser using the Web Crypto API and local TypeScript. Neither your text nor your files ever leave your device.',
  limitations: [
    'Reads an entire selected file into browser memory via ArrayBuffer, so multi-gigabyte disk images may exceed available browser tab RAM.',
    'MD5 and SHA-1 are cryptographically broken against collision attacks and should not be used for passwords or digital signatures.',
    'Cryptographic hashes are one-way digests and cannot be reversed or decrypted back into the original text or file.',
  ],
  faq: [
    {
      q: 'Why does changing one letter completely change the SHA-256 output?',
      a: 'Cryptographic hash functions exhibit the avalanche effect—flipping even a single bit in the input produces a completely different, unpredictable digest.',
    },
    {
      q: 'How does the Checksum Verification box work?',
      a: 'Paste any expected MD5, SHA-1, SHA-256, SHA-384, or SHA-512 hex string. ToolsFlash normalizes spacing and case, compares it against all five computed digests, and highlights an exact match or mismatch.',
    },
    {
      q: 'Does hashing a large file upload it to ToolsFlash servers?',
      a: 'No. Your browser reads the file locally from disk into an in-memory buffer and calculates every digest on your own processor.',
    },
    {
      q: 'Should I use MD5 or SHA-256 for verifying file integrity?',
      a: 'Always prefer SHA-256 or SHA-512 when available because they resist intentional tampering, keeping MD5 only for older software mirrors that still publish MD5 sums.',
    },
  ],
  related: ['password-generator', 'base64-encoder-decoder', 'json-formatter', 'qr-code-generator'],
  keywords: [
    'sha256 hash generator',
    'md5 file checksum',
    'verify file hash online',
    'sha512 calculator browser',
  ],
};
