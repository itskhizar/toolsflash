import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy } from 'lucide-react';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import {
  addDurationToDate,
  calculateDateDifference,
  type DurationDirection,
  type DurationUnit,
} from './logic';

function todayYmd(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysLocalIso(baseYmd: string, deltaDays: number): string {
  const [y, m, d] = baseYmd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return `${String(dt.getUTCFullYear()).padStart(4, '0')}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

export const DateDifferenceCalculator: React.FC = () => {
  const [tab, setTab] = useState<'diff' | 'add'>('diff');

  // Tab 1: Between two dates
  const [startDate, setStartDate] = useState(todayYmd);
  const [endDate, setEndDate] = useState(() => addDaysLocalIso(todayYmd(), 90));
  const [includeEndDate, setIncludeEndDate] = useState(false);

  // Tab 2: Add / Subtract
  const [baseDate, setBaseDate] = useState(todayYmd);
  const [direction, setDirection] = useState<DurationDirection>('add');
  const [amount, setAmount] = useState(30);
  const [unit, setUnit] = useState<DurationUnit>('days');
  const [copied, setCopied] = useState(false);

  const diffState = useMemo(() => {
    try {
      return {
        data: calculateDateDifference(startDate, endDate, includeEndDate),
        error: null as string | null,
      };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Please select valid dates.',
      };
    }
  }, [startDate, endDate, includeEndDate]);

  const addState = useMemo(() => {
    try {
      return {
        data: addDurationToDate(baseDate, amount, unit, direction),
        error: null as string | null,
      };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Please select a valid date and duration.',
      };
    }
  }, [baseDate, amount, unit, direction]);

  const handleSwapDates = () => {
    setStartDate(endDate);
    setEndDate(startDate);
  };

  const handleCopyResult = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-5">
      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Date calculation mode">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'diff'}
          onClick={() => setTab('diff')}
          className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold ${
            tab === 'diff'
              ? 'bg-blue-600 text-white'
              : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          Between Two Dates
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'add'}
          onClick={() => setTab('add')}
          className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold ${
            tab === 'add'
              ? 'bg-blue-600 text-white'
              : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          Add / Subtract Days
        </button>
      </div>

      {tab === 'diff' ? (
        <div className="space-y-5">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="dd-start" className="block text-xs font-semibold text-slate-700">
                  Start Date
                </label>
                <input
                  id="dd-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label htmlFor="dd-end" className="block text-xs font-semibold text-slate-700">
                  End Date
                </label>
                <input
                  id="dd-end"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={includeEndDate}
                  onChange={(e) => setIncludeEndDate(e.target.checked)}
                  className="h-4 w-4 rounded accent-blue-600"
                />
                Include end date (+1 day)
              </label>

              <button
                type="button"
                onClick={handleSwapDates}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                Swap Dates
              </button>
            </div>
          </div>

          <ErrorMessage message={diffState.error} />

          {diffState.data && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-6 text-center">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Exact Duration Between Dates
                </p>
                <p className="mt-2 font-headline text-3xl font-extrabold text-blue-600 sm:text-4xl">
                  {diffState.data.years} {diffState.data.years === 1 ? 'year' : 'years'},{' '}
                  {diffState.data.months} {diffState.data.months === 1 ? 'month' : 'months'},{' '}
                  {diffState.data.days} {diffState.data.days === 1 ? 'day' : 'days'}
                </p>
                <p className="mt-2 text-xs text-slate-600">
                  {startDate} ({diffState.data.startWeekday}) &rarr; {endDate} (
                  {diffState.data.endWeekday})
                  {diffState.data.isReversed ? ' · End date precedes start date (showing absolute span)' : ''}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {[
                  { label: 'Calendar Days', val: diffState.data.totalDays.toLocaleString() },
                  {
                    label: 'Weeks + Days',
                    val: `${diffState.data.weeks.toLocaleString()}w ${diffState.data.remainingDays}d`,
                  },
                  { label: 'Total Hours', val: diffState.data.totalHours.toLocaleString() },
                  {
                    label: 'Business Days (Mon–Fri)',
                    val: diffState.data.businessDays.toLocaleString(),
                  },
                  { label: 'Weekend Days', val: diffState.data.weekendDays.toLocaleString() },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 text-center"
                  >
                    <p className="font-mono text-lg font-bold text-slate-900">{metric.val}</p>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-500">{metric.label}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <label htmlFor="dd-base" className="block text-xs font-semibold text-slate-700">
                Start Date
              </label>
              <input
                id="dd-base"
                type="date"
                value={baseDate}
                onChange={(e) => setBaseDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
              />
            </div>

            <div>
              <label htmlFor="dd-dir" className="block text-xs font-semibold text-slate-700">
                Operation
              </label>
              <select
                id="dd-dir"
                value={direction}
                onChange={(e) => setDirection(e.target.value as DurationDirection)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
              >
                <option value="add">Add (+)</option>
                <option value="subtract">Subtract (−)</option>
              </select>
            </div>

            <div>
              <label htmlFor="dd-amount" className="block text-xs font-semibold text-slate-700">
                Amount &amp; Unit
              </label>
              <div className="mt-1.5 flex gap-1.5">
                <input
                  id="dd-amount"
                  type="number"
                  min={0}
                  max={100000}
                  value={amount}
                  onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
                  className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-mono text-sm"
                />
                <select
                  aria-label="Duration unit"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as DurationUnit)}
                  className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs font-semibold text-slate-800"
                >
                  <option value="days">Days</option>
                  <option value="weeks">Weeks</option>
                  <option value="months">Months</option>
                  <option value="years">Years</option>
                </select>
              </div>
            </div>
          </div>

          <ErrorMessage message={addState.error} />

          {addState.data && (
            <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-6 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                Resulting Date
              </p>
              <p className="mt-2 font-headline text-3xl font-extrabold text-blue-600 sm:text-4xl">
                {addState.data.weekday}, {addState.data.formattedDate}
              </p>
              <p className="mt-2 font-mono text-xs text-slate-600">
                ISO: {addState.data.resultIso} &middot; Day {addState.data.dayOfYear} of the year
              </p>
              <button
                type="button"
                onClick={() =>
                  handleCopyResult(
                    `${addState.data!.weekday}, ${addState.data!.formattedDate} (${addState.data!.resultIso})`
                  )
                }
                className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copied ? 'Copied' : 'Copy Date'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DateDifferenceCalculator;
