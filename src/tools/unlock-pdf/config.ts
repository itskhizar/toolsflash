import type { ToolConfig } from '@/lib/tool-types';

export const unlockPdfConfig: ToolConfig = {
  slug: 'unlock-pdf',
  name: 'Unlock PDF',
  category: 'pdf',
  status: 'planned',
  tier: 'free',
  library: '@cantoo/pdf-lib',
  applicationCategory: 'UtilitiesApplication',
  source: 'registry',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Unlock PDF Online Free - Remove Password | ToolsFlash',
  seoDescription:
    'Remove password protection from your own PDF locally in your browser using the valid password. Saves a clean unlocked PDF copy with zero uploads.',
  h1: 'Unlock Password-Protected PDF Online',
  intro:
    'Unlock PDF removes open-password prompts from your own PDF documents locally once you supply the valid password.',
  shortDescription: 'Remove PDF password prompts locally using your known document password.',
  icon: 'unlock',
  howTo: [
    'Drop a password-protected PDF you own or have permission to access into the workspace.',
    'Enter the known PDF password used to open the file.',
    'Click "Unlock PDF" to decrypt the document locally and copy every page into a clean, unencrypted PDF.',
    'Download your unlocked PDF copy for easier archiving, printing, or merging.',
  ],
  whyUse: [
    'Decrypts bank statements, pay stubs, and utility bills entirely inside your browser without transmitting sensitive files or passwords.',
    'Rebuilds a clean unencrypted PDF so you no longer need to re-type passwords before merging, printing, or archiving.',
    'Transparent and ethical by design—only unlocks documents when you enter the valid known password and never cracks or bypasses unknown passwords.',
    'Preserves selectable text, embedded fonts, tables, and vector diagrams cleanly across every copied page.',
  ],
  tips: [
    'Passwords are case-sensitive; click the eye toggle to double-check capitalization or trailing spaces if decryption fails.',
    'Once unlocked, you can combine multiple monthly statements into one archive using Merge PDF or reduce attachment size with Compress PDF.',
    'Only remove passwords from files you intend to keep inside an already-protected folder or encrypted drive.',
  ],
  privacyNote:
    'Unlock PDF decrypts and rebuilds your document locally in browser memory via @cantoo/pdf-lib. Neither your PDF nor your password ever leaves your device.',
  limitations: [
    'Requires the valid document password; Unlock PDF never cracks, brute-forces, or bypasses unknown passwords.',
    'Certificate-based DRM or proprietary enterprise policy wrappers (such as Microsoft Purview / Adobe LiveCycle) cannot be decrypted here.',
    'Interactive document bookmarks or digital signature validation seals are not carried over into the rebuilt unlocked copy.',
  ],
  faq: [
    {
      q: 'Can Unlock PDF remove a password I forgot or do not know?',
      a: 'No. Unlock PDF never cracks, brute-forces, or bypasses unknown passwords. It strictly decrypts PDFs when you provide the valid password you already know.',
    },
    {
      q: 'Is it safe to enter my bank statement PDF password here?',
      a: 'Yes. Decryption runs completely inside your local browser tab using @cantoo/pdf-lib. Neither your password nor your document is sent over the network.',
    },
    {
      q: 'Why does Unlock PDF copy pages into a new PDF document?',
      a: 'Copying decrypted pages into a fresh PDF document ensures the encryption dictionary and legacy security flags are completely stripped, producing a clean standard PDF.',
    },
    {
      q: 'What if the tool says my password is incorrect?',
      a: 'Verify Caps Lock, check for accidental leading or trailing spaces, and ensure you are entering the document open password rather than an unrelated portal login password.',
    },
  ],
  related: ['merge-pdf', 'split-pdf', 'compress-pdf', 'sign-pdf'],
  keywords: [
    'unlock pdf',
    'remove pdf password',
    'decrypt pdf with password',
    'unprotect pdf locally',
    'unlock pdf browser free',
  ],
};
