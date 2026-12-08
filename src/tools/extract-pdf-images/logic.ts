import type {
  PDFDict as PDFDictType,
  PDFObject as PDFObjectType,
  PDFRawStream as PDFRawStreamType,
} from 'pdf-lib';

export interface ExtractedPdfImage {
  index: number;
  pageNumber: number;
  width: number;
  height: number;
  format: 'jpeg' | 'png';
  mimeType: 'image/jpeg' | 'image/png';
  extension: 'jpg' | 'png';
  filename: string;
  bytes: Uint8Array;
  colorSpace: string;
}

export interface ExtractImagesResult {
  images: ExtractedPdfImage[];
  totalPages: number;
  skippedCount: number;
}

// ---------------------------------------------------------------------------
// Minimal pure-TypeScript PNG encoder (works identically in Node and Browser)
// ---------------------------------------------------------------------------
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function adler32(bytes: Uint8Array): number {
  let s1 = 1;
  let s2 = 0;
  const MOD = 65521;
  for (let i = 0; i < bytes.length; i++) {
    s1 = (s1 + bytes[i]) % MOD;
    s2 = (s2 + s1) % MOD;
  }
  return ((s2 << 16) | s1) >>> 0;
}

function writeUint32BE(target: Uint8Array, offset: number, value: number): void {
  target[offset] = (value >>> 24) & 0xff;
  target[offset + 1] = (value >>> 16) & 0xff;
  target[offset + 2] = (value >>> 8) & 0xff;
  target[offset + 3] = value & 0xff;
}

function zlibStoreUncompressed(data: Uint8Array): Uint8Array {
  const maxBlock = 65535;
  const blockCount = Math.max(1, Math.ceil(data.length / maxBlock));
  const out = new Uint8Array(2 + data.length + blockCount * 5 + 4);
  out[0] = 0x78;
  out[1] = 0x01;

  let srcPos = 0;
  let dstPos = 2;

  for (let b = 0; b < blockCount; b++) {
    const remaining = data.length - srcPos;
    const len = Math.min(maxBlock, remaining);
    const isFinal = b === blockCount - 1 ? 1 : 0;
    const nlen = (~len) & 0xffff;

    out[dstPos++] = isFinal;
    out[dstPos++] = len & 0xff;
    out[dstPos++] = (len >>> 8) & 0xff;
    out[dstPos++] = nlen & 0xff;
    out[dstPos++] = (nlen >>> 8) & 0xff;

    if (len > 0) {
      out.set(data.subarray(srcPos, srcPos + len), dstPos);
      srcPos += len;
      dstPos += len;
    }
  }

  writeUint32BE(out, dstPos, adler32(data));
  return out;
}

async function zlibCompress(data: Uint8Array): Promise<Uint8Array> {
  if (typeof CompressionStream !== 'undefined') {
    try {
      const stream = new CompressionStream('deflate');
      const writer = stream.writable.getWriter();
      const writePromise = writer
        .write(new Uint8Array(data))
        .then(() => writer.close());

      const reader = stream.readable.getReader();
      const chunks: Uint8Array[] = [];
      let totalLen = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          totalLen += value.length;
        }
      }
      await writePromise;

      const compressed = new Uint8Array(totalLen);
      let offset = 0;
      for (const c of chunks) {
        compressed.set(c, offset);
        offset += c.length;
      }
      if (compressed.length >= 6 && (compressed[0] & 0x0f) === 8) {
        return compressed;
      }
    } catch {
      // Fall back to deterministic stored-block zlib stream
    }
  }
  return zlibStoreUncompressed(data);
}

function makePngChunk(type: string, payload: Uint8Array): Uint8Array {
  const chunk = new Uint8Array(12 + payload.length);
  writeUint32BE(chunk, 0, payload.length);
  chunk[4] = type.charCodeAt(0);
  chunk[5] = type.charCodeAt(1);
  chunk[6] = type.charCodeAt(2);
  chunk[7] = type.charCodeAt(3);
  chunk.set(payload, 8);
  const crc = crc32(chunk.subarray(4, 8 + payload.length));
  writeUint32BE(chunk, 8 + payload.length, crc);
  return chunk;
}

async function encodeRgbaToPng(
  width: number,
  height: number,
  rgba: Uint8Array
): Promise<Uint8Array> {
  const rowBytes = width * 4;
  const rawScanlines = new Uint8Array(height * (1 + rowBytes));
  for (let y = 0; y < height; y++) {
    const dstStart = y * (1 + rowBytes);
    rawScanlines[dstStart] = 0; // PNG filter type 0 (None)
    const srcStart = y * rowBytes;
    rawScanlines.set(rgba.subarray(srcStart, srcStart + rowBytes), dstStart + 1);
  }

  const ihdr = new Uint8Array(13);
  writeUint32BE(ihdr, 0, width);
  writeUint32BE(ihdr, 4, height);
  ihdr[8] = 8; // 8-bit depth
  ihdr[9] = 6; // RGBA color type
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = await zlibCompress(rawScanlines);

  const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrChunk = makePngChunk('IHDR', ihdr);
  const idatChunk = makePngChunk('IDAT', compressed);
  const iendChunk = makePngChunk('IEND', new Uint8Array(0));

  const out = new Uint8Array(
    signature.length + ihdrChunk.length + idatChunk.length + iendChunk.length
  );
  let pos = 0;
  out.set(signature, pos);
  pos += signature.length;
  out.set(ihdrChunk, pos);
  pos += ihdrChunk.length;
  out.set(idatChunk, pos);
  pos += idatChunk.length;
  out.set(iendChunk, pos);
  return out;
}

// ---------------------------------------------------------------------------
// PNG predictor unfiltering for FlateDecode PDF streams (Predictor >= 10)
// ---------------------------------------------------------------------------
function paethPredictor(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function unfilterPngPredictor(
  decoded: Uint8Array,
  rowByteWidth: number,
  height: number,
  bytesPerPixel: number
): Uint8Array {
  const expectedWithFilter = height * (rowByteWidth + 1);
  if (decoded.length < expectedWithFilter) {
    return decoded;
  }

  const out = new Uint8Array(height * rowByteWidth);
  for (let y = 0; y < height; y++) {
    const srcRow = y * (rowByteWidth + 1);
    const filter = decoded[srcRow];
    const dstRow = y * rowByteWidth;
    const prevRow = (y - 1) * rowByteWidth;

    for (let x = 0; x < rowByteWidth; x++) {
      const raw = decoded[srcRow + 1 + x];
      const left = x >= bytesPerPixel ? out[dstRow + x - bytesPerPixel] : 0;
      const up = y > 0 ? out[prevRow + x] : 0;
      const upLeft = y > 0 && x >= bytesPerPixel ? out[prevRow + x - bytesPerPixel] : 0;

      let val = raw;
      if (filter === 1) val = (raw + left) & 0xff;
      else if (filter === 2) val = (raw + up) & 0xff;
      else if (filter === 3) val = (raw + ((left + up) >> 1)) & 0xff;
      else if (filter === 4) val = (raw + paethPredictor(left, up, upLeft)) & 0xff;
      out[dstRow + x] = val;
    }
  }
  return out;
}

function sanitizeBaseName(baseName: string): string {
  return (
    baseName
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9-_]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase() || 'pdf'
  );
}

const DECODABLE_FILTERS = new Set([
  '/FlateDecode',
  '/LZWDecode',
  '/ASCII85Decode',
  '/ASCIIHexDecode',
  '/RunLengthDecode',
]);

/**
 * Inspects embedded XObject image streams in a PDF via pdf-lib and extracts
 * embedded JPEG (DCTDecode) and raw/Flate raster images cleanly.
 */
export async function extractEmbeddedImagesFromPdf(
  pdfBytes: ArrayBuffer | Uint8Array,
  baseName = 'pdf'
): Promise<ExtractImagesResult> {
  const {
    PDFDocument,
    PDFName,
    PDFRawStream,
    PDFDict,
    PDFArray,
    PDFNumber,
    PDFRef,
    PDFString,
    PDFHexString,
    decodePDFRawStream,
  } = await import('pdf-lib');

  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
  const totalPages = pdfDoc.getPageCount();
  const context = pdfDoc.context;
  const cleanBase = sanitizeBaseName(baseName);

  const getNumber = (dict: PDFDictType, name: string): number | undefined => {
    const obj = dict.lookup(PDFName.of(name));
    return obj instanceof PDFNumber ? obj.asNumber() : undefined;
  };

  const getFilterNames = (dict: PDFDictType): string[] => {
    const filter = dict.lookup(PDFName.of('Filter'));
    if (filter instanceof PDFName) {
      return [filter.asString()];
    }
    if (filter instanceof PDFArray) {
      const names: string[] = [];
      for (let i = 0; i < filter.size(); i++) {
        const entry = filter.lookup(i);
        if (entry instanceof PDFName) {
          names.push(entry.asString());
        }
      }
      return names;
    }
    return [];
  };

  const getDecodePredictor = (dict: PDFDictType): number => {
    const parms = dict.lookup(PDFName.of('DecodeParms'));
    let parmsDict: PDFDictType | undefined;
    if (parms instanceof PDFDict) {
      parmsDict = parms;
    } else if (parms instanceof PDFArray && parms.size() > 0) {
      const first = parms.lookup(0);
      if (first instanceof PDFDict) parmsDict = first;
    }
    if (!parmsDict) return 1;
    return getNumber(parmsDict, 'Predictor') ?? 1;
  };

  // Pass 1: Collect indirect refs used as /SMask or /Mask so we do not emit alpha masks standalone
  const maskRefs = new Set<string>();
  for (const [, obj] of context.enumerateIndirectObjects()) {
    if (obj instanceof PDFRawStream) {
      for (const key of ['SMask', 'Mask']) {
        const raw = obj.dict.get(PDFName.of(key));
        if (raw instanceof PDFRef) {
          maskRefs.add(raw.toString());
        }
      }
    }
  }

  // Pass 2: Walk each page's Resources -> XObject (including nested Form XObjects)
  interface FoundImage {
    refKey: string;
    stream: PDFRawStreamType;
    pageNumber: number;
  }

  const found: FoundImage[] = [];
  const seenRefs = new Set<string>();

  const walkResources = (
    resources: PDFDictType | undefined,
    pageNumber: number,
    visitedForms: Set<string>
  ): void => {
    if (!resources) return;
    const xObjects = resources.lookup(PDFName.of('XObject'));
    if (!(xObjects instanceof PDFDict)) return;

    for (const [, value] of xObjects.entries()) {
      const refKey = value instanceof PDFRef ? value.toString() : '';
      const resolved: PDFObjectType | undefined =
        value instanceof PDFRef ? context.lookup(value) : value;

      if (!(resolved instanceof PDFRawStream)) continue;

      const subtype = resolved.dict.lookup(PDFName.of('Subtype'));
      if (subtype === PDFName.of('Image')) {
        if (refKey && (maskRefs.has(refKey) || seenRefs.has(refKey))) continue;
        if (refKey) seenRefs.add(refKey);
        found.push({
          refKey: refKey || `inline-${found.length}`,
          stream: resolved,
          pageNumber,
        });
      } else if (subtype === PDFName.of('Form')) {
        if (refKey && visitedForms.has(refKey)) continue;
        if (refKey) visitedForms.add(refKey);
        const nestedRes = resolved.dict.lookup(PDFName.of('Resources'));
        if (nestedRes instanceof PDFDict) {
          walkResources(nestedRes, pageNumber, visitedForms);
        }
      }
    }
  };

  for (let p = 0; p < totalPages; p++) {
    const page = pdfDoc.getPage(p);
    walkResources(page.node.Resources(), p + 1, new Set<string>());
  }

  // Fallback sweep for any indirect image streams not directly linked in top-level resources
  for (const [ref, obj] of context.enumerateIndirectObjects()) {
    const key = ref.toString();
    if (seenRefs.has(key) || maskRefs.has(key)) continue;
    if (obj instanceof PDFRawStream) {
      const subtype = obj.dict.lookup(PDFName.of('Subtype'));
      if (subtype === PDFName.of('Image')) {
        seenRefs.add(key);
        found.push({ refKey: key, stream: obj, pageNumber: 1 });
      }
    }
  }

  const resolvePaletteLookup = (lookupObj: PDFObjectType | undefined): Uint8Array | null => {
    if (lookupObj instanceof PDFRawStream) {
      const filters = getFilterNames(lookupObj.dict);
      if (filters.length === 0) return lookupObj.contents;
      if (filters.every((f) => DECODABLE_FILTERS.has(f))) {
        return decodePDFRawStream(lookupObj).decode();
      }
      return null;
    }
    if (lookupObj instanceof PDFString || lookupObj instanceof PDFHexString) {
      return lookupObj.asBytes();
    }
    return null;
  };

  const resolveColorSpace = (
    csObj: PDFObjectType | undefined
  ): {
    label: string;
    kind: 'rgb' | 'gray' | 'cmyk' | 'indexed';
    components: number;
    palette?: Uint8Array;
    paletteBase?: 'rgb' | 'gray';
  } => {
    if (csObj instanceof PDFName) {
      const name = csObj.asString();
      if (name === '/DeviceGray' || name === '/G') {
        return { label: 'Grayscale', kind: 'gray', components: 1 };
      }
      if (name === '/DeviceCMYK' || name === '/CMYK') {
        return { label: 'CMYK', kind: 'cmyk', components: 4 };
      }
      return { label: 'RGB', kind: 'rgb', components: 3 };
    }
    if (csObj instanceof PDFArray && csObj.size() > 0) {
      const first = csObj.lookup(0);
      if (first instanceof PDFName) {
        const tag = first.asString();
        if (tag === '/ICCBased' && csObj.size() >= 2) {
          const iccStream = csObj.lookup(1);
          if (iccStream instanceof PDFRawStream) {
            const n = getNumber(iccStream.dict, 'N');
            if (n === 1) return { label: 'ICC Gray', kind: 'gray', components: 1 };
            if (n === 4) return { label: 'ICC CMYK', kind: 'cmyk', components: 4 };
            return { label: 'ICC RGB', kind: 'rgb', components: 3 };
          }
        }
        if (tag === '/CalGray') return { label: 'CalGray', kind: 'gray', components: 1 };
        if (tag === '/CalRGB') return { label: 'CalRGB', kind: 'rgb', components: 3 };
        if (tag === '/Indexed' && csObj.size() >= 4) {
          const baseCs = resolveColorSpace(csObj.lookup(1));
          const lookup = resolvePaletteLookup(csObj.lookup(3));
          if (lookup && (baseCs.kind === 'rgb' || baseCs.kind === 'gray')) {
            return {
              label: 'Indexed',
              kind: 'indexed',
              components: 1,
              palette: lookup,
              paletteBase: baseCs.kind,
            };
          }
        }
      }
    }
    return { label: 'RGB', kind: 'rgb', components: 3 };
  };

  const decodeSoftMask = (dict: PDFDictType, expectedW: number, expectedH: number): Uint8Array | null => {
    const smask = dict.lookup(PDFName.of('SMask'));
    if (!(smask instanceof PDFRawStream)) return null;
    const sw = getNumber(smask.dict, 'Width');
    const sh = getNumber(smask.dict, 'Height');
    if (sw !== expectedW || sh !== expectedH) return null;

    const filters = getFilterNames(smask.dict);
    let raw: Uint8Array;
    try {
      raw =
        filters.length === 0
          ? smask.contents
          : filters.every((f) => DECODABLE_FILTERS.has(f))
            ? decodePDFRawStream(smask).decode()
            : new Uint8Array(0);
    } catch {
      return null;
    }

    const predictor = getDecodePredictor(smask.dict);
    if (predictor >= 10) {
      raw = unfilterPngPredictor(raw, expectedW, expectedH, 1);
    }
    return raw.length >= expectedW * expectedH ? raw : null;
  };

  const images: ExtractedPdfImage[] = [];
  let skippedCount = 0;

  for (const item of found) {
    const { stream, pageNumber } = item;
    const dict = stream.dict;
    const width = getNumber(dict, 'Width') ?? 0;
    const height = getNumber(dict, 'Height') ?? 0;
    if (width <= 0 || height <= 0) {
      skippedCount++;
      continue;
    }

    const filters = getFilterNames(dict);
    const cs = resolveColorSpace(dict.lookup(PDFName.of('ColorSpace')));
    const bpc = getNumber(dict, 'BitsPerComponent') ?? 8;

    // 1. Embedded JPEG stream (/DCTDecode) -> extract original JPEG bytes losslessly
    if (filters.length === 1 && filters[0] === '/DCTDecode') {
      const jpegBytes = new Uint8Array(stream.contents);
      if (jpegBytes.length === 0) {
        skippedCount++;
        continue;
      }
      const imgIndex = images.length + 1;
      const padded = String(imgIndex).padStart(2, '0');
      images.push({
        index: imgIndex,
        pageNumber,
        width,
        height,
        format: 'jpeg',
        mimeType: 'image/jpeg',
        extension: 'jpg',
        filename: `${cleanBase}-image-${padded}.jpg`,
        bytes: jpegBytes,
        colorSpace: cs.label,
      });
      continue;
    }

    // 2. Raw / FlateDecode / LZW / ASCII / RunLength raster stream -> decode and encode to PNG
    const canDecode = filters.length === 0 || filters.every((f) => DECODABLE_FILTERS.has(f));
    if (!canDecode || (bpc !== 8 && bpc !== 1)) {
      skippedCount++;
      continue;
    }

    try {
      let decoded =
        filters.length === 0 ? stream.contents : decodePDFRawStream(stream).decode();

      const predictor = getDecodePredictor(dict);
      const rowByteWidth =
        bpc === 1 ? Math.ceil((width * cs.components) / 8) : width * cs.components;
      if (predictor >= 10 && bpc === 8) {
        decoded = unfilterPngPredictor(decoded, rowByteWidth, height, cs.components);
      }

      const smaskAlpha = decodeSoftMask(dict, width, height);
      const rgba = new Uint8Array(width * height * 4);

      if (bpc === 1) {
        // 1-bit monochrome bitmap (MSB first, byte-aligned rows)
        for (let y = 0; y < height; y++) {
          const rowStart = y * rowByteWidth;
          for (let x = 0; x < width; x++) {
            const byte = decoded[rowStart + (x >> 3)] ?? 0;
            const bit = (byte >> (7 - (x & 7))) & 1;
            const gray = bit === 1 ? 255 : 0;
            const outIdx = (y * width + x) * 4;
            rgba[outIdx] = gray;
            rgba[outIdx + 1] = gray;
            rgba[outIdx + 2] = gray;
            rgba[outIdx + 3] = smaskAlpha ? smaskAlpha[y * width + x] : 255;
          }
        }
      } else {
        const pixelCount = width * height;
        if (decoded.length < pixelCount * cs.components) {
          skippedCount++;
          continue;
        }

        for (let i = 0; i < pixelCount; i++) {
          const outIdx = i * 4;
          const alpha = smaskAlpha ? smaskAlpha[i] : 255;

          if (cs.kind === 'rgb') {
            const src = i * 3;
            rgba[outIdx] = decoded[src];
            rgba[outIdx + 1] = decoded[src + 1];
            rgba[outIdx + 2] = decoded[src + 2];
            rgba[outIdx + 3] = alpha;
          } else if (cs.kind === 'gray') {
            const g = decoded[i];
            rgba[outIdx] = g;
            rgba[outIdx + 1] = g;
            rgba[outIdx + 2] = g;
            rgba[outIdx + 3] = alpha;
          } else if (cs.kind === 'cmyk') {
            const src = i * 4;
            const c = decoded[src] / 255;
            const m = decoded[src + 1] / 255;
            const y = decoded[src + 2] / 255;
            const k = decoded[src + 3] / 255;
            rgba[outIdx] = Math.round(255 * (1 - c) * (1 - k));
            rgba[outIdx + 1] = Math.round(255 * (1 - m) * (1 - k));
            rgba[outIdx + 2] = Math.round(255 * (1 - y) * (1 - k));
            rgba[outIdx + 3] = alpha;
          } else if (cs.kind === 'indexed' && cs.palette) {
            const paletteIdx = decoded[i];
            if (cs.paletteBase === 'gray') {
              const g = cs.palette[paletteIdx] ?? 0;
              rgba[outIdx] = g;
              rgba[outIdx + 1] = g;
              rgba[outIdx + 2] = g;
              rgba[outIdx + 3] = alpha;
            } else {
              const pOffset = paletteIdx * 3;
              rgba[outIdx] = cs.palette[pOffset] ?? 0;
              rgba[outIdx + 1] = cs.palette[pOffset + 1] ?? 0;
              rgba[outIdx + 2] = cs.palette[pOffset + 2] ?? 0;
              rgba[outIdx + 3] = alpha;
            }
          }
        }
      }

      const pngBytes = await encodeRgbaToPng(width, height, rgba);
      const imgIndex = images.length + 1;
      const padded = String(imgIndex).padStart(2, '0');
      images.push({
        index: imgIndex,
        pageNumber,
        width,
        height,
        format: 'png',
        mimeType: 'image/png',
        extension: 'png',
        filename: `${cleanBase}-image-${padded}.png`,
        bytes: pngBytes,
        colorSpace: cs.label,
      });
    } catch {
      skippedCount++;
    }
  }

  return {
    images,
    totalPages,
    skippedCount,
  };
}

/**
 * Bundles extracted PDF images into a single ZIP file locally using JSZip.
 */
export async function bundleExtractedImagesAsZip(
  images: ExtractedPdfImage[]
): Promise<Blob> {
  const JSZip = (await import('jszip')).default;
  const zip = new JSZip();
  for (const img of images) {
    zip.file(img.filename, new Uint8Array(img.bytes));
  }
  return zip.generateAsync({ type: 'blob' });
}
