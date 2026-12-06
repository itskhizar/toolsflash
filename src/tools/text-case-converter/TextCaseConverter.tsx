import React, { useState } from 'react';
import { Copy, Check, Download, Trash2 } from 'lucide-react';
import { downloadBlob } from '@/lib/download';
import { convertTextCase, type TextCaseMode } from './logic';

const BUTTONS: { mode: TextCaseMode; label: string }[] = [
  { mode: 'sentence', label: 'Sentence case' },
  { mode: 'title', label: 'Title Case' },
  { mode: 'upper', label: 'UPPERCASE' },
  { mode: 'lower', label: 'lowercase' },
  { mode: 'camel', label: 'camelCase' },
  { mode: 'pascal', label: 'PascalCase' },
  { mode: 'snake', label: 'snake_case' },
  { mode: 'kebab', label: 'kebab-case' },
  { mode: 'alternating', label: 'aLtErNaTiNg' },
  { mode: 'clean-spaces', label: 'Clean Extra Spaces' },
];

export const TextCaseConverter: React.FC = () => {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  const applyMode = (mode: TextCaseMode) => {
    setText((curr) => convertTextCase(curr, mode));
  };

  const handleCopy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {BUTTONS.map((btn) => (
          <button
            key={btn.mode}
            type="button"
            disabled={!text}
            onClick={() => applyMode(btn.mode)}
            className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {btn.label}
          </button>
        ))}
      </div>

      <textarea
        rows={9}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste or type your text here, then click any case button above..."
        className="w-full rounded-xl border border-slate-300 bg-white p-4 text-sm leading-relaxed text-slate-900 focus:border-blue-500 focus:outline-none"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-xs text-slate-500">
          {text.trim() ? text.trim().split(/\s+/).length : 0} words &middot; {text.length} chars
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!text}
            onClick={() => setText('')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
          <button
            type="button"
            disabled={!text}
            onClick={() =>
              downloadBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }), 'converted-text.txt')
            }
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Download .txt
          </button>
          <button
            type="button"
            disabled={!text}
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied!' : 'Copy Result'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TextCaseConverter;
