export type DedupeSortOrder = 'keep-order' | 'asc' | 'desc';
export type DedupeKeepMode = 'first' | 'last';

export interface DedupeOptions {
  caseInsensitive?: boolean;
  trimWhitespace?: boolean;
  removeBlankLines?: boolean;
  keepOccurrence?: DedupeKeepMode;
  sort?: DedupeSortOrder;
}

export interface DedupeResult {
  output: string;
  lines: string[];
  originalLineCount: number;
  uniqueLineCount: number;
  duplicatesRemoved: number;
  blankLinesRemoved: number;
}

/**
 * Deduplicates line-separated text with configurable comparison, blank filtering, and sorting.
 */
export function deduplicateLines(input: string, opts: DedupeOptions = {}): DedupeResult {
  if (input.length === 0) {
    return {
      output: '',
      lines: [],
      originalLineCount: 0,
      uniqueLineCount: 0,
      duplicatesRemoved: 0,
      blankLinesRemoved: 0,
    };
  }

  const {
    caseInsensitive = false,
    trimWhitespace = false,
    removeBlankLines = false,
    keepOccurrence = 'first',
    sort = 'keep-order',
  } = opts;

  const rawLines = input.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const originalLineCount = rawLines.length;

  let blankLinesRemoved = 0;
  const candidates: string[] = [];

  for (const rawLine of rawLines) {
    const processed = trimWhitespace ? rawLine.trim() : rawLine;
    if (removeBlankLines && processed.trim().length === 0) {
      blankLinesRemoved += 1;
      continue;
    }
    candidates.push(processed);
  }

  const seen = new Set<string>();
  const uniqueLines: string[] = [];
  let duplicatesRemoved = 0;

  if (keepOccurrence === 'first') {
    for (const line of candidates) {
      const key = caseInsensitive ? line.toLowerCase() : line;
      if (seen.has(key)) {
        duplicatesRemoved += 1;
      } else {
        seen.add(key);
        uniqueLines.push(line);
      }
    }
  } else {
    const keptReversed: string[] = [];
    for (let i = candidates.length - 1; i >= 0; i -= 1) {
      const line = candidates[i];
      const key = caseInsensitive ? line.toLowerCase() : line;
      if (seen.has(key)) {
        duplicatesRemoved += 1;
      } else {
        seen.add(key);
        keptReversed.push(line);
      }
    }
    keptReversed.reverse();
    uniqueLines.push(...keptReversed);
  }

  const finalLines = [...uniqueLines];
  if (sort === 'asc') {
    finalLines.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: caseInsensitive ? 'base' : 'variant' }));
  } else if (sort === 'desc') {
    finalLines.sort((a, b) => b.localeCompare(a, undefined, { sensitivity: caseInsensitive ? 'base' : 'variant' }));
  }

  return {
    output: finalLines.join('\n'),
    lines: finalLines,
    originalLineCount,
    uniqueLineCount: finalLines.length,
    duplicatesRemoved,
    blankLinesRemoved,
  };
}
