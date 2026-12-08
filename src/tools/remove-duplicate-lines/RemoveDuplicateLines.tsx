import React, { useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Trash2, Upload } from 'lucide-react';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob } from '@/lib/download';
import {
  deduplicateLines,
  type DedupeKeepMode,
  type DedupeSortOrder,
} from './logic';

const SAMPLE_LIST = `alice@example.com
bob@example.com
ALICE@example.com
  charlie@example.com  
bob@example.com

diana@example.com
charlie@example.com`;

export const RemoveDuplicateLines: React.FC = () => {
  const [input, setInput] = useState(SAMPLE_LIST);
  const [caseInsensitive, setCaseInsensitive] = useState(true);
  const [trimWhitespace, setTrimWhitespace] = useState(true);
  const [removeBlankLines, setRemoveBlankLines] = useState(true);
  const [keepOccurrence, setKeepOccurrence] = useState<DedupeKeepMode>('first');
  const [sort, setSort] = useState<DedupeSortOrder>('keep-order');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const result = useMemo(
    () =>
      deduplicateLines(input, {
        caseInsensitive,
        trimWhitespace,
        removeBlankLines,
        keepOccurrence,
        sort,
      }),
    [input, caseInsensitive, trimWhitespace, removeBlankLines, keepOccurrence, sort]
  );

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const content = await file.text();
      setInput(content);
    } catch {
      setError('Could not read the selected text file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCopy = async () => {
    if (!result.output) return;
    await navigator.clipboard.writeText(result.output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    if (!result.output) return;
    downloadBlob(
      new Blob([result.output], { type: 'text/plain;charset=utf-8' }),
      'deduplicated-lines.txt'
    );
  };

  return (
    <div className="space-y-5">
      {/* Live Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Original Lines', value: result.originalLineCount.toLocaleString(), tone: 'text-slate-900' },
          { label: 'Unique Lines', value: result.uniqueLineCount.toLocaleString(), tone: 'text-blue-600' },
          { label: 'Duplicates Removed', value: result.duplicatesRemoved.toLocaleString(), tone: 'text-emerald-600' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-center"
          >
            <p className={`font-headline text-2xl font-extrabold ${stat.tone}`}>{stat.value}</p>
            <p className="mt-0.5 text-xs font-semibold text-slate-600">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Options */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={caseInsensitive}
              onChange={(e) => setCaseInsensitive(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Case-insensitive comparison
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={trimWhitespace}
              onChange={(e) => setTrimWhitespace(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Trim leading/trailing spaces
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={removeBlankLines}
              onChange={(e) => setRemoveBlankLines(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Remove blank lines
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="dedupe-keep" className="text-xs font-semibold text-slate-700">
                Keep:
              </label>
              <select
                id="dedupe-keep"
                value={keepOccurrence}
                onChange={(e) => setKeepOccurrence(e.target.value as DedupeKeepMode)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
              >
                <option value="first">First occurrence</option>
                <option value="last">Last occurrence</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="dedupe-sort" className="text-xs font-semibold text-slate-700">
                Sort:
              </label>
              <select
                id="dedupe-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as DedupeSortOrder)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
              >
                <option value="keep-order">Keep original order</option>
                <option value="asc">Alphabetical (A → Z)</option>
                <option value="desc">Reverse (Z → A)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.csv,.log,text/plain"
              onChange={handleFileUpload}
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Upload .txt
            </button>
            <button
              type="button"
              onClick={() => setInput(SAMPLE_LIST)}
              className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
            >
              Sample
            </button>
            <button
              type="button"
              disabled={!input}
              onClick={() => setInput('')}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>
      </div>

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {/* Input & Output Editors */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="dedupe-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Input List (one item per line)
          </label>
          <textarea
            id="dedupe-input"
            rows={12}
            spellCheck={false}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste lines here or upload a .txt file..."
            className="w-full rounded-xl border border-slate-300 bg-white p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="dedupe-output" className="text-xs font-semibold text-slate-700">
              Deduplicated Output
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!result.output}
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                disabled={!result.output}
                onClick={handleDownload}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                .txt
              </button>
            </div>
          </div>
          <textarea
            id="dedupe-output"
            rows={12}
            readOnly
            spellCheck={false}
            value={result.output}
            placeholder="Unique lines will appear here..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-900"
          />
          {result.blankLinesRemoved > 0 && (
            <p className="mt-1.5 text-xs text-slate-500">
              Also removed {result.blankLinesRemoved} blank{' '}
              {result.blankLinesRemoved === 1 ? 'line' : 'lines'}.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default RemoveDuplicateLines;
