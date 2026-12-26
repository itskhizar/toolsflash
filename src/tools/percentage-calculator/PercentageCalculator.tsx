import React, { useState } from 'react';
import { applyPercentDelta, fmtNum, percentChange, percentOf, whatPercentOf } from './logic';

export const PercentageCalculator: React.FC = () => {
  // 1. What is X% of Y?
  const [p1, setP1] = useState('15');
  const [v1, setV1] = useState('250');

  // 2. X is what % of Y?
  const [part2, setPart2] = useState('45');
  const [whole2, setWhole2] = useState('180');

  // 3. % Change from X to Y
  const [from3, setFrom3] = useState('120');
  const [to3, setTo3] = useState('150');

  // 4. Add / Subtract % (Discount / Tax / Tip)
  const [base4, setBase4] = useState('100');
  const [rate4, setRate4] = useState('20');
  const [dir4, setDir4] = useState<'add' | 'subtract'>('subtract');

  const res1 = percentOf(Number(p1) || 0, Number(v1) || 0);
  const res2 = whatPercentOf(Number(part2) || 0, Number(whole2) || 0);
  const res3 = percentChange(Number(from3) || 0, Number(to3) || 0);
  const res4 = applyPercentDelta(Number(base4) || 0, Number(rate4) || 0, dir4);

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {/* Card 1 */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
        <h2 className="text-sm font-bold text-slate-900">1. What is X% of Y?</h2>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span>What is</span>
          <input
            type="number"
            value={p1}
            onChange={(e) => setP1(e.target.value)}
            aria-label="Percentage X"
            className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm"
          />
          <span>% of</span>
          <input
            type="number"
            value={v1}
            onChange={(e) => setV1(e.target.value)}
            aria-label="Total value Y"
            className="w-28 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm"
          />
          <span>?</span>
        </div>
        <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50/70 p-3">
          <p className="text-xs text-slate-600">Result</p>
          <p className="font-headline text-2xl font-extrabold text-blue-600">{fmtNum(res1)}</p>
          <p className="mt-1 font-mono text-[11px] text-slate-500">
            ({p1 || 0} / 100) &times; {v1 || 0} = {fmtNum(res1)}
          </p>
        </div>
      </div>

      {/* Card 2 */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
        <h2 className="text-sm font-bold text-slate-900">2. X is what % of Y?</h2>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <input
            type="number"
            value={part2}
            onChange={(e) => setPart2(e.target.value)}
            aria-label="Part value X"
            className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm"
          />
          <span>is what % of</span>
          <input
            type="number"
            value={whole2}
            onChange={(e) => setWhole2(e.target.value)}
            aria-label="Whole value Y"
            className="w-28 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm"
          />
          <span>?</span>
        </div>
        <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50/70 p-3">
          <p className="text-xs text-slate-600">Result</p>
          <p className="font-headline text-2xl font-extrabold text-blue-600">
            {res2 === null ? 'Cannot divide by 0' : `${fmtNum(res2)}%`}
          </p>
          {res2 !== null && (
            <p className="mt-1 font-mono text-[11px] text-slate-500">
              ({part2 || 0} / {whole2 || 0}) &times; 100 = {fmtNum(res2)}%
            </p>
          )}
        </div>
      </div>

      {/* Card 3 */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
        <h2 className="text-sm font-bold text-slate-900">3. Percentage Increase / Decrease</h2>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span>From</span>
          <input
            type="number"
            value={from3}
            onChange={(e) => setFrom3(e.target.value)}
            aria-label="Starting value"
            className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm"
          />
          <span>to</span>
          <input
            type="number"
            value={to3}
            onChange={(e) => setTo3(e.target.value)}
            aria-label="Ending value"
            className="w-28 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm"
          />
        </div>
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
          <p className="text-xs text-slate-600">Percentage Change</p>
          <p className="font-headline text-2xl font-extrabold text-emerald-700">
            {res3 === null
              ? 'Enter non-zero start'
              : `${res3 >= 0 ? '+' : ''}${fmtNum(res3)}% ${res3 >= 0 ? 'increase' : 'decrease'}`}
          </p>
          {res3 !== null && (
            <p className="mt-1 font-mono text-[11px] text-slate-500">
              Difference: {fmtNum((Number(to3) || 0) - (Number(from3) || 0))}
            </p>
          )}
        </div>
      </div>

      {/* Card 4 */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
        <h2 className="text-sm font-bold text-slate-900">4. Discount / Tax / Tip Calculator</h2>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <input
            type="number"
            value={base4}
            onChange={(e) => setBase4(e.target.value)}
            aria-label="Base price"
            className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm"
          />
          <select
            value={dir4}
            onChange={(e) => setDir4(e.target.value as 'add' | 'subtract')}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
          >
            <option value="subtract">Minus (− Discount)</option>
            <option value="add">Plus (+ Tax / Tip)</option>
          </select>
          <input
            type="number"
            value={rate4}
            onChange={(e) => setRate4(e.target.value)}
            aria-label="Percentage rate"
            className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm"
          />
          <span>%</span>
        </div>
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
          <p className="text-xs text-slate-600">Final Value</p>
          <p className="font-headline text-2xl font-extrabold text-emerald-700">
            {fmtNum(res4.finalValue)}
          </p>
          <p className="mt-1 font-mono text-[11px] text-slate-500">
            {dir4 === 'subtract' ? 'You save' : 'Added amount'}: {fmtNum(res4.delta)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default PercentageCalculator;
