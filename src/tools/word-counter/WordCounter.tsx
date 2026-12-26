import React, { useMemo, useState } from 'react';
import { Copy, Check, Trash2 } from 'lucide-react';
import { analyzeText, formatDurationSeconds } from './logic';

export const WordCounter: React.FC = () => {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => analyzeText(text), [text]);

  const handleCopy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="space-y-5">
      {/* Live Metric Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Words', value: stats.words.toLocaleString() },
          { label: 'Characters', value: stats.characters.toLocaleString() },
          { label: 'Chars (no spaces)', value: stats.charactersNoSpaces.toLocaleString() },
          { label: 'Sentences', value: stats.sentences.toLocaleString() },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-center"
          >
            <p className="font-headline text-2xl font-extrabold text-blue-600">{card.value}</p>
            <p className="mt-0.5 text-xs font-semibold text-slate-600">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Textarea */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="wc-textarea" className="text-xs font-semibold text-slate-700">
            Type or paste your text below
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!text}
              onClick={handleCopy}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              disabled={!text}
              onClick={() => setText('')}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
        </div>
        <textarea
          id="wc-textarea"
          rows={10}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Start typing or paste an article, essay, cover letter, or social post..."
          className="w-full rounded-xl border border-slate-300 bg-white p-4 text-sm leading-relaxed text-slate-900 focus:border-blue-500 focus:outline-none"
        />
      </div>

      {/* Secondary Stats + Keywords */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Structure &amp; Pacing
          </h3>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-600">Paragraphs</dt>
              <dd className="font-mono font-semibold text-slate-900">{stats.paragraphs}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Reading Time (200 WPM)</dt>
              <dd className="font-mono font-semibold text-slate-900">
                {formatDurationSeconds(stats.readingTimeSec)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Speaking Time (130 WPM)</dt>
              <dd className="font-mono font-semibold text-slate-900">
                {formatDurationSeconds(stats.speakingTimeSec)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Top Keyword Density
          </h3>
          {stats.topKeywords.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              Enter a few sentences to analyze recurring keywords.
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              {stats.topKeywords.map((kw) => (
                <span
                  key={kw.word}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs"
                >
                  <strong className="text-slate-900">{kw.word}</strong>
                  <span className="font-mono text-[11px] text-slate-500">
                    {kw.count} ({kw.density}%)
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WordCounter;
