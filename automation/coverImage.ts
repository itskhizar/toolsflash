import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { REPO_ROOT } from './config';

export interface GeneratedCoverAssets {
  /** Primary 1200x630 WebP cover buffer (ready for Directus /files upload) */
  buffer: Buffer;
  filename: string;
  /** Public path written locally when saveToDisk is enabled */
  localPath?: string;
  /** Optional 1000x1500 vertical Pinterest Pin WebP buffer */
  pinterestBuffer?: Buffer;
  pinterestLocalPath?: string;
}

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapLines(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[.,;:\s]+$/, '').slice(0, maxCharsPerLine - 1)}…`;
  }
  return lines;
}

function buildBlogCoverSvg(opts: {
  title: string;
  categoryLabel: string;
  toolName: string;
  width: number;
  height: number;
}): string {
  const { title, categoryLabel, toolName, width, height } = opts;
  const lines = wrapLines(title, 30, 3);
  const startY = Math.round(height * 0.42);
  const lineHeight = 64;

  const titleTspans = lines
    .map(
      (line, idx) =>
        `<tspan x="88" y="${startY + idx * lineHeight}">${escapeXml(line)}</tspan>`
    )
    .join('');

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#312E81"/>
      <stop offset="55%" stop-color="#4F46E5"/>
      <stop offset="100%" stop-color="#1E1B4B"/>
    </linearGradient>
    <linearGradient id="card" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.04"/>
    </linearGradient>
  </defs>

  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  <circle cx="${width - 120}" cy="96" r="240" fill="#818CF8" fill-opacity="0.18"/>
  <circle cx="140" cy="${height - 40}" r="180" fill="#38BDF8" fill-opacity="0.14"/>

  <rect x="48" y="44" width="${width - 96}" height="${height - 88}" rx="28" fill="url(#card)" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="2"/>

  <!-- Brand & Category Pill -->
  <rect x="88" y="88" width="230" height="44" rx="22" fill="#FFFFFF" fill-opacity="0.16"/>
  <text x="112" y="117" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="20" font-weight="700" fill="#EEF2FF">${escapeXml(
    categoryLabel.toUpperCase().slice(0, 22)
  )}</text>

  <text x="${width - 96}" y="117" text-anchor="end" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="24" font-weight="800" fill="#FFFFFF">ToolsFlash.org</text>

  <!-- Main Headline -->
  <text font-family="Segoe UI, Inter, Arial, sans-serif" font-size="50" font-weight="800" fill="#FFFFFF" letter-spacing="-0.5">
    ${titleTspans}
  </text>

  <!-- Bottom Trust Strip -->
  <rect x="88" y="${height - 134}" width="${width - 176}" height="56" rx="14" fill="#0F172A" fill-opacity="0.45"/>
  <text x="114" y="${height - 99}" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="21" font-weight="600" fill="#E0E7FF">Free Browser Tool: ${escapeXml(
    toolName
  )}  •  100% Local  •  Zero Uploads</text>
</svg>`;
}

function buildPinterestPinSvg(opts: {
  title: string;
  overlayLine: string;
  categoryLabel: string;
  toolName: string;
}): string {
  const width = 1000;
  const height = 1500;
  const headlineLines = wrapLines(opts.title, 20, 4);
  const bulletItems = opts.overlayLine
    .split(/[•|]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);

  const titleTspans = headlineLines
    .map(
      (line, idx) =>
        `<tspan x="92" y="${390 + idx * 84}">${escapeXml(line)}</tspan>`
    )
    .join('');

  const bulletMarkup = bulletItems
    .map(
      (item, idx) => `
    <rect x="92" y="${810 + idx * 124}" width="816" height="96" rx="22" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="2"/>
    <circle cx="144" cy="${858 + idx * 124}" r="18" fill="#4F46E5"/>
    <text x="184" y="${869 + idx * 124}" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="30" font-weight="700" fill="#0F172A">${escapeXml(
      item.slice(0, 42)
    )}</text>`
    )
    .join('');

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="pinHeader" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#312E81"/>
      <stop offset="100%" stop-color="#4F46E5"/>
    </linearGradient>
  </defs>

  <rect width="${width}" height="${height}" fill="#FFFFFF"/>
  <rect width="${width}" height="740" fill="url(#pinHeader)"/>
  <circle cx="910" cy="110" r="220" fill="#818CF8" fill-opacity="0.22"/>

  <rect x="92" y="108" width="380" height="58" rx="29" fill="#FFFFFF" fill-opacity="0.18"/>
  <text x="126" y="147" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="25" font-weight="700" fill="#EEF2FF">${escapeXml(
    opts.categoryLabel.toUpperCase().slice(0, 24)
  )}</text>

  <text font-family="Segoe UI, Inter, Arial, sans-serif" font-size="68" font-weight="800" fill="#FFFFFF" letter-spacing="-1">
    ${titleTspans}
  </text>

  ${bulletMarkup}

  <rect x="92" y="1235" width="816" height="148" rx="28" fill="#4F46E5"/>
  <text x="500" y="1300" text-anchor="middle" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="34" font-weight="800" fill="#FFFFFF">Try Free at ToolsFlash.org</text>
  <text x="500" y="1348" text-anchor="middle" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="24" font-weight="600" fill="#E0E7FF">${escapeXml(
    opts.toolName
  )} • 100% Private Browser Tool</text>
</svg>`;
}

/**
 * Generates a lightweight branded 1200x630 WebP cover image (plus optional 1000x1500 Pinterest pin)
 * using Sharp with ToolsFlash's #4F46E5 Indigo + Crisp White/Slate visual identity.
 */
export async function generateBrandedCoverWebp(opts: {
  slug: string;
  title: string;
  categoryLabel: string;
  toolName: string;
  pinterestOverlay?: string;
  saveToPublicDir?: boolean;
  includePinterestGraphic?: boolean;
}): Promise<GeneratedCoverAssets> {
  const filename = `${opts.slug}.webp`;
  const svg = buildBlogCoverSvg({
    title: opts.title,
    categoryLabel: opts.categoryLabel,
    toolName: opts.toolName,
    width: 1200,
    height: 630,
  });

  const buffer = await sharp(Buffer.from(svg))
    .resize(1200, 630)
    .webp({ quality: 84, effort: 5 })
    .toBuffer();

  const assets: GeneratedCoverAssets = { buffer, filename };

  if (opts.saveToPublicDir) {
    const blogImgDir = path.join(REPO_ROOT, 'public', 'images', 'blog');
    fs.mkdirSync(blogImgDir, { recursive: true });
    const fullPath = path.join(blogImgDir, filename);
    fs.writeFileSync(fullPath, buffer);
    assets.localPath = `/images/blog/${filename}`;

    // Also emit ToolsFlash multi-ratio responsive WebP variants for Google Images & Discover
    const variants: Array<{ suffix: string; width: number; height: number }> = [
      { suffix: '-4x3', width: 1200, height: 900 },
      { suffix: '-1x1', width: 1200, height: 1200 },
      { suffix: '-800w', width: 800, height: 420 },
      { suffix: '-480w', width: 480, height: 252 },
    ];
    for (const v of variants) {
      const variantBuf = await sharp(Buffer.from(svg))
        .resize(v.width, v.height, { fit: 'cover' })
        .webp({ quality: 82 })
        .toBuffer();
      fs.writeFileSync(path.join(blogImgDir, `${opts.slug}${v.suffix}.webp`), variantBuf);
    }
  }

  if (opts.includePinterestGraphic) {
    const pinSvg = buildPinterestPinSvg({
      title: opts.title,
      overlayLine: opts.pinterestOverlay || '100% Free Browser Tool • Zero Server Uploads • Instant Results',
      categoryLabel: opts.categoryLabel,
      toolName: opts.toolName,
    });
    const pinBuf = await sharp(Buffer.from(pinSvg))
      .resize(1000, 1500)
      .webp({ quality: 84, effort: 5 })
      .toBuffer();
    assets.pinterestBuffer = pinBuf;

    if (opts.saveToPublicDir) {
      const pinDir = path.join(REPO_ROOT, 'public', 'images', 'pins');
      fs.mkdirSync(pinDir, { recursive: true });
      const pinPath = path.join(pinDir, `${opts.slug}-pin.webp`);
      fs.writeFileSync(pinPath, pinBuf);
      assets.pinterestLocalPath = `/images/pins/${opts.slug}-pin.webp`;
    }
  }

  return assets;
}
