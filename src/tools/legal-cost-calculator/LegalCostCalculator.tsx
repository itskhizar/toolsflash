import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy, Download, Scale } from 'lucide-react';
import { downloadBlob } from '@/lib/download';
import {
  COMPLEXITY_MULTIPLIERS,
  estimateLegalCost,
  legalEstimateToCsv,
  MARKET_MULTIPLIERS,
  PRACTICE_AREA_PROFILES,
  type LegalBillingModel,
  type LegalComplexity,
  type LegalMarketTier,
  type LegalPracticeArea,
} from './logic';

const money = (n: number) =>
  `$${Math.round(n).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

export const LegalCostCalculator: React.FC = () => {
  const [practiceArea, setPracticeArea] = useState<LegalPracticeArea>('family-divorce');
  const [billingModel, setBillingModel] = useState<LegalBillingModel>('hourly');
  const [marketTier, setMarketTier] = useState<LegalMarketTier>('mid-metro');
  const [complexity, setComplexity] = useState<LegalComplexity>('standard');
  const [hourlyOverride, setHourlyOverride] = useState<string>('');
  const [paralegalSharePct, setParalegalSharePct] = useState<number>(20);
  const [filingOverride, setFilingOverride] = useState<string>('');
  const [expectedSettlement, setExpectedSettlement] = useState<number>(60000);
  const [contingencyOverride, setContingencyOverride] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const handlePracticeChange = (next: LegalPracticeArea) => {
    setPracticeArea(next);
    setBillingModel(PRACTICE_AREA_PROFILES[next].defaultBilling);
    setHourlyOverride('');
    setFilingOverride('');
    setContingencyOverride('');
  };

  const result = useMemo(
    () =>
      estimateLegalCost({
        practiceArea,
        billingModel,
        marketTier,
        complexity,
        hourlyRateOverride: hourlyOverride ? Number(hourlyOverride) : undefined,
        paralegalSharePct,
        filingCostsOverride: filingOverride !== '' ? Number(filingOverride) : undefined,
        expectedSettlement,
        contingencyPctOverride: contingencyOverride ? Number(contingencyOverride) : undefined,
      }),
    [
      practiceArea,
      billingModel,
      marketTier,
      complexity,
      hourlyOverride,
      paralegalSharePct,
      filingOverride,
      expectedSettlement,
      contingencyOverride,
    ]
  );

  const handleCopy = async () => {
    const lines = [
      `Legal Cost Estimate (${result.practiceLabel} — ${result.billingModel})`,
      `Estimated Total Range: ${money(result.lowTotal)} – ${money(result.highTotal)} (Mid: ${money(result.midTotal)})`,
      `Attorney Fees: ${money(result.attorneyFeeMid)} | Paralegal Fees: ${money(result.paralegalFeeMid)} | Filing/Expenses: ${money(result.filingAndExpenses)}`,
      result.billingModel === 'contingency'
        ? `Contingency (${result.contingencyPct}%): ${money(result.contingencyFeeAmount)} | Est. Net Settlement: ${money(result.estimatedNetSettlement)}`
        : `Typical Upfront Retainer: ${money(result.estimatedRetainer)}`,
      '',
      'Questions to Ask Before Hiring an Attorney:',
      ...result.questionsToAsk.map((q, i) => `${i + 1}. ${q}`),
      '',
      'Disclaimer: Educational estimate only — NOT legal advice. Consult a licensed attorney.',
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleExportCsv = () => {
    const csv = legalEstimateToCsv(result);
    downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'legal-cost-estimate.csv');
  };

  return (
    <div className="space-y-6">
      {/* Mandatory Prominent Google YMYL Not Legal Advice Banner */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950"
      >
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p>
          <strong>Not Legal Advice (Educational Estimate Only):</strong> This tool models generalized
          US attorney billing ranges to help you prepare questions before hiring a lawyer. It does
          not provide legal advice, guarantee any fee quote, or create an attorney-client
          relationship. Always confirm written fee terms with a licensed attorney in your
          jurisdiction.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Inputs */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
          <div>
            <label htmlFor="legal-practice" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              1. Legal Matter / Practice Area
            </label>
            <select
              id="legal-practice"
              value={practiceArea}
              onChange={(e) => handlePracticeChange(e.target.value as LegalPracticeArea)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
            >
              {Object.values(PRACTICE_AREA_PROFILES).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              2. Billing Structure to Compare
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(
                [
                  ['hourly', 'Hourly + Retainer'],
                  ['flat-fee', 'Flat Fee'],
                  ['contingency', 'Contingency %'],
                ] as [LegalBillingModel, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setBillingModel(key)}
                  aria-pressed={billingModel === key}
                  className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                    billingModel === key
                      ? 'border-primary bg-primary text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-primary hover:text-primary'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="legal-market" className="block text-xs font-semibold text-slate-700">
                Location / Market Tier
              </label>
              <select
                id="legal-market"
                value={marketTier}
                onChange={(e) => setMarketTier(e.target.value as LegalMarketTier)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {Object.entries(MARKET_MULTIPLIERS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="legal-complexity" className="block text-xs font-semibold text-slate-700">
                Case Complexity &amp; Dispute Level
              </label>
              <select
                id="legal-complexity"
                value={complexity}
                onChange={(e) => setComplexity(e.target.value as LegalComplexity)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {Object.entries(COMPLEXITY_MULTIPLIERS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {billingModel === 'hourly' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="legal-hourly" className="block text-xs font-semibold text-slate-700">
                  Attorney Hourly Rate (USD, optional)
                </label>
                <input
                  id="legal-hourly"
                  type="number"
                  min={75}
                  max={2000}
                  placeholder={`Default: $${result.effectiveHourlyRate}/hr`}
                  value={hourlyOverride}
                  onChange={(e) => setHourlyOverride(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <label htmlFor="legal-paralegal">Paralegal Work Share</label>
                  <span className="font-mono text-primary">{paralegalSharePct}%</span>
                </div>
                <input
                  id="legal-paralegal"
                  type="range"
                  min={0}
                  max={50}
                  step={5}
                  value={paralegalSharePct}
                  onChange={(e) => setParalegalSharePct(Number(e.target.value))}
                  className="mt-2.5 w-full accent-primary"
                />
              </div>
            </div>
          )}

          {billingModel === 'contingency' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="legal-settlement" className="block text-xs font-semibold text-slate-700">
                  Expected Settlement / Award (USD)
                </label>
                <input
                  id="legal-settlement"
                  type="number"
                  min={0}
                  step={1000}
                  value={expectedSettlement}
                  onChange={(e) => setExpectedSettlement(Math.max(0, Number(e.target.value)))}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="legal-contingency-pct" className="block text-xs font-semibold text-slate-700">
                  Contingency % (optional)
                </label>
                <input
                  id="legal-contingency-pct"
                  type="number"
                  min={10}
                  max={50}
                  step={0.5}
                  placeholder={`Default: ${result.contingencyPct}%`}
                  value={contingencyOverride}
                  onChange={(e) => setContingencyOverride(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="legal-filing" className="block text-xs font-semibold text-slate-700">
              Court Filing, Mediation &amp; Case Expenses (USD, optional)
            </label>
            <input
              id="legal-filing"
              type="number"
              min={0}
              step={50}
              placeholder={`Estimated default: ${money(result.filingAndExpenses)}`}
              value={filingOverride}
              onChange={(e) => setFilingOverride(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            />
          </div>
        </div>

        {/* Summary Output Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-primary/20 bg-primary-container/35 p-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <Scale className="h-4 w-4" aria-hidden="true" />
              Estimated Total Cost Range
            </div>
            <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              {money(result.midTotal)}
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-600">
              Likely Range: {money(result.lowTotal)} – {money(result.highTotal)}
            </p>

            <dl className="mt-5 space-y-2.5 border-t border-primary/15 pt-4 text-xs">
              {result.billingModel === 'hourly' && (
                <>
                  <div className="flex justify-between">
                    <dt className="text-slate-600">
                      Attorney ({result.estimatedAttorneyHours} hrs @ {money(result.effectiveHourlyRate)}/hr)
                    </dt>
                    <dd className="font-bold text-slate-900">{money(result.attorneyFeeMid)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-600">
                      Paralegal ({result.estimatedParalegalHours} hrs @ {money(result.paralegalHourlyRate)}/hr)
                    </dt>
                    <dd className="font-bold text-slate-900">{money(result.paralegalFeeMid)}</dd>
                  </div>
                </>
              )}

              {result.billingModel === 'flat-fee' && (
                <div className="flex justify-between">
                  <dt className="text-slate-600">Estimated Flat Legal Fee</dt>
                  <dd className="font-bold text-slate-900">{money(result.attorneyFeeMid)}</dd>
                </div>
              )}

              {result.billingModel === 'contingency' && (
                <>
                  <div className="flex justify-between">
                    <dt className="text-slate-600">Contingency Fee ({result.contingencyPct}%)</dt>
                    <dd className="font-bold text-slate-900">{money(result.contingencyFeeAmount)}</dd>
                  </div>
                  <div className="flex justify-between rounded-lg bg-emerald-50 px-2.5 py-1.5 text-emerald-900">
                    <dt className="font-semibold">Est. Net Settlement to Client</dt>
                    <dd className="font-extrabold">{money(result.estimatedNetSettlement)}</dd>
                  </div>
                </>
              )}

              <div className="flex justify-between">
                <dt className="text-slate-600">Court Filing &amp; Case Expenses</dt>
                <dd className="font-bold text-slate-900">{money(result.filingAndExpenses)}</dd>
              </div>

              {result.billingModel !== 'contingency' && (
                <div className="flex justify-between border-t border-primary/15 pt-2.5">
                  <dt className="font-semibold text-slate-800">Typical Upfront Retainer</dt>
                  <dd className="font-extrabold text-primary">{money(result.estimatedRetainer)}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-primary px-3.5 py-2.5 text-xs font-bold text-white hover:opacity-90"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied!' : 'Copy Summary'}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-outline-variant bg-white px-3.5 py-2.5 text-xs font-bold text-slate-800 hover:border-primary hover:text-primary"
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </button>
          </div>
        </div>
      </div>

      {/* Pre-Hiring Consultation Questions Tailored to Selected Practice Area */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-bold text-slate-900">
          5 Questions to Ask Before Hiring a {result.practiceLabel} Attorney
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Bring these exact fee-agreement questions to your initial consultation so there are zero
          billing surprises later:
        </p>
        <ol className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700 list-decimal pl-5">
          {result.questionsToAsk.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
      </div>
    </div>
  );
};

export default LegalCostCalculator;
