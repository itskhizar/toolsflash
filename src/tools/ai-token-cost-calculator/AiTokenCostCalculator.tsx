import { useMemo, useState } from 'react';
import {
  calculateAllModelCosts,
  estimateTokens,
  formatUsd,
} from './logic';

const SAMPLE_PROMPT = `You are a concise technical support assistant. Summarize the customer ticket below into JSON with keys: "category", "urgency", "summary", and "recommended_action".

Ticket: Customer reports invoice PDF export fails on Safari 18 when attaching a 4K logo image larger than 8 MB.`;

export default function AiTokenCostCalculator() {
  const [promptText, setPromptText] = useState(SAMPLE_PROMPT);
  const [manualInputOverride, setManualInputOverride] = useState<string>('');
  const [outputTokens, setOutputTokens] = useState(400);
  const [requestsPerDay, setRequestsPerDay] = useState(1000);
  const [cacheHitPercent, setCacheHitPercent] = useState(40);
  const [showCustom, setShowCustom] = useState(false);
  const [customIn, setCustomIn] = useState(0.5);
  const [customOut, setCustomOut] = useState(2.0);
  const [copied, setCopied] = useState(false);

  const tokenStats = useMemo(() => estimateTokens(promptText), [promptText]);
  const activeInputTokens =
    manualInputOverride.trim() !== ''
      ? Math.max(0, Math.round(Number(manualInputOverride) || 0))
      : tokenStats.tokens;

  const rows = useMemo(
    () =>
      calculateAllModelCosts({
        inputTokens: activeInputTokens,
        outputTokens,
        requestsPerDay,
        cacheHitPercent,
        customInputPer1M: showCustom ? customIn : undefined,
        customOutputPer1M: showCustom ? customOut : undefined,
      }),
    [activeInputTokens, outputTokens, requestsPerDay, cacheHitPercent, showCustom, customIn, customOut]
  );

  const cheapest = rows[0];
  const mostExpensive = rows[rows.length - 1];

  const handleCopyCsv = async () => {
    const header = 'Provider,Model,Tier,Input $/1M,Output $/1M,Per Request,Daily,Monthly,Annual';
    const body = rows.map(
      (r) =>
        `${r.model.provider},"${r.model.name}",${r.model.tier},${r.model.inputPer1M},${r.model.outputPer1M},${r.costPerRequest.toFixed(6)},${r.dailyCost.toFixed(4)},${r.monthlyCost.toFixed(2)},${r.annualCost.toFixed(2)}`
    );
    try {
      await navigator.clipboard.writeText([header, ...body].join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Live Prompt Token Counter */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="llm-prompt-input" className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Paste System Prompt, JSON, or Sample Context (Counted Locally)
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setPromptText(SAMPLE_PROMPT);
                setManualInputOverride('');
              }}
              className="cursor-pointer text-xs font-semibold text-primary hover:underline"
            >
              Load Sample
            </button>
            <button
              type="button"
              onClick={() => setPromptText('')}
              className="cursor-pointer text-xs font-semibold text-slate-500 hover:text-slate-900"
            >
              Clear
            </button>
          </div>
        </div>
        <textarea
          id="llm-prompt-input"
          rows={4}
          value={promptText}
          onChange={(e) => {
            setPromptText(e.target.value);
            if (manualInputOverride) setManualInputOverride('');
          }}
          placeholder="Paste your prompt, code snippet, or transcript to count BPE tokens privately..."
          className="mt-1.5 w-full rounded-xl border border-outline-variant bg-surface p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:text-sm"
        />

        {/* Live Token Metrics Strip */}
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-outline-variant bg-surface-container-low/60 p-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Est. Input Tokens
            </span>
            <p className="mt-0.5 text-lg font-extrabold text-primary">
              {activeInputTokens.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-outline-variant bg-surface-container-low/60 p-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Words
            </span>
            <p className="mt-0.5 text-lg font-extrabold text-slate-900">
              {tokenStats.words.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-outline-variant bg-surface-container-low/60 p-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Characters
            </span>
            <p className="mt-0.5 text-lg font-extrabold text-slate-900">
              {tokenStats.characters.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-outline-variant bg-surface-container-low/60 p-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Chars / Token
            </span>
            <p className="mt-0.5 text-lg font-extrabold text-slate-900">
              {tokenStats.charsPerToken || '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Workload & Caching Controls */}
      <div className="grid gap-4 rounded-2xl border border-outline-variant bg-surface-container-low/40 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="llm-in-override" className="block text-xs font-bold text-slate-700">
            Input Tokens / Req (Optional)
          </label>
          <input
            id="llm-in-override"
            type="number"
            min="0"
            placeholder={String(tokenStats.tokens)}
            value={manualInputOverride}
            onChange={(e) => setManualInputOverride(e.target.value)}
            className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm font-medium text-slate-900"
          />
        </div>
        <div>
          <label htmlFor="llm-out-tokens" className="block text-xs font-bold text-slate-700">
            Output Tokens / Request
          </label>
          <input
            id="llm-out-tokens"
            type="number"
            min="0"
            step="50"
            value={outputTokens}
            onChange={(e) => setOutputTokens(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm font-medium text-slate-900"
          />
        </div>
        <div>
          <label htmlFor="llm-req-day" className="block text-xs font-bold text-slate-700">
            API Requests / Day
          </label>
          <input
            id="llm-req-day"
            type="number"
            min="1"
            step="100"
            value={requestsPerDay}
            onChange={(e) => setRequestsPerDay(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm font-medium text-slate-900"
          />
        </div>
        <div>
          <label htmlFor="llm-cache-pct" className="block text-xs font-bold text-slate-700">
            Prompt Cache Hit: {cacheHitPercent}%
          </label>
          <input
            id="llm-cache-pct"
            type="range"
            min="0"
            max="90"
            step="5"
            value={cacheHitPercent}
            onChange={(e) => setCacheHitPercent(Number(e.target.value))}
            className="mt-3 w-full accent-primary"
          />
        </div>
      </div>

      {/* Custom Model Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={showCustom}
            onChange={(e) => setShowCustom(e.target.checked)}
            className="h-4 w-4 rounded accent-primary"
          />
          Compare my own custom $/1M API rate
        </label>
        <button
          type="button"
          onClick={handleCopyCsv}
          className="inline-flex min-h-[38px] cursor-pointer items-center rounded-xl bg-primary px-4 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
        >
          {copied ? 'Copied CSV!' : 'Copy Cost Table (CSV)'}
        </button>
      </div>

      {showCustom && (
        <div className="grid gap-3 rounded-xl border border-outline-variant bg-surface-container-low/50 p-4 sm:grid-cols-2">
          <div>
            <label htmlFor="llm-custom-in" className="block text-xs font-semibold text-slate-700">
              Custom Input Rate (USD per 1M tokens)
            </label>
            <input
              id="llm-custom-in"
              type="number"
              step="0.05"
              min="0"
              value={customIn}
              onChange={(e) => setCustomIn(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="llm-custom-out" className="block text-xs font-semibold text-slate-700">
              Custom Output Rate (USD per 1M tokens)
            </label>
            <input
              id="llm-custom-out"
              type="number"
              step="0.05"
              min="0"
              value={customOut}
              onChange={(e) => setCustomOut(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm text-slate-900"
            />
          </div>
        </div>
      )}

      {/* Executive Summary Cards */}
      {cheapest && mostExpensive && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Lowest Monthly Estimate
            </span>
            <p className="mt-1 text-xl font-extrabold text-slate-900">
              {formatUsd(cheapest.monthlyCost)}
              <span className="text-xs font-medium text-slate-600">/mo</span>
            </p>
            <p className="mt-0.5 text-xs font-semibold text-emerald-800">
              {cheapest.model.name} ({cheapest.model.provider})
            </p>
          </div>
          <div className="rounded-2xl border border-outline-variant bg-surface-container-low/60 p-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Monthly Token Volume
            </span>
            <p className="mt-1 text-xl font-extrabold text-slate-900">
              {(((activeInputTokens + outputTokens) * requestsPerDay * 30) / 1_000_000).toFixed(2)}M
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              {(requestsPerDay * 30).toLocaleString()} calls / 30 days
            </p>
          </div>
          <div className="rounded-2xl border border-primary/20 bg-primary-container/40 p-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
              Highest-Tier Monthly Spread
            </span>
            <p className="mt-1 text-xl font-extrabold text-slate-900">
              {formatUsd(mostExpensive.monthlyCost)}
              <span className="text-xs font-medium text-slate-600">/mo</span>
            </p>
            <p className="mt-0.5 text-xs text-slate-700">
              {mostExpensive.model.name} (saves {formatUsd(mostExpensive.monthlyCacheSavings)} via
              cache)
            </p>
          </div>
        </div>
      )}

      {/* Full Model Comparison Table */}
      <div className="overflow-x-auto rounded-2xl border border-outline-variant">
        <table className="w-full min-w-[640px] border-collapse text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-outline-variant bg-surface-container-low text-[11px] font-bold uppercase tracking-wider text-slate-600">
              <th className="px-4 py-3">Model</th>
              <th className="px-3 py-3">Input / Output ($/1M)</th>
              <th className="px-3 py-3">Per Call</th>
              <th className="px-3 py-3">Daily</th>
              <th className="px-3 py-3">Monthly (30d)</th>
              <th className="px-3 py-3">Annual</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant bg-surface">
            {rows.map((row, idx) => (
              <tr key={row.model.id} className={idx === 0 ? 'bg-emerald-50/40' : undefined}>
                <td className="px-4 py-3">
                  <div className="font-bold text-slate-900">{row.model.name}</div>
                  <div className="text-[11px] text-slate-500">
                    {row.model.provider} · {row.model.tier}
                  </div>
                </td>
                <td className="px-3 py-3 font-mono text-xs text-slate-700">
                  ${row.model.inputPer1M} / ${row.model.outputPer1M}
                </td>
                <td className="px-3 py-3 font-mono text-xs text-slate-700">
                  {formatUsd(row.costPerRequest)}
                </td>
                <td className="px-3 py-3 font-semibold text-slate-800">{formatUsd(row.dailyCost)}</td>
                <td className="px-3 py-3 font-extrabold text-primary">{formatUsd(row.monthlyCost)}</td>
                <td className="px-3 py-3 text-slate-700">{formatUsd(row.annualCost)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs leading-relaxed text-slate-500">
        <strong>Pricing Note:</strong> Model rates reflect public reference API list prices per 1M
        tokens and can change without notice. Use the Custom API Rate option to plug in negotiated
        or batch-API discounts.
      </p>
    </div>
  );
}
