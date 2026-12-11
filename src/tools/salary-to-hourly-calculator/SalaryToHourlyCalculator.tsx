import React, { useMemo, useState } from 'react';
import { Copy, Check, Download, RotateCcw } from 'lucide-react';
import { downloadBlob } from '@/lib/download';
import {
  calculateSalaryBreakdown,
  salaryBreakdownToCsv,
  type PayPeriod,
} from './logic';

const CURRENCIES = [
  { label: 'USD ($)', symbol: '$' },
  { label: 'EUR (€)', symbol: '€' },
  { label: 'GBP (£)', symbol: '£' },
  { label: 'PKR (Rs)', symbol: 'Rs ' },
  { label: 'INR (₹)', symbol: '₹' },
  { label: 'CAD (C$)', symbol: 'C$' },
  { label: 'AUD (A$)', symbol: 'A$' },
  { label: 'AED (AED)', symbol: 'AED ' },
];

const PERIOD_LABELS: { id: PayPeriod; label: string }[] = [
  { id: 'monthly', label: 'Monthly Salary' },
  { id: 'annual', label: 'Annual Salary' },
  { id: 'hourly', label: 'Hourly Wage' },
  { id: 'daily', label: 'Daily Rate' },
  { id: 'weekly', label: 'Weekly Pay' },
  { id: 'biweekly', label: 'Biweekly Pay' },
];

export const SalaryToHourlyCalculator: React.FC = () => {
  const [amount, setAmount] = useState<string>('5000');
  const [period, setPeriod] = useState<PayPeriod>('monthly');
  const [currency, setCurrency] = useState<string>('$');
  const [hoursPerWeek, setHoursPerWeek] = useState<string>('40');
  const [daysPerWeek, setDaysPerWeek] = useState<string>('5');
  const [unpaidWeeksOff, setUnpaidWeeksOff] = useState<string>('0');
  const [overtimeHours, setOvertimeHours] = useState<string>('0');
  const [overtimeMult, setOvertimeMult] = useState<string>('1.5');
  const [taxRate, setTaxRate] = useState<string>('0');
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () =>
      calculateSalaryBreakdown({
        amount: parseFloat(amount) || 0,
        period,
        hoursPerWeek: parseFloat(hoursPerWeek) || 40,
        daysPerWeek: parseFloat(daysPerWeek) || 5,
        paidWeeksPerYear: 52,
        unpaidWeeksOff: parseFloat(unpaidWeeksOff) || 0,
        overtimeHoursPerWeek: parseFloat(overtimeHours) || 0,
        overtimeMultiplier: parseFloat(overtimeMult) || 1.5,
        taxRatePercent: parseFloat(taxRate) || 0,
      }),
    [amount, period, hoursPerWeek, daysPerWeek, unpaidWeeksOff, overtimeHours, overtimeMult, taxRate]
  );

  const fmt = (val: number) =>
    `${currency}${val.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const hasTax = (parseFloat(taxRate) || 0) > 0;

  const handleCopy = async () => {
    const lines = [
      `Salary Breakdown (${result.workingWeeks} working weeks/yr, ${hoursPerWeek} hrs/wk):`,
      `Hourly: ${fmt(result.gross.hourly)}${hasTax ? ` (Net: ${fmt(result.net.hourly)})` : ''}`,
      `Daily: ${fmt(result.gross.daily)}${hasTax ? ` (Net: ${fmt(result.net.daily)})` : ''}`,
      `Weekly: ${fmt(result.gross.weekly)}${hasTax ? ` (Net: ${fmt(result.net.weekly)})` : ''}`,
      `Biweekly: ${fmt(result.gross.biweekly)}${hasTax ? ` (Net: ${fmt(result.net.biweekly)})` : ''}`,
      `Monthly: ${fmt(result.gross.monthly)}${hasTax ? ` (Net: ${fmt(result.net.monthly)})` : ''}`,
      `Annual: ${fmt(result.gross.annual)}${hasTax ? ` (Net: ${fmt(result.net.annual)})` : ''}`,
    ].join('\n');
    await navigator.clipboard.writeText(lines);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadCsv = () => {
    const csv = salaryBreakdownToCsv(result, currency.trim());
    downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'salary-breakdown.csv');
  };

  const handleReset = () => {
    setAmount('5000');
    setPeriod('monthly');
    setHoursPerWeek('40');
    setDaysPerWeek('5');
    setUnpaidWeeksOff('0');
    setOvertimeHours('0');
    setOvertimeMult('1.5');
    setTaxRate('0');
  };

  return (
    <div className="space-y-6">
      {/* Input Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor="sal-amount" className="block text-xs font-bold text-slate-700">
            Pay Amount
          </label>
          <input
            id="sal-amount"
            type="number"
            min="0"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base font-semibold text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div>
          <label htmlFor="sal-period" className="block text-xs font-bold text-slate-700">
            Pay Frequency
          </label>
          <select
            id="sal-period"
            value={period}
            onChange={(e) => setPeriod(e.target.value as PayPeriod)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            {PERIOD_LABELS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="sal-currency" className="block text-xs font-bold text-slate-700">
            Currency
          </label>
          <select
            id="sal-currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            {CURRENCIES.map((c) => (
              <option key={c.label} value={c.symbol}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="sal-hours" className="block text-xs font-bold text-slate-700">
            Hours per Week
          </label>
          <input
            id="sal-hours"
            type="number"
            min="1"
            max="168"
            step="0.5"
            value={hoursPerWeek}
            onChange={(e) => setHoursPerWeek(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="sal-days" className="block text-xs font-bold text-slate-700">
            Workdays per Week
          </label>
          <input
            id="sal-days"
            type="number"
            min="1"
            max="7"
            step="0.5"
            value={daysPerWeek}
            onChange={(e) => setDaysPerWeek(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="sal-unpaid" className="block text-xs font-bold text-slate-700">
            Unpaid Weeks Off / Year
          </label>
          <input
            id="sal-unpaid"
            type="number"
            min="0"
            max="51"
            step="0.5"
            value={unpaidWeeksOff}
            onChange={(e) => setUnpaidWeeksOff(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="sal-ot-hours" className="block text-xs font-bold text-slate-700">
            Overtime Hours / Week (optional)
          </label>
          <input
            id="sal-ot-hours"
            type="number"
            min="0"
            max="80"
            step="0.5"
            value={overtimeHours}
            onChange={(e) => setOvertimeHours(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="sal-ot-mult" className="block text-xs font-bold text-slate-700">
            Overtime Multiplier
          </label>
          <select
            id="sal-ot-mult"
            value={overtimeMult}
            onChange={(e) => setOvertimeMult(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900"
          >
            <option value="1.5">1.5x (Time and a half)</option>
            <option value="2">2.0x (Double time)</option>
            <option value="1.25">1.25x</option>
          </select>
        </div>

        <div>
          <label htmlFor="sal-tax" className="block text-xs font-bold text-slate-700">
            Estimated Tax / Deductions (%)
          </label>
          <input
            id="sal-tax"
            type="number"
            min="0"
            max="80"
            step="0.5"
            value={taxRate}
            onChange={(e) => setTaxRate(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900"
          />
        </div>
      </div>

      {/* Primary KPI Highlights */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-primary/25 bg-primary-container/60 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-primary">Hourly Rate</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{fmt(result.gross.hourly)}</p>
          {hasTax && (
            <p className="mt-0.5 text-xs font-medium text-slate-600">
              Est. Net: {fmt(result.net.hourly)}/hr
            </p>
          )}
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Daily Rate</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{fmt(result.gross.daily)}</p>
          {hasTax && (
            <p className="mt-0.5 text-xs font-medium text-slate-600">
              Est. Net: {fmt(result.net.daily)}/day
            </p>
          )}
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Monthly</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{fmt(result.gross.monthly)}</p>
          {hasTax && (
            <p className="mt-0.5 text-xs font-medium text-slate-600">
              Est. Net: {fmt(result.net.monthly)}/mo
            </p>
          )}
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Annual</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{fmt(result.gross.annual)}</p>
          {hasTax && (
            <p className="mt-0.5 text-xs font-medium text-emerald-800">
              Est. Net: {fmt(result.net.annual)}/yr
            </p>
          )}
        </div>
      </div>

      {/* Full Breakdown Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
          <p className="text-xs font-bold text-slate-700">
            Complete Pay Breakdown ({result.workingWeeks} working weeks &bull;{' '}
            {result.totalAnnualHours.toLocaleString()} hrs/yr)
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Summary'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/70 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-bold">Pay Period</th>
                <th className="px-4 py-2.5 font-bold">Gross Pay</th>
                {hasTax && <th className="px-4 py-2.5 font-bold">Est. Net Take-Home</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                { label: 'Hourly', g: result.gross.hourly, n: result.net.hourly },
                { label: 'Daily', g: result.gross.daily, n: result.net.daily },
                { label: 'Weekly', g: result.gross.weekly, n: result.net.weekly },
                { label: 'Biweekly (26 paychecks/yr)', g: result.gross.biweekly, n: result.net.biweekly },
                { label: 'Semi-Monthly (24 paychecks/yr)', g: result.gross.semiMonthly, n: result.net.semiMonthly },
                { label: 'Monthly (12 months/yr)', g: result.gross.monthly, n: result.net.monthly },
                { label: 'Annual (Full Year)', g: result.gross.annual, n: result.net.annual },
              ].map((row) => (
                <tr key={row.label} className="hover:bg-slate-50/60">
                  <td className="px-4 py-2.5 font-semibold text-slate-800">{row.label}</td>
                  <td className="px-4 py-2.5 font-mono font-bold text-slate-900">{fmt(row.g)}</td>
                  {hasTax && (
                    <td className="px-4 py-2.5 font-mono font-semibold text-emerald-700">
                      {fmt(row.n)}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SalaryToHourlyCalculator;
