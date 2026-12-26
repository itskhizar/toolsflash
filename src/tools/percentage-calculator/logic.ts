export function percentOf(percent: number, total: number): number {
  return (percent / 100) * total;
}

export function whatPercentOf(part: number, whole: number): number | null {
  if (whole === 0) return null;
  return (part / whole) * 100;
}

export function percentChange(fromVal: number, toVal: number): number | null {
  if (fromVal === 0) return null;
  return ((toVal - fromVal) / Math.abs(fromVal)) * 100;
}

export function applyPercentDelta(
  base: number,
  percent: number,
  direction: 'add' | 'subtract'
): { delta: number; finalValue: number } {
  const delta = (base * percent) / 100;
  return {
    delta,
    finalValue: direction === 'add' ? base + delta : base - delta,
  };
}

export function fmtNum(n: number): string {
  if (!Number.isFinite(n)) return '—';
  return Number(n.toFixed(4)).toLocaleString('en-US', { maximumFractionDigits: 4 });
}
