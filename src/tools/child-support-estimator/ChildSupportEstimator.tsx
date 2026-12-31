import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy, Download, Users } from 'lucide-react';
import { downloadBlob } from '@/lib/download';
import {
  childSupportToCsv,
  estimateChildSupport,
  type ChildSupportModel,
} from './logic';

const money = (n: number) =>
  `$${Math.round(n).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

export const ChildSupportEstimator: React.FC = () => {
  const [model, setModel] = useState<ChildSupportModel>('income-shares');
  const [numberOfChildren, setNumberOfChildren] = useState<number>(2);
  const [payerMonthlyGross, setPayerMonthlyGross] = useState<number>(6500);
  const [recipientMonthlyGross, setRecipientMonthlyGross] = useState<number>(4000);
  const [payerPriorDeductions, setPayerPriorDeductions] = useState<number>(0);
  const [payerOvernights, setPayerOvernights] = useState<number>(73); // ~20% standard
  const [healthInsurance, setHealthInsurance] = useState<number>(250);
  const [childcare, setChildcare] = useState<number>(400);
  const [extraordinary, setExtraordinary] = useState<number>(0);
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () =>
      estimateChildSupport({
        model,
        numberOfChildren,
        payerMonthlyGross,
        recipientMonthlyGross,
        payerPriorSupportDeductions: payerPriorDeductions,
        payerOvernightsPerYear: payerOvernights,
        monthlyHealthInsurance: healthInsurance,
        monthlyChildcare: childcare,
        monthlyExtraordinary: extraordinary,
      }),
    [
      model,
      numberOfChildren,
      payerMonthlyGross,
      recipientMonthlyGross,
      payerPriorDeductions,
      payerOvernights,
      healthInsurance,
      childcare,
      extraordinary,
    ]
  );

  const handleCopy = async () => {
    const text = [
      `Child Support Educational Estimate (${result.model === 'income-shares' ? 'Income Shares' : 'Percentage-of-Income'})`,
      `Children: ${result.numberOfChildren} | Custody: ${result.payerOvernights} overnights/yr (${result.custodyLabel})`,
      `Combined Monthly Income: ${money(result.combinedMonthlyIncome)} (Paying Parent: ${result.payerIncomeSharePct}%, Receiving Parent: ${result.recipientIncomeSharePct}%)`,
      `Base Share: ${money(result.payerBaseShare)} | Overnight Credit: -${money(result.overnightCredit)} | Add-On Share: +${money(result.payerAddOnShare)}`,
      `Estimated Monthly Support: ${money(result.estimatedMonthlySupport)}/mo (State Variation Range: ${money(result.lowMonthlyEstimate)} – ${money(result.highMonthlyEstimate)}/mo)`,
      `Estimated Annual Total: ${money(result.estimatedAnnualSupport)}/yr`,
      '',
      'Disclaimer: Educational estimate only — NOT legal advice and NOT an official state court calculation.',
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleExportCsv = () => {
    const csv = childSupportToCsv(result);
    downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'child-support-estimate.csv');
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
          <strong>Not Legal Advice / Not an Official Court Calculation:</strong> Every US state
          enforces its own statutory child support table, tax deductions, and judicial discretion.
          This estimator is strictly an educational planning worksheet. Always verify binding
          amounts using your state’s official child support guideline worksheet or a licensed
          family law attorney.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Inputs */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
          <div>
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              1. Guideline Methodology
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setModel('income-shares')}
                aria-pressed={model === 'income-shares'}
                className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                  model === 'income-shares'
                    ? 'border-primary bg-primary text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-primary'
                }`}
              >
                Income Shares (~41 States)
              </button>
              <button
                type="button"
                onClick={() => setModel('percentage-income')}
                aria-pressed={model === 'percentage-income'}
                className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                  model === 'percentage-income'
                    ? 'border-primary bg-primary text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-primary'
                }`}
              >
                Percentage of Income (e.g. TX)
              </button>
            </div>
          </div>

          <div>
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              2. Number of Children
            </span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setNumberOfChildren(n)}
                  aria-pressed={numberOfChildren === n}
                  className={`min-w-[44px] cursor-pointer rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                    numberOfChildren === n
                      ? 'border-primary bg-primary text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-primary'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cs-payer-income" className="block text-xs font-semibold text-slate-700">
                Paying Parent Monthly Gross Income ($)
              </label>
              <input
                id="cs-payer-income"
                type="number"
                min={0}
                step={100}
                value={payerMonthlyGross}
                onChange={(e) => setPayerMonthlyGross(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="cs-recipient-income" className="block text-xs font-semibold text-slate-700">
                Receiving Parent Monthly Gross Income ($)
              </label>
              <input
                id="cs-recipient-income"
                type="number"
                min={0}
                step={100}
                value={recipientMonthlyGross}
                onChange={(e) => setRecipientMonthlyGross(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700">
              <label htmlFor="cs-overnights">Paying Parent Overnights / Year</label>
              <span className="font-mono text-primary">
                {payerOvernights} nights ({Math.round((payerOvernights / 365) * 100)}%) · {result.custodyLabel}
              </span>
            </div>
            <input
              id="cs-overnights"
              type="range"
              min={0}
              max={183}
              step={1}
              value={payerOvernights}
              onChange={(e) => setPayerOvernights(Number(e.target.value))}
              className="mt-2 w-full accent-primary"
            />
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {[
                { label: '0% (0 nights)', val: 0 },
                { label: '20% (73 nights)', val: 73 },
                { label: '35% (128 nights)', val: 128 },
                { label: '50/50 (183 nights)', val: 183 },
              ].map((preset) => (
                <button
                  key={preset.val}
                  type="button"
                  onClick={() => setPayerOvernights(preset.val)}
                  className="cursor-pointer rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 hover:border-primary hover:text-primary"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="cs-health" className="block text-xs font-semibold text-slate-700">
                Child Health Ins. ($/mo)
              </label>
              <input
                id="cs-health"
                type="number"
                min={0}
                step={25}
                value={healthInsurance}
                onChange={(e) => setHealthInsurance(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cs-childcare" className="block text-xs font-semibold text-slate-700">
                Work Daycare ($/mo)
              </label>
              <input
                id="cs-childcare"
                type="number"
                min={0}
                step={25}
                value={childcare}
                onChange={(e) => setChildcare(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cs-extra" className="block text-xs font-semibold text-slate-700">
                Prior Orders / Other ($)
              </label>
              <input
                id="cs-extra"
                type="number"
                min={0}
                step={25}
                value={payerPriorDeductions}
                onChange={(e) => setPayerPriorDeductions(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="cs-extraordinary" className="block text-xs font-semibold text-slate-700">
              Extraordinary Medical / Educational Expenses ($/mo, optional)
            </label>
            <input
              id="cs-extraordinary"
              type="number"
              min={0}
              step={25}
              value={extraordinary}
              onChange={(e) => setExtraordinary(Math.max(0, Number(e.target.value)))}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Output Summary */}
        <div className="flex flex-col justify-between rounded-2xl border border-primary/20 bg-primary-container/35 p-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <Users className="h-4 w-4" aria-hidden="true" />
              Estimated Monthly Child Support
            </div>
            <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              {money(result.estimatedMonthlySupport)}
              <span className="text-base font-semibold text-slate-500"> / mo</span>
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-600">
              Typical State Range: {money(result.lowMonthlyEstimate)} – {money(result.highMonthlyEstimate)} / mo
              &bull; {money(result.estimatedAnnualSupport)} / yr
            </p>

            <dl className="mt-5 space-y-2.5 border-t border-primary/15 pt-4 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-600">Combined Adjusted Income</dt>
                <dd className="font-bold text-slate-900">{money(result.combinedMonthlyIncome)} / mo</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Parental Income Split</dt>
                <dd className="font-bold text-slate-900">
                  {result.payerIncomeSharePct}% / {result.recipientIncomeSharePct}%
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Base Guideline Obligation</dt>
                <dd className="font-bold text-slate-900">{money(result.baseGuidelineObligation)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Paying Parent Base Share</dt>
                <dd className="font-bold text-slate-900">{money(result.payerBaseShare)}</dd>
              </div>
              {result.overnightCredit > 0 && (
                <div className="flex justify-between text-emerald-800">
                  <dt className="font-medium">Shared-Parenting Credit</dt>
                  <dd className="font-bold">−{money(result.overnightCredit)}</dd>
                </div>
              )}
              {result.payerAddOnShare > 0 && (
                <div className="flex justify-between">
                  <dt className="text-slate-600">Pro-Rated Add-On Expenses</dt>
                  <dd className="font-bold text-slate-900">+{money(result.payerAddOnShare)}</dd>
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
              {copied ? 'Copied!' : 'Copy Worksheet'}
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
    </div>
  );
};

export default ChildSupportEstimator;
