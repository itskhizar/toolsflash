import React, { useMemo, useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import { downloadBlob, sanitizeFilename } from '@/lib/download';
import {
  buildInvoicePdfBytes,
  calculateInvoiceTotals,
  type InvoiceData,
} from './logic';

function isoToday(offsetDays = 0): string {
  const d = new Date(Date.now() + offsetDays * 86_400_000);
  return d.toISOString().slice(0, 10);
}

export const InvoiceGenerator: React.FC = () => {
  const [data, setData] = useState<InvoiceData>({
    invoiceNumber: 'INV-2026-001',
    currencySymbol: '$',
    issueDate: isoToday(0),
    dueDate: isoToday(14),
    fromName: 'Studio Flash LLC',
    fromDetails: 'billing@studioflash.com\n120 Market St, San Francisco, CA',
    toName: 'Acme Corp',
    toDetails: 'accounts@acme.example\n500 Broadway, New York, NY',
    items: [
      { id: 'item-1', description: 'Web Design & Performance Audit', quantity: 1, rate: 1200 },
      { id: 'item-2', description: 'SEO Technical Optimization (Hours)', quantity: 4, rate: 125 },
    ],
    taxPercent: 0,
    discountPercent: 0,
    notes: 'Payment due within 14 days via ACH bank transfer or card. Thank you for your business!',
  });

  const totals = useMemo(
    () => calculateInvoiceTotals(data.items, data.taxPercent, data.discountPercent),
    [data.items, data.taxPercent, data.discountPercent]
  );

  const money = (n: number) =>
    `${data.currencySymbol}${n.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const addItem = () => {
    setData({
      ...data,
      items: [...data.items, { id: `item-${Date.now()}`, description: '', quantity: 1, rate: 0 }],
    });
  };

  const handleDownload = async () => {
    const bytes = await buildInvoicePdfBytes(data);
    const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
    downloadBlob(blob, `${sanitizeFilename(data.invoiceNumber || 'invoice', 'invoice')}.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Meta strip */}
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700">Invoice #</label>
          <input
            type="text"
            value={data.invoiceNumber}
            onChange={(e) => setData({ ...data, invoiceNumber: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">Currency</label>
          <select
            value={data.currencySymbol}
            onChange={(e) => setData({ ...data, currencySymbol: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
          >
            <option value="$">USD ($)</option>
            <option value="£">GBP (£)</option>
            <option value="€">EUR (€)</option>
            <option value="C$">CAD (C$)</option>
            <option value="A$">AUD (A$)</option>
            <option value="₹">INR (₹)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">Issue Date</label>
          <input
            type="date"
            value={data.issueDate}
            onChange={(e) => setData({ ...data, issueDate: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">Due Date</label>
          <input
            type="date"
            value={data.dueDate}
            onChange={(e) => setData({ ...data, dueDate: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs"
          />
        </div>
      </div>

      {/* From / To */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">From (You)</p>
          <input
            type="text"
            placeholder="Your Business / Name"
            value={data.fromName}
            onChange={(e) => setData({ ...data, fromName: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold"
          />
          <textarea
            rows={2}
            placeholder="Email, Address, Tax ID"
            value={data.fromDetails}
            onChange={(e) => setData({ ...data, fromDetails: e.target.value })}
            className="w-full rounded-lg border border-slate-300 p-2.5 text-xs"
          />
        </div>

        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Bill To (Client)</p>
          <input
            type="text"
            placeholder="Client / Company Name"
            value={data.toName}
            onChange={(e) => setData({ ...data, toName: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold"
          />
          <textarea
            rows={2}
            placeholder="Client Email & Address"
            value={data.toDetails}
            onChange={(e) => setData({ ...data, toDetails: e.target.value })}
            className="w-full rounded-lg border border-slate-300 p-2.5 text-xs"
          />
        </div>
      </div>

      {/* Line Items */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">Line Items</h3>
          <button
            type="button"
            onClick={addItem}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
          >
            <Plus className="h-3.5 w-3.5" /> Add Item
          </button>
        </div>

        <div className="space-y-2">
          {data.items.map((item, idx) => (
            <div
              key={item.id}
              className="grid gap-2 rounded-lg border border-slate-200 bg-white p-2.5 sm:grid-cols-[1fr_80px_110px_100px_auto] sm:items-center"
            >
              <input
                type="text"
                placeholder="Item or service description"
                value={item.description}
                onChange={(e) => {
                  const next = [...data.items];
                  next[idx] = { ...item, description: e.target.value };
                  setData({ ...data, items: next });
                }}
                className="rounded border border-slate-200 px-2.5 py-1.5 text-xs"
              />
              <input
                type="number"
                min={0}
                step="any"
                aria-label="Quantity"
                value={item.quantity}
                onChange={(e) => {
                  const next = [...data.items];
                  next[idx] = { ...item, quantity: Number(e.target.value) };
                  setData({ ...data, items: next });
                }}
                className="rounded border border-slate-200 px-2.5 py-1.5 font-mono text-xs"
              />
              <input
                type="number"
                min={0}
                step="any"
                aria-label="Rate"
                value={item.rate}
                onChange={(e) => {
                  const next = [...data.items];
                  next[idx] = { ...item, rate: Number(e.target.value) };
                  setData({ ...data, items: next });
                }}
                className="rounded border border-slate-200 px-2.5 py-1.5 font-mono text-xs"
              />
              <div className="text-right font-mono text-xs font-bold text-slate-900">
                {money(Math.max(0, item.quantity) * Math.max(0, item.rate))}
              </div>
              <button
                type="button"
                disabled={data.items.length <= 1}
                onClick={() => setData({ ...data, items: data.items.filter((x) => x.id !== item.id) })}
                className="cursor-pointer p-1 text-slate-400 hover:text-rose-600 disabled:opacity-30"
                aria-label="Delete item"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Notes + Summary */}
      <div className="grid gap-6 md:grid-cols-[1fr_300px]">
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Payment Notes / Terms
          </label>
          <textarea
            rows={4}
            value={data.notes}
            onChange={(e) => setData({ ...data, notes: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3 text-xs"
          />
        </div>

        <div className="space-y-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-4">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">Tax / VAT (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={data.taxPercent}
                onChange={(e) => setData({ ...data, taxPercent: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">Discount (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={data.discountPercent}
                onChange={(e) => setData({ ...data, discountPercent: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
              />
            </div>
          </div>

          <dl className="space-y-1.5 border-t border-blue-200/70 pt-3 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-600">Subtotal</dt>
              <dd className="font-mono font-semibold">{money(totals.subtotal)}</dd>
            </div>
            {totals.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <dt>Discount</dt>
                <dd className="font-mono font-semibold">-{money(totals.discountAmount)}</dd>
              </div>
            )}
            {totals.taxAmount > 0 && (
              <div className="flex justify-between">
                <dt className="text-slate-600">Tax</dt>
                <dd className="font-mono font-semibold">{money(totals.taxAmount)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-blue-200/70 pt-2 text-base font-extrabold text-blue-600">
              <dt>Total Due</dt>
              <dd className="font-mono">{money(totals.grandTotal)}</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Download className="h-4 w-4" />
            Download Invoice PDF
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceGenerator;
