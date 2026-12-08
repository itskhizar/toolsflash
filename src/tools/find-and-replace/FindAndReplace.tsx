import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, ReplaceAll, Trash2, Undo2 } from 'lucide-react';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob } from '@/lib/download';
import { runFindAndReplace } from './logic';

const SAMPLE_TEXT = `ToolsFlash builds fast browser tools.
Every browser tool runs locally so your files stay private.
Need to clean data? Try our Browser tools today!`;

export const FindAndReplace: React.FC = () => {
  const [text, setText] = useState(SAMPLE_TEXT);
  const [previousText, setPreviousText] = useState<string | null>(null);
  const [find, setFind] = useState('browser');
  const [replace, setReplace] = useState('client-side');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [useRegex, setUseRegex] = useState(false);
  const [lastReplacedCount, setLastReplacedCount] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const preview = useMemo(
    () => runFindAndReplace(text, find, replace, { caseSensitive, wholeWord, useRegex }),
    [text, find, replace, caseSensitive, wholeWord, useRegex]
  );

  const handleReplaceAll = () => {
    if (preview.error || !find || preview.matchCount === 0) return;
    setPreviousText(text);
    setText(preview.output);
    setLastReplacedCount(preview.matchCount);
  };

  const handleUndo = () => {
    if (previousText === null) return;
    setText(previousText);
    setPreviousText(null);
    setLastReplacedCount(null);
  };

  const handleCopy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    if (!text) return;
    downloadBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }), 'replaced-text.txt');
  };

  return (
    <div className="space-y-5">
      {/* Find / Replace Controls */}
      <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="far-find" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Find
            </label>
            <input
              id="far-find"
              type="text"
              value={find}
              onChange={(e) => {
                setFind(e.target.value);
                setLastReplacedCount(null);
              }}
              placeholder={useRegex ? 'e.g. \\b\\d{4}\\b' : 'Word or phrase to search...'}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="far-replace" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Replace With
            </label>
            <input
              id="far-replace"
              type="text"
              value={replace}
              onChange={(e) => setReplace(e.target.value)}
              placeholder={useRegex ? 'Replacement (supports $1, $&)' : 'Replacement text...'}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={caseSensitive}
                onChange={(e) => setCaseSensitive(e.target.checked)}
                className="h-4 w-4 rounded accent-blue-600"
              />
              Case-sensitive
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={wholeWord}
                onChange={(e) => setWholeWord(e.target.checked)}
                className="h-4 w-4 rounded accent-blue-600"
              />
              Whole word
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={useRegex}
                onChange={(e) => setUseRegex(e.target.checked)}
                className="h-4 w-4 rounded accent-blue-600"
              />
              Regular expression
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {find && !preview.error && (
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-xs font-semibold ${
                  preview.matchCount > 0
                    ? 'border-blue-200 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-500'
                }`}
              >
                {preview.matchCount} {preview.matchCount === 1 ? 'match' : 'matches'}
              </span>
            )}
            <button
              type="button"
              disabled={!find || Boolean(preview.error) || preview.matchCount === 0}
              onClick={handleReplaceAll}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ReplaceAll className="h-3.5 w-3.5" aria-hidden="true" />
              Replace All
            </button>
            <button
              type="button"
              disabled={previousText === null}
              onClick={handleUndo}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
              Undo
            </button>
          </div>
        </div>
      </div>

      <ErrorMessage message={preview.error} />

      {lastReplacedCount !== null && !preview.error && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs font-semibold text-emerald-800"
        >
          Replaced {lastReplacedCount} {lastReplacedCount === 1 ? 'occurrence' : 'occurrences'}. Click
          Undo to revert.
        </div>
      )}

      {/* Main Text Editor */}
      <div>
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="far-text" className="text-xs font-semibold text-slate-700">
            Document Text
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setText(SAMPLE_TEXT);
                setPreviousText(null);
                setLastReplacedCount(null);
              }}
              className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
            >
              Sample
            </button>
            <button
              type="button"
              disabled={!text}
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
              disabled={!text}
              onClick={handleDownload}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              .txt
            </button>
            <button
              type="button"
              disabled={!text}
              onClick={() => {
                setPreviousText(text);
                setText('');
                setLastReplacedCount(null);
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>

        <textarea
          id="far-text"
          rows={12}
          spellCheck={false}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setLastReplacedCount(null);
          }}
          placeholder="Paste text to search and replace..."
          className="w-full rounded-xl border border-slate-300 bg-white p-4 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-500 focus:outline-none"
        />
      </div>
    </div>
  );
};

export default FindAndReplace;
