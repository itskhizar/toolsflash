import React, { useState } from 'react';
import { Check, Copy, Download, RefreshCw } from 'lucide-react';
import { downloadBlob } from '@/lib/download';
import { generateUuidBatch, type UuidVersion } from './logic';

export const UuidGenerator: React.FC = () => {
  const [version, setVersion] = useState<UuidVersion>('v4');
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [removeHyphens, setRemoveHyphens] = useState(false);
  const [wrapQuotes, setWrapQuotes] = useState(false);
  const [uuids, setUuids] = useState<string[]>(() =>
    generateUuidBatch({ version: 'v4', count: 5 })
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const regenerate = (overrides?: Partial<{
    version: UuidVersion;
    count: number;
    uppercase: boolean;
    removeHyphens: boolean;
    wrapQuotes: boolean;
  }>) => {
    const nextVersion = overrides?.version ?? version;
    const nextCount = overrides?.count ?? count;
    const nextUpper = overrides?.uppercase ?? uppercase;
    const nextNoHyphens = overrides?.removeHyphens ?? removeHyphens;
    const nextQuotes = overrides?.wrapQuotes ?? wrapQuotes;

    setUuids(
      generateUuidBatch({
        version: nextVersion,
        count: nextCount,
        uppercase: nextUpper,
        removeHyphens: nextNoHyphens,
        wrapQuotes: nextQuotes,
      })
    );
  };

  const handleCopy = async (value: string, key: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const allText = uuids.join('\n');

  const handleDownload = () => {
    if (!allText) return;
    downloadBlob(
      new Blob([allText], { type: 'text/plain;charset=utf-8' }),
      `uuids-${version}.txt`
    );
  };

  return (
    <div className="space-y-5">
      {/* Configuration Card */}
      <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="UUID Version">
            <button
              type="button"
              onClick={() => {
                setVersion('v4');
                regenerate({ version: 'v4' });
              }}
              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold ${
                version === 'v4'
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              UUID v4 (Random · RFC 4122)
            </button>
            <button
              type="button"
              onClick={() => {
                setVersion('v7');
                regenerate({ version: 'v7' });
              }}
              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold ${
                version === 'v7'
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              UUID v7 (Time-Ordered · RFC 9562)
            </button>
          </div>

          <button
            type="button"
            onClick={() => regenerate()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Generate New Batch
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 sm:items-center">
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="uuid-count" className="text-xs font-semibold text-slate-700">
                Quantity (1–100)
              </label>
              <input
                id="uuid-count"
                type="number"
                min={1}
                max={100}
                value={count}
                onChange={(e) => {
                  const next = Math.min(100, Math.max(1, Number(e.target.value) || 1));
                  setCount(next);
                  regenerate({ count: next });
                }}
                className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-right font-mono text-xs font-semibold text-slate-900"
              />
            </div>
            <input
              aria-label="Adjust UUID batch quantity"
              type="range"
              min={1}
              max={100}
              value={count}
              onChange={(e) => {
                const next = Number(e.target.value);
                setCount(next);
                regenerate({ count: next });
              }}
              className="mt-2 w-full accent-blue-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={uppercase}
                onChange={(e) => {
                  setUppercase(e.target.checked);
                  regenerate({ uppercase: e.target.checked });
                }}
                className="h-4 w-4 rounded accent-blue-600"
              />
              Uppercase
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={removeHyphens}
                onChange={(e) => {
                  setRemoveHyphens(e.target.checked);
                  regenerate({ removeHyphens: e.target.checked });
                }}
                className="h-4 w-4 rounded accent-blue-600"
              />
              Remove hyphens
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={wrapQuotes}
                onChange={(e) => {
                  setWrapQuotes(e.target.checked);
                  regenerate({ wrapQuotes: e.target.checked });
                }}
                className="h-4 w-4 rounded accent-blue-600"
              />
              Wrap in quotes
            </label>
          </div>
        </div>
      </div>

      {/* Results List */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
          <span className="text-xs font-semibold text-slate-700">
            Generated {version.toUpperCase()} Identifiers ({uuids.length})
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopy(allText, 'all')}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {copiedId === 'all' ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {copiedId === 'all' ? 'Copied All' : 'Copy All'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              .txt
            </button>
          </div>
        </div>

        <ul className="max-h-96 divide-y divide-slate-100 overflow-auto">
          {uuids.map((idValue, idx) => (
            <li
              key={`${idx}-${idValue}`}
              className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-slate-50/70"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="w-6 shrink-0 font-mono text-[11px] text-slate-400">
                  {idx + 1}.
                </span>
                <code className="truncate font-mono text-xs font-semibold text-slate-900 sm:text-sm">
                  {idValue}
                </code>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(idValue, `row-${idx}`)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {copiedId === `row-${idx}` ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copiedId === `row-${idx}` ? 'Copied' : 'Copy'}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default UuidGenerator;
