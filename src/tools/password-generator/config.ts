import type { ToolConfig } from '@/lib/tool-types';

export const passwordGeneratorConfig: ToolConfig = {
  slug: 'password-generator',
  name: 'Password Generator',
  category: 'developer',
  badge: 'Security',
  privacyBadge: 'Generated locally via Web Crypto API - zero uploads',
  seoTitle: 'Password Generator Free - Secure & Offline | ToolsFlash',
  seoDescription:
    'Generate cryptographically secure random passwords locally inside your browser via Web Crypto API. Customize length, symbols, and entropy score.',
  h1: 'Cryptographically Secure Password Generator',
  intro:
    'Password Generator creates high-entropy random passwords locally using your browser Web Crypto API, with zero server transmission.',
  shortDescription: 'Generate high-entropy cryptographic passwords offline in browser.',
  icon: 'password',
  howTo: [
    'Drag the Length slider to choose between 8 and 64 characters (16+ characters recommended).',
    'Select Uppercase, Lowercase, Numbers, Symbols, and optionally "Exclude Ambiguous Characters" (O, 0, l, 1, I).',
    'Review the live mathematical Entropy (bits) readout and strength badge.',
    'Click "Copy" to copy your password, or generate a batch of up to 10 independent passwords at once.',
  ],
  whyUse: [
    'Uses hardware-backed cryptographic randomness (crypto.getRandomValues) with rejection sampling instead of predictable Math.random().',
    'Calculates real mathematical entropy in bits (length × log₂ pool size) rather than vague guess bars.',
    'Supports generating 1, 5, or 10 independent passwords in a single click for new accounts or staging environments.',
    'Runs strictly offline in your browser tab so generated credentials are never transmitted or logged.',
  ],
  tips: [
    'Use at least 16 random characters with uppercase, lowercase, numbers, and symbols for primary email, banking, and password-manager accounts.',
    'Turn on "Exclude Ambiguous Characters" when generating Wi-Fi passwords or temporary credentials people must type by hand.',
    'Store each unique password in a reputable password manager rather than reusing passwords across sites.',
  ],
  privacyNote:
    'Password Generator creates every password strictly inside your browser memory using the native Web Crypto API (crypto.getRandomValues). Nothing is sent over the network or stored anywhere.',
  limitations: [
    'Does not store or recover generated passwords after you refresh or close the tab—save important passwords in your password manager immediately.',
    'Some legacy websites forbid specific punctuation symbols or cap password length; uncheck Symbols or lower length if a form rejects a symbol.',
    'Requires a modern browser with window.crypto.getRandomValues support (standard in all current desktop and mobile browsers).',
  ],
  faq: [
    {
      q: 'Are generated passwords transmitted or logged on a server?',
      a: 'Never. Passwords are created strictly in your device browser memory using the OS-backed Web Crypto API (crypto.getRandomValues).',
    },
    {
      q: 'How long should a strong modern password be?',
      a: 'Security experts and NIST guidelines recommend at least 14 to 16 random characters combining uppercase, lowercase, digits, and symbols (yielding over 90 bits of entropy).',
    },
    {
      q: 'Why does ToolsFlash use crypto.getRandomValues instead of Math.random?',
      a: 'Math.random() is predictable and unsuitable for security. Web Crypto getRandomValues draws from your operating system’s cryptographically secure random number generator (CSPRNG).',
    },
    {
      q: 'What does "Exclude Ambiguous Characters" do?',
      a: 'It removes visually lookalike characters such as 0, O, l, 1, and I so passwords are easier to read when typing on a TV, router, or phone.',
    },
  ],
  related: ['base64-encoder-decoder', 'json-formatter', 'qr-code-generator'],
  keywords: [
    'password generator',
    'random password generator',
    'strong password maker',
    'secure password online',
  ],
};
