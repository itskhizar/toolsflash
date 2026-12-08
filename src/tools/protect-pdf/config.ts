import type { ToolConfig } from '@/lib/tool-types';

export const protectPdfConfig: ToolConfig = {
  slug: 'protect-pdf',
  name: 'Protect PDF',
  category: 'pdf',
  status: 'planned',
  tier: 'free',
  library: '@cantoo/pdf-lib',
  applicationCategory: 'UtilitiesApplication',
  source: 'registry',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Password Protect PDF Online Free Locally | ToolsFlash',
  seoDescription:
    'Encrypt any PDF with an open password and custom printing, copying, or editing permissions right in your browser. AES-256 protection with zero uploads.',
  h1: 'Password Protect PDF Files Online',
  intro:
    'Protect PDF encrypts your document with an open password and reader permissions locally inside your browser using modern AES-256 encryption.',
  shortDescription: 'Encrypt PDFs with user/owner passwords and permissions locally.',
  icon: 'lock',
  howTo: [
    'Drop an unencrypted PDF into the workspace or click "Choose File" to load it locally.',
    'Enter and confirm a strong user open password required whenever someone opens the document.',
    'Optionally add a separate owner password and toggle reader permissions for printing, copying, and modifying.',
    'Click "Protect PDF" to apply AES-256 encryption locally, then download your locked PDF.',
  ],
  whyUse: [
    'Encrypts files directly inside your browser via @cantoo/pdf-lib so neither your plaintext PDF nor your password ever crosses the network.',
    'Applies modern ISO 32000-2 AES-256 PDF encryption rather than legacy weak RC4 ciphers.',
    'Separates the document open password from optional owner restrictions for printing, text copying, and editing.',
    'Preserves selectable text, embedded fonts, and vector graphics inside the encrypted output.',
  ],
  tips: [
    'Store your chosen password in a trusted password manager—once AES-256 encrypted, there is no recovery backdoor if you forget it.',
    'Share the protected PDF by email and send the open password over a separate channel such as SMS or encrypted chat.',
    'Set a distinct owner password when you want recipients to view a file while restricting printing or copy-pasting in standard PDF readers.',
  ],
  privacyNote:
    'Protect PDF encrypts your document entirely inside browser memory using @cantoo/pdf-lib and Web Crypto randomness. Neither your file nor your password is ever transmitted.',
  limitations: [
    'Already-encrypted PDFs must be unlocked first before applying a new password or changing permission flags.',
    'Permission checkboxes (printing, copying, modifying) rely on compliant PDF viewers honoring PDF security flags; strong open passwords provide the real confidentiality barrier.',
    'Very old PDF viewers released prior to Adobe Acrobat X may not support modern AES-256 encrypted files.',
  ],
  faq: [
    {
      q: 'What encryption strength does Protect PDF use?',
      a: 'Protect PDF uses AES-256 encryption (PDF security handler V5/R6) via @cantoo/pdf-lib, which is the modern standard recommended by ISO 32000-2.',
    },
    {
      q: 'Does ToolsFlash ever see my PDF or the password I type?',
      a: 'No. Both the PDF bytes and the passwords stay inside temporary local browser memory. Zero data is sent to any remote server or logged anywhere.',
    },
    {
      q: 'What is the difference between a User Password and an Owner Password?',
      a: 'The User Password is required to open and read the PDF. The Owner Password grants full unrestricted control and enforces printing, copying, or editing limits for standard viewers.',
    },
    {
      q: 'Can I recover a protected PDF if I lose the password?',
      a: 'No. AES-256 encryption is mathematically irreversible without the password, so keep a secure copy of your password or retain your original unprotected file.',
    },
  ],
  related: ['sign-pdf', 'merge-pdf', 'compress-pdf', 'split-pdf'],
  keywords: [
    'protect pdf',
    'password protect pdf',
    'encrypt pdf online free',
    'lock pdf with password',
    'aes-256 pdf encryption browser',
  ],
};
