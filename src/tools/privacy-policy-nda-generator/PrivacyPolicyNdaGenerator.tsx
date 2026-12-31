import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy, Download, FileText, ShieldCheck } from 'lucide-react';
import { downloadBlob } from '@/lib/download';
import { generateNdaDraft, generatePrivacyPolicy } from './logic';

type DocMode = 'privacy' | 'nda';
type OutputFmt = 'plainText' | 'markdown' | 'html';

export const PrivacyPolicyNdaGenerator: React.FC = () => {
  const [mode, setMode] = useState<DocMode>('privacy');
  const [fmt, setFmt] = useState<OutputFmt>('plainText');
  const [copied, setCopied] = useState(false);

  // Privacy Policy state
  const [siteName, setSiteName] = useState('Acme Web Tools');
  const [siteUrl, setSiteUrl] = useState('https://example.com');
  const [contactEmail, setContactEmail] = useState('privacy@example.com');
  const [jurisdiction, setJurisdiction] = useState('United States');
  const [effectiveDate, setEffectiveDate] = useState('2027-01-01');
  const [usesAdsense, setUsesAdsense] = useState(true);
  const [usesAnalytics, setUsesAnalytics] = useState(true);
  const [collectsContactForms, setCollectsContactForms] = useState(true);
  const [hasUserAccounts, setHasUserAccounts] = useState(false);
  const [includeGdpr, setIncludeGdpr] = useState(true);
  const [includeCcpa, setIncludeCcpa] = useState(true);

  // NDA state
  const [disclosingParty, setDisclosingParty] = useState('Acme Digital LLC');
  const [receivingParty, setReceivingParty] = useState('Independent Contractor Name');
  const [ndaType, setNdaType] = useState<'mutual' | 'one-way'>('mutual');
  const [purpose, setPurpose] = useState('evaluating a software development and marketing engagement');
  const [governingLaw, setGoverningLaw] = useState('State of Delaware, USA');
  const [termYears, setTermYears] = useState(3);

  const generated = useMemo(() => {
    if (mode === 'privacy') {
      return generatePrivacyPolicy({
        siteName,
        siteUrl,
        contactEmail,
        jurisdiction,
        effectiveDate,
        usesAdsense,
        usesAnalytics,
        collectsContactForms,
        hasUserAccounts,
        includeGdpr,
        includeCcpa,
      });
    }
    return generateNdaDraft({
      disclosingParty,
      receivingParty,
      ndaType,
      purpose,
      governingLaw,
      termYears,
      effectiveDate,
    });
  }, [
    mode,
    siteName,
    siteUrl,
    contactEmail,
    jurisdiction,
    effectiveDate,
    usesAdsense,
    usesAnalytics,
    collectsContactForms,
    hasUserAccounts,
    includeGdpr,
    includeCcpa,
    disclosingParty,
    receivingParty,
    ndaType,
    purpose,
    governingLaw,
    termYears,
  ]);

  const activeText = generated[fmt];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownload = () => {
    const ext = fmt === 'html' ? 'html' : fmt === 'markdown' ? 'md' : 'txt';
    const mime = fmt === 'html' ? 'text/html' : 'text/plain';
    const fname = mode === 'privacy' ? `privacy-policy.${ext}` : `nda-template.${ext}`;
    downloadBlob(new Blob([activeText], { type: `${mime};charset=utf-8` }), fname);
  };

  return (
    <div className="space-y-6">
      <div
        role="note"
        className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950"
      >
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p>
          <strong>Starter Template Only (Not Legal Advice):</strong> This browser tool generates
          structured starter drafts for convenience. It is not legal advice and does not substitute
          for a licensed attorney reviewing your site’s privacy practices or contract terms.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Document generator type">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'privacy'}
          onClick={() => setMode('privacy')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold ${
            mode === 'privacy'
              ? 'border-primary bg-primary text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:border-primary hover:text-primary'
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          Website Privacy Policy (GDPR/CCPA/AdSense)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'nda'}
          onClick={() => setMode('nda')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold ${
            mode === 'nda'
              ? 'border-primary bg-primary text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:border-primary hover:text-primary'
          }`}
        >
          <FileText className="h-4 w-4" />
          Mutual / One-Way NDA Draft
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        {/* Inputs */}
        <div className="space-y-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
          {mode === 'privacy' ? (
            <>
              <div>
                <label htmlFor="pp-name" className="block text-xs font-semibold text-slate-700">
                  Website / Business Name
                </label>
                <input
                  id="pp-name"
                  type="text"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="pp-url" className="block text-xs font-semibold text-slate-700">
                  Website URL
                </label>
                <input
                  id="pp-url"
                  type="url"
                  value={siteUrl}
                  onChange={(e) => setSiteUrl(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="pp-email" className="block text-xs font-semibold text-slate-700">
                  Privacy Contact Email
                </label>
                <input
                  id="pp-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pp-jur" className="block text-xs font-semibold text-slate-700">
                    Country / State
                  </label>
                  <input
                    id="pp-jur"
                    type="text"
                    value={jurisdiction}
                    onChange={(e) => setJurisdiction(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="pp-date" className="block text-xs font-semibold text-slate-700">
                    Effective Date
                  </label>
                  <input
                    id="pp-date"
                    type="date"
                    value={effectiveDate}
                    onChange={(e) => setEffectiveDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
                  />
                </div>
              </div>
              <div className="space-y-2 border-t border-slate-200 pt-3 text-xs text-slate-700">
                {(
                  [
                    ['Google AdSense / Display Ads', usesAdsense, setUsesAdsense],
                    ['Web Analytics (GA4 / Cloudflare)', usesAnalytics, setUsesAnalytics],
                    ['Contact / Support Forms', collectsContactForms, setCollectsContactForms],
                    ['User Login Accounts', hasUserAccounts, setHasUserAccounts],
                    ['GDPR Rights Clause (EU/UK)', includeGdpr, setIncludeGdpr],
                    ['CCPA / CPRA Rights (California)', includeCcpa, setIncludeCcpa],
                  ] as [string, boolean, React.Dispatch<React.SetStateAction<boolean>>][]
                ).map(([label, checked, setter]) => (
                  <label key={label} className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => setter(e.target.checked)}
                      className="h-4 w-4 rounded accent-primary"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </>
          ) : (
            <>
              <div>
                <span className="block text-xs font-semibold text-slate-700">NDA Structure</span>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  {(['mutual', 'one-way'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setNdaType(t)}
                      className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-bold capitalize ${
                        ndaType === t
                          ? 'border-primary bg-primary text-white'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {t} NDA
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="nda-a" className="block text-xs font-semibold text-slate-700">
                  Party A (Disclosing Party)
                </label>
                <input
                  id="nda-a"
                  type="text"
                  value={disclosingParty}
                  onChange={(e) => setDisclosingParty(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="nda-b" className="block text-xs font-semibold text-slate-700">
                  Party B (Receiving Party)
                </label>
                <input
                  id="nda-b"
                  type="text"
                  value={receivingParty}
                  onChange={(e) => setReceivingParty(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="nda-purpose" className="block text-xs font-semibold text-slate-700">
                  Purpose of Disclosure
                </label>
                <textarea
                  id="nda-purpose"
                  rows={2}
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="nda-law" className="block text-xs font-semibold text-slate-700">
                    Governing Law
                  </label>
                  <input
                    id="nda-law"
                    type="text"
                    value={governingLaw}
                    onChange={(e) => setGoverningLaw(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="nda-term" className="block text-xs font-semibold text-slate-700">
                    Term (Years)
                  </label>
                  <input
                    id="nda-term"
                    type="number"
                    min={1}
                    max={10}
                    value={termYears}
                    onChange={(e) => setTermYears(Math.max(1, Math.min(10, Number(e.target.value))))}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Live Output Preview */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div className="flex gap-1.5">
              {(
                [
                  ['plainText', 'Plain Text'],
                  ['markdown', 'Markdown'],
                  ['html', 'HTML'],
                ] as [OutputFmt, string][]
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFmt(k)}
                  className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-bold ${
                    fmt === k
                      ? 'bg-primary text-white'
                      : 'bg-slate-100 text-slate-600 hover:text-primary'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-primary hover:text-primary"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </button>
            </div>
          </div>

          <textarea
            aria-label="Generated legal document preview"
            readOnly
            rows={18}
            value={activeText}
            className="mt-3 w-full flex-1 rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-800"
          />
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyNdaGenerator;
