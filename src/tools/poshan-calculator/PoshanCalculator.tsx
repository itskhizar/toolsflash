import React, { useMemo, useState } from 'react';
import {
  assessPoshanGrowth,
  calculateAgeInMonths,
  type ChildGender,
  type GrowthStatusLevel,
} from './logic';

function levelBadgeClass(level: GrowthStatusLevel): string {
  switch (level) {
    case 'severe':
      return 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200';
    case 'moderate':
      return 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200';
    case 'high':
      return 'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-700 dark:bg-sky-950/50 dark:text-sky-200';
    default:
      return 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200';
  }
}

function defaultDobTwoYearsAgo(): string {
  const d = new Date();
  d.setMonth(d.getMonth() - 24);
  return d.toISOString().slice(0, 10);
}

export const PoshanCalculator: React.FC = () => {
  const [gender, setGender] = useState<ChildGender>('boy');
  const [ageMode, setAgeMode] = useState<'months' | 'dob'>('months');
  const [ageMonthsInput, setAgeMonthsInput] = useState<number>(24);
  const [dobInput, setDobInput] = useState<string>(defaultDobTwoYearsAgo);
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [weightKg, setWeightKg] = useState<number>(12.1);
  const [heightCm, setHeightCm] = useState<number>(87.0);
  const [weightLbs, setWeightLbs] = useState<number>(26.7);
  const [heightIn, setHeightIn] = useState<number>(34.3);
  const [muacInput, setMuacInput] = useState<string>('14.2');
  const [copied, setCopied] = useState(false);

  const effectiveAgeMonths = useMemo(() => {
    if (ageMode === 'dob') {
      return Math.max(0, Math.min(60, calculateAgeInMonths(dobInput)));
    }
    return Math.max(0, Math.min(60, Number.isFinite(ageMonthsInput) ? ageMonthsInput : 0));
  }, [ageMode, dobInput, ageMonthsInput]);

  const effectiveWeightKg = unit === 'metric' ? weightKg : Math.round(weightLbs * 0.45359237 * 100) / 100;
  const effectiveHeightCm = unit === 'metric' ? heightCm : Math.round(heightIn * 2.54 * 10) / 10;

  const parsedMuac = useMemo(() => {
    const trimmed = muacInput.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isFinite(n) && n > 0 ? n : null;
  }, [muacInput]);

  const assessment = useMemo(
    () =>
      assessPoshanGrowth({
        gender,
        ageMonths: effectiveAgeMonths,
        weightKg: effectiveWeightKg,
        heightCm: effectiveHeightCm,
        muacCm: parsedMuac,
      }),
    [gender, effectiveAgeMonths, effectiveWeightKg, effectiveHeightCm, parsedMuac]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(assessment.summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const metrics = [assessment.whz, assessment.waz, assessment.haz, assessment.baz];

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(
            [
              { id: 'boy', label: 'Boy (0–60 mo)' },
              { id: 'girl', label: 'Girl (0–60 mo)' },
            ] as const
          ).map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGender(g.id)}
              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition ${
                gender === g.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {(
            [
              { id: 'metric', label: 'Metric (kg, cm)' },
              { id: 'imperial', label: 'Imperial (lbs, in)' },
            ] as const
          ).map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => setUnit(u.id)}
              className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                unit === u.id
                  ? 'bg-slate-900 text-white dark:bg-slate-200 dark:text-slate-900'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {u.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Inputs */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Child Measurements
            </span>
            <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setAgeMode('months')}
                className={`cursor-pointer rounded-md px-2.5 py-1 ${
                  ageMode === 'months' ? 'bg-blue-600 text-white' : 'text-slate-600'
                }`}
              >
                Months
              </button>
              <button
                type="button"
                onClick={() => setAgeMode('dob')}
                className={`cursor-pointer rounded-md px-2.5 py-1 ${
                  ageMode === 'dob' ? 'bg-blue-600 text-white' : 'text-slate-600'
                }`}
              >
                Date of Birth
              </button>
            </div>
          </div>

          {ageMode === 'months' ? (
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="poshan-age-months" className="text-xs font-semibold text-slate-700">
                  Age in Months (0–60)
                </label>
                <span className="font-mono text-xs font-semibold text-blue-600">
                  {effectiveAgeMonths} mo ({Math.floor(effectiveAgeMonths / 12)}y{' '}
                  {Math.round(effectiveAgeMonths % 12)}m)
                </span>
              </div>
              <input
                id="poshan-age-months"
                type="number"
                min={0}
                max={60}
                step={0.5}
                value={ageMonthsInput}
                onChange={(e) => setAgeMonthsInput(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
              />
              <input
                type="range"
                aria-label="Child age in months slider"
                min={0}
                max={60}
                step={1}
                value={Math.round(effectiveAgeMonths)}
                onChange={(e) => setAgeMonthsInput(Number(e.target.value))}
                className="mt-2 w-full accent-rose-600"
              />
            </div>
          ) : (
            <div>
              <label htmlFor="poshan-dob" className="block text-xs font-semibold text-slate-700">
                Child Date of Birth (0–5 years)
              </label>
              <input
                id="poshan-dob"
                type="date"
                value={dobInput}
                onChange={(e) => setDobInput(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Calculated age: <strong className="font-mono">{effectiveAgeMonths} months</strong>
              </p>
            </div>
          )}

          {unit === 'metric' ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="poshan-weight-kg" className="block text-xs font-semibold text-slate-700">
                  Weight (kg)
                </label>
                <input
                  id="poshan-weight-kg"
                  type="number"
                  min={1.5}
                  max={35}
                  step={0.1}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label htmlFor="poshan-height-cm" className="block text-xs font-semibold text-slate-700">
                  {effectiveAgeMonths < 24 ? 'Length (cm)' : 'Height (cm)'}
                </label>
                <input
                  id="poshan-height-cm"
                  type="number"
                  min={45}
                  max={125}
                  step={0.5}
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="poshan-weight-lbs" className="block text-xs font-semibold text-slate-700">
                  Weight (lbs)
                </label>
                <input
                  id="poshan-weight-lbs"
                  type="number"
                  min={3.5}
                  max={75}
                  step={0.2}
                  value={weightLbs}
                  onChange={(e) => setWeightLbs(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label htmlFor="poshan-height-in" className="block text-xs font-semibold text-slate-700">
                  {effectiveAgeMonths < 24 ? 'Length (in)' : 'Height (in)'}
                </label>
                <input
                  id="poshan-height-in"
                  type="number"
                  min={18}
                  max={49}
                  step={0.2}
                  value={heightIn}
                  onChange={(e) => setHeightIn(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="poshan-muac" className="block text-xs font-semibold text-slate-700">
              MUAC in cm <span className="font-normal text-slate-500">(Optional, 6–59 months)</span>
            </label>
            <input
              id="poshan-muac"
              type="number"
              min={8}
              max={25}
              step={0.1}
              placeholder="e.g. 13.5"
              value={muacInput}
              onChange={(e) => setMuacInput(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              WHO cut-offs: &lt;11.5 cm = SAM · 11.5–12.4 cm = MAM · &ge;12.5 cm = Normal
            </p>
          </div>
        </div>

        {/* WHO Growth Assessment Dashboard */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Overall WHO Growth Screening
                </p>
                <p className="mt-1 font-headline text-xl font-bold text-slate-900">
                  {assessment.overallStatus}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Child BMI: <strong className="font-mono">{assessment.bmi} kg/m²</strong> · WHO
                  Median for {assessment.ageMonths} mo:{' '}
                  <strong className="font-mono">{assessment.waz.medianReference} kg</strong> /{' '}
                  <strong className="font-mono">{assessment.haz.medianReference} cm</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="cursor-pointer rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                {copied ? 'Copied Report ✓' : 'Copy Summary'}
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {metrics.map((m) => {
                const pct = Math.max(4, Math.min(96, ((m.zScore + 4) / 8) * 100));
                return (
                  <div
                    key={m.key}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                          {m.shortLabel}
                        </p>
                        <p className="text-xs font-semibold text-slate-800">{m.label}</p>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${levelBadgeClass(m.level)}`}
                      >
                        {m.status}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-baseline justify-between font-mono text-xs">
                      <span className="text-base font-extrabold text-slate-900">
                        {m.zScore > 0 ? `+${m.zScore}` : m.zScore} SD
                      </span>
                      <span className="text-slate-600">
                        {m.percentile}th pct · Median {m.medianReference} {m.unit}
                      </span>
                    </div>

                    <div className="relative mt-2 h-2 w-full overflow-hidden rounded-full bg-gradient-to-r from-rose-500 via-amber-400 via-25% via-emerald-500 via-55% to-sky-500">
                      <div
                        className="absolute top-0 h-full w-1.5 -translate-x-1/2 rounded-full bg-slate-900 ring-2 ring-white"
                        style={{ left: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-1 flex justify-between font-mono text-[9px] text-slate-500">
                      <span>-4</span>
                      <span>-3 (SAM)</span>
                      <span>-2 (MAM)</span>
                      <span>0</span>
                      <span>+2</span>
                      <span>+4</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {assessment.muac && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs">
                <div>
                  <span className="font-semibold text-slate-800">
                    MUAC Screening ({assessment.muac.cm} cm):
                  </span>{' '}
                  <span className="text-slate-600">{assessment.muac.note}</span>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${levelBadgeClass(assessment.muac.level)}`}
                >
                  {assessment.muac.status}
                </span>
              </div>
            )}
          </div>

          <p className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
            <strong>Screening Disclaimer:</strong> Calculations use World Health Organization (WHO
            2006) LMS Child Growth Standards for educational and growth-monitoring reference. If a
            child screens in the SAM (red) or MAM (amber) zone, consult a pediatrician, local
            Anganwadi supervisor, or Nutrition Rehabilitation Centre (NRC) promptly.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PoshanCalculator;
