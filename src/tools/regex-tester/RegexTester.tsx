import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import {
  ALLOWED_FLAGS,
  evaluateRegex,
  REGEX_PRESETS,
  type RegexPreset,
} from './logic';

const INITIAL_PRESET = REGEX_PRESETS[0];

const FLAG_LABELS: Record<(typeof ALLOWED_FLAGS)[number], string> = {
  g: 'global',
  i: 'ignore case',
  m: 'multiline',
  s: 'dotAll',
  u: 'unicode',
};

export const RegexTester: React.FC = () => {
  const [pattern, setPattern] = useState(INITIAL_PRESET.pattern);
  const [flags, setFlags] = useState(INITIAL_PRESET.flags);
  const [text, setText] = useState(INITIAL_PRESET.sampleText);
  const [replacement, setReplacement] = useState(INITIAL_PRESET.replacement);
  const [showReplace, setShowReplace] = useState(false);
  const [copiedReplace, setCopiedReplace] = useState(false);

  const result = useMemo(
    () => evaluateRegex(pattern, flags, text, showReplace ? replacement : undefined),
    [pattern, flags, text, showReplace, replacement]
  );

  const toggleFlag = (flag: string) => {
    setFlags((prev) => (prev.includes(flag) ? prev.replace(flag, '') : `${prev}${flag}`));
  };

  const applyPreset = (preset: RegexPreset) => {
    setPattern(preset.pattern);
    setFlags(preset.flags);
    setText(preset.sampleText);
    setReplacement(preset.replacement);
  };

  const handleCopyReplaced = async () => {
    if (!result.replacedText) return;
    await navigator.clipboard.writeText(result.replacedText);
    setCopiedReplace(true);
    setTimeout(() => setCopiedReplace(false), 1500);
  };

  return (
    <div className="space-y-5">
      {/* Starter Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-600">Starter presets:</span>
        {REGEX_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPreset(preset)}
            className="cursor-pointer rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
          >
            {preset.name}
          </button>
        ))}
      </div>

      {/* Pattern + Flags Bar */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="regex-pattern" className="text-xs font-semibold text-slate-700">
            Regular Expression Pattern
          </label>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${
              !result.valid
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : result.matches.length > 0
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-white text-slate-500'
            }`}
          >
            {!result.valid
              ? 'Syntax error'
              : `${result.matches.length} ${result.matches.length === 1 ? 'match' : 'matches'}${result.truncated ? '+' : ''}`}
          </span>
        </div>

        <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center rounded-lg border border-slate-300 bg-white px-3 py-2 focus-within:border-blue-500">
            <span className="select-none font-mono text-sm text-slate-400">/</span>
            <input
              id="regex-pattern"
              type="text"
              spellCheck={false}
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="Enter regex pattern..."
              className="min-w-0 flex-1 bg-transparent px-1.5 font-mono text-xs text-slate-900 focus:outline-none"
            />
            <span className="select-none font-mono text-sm text-slate-400">/{result.flags}</span>
          </div>

          <div className="flex items-center gap-1" role="group" aria-label="Regular expression flags">
            {ALLOWED_FLAGS.map((flag) => {
              const active = flags.includes(flag);
              return (
                <button
                  key={flag}
                  type="button"
                  title={`${flag} (${FLAG_LABELS[flag]})`}
                  aria-pressed={active}
                  onClick={() => toggleFlag(flag)}
                  className={`h-9 w-9 cursor-pointer rounded-lg font-mono text-xs font-bold transition-colors ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-300 bg-white text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {flag}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <ErrorMessage message={result.error} />

      {/* Test String + Live Highlighted Preview */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="regex-text" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Test String
          </label>
          <textarea
            id="regex-text"
            rows={8}
            spellCheck={false}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste text to test against your regular expression..."
            className="w-full rounded-xl border border-slate-300 bg-white p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">
            Highlighted Matches
          </span>
          <div className="h-[13.5rem] overflow-auto whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-800">
            {result.segments.length === 0 ? (
              <span className="text-slate-400">Matches will highlight here...</span>
            ) : (
              result.segments.map((seg, idx) =>
                seg.isMatch ? (
                  <mark
                    key={idx}
                    className={`rounded px-0.5 font-semibold ${
                      (seg.matchIndex ?? 0) % 2 === 0
                        ? 'bg-blue-200/80 text-blue-950'
                        : 'bg-amber-200/80 text-amber-950'
                    }`}
                  >
                    {seg.text.length > 0 ? seg.text : '∅'}
                  </mark>
                ) : (
                  <span key={idx}>{seg.text}</span>
                )
              )
            )}
          </div>
        </div>
      </div>

      {/* Optional Replacement Preview */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={showReplace}
            onChange={(e) => setShowReplace(e.target.checked)}
            className="h-4 w-4 rounded accent-blue-600"
          />
          Show Replacement Preview
        </label>

        {showReplace && (
          <div className="mt-3 space-y-3">
            <div>
              <label htmlFor="regex-replace" className="mb-1 block text-xs font-semibold text-slate-700">
                Replacement Template (supports $1, $&amp;, $&lt;name&gt;)
              </label>
              <input
                id="regex-replace"
                type="text"
                spellCheck={false}
                value={replacement}
                onChange={(e) => setReplacement(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">Replaced Output</span>
                <button
                  type="button"
                  disabled={!result.replacedText}
                  onClick={handleCopyReplaced}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 hover:underline disabled:opacity-40"
                >
                  {copiedReplace ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {copiedReplace ? 'Copied' : 'Copy Result'}
                </button>
              </div>
              <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs text-slate-800">
                {result.replacedText ?? ''}
              </pre>
            </div>
          </div>
        )}
      </div>

      {/* Matches & Capture Groups Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700">
          Matches &amp; Capture Groups ({result.matches.length})
        </div>
        {result.matches.length === 0 ? (
          <p className="px-4 py-6 text-center text-xs text-slate-500">
            No matches found for the current pattern and flags.
          </p>
        ) : (
          <div className="max-h-72 overflow-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">Index</th>
                  <th className="px-3 py-2">Full Match</th>
                  <th className="px-3 py-2">Capture Groups</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.matches.slice(0, 200).map((m) => {
                  const namedEntries = Object.entries(m.namedGroups);
                  return (
                    <tr key={`${m.matchNumber}-${m.index}`} className="hover:bg-slate-50/70">
                      <td className="px-3 py-2 text-slate-500">{m.matchNumber}</td>
                      <td className="px-3 py-2 text-slate-500">
                        {m.index}–{m.endIndex}
                      </td>
                      <td className="px-3 py-2 font-semibold text-blue-700">
                        {m.match || '(empty)'}
                      </td>
                      <td className="px-3 py-2 text-slate-700">
                        {m.groups.length === 0 && namedEntries.length === 0 ? (
                          <span className="text-slate-400">None</span>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {m.groups.map((grp, gIdx) => (
                              <span
                                key={`pos-${gIdx}`}
                                className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px]"
                              >
                                ${gIdx + 1}: {grp ?? 'undefined'}
                              </span>
                            ))}
                            {namedEntries.map(([name, val]) => (
                              <span
                                key={`named-${name}`}
                                className="rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] text-emerald-800"
                              >
                                {name}: {val ?? 'undefined'}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default RegexTester;
