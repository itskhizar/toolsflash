import React, { useMemo, useState } from 'react';
import { BarChart3, Check, Copy, Download, Link2, Plus, Trash2 } from 'lucide-react';
import { downloadBlob } from '@/lib/download';
import { buildUtmUrl, calculateAdRoas, utmBatchToCsv } from './logic';

const CHANNEL_PRESETS = [
  { label: 'Google Ads CPC', source: 'google', medium: 'cpc', campaign: 'spring_search_2027' },
  { label: 'Paid Social', source: 'paid_social', medium: 'cpc', campaign: 'retargeting_q1' },
  { label: 'Newsletter', source: 'newsletter', medium: 'email', campaign: 'weekly_digest' },
  { label: 'Partner / Affiliate', source: 'partner_blog', medium: 'affiliate', campaign: 'launch_review' },
];

export const UtmRoasCalculator: React.FC = () => {
  const [tab, setTab] = useState<'utm' | 'roas'>('utm');

  // UTM Builder state
  const [baseUrl, setBaseUrl] = useState('https://toolsflash.org/tools');
  const [source, setSource] = useState('google');
  const [medium, setMedium] = useState('cpc');
  const [campaign, setCampaign] = useState('q1_browser_tools');
  const [term, setTerm] = useState('');
  const [content, setContent] = useState('');
  const [campaignId, setCampaignId] = useState('');
  const [lowercase, setLowercase] = useState(true);
  const [savedBatch, setSavedBatch] = useState<
    { id: string; label: string; url: string; source: string; medium: string; campaign: string }[]
  >([]);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // ROAS Calculator state
  const [adSpend, setAdSpend] = useState(2500);
  const [revenue, setRevenue] = useState(11250);
  const [conversions, setConversions] = useState(150);
  const [clicks, setClicks] = useState(3200);
  const [grossMarginPct, setGrossMarginPct] = useState(55);
  const [otherFees, setOtherFees] = useState(300);

  const utmResult = useMemo(
    () =>
      buildUtmUrl({
        baseUrl,
        source,
        medium,
        campaign,
        term,
        content,
        campaignId,
        normalizeLowercase: lowercase,
      }),
    [baseUrl, source, medium, campaign, term, content, campaignId, lowercase]
  );

  const roasResult = useMemo(
    () =>
      calculateAdRoas({
        adSpend,
        revenue,
        conversions,
        clicks,
        grossMarginPct,
        otherCampaignFees: otherFees,
      }),
    [adSpend, revenue, conversions, clicks, grossMarginPct, otherFees]
  );

  const copyUtm = async () => {
    if (!utmResult.valid) return;
    try {
      await navigator.clipboard.writeText(utmResult.url);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const addToBatch = () => {
    if (!utmResult.valid) return;
    setSavedBatch((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label: `${utmResult.paramsUsed.utm_source || 'src'} / ${utmResult.paramsUsed.utm_campaign || 'camp'}`,
        url: utmResult.url,
        source: utmResult.paramsUsed.utm_source || '',
        medium: utmResult.paramsUsed.utm_medium || '',
        campaign: utmResult.paramsUsed.utm_campaign || '',
      },
    ]);
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Marketing tool mode">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'utm'}
          onClick={() => setTab('utm')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors ${
            tab === 'utm'
              ? 'border-primary bg-primary text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:border-primary hover:text-primary'
          }`}
        >
          <Link2 className="h-4 w-4" />
          GA4 UTM Link Builder
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'roas'}
          onClick={() => setTab('roas')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors ${
            tab === 'roas'
              ? 'border-primary bg-primary text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:border-primary hover:text-primary'
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          Ad ROAS &amp; Break-Even Calculator
        </button>
      </div>

      {tab === 'utm' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Quick Presets:</span>
            {CHANNEL_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setSource(p.source);
                  setMedium(p.medium);
                  setCampaign(p.campaign);
                }}
                className="cursor-pointer rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:border-primary hover:text-primary"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="utm-base" className="block text-xs font-semibold text-slate-700">
                Destination Website URL *
              </label>
              <input
                id="utm-base"
                type="url"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://example.com/landing-page"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="utm-source" className="block text-xs font-semibold text-slate-700">
                Campaign Source (utm_source) *
              </label>
              <input
                id="utm-source"
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="google, newsletter, partner"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="utm-medium" className="block text-xs font-semibold text-slate-700">
                Campaign Medium (utm_medium) *
              </label>
              <input
                id="utm-medium"
                type="text"
                value={medium}
                onChange={(e) => setMedium(e.target.value)}
                placeholder="cpc, email, paid_social, display"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="utm-campaign" className="block text-xs font-semibold text-slate-700">
                Campaign Name (utm_campaign) *
              </label>
              <input
                id="utm-campaign"
                type="text"
                value={campaign}
                onChange={(e) => setCampaign(e.target.value)}
                placeholder="spring_launch_2027"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="utm-term" className="block text-xs font-semibold text-slate-700">
                Campaign Term (utm_term, optional)
              </label>
              <input
                id="utm-term"
                type="text"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="paid keyword"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="utm-content" className="block text-xs font-semibold text-slate-700">
                Ad Content Variant (utm_content, optional)
              </label>
              <input
                id="utm-content"
                type="text"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="cta_button_a"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="utm-id" className="block text-xs font-semibold text-slate-700">
                Campaign ID (utm_id, optional)
              </label>
              <input
                id="utm-id"
                type="text"
                value={campaignId}
                onChange={(e) => setCampaignId(e.target.value)}
                placeholder="cmp_1042"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <label className="sm:col-span-2 flex cursor-pointer items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={lowercase}
                onChange={(e) => setLowercase(e.target.checked)}
                className="h-4 w-4 rounded accent-primary"
              />
              Auto-normalize UTM values to lowercase &amp; underscores (prevents GA4 report fragmentation)
            </label>
          </div>

          <div className="rounded-2xl border border-primary/20 bg-primary-container/35 p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              Generated GA4 Tracking URL
            </p>
            {utmResult.valid ? (
              <>
                <p className="mt-2 break-all rounded-xl border border-primary/15 bg-white p-3 font-mono text-xs text-slate-900">
                  {utmResult.url}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={copyUtm}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white hover:opacity-90"
                  >
                    {copiedUrl ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedUrl ? 'Copied URL!' : 'Copy Tagged URL'}
                  </button>
                  <button
                    type="button"
                    onClick={addToBatch}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-outline-variant bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:border-primary hover:text-primary"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Save to Campaign Sheet ({savedBatch.length})
                  </button>
                </div>
              </>
            ) : (
              <p className="mt-2 text-xs font-semibold text-rose-700">{utmResult.error}</p>
            )}
          </div>

          {savedBatch.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Saved Campaign Batch ({savedBatch.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    downloadBlob(
                      new Blob([utmBatchToCsv(savedBatch)], { type: 'text/csv;charset=utf-8' }),
                      'utm-campaign-links.csv'
                    )
                  }
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Download className="h-3.5 w-3.5" /> Export CSV
                </button>
              </div>
              <ul className="space-y-2 text-xs">
                {savedBatch.map((row) => (
                  <li
                    key={row.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 p-2.5"
                  >
                    <span className="truncate font-mono text-slate-800">{row.url}</span>
                    <button
                      type="button"
                      aria-label="Remove saved URL"
                      onClick={() => setSavedBatch((prev) => prev.filter((x) => x.id !== row.id))}
                      className="cursor-pointer rounded p-1 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:grid-cols-2">
            <div>
              <label htmlFor="roas-spend" className="block text-xs font-semibold text-slate-700">
                Total Ad Spend ($)
              </label>
              <input
                id="roas-spend"
                type="number"
                min={0}
                step={100}
                value={adSpend}
                onChange={(e) => setAdSpend(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="roas-rev" className="block text-xs font-semibold text-slate-700">
                Attributed Campaign Revenue ($)
              </label>
              <input
                id="roas-rev"
                type="number"
                min={0}
                step={250}
                value={revenue}
                onChange={(e) => setRevenue(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="roas-margin" className="block text-xs font-semibold text-slate-700">
                Gross Product / Service Margin (%)
              </label>
              <input
                id="roas-margin"
                type="number"
                min={1}
                max={100}
                value={grossMarginPct}
                onChange={(e) => setGrossMarginPct(Math.max(1, Math.min(100, Number(e.target.value))))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="roas-fees" className="block text-xs font-semibold text-slate-700">
                Agency / Creative / Tool Fees ($)
              </label>
              <input
                id="roas-fees"
                type="number"
                min={0}
                step={50}
                value={otherFees}
                onChange={(e) => setOtherFees(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="roas-clicks" className="block text-xs font-semibold text-slate-700">
                Total Ad Clicks
              </label>
              <input
                id="roas-clicks"
                type="number"
                min={0}
                value={clicks}
                onChange={(e) => setClicks(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="roas-conv" className="block text-xs font-semibold text-slate-700">
                Conversions / Orders
              </label>
              <input
                id="roas-conv"
                type="number"
                min={0}
                value={conversions}
                onChange={(e) => setConversions(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-primary/20 bg-primary-container/35 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                Campaign ROAS
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  roasResult.isProfitable
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                {roasResult.isProfitable ? 'Profitable' : 'Below Break-Even'}
              </span>
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {roasResult.roas}×{' '}
              <span className="text-base font-semibold text-slate-500">({roasResult.roasPct}%)</span>
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-600">
              Break-Even ROAS Needed: <strong className="text-slate-900">{roasResult.breakEvenRoas}×</strong>
            </p>

            <dl className="mt-4 space-y-2 border-t border-primary/15 pt-4 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-600">Net Profit After Ad Spend &amp; Fees</dt>
                <dd className={`font-extrabold ${roasResult.isProfitable ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {roasResult.netProfitAfterAdSpend >= 0 ? '+' : '-'}$
                  {Math.abs(roasResult.netProfitAfterAdSpend).toLocaleString('en-US')} ({roasResult.roiPct}% ROI)
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Cost Per Acquisition (CPA)</dt>
                <dd className="font-bold text-slate-900">
                  ${roasResult.cpa} (Max Break-Even: ${roasResult.breakEvenCpa})
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Average Order Value (AOV)</dt>
                <dd className="font-bold text-slate-900">${roasResult.aov}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Avg CPC / Conversion Rate</dt>
                <dd className="font-bold text-slate-900">
                  ${roasResult.cpc} / {roasResult.conversionRatePct}%
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
};

export default UtmRoasCalculator;
