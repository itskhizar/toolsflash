import React, { useMemo, useState } from 'react';
import { calculateBmiMetric, imperialToMetric } from './logic';

export const BmiCalculator: React.FC = () => {
  const [unit, setUnit] = useState<'imperial' | 'metric'>('imperial');
  const [feet, setFeet] = useState(5);
  const [inches, setInches] = useState(9);
  const [lbs, setLbs] = useState(160);
  const [cm, setCm] = useState(175);
  const [kg, setKg] = useState(72);

  const result = useMemo(() => {
    if (unit === 'imperial') {
      const m = imperialToMetric(feet, inches, lbs);
      return calculateBmiMetric(m.weightKg, m.heightCm);
    }
    return calculateBmiMetric(kg, cm);
  }, [unit, feet, inches, lbs, cm, kg]);

  const markerPercent = Math.max(2, Math.min(98, ((result.bmi - 12) / (40 - 12)) * 100));

  const categoryColor =
    result.category === 'Normal Weight'
      ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
      : result.category === 'Underweight'
        ? 'text-blue-700 bg-blue-50 border-blue-200'
        : result.category === 'Overweight'
          ? 'text-amber-800 bg-amber-50 border-amber-200'
          : 'text-rose-700 bg-rose-50 border-rose-200';

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {(
          [
            { id: 'imperial', label: 'US Imperial (ft/in, lbs)' },
            { id: 'metric', label: 'Metric (cm, kg)' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setUnit(tab.id)}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold ${
              unit === tab.id
                ? 'bg-blue-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
          {unit === 'imperial' ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Height (Feet)</label>
                  <input
                    type="number"
                    min={2}
                    max={8}
                    value={feet}
                    onChange={(e) => setFeet(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Height (Inches)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={11}
                    value={inches}
                    onChange={(e) => setInches(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Weight (lbs)</label>
                <input
                  type="number"
                  min={20}
                  max={700}
                  value={lbs}
                  onChange={(e) => setLbs(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Height (cm)</label>
                <input
                  type="number"
                  min={60}
                  max={250}
                  value={cm}
                  onChange={(e) => setCm(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Weight (kg)</label>
                <input
                  type="number"
                  min={15}
                  max={350}
                  value={kg}
                  onChange={(e) => setKg(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
                />
              </div>
            </>
          )}
        </div>

        {/* BMI Result */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Your BMI Score
              </p>
              <p className="mt-1 font-headline text-4xl font-extrabold text-slate-900">
                {result.bmi}
              </p>
            </div>
            <span className={`rounded-full border px-3 py-1 text-xs font-bold ${categoryColor}`}>
              {result.category}
            </span>
          </div>

          {/* Visual Gauge */}
          <div className="mt-5">
            <div className="relative h-3 w-full overflow-hidden rounded-full bg-gradient-to-r from-sky-400 via-emerald-500 via-55% to-rose-600">
              <div
                className="absolute top-0 h-full w-1.5 -translate-x-1/2 rounded-full bg-slate-900 ring-2 ring-white"
                style={{ left: `${markerPercent}%` }}
              />
            </div>
            <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-500">
              <span>12</span>
              <span>18.5</span>
              <span>25</span>
              <span>30</span>
              <span>40</span>
            </div>
          </div>

          <dl className="mt-5 space-y-1.5 border-t border-slate-100 pt-3 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-600">Healthy Weight Range</dt>
              <dd className="font-mono font-semibold text-slate-900">
                {unit === 'imperial'
                  ? `${result.healthyMinLbs} – ${result.healthyMaxLbs} lbs`
                  : `${result.healthyMinKg} – ${result.healthyMaxKg} kg`}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">BMI Prime (Ideal = 1.0)</dt>
              <dd className="font-mono font-semibold text-slate-900">{result.bmiPrime}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
};

export default BmiCalculator;
