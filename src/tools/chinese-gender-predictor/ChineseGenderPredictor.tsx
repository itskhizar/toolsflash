import React, { useMemo, useState } from 'react';
import {
  CHART_AGES,
  CHINESE_GENDER_CHART,
  estimateConceptionFromDueDate,
  estimateConceptionFromLmp,
  LUNAR_MONTH_LABELS,
  predictChineseGender,
} from './logic';

type InputMode = 'conception' | 'dueDate' | 'lmp';

export const ChineseGenderPredictor: React.FC = () => {
  const [motherDob, setMotherDob] = useState('1995-03-15');
  const [mode, setMode] = useState<InputMode>('conception');
  const [conceptionDate, setConceptionDate] = useState('2026-09-15');
  const [dueDate, setDueDate] = useState('2027-06-08');
  const [lmpDate, setLmpDate] = useState('2026-09-01');
  const [selectedCell, setSelectedCell] = useState<{ age: number; month: number } | null>(null);

  const effectiveConceptionIso = useMemo(() => {
    if (mode === 'dueDate') return estimateConceptionFromDueDate(dueDate);
    if (mode === 'lmp') return estimateConceptionFromLmp(lmpDate);
    return conceptionDate;
  }, [mode, conceptionDate, dueDate, lmpDate]);

  const result = useMemo(
    () => predictChineseGender(motherDob, effectiveConceptionIso),
    [motherDob, effectiveConceptionIso]
  );

  const activeAge = selectedCell?.age ?? result.clampedLunarAge;
  const activeMonth = selectedCell?.month ?? result.lunarConceptionMonth;
  const activePrediction =
    selectedCell !== null
      ? CHINESE_GENDER_CHART[selectedCell.age]?.[selectedCell.month - 1] === 'B'
        ? 'Boy'
        : 'Girl'
      : result.prediction;

  const isBoy = activePrediction === 'Boy';

  return (
    <div className="space-y-6">
      {/* Input Mode Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'conception', label: 'By Conception Date' },
            { id: 'dueDate', label: 'By Due Date (EDD)' },
            { id: 'lmp', label: 'By Last Period (LMP)' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setMode(tab.id);
              setSelectedCell(null);
            }}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition ${
              mode === tab.id
                ? 'bg-blue-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Calculator Split */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
          <div>
            <label htmlFor="cgp-dob" className="block text-xs font-semibold text-slate-700">
              Mother&rsquo;s Date of Birth (Gregorian)
            </label>
            <input
              id="cgp-dob"
              type="date"
              value={motherDob}
              min="1965-01-01"
              max="2015-12-31"
              onChange={(e) => {
                setMotherDob(e.target.value);
                setSelectedCell(null);
              }}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-mono text-sm"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Lunar birth year: <strong className="font-mono">{result.birthLunar.lunarYear}</strong>{' '}
              (Month {result.birthLunar.lunarMonth}, Day {result.birthLunar.lunarDay})
            </p>
          </div>

          {mode === 'conception' && (
            <div>
              <label htmlFor="cgp-conception" className="block text-xs font-semibold text-slate-700">
                Estimated Conception Date
              </label>
              <input
                id="cgp-conception"
                type="date"
                value={conceptionDate}
                min="2015-01-01"
                max="2035-12-31"
                onChange={(e) => {
                  setConceptionDate(e.target.value);
                  setSelectedCell(null);
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-mono text-sm"
              />
            </div>
          )}

          {mode === 'dueDate' && (
            <div>
              <label htmlFor="cgp-due" className="block text-xs font-semibold text-slate-700">
                Expected Due Date (EDD)
              </label>
              <input
                id="cgp-due"
                type="date"
                value={dueDate}
                min="2016-01-01"
                max="2035-12-31"
                onChange={(e) => {
                  setDueDate(e.target.value);
                  setSelectedCell(null);
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-mono text-sm"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Estimated conception (EDD &minus; 266 days):{' '}
                <strong className="font-mono">{effectiveConceptionIso}</strong>
              </p>
            </div>
          )}

          {mode === 'lmp' && (
            <div>
              <label htmlFor="cgp-lmp" className="block text-xs font-semibold text-slate-700">
                First Day of Last Menstrual Period (LMP)
              </label>
              <input
                id="cgp-lmp"
                type="date"
                value={lmpDate}
                min="2015-01-01"
                max="2035-12-31"
                onChange={(e) => {
                  setLmpDate(e.target.value);
                  setSelectedCell(null);
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-mono text-sm"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Estimated conception (LMP + 14 days):{' '}
                <strong className="font-mono">{effectiveConceptionIso}</strong>
              </p>
            </div>
          )}

          {result.outOfChartRange && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Calculated lunar age ({result.lunarAge}) is outside the traditional 18–45 chart range;
              showing nearest boundary age ({result.clampedLunarAge}).
            </p>
          )}
        </div>

        {/* Prediction Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {selectedCell ? 'Selected Chart Cell' : 'Traditional Lunar Chart Prediction'}
              </p>
              <p
                className={`mt-1 font-headline text-4xl font-extrabold ${
                  isBoy ? 'text-sky-600 dark:text-sky-400' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {activePrediction === 'Boy' ? 'Baby Boy' : 'Baby Girl'}
              </p>
            </div>
            <span
              className={`rounded-full border px-3.5 py-1 text-xs font-bold ${
                isBoy
                  ? 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
                  : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
              }`}
            >
              {isBoy ? '♂ Boy' : '♀ Girl'}
            </span>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs">
            <div className="rounded-xl bg-slate-50/80 p-3">
              <dt className="text-slate-500">Chinese Lunar Age</dt>
              <dd className="mt-0.5 font-mono text-lg font-bold text-slate-900">
                {activeAge} yrs
              </dd>
              {!selectedCell && (
                <p className="text-[11px] text-slate-500">Western age: {result.westernAge}</p>
              )}
            </div>
            <div className="rounded-xl bg-slate-50/80 p-3">
              <dt className="text-slate-500">Lunar Conception Month</dt>
              <dd className="mt-0.5 font-mono text-lg font-bold text-slate-900">
                Month {activeMonth}
              </dd>
              {!selectedCell && (
                <p className="text-[11px] text-slate-500">
                  Lunar year {result.conceptionLunar.lunarYear}
                  {result.conceptionLunar.isLeapMonth ? ' (Leap)' : ''}
                </p>
              )}
            </div>
          </dl>

          {selectedCell && (
            <button
              type="button"
              onClick={() => setSelectedCell(null)}
              className="mt-3 self-start cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
            >
              Reset to my entered dates &rarr;
            </button>
          )}
        </div>
      </div>

      {/* Interactive 18–45 Chinese Gender Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-base font-bold text-slate-900">
              Interactive Chinese Gender Chart (Lunar Ages 18–45)
            </h2>
            <p className="text-xs text-slate-500">
              Highlighted row: Lunar Age <strong>{activeAge}</strong> · Column:{' '}
              <strong>Month {activeMonth}</strong>. Click any cell to explore.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-300">
              <span className="h-3 w-3 rounded bg-sky-100 ring-1 ring-sky-300" /> B = Boy
            </span>
            <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-300">
              <span className="h-3 w-3 rounded bg-rose-100 ring-1 ring-rose-300" /> G = Girl
            </span>
          </div>
        </div>

        <div className="max-h-96 overflow-auto rounded-xl border border-slate-200">
          <table className="w-full border-collapse text-center text-xs">
            <thead className="sticky top-0 z-10 bg-slate-100 text-slate-700">
              <tr>
                <th className="border-b border-r border-slate-200 px-2.5 py-2 font-bold">Age</th>
                {LUNAR_MONTH_LABELS.map((label, idx) => (
                  <th
                    key={label}
                    className={`border-b border-slate-200 px-2 py-2 font-semibold ${
                      activeMonth === idx + 1 ? 'bg-blue-600 text-white' : ''
                    }`}
                  >
                    M{idx + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CHART_AGES.map((age) => {
                const row = CHINESE_GENDER_CHART[age];
                const isRowActive = activeAge === age;
                return (
                  <tr
                    key={age}
                    className={isRowActive ? 'bg-amber-50/70 dark:bg-amber-950/25' : ''}
                  >
                    <th
                      className={`border-b border-r border-slate-200 px-2.5 py-1.5 font-mono font-bold ${
                        isRowActive ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-700'
                      }`}
                    >
                      {age}
                    </th>
                    {row.map((code, idx) => {
                      const monthNum = idx + 1;
                      const isMatch = isRowActive && activeMonth === monthNum;
                      const cellBoy = code === 'B';
                      return (
                        <td
                          key={`${age}-${monthNum}`}
                          className="border-b border-slate-100 p-1"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedCell({ age, month: monthNum })}
                            title={`Lunar Age ${age}, Lunar Month ${monthNum}: ${cellBoy ? 'Boy' : 'Girl'}`}
                            className={`w-full cursor-pointer rounded-md py-1 font-mono text-[11px] font-bold transition ${
                              isMatch
                                ? cellBoy
                                  ? 'bg-sky-600 text-white ring-2 ring-slate-900 dark:ring-white'
                                  : 'bg-rose-600 text-white ring-2 ring-slate-900 dark:ring-white'
                                : cellBoy
                                  ? 'bg-sky-50 text-sky-700 hover:bg-sky-100 dark:bg-sky-950/40 dark:text-sky-300'
                                  : 'bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300'
                            }`}
                          >
                            {code}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
        <strong>For Entertainment &amp; Cultural Interest Only:</strong> The traditional Chinese
        gender calendar has no scientific proof and yields roughly 50% accuracy in clinical studies.
        Consult an OB-GYN or prenatal screening (NIPT / anatomy ultrasound) for medical
        confirmation.
      </p>
    </div>
  );
};

export default ChineseGenderPredictor;
