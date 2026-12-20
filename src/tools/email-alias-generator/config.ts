import type { ToolConfig } from '@/lib/tool-types';

export const emailAliasGeneratorConfig: ToolConfig = {
  slug: 'email-alias-generator',
  name: 'Email Alias Generator',
  category: 'developer',
  badge: 'Privacy',
  privacyBadge: 'Generated in your browser - zero uploads',
  seoTitle: 'Email Alias Generator Free - Plus & Dot Aliases | ToolsFlash',
  seoDescription:
    'Generate private Gmail dot variations and plus (+) email aliases in your browser. Filter spam, organize newsletters, and track signups privately.',
  h1: 'Email Alias Generator (Plus & Dot Privacy Aliases)',
  intro:
    'Email Alias Generator creates clean plus-addressed (+tag) and Gmail dot-variation aliases from your own email address directly in your browser.',
  shortDescription: 'Generate Gmail dot & plus (+tag) privacy aliases locally with zero servers.',
  icon: 'lock',
  howTo: [
    'Enter your real email address (such as yourname@gmail.com, Outlook, Fastmail, or Proton Mail).',
    'Choose Plus (+tag) Aliases, Gmail Dot Variations, or Random Privacy Tags depending on how you plan to filter incoming messages.',
    'Type a custom label (for example, shopping, trials, or newsletters) or click any quick category preset.',
    'Click Copy beside any generated alias, or click Copy All / Export CSV to save your alias list locally.',
  ],
  whyUse: [
    'Delivers every message straight to your real inbox while letting you create automatic spam filters per website.',
    'Reveals immediately which newsletter, store, or free trial leaked or sold your email address.',
    'Runs 100% locally in your browser with zero mail servers, zero inbox storage, and no disposable domain blocks.',
    'Works seamlessly on Gmail, Google Workspace, Outlook, iCloud+, Fastmail, and Proton Mail.',
  ],
  tips: [
    'Create a quick inbox filter for "+newsletters" or "+shopping" so promotional emails skip your primary inbox automatically.',
    'If a signup form rejects the plus (+) character, switch to Gmail Dot Variations—Gmail ignores dots before the @ symbol.',
    'Pair a unique random alias with a strong password from our Password Generator for every new online account.',
  ],
  privacyNote:
    'Email Alias Generator runs strictly inside your local browser tab using pure JavaScript. Your email address and generated aliases are never sent to ToolsFlash servers or stored online.',
  limitations: [
    'This tool generates standard email aliases for your own mailbox and does not host a temporary SMTP inbox or receive mail on ToolsFlash servers.',
    'Gmail dot-insensitivity applies specifically to gmail.com and googlemail.com addresses; other providers treat dots as distinct usernames.',
    'A small number of older websites strip or reject the "+" symbol in email validation forms.',
  ],
  faq: [
    {
      q: 'Do emails sent to a plus (+) alias arrive in my normal inbox?',
      a: 'Yes. Providers like Gmail, Outlook, iCloud, Fastmail, and Proton Mail ignore everything between the "+" sign and the "@" symbol, routing messages directly to your existing inbox.',
    },
    {
      q: 'How is an Email Alias Generator different from a temp mail server?',
      a: 'Temp mail sites store incoming messages on public third-party servers and expire quickly. An email alias uses your own private mailbox so you keep permanent control, zero server storage is needed, and sites rarely block your domain.',
    },
    {
      q: 'How does the Gmail dot trick work?',
      a: 'Gmail ignores periods placed anywhere in the username before @gmail.com. That means jane.doe@gmail.com and j.a.n.e.doe@gmail.com both deliver to janedoe@gmail.com.',
    },
    {
      q: 'Is my email address saved or logged when I generate aliases?',
      a: 'No. Every alias is computed locally in browser memory and disappears as soon as you close or refresh the tab.',
    },
  ],
  related: ['password-generator', 'qr-code-generator', 'base64-encoder-decoder', 'json-formatter'],
  keywords: [
    'email alias generator',
    'gmail alias generator',
    'gmail dot trick generator',
    'gmail plus addressing',
    'plus addressing email',
    'create unlimited gmail aliases',
    'private email aliases',
    'disposable email alternative',
  ],
};
