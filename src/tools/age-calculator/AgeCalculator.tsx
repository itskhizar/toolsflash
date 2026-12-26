import React, { useMemo, useState } from 'react';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { calculateAge } from './logic';

function todayYmd(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const AgeCalculator: React.FC = () => {
  const [dob, setDob] = useState('1996-05-15');
  const [target, setTarget] = useState(todayYmd);

  const computed = useMemo(() => {
    try {
      return { data: calculateAge(dob, target), error: null as string | null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Invalid dates selected.',
      };
    }
  }, [dob, target]);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
        <div>
          <label htmlFor="age-dob" className="block text-xs font-semibold text-slate-700">
            Date of Birth
          </label>
          <input
            id="age-dob"
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
          />
        </div>

        <div>
          <label htmlFor="age-target" className="block text-xs font-semibold text-slate-700">
            Calculate Age On Date
          </label>
          <input
            id="age-target"
            type="date"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
          />
        </div>
      </div>

      <ErrorMessage message={computed.error} />

      {computed.data && (
        <div className="space-y-5">
          {/* Headline Age */}
          <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Exact Chronological Age
            </p>
            <p className="mt-2 font-headline text-3xl font-extrabold text-blue-600 sm:text-4xl">
              {computed.data.years} years, {computed.data.months} months, {computed.data.days} days
            </p>
            <p className="mt-2 text-xs text-slate-600">
              Born on a <strong>{computed.data.bornWeekday}</strong> &middot; Next birthday in{' '}
              <strong>{computed.data.daysUntilNextBirthday} days</strong> ({computed.data.nextBirthdayWeekday})
            </p>
          </div>

          {/* Lifetime Stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Total Months', val: computed.data.totalMonths.toLocaleString() },
              { label: 'Total Weeks', val: computed.data.totalWeeks.toLocaleString() },
              { label: 'Total Days', val: computed.data.totalDays.toLocaleString() },
              { label: 'Total Hours', val: computed.data.totalHours.toLocaleString() },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 bg-white p-4 text-center"
              >
                <p className="font-mono text-lg font-bold text-slate-900">{item.val}</p>
                <p className="mt-0.5 text-xs text-slate-500">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AgeCalculator;
