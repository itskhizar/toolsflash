export interface HashResults {
  sha256: string;
  sha384: string;
  sha512: string;
  sha1: string;
  md5: string;
}

export type HashAlgorithmKey = keyof HashResults;

export interface ChecksumVerification {
  hasInput: boolean;
  matched: boolean;
  algorithm: HashAlgorithmKey | null;
}

const MD5_SHIFTS = [
  7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
  5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
  4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
  6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
] as const;

const MD5_K: readonly number[] = Array.from({ length: 64 }, (_, i) =>
  Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0
);

function leftRotate32(value: number, shift: number): number {
  return ((value << shift) | (value >>> (32 - shift))) >>> 0;
}

function wordToHexLE(word: number): string {
  let out = '';
  for (let i = 0; i < 4; i += 1) {
    out += ((word >>> (i * 8)) & 0xff).toString(16).padStart(2, '0');
  }
  return out;
}

function bufferToHex(buffer: ArrayBuffer): string {
  const view = new Uint8Array(buffer);
  let out = '';
  for (let i = 0; i < view.length; i += 1) {
    out += view[i].toString(16).padStart(2, '0');
  }
  return out;
}

/**
 * Pure TypeScript RFC 1321 MD5 hash implementation operating directly on raw bytes.
 */
export function md5Bytes(bytes: Uint8Array): string {
  const originalLen = bytes.length;
  const bitLen = originalLen * 8;
  const paddedLen = (((originalLen + 8) >>> 6) + 1) << 6;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[originalLen] = 0x80;

  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, bitLen >>> 0, true);
  view.setUint32(paddedLen - 4, Math.floor(bitLen / 0x100000000) >>> 0, true);

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;

  const m = new Uint32Array(16);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let j = 0; j < 16; j += 1) {
      m[j] = view.getUint32(offset + j * 4, true);
    }

    let a = a0;
    let b = b0;
    let c = c0;
    let d = d0;

    for (let i = 0; i < 64; i += 1) {
      let f: number;
      let g: number;

      if (i < 16) {
        f = ((b & c) | (~b & d)) >>> 0;
        g = i;
      } else if (i < 32) {
        f = ((d & b) | (~d & c)) >>> 0;
        g = (5 * i + 1) & 15;
      } else if (i < 48) {
        f = (b ^ c ^ d) >>> 0;
        g = (3 * i + 5) & 15;
      } else {
        f = (c ^ (b | ~d)) >>> 0;
        g = (7 * i) & 15;
      }

      const temp = d;
      d = c;
      c = b;
      const sum = (a + f + MD5_K[i] + m[g]) >>> 0;
      b = (b + leftRotate32(sum, MD5_SHIFTS[i])) >>> 0;
      a = temp;
    }

    a0 = (a0 + a) >>> 0;
    b0 = (b0 + b) >>> 0;
    c0 = (c0 + c) >>> 0;
    d0 = (d0 + d) >>> 0;
  }

  return `${wordToHexLE(a0)}${wordToHexLE(b0)}${wordToHexLE(c0)}${wordToHexLE(d0)}`;
}

/**
 * Computes SHA-256, SHA-384, SHA-512, SHA-1 (via Web Crypto API) and MD5 simultaneously.
 */
export async function computeAllHashes(bytes: Uint8Array): Promise<HashResults> {
  const safeCopy = new Uint8Array(bytes);
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('Web Crypto API (crypto.subtle) is unavailable in this environment.');
  }

  const [sha256Buf, sha384Buf, sha512Buf, sha1Buf] = await Promise.all([
    subtle.digest('SHA-256', safeCopy),
    subtle.digest('SHA-384', safeCopy),
    subtle.digest('SHA-512', safeCopy),
    subtle.digest('SHA-1', safeCopy),
  ]);

  return {
    sha256: bufferToHex(sha256Buf),
    sha384: bufferToHex(sha384Buf),
    sha512: bufferToHex(sha512Buf),
    sha1: bufferToHex(sha1Buf),
    md5: md5Bytes(safeCopy),
  };
}

/**
 * Compares a user-supplied checksum string against all computed hashes (case-insensitive).
 */
export function verifyChecksum(
  expected: string,
  hashes: HashResults | null
): ChecksumVerification {
  const cleaned = expected.trim().replace(/\s+/g, '').toLowerCase();
  if (!cleaned) {
    return { hasInput: false, matched: false, algorithm: null };
  }
  if (!hashes) {
    return { hasInput: true, matched: false, algorithm: null };
  }

  const keys: HashAlgorithmKey[] = ['sha256', 'sha384', 'sha512', 'sha1', 'md5'];
  for (const key of keys) {
    if (hashes[key].toLowerCase() === cleaned) {
      return { hasInput: true, matched: true, algorithm: key };
    }
  }

  return { hasInput: true, matched: false, algorithm: null };
}
