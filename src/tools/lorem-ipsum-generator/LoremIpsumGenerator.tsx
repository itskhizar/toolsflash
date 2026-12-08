import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, RefreshCw } from 'lucide-react';
import { downloadBlob } from '@/lib/download';
import {
  generateLoremIpsum,
  type LoremFormat,
  type LoremUnit,
} from './logic';

const UNIT_LIMITS: Record<LoremUnit, { min: number; max: number; defaultCount: number; label: string }> = {
  paragraphs: { min: 1, max: 20, defaultCount: 3, label: 'Paragraphs' },
  sentences: { min: 1, max: 50, defaultCount: 6, label: 'Sentences' },
  words: { min: 5, max: 500, defaultCount: 60, label: 'Words' },
};

export const LoremIpsumGenerator: React.FC = () => {
  const [unit, setUnit] = useState<LoremUnit>('paragraphs');
  const [count, setCount] = useState(3);
  const [startWithClassic, setStartWithClassic] = useState(true);
  const [format, setFormat] = useState<LoremFormat>('plain');
  const [variation, setVariation] = useState(0);
  const [copied, setCopied] = useState(false);

  const limits = UNIT_LIMITS[unit];

  const handleUnitChange = (nextUnit: LoremUnit) => {
    setUnit(nextUnit);
    setCount(UNIT_LIMITS[nextUnit].defaultCount);
  };

  const result = useMemo(
    () =>
      generateLoremIpsum({
        unit,
        count,
        startWithClassic,
        format,
        variation,
      }),
    [unit, count, startWithClassic, format, variation]
  );

  const handleCopy = async () => {
    if (!result.output) return;
    await navigator.clipboard.writeText(result.output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    if (!result.output) return;
    const isHtml = format === 'html';
    downloadBlob(
      new Blob([result.output], {
        type: isHtml ? 'text/html;charset=utf-8' : 'text/plain;charset=utf-8',
      }),
      isHtml ? 'lorem-ipsum.html' : 'lorem-ipsum.txt'
    );
  };

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Generation unit">
            {(['paragraphs', 'sentences', 'words'] as LoremUnit[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleUnitChange(item)}
                className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                  unit === item
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {UNIT_LIMITS[item].label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2" role="group" aria-label="Output format">
            <button
              type="button"
              onClick={() => setFormat('plain')}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold ${
                format === 'plain'
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Plain Text
            </button>
            <button
              type="button"
              onClick={() => setFormat('html')}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold ${
                format === 'html'
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              HTML &lt;p&gt; Tags
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 sm:items-center">
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="lorem-count" className="text-xs font-semibold text-slate-700">
                Number of {limits.label} ({limits.min}–{limits.max})
              </label>
              <input
                id="lorem-count"
                type="number"
                min={limits.min}
                max={limits.max}
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-right font-mono text-xs font-semibold text-slate-900"
              />
            </div>
            <input
              aria-label={`Adjust number of ${limits.label}`}
              type="range"
              min={limits.min}
              max={limits.max}
              value={Math.min(limits.max, Math.max(limits.min, count || limits.min))}
              onChange={(e) => setCount(Number(e.target.value))}
              className="mt-2 w-full accent-blue-600"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={startWithClassic}
                onChange={(e) => setStartWithClassic(e.target.checked)}
                className="h-4 w-4 rounded accent-blue-600"
              />
              Start with &ldquo;Lorem ipsum dolor sit amet...&rdquo;
            </label>

            <button
              type="button"
              onClick={() => setVariation((prev) => prev + 1)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Shuffle
            </button>
          </div>
        </div>
      </div>

      {/* Output */}
      <div>
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span className="font-semibold text-slate-800">Generated Placeholder Text</span>
            <span className="font-mono">{result.words} words</span>
            <span className="font-mono">{result.sentences} sentences</span>
            <span className="font-mono">{result.characters} chars</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {format === 'html' ? '.html' : '.txt'}
            </button>
          </div>
        </div>

        <textarea
          aria-label="Generated Lorem Ipsum output"
          rows={12}
          readOnly
          value={result.output}
          className={`w-full rounded-xl border border-slate-200 bg-slate-50 p-4 leading-relaxed text-slate-900 ${
            format === 'html' ? 'font-mono text-xs' : 'text-sm'
          }`}
        />
      </div>
    </div>
  );
};

export default LoremIpsumGenerator;
