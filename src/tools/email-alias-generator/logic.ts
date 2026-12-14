export interface ParsedEmail {
  valid: boolean;
  localPart: string;
  domain: string;
  isGmail: boolean;
  error?: string;
}

export interface GeneratedAlias {
  alias: string;
  label: string;
  type: 'plus' | 'dot' | 'random';
}

export const DEFAULT_PRESET_TAGS = [
  'shopping',
  'newsletters',
  'trials',
  'social',
  'finance',
  'travel',
  'jobs',
  'receipts',
];

export function parseEmailInput(raw: string): ParsedEmail {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) {
    return { valid: false, localPart: '', domain: '', isGmail: false, error: 'Enter an email address to generate aliases.' };
  }
  const atIdx = trimmed.lastIndexOf('@');
  if (atIdx <= 0 || atIdx === trimmed.length - 1) {
    return { valid: false, localPart: '', domain: '', isGmail: false, error: 'Enter a valid email format like name@gmail.com.' };
  }
  const rawLocal = trimmed.slice(0, atIdx);
  const domain = trimmed.slice(atIdx + 1);
  if (!domain.includes('.') || domain.startsWith('.') || domain.endsWith('.') || /\s/.test(trimmed)) {
    return { valid: false, localPart: '', domain: '', isGmail: false, error: 'Enter a valid email domain (for example, gmail.com or outlook.com).' };
  }
  // Strip any existing +tag so we build clean aliases from the base mailbox
  const baseLocal = rawLocal.split('+')[0];
  if (!baseLocal) {
    return { valid: false, localPart: '', domain: '', isGmail: false, error: 'Username before @ cannot be empty.' };
  }
  const isGmail = domain === 'gmail.com' || domain === 'googlemail.com';
  return { valid: true, localPart: baseLocal, domain, isGmail };
}

export function sanitizeAliasTag(tag: string): string {
  return tag
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

export function generatePlusAliases(email: string, tags: string[]): GeneratedAlias[] {
  const parsed = parseEmailInput(email);
  if (!parsed.valid) return [];
  const seen = new Set<string>();
  const out: GeneratedAlias[] = [];
  for (const rawTag of tags) {
    const clean = sanitizeAliasTag(rawTag);
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push({
      alias: `${parsed.localPart}+${clean}@${parsed.domain}`,
      label: `+${clean}`,
      type: 'plus',
    });
  }
  return out;
}

export function generateGmailDotAliases(email: string, limit = 16): GeneratedAlias[] {
  const parsed = parseEmailInput(email);
  if (!parsed.valid) return [];
  const stripped = parsed.localPart.replace(/\./g, '');
  if (stripped.length < 2) return [];

  const maxSlots = Math.min(stripped.length - 1, 10);
  const totalCombos = 1 << maxSlots;
  const results: GeneratedAlias[] = [];
  const seen = new Set<string>([`${parsed.localPart}@${parsed.domain}`]);

  for (let mask = 1; mask < totalCombos && results.length < limit; mask++) {
    let built = stripped[0];
    for (let i = 0; i < stripped.length - 1; i++) {
      if (i < maxSlots && (mask & (1 << i)) !== 0) {
        built += '.';
      }
      built += stripped[i + 1];
    }
    const candidate = `${built}@${parsed.domain}`;
    if (!seen.has(candidate)) {
      seen.add(candidate);
      results.push({
        alias: candidate,
        label: 'Gmail dot variant',
        type: 'dot',
      });
    }
  }
  return results;
}

export function generateRandomPrivacyAliases(email: string, prefix = 'web', count = 6): GeneratedAlias[] {
  const parsed = parseEmailInput(email);
  if (!parsed.valid) return [];
  const cleanPrefix = sanitizeAliasTag(prefix) || 'tag';
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  const results: GeneratedAlias[] = [];

  for (let i = 0; i < count; i++) {
    let suffix = '';
    for (let j = 0; j < 5; j++) {
      const idx =
        typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function'
          ? crypto.getRandomValues(new Uint32Array(1))[0] % alphabet.length
          : Math.floor(Math.random() * alphabet.length);
      suffix += alphabet[idx];
    }
    results.push({
      alias: `${parsed.localPart}+${cleanPrefix}-${suffix}@${parsed.domain}`,
      label: `Masked (${cleanPrefix})`,
      type: 'random',
    });
  }
  return results;
}

export function aliasesToCsv(items: GeneratedAlias[]): string {
  const header = 'Alias,Label,Type';
  const rows = items.map(
    (item) => `"${item.alias.replace(/"/g, '""')}","${item.label.replace(/"/g, '""')}","${item.type}"`
  );
  return [header, ...rows].join('\n');
}
