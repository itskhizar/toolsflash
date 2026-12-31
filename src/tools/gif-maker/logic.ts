/**
 * Pure TypeScript browser-side GIF89a animated encoder (zero server uploads, zero external deps).
 * Uses a deterministic 256-color palette (6×7×6 RGB cube = 252 + 4 neutral grays)
 * and variable-width LZW compression (9–12 bit codes with automatic table clears).
 */

export interface GifFrameInput {
  width: number;
  height: number;
  rgba: Uint8ClampedArray;
  delayMs?: number;
}

export interface GifEncodeOptions {
  width: number;
  height: number;
  delayMs: number;
  /** 0 = loop forever, 1+ = exact repeat count */
  loopCount: number;
  /** Enable light Floyd-Steinberg error diffusion for smoother gradients */
  dither?: boolean;
}

/**
 * Builds a deterministic 256-entry RGB palette (768 bytes):
 * - Indices 0..251: 6 levels R × 7 levels G × 6 levels B (smooth perceptual skin/green tones)
 * - Indices 252..255: extra neutral grayscale stops
 */
function buildGlobalPalette(): Uint8Array {
  const palette = new Uint8Array(256 * 3);
  let offset = 0;
  for (let r = 0; r < 6; r++) {
    const rv = Math.round((r * 255) / 5);
    for (let g = 0; g < 7; g++) {
      const gv = Math.round((g * 255) / 6);
      for (let b = 0; b < 6; b++) {
        const bv = Math.round((b * 255) / 5);
        palette[offset++] = rv;
        palette[offset++] = gv;
        palette[offset++] = bv;
      }
    }
  }
  const extraGrays = [24, 72, 168, 224];
  for (const gray of extraGrays) {
    palette[offset++] = gray;
    palette[offset++] = gray;
    palette[offset++] = gray;
  }
  return palette;
}

const GLOBAL_PALETTE = buildGlobalPalette();

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

function quantizeRgbToIndex(r: number, g: number, b: number): number {
  const ri = Math.round((clampByte(r) * 5) / 255);
  const gi = Math.round((clampByte(g) * 6) / 255);
  const bi = Math.round((clampByte(b) * 5) / 255);
  return ri * 42 + gi * 6 + bi;
}

function mapFrameToPaletteIndices(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  dither: boolean
): Uint8Array {
  const pixelCount = width * height;
  const indices = new Uint8Array(pixelCount);

  if (!dither) {
    for (let i = 0; i < pixelCount; i++) {
      const o = i * 4;
      indices[i] = quantizeRgbToIndex(rgba[o], rgba[o + 1], rgba[o + 2]);
    }
    return indices;
  }

  // Copy RGB floats for clean Floyd-Steinberg error diffusion
  const buf = new Float32Array(pixelCount * 3);
  for (let i = 0; i < pixelCount; i++) {
    const o = i * 4;
    const j = i * 3;
    buf[j] = rgba[o];
    buf[j + 1] = rgba[o + 1];
    buf[j + 2] = rgba[o + 2];
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const j = idx * 3;
      const oldR = clampByte(buf[j]);
      const oldG = clampByte(buf[j + 1]);
      const oldB = clampByte(buf[j + 2]);

      const palIdx = quantizeRgbToIndex(oldR, oldG, oldB);
      indices[idx] = palIdx;

      const pOff = palIdx * 3;
      const errR = oldR - GLOBAL_PALETTE[pOff];
      const errG = oldG - GLOBAL_PALETTE[pOff + 1];
      const errB = oldB - GLOBAL_PALETTE[pOff + 2];

      const diffuse = (nx: number, ny: number, factor: number) => {
        if (nx < 0 || nx >= width || ny < 0 || ny >= height) return;
        const nj = (ny * width + nx) * 3;
        buf[nj] += errR * factor;
        buf[nj + 1] += errG * factor;
        buf[nj + 2] += errB * factor;
      };

      diffuse(x + 1, y, 7 / 16);
      diffuse(x - 1, y + 1, 3 / 16);
      diffuse(x, y + 1, 5 / 16);
      diffuse(x + 1, y + 1, 1 / 16);
    }
  }
  return indices;
}

/**
 * Standard GIF LZW encoder for 8-bit color indices (minCodeSize = 8).
 */
function lzwEncode(indices: Uint8Array, minCodeSize = 8): number[] {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;

  // Compact dictionary keyed by `(prefix << 8) | suffix`
  let dict = new Map<number, number>();
  const outBytes: number[] = [];
  let bitBuffer = 0;
  let bitCount = 0;

  const emitCode = (code: number) => {
    bitBuffer |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      outBytes.push(bitBuffer & 0xff);
      bitBuffer >>>= 8;
      bitCount -= 8;
    }
  };

  emitCode(clearCode);

  if (indices.length > 0) {
    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const key = (prefix << 8) | k;
      const found = dict.get(key);
      if (found !== undefined) {
        prefix = found;
      } else {
        emitCode(prefix);
        if (nextCode < 4096) {
          dict.set(key, nextCode++);
          if (nextCode > (1 << codeSize) && codeSize < 12) {
            codeSize++;
          }
        } else {
          emitCode(clearCode);
          dict = new Map<number, number>();
          codeSize = minCodeSize + 1;
          nextCode = eoiCode + 1;
        }
        prefix = k;
      }
    }
    emitCode(prefix);
  }

  emitCode(eoiCode);
  if (bitCount > 0) {
    outBytes.push(bitBuffer & 0xff);
  }

  return outBytes;
}

function writeUint16LE(out: number[], value: number): void {
  out.push(value & 0xff, (value >>> 8) & 0xff);
}

/**
 * Encodes an array of RGBA frames into a complete, spec-compliant GIF89a binary Uint8Array.
 */
export function encodeAnimatedGif(frames: GifFrameInput[], opts: GifEncodeOptions): Uint8Array {
  if (!frames.length) {
    throw new Error('At least one image frame is required to build a GIF.');
  }
  const width = Math.max(1, Math.min(2048, Math.round(opts.width)));
  const height = Math.max(1, Math.min(2048, Math.round(opts.height)));
  const dither = opts.dither ?? true;

  const bytes: number[] = [];

  // 1. GIF89a Header
  bytes.push(0x47, 0x49, 0x46, 0x38, 0x39, 0x61); // "GIF89a"

  // 2. Logical Screen Descriptor
  writeUint16LE(bytes, width);
  writeUint16LE(bytes, height);
  // Global Color Table Flag (1) | Color Res (7 -> 8-bit) | Sort (0) | GCT Size (7 -> 256 colors) = 0xF7
  bytes.push(0xf7, 0x00, 0x00);

  // 3. Global Color Table (768 bytes)
  for (let i = 0; i < GLOBAL_PALETTE.length; i++) {
    bytes.push(GLOBAL_PALETTE[i]);
  }

  // 4. NETSCAPE2.0 Application Extension for Looping (when > 1 frame)
  if (frames.length > 1) {
    const loopCount = Math.max(0, Math.min(65535, Math.round(opts.loopCount)));
    bytes.push(
      0x21,
      0xff,
      0x0b,
      0x4e,
      0x45,
      0x54,
      0x53,
      0x43,
      0x41,
      0x50,
      0x45,
      0x32,
      0x2e,
      0x30,
      0x03,
      0x01
    );
    writeUint16LE(bytes, loopCount);
    bytes.push(0x00);
  }

  // 5. Each Frame: Graphic Control Extension + Image Descriptor + LZW Sub-blocks
  const minCodeSize = 8;
  for (const frame of frames) {
    const delayMs = Math.max(20, Math.min(10000, Math.round(frame.delayMs ?? opts.delayMs)));
    const delayCentiseconds = Math.max(2, Math.round(delayMs / 10));

    // Graphic Control Extension
    bytes.push(0x21, 0xf9, 0x04, 0x04); // disposal method = 1 (do not dispose), no transparency
    writeUint16LE(bytes, delayCentiseconds);
    bytes.push(0x00, 0x00);

    // Image Descriptor
    bytes.push(0x2c);
    writeUint16LE(bytes, 0); // left
    writeUint16LE(bytes, 0); // top
    writeUint16LE(bytes, width);
    writeUint16LE(bytes, height);
    bytes.push(0x00); // no local color table, not interlaced

    // Image Data
    const indices = mapFrameToPaletteIndices(frame.rgba, width, height, dither);
    const lzwData = lzwEncode(indices, minCodeSize);
    bytes.push(minCodeSize);

    for (let pos = 0; pos < lzwData.length; pos += 255) {
      const chunkLen = Math.min(255, lzwData.length - pos);
      bytes.push(chunkLen);
      for (let k = 0; k < chunkLen; k++) {
        bytes.push(lzwData[pos + k]);
      }
    }
    bytes.push(0x00); // block terminator
  }

  // 6. GIF Trailer
  bytes.push(0x3b);
  return new Uint8Array(bytes);
}

export type GifFitMode = 'contain' | 'cover';

/**
 * Draws an array of loaded HTMLImageElements onto a uniform canvas and encodes them into a Blob.
 */
export function buildGifBlobFromImages(
  images: HTMLImageElement[],
  opts: {
    width: number;
    height: number;
    delayMs: number;
    loopCount: number;
    fitMode: GifFitMode;
    backgroundColor: string;
    dither?: boolean;
  }
): { blob: Blob; bytes: Uint8Array } {
  const canvas = document.createElement('canvas');
  canvas.width = opts.width;
  canvas.height = opts.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Could not initialize HTML5 2D canvas context.');
  }

  const frames: GifFrameInput[] = images.map((img) => {
    ctx.fillStyle = opts.backgroundColor || '#0f172a';
    ctx.fillRect(0, 0, opts.width, opts.height);

    const iw = img.naturalWidth || img.width || opts.width;
    const ih = img.naturalHeight || img.height || opts.height;
    const scale =
      opts.fitMode === 'cover'
        ? Math.max(opts.width / iw, opts.height / ih)
        : Math.min(opts.width / iw, opts.height / ih);
    const drawW = iw * scale;
    const drawH = ih * scale;
    const dx = (opts.width - drawW) / 2;
    const dy = (opts.height - drawH) / 2;

    ctx.drawImage(img, dx, dy, drawW, drawH);
    const imgData = ctx.getImageData(0, 0, opts.width, opts.height);
    return {
      width: opts.width,
      height: opts.height,
      rgba: imgData.data,
      delayMs: opts.delayMs,
    };
  });

  const bytes = encodeAnimatedGif(frames, {
    width: opts.width,
    height: opts.height,
    delayMs: opts.delayMs,
    loopCount: opts.loopCount,
    dither: opts.dither ?? true,
  });
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return {
    blob: new Blob([copy.buffer], { type: 'image/gif' }),
    bytes: copy,
  };
}

export function delayMsToFps(delayMs: number): string {
  const safe = Math.max(20, delayMs);
  return (1000 / safe).toFixed(1);
}
