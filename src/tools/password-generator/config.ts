import type { ToolConfig } from '@/lib/tool-types';

export const passwordGeneratorConfig: ToolConfig = {
  slug: 'password-generator',
  name: 'Password Generator',
  category: 'developer',
  badge: 'Security',
  seoTitle: 'Strong Password Generator Free — Secure & Offline | ToolsFlash',
  seoDescription:
    'Generate cryptographically secure random passwords right inside your browser using Web Crypto API. Customize length, symbols, entropy score, and bulk export.',
  h1: 'Cryptographically Secure Password Generator',
  intro:
    'Create unguessable, high-entropy passwords instantly using your browser’s built-in Web Crypto API (`crypto.getRandomValues`). Customize length, character sets, and generate up to 10 passwords at once—100% offline.',
  shortDescription: 'Generate high-entropy cryptographic passwords offline in browser.',
  icon: 'password',
  howTo: [
    'Drag the Length slider to choose between 8 and 64 characters (16+ characters recommended).',
    'Toggle Uppercase, Lowercase, Numbers, Symbols, and optionally "Exclude Ambiguous Characters" (O, 0, l, 1, I).',
    'Inspect the live Entropy (bits) and Strength Meter badge.',
    'Click "Copy" to place your new password on the clipboard, or click "Generate New" anytime.',
  ],
  faq: [
    {
      q: 'Are generated passwords transmitted or logged on a server?',
      a: 'Never. Passwords are created strictly in your device’s browser memory using the hardware-backed Web Crypto API (crypto.getRandomValues).',
    },
    {
      q: 'How long should a strong modern password be?',
      a: 'Security experts and NIST guidelines recommend at least 14–16 random characters combining uppercase, lowercase, digits, and symbols (yielding over 90 bits of entropy).',
    },
    {
      q: 'Why does ToolsFlash use crypto.getRandomValues instead of Math.random?',
      a: 'Math.random() is predictable and unsuitable for security. Web Crypto’s getRandomValues draws from your operating system’s cryptographically secure random number generator (CSPRNG).',
    },
    {
      q: 'What does "Exclude Ambiguous Characters" do?',
      a: 'It removes visually lookalike characters such as 0, O, l, 1, and I so passwords are easy to read when typing on a TV, router, or phone.',
    },
  ],
  related: ['base64-encoder-decoder', 'json-formatter', 'qr-code-generator'],
  keywords: [
    'password generator',
    'random password generator',
    'strong password maker',
    'secure password online',
  ],
  sections: [
    {
      heading: 'True Cryptographic Randomness Inside Your Browser',
      body: 'Reusing passwords across bank accounts, email, cloud storage, and SaaS dashboards is the #1 cause of account takeovers. ToolsFlash uses your operating system’s cryptographic entropy source via the Web Crypto API with rejection sampling to eliminate modulo bias—producing genuinely unpredictable passwords.',
    },
    {
      heading: 'Real-Time Entropy Score in Bits',
      body: 'Instead of vague strength bars, ToolsFlash calculates exact mathematical entropy (length × log₂(pool size)) so you know whether a password has 60 bits (Fair), 85+ bits (Strong), or 110+ bits (Very Strong / Virtually Uncrackable).',
    },
    {
      heading: 'Bulk Password Generation for Teams & Setup',
      body: 'Spinning up multiple database accounts, Wi-Fi networks, or staging logins? Switch the Count selector to generate 5 or 10 independent secure passwords in one click.',
    },
  ],
};
