import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Leaf, Sun } from 'lucide-react';
import { downloadBlob } from '@/lib/download';
import { calculateSolarSavings, solarScheduleToCsv } from './logic';

const money = (n: number) =>
  `$${Math.round(n).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

const SUN_REGIONS = [
  { label: 'Cloudy / Pacific NW (3.8h)', hours: 3.8 },
  { label: 'Northeast / Midwest (4.4h)', hours: 4.4 },
  { label: 'Southeast / Mid-Atlantic (5.0h)', hours: 5.0 },
  { label: 'Southwest / Sun Belt (6.0h)', hours: 6.0 },
];

export const SolarSavingsCalculator: React.FC = () => {
  const [monthlyBill, setMonthlyBill] = useState(210);
  const [electricRate, setElectricRate] = useState(0.18);
  const [sunHours, setSunHours] = useState(5.0);
  const [offsetPct, setOffsetPct] = useState(90);
  const [costPerWatt, setCostPerWatt] = useState(2.8);
  const [incentivePct, setIncentivePct] = useState(0);
  const [inflationPct, setInflationPct] = useState(3.5);
  const [showTable, setShowTable] = useState(false);
  const [copied, setCopied] = useState(false);

  const res = useMemo(
    () =>
      calculateSolarSavings({
        monthlyElectricBill: monthlyBill,
        electricityRatePerKwh: electricRate,
        peakSunHoursPerDay: sunHours,
        offsetTargetPct: offsetPct,
        costPerWatt,
        incentivePct,
        annualUtilityInflationPct: inflationPct,
      }),
    [monthlyBill, electricRate, sunHours, offsetPct, costPerWatt, incentivePct, inflationPct]
  );

  const handleCopy = async () => {
    const text = [
      `Solar Panel Savings Estimate (ToolsFlash.org)`,
      `Recommended Array: ${res.recommendedSystemKw} kW (${res.estimatedPanelCount} × 400W panels · ~${res.estimatedRoofAreaSqFt} sq ft)`,
      `Gross Cost: ${money(res.grossSystemCost)} | Incentives (${incentivePct}%): -${money(res.estimatedIncentiveAmount)} | Net Cost: ${money(res.netSystemCost)}`,
      `Year-1 Savings: ${money(res.year1AnnualSavings)}/yr (${money(res.year1MonthlySavings)}/mo)`,
      `Estimated Payback Period: ${res.paybackYears} years`,
      `25-Year Net Profit: ${money(res.lifetime25YrNetProfit)} (${res.roi25YrPct}% ROI) | CO2 Offset: ~${res.lifetimeCo2OffsetTons} metric tons`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Inputs */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sol-bill" className="block text-xs font-semibold text-slate-700">
                Average Monthly Electric Bill ($)
              </label>
              <input
                id="sol-bill"
                type="number"
                min={20}
                step={10}
                value={monthlyBill}
                onChange={(e) => setMonthlyBill(Math.max(20, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="sol-rate" className="block text-xs font-semibold text-slate-700">
                Utility Electricity Rate ($/kWh)
              </label>
              <input
                id="sol-rate"
                type="number"
                min={0.05}
                max={0.8}
                step={0.01}
                value={electricRate}
                onChange={(e) => setElectricRate(Math.max(0.05, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <label htmlFor="sol-sun">Peak Sun Hours / Day</label>
              <span className="font-mono text-primary">{sunHours.toFixed(1)} hrs/day</span>
            </div>
            <input
              id="sol-sun"
              type="range"
              min={3.0}
              max={6.5}
              step={0.1}
              value={sunHours}
              onChange={(e) => setSunHours(Number(e.target.value))}
              className="mt-1.5 w-full accent-primary"
            />
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {SUN_REGIONS.map((r) => (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => setSunHours(r.hours)}
                  className="cursor-pointer rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:border-primary hover:text-primary"
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sol-cpw" className="block text-xs font-semibold text-slate-700">
                Installed Cost per Watt ($/W)
              </label>
              <input
                id="sol-cpw"
                type="number"
                min={1.5}
                max={5.5}
                step={0.05}
                value={costPerWatt}
                onChange={(e) => setCostPerWatt(Math.max(1.5, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="sol-incentive" className="block text-xs font-semibold text-slate-700">
                State / Utility Rebates or Lease Discount (%)
              </label>
              <input
                id="sol-incentive"
                type="number"
                min={0}
                max={60}
                step={1}
                value={incentivePct}
                onChange={(e) => setIncentivePct(Math.max(0, Math.min(60, Number(e.target.value))))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <div className="mt-1.5 flex flex-wrap gap-1">
                {[
                  { label: '0% Cash (2026–27)', pct: 0 },
                  { label: '10% State', pct: 10 },
                  { label: '20% Rebate', pct: 20 },
                  { label: '30% Lease/PPA', pct: 30 },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setIncentivePct(p.pct)}
                    className="cursor-pointer rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 hover:border-primary hover:text-primary"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-[11px] leading-snug text-slate-500">
                US 30% residential Section 25D cash credit expired Dec 31, 2025; enter active state/utility rebates or third-party Lease/PPA savings.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <label htmlFor="sol-offset">Target Bill Offset</label>
                <span className="font-mono text-primary">{offsetPct}%</span>
              </div>
              <input
                id="sol-offset"
                type="range"
                min={40}
                max={100}
                step={5}
                value={offsetPct}
                onChange={(e) => setOffsetPct(Number(e.target.value))}
                className="mt-2 w-full accent-primary"
              />
            </div>
            <div>
              <label htmlFor="sol-infl" className="block text-xs font-semibold text-slate-700">
                Annual Utility Rate Inflation (%)
              </label>
              <input
                id="sol-infl"
                type="number"
                min={0}
                max={12}
                step={0.5}
                value={inflationPct}
                onChange={(e) => setInflationPct(Math.max(0, Math.min(12, Number(e.target.value))))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Summary Output */}
        <div className="flex flex-col justify-between rounded-2xl border border-primary/20 bg-primary-container/35 p-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <Sun className="h-4 w-4" aria-hidden="true" />
              25-Year Net Solar Profit
            </div>
            <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              {money(res.lifetime25YrNetProfit)}
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-700">
              Payback: <strong className="text-primary">{res.paybackYears} years</strong> &bull;{' '}
              {res.roi25YrPct}% 25-Yr ROI
            </p>

            <dl className="mt-4 space-y-2 border-t border-primary/15 pt-4 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-600">Recommended Array Size</dt>
                <dd className="font-bold text-slate-900">
                  {res.recommendedSystemKw} kW ({res.estimatedPanelCount} panels)
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Est. Roof Area Needed</dt>
                <dd className="font-bold text-slate-900">~{res.estimatedRoofAreaSqFt} sq ft</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Gross Cost / Incentives</dt>
                <dd className="font-bold text-slate-900">
                  {money(res.grossSystemCost)} / −{money(res.estimatedIncentiveAmount)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-semibold text-slate-800">Net Out-of-Pocket Cost</dt>
                <dd className="font-extrabold text-slate-900">{money(res.netSystemCost)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Year-1 Estimated Savings</dt>
                <dd className="font-bold text-emerald-700">
                  {money(res.year1AnnualSavings)}/yr ({money(res.year1MonthlySavings)}/mo)
                </dd>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-2.5 py-1.5 text-emerald-900">
                <dt className="inline-flex items-center gap-1 font-semibold">
                  <Leaf className="h-3.5 w-3.5" /> 25-Yr CO₂ Offset
                </dt>
                <dd className="font-extrabold">~{res.lifetimeCo2OffsetTons} metric tons</dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 flex gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-primary px-3.5 py-2.5 text-xs font-bold text-white hover:opacity-90"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied!' : 'Copy Summary'}
            </button>
            <button
              type="button"
              onClick={() =>
                downloadBlob(
                  new Blob([solarScheduleToCsv(res)], { type: 'text/csv;charset=utf-8' }),
                  'solar-25-year-payback.csv'
                )
              }
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-outline-variant bg-white px-3.5 py-2.5 text-xs font-bold text-slate-800 hover:border-primary hover:text-primary"
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <button
          type="button"
          onClick={() => setShowTable((s) => !s)}
          className="cursor-pointer text-xs font-bold text-primary hover:underline"
        >
          {showTable ? 'Hide' : 'Show'} 25-Year Cumulative Cash-Flow Schedule &rarr;
        </button>
        {showTable && (
          <div className="mt-3 max-h-72 overflow-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-100 text-slate-700">
                <tr>
                  <th className="px-2.5 py-1.5">Year</th>
                  <th className="px-2.5 py-1.5">Output (kWh)</th>
                  <th className="px-2.5 py-1.5">Rate ($/kWh)</th>
                  <th className="px-2.5 py-1.5">Annual Savings</th>
                  <th className="px-2.5 py-1.5">Net Position</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {res.yearlySchedule.map((row) => (
                  <tr key={row.year}>
                    <td className="px-2.5 py-1.5 font-semibold">Year {row.year}</td>
                    <td className="px-2.5 py-1.5">{row.annualProductionKwh.toLocaleString()}</td>
                    <td className="px-2.5 py-1.5">${row.utilityRate.toFixed(3)}</td>
                    <td className="px-2.5 py-1.5">{money(row.annualSavings)}</td>
                    <td
                      className={`px-2.5 py-1.5 font-bold ${
                        row.netCumulativePosition >= 0 ? 'text-emerald-700' : 'text-slate-600'
                      }`}
                    >
                      {row.netCumulativePosition >= 0 ? '+' : ''}
                      {money(row.netCumulativePosition)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default SolarSavingsCalculator;
