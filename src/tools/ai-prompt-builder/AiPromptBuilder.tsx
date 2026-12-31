import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { downloadBlob } from '@/lib/download';
import {
  formatStructuredPrompt,
  restoreScrubbedText,
  scrubPiiAndSecrets,
  splitIntoContextChunks,
  type PromptOutputFormat,
  type ScrubOptions,
} from './logic';

type ToolMode = 'formatter' | 'scrubber' | 'splitter';

const SAMPLE_SENSITIVE = `Hi team, please review customer ticket from alice.chen@acme-corp.example (phone: 415-555-0198, server IP: 192.168.14.22).
Staging key leaked in logs: sk-proj-9a8b7c6d5e4f3g2h1i0j9k8l7m6n and AWS key AKIAIOSFODNN7EXAMPLE.
Billing ref SSN 123-45-6789 needs to be masked before sending this trace to an LLM.`;

export const AiPromptBuilder: React.FC = () => {
  const [mode, setMode] = useState<ToolMode>('formatter');

  // Tab 1: Structured Prompt Builder
  const [role, setRole] = useState('You are a senior TypeScript and web performance engineer.');
  const [context, setContext] = useState(
    'We run an Astro 7 static/SSR web app targeting green Core Web Vitals (LCP < 2.5s, CLS < 0.1).'
  );
  const [task, setTask] = useState(
    'Review the attached component code and list the top 3 concrete fixes ranked by performance impact.'
  );
  const [constraints, setConstraints] = useState(
    'Keep each fix under 3 sentences\nInclude exact before/after code snippets\nDo not suggest adding heavy npm packages'
  );
  const [outputFormatSpec, setOutputFormatSpec] = useState(
    'Return a Markdown table followed by numbered code fixes.'
  );
  const [exampleInput, setExampleInput] = useState('');
  const [exampleOutput, setExampleOutput] = useState('');
  const [format, setFormat] = useState<PromptOutputFormat>('xml');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Tab 2: Local PII & Secret Scrubber
  const [rawSensitive, setRawSensitive] = useState(SAMPLE_SENSITIVE);
  const [scrubOpts, setScrubOpts] = useState<ScrubOptions>({
    emails: true,
    phones: true,
    apiKeys: true,
    ipv4: true,
    ssnAndCards: true,
    jwtTokens: true,
  });
  const [llmReplyToRestore, setLlmReplyToRestore] = useState('');

  // Tab 3: Context-Window Splitter
  const [longDoc, setLongDoc] = useState(
    Array.from(
      { length: 8 },
      (_, i) =>
        `Section ${i + 1}: Paste long transcripts, RFC specs, code files, or legal notes here. ToolsFlash splits your text locally along clean paragraph boundaries so every prompt chunk fits cleanly inside your target LLM context window without losing surrounding context.`
    ).join('\n\n')
  );
  const [chunkMaxTokens, setChunkMaxTokens] = useState(150);
  const [chunkOverlapTokens, setChunkOverlapTokens] = useState(30);
  const [wrapHeaders, setWrapHeaders] = useState(true);

  const formatted = useMemo(
    () =>
      formatStructuredPrompt({
        role,
        context,
        task,
        constraints,
        outputFormatSpec,
        exampleInput,
        exampleOutput,
        format,
      }),
    [role, context, task, constraints, outputFormatSpec, exampleInput, exampleOutput, format]
  );

  const scrubbed = useMemo(
    () => scrubPiiAndSecrets(rawSensitive, scrubOpts),
    [rawSensitive, scrubOpts]
  );

  const restoredReply = useMemo(
    () => (llmReplyToRestore.trim() ? restoreScrubbedText(llmReplyToRestore, scrubbed.restoreMap) : ''),
    [llmReplyToRestore, scrubbed.restoreMap]
  );

  const chunks = useMemo(
    () => splitIntoContextChunks(longDoc, chunkMaxTokens, chunkOverlapTokens, wrapHeaders),
    [longDoc, chunkMaxTokens, chunkOverlapTokens, wrapHeaders]
  );

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
      const w = window as unknown as { dataLayer?: Record<string, unknown>[] };
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ event: 'tool_conversion', tool_slug: 'ai-prompt-builder', action: key });
    } catch {
      // Ignore clipboard failure
    }
  };

  const downloadChunksJson = () => {
    const payload = JSON.stringify(
      {
        generator: 'ToolsFlash.org AI Prompt Context Splitter (100% Local)',
        maxTokensPerChunk: chunkMaxTokens,
        overlapTokens: chunkOverlapTokens,
        totalChunks: chunks.length,
        chunks: chunks.map((c) => ({
          part: c.index,
          total: c.total,
          estimatedTokens: c.tokens,
          content: c.wrappedText,
        })),
      },
      null,
      2
    );
    downloadBlob(new Blob([payload], { type: 'application/json;charset=utf-8' }), 'prompt-chunks.json');
  };

  return (
    <div className="space-y-5">
      {/* Mode Switcher Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="AI Prompt Workbench tools">
        {(
          [
            { id: 'formatter', label: '1. Prompt Formatter', Icon: Sparkles },
            { id: 'scrubber', label: '2. PII & Secret Scrubber', Icon: ShieldCheck },
            { id: 'splitter', label: '3. Context-Window Splitter', Icon: Layers },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            onClick={() => setMode(id)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              mode === id
                ? 'bg-primary text-white shadow-xs'
                : 'border border-slate-300 bg-white text-slate-700 hover:border-primary hover:text-primary'
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: STRUCTURED PROMPT FORMATTER */}
      {mode === 'formatter' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
            <div>
              <label htmlFor="pb-role" className="block text-xs font-semibold text-slate-700">
                System Role / Persona
              </label>
              <input
                id="pb-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="pb-context" className="block text-xs font-semibold text-slate-700">
                Background Context
              </label>
              <textarea
                id="pb-context"
                rows={2}
                value={context}
                onChange={(e) => setContext(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="pb-task" className="block text-xs font-semibold text-slate-700">
                Primary Task / Objective
              </label>
              <textarea
                id="pb-task"
                rows={2}
                value={task}
                onChange={(e) => setTask(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="pb-constraints" className="block text-xs font-semibold text-slate-700">
                Constraints &amp; Guardrails (one per line)
              </label>
              <textarea
                id="pb-constraints"
                rows={3}
                value={constraints}
                onChange={(e) => setConstraints(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs"
              />
            </div>

            <div>
              <label htmlFor="pb-outspec" className="block text-xs font-semibold text-slate-700">
                Desired Output Format
              </label>
              <input
                id="pb-outspec"
                type="text"
                value={outputFormatSpec}
                onChange={(e) => setOutputFormatSpec(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="pb-ex-in" className="block text-xs font-semibold text-slate-700">
                  Optional Few-Shot Input
                </label>
                <input
                  id="pb-ex-in"
                  type="text"
                  value={exampleInput}
                  onChange={(e) => setExampleInput(e.target.value)}
                  placeholder="Sample user input..."
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label htmlFor="pb-ex-out" className="block text-xs font-semibold text-slate-700">
                  Optional Few-Shot Output
                </label>
                <input
                  id="pb-ex-out"
                  type="text"
                  value={exampleOutput}
                  onChange={(e) => setExampleOutput(e.target.value)}
                  placeholder="Expected model response..."
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1" role="group" aria-label="Prompt syntax format">
                {(
                  [
                    { id: 'xml', label: 'XML Tags (Claude / Gemini)' },
                    { id: 'markdown', label: 'Markdown' },
                    { id: 'json', label: 'JSON Messages' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFormat(f.id)}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      format === f.id
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-primary'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <span className="rounded-full bg-primary-container px-2.5 py-0.5 font-mono text-[11px] font-bold text-on-primary-container">
                ~{formatted.tokens} tokens
              </span>
            </div>

            <label htmlFor="pb-output" className="sr-only">
              Formatted prompt preview
            </label>
            <textarea
              id="pb-output"
              readOnly
              value={formatted.output}
              rows={14}
              className="flex-1 rounded-xl border border-slate-200 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-100"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-500">
                {formatted.words} words · {formatted.characters} chars
              </span>
              <div className="flex items-center gap-2">
                <a
                  href="/developer-tools/ai-token-cost-calculator"
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Estimate API Cost &rarr;
                </a>
                <button
                  type="button"
                  onClick={() => copyText('formatted', formatted.output)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white hover:opacity-90"
                >
                  {copiedKey === 'formatted' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === 'formatted' ? 'Copied!' : 'Copy Prompt'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LOCAL PII & SECRET SCRUBBER */}
      {mode === 'scrubber' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs">
            <span className="font-bold text-emerald-800">Detect &amp; Mask Locally:</span>
            {(
              [
                ['emails', 'Emails'],
                ['apiKeys', 'API Keys (sk-, AIza, AKIA, ghp_)'],
                ['jwtTokens', 'JWTs'],
                ['phones', 'Phone Numbers'],
                ['ipv4', 'IPv4 Addresses'],
                ['ssnAndCards', 'SSNs & Card Numbers'],
              ] as const
            ).map(([k, label]) => (
              <label key={k} className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-slate-800">
                <input
                  type="checkbox"
                  checked={scrubOpts[k]}
                  onChange={(e) => setScrubOpts((prev) => ({ ...prev, [k]: e.target.checked }))}
                  className="accent-emerald-600"
                />
                {label}
              </label>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <label htmlFor="pb-raw-pii" className="block text-xs font-bold text-slate-800">
                Original Prompt / Logs (stays strictly in your browser)
              </label>
              <textarea
                id="pb-raw-pii"
                rows={8}
                value={rawSensitive}
                onChange={(e) => setRawSensitive(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-xs leading-relaxed"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="pb-clean-pii" className="block text-xs font-bold text-emerald-800">
                  Safe Redacted Prompt ({scrubbed.totalReplacements} masked)
                </label>
                <button
                  type="button"
                  onClick={() => copyText('redacted', scrubbed.redactedText)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1 text-[11px] font-bold text-white hover:opacity-90"
                >
                  {copiedKey === 'redacted' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedKey === 'redacted' ? 'Copied' : 'Copy Safe Text'}
                </button>
              </div>
              <textarea
                id="pb-clean-pii"
                readOnly
                rows={8}
                value={scrubbed.redactedText}
                className="mt-1.5 w-full rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 font-mono text-xs leading-relaxed text-slate-900"
              />
            </div>
          </div>

          {scrubbed.items.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-bold text-slate-800">
                Local Redaction Audit ({scrubbed.items.length} unique sensitive patterns masked)
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {scrubbed.items.map((it) => (
                  <span
                    key={it.placeholder}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-[11px]"
                  >
                    <strong className="text-primary">{it.placeholder}</strong>
                    <span className="text-slate-500">{it.category}</span>
                    <span className="text-slate-400">({it.originalPreview})</span>
                  </span>
                ))}
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <label htmlFor="pb-restore-in" className="block text-xs font-semibold text-slate-700">
                  Optional: Paste LLM Reply Containing Placeholders to Restore Original Values Locally
                </label>
                <textarea
                  id="pb-restore-in"
                  rows={2}
                  value={llmReplyToRestore}
                  onChange={(e) => setLlmReplyToRestore(e.target.value)}
                  placeholder="Paste AI reply with [EMAIL_1] or [API_KEY_1] to re-hydrate locally..."
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2.5 font-mono text-xs"
                />
                {restoredReply && (
                  <div className="mt-2 rounded-lg border border-blue-200 bg-blue-50/60 p-3 font-mono text-xs text-slate-900">
                    <div className="mb-1 flex items-center justify-between">
                      <strong className="text-blue-800">Restored Locally:</strong>
                      <button
                        type="button"
                        onClick={() => copyText('restored', restoredReply)}
                        className="cursor-pointer font-sans text-[11px] font-semibold text-blue-700 hover:underline"
                      >
                        {copiedKey === 'restored' ? 'Copied!' : 'Copy Restored'}
                      </button>
                    </div>
                    <p className="whitespace-pre-wrap">{restoredReply}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CONTEXT-WINDOW CHUNK SPLITTER */}
      {mode === 'splitter' && (
        <div className="space-y-4">
          <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3">
            <div>
              <label htmlFor="pb-max-tok" className="block text-xs font-semibold text-slate-700">
                Max Tokens per Chunk
              </label>
              <input
                id="pb-max-tok"
                type="number"
                min={100}
                max={128000}
                step={100}
                value={chunkMaxTokens}
                onChange={(e) => setChunkMaxTokens(Math.max(100, Number(e.target.value) || 1000))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm"
              />
            </div>

            <div>
              <label htmlFor="pb-ov-tok" className="block text-xs font-semibold text-slate-700">
                Overlap Tokens (Context Continuity)
              </label>
              <input
                id="pb-ov-tok"
                type="number"
                min={0}
                max={4000}
                step={25}
                value={chunkOverlapTokens}
                onChange={(e) => setChunkOverlapTokens(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm"
              />
            </div>

            <div className="flex flex-col justify-between">
              <label className="inline-flex cursor-pointer items-center gap-2 pt-5 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={wrapHeaders}
                  onChange={(e) => setWrapHeaders(e.target.checked)}
                  className="accent-primary"
                />
                Add &ldquo;Part X of N&rdquo; prompt header
              </label>
              <button
                type="button"
                disabled={chunks.length === 0}
                onClick={downloadChunksJson}
                className="mt-2 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-primary hover:text-primary disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Export {chunks.length} Chunks (.json)
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="pb-long-doc" className="block text-xs font-bold text-slate-800">
              Source Document, Codebase, or Transcript
            </label>
            <textarea
              id="pb-long-doc"
              rows={6}
              value={longDoc}
              onChange={(e) => setLongDoc(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-xs leading-relaxed"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {chunks.map((c) => (
              <div key={c.index} className="rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <strong className="text-slate-900">
                    Chunk {c.index} of {c.total}
                  </strong>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-slate-500">~{c.tokens} tokens</span>
                    <button
                      type="button"
                      onClick={() => copyText(`chunk-${c.index}`, c.wrappedText)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-[11px] font-bold text-white hover:opacity-90"
                    >
                      {copiedKey === `chunk-${c.index}` ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      {copiedKey === `chunk-${c.index}` ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
                <pre className="max-h-36 overflow-y-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-2.5 font-mono text-[11px] text-slate-700">
                  {c.wrappedText}
                </pre>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AiPromptBuilder;
