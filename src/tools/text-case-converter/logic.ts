export type TextCaseMode =
  | 'sentence'
  | 'lower'
  | 'upper'
  | 'title'
  | 'camel'
  | 'pascal'
  | 'snake'
  | 'kebab'
  | 'alternating'
  | 'clean-spaces';

const MINOR_TITLE_WORDS = new Set([
  'a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'nor', 'of', 'on', 'or', 'so', 'the',
  'to', 'up', 'yet',
]);

function splitIdentifierWords(text: string): string[] {
  return text
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function convertTextCase(input: string, mode: TextCaseMode): string {
  switch (mode) {
    case 'lower':
      return input.toLowerCase();
    case 'upper':
      return input.toUpperCase();
    case 'sentence':
      return input
        .toLowerCase()
        .replace(/(^\s*[a-z])|([.!?]\s+[a-z])|(\n\s*[a-z])/g, (m) => m.toUpperCase());
    case 'title': {
      const words = input.toLowerCase().split(/(\s+)/);
      let wordIdx = 0;
      const totalWords = words.filter((w) => w.trim().length > 0).length;
      return words
        .map((token) => {
          if (!token.trim()) return token;
          wordIdx++;
          const clean = token.replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '');
          if (wordIdx > 1 && wordIdx < totalWords && MINOR_TITLE_WORDS.has(clean)) {
            return token;
          }
          return token.replace(/[a-zA-Z]/, (c) => c.toUpperCase());
        })
        .join('');
    }
    case 'camel':
      return input
        .split('\n')
        .map((line) => {
          const parts = splitIdentifierWords(line);
          return parts
            .map((w, idx) => {
              const lower = w.toLowerCase();
              return idx === 0 ? lower : lower.charAt(0).toUpperCase() + lower.slice(1);
            })
            .join('');
        })
        .join('\n');
    case 'pascal':
      return input
        .split('\n')
        .map((line) =>
          splitIdentifierWords(line)
            .map((w) => {
              const lower = w.toLowerCase();
              return lower.charAt(0).toUpperCase() + lower.slice(1);
            })
            .join('')
        )
        .join('\n');
    case 'snake':
      return input
        .split('\n')
        .map((line) =>
          splitIdentifierWords(line)
            .map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, ''))
            .filter(Boolean)
            .join('_')
        )
        .join('\n');
    case 'kebab':
      return input
        .split('\n')
        .map((line) =>
          splitIdentifierWords(line)
            .map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, ''))
            .filter(Boolean)
            .join('-')
        )
        .join('\n');
    case 'alternating': {
      let toggle = false;
      return input
        .split('')
        .map((ch) => {
          if (/[a-zA-Z]/.test(ch)) {
            toggle = !toggle;
            return toggle ? ch.toLowerCase() : ch.toUpperCase();
          }
          return ch;
        })
        .join('');
    }
    case 'clean-spaces':
      return input
        .replace(/[ \t]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .split('\n')
        .map((l) => l.trim())
        .join('\n')
        .trim();
  }
}
