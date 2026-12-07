import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, RefreshCw } from 'lucide-react';
import {
  convertCurrencyAmount,
  FALLBACK_USD_RATES,
  SUPPORTED_CURRENCIES,
} from './logic';

const QUICK_AMOUNTS = [1, 10, 50, 100, 500, 1000];

export const CurrencyConverter: React.FC = () => {
  const [amount, setAmount] = useState('100');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('EUR');
  const [rates, setRates] = useState<Record<string, number>>(FALLBACK_USD_RATES);
  const [rateSource, setRateSource] = useState<'live' | 'reference'>('reference');
  const [updatedAt, setUpdatedAt] = useState<string>('');
  const [loadingRates, setLoadingRates] = useState(false);

  const fetchLiveRates = async () => {
    setLoadingRates(true);
    try {
      const res = await fetch('https://open.er-api.com/v6/latest/USD');
      if (!res.ok) return;
      const data = (await res.json()) as {
        result?: string;
        rates?: Record<string, number>;
        time_last_update_utc?: string;
      };
      if (data.result === 'success' && data.rates) {
        setRates({ ...FALLBACK_USD_RATES, ...data.rates });
        setRateSource('live');
        setUpdatedAt(data.time_last_update_utc?.slice(0, 16) || 'Today');
      }
    } catch {
      // Keep fallback reference rates gracefully when offline
    } finally {
      setLoadingRates(false);
    }
  };

  useEffect(() => {
    fetchLiveRates();
  }, []);

  const numericAmount = Math.max(0, Number(amount) || 0);
  const { result, unitRate } = useMemo(
    () => convertCurrencyAmount(numericAmount, from, to, rates),
    [numericAmount, from, to, rates]
  );

  const handleSwap = () => {
    setFrom(to);
    setTo(from);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 md:grid-cols-[1fr_1fr_auto_1fr]">
        <div>
          <label htmlFor="curr-amount" className="block text-xs font-semibold text-slate-700">
            Amount
          </label>
          <input
            id="curr-amount"
            type="number"
            min={0}
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
          />
        </div>

        <div>
          <label htmlFor="curr-from" className="block text-xs font-semibold text-slate-700">
            From
          </label>
          <select
            id="curr-from"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            {SUPPORTED_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end justify-center">
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap currencies"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-blue-50 hover:text-blue-600"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
        </div>

        <div>
          <label htmlFor="curr-to" className="block text-xs font-semibold text-slate-700">
            To
          </label>
          <select
            id="curr-to"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            {SUPPORTED_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Output Banner */}
      <div className="flex flex-col gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-600">
            {numericAmount.toLocaleString('en-US')} {from} =
          </p>
          <p className="mt-1 font-headline text-3xl font-extrabold text-blue-600 sm:text-4xl">
            {result.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 4,
            })}{' '}
            {to}
          </p>
          <p className="mt-1.5 font-mono text-xs text-slate-600">
            1 {from} = {unitRate.toFixed(4)} {to} &middot; 1 {to} = {(1 / unitRate).toFixed(4)}{' '}
            {from}
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
            {rateSource === 'live' ? `Mid-Market Rates (Updated ${updatedAt})` : 'Offline Reference Rates'}
          </span>
          <p className="text-[11px] text-slate-500">
            Informational mid-market rates may be delayed and exclude bank or card fees.
          </p>
          <button
            type="button"
            disabled={loadingRates}
            onClick={fetchLiveRates}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingRates ? 'animate-spin' : ''}`} />
            Refresh Rates
          </button>
        </div>
      </div>

      {/* Quick Table */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-600">
          Quick {from} to {to} Reference Table
        </h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {QUICK_AMOUNTS.map((val) => {
            const conv = convertCurrencyAmount(val, from, to, rates).result;
            return (
              <div
                key={val}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 font-mono text-xs"
              >
                <span className="font-semibold text-slate-700">
                  {val.toLocaleString()} {from}
                </span>
                <span className="font-bold text-blue-600">
                  {conv.toLocaleString('en-US', { maximumFractionDigits: 2 })} {to}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CurrencyConverter;
