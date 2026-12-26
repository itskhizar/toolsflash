import { canvasToBlob, loadImageFromSrc } from '@/lib/canvas-utils';

export interface SvgDimensions {
  width: number;
  height: number;
  hasExplicitSize: boolean;
}

function parseLengthAttr(raw: string | null): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (trimmed.endsWith('%')) return null;
  const match = /^([0-9]*\.?[0-9]+)\s*(px|pt|pc|mm|cm|in|em|rem)?$/i.exec(trimmed);
  if (!match) return null;
  const val = parseFloat(match[1]);
  if (!Number.isFinite(val) || val <= 0) return null;
  const unit = (match[2] || 'px').toLowerCase();
  const unitFactor: Record<string, number> = {
    px: 1,
    pt: 96 / 72,
    pc: 16,
    in: 96,
    cm: 96 / 2.54,
    mm: 96 / 25.4,
    em: 16,
    rem: 16,
  };
  return Math.round(val * (unitFactor[unit] ?? 1));
}

/**
 * Pure parser for intrinsic SVG width/height/viewBox attributes.
 * Falls back to 512x512 when neither explicit dimensions nor viewBox exist.
 */
export function parseSvgDimensions(svgText: string): SvgDimensions {
  const openTagMatch = /<svg\b[^>]*>/i.exec(svgText);
  if (!openTagMatch) {
    return { width: 512, height: 512, hasExplicitSize: false };
  }

  const openTag = openTagMatch[0];
  const getAttr = (name: string): string | null => {
    const regex = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i');
    const match = regex.exec(openTag);
    return match ? (match[1] ?? match[2] ?? null) : null;
  };

  const widthAttr = parseLengthAttr(getAttr('width'));
  const heightAttr = parseLengthAttr(getAttr('height'));
  const viewBoxRaw = getAttr('viewBox');

  let vbWidth: number | null = null;
  let vbHeight: number | null = null;
  if (viewBoxRaw) {
    const parts = viewBoxRaw
      .trim()
      .split(/[\s,]+/)
      .map((n) => parseFloat(n));
    if (parts.length === 4 && Number.isFinite(parts[2]) && Number.isFinite(parts[3])) {
      if (parts[2] > 0 && parts[3] > 0) {
        vbWidth = Math.round(parts[2]);
        vbHeight = Math.round(parts[3]);
      }
    }
  }

  if (widthAttr && heightAttr) {
    return { width: widthAttr, height: heightAttr, hasExplicitSize: true };
  }
  if (vbWidth && vbHeight) {
    if (widthAttr && !heightAttr) {
      return {
        width: widthAttr,
        height: Math.max(1, Math.round((widthAttr * vbHeight) / vbWidth)),
        hasExplicitSize: true,
      };
    }
    if (!widthAttr && heightAttr) {
      return {
        width: Math.max(1, Math.round((heightAttr * vbWidth) / vbHeight)),
        height: heightAttr,
        hasExplicitSize: true,
      };
    }
    return { width: vbWidth, height: vbHeight, hasExplicitSize: true };
  }
  if (widthAttr) {
    return { width: widthAttr, height: widthAttr, hasExplicitSize: true };
  }
  if (heightAttr) {
    return { width: heightAttr, height: heightAttr, hasExplicitSize: true };
  }

  return { width: 512, height: 512, hasExplicitSize: false };
}

/**
 * Strips <script> blocks, inline on* event handlers, and javascript: URIs
 * from untrusted SVG markup before rendering.
 */
export function sanitizeSvgMarkup(svgText: string): string {
  let clean = svgText.trim();
  // Remove <script>...</script> and self-closing <script />
  clean = clean.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  clean = clean.replace(/<script\b[^>]*\/>/gi, '');
  // Remove inline event handlers such as onclick="..." or onload='...'
  clean = clean.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  // Neutralize javascript: URLs in href/xlink:href
  clean = clean.replace(/(href\s*=\s*["'])\s*javascript:[^"']*(["'])/gi, '$1#$2');
  return clean;
}

function prepareSvgForCanvas(svgText: string, width: number, height: number): string {
  const sanitized = sanitizeSvgMarkup(svgText);
  if (!/<svg\b/i.test(sanitized)) {
    throw new Error('Input does not contain a valid <svg> root element.');
  }

  return sanitized.replace(/<svg\b([^>]*)>/i, (_full, attrs: string) => {
    let nextAttrs = attrs;
    if (!/\bxmlns\s*=/i.test(nextAttrs)) {
      nextAttrs += ' xmlns="http://www.w3.org/2000/svg"';
    }
    // Replace or inject explicit width/height so browser renders crisply at target resolution
    if (/\bwidth\s*=/i.test(nextAttrs)) {
      nextAttrs = nextAttrs.replace(/\bwidth\s*=\s*(?:"[^"]*"|'[^']*')/i, `width="${width}"`);
    } else {
      nextAttrs += ` width="${width}"`;
    }
    if (/\bheight\s*=/i.test(nextAttrs)) {
      nextAttrs = nextAttrs.replace(/\bheight\s*=\s*(?:"[^"]*"|'[^']*')/i, `height="${height}"`);
    } else {
      nextAttrs += ` height="${height}"`;
    }
    return `<svg${nextAttrs}>`;
  });
}

export async function renderSvgToPngBlob(
  svgText: string,
  width: number,
  height: number,
  backgroundColor: string | null
): Promise<Blob> {
  const safeW = Math.max(1, Math.min(8192, Math.round(width)));
  const safeH = Math.max(1, Math.min(8192, Math.round(height)));
  const preparedSvg = prepareSvgForCanvas(svgText, safeW, safeH);

  const svgBlob = new Blob([preparedSvg], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);
  const loaded = await loadImageFromSrc(svgUrl, () => URL.revokeObjectURL(svgUrl));

  try {
    const canvas = document.createElement('canvas');
    canvas.width = safeW;
    canvas.height = safeH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Browser Canvas 2D context is unavailable.');

    if (backgroundColor) {
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, safeW, safeH);
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(loaded.img, 0, 0, safeW, safeH);

    return await canvasToBlob(canvas, 'image/png');
  } finally {
    loaded.revoke();
  }
}
