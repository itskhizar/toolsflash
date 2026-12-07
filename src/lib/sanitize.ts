/**
 * Server-side HTML sanitizer and link/image SEO enhancer for rendered blog posts.
 *
 * - Strips executable / embed tags (<script>, <iframe>, <object>, <embed>, <style>, <form>, <base>, <meta>, <link>)
 * - Strips inline event handler attributes (on*)
 * - Blocks javascript:, vbscript:, and data:text/html URIs in href/src
 * - Enforces rel="noopener noreferrer" (and optional nofollow for untrusted/sponsored links) on external links
 * - Adds loading="lazy" decoding="async" to inline content images unless explicitly overridden
 */

const SITE_HOSTS = new Set(['toolsflash.org', 'www.toolsflash.org']);

const DANGEROUS_BLOCK_TAGS =
  /<(script|style|iframe|object|embed|applet|form|noscript|template)\b[^>]*>[\s\S]*?<\/\1>/gi;
const DANGEROUS_SELF_CLOSING_TAGS =
  /<\/?(script|style|iframe|object|embed|applet|form|input|button|textarea|select|base|meta|link)\b[^>]*>/gi;

function isExternalHref(href: string): boolean {
  const trimmed = href.trim();
  if (!trimmed || trimmed.startsWith('/') || trimmed.startsWith('#') || trimmed.startsWith('mailto:')) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    return !SITE_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function sanitizeBlogHtml(rawHtml: string): string {
  if (!rawHtml || typeof rawHtml !== 'string') return '';

  let html = rawHtml;

  // 1. Strip dangerous tags completely
  html = html.replace(DANGEROUS_BLOCK_TAGS, '');
  html = html.replace(DANGEROUS_SELF_CLOSING_TAGS, '');

  // 2. Strip inline JS event handlers (onclick="...", onerror='...', onload=...)
  html = html.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // 3. Neutralize javascript:, vbscript:, and data:text/html schemes in href/src
  html = html.replace(
    /\b(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^"']*\2/gi,
    '$1="#"'
  );

  // 4. Enforce rel="noopener noreferrer" on external links (+ nofollow for untrusted/sponsored)
  html = html.replace(/<a\b([^>]*)>/gi, (fullMatch, attrs: string) => {
    const hrefMatch = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const href = hrefMatch ? hrefMatch[1] ?? hrefMatch[2] ?? '' : '';
    if (!isExternalHref(href)) return fullMatch;

    let updated = attrs;
    const isUntrustedOrSponsored =
      /\bdata-(?:sponsored|untrusted)\b/i.test(updated) ||
      /\brel\s*=\s*["'][^"']*(?:sponsored|ugc|nofollow)[^"']*["']/i.test(updated);

    const existingRelMatch = updated.match(/\brel\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const relTokens = new Set<string>(
      (existingRelMatch ? existingRelMatch[1] ?? existingRelMatch[2] ?? '' : '')
        .split(/\s+/)
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean)
    );
    relTokens.add('noopener');
    relTokens.add('noreferrer');
    if (isUntrustedOrSponsored) {
      relTokens.add('nofollow');
    }

    const relAttr = `rel="${Array.from(relTokens).join(' ')}"`;
    if (existingRelMatch) {
      updated = updated.replace(/\brel\s*=\s*(?:"[^"]*"|'[^']*')/i, relAttr);
    } else {
      updated = `${updated} ${relAttr}`;
    }

    if (!/\btarget\s*=/i.test(updated)) {
      updated = `${updated} target="_blank"`;
    }

    return `<a${updated}>`;
  });

  // 5. Ensure inline content images have lazy loading & async decoding (unless explicitly eager)
  html = html.replace(/<img\b([^>]*)>/gi, (_fullMatch, attrs: string) => {
    let updated = attrs;
    if (!/\bloading\s*=/i.test(updated)) {
      updated = `${updated} loading="lazy"`;
    }
    if (!/\bdecoding\s*=/i.test(updated)) {
      updated = `${updated} decoding="async"`;
    }
    return `<img${updated}>`;
  });

  return html;
}
