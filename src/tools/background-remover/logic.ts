export interface BgRemoveOptions {
  targetRgb: [number, number, number];
  tolerance: number; // 0..200
  feather: number; // 0..60
  mode: 'edge-flood' | 'global';
}

function colorDistance(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Pure RGBA pixel-buffer background removal (unit-testable in Node & runs in browser Canvas).
 */
export function removeBackgroundFromRgba(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  options: BgRemoveOptions
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(rgba);
  const [tr, tg, tb] = options.targetRgb;
  const tol = Math.max(1, options.tolerance);
  const feather = Math.max(0, options.feather);
  const maxDist = tol + feather;

  const applyAlphaAt = (pixelIdx: number, dist: number) => {
    const off = pixelIdx * 4;
    if (dist <= tol) {
      out[off + 3] = 0;
    } else if (feather > 0 && dist < maxDist) {
      const ratio = (dist - tol) / feather;
      out[off + 3] = Math.round(out[off + 3] * ratio);
    }
  };

  if (options.mode === 'global') {
    const total = width * height;
    for (let i = 0; i < total; i++) {
      const off = i * 4;
      const dist = colorDistance(out[off], out[off + 1], out[off + 2], tr, tg, tb);
      if (dist < maxDist) applyAlphaAt(i, dist);
    }
    return out;
  }

  // BFS flood fill from all 4 outer borders
  const total = width * height;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const enqueue = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    const off = idx * 4;
    const dist = colorDistance(out[off], out[off + 1], out[off + 2], tr, tg, tb);
    if (dist < maxDist) {
      visited[idx] = 1;
      applyAlphaAt(idx, dist);
      // Only continue flooding through pixels within core tolerance
      if (dist <= tol + feather * 0.45) {
        queue[tail++] = idx;
      }
    }
  };

  for (let x = 0; x < width; x++) {
    enqueue(x, 0);
    enqueue(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    enqueue(0, y);
    enqueue(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;
    enqueue(x + 1, y);
    enqueue(x - 1, y);
    enqueue(x, y + 1);
    enqueue(x, y - 1);
  }

  return out;
}

export function sampleCornerRgb(
  rgba: Uint8ClampedArray,
  width: number,
  height: number
): [number, number, number] {
  const corners = [
    0,
    Math.max(0, width - 1) * 4,
    Math.max(0, (height - 1) * width) * 4,
    Math.max(0, height * width - 1) * 4,
  ];
  let r = 0;
  let g = 0;
  let b = 0;
  for (const off of corners) {
    r += rgba[off] ?? 255;
    g += rgba[off + 1] ?? 255;
    b += rgba[off + 2] ?? 255;
  }
  return [Math.round(r / 4), Math.round(g / 4), Math.round(b / 4)];
}
