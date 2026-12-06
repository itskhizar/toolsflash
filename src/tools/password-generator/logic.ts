export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const NUMS = '0123456789';
const SYMS = '!@#$%^&*()-_=+[]{};:,.?';
const AMBIGUOUS = /[0Ol1I]/g;

export function buildCharacterPool(options: PasswordOptions): string {
  let pool = '';
  if (options.uppercase) pool += UPPER;
  if (options.lowercase) pool += LOWER;
  if (options.numbers) pool += NUMS;
  if (options.symbols) pool += SYMS;
  if (options.excludeAmbiguous) pool = pool.replace(AMBIGUOUS, '');
  return pool || LOWER;
}

function secureRandomInt(maxExclusive: number): number {
  const arr = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / maxExclusive) * maxExclusive;
  let val = 0;
  do {
    crypto.getRandomValues(arr);
    val = arr[0];
  } while (val >= limit);
  return val % maxExclusive;
}

export function generateSecurePassword(options: PasswordOptions): string {
  const length = Math.max(4, Math.min(128, Math.round(options.length)));
  const pool = buildCharacterPool(options);

  const requiredSets: string[] = [];
  if (options.uppercase) requiredSets.push(options.excludeAmbiguous ? UPPER.replace(AMBIGUOUS, '') : UPPER);
  if (options.lowercase) requiredSets.push(options.excludeAmbiguous ? LOWER.replace(AMBIGUOUS, '') : LOWER);
  if (options.numbers) requiredSets.push(options.excludeAmbiguous ? NUMS.replace(AMBIGUOUS, '') : NUMS);
  if (options.symbols) requiredSets.push(SYMS);

  const chars: string[] = [];
  for (const set of requiredSets) {
    if (set.length > 0 && chars.length < length) {
      chars.push(set[secureRandomInt(set.length)]);
    }
  }
  while (chars.length < length) {
    chars.push(pool[secureRandomInt(pool.length)]);
  }

  // Fisher-Yates shuffle using CSPRNG
  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

export function calculateEntropyBits(options: PasswordOptions): {
  bits: number;
  label: 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
} {
  const poolSize = buildCharacterPool(options).length;
  const bits = Math.round(options.length * Math.log2(Math.max(2, poolSize)));
  let label: 'Weak' | 'Fair' | 'Strong' | 'Very Strong' = 'Weak';
  if (bits >= 100) label = 'Very Strong';
  else if (bits >= 72) label = 'Strong';
  else if (bits >= 50) label = 'Fair';
  return { bits, label };
}
