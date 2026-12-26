export interface JsonStats {
  keys: number;
  depth: number;
  bytes: number;
}

function sortDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortDeep);
  if (value !== null && typeof value === 'object') {
    const sorted: Record<string, unknown> = {};
    for (const k of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[k] = sortDeep((value as Record<string, unknown>)[k]);
    }
    return sorted;
  }
  return value;
}

function measureJson(value: unknown, currentDepth = 0): { keys: number; depth: number } {
  if (Array.isArray(value)) {
    let keys = 0;
    let maxD = currentDepth;
    for (const item of value) {
      const m = measureJson(item, currentDepth + 1);
      keys += m.keys;
      if (m.depth > maxD) maxD = m.depth;
    }
    return { keys, depth: maxD };
  }
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);
    let keys = entries.length;
    let maxD = currentDepth + 1;
    for (const [, v] of entries) {
      const m = measureJson(v, currentDepth + 1);
      keys += m.keys;
      if (m.depth > maxD) maxD = m.depth;
    }
    return { keys, depth: maxD };
  }
  return { keys: 0, depth: currentDepth };
}

export function formatJsonString(
  raw: string,
  opts: { indent: number; sortKeys?: boolean; minify?: boolean }
): { output: string; stats: JsonStats } {
  const parsed: unknown = JSON.parse(raw);
  const target = opts.sortKeys ? sortDeep(parsed) : parsed;
  const output = opts.minify ? JSON.stringify(target) : JSON.stringify(target, null, opts.indent);
  const m = measureJson(target, 0);
  const bytes = new TextEncoder().encode(output).length;
  return { output, stats: { keys: m.keys, depth: m.depth, bytes } };
}
