import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadBlob } from '@/lib/download';
import {
  generateBatchSlugs,
  type SlugSeparator,
} from './logic';

const SAMPLE_TITLES = `How to Build a Fast Café Website in 2026!
10 Best Tips for Writing Clean & Readable URLs
Über-Simple Guide to the Art of SEO Slugs`;

export const SlugGenerator: React.FC = () => {
  const [input, setInput] = useState(SAMPLE_TITLES);
  const [separator, setSeparator] = useState<SlugSeparator>('-');
  const [removeStopWords, setRemoveStopWords] = useState(false);
  const [maxLength, setMaxLength] = useState<number>(0);
  const [copiedIndex, setCopiedIndex] = useState<number | 'all' | null>(null);

  const items = useMemo(
    () =>
      generateBatchSlugs(input, {
        separator,
        removeStopWords,
        maxLength: maxLength > 0 ? maxLength : undefined,
      }),
    [input, separator, removeStopWords, maxLength]
  );

  const allSlugsText = useMemo(() => items.map((item) => item.slug).join('\n'), [items]);

  const copyText = async (value: string, key: number | 'all') => {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopiedIndex(key);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  const handleDownload = () => {
    if (!allSlugsText) return;
    downloadBlob(new Blob([allSlugsText], { type: 'text/plain;charset=utf-8' }), 'url-slugs.txt');
  };

  return (
    <div className="space-y-5">
      {/* Options */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-700">Separator:</span>
            <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setSeparator('-')}
                className={`cursor-pointer rounded-md px-2.5 py-1 font-mono text-xs font-semibold ${
                  separator === '-' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                Hyphen (-)
              </button>
              <button
                type="button"
                onClick={() => setSeparator('_')}
                className={`cursor-pointer rounded-md px-2.5 py-1 font-mono text-xs font-semibold ${
                  separator === '_' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                Underscore (_)
              </button>
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={removeStopWords}
              onChange={(e) => setRemoveStopWords(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Remove stop words (a, the, of, in, to, for, and, or)
          </label>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="slug-max-len" className="text-xs font-semibold text-slate-700">
            Max length:
          </label>
          <input
            id="slug-max-len"
            type="number"
            min={0}
            max={200}
            value={maxLength}
            onChange={(e) => setMaxLength(Math.max(0, Number(e.target.value) || 0))}
            className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900"
          />
          <span className="text-[11px] text-slate-500">(0 = none)</span>
        </div>
      </div>

      {/* Input */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="slug-input" className="text-xs font-semibold text-slate-700">
            Headline or Batch List (one title per line)
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setInput(SAMPLE_TITLES)}
              className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
            >
              Sample
            </button>
            <button
              type="button"
              disabled={!input}
              onClick={() => setInput('')}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>
        <textarea
          id="slug-input"
          rows={5}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type one headline or paste a multi-line list of page titles..."
          className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
        />
      </div>

      {/* Output List */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
          <span className="text-xs font-semibold text-slate-700">
            Generated Slugs ({items.length})
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={items.length === 0}
              onClick={() => copyText(allSlugsText, 'all')}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
            >
              {copiedIndex === 'all' ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {copiedIndex === 'all' ? 'Copied All' : 'Copy All'}
            </button>
            <button
              type="button"
              disabled={items.length === 0}
              onClick={handleDownload}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              .txt
            </button>
          </div>
        </div>

        {items.length === 0 ? (
          <p className="px-4 py-8 text-center text-xs text-slate-500">
            Enter a headline above to generate clean SEO URL slugs.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {items.map((item, idx) => (
              <li
                key={`${idx}-${item.input}`}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50/70"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] text-slate-500">{item.input}</p>
                  <p className="mt-0.5 break-all font-mono text-sm font-semibold text-blue-700">
                    {item.slug || '(empty)'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                    {item.slug.length} chars
                  </span>
                  <button
                    type="button"
                    disabled={!item.slug}
                    onClick={() => copyText(item.slug, idx)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    {copiedIndex === idx ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {copiedIndex === idx ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default SlugGenerator;
