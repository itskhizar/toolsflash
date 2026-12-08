export interface FindReplaceOptions {
  caseSensitive?: boolean;
  wholeWord?: boolean;
  useRegex?: boolean;
}

export interface FindReplaceResult {
  output: string;
  matchCount: number;
  error: string | null;
}

const MAX_MATCH_ITERATIONS = 100_000;

function escapeRegExp(literal: string): string {
  return literal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildSearchRegex(find: string, opts: FindReplaceOptions): RegExp {
  const { caseSensitive = false, wholeWord = false, useRegex = false } = opts;
  let source = useRegex ? find : escapeRegExp(find);
  if (wholeWord) {
    source = `\\b(?:${source})\\b`;
  }
  const flags = caseSensitive ? 'g' : 'gi';
  return new RegExp(source, flags);
}

/**
 * Counts matches and computes replacement output safely without throwing on invalid regexes.
 */
export function runFindAndReplace(
  text: string,
  find: string,
  replace: string,
  opts: FindReplaceOptions = {}
): FindReplaceResult {
  if (!find) {
    return {
      output: text,
      matchCount: 0,
      error: null,
    };
  }

  let regex: RegExp;
  try {
    regex = buildSearchRegex(find, opts);
  } catch (err) {
    return {
      output: text,
      matchCount: 0,
      error: err instanceof Error ? `Invalid regular expression: ${err.message}` : 'Invalid regular expression.',
    };
  }

  let matchCount = 0;
  let iterations = 0;
  const counterRegex = new RegExp(regex.source, regex.flags);

  while (iterations < MAX_MATCH_ITERATIONS) {
    const match = counterRegex.exec(text);
    if (!match) break;
    matchCount += 1;
    iterations += 1;
    if (match[0].length === 0) {
      counterRegex.lastIndex += 1;
      if (counterRegex.lastIndex > text.length) break;
    }
  }

  if (matchCount === 0) {
    return {
      output: text,
      matchCount: 0,
      error: null,
    };
  }

  const output = opts.useRegex
    ? text.replace(regex, replace)
    : text.replace(regex, () => replace);

  return {
    output,
    matchCount,
    error: null,
  };
}
