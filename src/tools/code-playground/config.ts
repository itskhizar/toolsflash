import type { ToolConfig } from '@/lib/tool-types';

export const codePlaygroundConfig: ToolConfig = {
  slug: 'code-playground',
  name: 'Live Code Playground',
  category: 'developer',
  badge: 'Sandbox',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'Sandboxed HTML5 iframe + Pure TypeScript',
  applicationCategory: 'DeveloperApplication',
  privacyBadge: 'Runs in isolated browser sandbox — zero uploads',
  seoTitle: 'Live HTML CSS JS Code Playground (Local) | ToolsFlash.org',
  seoDescription:
    'Write, run, and live-preview HTML, CSS, and JavaScript in a sandboxed browser playground with console logs and standalone HTML export. Zero uploads.',
  h1: 'Live Browser Code Playground (HTML, CSS & JavaScript Sandbox)',
  intro:
    'Live Code Playground lets you prototype, test, and debug HTML, CSS, and JavaScript snippets directly inside an isolated browser iframe sandbox with live console logging, responsive viewport presets, and one-click standalone HTML download.',
  shortDescription: 'Prototype HTML, CSS & JS locally in a sandboxed live preview with console logs.',
  icon: 'json',
  howTo: [
    'Pick a ready-made starter template (Interactive Counter, CSS Grid, Canvas Wave, or Blank Starter) or clear the tabs to write fresh code.',
    'Switch between index.html, styles.css, and script.js to edit markup, styles, and JavaScript with instant auto-run or manual Run execution.',
    'Test responsive layouts using the Desktop, Tablet (768px), and Mobile (375px) viewport buttons while inspecting live console output below.',
    'Click Copy HTML or Export .html to save a clean, self-contained single-file HTML5 document locally.',
  ],
  whyUse: [
    'Executes code inside a strict sandboxed iframe (sandbox="allow-scripts" without same-origin access) so experimental scripts stay isolated from your main browser session.',
    'Captures console.log, warnings, uncaught errors, and unhandled promise rejections cleanly inside the built-in Sandbox Console.',
    'Exports a clean standalone .html file with inline CSS and JavaScript—ready to open offline or share with teammates without login walls.',
    'Runs 100% locally in your browser with zero server execution queues, zero tracking, and zero code saved to remote databases.',
  ],
  tips: [
    'Uncheck Auto-run when writing loops or heavy Canvas animations so unfinished syntax does not freeze preview rendering mid-keystroke.',
    'Switch between Mobile (375px) and Tablet (768px) viewports to verify CSS Grid and Flexbox breakpoints before copying code into production.',
    'Pair this sandbox with our JSON Formatter, Regex Tester, and AI Prompt Formatter when prototyping front-end components.',
  ],
  privacyNote:
    'Live Code Playground renders HTML, CSS, and JavaScript strictly inside a local sandboxed iframe inside your browser tab. Your code never touches ToolsFlash servers.',
  limitations: [
    'Runs client-side HTML, CSS, and browser JavaScript only; it does not compile backend runtimes such as Node.js, Python, Go, or remote Docker containers.',
    'The sandboxed iframe omits allow-same-origin for security, so preview code cannot read localStorage or cookies from toolsflash.org.',
    'External CDN libraries require an active internet connection and CORS-compatible script URLs if imported manually.',
  ],
  faq: [
    {
      q: 'Is my HTML, CSS, or JavaScript code uploaded to a server when I run it?',
      a: 'No. Everything executes locally inside an isolated browser iframe via the HTML5 srcdoc attribute. Zero source code is uploaded, stored, or logged on ToolsFlash servers.',
    },
    {
      q: 'Why does the preview iframe use sandbox="allow-scripts" without allow-same-origin?',
      a: 'Omitting allow-same-origin keeps your experimental JavaScript isolated in an opaque unique origin, preventing preview code from touching your parent tab cookies, localStorage, or DOM.',
    },
    {
      q: 'Can I download my prototype as a single standalone HTML file?',
      a: 'Yes. Click Export .html (or Copy HTML) to generate a complete, standards-compliant HTML5 file combining your HTML, CSS, and JavaScript with zero watermarks or tool wrappers.',
    },
    {
      q: 'Does the playground show console.log messages and JavaScript errors?',
      a: 'Yes. A lightweight postMessage bridge forwards console.log, console.warn, console.error, and uncaught runtime errors directly into the Sandbox Console panel below the preview.',
    },
    {
      q: 'Can I run Python, PHP, or Node.js backend code here?',
      a: 'No. ToolsFlash focuses exclusively on fast, private 100% browser-side utilities, so this sandbox supports standard front-end HTML5, CSS3, SVG, Canvas, and browser JavaScript.',
    },
  ],
  related: [
    'ai-prompt-builder',
    'json-formatter',
    'regex-tester',
    'base64-encoder-decoder',
    'ai-token-cost-calculator',
  ],
  keywords: [
    'html css js playground online',
    'live browser code playground',
    'javascript sandbox online free',
    'html live preview editor',
    'client side code editor no login',
    'export standalone html css js',
  ],
};
