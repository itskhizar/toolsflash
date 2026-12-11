import React, { useMemo, useState } from 'react';
import { Copy, Check, ArrowLeftRight } from 'lucide-react';
import { convertDaysToTime, convertTimeToDays } from './logic';

type Mode = 'time-to-days' | 'days-to-time';

export const TimeToDaysConverter: React.FC = () => {
  const [mode, setMode] = useState<Mode>('time-to-days');
  const [hours, setHours] = useState('100');
  const [minutes, setMinutes] = useState('30');
  const [seconds, setSeconds] = useState('0');
  const [daysInput, setDaysInput] = useState('7.5');
  const [workHoursPerDay, setWorkHoursPerDay] = useState('8');
  const [copied, setCopied] = useState(false);

  const timeRes = useMemo(
    () =>
      convertTimeToDays({
        hours: parseFloat(hours) || 0,
        minutes: parseFloat(minutes) || 0,
        seconds: parseFloat(seconds) || 0,
        workHoursPerDay: parseFloat(workHoursPerDay) || 8,
      }),
    [hours, minutes, seconds, workHoursPerDay]
  );

  const daysRes = useMemo(
    () =>
      convertDaysToTime({
        days: parseFloat(daysInput) || 0,
        workHoursPerDay: parseFloat(workHoursPerDay) || 8,
      }),
    [daysInput, workHoursPerDay]
  );

  const handleCopy = async () => {
    const text =
      mode === 'time-to-days'
        ? `${hours}h ${minutes}m ${seconds}s = ${timeRes.decimalDays} days (${timeRes.breakdown.days}d ${timeRes.breakdown.hours}h ${timeRes.breakdown.minutes}m ${timeRes.breakdown.seconds}s) | ${timeRes.workdays} workdays (${workHoursPerDay}h/day)`
        : `${daysInput} days = ${daysRes.totalHours} hours | ${daysRes.totalMinutes.toLocaleString()} minutes | ${daysRes.totalSeconds.toLocaleString()} seconds (${daysRes.breakdown.days}d ${daysRes.breakdown.hours}h ${daysRes.breakdown.minutes}m ${daysRes.breakdown.seconds}s)`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setMode('time-to-days')}
            className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-bold transition ${
              mode === 'time-to-days'
                ? 'bg-primary text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            Time &rarr; Days
          </button>
          <button
            type="button"
            onClick={() => setMode('days-to-time')}
            className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-bold transition ${
              mode === 'days-to-time'
                ? 'bg-primary text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            Days &rarr; Time
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMode((m) => (m === 'time-to-days' ? 'days-to-time' : 'time-to-days'))}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-primary hover:text-primary"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          Swap Direction
        </button>
      </div>

      {mode === 'time-to-days' ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="ttd-hours" className="block text-xs font-bold text-slate-700">
                Hours
              </label>
              <input
                id="ttd-hours"
                type="number"
                min="0"
                step="any"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base font-semibold text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="ttd-minutes" className="block text-xs font-bold text-slate-700">
                Minutes
              </label>
              <input
                id="ttd-minutes"
                type="number"
                min="0"
                step="any"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base font-semibold text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="ttd-seconds" className="block text-xs font-bold text-slate-700">
                Seconds
              </label>
              <input
                id="ttd-seconds"
                type="number"
                min="0"
                step="any"
                value={seconds}
                onChange={(e) => setSeconds(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base font-semibold text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="ttd-workday" className="block text-xs font-bold text-slate-700">
                Hours per Workday
              </label>
              <input
                id="ttd-workday"
                type="number"
                min="1"
                max="24"
                step="0.5"
                value={workHoursPerDay}
                onChange={(e) => setWorkHoursPerDay(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base font-semibold text-slate-900"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-500">Quick presets:</span>
            {[24, 48, 72, 100, 168, 720].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setHours(String(preset));
                  setMinutes('0');
                  setSeconds('0');
                }}
                className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-semibold text-slate-700 hover:border-primary hover:text-primary"
              >
                {preset} hrs
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-primary/25 bg-primary-container/60 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                Calendar Days (24h)
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {timeRes.decimalDays} days
              </p>
              <p className="mt-1 text-xs font-medium text-slate-600">
                {timeRes.breakdown.days}d {timeRes.breakdown.hours}h {timeRes.breakdown.minutes}m{' '}
                {timeRes.breakdown.seconds}s
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                Workdays ({workHoursPerDay}h/day)
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {timeRes.workdays} days
              </p>
              <p className="mt-1 text-xs text-slate-600">Project / shift equivalent</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Weeks &amp; Months
              </p>
              <p className="mt-1 text-xl font-extrabold text-slate-900">{timeRes.weeks} wks</p>
              <p className="mt-1 text-xs text-slate-600">&approx; {timeRes.months} avg months</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Total Units
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {timeRes.totalHours.toLocaleString()} hrs
              </p>
              <p className="mt-0.5 text-xs text-slate-600">
                {timeRes.totalMinutes.toLocaleString()} min &bull;{' '}
                {timeRes.totalSeconds.toLocaleString()} sec
              </p>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="dtt-days" className="block text-xs font-bold text-slate-700">
                Number of Days (decimals supported, e.g. 2.75)
              </label>
              <input
                id="dtt-days"
                type="number"
                min="0"
                step="any"
                value={daysInput}
                onChange={(e) => setDaysInput(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base font-semibold text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="dtt-workday" className="block text-xs font-bold text-slate-700">
                Work Hours per Day
              </label>
              <input
                id="dtt-workday"
                type="number"
                min="1"
                max="24"
                step="0.5"
                value={workHoursPerDay}
                onChange={(e) => setWorkHoursPerDay(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base font-semibold text-slate-900"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-500">Quick presets:</span>
            {[0.5, 1.5, 3, 7, 14, 30, 90, 365].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setDaysInput(String(preset))}
                className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-semibold text-slate-700 hover:border-primary hover:text-primary"
              >
                {preset}d
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-primary/25 bg-primary-container/60 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                Total Hours
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {daysRes.totalHours.toLocaleString()} hrs
              </p>
              <p className="mt-1 text-xs font-medium text-slate-600">
                {daysRes.breakdown.days}d {daysRes.breakdown.hours}h {daysRes.breakdown.minutes}m{' '}
                {daysRes.breakdown.seconds}s
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Total Minutes
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {daysRes.totalMinutes.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-slate-600">Exact minutes</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Total Seconds
              </p>
              <p className="mt-1 text-xl font-extrabold text-slate-900">
                {daysRes.totalSeconds.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {daysRes.totalMilliseconds.toLocaleString()} ms
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                Work Hours ({workHoursPerDay}h/d)
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {daysRes.workHours.toLocaleString()} hrs
              </p>
              <p className="mt-1 text-xs text-slate-600">{daysRes.weeks} calendar weeks</p>
            </div>
          </div>
        </>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-primary hover:text-primary"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied Result!' : 'Copy Result'}
        </button>
      </div>
    </div>
  );
};

export default TimeToDaysConverter;
