import React, { useMemo, useState } from 'react';
import { AlertTriangle, Calculator, Check, Copy, Download } from 'lucide-react';
import { downloadBlob } from '@/lib/download';
import {
  calculateFreelanceTax,
  freelanceTaxToCsv,
  type TaxFilingStatus,
} from './logic';

const money = (n: number) =>
  `$${Math.round(n).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

const STATE_PRESETS = [
  { label: '0% (TX, FL, WA, NV)', rate: 0 },
  { label: '4.5% (CO, IN, NC)', rate: 4.5 },
  { label: '5.5% (Mid Avg)', rate: 5.5 },
  { label: '8.5% (CA, NY, NJ)', rate: 8.5 },
];

export const FreelanceTaxCalculator: React.FC = () => {
  const [grossIncome, setGrossIncome] = useState<number>(85000);
  const [expenses, setExpenses] = useState<number>(12000);
  const [w2Income, setW2Income] = useState<number>(0);
  const [filingStatus, setFilingStatus] = useState<TaxFilingStatus>('single');
  const [stateRate, setStateRate] = useState<number>(5.0);
  const [retirement, setRetirement] = useState<number>(0);
  const [applyQbi, setApplyQbi] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const res = useMemo(
    () =>
      calculateFreelanceTax({
        grossFreelanceIncome: grossIncome,
        businessExpenses: expenses,
        w2Income,
        filingStatus,
        stateTaxRatePct: stateRate,
        retirementContribution: retirement,
        applyQbiDeduction: applyQbi,
      }),
    [grossIncome, expenses, w2Income, filingStatus, stateRate, retirement, applyQbi]
  );

  const handleCopy = async () => {
    const text = [
      `US Freelance / 1099 Tax Estimate (${filingStatus})`,
      `Gross Income: ${money(res.grossFreelanceIncome)} | Expenses: ${money(res.businessExpenses)} | Net Profit: ${money(res.netBusinessProfit)}`,
      `Self-Employment Tax (15.3%): ${money(res.totalSelfEmploymentTax)}`,
      `Federal Income Tax: ${money(res.federalIncomeTax)} | State Tax (${stateRate}%): ${money(res.stateIncomeTax)}`,
      `Total Annual Tax: ${money(res.totalEstimatedTax)} (${res.effectiveTotalTaxPct}% effective)`,
      `Quarterly 1040-ES Payment: ${money(res.quarterlyEstimatedPayment)} / quarter`,
      `Recommended Invoice Set-Aside: ${res.recommendedInvoiceSetAsidePct}%`,
      `Net Annual Take-Home: ${money(res.annualNetTakeHome)} (${money(res.monthlyNetTakeHome)}/mo)`,
      '',
      'Disclaimer: Educational estimate only — NOT tax or CPA advice.',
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
    downloadBlob(
      new Blob([freelanceTaxToCsv(res)], { type: 'text/csv;charset=utf-8' }),
      'freelance-1099-tax-estimate.csv'
    );
  };

  return (
    <div className="space-y-6">
      <div
        role="note"
        className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950"
      >
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p>
          <strong>Educational Estimate Only (Not Tax or CPA Advice):</strong> This calculator models
          standard US Schedule SE and federal income tax formulas to help freelancers plan quarterly
          cash flow. Verify binding quarterly taxes with IRS Form 1040-ES or a licensed CPA.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Inputs */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ft-gross" className="block text-xs font-semibold text-slate-700">
                Annual Gross 1099 Income ($)
              </label>
              <input
                id="ft-gross"
                type="number"
                min={0}
                step={1000}
                value={grossIncome}
                onChange={(e) => setGrossIncome(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="ft-expenses" className="block text-xs font-semibold text-slate-700">
                Business Deductions / Expenses ($)
              </label>
              <input
                id="ft-expenses"
                type="number"
                min={0}
                step={500}
                value={expenses}
                onChange={(e) => setExpenses(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ft-status" className="block text-xs font-semibold text-slate-700">
                Federal Filing Status
              </label>
              <select
                id="ft-status"
                value={filingStatus}
                onChange={(e) => setFilingStatus(e.target.value as TaxFilingStatus)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="single">Single</option>
                <option value="married-joint">Married Filing Jointly</option>
                <option value="head-of-household">Head of Household</option>
              </select>
            </div>

            <div>
              <label htmlFor="ft-w2" className="block text-xs font-semibold text-slate-700">
                Other W-2 Day-Job Wages ($, optional)
              </label>
              <input
                id="ft-w2"
                type="number"
                min={0}
                step={1000}
                value={w2Income}
                onChange={(e) => setW2Income(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ft-state" className="block text-xs font-semibold text-slate-700">
                Effective State Income Tax Rate (%)
              </label>
              <input
                id="ft-state"
                type="number"
                min={0}
                max={15}
                step={0.25}
                value={stateRate}
                onChange={(e) => setStateRate(Math.max(0, Math.min(15, Number(e.target.value))))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {STATE_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setStateRate(p.rate)}
                    className="cursor-pointer rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 hover:border-primary hover:text-primary"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="ft-retirement" className="block text-xs font-semibold text-slate-700">
                Solo 401(k) / SEP-IRA Deduction ($)
              </label>
              <input
                id="ft-retirement"
                type="number"
                min={0}
                step={500}
                value={retirement}
                onChange={(e) => setRetirement(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={applyQbi}
              onChange={(e) => setApplyQbi(e.target.checked)}
              className="h-4 w-4 rounded accent-primary"
            />
            Apply Section 199A QBI 20% Qualified Business Income Deduction
          </label>
        </div>

        {/* Summary Output */}
        <div className="flex flex-col justify-between rounded-2xl border border-primary/20 bg-primary-container/35 p-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <Calculator className="h-4 w-4" aria-hidden="true" />
              Quarterly 1040-ES Estimate
            </div>
            <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              {money(res.quarterlyEstimatedPayment)}
              <span className="text-base font-semibold text-slate-500"> / qtr</span>
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-700">
              Set aside <strong className="text-primary">{res.recommendedInvoiceSetAsidePct}%</strong> of
              every client invoice &bull; {res.effectiveTotalTaxPct}% effective rate
            </p>

            <dl className="mt-4 space-y-2 border-t border-primary/15 pt-4 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-600">Net Self-Employment Profit</dt>
                <dd className="font-bold text-slate-900">{money(res.netBusinessProfit)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Self-Employment Tax (15.3%)</dt>
                <dd className="font-bold text-slate-900">{money(res.totalSelfEmploymentTax)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Est. Federal Income Tax</dt>
                <dd className="font-bold text-slate-900">{money(res.federalIncomeTax)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Est. State Tax ({stateRate}%)</dt>
                <dd className="font-bold text-slate-900">{money(res.stateIncomeTax)}</dd>
              </div>
              <div className="flex justify-between border-t border-primary/15 pt-2">
                <dt className="font-bold text-slate-800">Total Estimated Annual Tax</dt>
                <dd className="font-extrabold text-primary">{money(res.totalEstimatedTax)}</dd>
              </div>
              <div className="flex justify-between rounded-lg bg-emerald-50 px-2.5 py-1.5 text-emerald-900">
                <dt className="font-semibold">Est. Net Take-Home</dt>
                <dd className="font-extrabold">
                  {money(res.annualNetTakeHome)}/yr ({money(res.monthlyNetTakeHome)}/mo)
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 flex gap-2">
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
    </div>
  );
};

export default FreelanceTaxCalculator;
