import { useMemo, useState } from 'react';
import { Check, Copy, Download, Mail, RefreshCw, ShieldCheck } from 'lucide-react';
import {
  aliasesToCsv,
  DEFAULT_PRESET_TAGS,
  generateGmailDotAliases,
  generatePlusAliases,
  generateRandomPrivacyAliases,
  parseEmailInput,
  type GeneratedAlias,
} from './logic';

type Mode = 'plus' | 'random' | 'dot';

export default function EmailAliasGenerator() {
  const [email, setEmail] = useState('alex.rivera@gmail.com');
  const [mode, setMode] = useState<Mode>('plus');
  const [customTag, setCustomTag] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([
    'shopping',
    'newsletters',
    'trials',
    'social',
    'finance',
    'travel',
  ]);
  const [randomPrefix, setRandomPrefix] = useState('signup');
  const [randomSeed, setRandomSeed] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const parsed = useMemo(() => parseEmailInput(email), [email]);

  const aliases: GeneratedAlias[] = useMemo(() => {
    if (!parsed.valid) return [];
    if (mode === 'plus') {
      const tags = customTag.trim() ? [customTag.trim(), ...selectedTags] : selectedTags;
      return generatePlusAliases(email, tags);
    }
    if (mode === 'dot') {
      return generateGmailDotAliases(email, 16);
    }
    // randomSeed triggers fresh random tokens on button click
    void randomSeed;
    return generateRandomPrivacyAliases(email, randomPrefix, 8);
  }, [email, parsed.valid, mode, customTag, selectedTags, randomPrefix, randomSeed]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const downloadCsv = () => {
    if (aliases.length === 0) return;
    const blob = new Blob([aliasesToCsv(aliases)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'email-aliases.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Input Card */}
      <div className="rounded-2xl border border-outline-variant bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="alias-email-input" className="text-sm font-bold text-slate-900">
            Your Base Email Address
          </label>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            100% Local — No Mail Server
          </span>
        </div>

        <div className="relative mt-2.5">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="alias-email-input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@gmail.com"
            className="w-full rounded-xl border border-outline-variant bg-surface-container/40 py-3 pl-10 pr-4 text-sm font-medium text-slate-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {!parsed.valid && parsed.error && (
          <p className="mt-2 text-xs font-medium text-rose-600">{parsed.error}</p>
        )}

        {/* Mode Tabs */}
        <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(
            [
              { id: 'plus', title: 'Plus (+tag) Aliases', desc: 'Gmail, Outlook, iCloud, Fastmail' },
              { id: 'random', title: 'Random Privacy Tags', desc: 'Masked labels for one-off signups' },
              { id: 'dot', title: 'Gmail Dot Variations', desc: 'No "+" symbol needed' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`cursor-pointer rounded-xl border p-3 text-left transition-all ${
                mode === tab.id
                  ? 'border-primary bg-primary-container/40 ring-1 ring-primary/30'
                  : 'border-outline-variant bg-surface hover:border-slate-300'
              }`}
            >
              <div className="text-sm font-bold text-slate-900">{tab.title}</div>
              <div className="mt-0.5 text-xs text-slate-600">{tab.desc}</div>
            </button>
          ))}
        </div>

        {/* Mode-specific controls */}
        {mode === 'plus' && (
          <div className="mt-5 space-y-3 border-t border-outline-variant pt-4">
            <div>
              <label htmlFor="custom-alias-tag" className="text-xs font-semibold text-slate-700">
                Add a Custom Website or Label Tag (Optional)
              </label>
              <input
                id="custom-alias-tag"
                type="text"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                placeholder="e.g. amazon, netflix-trial, conference-2026"
                className="mt-1.5 w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-700">Quick Presets:</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {DEFAULT_PRESET_TAGS.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-primary text-white'
                          : 'border border-outline-variant bg-surface text-slate-700 hover:border-primary hover:text-primary'
                      }`}
                    >
                      +{tag}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {mode === 'random' && (
          <div className="mt-5 flex flex-wrap items-end gap-3 border-t border-outline-variant pt-4">
            <div className="min-w-[200px] flex-1">
              <label htmlFor="random-prefix" className="text-xs font-semibold text-slate-700">
                Tag Prefix (for inbox filtering)
              </label>
              <input
                id="random-prefix"
                type="text"
                value={randomPrefix}
                onChange={(e) => setRandomPrefix(e.target.value)}
                placeholder="signup"
                className="mt-1.5 w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-primary"
              />
            </div>
            <button
              type="button"
              onClick={() => setRandomSeed((s) => s + 1)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white hover:opacity-90"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Regenerate Tags
            </button>
          </div>
        )}

        {mode === 'dot' && parsed.valid && !parsed.isGmail && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            <strong>Heads up:</strong> Dot-insensitivity works on <code>@gmail.com</code> and{' '}
            <code>@googlemail.com</code> addresses. For <code>@{parsed.domain}</code>, use{' '}
            <strong>Plus (+tag) Aliases</strong> instead.
          </div>
        )}
      </div>

      {/* Results List */}
      {aliases.length > 0 && (
        <div className="rounded-2xl border border-outline-variant bg-surface p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Generated Aliases ({aliases.length})
              </h2>
              <p className="text-xs text-slate-500">
                All messages route straight to <strong>{parsed.localPart}@{parsed.domain}</strong>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => copyText(aliases.map((a) => a.alias).join('\n'), 'all')}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-outline-variant bg-surface px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-primary hover:text-primary"
              >
                {copiedKey === 'all' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedKey === 'all' ? 'Copied All' : 'Copy All'}
              </button>
              <button
                type="button"
                onClick={downloadCsv}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
            </div>
          </div>

          <ul className="divide-y divide-outline-variant/60">
            {aliases.map((item) => (
              <li
                key={item.alias}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5"
              >
                <div className="min-w-0">
                  <code className="block truncate font-mono text-sm font-semibold text-slate-900">
                    {item.alias}
                  </code>
                  <span className="text-[11px] font-medium text-slate-500">{item.label}</span>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(item.alias, item.alias)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-outline-variant px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-primary hover:text-primary"
                >
                  {copiedKey === item.alias ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
