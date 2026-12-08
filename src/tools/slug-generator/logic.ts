export type SlugSeparator = '-' | '_';

export interface SlugOptions {
  separator?: SlugSeparator;
  removeStopWords?: boolean;
  maxLength?: number;
}

export interface BatchSlugItem {
  input: string;
  slug: string;
}

export const DEFAULT_STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'of',
  'in',
  'to',
  'for',
  'and',
  'or',
]);

const LIGATURE_MAP: Record<string, string> = {
  æ: 'ae',
  Æ: 'ae',
  œ: 'oe',
  Œ: 'oe',
  ß: 'ss',
  ø: 'o',
  Ø: 'o',
  đ: 'd',
  Đ: 'd',
  ł: 'l',
  Ł: 'l',
};

function transliterateSpecialChars(text: string): string {
  return text.replace(/[æÆœŒßøØđĐłŁ]/g, (ch) => LIGATURE_MAP[ch] ?? ch);
}

/**
 * Converts an arbitrary headline into a clean ASCII URL slug.
 */
export function generateSlug(input: string, opts: SlugOptions = {}): string {
  const { separator = '-', removeStopWords = false, maxLength = 0 } = opts;

  const normalized = transliterateSpecialChars(input)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`]/g, '');

  const rawWords = normalized
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (rawWords.length === 0) return '';

  let words = rawWords;
  if (removeStopWords) {
    const filtered = rawWords.filter((word) => !DEFAULT_STOP_WORDS.has(word));
    words = filtered.length > 0 ? filtered : rawWords;
  }

  let slug = words.join(separator);

  if (maxLength > 0 && slug.length > maxLength) {
    const built: string[] = [];
    let currentLen = 0;
    for (const word of words) {
      const addedLen = built.length === 0 ? word.length : word.length + separator.length;
      if (currentLen + addedLen > maxLength) {
        break;
      }
      built.push(word);
      currentLen += addedLen;
    }

    if (built.length > 0) {
      slug = built.join(separator);
    } else {
      slug = slug.slice(0, maxLength).replace(new RegExp(`${separator}+$`), '');
    }
  }

  return slug;
}

/**
 * Converts a multi-line list of titles into slug entries, skipping blank lines.
 */
export function generateBatchSlugs(multiline: string, opts: SlugOptions = {}): BatchSlugItem[] {
  if (!multiline.trim()) return [];

  return multiline
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => ({
      input: line,
      slug: generateSlug(line, opts),
    }));
}
