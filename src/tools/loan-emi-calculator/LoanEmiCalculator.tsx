import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { downloadBlob } from '@/lib/download';
import { calculateLoanEmi, scheduleToCsv } from './logic';

const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'USD ($)' },
  { code: 'GBP', symbol: '£', label: 'GBP (£)' },
  { code: 'CAD', symbol: 'C$', label: 'CAD (C$)' },
  { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  { code: 'INR', symbol: '₹', label: 'INR (₹)' },
];

export const LoanEmiCalculator: React.FC = () => {
  const [currency, setCurrency] = useState(CURRENCIES[0]);
  const [principal, setPrincipal] = useState(300000);
  const [rate, setRate] = useState(6.5);
  const [years, setYears] = useState(30);
  const [extraPayment, setExtraPayment] = useState(0);
  const [showSchedule, setShowSchedule] = useState(false);

  const summary = useMemo(
    () =>
      calculateLoanEmi({
        principal,
        annualInterestRate: rate,
        tenureMonths: Math.max(1, Math.round(years * 12)),
        extraMonthlyPayment: extraPayment,
      }),
    [principal, rate, years, extraPayment]
  );

  const money = (val: number) =>
    `${currency.symbol}${val.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const handleCsvDownload = () => {
    const csv = scheduleToCsv(summary.schedule);
    downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'loan-amortization.csv');
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Inputs */}
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Loan Parameters
            </span>
            <select
              aria-label="Currency"
              value={currency.code}
              onChange={(e) => {
                const found = CURRENCIES.find((c) => c.code === e.target.value);
                if (found) setCurrency(found);
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <label htmlFor="loan-principal">Loan Amount ({currency.symbol})</label>
              <span className="font-mono text-blue-600">{money(principal)}</span>
            </div>
            <input
              id="loan-principal"
              type="number"
              min={100}
              step={1000}
              value={principal}
              onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value)))}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
            />
            <input
              type="range"
              min={5000}
              max={1500000}
              step={5000}
              value={Math.min(1500000, principal)}
              onChange={(e) => setPrincipal(Number(e.target.value))}
              className="mt-2 w-full accent-blue-600"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <label htmlFor="loan-rate">Annual Interest Rate (%)</label>
                <span className="font-mono">{rate}%</span>
              </div>
              <input
                id="loan-rate"
                type="number"
                min={0}
                max={40}
                step={0.1}
                value={rate}
                onChange={(e) => setRate(Math.max(0, Number(e.target.value)))}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <label htmlFor="loan-years">Loan Term (Years)</label>
                <span className="font-mono">{years} yrs</span>
              </div>
              <input
                id="loan-years"
                type="number"
                min={1}
                max={40}
                step={1}
                value={years}
                onChange={(e) => setYears(Math.max(1, Math.min(40, Number(e.target.value))))}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="loan-extra" className="block text-xs font-semibold text-slate-700">
              Optional Extra Monthly Principal Payment ({currency.symbol})
            </label>
            <input
              id="loan-extra"
              type="number"
              min={0}
              step={50}
              value={extraPayment}
              onChange={(e) => setExtraPayment(Math.max(0, Number(e.target.value)))}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
            />
          </div>
        </div>

        {/* Summary Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-blue-200 bg-blue-50/70 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Estimated Monthly Payment (EMI)
            </p>
            <p className="mt-1 font-headline text-3xl font-extrabold text-blue-600">
              {money(summary.monthlyEmi)}
            </p>
            {extraPayment > 0 && (
              <p className="mt-1 text-xs font-semibold text-emerald-700">
                With +{money(extraPayment)}/mo: save {money(summary.interestSaved)} &amp; finish{' '}
                {summary.monthsSaved} months early!
              </p>
            )}

            <dl className="mt-5 space-y-2.5 border-t border-blue-200/70 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600">Loan Principal</dt>
                <dd className="font-mono font-semibold text-slate-900">{money(principal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Total Interest</dt>
                <dd className="font-mono font-semibold text-blue-700">
                  {money(summary.totalInterest)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-blue-200/70 pt-2">
                <dt className="font-bold text-slate-900">Total Payable</dt>
                <dd className="font-mono font-bold text-slate-900">{money(summary.totalPayment)}</dd>
              </div>
            </dl>
          </div>

          {/* Principal vs Interest Bar */}
          <div className="mt-5">
            <div className="mb-1.5 flex justify-between text-[11px] font-semibold">
              <span className="text-emerald-700">Principal ({summary.principalRatioPercent}%)</span>
              <span className="text-blue-700">Interest ({summary.interestRatioPercent}%)</span>
            </div>
            <div className="flex h-3 overflow-hidden rounded-full bg-slate-200">
              <div
                className="bg-emerald-600"
                style={{ width: `${summary.principalRatioPercent}%` }}
              />
              <div className="bg-blue-600" style={{ width: `${summary.interestRatioPercent}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Amortization Schedule Toggle + CSV */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setShowSchedule((v) => !v)}
          className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
        >
          {showSchedule
            ? 'Hide Amortization Schedule'
            : `View Amortization Schedule (${summary.actualMonths} months)`}
        </button>
        <button
          type="button"
          onClick={handleCsvDownload}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          <Download className="h-3.5 w-3.5" />
          Download Amortization CSV
        </button>
      </div>

      {showSchedule && (
        <div className="max-h-96 overflow-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
              <tr>
                <th className="px-3 py-2.5">Month</th>
                <th className="px-3 py-2.5">Payment</th>
                <th className="px-3 py-2.5">Principal</th>
                <th className="px-3 py-2.5">Interest</th>
                <th className="px-3 py-2.5">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {summary.schedule.map((row) => (
                <tr key={row.month} className="hover:bg-slate-50">
                  <td className="px-3 py-2 text-slate-600">{row.month}</td>
                  <td className="px-3 py-2">{money(row.payment)}</td>
                  <td className="px-3 py-2 text-emerald-700">{money(row.principalPaid)}</td>
                  <td className="px-3 py-2 text-blue-700">{money(row.interestPaid)}</td>
                  <td className="px-3 py-2 font-semibold">{money(row.remainingBalance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default LoanEmiCalculator;
