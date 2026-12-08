export interface DiffOptions {
  ignoreCase?: boolean;
  ignoreWhitespace?: boolean;
}

export type DiffLineType = 'unchanged' | 'added' | 'removed';

export interface DiffLine {
  type: DiffLineType;
  text: string;
  oldLineNumber: number | null;
  newLineNumber: number | null;
}

export interface DiffResult {
  lines: DiffLine[];
  addedCount: number;
  removedCount: number;
  unchangedCount: number;
}

const MAX_LCS_CELLS = 2_500_000;

function splitNormalizedLines(text: string): string[] {
  if (text.length === 0) return [];
  return text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
}

function normalizeForCompare(line: string, opts: DiffOptions): string {
  let normalized = opts.ignoreWhitespace ? line.trim() : line;
  if (opts.ignoreCase) {
    normalized = normalized.toLowerCase();
  }
  return normalized;
}

function greedyWindowDiff(
  origMid: string[],
  modMid: string[],
  origKey: string[],
  modKey: string[],
  oldOffset: number,
  newOffset: number
): DiffLine[] {
  const result: DiffLine[] = [];
  let i = 0;
  let j = 0;
  const lookahead = 64;

  while (i < origMid.length && j < modMid.length) {
    if (origKey[i] === modKey[j]) {
      result.push({
        type: 'unchanged',
        text: modMid[j],
        oldLineNumber: oldOffset + i + 1,
        newLineNumber: newOffset + j + 1,
      });
      i += 1;
      j += 1;
      continue;
    }

    let bestOrigShift = -1;
    let bestModShift = -1;
    let bestCost = Number.POSITIVE_INFINITY;

    const maxI = Math.min(origMid.length, i + lookahead);
    const maxJ = Math.min(modMid.length, j + lookahead);

    for (let ii = i; ii < maxI; ii += 1) {
      for (let jj = j; jj < maxJ; jj += 1) {
        if (origKey[ii] === modKey[jj]) {
          const cost = ii - i + (jj - j);
          if (cost < bestCost) {
            bestCost = cost;
            bestOrigShift = ii;
            bestModShift = jj;
          }
          break;
        }
      }
    }

    if (bestOrigShift !== -1 && bestModShift !== -1) {
      while (i < bestOrigShift) {
        result.push({
          type: 'removed',
          text: origMid[i],
          oldLineNumber: oldOffset + i + 1,
          newLineNumber: null,
        });
        i += 1;
      }
      while (j < bestModShift) {
        result.push({
          type: 'added',
          text: modMid[j],
          oldLineNumber: null,
          newLineNumber: newOffset + j + 1,
        });
        j += 1;
      }
    } else {
      result.push({
        type: 'removed',
        text: origMid[i],
        oldLineNumber: oldOffset + i + 1,
        newLineNumber: null,
      });
      result.push({
        type: 'added',
        text: modMid[j],
        oldLineNumber: null,
        newLineNumber: newOffset + j + 1,
      });
      i += 1;
      j += 1;
    }
  }

  while (i < origMid.length) {
    result.push({
      type: 'removed',
      text: origMid[i],
      oldLineNumber: oldOffset + i + 1,
      newLineNumber: null,
    });
    i += 1;
  }

  while (j < modMid.length) {
    result.push({
      type: 'added',
      text: modMid[j],
      oldLineNumber: null,
      newLineNumber: newOffset + j + 1,
    });
    j += 1;
  }

  return result;
}

/**
 * Computes a line-by-line Longest Common Subsequence (LCS) diff between two strings.
 */
export function computeLineDiff(
  original: string,
  modified: string,
  opts: DiffOptions = {}
): DiffResult {
  const origLines = splitNormalizedLines(original);
  const modLines = splitNormalizedLines(modified);

  const origKeys = origLines.map((line) => normalizeForCompare(line, opts));
  const modKeys = modLines.map((line) => normalizeForCompare(line, opts));

  // Trim matching prefix
  let prefix = 0;
  while (
    prefix < origLines.length &&
    prefix < modLines.length &&
    origKeys[prefix] === modKeys[prefix]
  ) {
    prefix += 1;
  }

  // Trim matching suffix
  let suffix = 0;
  while (
    suffix < origLines.length - prefix &&
    suffix < modLines.length - prefix &&
    origKeys[origLines.length - 1 - suffix] === modKeys[modLines.length - 1 - suffix]
  ) {
    suffix += 1;
  }

  const lines: DiffLine[] = [];

  for (let i = 0; i < prefix; i += 1) {
    lines.push({
      type: 'unchanged',
      text: modLines[i],
      oldLineNumber: i + 1,
      newLineNumber: i + 1,
    });
  }

  const origMid = origLines.slice(prefix, origLines.length - suffix);
  const modMid = modLines.slice(prefix, modLines.length - suffix);
  const origMidKeys = origKeys.slice(prefix, origKeys.length - suffix);
  const modMidKeys = modKeys.slice(prefix, modKeys.length - suffix);

  const m = origMid.length;
  const n = modMid.length;

  if (m === 0 && n > 0) {
    for (let j = 0; j < n; j += 1) {
      lines.push({
        type: 'added',
        text: modMid[j],
        oldLineNumber: null,
        newLineNumber: prefix + j + 1,
      });
    }
  } else if (n === 0 && m > 0) {
    for (let i = 0; i < m; i += 1) {
      lines.push({
        type: 'removed',
        text: origMid[i],
        oldLineNumber: prefix + i + 1,
        newLineNumber: null,
      });
    }
  } else if (m > 0 && n > 0) {
    if (m * n > MAX_LCS_CELLS) {
      lines.push(...greedyWindowDiff(origMid, modMid, origMidKeys, modMidKeys, prefix, prefix));
    } else {
      const cols = n + 1;
      const dp = new Int32Array((m + 1) * cols);

      for (let i = m - 1; i >= 0; i -= 1) {
        const rowOffset = i * cols;
        const nextRowOffset = (i + 1) * cols;
        for (let j = n - 1; j >= 0; j -= 1) {
          if (origMidKeys[i] === modMidKeys[j]) {
            dp[rowOffset + j] = dp[nextRowOffset + j + 1] + 1;
          } else {
            const down = dp[nextRowOffset + j];
            const right = dp[rowOffset + j + 1];
            dp[rowOffset + j] = down >= right ? down : right;
          }
        }
      }

      let i = 0;
      let j = 0;
      while (i < m && j < n) {
        if (origMidKeys[i] === modMidKeys[j]) {
          lines.push({
            type: 'unchanged',
            text: modMid[j],
            oldLineNumber: prefix + i + 1,
            newLineNumber: prefix + j + 1,
          });
          i += 1;
          j += 1;
        } else if (dp[(i + 1) * cols + j] >= dp[i * cols + (j + 1)]) {
          lines.push({
            type: 'removed',
            text: origMid[i],
            oldLineNumber: prefix + i + 1,
            newLineNumber: null,
          });
          i += 1;
        } else {
          lines.push({
            type: 'added',
            text: modMid[j],
            oldLineNumber: null,
            newLineNumber: prefix + j + 1,
          });
          j += 1;
        }
      }

      while (i < m) {
        lines.push({
          type: 'removed',
          text: origMid[i],
          oldLineNumber: prefix + i + 1,
          newLineNumber: null,
        });
        i += 1;
      }

      while (j < n) {
        lines.push({
          type: 'added',
          text: modMid[j],
          oldLineNumber: null,
          newLineNumber: prefix + j + 1,
        });
        j += 1;
      }
    }
  }

  for (let s = 0; s < suffix; s += 1) {
    const oldIdx = origLines.length - suffix + s;
    const newIdx = modLines.length - suffix + s;
    lines.push({
      type: 'unchanged',
      text: modLines[newIdx],
      oldLineNumber: oldIdx + 1,
      newLineNumber: newIdx + 1,
    });
  }

  let addedCount = 0;
  let removedCount = 0;
  let unchangedCount = 0;
  for (const line of lines) {
    if (line.type === 'added') addedCount += 1;
    else if (line.type === 'removed') removedCount += 1;
    else unchangedCount += 1;
  }

  return {
    lines,
    addedCount,
    removedCount,
    unchangedCount,
  };
}

export function formatUnifiedDiffText(result: DiffResult): string {
  return result.lines
    .map((line) => {
      const prefix = line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' ';
      return `${prefix} ${line.text}`;
    })
    .join('\n');
}
