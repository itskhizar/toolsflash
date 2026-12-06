import React, { useCallback, useEffect, useState } from 'react';
import { Copy, Check, RefreshCw, ShieldCheck } from 'lucide-react';
import {
  calculateEntropyBits,
  generateSecurePassword,
  type PasswordOptions,
} from './logic';

export const PasswordGenerator: React.FC = () => {
  const [options, setOptions] = useState<PasswordOptions>({
    length: 18,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    excludeAmbiguous: false,
  });
  const [count, setCount] = useState(1);
  const [passwords, setPasswords] = useState<string[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const regenerate = useCallback(() => {
    const list: string[] = [];
    for (let i = 0; i < count; i++) {
      list.push(generateSecurePassword(options));
    }
    setPasswords(list);
    setCopiedIdx(null);
  }, [options, count]);

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  const entropy = calculateEntropyBits(options);
  const strengthClass =
    entropy.label === 'Very Strong'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : entropy.label === 'Strong'
        ? 'bg-blue-50 text-blue-700 border-blue-200'
        : entropy.label === 'Fair'
          ? 'bg-amber-50 text-amber-800 border-amber-200'
          : 'bg-rose-50 text-rose-700 border-rose-200';

  const copyOne = async (pwd: string, idx: number) => {
    await navigator.clipboard.writeText(pwd);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  return (
    <div className="space-y-5">
      {/* Generated Output */}
      <div className="space-y-2.5">
        {passwords.map((pwd, idx) => (
          <div
            key={`${pwd}-${idx}`}
            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5"
          >
            <code className="min-w-0 flex-1 break-all font-mono text-base font-bold text-slate-900 sm:text-lg">
              {pwd}
            </code>
            <button
              type="button"
              onClick={() => copyOne(pwd, idx)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {copiedIdx === idx ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedIdx === idx ? 'Copied!' : 'Copy'}
            </button>
          </div>
        ))}
      </div>

      {/* Strength & Regenerate */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${strengthClass}`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {entropy.label} ({entropy.bits} bits entropy)
          </span>
        </div>
        <button
          type="button"
          onClick={regenerate}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Generate New
        </button>
      </div>

      {/* Controls */}
      <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <label htmlFor="pwd-len">Password Length</label>
              <span className="font-mono text-blue-600">{options.length} chars</span>
            </div>
            <input
              id="pwd-len"
              type="range"
              min={8}
              max={64}
              value={options.length}
              onChange={(e) => setOptions({ ...options, length: Number(e.target.value) })}
              className="mt-2 w-full accent-blue-600"
            />
          </div>

          <div>
            <label htmlFor="pwd-count" className="block text-xs font-semibold text-slate-700">
              Number of Passwords
            </label>
            <select
              id="pwd-count"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
            >
              <option value={1}>1 Password</option>
              <option value={5}>5 Passwords</option>
              <option value={10}>10 Passwords</option>
            </select>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {(
            [
              { key: 'uppercase', label: 'Uppercase (A–Z)' },
              { key: 'lowercase', label: 'Lowercase (a–z)' },
              { key: 'numbers', label: 'Numbers (0–9)' },
              { key: 'symbols', label: 'Symbols (!@#$%)' },
              { key: 'excludeAmbiguous', label: 'Exclude Ambiguous (0, O, l, 1)' },
            ] as const
          ).map((item) => (
            <label
              key={item.key}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
            >
              <input
                type="checkbox"
                checked={options[item.key]}
                onChange={(e) => setOptions({ ...options, [item.key]: e.target.checked })}
                className="h-4 w-4 rounded accent-blue-600"
              />
              {item.label}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PasswordGenerator;
