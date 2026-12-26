import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadBlob } from '@/lib/download';
import { computeLineDiff, formatUnifiedDiffText } from './logic';

const SAMPLE_ORIGINAL = `ToolsFlash Release Checklist
- Privacy badge verified
- Client-side PDF tools enabled
- Export PNG quality set to 85%
- Documentation updated for v1`;

const SAMPLE_MODIFIED = `ToolsFlash Release Checklist
- Privacy badge verified
- Client-side PDF and Text tools enabled
- Export PNG quality set to 90%
- Unit tests passing across all tools
- Documentation updated for v2`;

export const TextDiff: React.FC = () => {
  const [original, setOriginal] = useState(SAMPLE_ORIGINAL);
  const [modified, setModified] = useState(SAMPLE_MODIFIED);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [copied, setCopied] = useState(false);

  const diff = useMemo(
    () => computeLineDiff(original, modified, { ignoreCase, ignoreWhitespace }),
    [original, modified, ignoreCase, ignoreWhitespace]
  );

  const unifiedText = useMemo(() => formatUnifiedDiffText(diff), [diff]);

  const handleSwap = () => {
    setOriginal(modified);
    setModified(original);
  };

  const handleClear = () => {
    setOriginal('');
    setModified('');
  };

  const handleCopy = async () => {
    if (!unifiedText) return;
    await navigator.clipboard.writeText(unifiedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    if (!unifiedText) return;
    downloadBlob(new Blob([unifiedText], { type: 'text/plain;charset=utf-8' }), 'text-diff.diff');
  };

  return (
    <div className="space-y-5">
      {/* Options & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={ignoreCase}
              onChange={(e) => setIgnoreCase(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Ignore case
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={ignoreWhitespace}
              onChange={(e) => setIgnoreWhitespace(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Ignore leading/trailing whitespace
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setOriginal(SAMPLE_ORIGINAL);
              setModified(SAMPLE_MODIFIED);
            }}
            className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
          >
            Sample
          </button>
          <button
            type="button"
            onClick={handleSwap}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            Swap
          </button>
          <button
            type="button"
            disabled={!original && !modified}
            onClick={handleClear}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      {/* Side-by-side Inputs */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="diff-original" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Original Text
          </label>
          <textarea
            id="diff-original"
            rows={10}
            spellCheck={false}
            value={original}
            onChange={(e) => setOriginal(e.target.value)}
            placeholder="Paste original text here..."
            className="w-full rounded-xl border border-slate-300 bg-white p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="diff-modified" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Modified Text
          </label>
          <textarea
            id="diff-modified"
            rows={10}
            spellCheck={false}
            value={modified}
            onChange={(e) => setModified(e.target.value)}
            placeholder="Paste modified text here..."
            className="w-full rounded-xl border border-slate-300 bg-white p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Summary Badges & Export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-xs font-semibold text-emerald-700">
            +{diff.addedCount} added
          </span>
          <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-3 py-1 font-mono text-xs font-semibold text-rose-700">
            -{diff.removedCount} removed
          </span>
          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-3 py-1 font-mono text-xs font-semibold text-slate-700">
            {diff.unchangedCount} unchanged
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={diff.lines.length === 0}
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {copied ? 'Copied' : 'Copy Diff'}
          </button>
          <button
            type="button"
            disabled={diff.lines.length === 0}
            onClick={handleDownload}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            .diff
          </button>
        </div>
      </div>

      {/* Unified Diff View */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-600">
          Unified Diff Output
        </div>
        {diff.lines.length === 0 ? (
          <p className="px-4 py-8 text-center text-xs text-slate-500">
            Enter text in either panel to compare line-by-line differences.
          </p>
        ) : (
          <div className="max-h-96 overflow-auto font-mono text-xs">
            {diff.lines.map((line, index) => {
              const rowClass =
                line.type === 'added'
                  ? 'bg-emerald-50/90 text-emerald-900'
                  : line.type === 'removed'
                    ? 'bg-rose-50/90 text-rose-900'
                    : 'bg-white text-slate-700';
              const marker = line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' ';
              const markerClass =
                line.type === 'added'
                  ? 'text-emerald-700 font-bold'
                  : line.type === 'removed'
                    ? 'text-rose-700 font-bold'
                    : 'text-slate-400';

              return (
                <div
                  key={`${index}-${line.type}`}
                  className={`flex border-b border-slate-100 last:border-b-0 ${rowClass}`}
                >
                  <span className="w-10 shrink-0 select-none border-r border-slate-200/70 px-2 py-1 text-right text-[11px] text-slate-400">
                    {line.oldLineNumber ?? ''}
                  </span>
                  <span className="w-10 shrink-0 select-none border-r border-slate-200/70 px-2 py-1 text-right text-[11px] text-slate-400">
                    {line.newLineNumber ?? ''}
                  </span>
                  <span className={`w-6 shrink-0 select-none py-1 text-center ${markerClass}`}>
                    {marker}
                  </span>
                  <span className="min-w-0 flex-1 whitespace-pre-wrap break-words py-1 pr-3">
                    {line.text || '\u00A0'}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default TextDiff;
