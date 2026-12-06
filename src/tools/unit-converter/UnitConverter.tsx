import React, { useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { convertUnit, UNIT_CATEGORIES, type UnitCategoryId } from './logic';

function formatUnitVal(n: number): string {
  if (!Number.isFinite(n)) return '—';
  if (Math.abs(n) !== 0 && (Math.abs(n) < 0.0001 || Math.abs(n) >= 1e10)) {
    return n.toExponential(4);
  }
  return Number(n.toFixed(6)).toLocaleString('en-US', { maximumFractionDigits: 6 });
}

export const UnitConverter: React.FC = () => {
  const [category, setCategory] = useState<UnitCategoryId>('length');
  const [value, setValue] = useState('10');
  const [fromId, setFromId] = useState(UNIT_CATEGORIES.length.defaultFrom);
  const [toId, setToId] = useState(UNIT_CATEGORIES.length.defaultTo);

  const catConfig = UNIT_CATEGORIES[category];
  const numVal = Number(value) || 0;

  const converted = useMemo(
    () => convertUnit(numVal, category, fromId, toId),
    [numVal, category, fromId, toId]
  );

  const handleCategoryChange = (nextCat: UnitCategoryId) => {
    setCategory(nextCat);
    setFromId(UNIT_CATEGORIES[nextCat].defaultFrom);
    setToId(UNIT_CATEGORIES[nextCat].defaultTo);
  };

  const toUnit = catConfig.units.find((u) => u.id === toId);
  const fromUnit = catConfig.units.find((u) => u.id === fromId);

  return (
    <div className="space-y-6">
      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(UNIT_CATEGORIES) as UnitCategoryId[]).map((catKey) => (
          <button
            key={catKey}
            type="button"
            onClick={() => handleCategoryChange(catKey)}
            className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
              category === catKey
                ? 'bg-blue-600 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {UNIT_CATEGORIES[catKey].name}
          </button>
        ))}
      </div>

      {/* Converter Inputs */}
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 md:grid-cols-[1fr_1fr_auto_1fr]">
        <div>
          <label htmlFor="unit-val" className="block text-xs font-semibold text-slate-700">
            Value
          </label>
          <input
            id="unit-val"
            type="number"
            step="any"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
          />
        </div>

        <div>
          <label htmlFor="unit-from" className="block text-xs font-semibold text-slate-700">
            From
          </label>
          <select
            id="unit-from"
            value={fromId}
            onChange={(e) => setFromId(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            {catConfig.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label} ({u.symbol})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end justify-center">
          <button
            type="button"
            onClick={() => {
              setFromId(toId);
              setToId(fromId);
            }}
            aria-label="Swap units"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-blue-50 hover:text-blue-600"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
        </div>

        <div>
          <label htmlFor="unit-to" className="block text-xs font-semibold text-slate-700">
            To
          </label>
          <select
            id="unit-to"
            value={toId}
            onChange={(e) => setToId(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            {catConfig.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label} ({u.symbol})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Highlight Result */}
      <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-6 text-center">
        <p className="text-xs font-semibold text-slate-600">
          {formatUnitVal(numVal)} {fromUnit?.label} =
        </p>
        <p className="mt-1 font-headline text-3xl font-extrabold text-blue-600 sm:text-4xl">
          {formatUnitVal(converted)} {toUnit?.symbol}
        </p>
      </div>

      {/* All Units Comparison */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-600">
          All {catConfig.name} Equivalents
        </h3>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {catConfig.units.map((u) => (
            <div
              key={u.id}
              className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2"
            >
              <p className="text-[11px] font-semibold text-slate-500">{u.label}</p>
              <p className="mt-0.5 font-mono text-sm font-bold text-slate-900">
                {formatUnitVal(convertUnit(numVal, category, fromId, u.id))} {u.symbol}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UnitConverter;
