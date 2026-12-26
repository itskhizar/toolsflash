import React, { useState } from 'react';
import { Copy, Check, Download, Sparkles, Minimize2, ArrowDownAZ } from 'lucide-react';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes } from '@/lib/download';
import { formatJsonString, type JsonStats } from './logic';

const SAMPLE_JSON = `{
  "service": "ToolsFlash",
  "privacy": "100% browser-side",
  "tools": ["merge-pdf", "loan-emi-calculator", "json-formatter"],
  "metrics": { "uploads": 0, "free": true }
}`;

export const JsonFormatter: React.FC = () => {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [indent, setIndent] = useState(2);
  const [stats, setStats] = useState<JsonStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const runAction = (mode: 'format' | 'minify' | 'sort') => {
    setError(null);
    try {
      const res = formatJsonString(input, {
        indent,
        minify: mode === 'minify',
        sortKeys: mode === 'sort',
      });
      setInput(res.output);
      setStats(res.stats);
    } catch (err) {
      setError(err instanceof Error ? `Invalid JSON: ${err.message}` : 'Invalid JSON syntax.');
      setStats(null);
    }
  };

  const handleCopy = async () => {
    if (!input) return;
    await navigator.clipboard.writeText(input);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => runAction('format')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Beautify / Validate
          </button>
          <button
            type="button"
            onClick={() => runAction('minify')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            Minify
          </button>
          <button
            type="button"
            onClick={() => runAction('sort')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <ArrowDownAZ className="h-3.5 w-3.5" />
            Sort Keys
          </button>
          <select
            aria-label="Indentation"
            value={indent}
            onChange={(e) => setIndent(Number(e.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold"
          >
            <option value={2}>2 Spaces</option>
            <option value={4}>4 Spaces</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setInput(SAMPLE_JSON);
              setError(null);
            }}
            className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
          >
            Sample
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() =>
              downloadBlob(
                new Blob([input], { type: 'application/json;charset=utf-8' }),
                'formatted.json'
              )
            }
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            .json
          </button>
        </div>
      </div>

      <textarea
        rows={14}
        spellCheck={false}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder='Paste JSON here, e.g. {"hello": "world"}'
        className="w-full rounded-xl border border-slate-300 bg-white p-4 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-500 focus:outline-none"
      />

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {stats && !error && (
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <span>Valid JSON</span>
          <span className="font-mono">{stats.keys} keys</span>
          <span className="font-mono">Depth: {stats.depth}</span>
          <span className="font-mono">Size: {formatBytes(stats.bytes)}</span>
        </div>
      )}
    </div>
  );
};

export default JsonFormatter;
