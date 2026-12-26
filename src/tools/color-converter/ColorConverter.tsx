import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  cmykToRgb,
  contrastRatio,
  evaluateWcag,
  hexToRgb,
  hslToRgb,
  hsvToRgb,
  rgbToCmyk,
  rgbToHex,
  rgbToHsl,
  rgbToHsv,
  type RgbColor,
} from './logic';

const PRESET_SWATCHES = [
  '#2563eb',
  '#0f172a',
  '#059669',
  '#d97706',
  '#dc2626',
  '#7c3aed',
  '#0891b2',
  '#f8fafc',
];

export const ColorConverter: React.FC = () => {
  const [rgb, setRgb] = useState<RgbColor>({ r: 37, g: 99, b: 235 });
  const [hexDraft, setHexDraft] = useState('#2563eb');
  const [customBgHex, setCustomBgHex] = useState('#f8fafc');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const hex = useMemo(() => rgbToHex(rgb), [rgb]);
  const hsl = useMemo(() => rgbToHsl(rgb), [rgb]);
  const hsv = useMemo(() => rgbToHsv(rgb), [rgb]);
  const cmyk = useMemo(() => rgbToCmyk(rgb), [rgb]);

  const applyRgb = (next: RgbColor) => {
    const safe: RgbColor = {
      r: Math.min(255, Math.max(0, Math.round(next.r || 0))),
      g: Math.min(255, Math.max(0, Math.round(next.g || 0))),
      b: Math.min(255, Math.max(0, Math.round(next.b || 0))),
    };
    setRgb(safe);
    setHexDraft(rgbToHex(safe));
  };

  const handleHexInput = (value: string) => {
    setHexDraft(value);
    const parsed = hexToRgb(value);
    if (parsed) {
      setRgb(parsed);
    }
  };

  const cssStrings = useMemo(
    () => ({
      hex: hex.toUpperCase(),
      rgb: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
      hsl: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
      hsv: `hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)`,
      cmyk: `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`,
    }),
    [hex, rgb, hsl, hsv, cmyk]
  );

  const contrastOnWhite = useMemo(() => evaluateWcag(contrastRatio(hex, '#ffffff')), [hex]);
  const contrastOnBlack = useMemo(() => evaluateWcag(contrastRatio(hex, '#000000')), [hex]);
  const validCustomBg = hexToRgb(customBgHex) ? rgbToHex(hexToRgb(customBgHex)!) : '#ffffff';
  const contrastOnCustom = useMemo(
    () => evaluateWcag(contrastRatio(hex, validCustomBg)),
    [hex, validCustomBg]
  );

  const copyString = async (value: string, key: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const renderBadge = (label: string, pass: boolean) => (
    <span
      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
        pass
          ? 'border border-emerald-200 bg-emerald-100 text-emerald-800'
          : 'border border-rose-200 bg-rose-100 text-rose-800'
      }`}
    >
      {label} {pass ? 'PASS' : 'FAIL'}
    </span>
  );

  return (
    <div className="space-y-6">
      {/* Live Swatch + Picker + Presets */}
      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-12 sm:items-center">
        <div className="flex items-center gap-4 sm:col-span-6">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-300 shadow-xs">
            <div className="h-full w-full" style={{ backgroundColor: hex }} />
            <input
              aria-label="Pick color visually"
              type="color"
              value={hex}
              onChange={(e) => handleHexInput(e.target.value)}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </div>
          <div className="min-w-0 flex-1">
            <label htmlFor="color-hex" className="block text-xs font-semibold text-slate-700">
              HEX Color
            </label>
            <div className="mt-1 flex items-center gap-2">
              <input
                id="color-hex"
                type="text"
                spellCheck={false}
                value={hexDraft}
                onChange={(e) => handleHexInput(e.target.value)}
                className="w-32 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm font-bold uppercase text-slate-900 focus:border-blue-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => copyString(cssStrings.hex, 'hex')}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {copiedKey === 'hex' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copiedKey === 'hex' ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>

        <div className="sm:col-span-6">
          <p className="mb-2 text-xs font-semibold text-slate-600">Quick Swatches</p>
          <div className="flex flex-wrap gap-2">
            {PRESET_SWATCHES.map((swatch) => (
              <button
                key={swatch}
                type="button"
                aria-label={`Select color ${swatch}`}
                onClick={() => handleHexInput(swatch)}
                className="h-8 w-8 cursor-pointer rounded-lg border border-slate-300 shadow-xs transition-transform hover:scale-105"
                style={{ backgroundColor: swatch }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Synced Color Model Inputs */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* RGB */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">RGB</span>
            <button
              type="button"
              onClick={() => copyString(cssStrings.rgb, 'rgb')}
              className="inline-flex cursor-pointer items-center gap-1 font-mono text-xs font-semibold text-blue-600 hover:underline"
            >
              {copiedKey === 'rgb' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {cssStrings.rgb}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['r', 'g', 'b'] as const).map((channel) => (
              <div key={channel}>
                <label htmlFor={`rgb-${channel}`} className="block text-[11px] font-semibold uppercase text-slate-500">
                  {channel} (0–255)
                </label>
                <input
                  id={`rgb-${channel}`}
                  type="number"
                  min={0}
                  max={255}
                  value={rgb[channel]}
                  onChange={(e) => applyRgb({ ...rgb, [channel]: Number(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-900"
                />
              </div>
            ))}
          </div>
        </div>

        {/* HSL */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">HSL</span>
            <button
              type="button"
              onClick={() => copyString(cssStrings.hsl, 'hsl')}
              className="inline-flex cursor-pointer items-center gap-1 font-mono text-xs font-semibold text-blue-600 hover:underline"
            >
              {copiedKey === 'hsl' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {cssStrings.hsl}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {([
              { key: 'h', label: 'H (0–360)', max: 360 },
              { key: 's', label: 'S (%)', max: 100 },
              { key: 'l', label: 'L (%)', max: 100 },
            ] as const).map((item) => (
              <div key={item.key}>
                <label htmlFor={`hsl-${item.key}`} className="block text-[11px] font-semibold text-slate-500">
                  {item.label}
                </label>
                <input
                  id={`hsl-${item.key}`}
                  type="number"
                  min={0}
                  max={item.max}
                  value={hsl[item.key]}
                  onChange={(e) =>
                    applyRgb(hslToRgb({ ...hsl, [item.key]: Number(e.target.value) }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-900"
                />
              </div>
            ))}
          </div>
        </div>

        {/* HSV */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">HSV / HSB</span>
            <button
              type="button"
              onClick={() => copyString(cssStrings.hsv, 'hsv')}
              className="inline-flex cursor-pointer items-center gap-1 font-mono text-xs font-semibold text-blue-600 hover:underline"
            >
              {copiedKey === 'hsv' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {cssStrings.hsv}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {([
              { key: 'h', label: 'H (0–360)', max: 360 },
              { key: 's', label: 'S (%)', max: 100 },
              { key: 'v', label: 'V (%)', max: 100 },
            ] as const).map((item) => (
              <div key={item.key}>
                <label htmlFor={`hsv-${item.key}`} className="block text-[11px] font-semibold text-slate-500">
                  {item.label}
                </label>
                <input
                  id={`hsv-${item.key}`}
                  type="number"
                  min={0}
                  max={item.max}
                  value={hsv[item.key]}
                  onChange={(e) =>
                    applyRgb(hsvToRgb({ ...hsv, [item.key]: Number(e.target.value) }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-900"
                />
              </div>
            ))}
          </div>
        </div>

        {/* CMYK */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">CMYK</span>
            <button
              type="button"
              onClick={() => copyString(cssStrings.cmyk, 'cmyk')}
              className="inline-flex cursor-pointer items-center gap-1 font-mono text-xs font-semibold text-blue-600 hover:underline"
            >
              {copiedKey === 'cmyk' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {cssStrings.cmyk}
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {(['c', 'm', 'y', 'k'] as const).map((channel) => (
              <div key={channel}>
                <label htmlFor={`cmyk-${channel}`} className="block text-[11px] font-semibold uppercase text-slate-500">
                  {channel} (%)
                </label>
                <input
                  id={`cmyk-${channel}`}
                  type="number"
                  min={0}
                  max={100}
                  value={cmyk[channel]}
                  onChange={(e) =>
                    applyRgb(cmykToRgb({ ...cmyk, [channel]: Number(e.target.value) }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 font-mono text-xs text-slate-900"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* WCAG 2.1 Contrast Checker */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">WCAG 2.1 Contrast Ratio Checker</h3>
            <p className="text-xs text-slate-600">
              Checks AA (4.5:1 normal / 3.0:1 large) and AAA (7.0:1 normal / 4.5:1 large).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="custom-bg-hex" className="text-xs font-semibold text-slate-700">
              Custom Background:
            </label>
            <input
              aria-label="Pick custom background color"
              type="color"
              value={validCustomBg}
              onChange={(e) => setCustomBgHex(e.target.value)}
              className="h-8 w-8 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
            />
            <input
              id="custom-bg-hex"
              type="text"
              spellCheck={false}
              value={customBgHex}
              onChange={(e) => setCustomBgHex(e.target.value)}
              className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs uppercase text-slate-900"
            />
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {[
            { title: 'On White (#FFFFFF)', bg: '#ffffff', evalData: contrastOnWhite },
            { title: 'On Black (#000000)', bg: '#000000', evalData: contrastOnBlack },
            {
              title: `On Custom (${validCustomBg.toUpperCase()})`,
              bg: validCustomBg,
              evalData: contrastOnCustom,
            },
          ].map((card) => (
            <div key={card.title} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div
                className="px-4 py-3 text-center"
                style={{ backgroundColor: card.bg, color: hex }}
              >
                <p className="text-base font-bold">Aa Sample Heading</p>
                <p className="text-xs">Normal body text preview</p>
              </div>
              <div className="space-y-2 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">{card.title}</span>
                  <span className="font-mono text-sm font-extrabold text-slate-900">
                    {card.evalData.ratio.toFixed(2)}:1
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {renderBadge('AA', card.evalData.aaNormal)}
                  {renderBadge('AA Lg', card.evalData.aaLarge)}
                  {renderBadge('AAA', card.evalData.aaaNormal)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ColorConverter;
