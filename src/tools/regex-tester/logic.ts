export interface RegexPreset {
  id: string;
  name: string;
  pattern: string;
  flags: string;
  sampleText: string;
  replacement: string;
  description: string;
}

export interface RegexMatchItem {
  matchNumber: number;
  index: number;
  endIndex: number;
  match: string;
  groups: Array<string | undefined>;
  namedGroups: Record<string, string | undefined>;
}

export interface RegexSegment {
  text: string;
  isMatch: boolean;
  matchIndex?: number;
}

export interface RegexEvalResult {
  valid: boolean;
  error: string | null;
  flags: string;
  matches: RegexMatchItem[];
  segments: RegexSegment[];
  replacedText: string | null;
  truncated: boolean;
}

export const ALLOWED_FLAGS = ['g', 'i', 'm', 's', 'u'] as const;
const MAX_MATCHES = 5000;

export const REGEX_PRESETS: readonly RegexPreset[] = [
  {
    id: 'email',
    name: 'Email',
    pattern: '(?<user>[a-zA-Z0-9._%+-]+)@(?<domain>[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})',
    flags: 'g',
    sampleText: 'Contact support@toolsflash.org or billing.team@example.co.uk (ignore invalid@localhost).',
    replacement: '$<user> [at] $<domain>',
    description: 'Matches standard email addresses with user and domain named groups.',
  },
  {
    id: 'url',
    name: 'URL',
    pattern: 'https?:\\/\\/(?<host>[a-zA-Z0-9.-]+)(?<path>\\/[^\\s]*)?',
    flags: 'g',
    sampleText: 'Docs at https://toolsflash.org/developer-tools/regex-tester and http://localhost:4321/api.',
    replacement: '[$<host>]',
    description: 'Extracts HTTP/HTTPS URLs with host and optional path captures.',
  },
  {
    id: 'iso-date',
    name: 'ISO Date',
    pattern: '\\b(?<year>\\d{4})-(?<month>0[1-9]|1[0-2])-(?<day>0[1-9]|[12]\\d|3[01])\\b',
    flags: 'g',
    sampleText: 'Release milestones: 2026-04-15, 2026-12-08, invalid 2026-15-99, and 2027-01-01.',
    replacement: '$<month>/$<day>/$<year>',
    description: 'Matches valid YYYY-MM-DD calendar dates with year, month, and day groups.',
  },
  {
    id: 'ipv4',
    name: 'IPv4',
    pattern: '\\b(?:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)\\b',
    flags: 'g',
    sampleText: 'Allowed hosts: 127.0.0.1, 192.168.1.254, 10.0.0.5 — rejected: 999.10.0.1.',
    replacement: '[REDACTED_IP]',
    description: 'Validates dotted-quad IPv4 addresses (0–255 per octet).',
  },
  {
    id: 'hex-color',
    name: 'Hex Color',
    pattern: '#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\\b',
    flags: 'g',
    sampleText: 'Brand tokens: primary #2563EB, accent #10b981, white #fff, invalid #12345.',
    replacement: 'color($&)',
    description: 'Matches 3-digit and 6-digit CSS hexadecimal color codes.',
  },
];

export function sanitizeRegexFlags(flags: string): string {
  const seen = new Set<string>();
  let clean = '';
  for (const ch of flags) {
    if ((ALLOWED_FLAGS as readonly string[]).includes(ch) && !seen.has(ch)) {
      seen.add(ch);
      clean += ch;
    }
  }
  return clean;
}

/**
 * Evaluates a JavaScript regular expression against input text with zero-length match protection.
 */
export function evaluateRegex(
  pattern: string,
  flags: string,
  text: string,
  replacement?: string
): RegexEvalResult {
  const cleanFlags = sanitizeRegexFlags(flags);

  if (!pattern) {
    return {
      valid: true,
      error: null,
      flags: cleanFlags,
      matches: [],
      segments: text ? [{ text, isMatch: false }] : [],
      replacedText: replacement !== undefined ? text : null,
      truncated: false,
    };
  }

  let regex: RegExp;
  try {
    regex = new RegExp(pattern, cleanFlags);
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Invalid regular expression.',
      flags: cleanFlags,
      matches: [],
      segments: text ? [{ text, isMatch: false }] : [],
      replacedText: null,
      truncated: false,
    };
  }

  const matches: RegexMatchItem[] = [];
  let truncated = false;

  if (cleanFlags.includes('g')) {
    const execRegex = new RegExp(regex.source, cleanFlags);
    while (matches.length < MAX_MATCHES) {
      const m = execRegex.exec(text);
      if (!m) break;

      const start = m.index;
      const full = m[0];
      matches.push({
        matchNumber: matches.length + 1,
        index: start,
        endIndex: start + full.length,
        match: full,
        groups: m.slice(1),
        namedGroups: m.groups ? { ...m.groups } : {},
      });

      if (full.length === 0) {
        if (execRegex.lastIndex >= text.length) break;
        execRegex.lastIndex += 1;
      }
    }
    if (matches.length >= MAX_MATCHES) {
      truncated = true;
    }
  } else {
    const m = regex.exec(text);
    if (m) {
      matches.push({
        matchNumber: 1,
        index: m.index,
        endIndex: m.index + m[0].length,
        match: m[0],
        groups: m.slice(1),
        namedGroups: m.groups ? { ...m.groups } : {},
      });
    }
  }

  // Build non-overlapping safe display segments
  const segments: RegexSegment[] = [];
  let cursor = 0;
  for (let i = 0; i < matches.length; i += 1) {
    const item = matches[i];
    if (item.index < cursor) continue;
    if (item.index > cursor) {
      segments.push({ text: text.slice(cursor, item.index), isMatch: false });
    }
    if (item.endIndex > item.index) {
      segments.push({
        text: text.slice(item.index, item.endIndex),
        isMatch: true,
        matchIndex: i,
      });
      cursor = item.endIndex;
    } else {
      // Zero-length match marker
      segments.push({
        text: '',
        isMatch: true,
        matchIndex: i,
      });
    }
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), isMatch: false });
  }

  const replacedText =
    replacement !== undefined
      ? text.replace(new RegExp(regex.source, cleanFlags), replacement)
      : null;

  return {
    valid: true,
    error: null,
    flags: cleanFlags,
    matches,
    segments,
    replacedText,
    truncated,
  };
}
