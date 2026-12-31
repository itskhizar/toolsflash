import { defineMiddleware } from 'astro:middleware';
import { getRedirectTarget } from '@/lib/content';
import { getLegacyToolRedirect } from '@/lib/tools-registry';

export const STATIC_REDIRECTS: Record<string, string> = {
  '/privacy': '/privacy-policy',
  '/terms-of-service': '/terms',
  '/tos': '/terms',
  '/cookies': '/cookie-policy',
  '/contact-us': '/contact',
  '/about-us': '/about',
  '/home': '/',
  '/index.html': '/',
  '/qr-tools': '/developer-tools',
  '/data-tools': '/file-tools',
  '/cv-maker': '/pdf-tools/cv-builder',
  '/resume-maker': '/pdf-tools/resume-builder',
  '/salary-calculator': '/calculators/salary-to-hourly-calculator',
  '/time-converter': '/calculators/time-to-days-converter',
  '/bg-change-color': '/image-tools/background-remover',
  '/bg-crop': '/image-tools/crop-image',
  '/bg-rotate': '/image-tools/crop-image',
  '/image-resize': '/image-tools/resize-image',
  '/image-compress': '/image-tools/compress-image',
  '/image-compressor': '/image-tools/compress-image',
  '/meme-generator': '/image-tools',
  '/blog/salary-to-hourly-calculator': '/calculators/salary-to-hourly-calculator',
  '/blog/image-rotator-a-simple-tool-for-perfect-image-orientation': '/image-tools/crop-image',
  '/blog/image-compressor-to-50kb-compress-jpeg-png-online-for-free': '/blog/how-to-compress-image-to-50kb-100kb-200kb-online-free',
  '/blog/compress-images-for-email-and-web': '/blog/how-to-compress-image-to-50kb-100kb-200kb-online-free',
  '/blog/qr-code-generator-for-flash-tools-a-complete-guide': '/developer-tools/qr-code-generator',
  '/blog/qr-scanner-a-fast-and-convenient-way-to-access-information': '/developer-tools/qr-code-generator',
  '/blog/meme-generator-tools-create-and-share-funny-memes-easily': '/image-tools',
  '/blog/image-to-text-what-it-is-and-how-to-extract-text-from-images': '/text-tools/ocr-image-to-text',
  '/blog/image-to-text-converter-extract-text-from-jpg-png-images': '/text-tools/ocr-image-to-text',
  '/blog/background-studio-as-an-ai-image-tool': '/image-tools/background-remover',
  '/blog/best-new-and-emerging-technologies-in-2026': '/blog',
  '/pdf-merge': '/pdf-tools/merge-pdf',
  '/pdf-merger': '/pdf-tools/merge-pdf',
  '/merge': '/pdf-tools/merge-pdf',
  '/pdf-compress': '/pdf-tools/compress-pdf',
  '/pdf-compressor': '/pdf-tools/compress-pdf',
  '/pdf-split': '/pdf-tools/split-pdf',
  '/pdf-splitter': '/pdf-tools/split-pdf',
  '/pdf-rotate': '/pdf-tools/rotate-pdf',
  '/pdf-sign': '/pdf-tools/sign-pdf',
  '/image-to-text': '/text-tools/ocr-image-to-text',
  '/image-to-text-generator': '/text-tools/ocr-image-to-text',
  '/image-to-text-converter': '/text-tools/ocr-image-to-text',
  '/ocr': '/text-tools/ocr-image-to-text',
  '/ocr-online': '/text-tools/ocr-image-to-text',
  '/image-crop': '/image-tools/crop-image',
  '/image-cropper': '/image-tools/crop-image',
  '/image-resizer': '/image-tools/resize-image',
  '/image-rotator': '/image-tools/crop-image',
  '/image-converter-online': '/image-tools/image-converter',
  '/jpg-converter': '/image-tools/image-converter',
  '/bg-remove': '/image-tools/background-remover',
  '/background-remover-online': '/image-tools/background-remover',
  '/image-watermark': '/image-tools',
  '/video-to-mp3': '/video-tools/mp4-to-mp3',
  '/qr-generator': '/developer-tools/qr-code-generator',
  '/qr-scanner': '/developer-tools/qr-code-generator',
  '/password-maker': '/developer-tools/password-generator',
  '/word-count': '/text-tools/word-counter',
  '/resume-builder-free': '/pdf-tools/resume-builder',
  '/cv-builder-free': '/pdf-tools/cv-builder',
  '/blog/bg-color-changer-replace-image-background-with-solid-colors-toolsflash': '/image-tools/background-remover',
  '/blog/remove-image-background-free-online-a-simple-guide-to-clean-professional-images': '/image-tools/background-remover',
  '/blog/why-do-we-use-an-image-compressor-benefits-uses-and-how-it-works': '/image-tools/compress-image',
  // Extended legacy Web Archive & flat-slug 301 safety net
  '/pdf-editor': '/pdf-tools',
  '/pdf-converter': '/pdf-tools',
  '/pdf-to-docx': '/pdf-tools/pdf-to-word',
  '/doc-to-pdf': '/pdf-tools/word-to-pdf',
  '/docx-to-pdf': '/pdf-tools/word-to-pdf',
  '/image-to-pdf': '/pdf-tools/jpg-to-pdf',
  '/photos-to-pdf': '/pdf-tools/jpg-to-pdf',
  '/pdf-to-image': '/pdf-tools/pdf-to-jpg',
  '/pdf-to-images': '/pdf-tools/pdf-to-jpg',
  '/merge-pdfs': '/pdf-tools/merge-pdf',
  '/split-pdfs': '/pdf-tools/split-pdf',
  '/compress-pdfs': '/pdf-tools/compress-pdf',
  '/resume': '/pdf-tools/resume-builder',
  '/cv': '/pdf-tools/cv-builder',
  '/invoice': '/pdf-tools/invoice-generator',
  '/image-editor': '/image-tools',
  '/photo-editor': '/image-tools',
  '/remove-bg': '/image-tools/background-remover',
  '/remove-background': '/image-tools/background-remover',
  '/background-changer': '/image-tools/background-remover',
  '/bg-changer': '/image-tools/background-remover',
  '/compress-jpg': '/image-tools/compress-image',
  '/compress-png': '/image-tools/compress-image',
  '/jpg-to-webp': '/image-tools/image-converter',
  '/png-to-webp': '/image-tools/image-converter',
  '/webp-to-png': '/image-tools/image-converter',
  '/heic-converter': '/image-tools/heic-to-jpg',
  '/gif-creator': '/image-tools/gif-maker',
  '/images-to-gif': '/image-tools/gif-maker',
  '/video-compressor': '/video-tools/compress-video',
  '/video-to-audio': '/video-tools/mp4-to-mp3',
  '/mp3-converter': '/video-tools/mp4-to-mp3',
  '/audio-converter': '/video-tools/mp4-to-mp3',
  '/image-ocr': '/text-tools/ocr-image-to-text',
  '/extract-text': '/text-tools/ocr-image-to-text',
  '/text-extractor': '/text-tools/ocr-image-to-text',
  '/word-counter-online': '/text-tools/word-counter',
  '/case-converter': '/text-tools/text-case-converter',
  '/diff-checker': '/text-tools/text-diff',
  '/text-diff-checker': '/text-tools/text-diff',
  '/duplicate-remover': '/text-tools/remove-duplicate-lines',
  '/privacy-policy-generator': '/text-tools/privacy-policy-nda-generator',
  '/nda-generator': '/text-tools/privacy-policy-nda-generator',
  '/bmi': '/calculators/bmi-calculator',
  '/age': '/calculators/age-calculator',
  '/emi': '/calculators/loan-emi-calculator',
  '/loan': '/calculators/loan-emi-calculator',
  '/mortgage-calculator': '/calculators/loan-emi-calculator',
  '/currency': '/calculators/currency-converter',
  '/unit': '/calculators/unit-converter',
  '/gpa': '/calculators/gpa-calculator',
  '/percentage': '/calculators/percentage-calculator',
  '/world-clock': '/calculators/world-clock-timezone-converter',
  '/timezone-converter': '/calculators/world-clock-timezone-converter',
  '/weather': '/calculators/weather-forecast',
  '/json': '/developer-tools/json-formatter',
  '/regex': '/developer-tools/regex-tester',
  '/base64': '/developer-tools/base64-encoder-decoder',
  '/password': '/developer-tools/password-generator',
  '/qr': '/developer-tools/qr-code-generator',
  '/qr-code': '/developer-tools/qr-code-generator',
  '/utm-builder': '/developer-tools/utm-roas-calculator',
  '/roas-calculator': '/developer-tools/utm-roas-calculator',
  '/html-playground': '/developer-tools/code-playground',
  '/js-playground': '/developer-tools/code-playground',
  '/code-sandbox': '/developer-tools/code-playground',
  '/prompt-builder': '/developer-tools/ai-prompt-builder',
  '/pii-scrubber': '/developer-tools/ai-prompt-builder',
  '/csv-splitter': '/file-tools/split-csv',
  '/excel-converter': '/file-tools/excel-to-csv',
  '/csv-converter': '/file-tools/csv-to-excel',
  '/tools/pdf': '/pdf-tools',
  '/tools/image': '/image-tools',
  '/tools/video': '/video-tools',
  '/tools/text': '/text-tools',
  '/tools/calculators': '/calculators',
  '/tools/developer': '/developer-tools',
  '/tools/files': '/file-tools',
  '/categories': '/tools',
  '/sitemap': '/sitemap-index.xml',
};

/**
 * Legacy / policy-removed routes that must permanently return HTTP 410 Gone.
 * Video downloaders and unapproved high-abuse tools are permanently retired.
 */
const GONE_PATHS = new Set([
  '/video-downloader',
  '/youtube-downloader',
  '/tiktok-downloader',
  '/instagram-downloader',
  '/facebook-downloader',
  '/twitter-downloader',
  '/x-downloader',
  '/temp-mail',
  '/tempmail',
  '/url-shortener',
  '/ai-image-generator',
  '/voice-to-text',
  '/ai-text-summarizer',
  '/room-layout-planner',
  '/receipt-splitter',
  '/blog/video-downloader-a-complete-guide',
  '/blog/5e-tools-a-complete-guide-for-dd-players-and-dungeon-masters',
  '/blog/revolutionizing-design-integrating-ai-image-generation-into-your-workflow',
  '/blog/url-shortener-what-it-is-how-it-works-and-how-to-shorten-a-link',
  '/blog/javatpoint',
  '/image-generator',
  '/blog/qissanect-com-technology-digital-innovation',
  '/blog/spark-plug-gap-tool-a-complete-guide-for-accurate-spark-plug-adjustment',
  '/blog/the-complete-guide-to-link-shorteners-why-they-matter-and-how-to-use-them',
  '/blog/the-power-of-voice-over-bringing-words-to-life',
  '/blog/noodletools-a-complete-guide-for-students-and-researchers',
  '/blog/autocad-tool-a-complete-guide-for-designers-and-engineers',
  '/blog/pawl',
]);

function renderGoneHtml(pathname: string): string {
  const safePath = pathname.replace(/[<>&"]/g, '');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>410 Gone — Page Permanently Removed | ToolsFlash</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 3rem 1.25rem; }
    .card { max-width: 36rem; margin: 4rem auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 1rem; padding: 2rem; text-align: center; }
    h1 { margin: 0 0 0.75rem; font-size: 1.75rem; }
    p { color: #475569; line-height: 1.6; margin: 0.5rem 0; }
    a { display: inline-block; margin-top: 1.25rem; background: #be123c; color: #fff; text-decoration: none; font-weight: 600; padding: 0.7rem 1.25rem; border-radius: 0.75rem; }
  </style>
</head>
<body>
  <main class="card">
    <h1>410 — Page Permanently Removed</h1>
    <p>The page <code>${safePath}</code> has been permanently retired and is no longer available on ToolsFlash.</p>
    <p>Explore our fast, private browser utilities for everyday tasks instead.</p>
    <a href="/tools">Browse All Live Tools &rarr;</a>
  </main>
</body>
</html>`;
}

function htmlToAgentMarkdown(html: string, canonicalUrl: string): string {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i);
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const body = (mainMatch ? mainMatch[1] : html)
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '')
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n# $1\n')
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n## $1\n')
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '\n### $1\n')
    .replace(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)')
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n')
    .replace(/<(?:p|div|section|article|tr|br)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;/g, "'")
    .replace(/&mdash;/g, '—')
    .replace(/&nbsp;|&bull;/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const header: string[] = [];
  if (titleMatch) header.push(`# ${titleMatch[1].replace(/<[^>]+>/g, '').trim()}`);
  if (descMatch) header.push(`> ${descMatch[1].trim()}`);
  header.push(`Source: ${canonicalUrl}`);
  return `${header.join('\n')}\n\n${body}\n`;
}

const SAFE_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://pagead2.googlesyndication.com https://static.cloudflareinsights.com https://challenges.cloudflare.com https://plausible.io https://cdn.jsdelivr.net https://unpkg.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' data: blob: https:",
  "frame-src 'self' https://www.googletagmanager.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://challenges.cloudflare.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'self'",
].join('; ');

export const onRequest = defineMiddleware(async (context, next) => {
  const { url, request } = context;
  const rawPath = url.pathname;
  const normalized = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : rawPath;
  const lower = normalized.toLowerCase();

  // 0. Enforce HTTPS + single canonical apex host (301 redirect www or plain HTTP -> https://toolsflash.org)
  if (!context.isPrerendered) {
    const rawHost = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '')
      .split(',')[0]
      .trim()
      .toLowerCase()
      .replace(/:\d+$/, '');
    const forwardedProto = (request.headers.get('x-forwarded-proto') || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    const isProductionHost = rawHost === 'toolsflash.org' || rawHost === 'www.toolsflash.org';
    if (rawHost === 'www.toolsflash.org' || (isProductionHost && forwardedProto === 'http')) {
      const targetPath = normalized === '/' ? '/' : normalized;
      return context.redirect(`https://toolsflash.org${targetPath}${url.search}`, 301);
    }
  }

  // 1. Permanently retired routes -> HTTP 410 Gone
  if (GONE_PATHS.has(lower)) {
    return new Response(renderGoneHtml(normalized), {
      status: 410,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Robots-Tag': 'noindex, nofollow',
        'Cache-Control': 'public, max-age=86400',
      },
    });
  }

  // 2. Skip redirect lookup during static prerender or for static/API assets
  if (
    !context.isPrerendered &&
    !lower.startsWith('/_astro/') &&
    !lower.startsWith('/api/') &&
    !lower.startsWith('/images/') &&
    !lower.includes('.')
  ) {
    // 2a. Enforce single non-trailing-slash URL policy via 301
    if (rawPath.length > 1 && rawPath.endsWith('/')) {
      return context.redirect(`${normalized}${url.search}`, 301);
    }

    // 2b. Static alias redirects (e.g. /privacy -> /privacy-policy, /data-tools -> /file-tools)
    const staticTarget = STATIC_REDIRECTS[lower];
    if (staticTarget) {
      return context.redirect(`${staticTarget}${url.search}`, 301);
    }
    if (lower.startsWith('/data-tools/')) {
      return context.redirect(`/file-tools/${lower.slice('/data-tools/'.length)}${url.search}`, 301);
    }

    // 2c. Legacy flat tool URL -> category-scoped tool URL (301 permanent redirect)
    const legacyToolTarget = getLegacyToolRedirect(lower);
    if (legacyToolTarget) {
      return context.redirect(`${legacyToolTarget}${url.search}`, 301);
    }

    // 2d. Directus/PostgreSQL redirects lookup (skip '/' — homepage is never redirected, saving a DB round-trip on every hit)
    if (normalized !== '/') {
      try {
        const redirectRule = await getRedirectTarget(normalized);
        if (redirectRule && redirectRule.target && redirectRule.target !== normalized) {
          return context.redirect(redirectRule.target, redirectRule.status_code === 302 ? 302 : 301);
        }
      } catch {
        // Never block requests if CMS redirect lookup fails
      }
    }
  }

  const response = await next();

  if (!context.isPrerendered) {
    const isPrivateRoute =
      lower === '/admin' ||
      lower.startsWith('/admin/') ||
      lower === '/login' ||
      lower === '/publisher' ||
      (lower.startsWith('/api/') && !lower.startsWith('/api/media/')) ||
      lower.startsWith('/blog/preview/');

    if (isPrivateRoute) {
      response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    }
    if (!response.headers.has('X-Content-Type-Options')) {
      response.headers.set('X-Content-Type-Options', 'nosniff');
    }
    if (!response.headers.has('Referrer-Policy')) {
      response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    }
    if (!response.headers.has('X-Frame-Options')) {
      response.headers.set('X-Frame-Options', isPrivateRoute ? 'DENY' : 'SAMEORIGIN');
    }
    if (!response.headers.has('Content-Security-Policy')) {
      response.headers.set('Content-Security-Policy', SAFE_CSP);
    }
    const respHost = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '')
      .split(',')[0]
      .trim()
      .toLowerCase()
      .replace(/:\d+$/, '');
    if (respHost === 'toolsflash.org' && !response.headers.has('Strict-Transport-Security')) {
      response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }

    // Serve clean Markdown to AI agents explicitly requesting Accept: text/markdown
    const acceptHeader = (request.headers.get('accept') || '').toLowerCase();
    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    const wantsMarkdown =
      acceptHeader.includes('text/markdown') &&
      !acceptHeader.includes('text/html') &&
      !isPrivateRoute &&
      response.status === 200 &&
      contentType.includes('text/html');

    if (wantsMarkdown) {
      const htmlText = await response.text();
      const canonical = `https://toolsflash.org${normalized === '/' ? '/' : normalized}`;
      const md = htmlToAgentMarkdown(htmlText, canonical);
      const mdHeaders = new Headers(response.headers);
      mdHeaders.set('Content-Type', 'text/markdown; charset=utf-8');
      mdHeaders.set('Vary', 'Accept');
      mdHeaders.delete('Content-Length');
      return new Response(md, { status: 200, headers: mdHeaders });
    }
  }

  return response;
});
