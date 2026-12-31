/**
 * Live Browser Code Playground (HTML / CSS / JS Sandbox) pure logic helpers.
 * 100% client-side execution — builds isolated srcdoc documents with safe postMessage console capture.
 */

export interface PlaygroundTemplate {
  id: string;
  name: string;
  description: string;
  html: string;
  css: string;
  js: string;
}

export interface PlaygroundStats {
  htmlBytes: number;
  cssBytes: number;
  jsBytes: number;
  totalBytes: number;
  lines: number;
}

export const PLAYGROUND_TEMPLATES: PlaygroundTemplate[] = [
  {
    id: 'interactive-card',
    name: 'Interactive Counter Card',
    description: 'Clean responsive UI card with live state and DOM event logging.',
    html: `<main class="card">
  <span class="badge">100% Local Sandbox</span>
  <h1>Live Browser Code Playground</h1>
  <p>Edit HTML, CSS, or JavaScript on the left and watch this sandboxed preview update instantly.</p>
  <div class="counter-row">
    <button id="dec-btn" type="button">−1</button>
    <output id="count-val">0</output>
    <button id="inc-btn" type="button">+1</button>
  </div>
</main>`,
    css: `:root { font-family: system-ui, -apple-system, sans-serif; color-scheme: light; }
body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #0f172a, #1e1b4b);
  padding: 20px;
}
.card {
  max-width: 420px;
  background: #ffffff;
  color: #0f172a;
  border-radius: 18px;
  padding: 28px;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.35);
  text-align: center;
}
.badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #be123c;
  background: #ffe4e6;
  padding: 4px 10px;
  border-radius: 999px;
}
h1 { margin: 14px 0 8px; font-size: 1.4rem; }
p { margin: 0 0 20px; font-size: 0.92rem; color: #475569; line-height: 1.5; }
.counter-row { display: flex; justify-content: center; align-items: center; gap: 16px; }
button {
  cursor: pointer;
  border: none;
  background: #be123c;
  color: #fff;
  font-weight: 700;
  font-size: 1rem;
  width: 44px;
  height: 44px;
  border-radius: 12px;
}
button:hover { opacity: 0.9; }
output { font-size: 1.75rem; font-weight: 800; min-width: 48px; }`,
    js: `let count = 0;
const out = document.getElementById('count-val');
const update = (delta) => {
  count += delta;
  out.textContent = String(count);
  console.log('Counter updated:', count);
};
document.getElementById('inc-btn').addEventListener('click', () => update(1));
document.getElementById('dec-btn').addEventListener('click', () => update(-1));
console.log('Sandbox ready — click +1 or -1 to test console output.');`,
  },
  {
    id: 'css-grid',
    name: 'Responsive CSS Grid',
    description: 'Auto-fit CSS Grid dashboard cards with hover elevation.',
    html: `<section class="wrap">
  <h2>CSS Grid KPI Cards</h2>
  <div class="grid">
    <article class="tile"><span>Latency</span><strong>18 ms</strong></article>
    <article class="tile"><span>Uptime</span><strong>99.98%</strong></article>
    <article class="tile"><span>Requests</span><strong>42.8k</strong></article>
    <article class="tile"><span>Cache Hit</span><strong>94.2%</strong></article>
  </div>
</section>`,
    css: `body { margin: 0; font-family: system-ui, sans-serif; background: #f8fafc; padding: 24px; color: #0f172a; }
.wrap { max-width: 640px; margin: 0 auto; }
h2 { margin: 0 0 16px; font-size: 1.25rem; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 14px; }
.tile {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: transform 0.15s ease, border-color 0.15s ease;
}
.tile:hover { transform: translateY(-2px); border-color: #be123c; }
.tile span { font-size: 12px; color: #64748b; font-weight: 600; }
.tile strong { font-size: 1.5rem; color: #0f172a; }`,
    js: `console.log('Rendered', document.querySelectorAll('.tile').length, 'responsive grid tiles.');`,
  },
  {
    id: 'canvas-wave',
    name: 'HTML5 Canvas Wave',
    description: 'Smooth 60fps animated sine-wave rendered directly on Canvas.',
    html: `<canvas id="stage" width="480" height="240"></canvas>`,
    css: `body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #09090b; }
canvas { max-width: 94vw; border-radius: 14px; border: 1px solid #27272a; }`,
    js: `const c = document.getElementById('stage');
const ctx = c.getContext('2d');
let t = 0;
function draw() {
  ctx.fillStyle = '#0f0f12';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.beginPath();
  for (let x = 0; x <= c.width; x += 4) {
    const y = c.height / 2 + Math.sin(x * 0.025 + t) * 48 * Math.cos(t * 0.4);
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = '#e11d48';
  ctx.lineWidth = 3;
  ctx.stroke();
  t += 0.04;
  requestAnimationFrame(draw);
}
draw();
console.log('Canvas animation loop started.');`,
  },
  {
    id: 'blank',
    name: 'Blank Starter',
    description: 'Minimal clean slate for quick HTML, CSS & JS prototyping.',
    html: `<div class="box">\n  <h2>Hello, ToolsFlash!</h2>\n  <p>Start typing your HTML, CSS, and JS.</p>\n</div>`,
    css: `body { font-family: system-ui, sans-serif; padding: 24px; color: #0f172a; }\n.box { max-width: 480px; }`,
    js: `console.log('Hello from sandboxed JS!');`,
  },
];

/**
 * Escapes closing script tags so user JS never breaks out of the inline `<script>` wrapper.
 */
export function escapeClosingScript(code: string): string {
  return code.replace(/<\/(script)/gi, '<\\/$1');
}

/**
 * Builds a complete standalone HTML5 document suitable for download or export (no bridge code).
 */
export function buildStandaloneHtml(html: string, css: string, js: string, title = 'ToolsFlash Playground Export'): string {
  const safeTitle = title.replace(/[<>&"]/g, '');
  const safeJs = escapeClosingScript(js);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <style>
${css}
  </style>
</head>
<body>
${html}
${safeJs.trim() ? `  <script>\n${safeJs}\n  </script>\n` : ''}</body>
</html>`;
}

/**
 * Builds the sandboxed iframe `srcdoc` HTML including a safe postMessage console forwarder.
 */
export function buildSandboxedPreviewDoc(html: string, css: string, js: string, channelId: string): string {
  const safeJs = escapeClosingScript(js);
  const safeChannel = JSON.stringify(channelId);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
${css}
  </style>
</head>
<body>
${html}
  <script>
    (function () {
      var CH = ${safeChannel};
      function send(level, args) {
        try {
          var parts = Array.prototype.slice.call(args).map(function (v) {
            if (typeof v === 'string') return v;
            try { return JSON.stringify(v); } catch (e) { return String(v); }
          });
          parent.postMessage({ tfPlayground: CH, level: level, text: parts.join(' ') }, '*');
        } catch (e) {}
      }
      ['log', 'info', 'warn', 'error'].forEach(function (lvl) {
        var orig = console[lvl];
        console[lvl] = function () {
          send(lvl, arguments);
          if (orig) return orig.apply(console, arguments);
        };
      });
      window.addEventListener('error', function (ev) {
        send('error', [ev.message + (ev.lineno ? ' (line ' + ev.lineno + ')' : '')]);
      });
      window.addEventListener('unhandledrejection', function (ev) {
        send('error', ['Unhandled Promise Rejection: ' + String(ev.reason)]);
      });
    })();
  </script>
  <script>
    try {
${safeJs}
    } catch (err) {
      console.error(err && err.message ? err.message : String(err));
    }
  </script>
</body>
</html>`;
}

export function computePlaygroundStats(html: string, css: string, js: string): PlaygroundStats {
  const enc = (s: string) => new TextEncoder().encode(s).length;
  const htmlBytes = enc(html);
  const cssBytes = enc(css);
  const jsBytes = enc(js);
  const combined = [html, css, js].filter(Boolean).join('\n');
  const lines = combined ? combined.split(/\r?\n/).length : 0;
  return {
    htmlBytes,
    cssBytes,
    jsBytes,
    totalBytes: htmlBytes + cssBytes + jsBytes,
    lines,
  };
}
