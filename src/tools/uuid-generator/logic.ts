export type UuidVersion = 'v4' | 'v7';

export interface UuidBatchOptions {
  version: UuidVersion;
  count: number;
  uppercase?: boolean;
  removeHyphens?: boolean;
  wrapQuotes?: boolean;
}

function getRandomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
    return bytes;
  }
  throw new Error('Cryptographic randomness (crypto.getRandomValues) is unavailable.');
}

function bytesToUuidHex(bytes: Uint8Array): string {
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

/**
 * Generates an RFC 4122 Version 4 UUID using CSPRNG bytes.
 */
export function generateUuidV4(): string {
  const bytes = getRandomBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // RFC 4122 variant 10xx
  return bytesToUuidHex(bytes);
}

/**
 * Generates an RFC 9562 Version 7 time-ordered UUID using 48-bit Unix ms timestamp + CSPRNG bits.
 */
export function generateUuidV7(nowMs: number = Date.now()): string {
  const bytes = getRandomBytes(16);
  const ts = Math.max(0, Math.floor(nowMs));

  // Big-endian 48-bit millisecond timestamp in bytes 0..5
  const high16 = Math.floor(ts / 0x100000000);
  const low32 = ts >>> 0;

  bytes[0] = (high16 >>> 8) & 0xff;
  bytes[1] = high16 & 0xff;
  bytes[2] = (low32 >>> 24) & 0xff;
  bytes[3] = (low32 >>> 16) & 0xff;
  bytes[4] = (low32 >>> 8) & 0xff;
  bytes[5] = low32 & 0xff;

  bytes[6] = (bytes[6] & 0x0f) | 0x70; // version 7
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // RFC 9562 variant 10xx

  return bytesToUuidHex(bytes);
}

/**
 * Generates 1–100 formatted UUID v4 or v7 values.
 */
export function generateUuidBatch(opts: UuidBatchOptions): string[] {
  const safeCount = Math.min(100, Math.max(1, Math.round(opts.count || 1)));
  const baseTime = Date.now();
  const list: string[] = [];

  for (let i = 0; i < safeCount; i += 1) {
    let value = opts.version === 'v7' ? generateUuidV7(baseTime) : generateUuidV4();
    if (opts.removeHyphens) {
      value = value.replace(/-/g, '');
    }
    if (opts.uppercase) {
      value = value.toUpperCase();
    }
    if (opts.wrapQuotes) {
      value = `"${value}"`;
    }
    list.push(value);
  }

  return list;
}
