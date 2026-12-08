import { canvasToBlob, loadImageFromFile } from '@/lib/canvas-utils';
import { sanitizeFilename } from '@/lib/download';

export interface GpsCoordinates {
  latitude: number;
  longitude: number;
  formatted: string;
}

export interface ExifMetadata {
  make?: string;
  model?: string;
  software?: string;
  dateTime?: string;
  orientation?: string;
  exposureTime?: string;
  fNumber?: string;
  iso?: number;
  focalLength?: string;
  gps?: GpsCoordinates;
}

export interface PngTextChunk {
  keyword: string;
  text: string;
}

export interface PngMetadata {
  width: number;
  height: number;
  bitDepth: number;
  colorType: string;
  interlace: string;
  dpiX?: number;
  dpiY?: number;
  textChunks: PngTextChunk[];
}

export interface ImageMetadataResult {
  filename: string;
  mimeType: string;
  fileSize: number;
  format: string;
  width: number | null;
  height: number | null;
  hasExif: boolean;
  exif: ExifMetadata;
  png?: PngMetadata;
}

const ORIENTATION_LABELS: Record<number, string> = {
  1: '1 (Normal)',
  2: '2 (Mirrored Horizontal)',
  3: '3 (Rotated 180°)',
  4: '4 (Mirrored Vertical)',
  5: '5 (Mirrored & Rotated 270°)',
  6: '6 (Rotated 90° CW)',
  7: '7 (Mirrored & Rotated 90°)',
  8: '8 (Rotated 270° CW)',
};

const PNG_COLOR_TYPES: Record<number, string> = {
  0: 'Grayscale',
  2: 'RGB Truecolor',
  3: 'Indexed Palette',
  4: 'Grayscale + Alpha',
  6: 'RGBA Truecolor + Alpha',
};

function readAscii(bytes: Uint8Array, start: number, length: number): string {
  const end = Math.min(bytes.length, start + length);
  let out = '';
  for (let i = start; i < end; i++) {
    const code = bytes[i];
    if (code === 0) break;
    if (code >= 32 && code <= 126) {
      out += String.fromCharCode(code);
    }
  }
  return out.trim();
}

function readRational(view: DataView, offset: number, littleEndian: boolean): [number, number] | null {
  if (offset < 0 || offset + 8 > view.byteLength) return null;
  const num = view.getUint32(offset, littleEndian);
  const den = view.getUint32(offset + 4, littleEndian);
  return [num, den];
}

function formatExposure(num: number, den: number): string {
  if (den === 0) return `${num}s`;
  const val = num / den;
  if (val >= 1) return `${Number(val.toFixed(2))} s`;
  const inv = Math.round(den / Math.max(1, num));
  return `1/${inv} s`;
}

function formatDms(decimal: number, posHemisphere: string, negHemisphere: string): string {
  const hemi = decimal >= 0 ? posHemisphere : negHemisphere;
  const abs = Math.abs(decimal);
  const deg = Math.floor(abs);
  const minFloat = (abs - deg) * 60;
  const min = Math.floor(minFloat);
  const sec = ((minFloat - min) * 60).toFixed(1);
  return `${deg}° ${min}' ${sec}" ${hemi}`;
}

interface ParsedIfdEntry {
  tag: number;
  type: number;
  count: number;
  valueOffset: number;
  inlineOffset: number;
}

function readIfdEntries(
  view: DataView,
  tiffStart: number,
  ifdOffset: number,
  littleEndian: boolean
): ParsedIfdEntry[] {
  const absOffset = tiffStart + ifdOffset;
  if (absOffset < tiffStart || absOffset + 2 > view.byteLength) return [];
  const count = view.getUint16(absOffset, littleEndian);
  const entries: ParsedIfdEntry[] = [];
  for (let i = 0; i < count; i++) {
    const entryPos = absOffset + 2 + i * 12;
    if (entryPos + 12 > view.byteLength) break;
    const tag = view.getUint16(entryPos, littleEndian);
    const type = view.getUint16(entryPos + 2, littleEndian);
    const valCount = view.getUint32(entryPos + 4, littleEndian);
    const rawOffset = view.getUint32(entryPos + 8, littleEndian);
    entries.push({
      tag,
      type,
      count: valCount,
      valueOffset: rawOffset,
      inlineOffset: entryPos + 8,
    });
  }
  return entries;
}

function readEntryString(
  bytes: Uint8Array,
  tiffStart: number,
  entry: ParsedIfdEntry
): string | undefined {
  if (entry.type !== 2 || entry.count === 0) return undefined;
  const start = entry.count <= 4 ? entry.inlineOffset : tiffStart + entry.valueOffset;
  if (start < 0 || start >= bytes.length) return undefined;
  const text = readAscii(bytes, start, entry.count);
  return text || undefined;
}

function readEntryUint16(
  view: DataView,
  littleEndian: boolean,
  entry: ParsedIfdEntry
): number | undefined {
  if (entry.type !== 3 || entry.inlineOffset + 2 > view.byteLength) return undefined;
  return view.getUint16(entry.inlineOffset, littleEndian);
}

function readEntryRational(
  view: DataView,
  tiffStart: number,
  littleEndian: boolean,
  entry: ParsedIfdEntry
): [number, number] | null {
  if (entry.type !== 5) return null;
  return readRational(view, tiffStart + entry.valueOffset, littleEndian);
}

function parseTiffExifBlock(bytes: Uint8Array, tiffStart: number): ExifMetadata {
  const exif: ExifMetadata = {};
  if (tiffStart + 8 > bytes.length) return exif;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  const endianMarker = view.getUint16(tiffStart, false);
  let littleEndian: boolean;
  if (endianMarker === 0x4949) {
    littleEndian = true;
  } else if (endianMarker === 0x4d4d) {
    littleEndian = false;
  } else {
    return exif;
  }

  if (view.getUint16(tiffStart + 2, littleEndian) !== 0x002a) return exif;
  const ifd0Offset = view.getUint32(tiffStart + 4, littleEndian);

  let exifIfdOffset: number | null = null;
  let gpsIfdOffset: number | null = null;

  const ifd0 = readIfdEntries(view, tiffStart, ifd0Offset, littleEndian);
  for (const entry of ifd0) {
    switch (entry.tag) {
      case 0x010f:
        exif.make = readEntryString(bytes, tiffStart, entry);
        break;
      case 0x0110:
        exif.model = readEntryString(bytes, tiffStart, entry);
        break;
      case 0x0112: {
        const ori = readEntryUint16(view, littleEndian, entry);
        if (ori !== undefined) {
          exif.orientation = ORIENTATION_LABELS[ori] ?? String(ori);
        }
        break;
      }
      case 0x0131:
        exif.software = readEntryString(bytes, tiffStart, entry);
        break;
      case 0x0132:
        exif.dateTime = readEntryString(bytes, tiffStart, entry);
        break;
      case 0x8769:
        exifIfdOffset = entry.valueOffset;
        break;
      case 0x8825:
        gpsIfdOffset = entry.valueOffset;
        break;
      default:
        break;
    }
  }

  if (exifIfdOffset !== null) {
    const exifEntries = readIfdEntries(view, tiffStart, exifIfdOffset, littleEndian);
    for (const entry of exifEntries) {
      switch (entry.tag) {
        case 0x829a: {
          const rat = readEntryRational(view, tiffStart, littleEndian, entry);
          if (rat) exif.exposureTime = formatExposure(rat[0], rat[1]);
          break;
        }
        case 0x829d: {
          const rat = readEntryRational(view, tiffStart, littleEndian, entry);
          if (rat && rat[1] !== 0) {
            exif.fNumber = `f/${Number((rat[0] / rat[1]).toFixed(1))}`;
          }
          break;
        }
        case 0x8827: {
          const iso = readEntryUint16(view, littleEndian, entry);
          if (iso !== undefined) exif.iso = iso;
          break;
        }
        case 0x9003: {
          const origDate = readEntryString(bytes, tiffStart, entry);
          if (origDate) exif.dateTime = origDate;
          break;
        }
        case 0x920a: {
          const rat = readEntryRational(view, tiffStart, littleEndian, entry);
          if (rat && rat[1] !== 0) {
            exif.focalLength = `${Number((rat[0] / rat[1]).toFixed(1))} mm`;
          }
          break;
        }
        default:
          break;
      }
    }
  }

  if (gpsIfdOffset !== null) {
    const gpsEntries = readIfdEntries(view, tiffStart, gpsIfdOffset, littleEndian);
    let latRef = 'N';
    let lonRef = 'E';
    let latVals: number[] | null = null;
    let lonVals: number[] | null = null;

    const readDmsArray = (entry: ParsedIfdEntry): number[] | null => {
      if (entry.type !== 5 || entry.count < 3) return null;
      const base = tiffStart + entry.valueOffset;
      const d = readRational(view, base, littleEndian);
      const m = readRational(view, base + 8, littleEndian);
      const s = readRational(view, base + 16, littleEndian);
      if (!d || !m || !s || d[1] === 0 || m[1] === 0 || s[1] === 0) return null;
      return [d[0] / d[1], m[0] / m[1], s[0] / s[1]];
    };

    for (const entry of gpsEntries) {
      if (entry.tag === 0x0001) {
        const ref = readEntryString(bytes, tiffStart, entry);
        if (ref) latRef = ref.toUpperCase();
      } else if (entry.tag === 0x0002) {
        latVals = readDmsArray(entry);
      } else if (entry.tag === 0x0003) {
        const ref = readEntryString(bytes, tiffStart, entry);
        if (ref) lonRef = ref.toUpperCase();
      } else if (entry.tag === 0x0004) {
        lonVals = readDmsArray(entry);
      }
    }

    if (latVals && lonVals) {
      let latitude = latVals[0] + latVals[1] / 60 + latVals[2] / 3600;
      let longitude = lonVals[0] + lonVals[1] / 60 + lonVals[2] / 3600;
      if (latRef === 'S') latitude = -latitude;
      if (lonRef === 'W') longitude = -longitude;
      exif.gps = {
        latitude: Number(latitude.toFixed(6)),
        longitude: Number(longitude.toFixed(6)),
        formatted: `${formatDms(latitude, 'N', 'S')}, ${formatDms(longitude, 'E', 'W')}`,
      };
    }
  }

  return exif;
}

function parseJpeg(bytes: Uint8Array): {
  width: number | null;
  height: number | null;
  exif: ExifMetadata;
} {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let width: number | null = null;
  let height: number | null = null;
  let exif: ExifMetadata = {};

  let offset = 2;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = bytes[offset + 1];
    offset += 2;

    if (marker === 0xd9 || marker === 0xda) break; // EOI or SOS
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) continue;
    if (offset + 2 > bytes.length) break;

    const segLength = view.getUint16(offset, false);
    if (segLength < 2 || offset + segLength > bytes.length) break;

    // SOF0 / SOF1 / SOF2 frame header -> dimensions
    if ((marker === 0xc0 || marker === 0xc1 || marker === 0xc2) && segLength >= 7) {
      height = view.getUint16(offset + 3, false);
      width = view.getUint16(offset + 5, false);
    }

    // APP1 EXIF segment
    if (marker === 0xe1 && segLength >= 10) {
      const header = readAscii(bytes, offset + 2, 6);
      if (header === 'Exif') {
        exif = parseTiffExifBlock(bytes, offset + 8);
      }
    }

    offset += segLength;
  }

  return { width, height, exif };
}

function parsePng(bytes: Uint8Array): {
  png: PngMetadata | undefined;
  exif: ExifMetadata;
} {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let png: PngMetadata | undefined;
  let exif: ExifMetadata = {};
  const textChunks: PngTextChunk[] = [];

  let offset = 8;
  while (offset + 12 <= bytes.length) {
    const length = view.getUint32(offset, false);
    const type = readAscii(bytes, offset + 4, 4);
    const dataStart = offset + 8;
    const nextOffset = dataStart + length + 4;
    if (nextOffset > bytes.length) break;

    if (type === 'IHDR' && length >= 13) {
      const width = view.getUint32(dataStart, false);
      const height = view.getUint32(dataStart + 4, false);
      const bitDepth = bytes[dataStart + 8];
      const colorTypeCode = bytes[dataStart + 9];
      const interlaceCode = bytes[dataStart + 12];
      png = {
        width,
        height,
        bitDepth,
        colorType: PNG_COLOR_TYPES[colorTypeCode] ?? `Type ${colorTypeCode}`,
        interlace: interlaceCode === 1 ? 'Adam7 Interlaced' : 'None',
        textChunks,
      };
    } else if (type === 'pHYs' && length === 9 && png) {
      const ppuX = view.getUint32(dataStart, false);
      const ppuY = view.getUint32(dataStart + 4, false);
      const unit = bytes[dataStart + 8];
      if (unit === 1) {
        png.dpiX = Math.round(ppuX * 0.0254);
        png.dpiY = Math.round(ppuY * 0.0254);
      }
    } else if (type === 'tEXt' && length > 0) {
      let nullPos = -1;
      for (let i = dataStart; i < dataStart + length; i++) {
        if (bytes[i] === 0) {
          nullPos = i;
          break;
        }
      }
      if (nullPos > dataStart) {
        const keyword = readAscii(bytes, dataStart, nullPos - dataStart);
        const text = readAscii(bytes, nullPos + 1, dataStart + length - (nullPos + 1));
        if (keyword) textChunks.push({ keyword, text });
      }
    } else if (type === 'eXIf' && length >= 8) {
      exif = parseTiffExifBlock(bytes, dataStart);
    } else if (type === 'IEND') {
      break;
    }

    offset = nextOffset;
  }

  return { png, exif };
}

function parseGifDimensions(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 10) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return {
    width: view.getUint16(6, true),
    height: view.getUint16(8, true),
  };
}

/**
 * Pure TypeScript parser for JPEG EXIF/APP1, PNG IHDR/tEXt/pHYs/eXIf, and GIF headers.
 */
export function parseImageMetadata(
  bytes: Uint8Array,
  filename: string,
  mimeType: string
): ImageMetadataResult {
  const isJpeg = bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xd8;
  const isPng =
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47;
  const isGif =
    bytes.length >= 6 &&
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46;
  const isWebp =
    bytes.length >= 12 &&
    readAscii(bytes, 0, 4) === 'RIFF' &&
    readAscii(bytes, 8, 4) === 'WEBP';

  let format = mimeType || 'Unknown';
  let width: number | null = null;
  let height: number | null = null;
  let exif: ExifMetadata = {};
  let png: PngMetadata | undefined;

  if (isJpeg) {
    format = 'JPEG';
    const parsed = parseJpeg(bytes);
    width = parsed.width;
    height = parsed.height;
    exif = parsed.exif;
  } else if (isPng) {
    format = 'PNG';
    const parsed = parsePng(bytes);
    png = parsed.png;
    width = png?.width ?? null;
    height = png?.height ?? null;
    exif = parsed.exif;
  } else if (isGif) {
    format = 'GIF';
    const dims = parseGifDimensions(bytes);
    width = dims?.width ?? null;
    height = dims?.height ?? null;
  } else if (isWebp) {
    format = 'WebP';
  }

  const hasExif = Object.values(exif).some((val) => val !== undefined);

  return {
    filename,
    mimeType: mimeType || 'application/octet-stream',
    fileSize: bytes.length,
    format,
    width,
    height,
    hasExif,
    exif,
    png,
  };
}

export async function stripMetadataViaCanvas(
  file: File
): Promise<{ blob: Blob; filename: string; width: number; height: number }> {
  const loaded = await loadImageFromFile(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = loaded.width;
    canvas.height = loaded.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Browser Canvas 2D context is unavailable.');

    const outputMime =
      file.type === 'image/png'
        ? 'image/png'
        : file.type === 'image/webp'
          ? 'image/webp'
          : 'image/jpeg';

    if (outputMime === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(loaded.img, 0, 0);

    const blob = await canvasToBlob(canvas, outputMime, outputMime === 'image/png' ? undefined : 0.94);
    const ext = outputMime === 'image/png' ? 'png' : outputMime === 'image/webp' ? 'webp' : 'jpg';
    const filename = `${sanitizeFilename(file.name, 'image')}-clean.${ext}`;
    return { blob, filename, width: loaded.width, height: loaded.height };
  } finally {
    loaded.revoke();
  }
}
