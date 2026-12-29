import { useMemo, useState } from 'react';
import {
  BIRTH_CITY_PRESETS,
  calculateBigThree,
  type ZodiacElement,
} from './logic';

const ELEMENT_BADGE_STYLES: Record<ZodiacElement, string> = {
  Fire: 'border-rose-200 bg-rose-50 text-rose-800',
  Earth: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  Air: 'border-sky-200 bg-sky-50 text-sky-800',
  Water: 'border-indigo-200 bg-indigo-50 text-indigo-800',
};

export default function SunMoonRisingCalculator() {
  const [birthDate, setBirthDate] = useState('1998-06-15');
  const [birthTime, setBirthTime] = useState('08:30');
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [cityId, setCityId] = useState('nyc');
  const [customMode, setCustomMode] = useState(false);
  const [latitude, setLatitude] = useState(40.7128);
  const [longitude, setLongitude] = useState(-74.006);
  const [utcOffset, setUtcOffset] = useState(-5);
  const [dstActive, setDstActive] = useState(false);
  const [copied, setCopied] = useState(false);

  const effectiveUtcOffset = utcOffset + (dstActive ? 1 : 0);

  const handleCityChange = (nextId: string) => {
    setCityId(nextId);
    if (nextId === 'custom') {
      setCustomMode(true);
      return;
    }
    const found = BIRTH_CITY_PRESETS.find((c) => c.id === nextId);
    if (found) {
      setCustomMode(false);
      setLatitude(found.lat);
      setLongitude(found.lon);
      setUtcOffset(found.utcOffset);
    }
  };

  const result = useMemo(
    () =>
      calculateBigThree({
        birthDate,
        birthTime,
        timeUnknown,
        utcOffsetHours: effectiveUtcOffset,
        latitude,
        longitude,
      }),
    [birthDate, birthTime, timeUnknown, effectiveUtcOffset, latitude, longitude]
  );

  const handleCopySummary = async () => {
    if (!result) return;
    const lines = [
      `My Astrology Big Three (ToolsFlash)`,
      `Sun Sign: ${result.sun.sign.symbol} ${result.sun.sign.name} (${result.sun.formattedDegree}) — ${result.sun.sign.element} / ${result.sun.sign.modality}`,
      `Moon Sign: ${result.moon.sign.symbol} ${result.moon.sign.name} (${result.moon.formattedDegree}) — ${result.moon.sign.element} / ${result.moon.sign.modality}`,
      result.rising
        ? `Rising Sign (Ascendant): ${result.rising.sign.symbol} ${result.rising.sign.name} (${result.rising.formattedDegree}) — Chart Ruler: ${result.chartRuler}`
        : `Rising Sign: Requires exact birth time & city`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Input Form */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor="smr-date" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
            Birth Date
          </label>
          <input
            id="smr-date"
            type="date"
            min="1900-01-01"
            max="2100-12-31"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="smr-time" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              Birth Time (Local)
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-600">
              <input
                type="checkbox"
                checked={timeUnknown}
                onChange={(e) => setTimeUnknown(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-primary"
              />
              Unknown time
            </label>
          </div>
          <input
            id="smr-time"
            type="time"
            value={birthTime}
            disabled={timeUnknown}
            onChange={(e) => setBirthTime(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-sm font-medium text-slate-900 disabled:cursor-not-allowed disabled:opacity-50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div>
          <label htmlFor="smr-city" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
            Birth City / Nearest Region
          </label>
          <select
            id="smr-city"
            value={cityId}
            onChange={(e) => handleCityChange(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            {BIRTH_CITY_PRESETS.map((city) => (
              <option key={city.id} value={city.id}>
                {city.label}
              </option>
            ))}
            <option value="custom">Custom Latitude / Longitude &amp; UTC Offset…</option>
          </select>
        </div>
      </div>

      {/* DST toggle + optional custom coordinates */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-low/60 px-4 py-3 text-xs text-slate-700">
        <label className="inline-flex cursor-pointer items-center gap-2 font-medium">
          <input
            type="checkbox"
            checked={dstActive}
            onChange={(e) => setDstActive(e.target.checked)}
            className="h-4 w-4 rounded accent-primary"
          />
          <span>
            Born during Daylight Saving Time (+1h summer clock) &mdash; Active UTC offset:{' '}
            <strong>UTC{effectiveUtcOffset >= 0 ? `+${effectiveUtcOffset}` : effectiveUtcOffset}</strong>
          </span>
        </label>
        <button
          type="button"
          onClick={() => {
            setCustomMode((prev) => !prev);
            if (!customMode) setCityId('custom');
          }}
          className="cursor-pointer font-semibold text-primary hover:underline"
        >
          {customMode ? 'Hide coordinates' : 'Edit exact lat / lon'}
        </button>
      </div>

      {customMode && (
        <div className="grid gap-3 rounded-xl border border-outline-variant bg-surface-container-low/50 p-4 sm:grid-cols-3">
          <div>
            <label htmlFor="smr-lat" className="block text-xs font-semibold text-slate-700">
              Latitude (-90 to +90, N+)
            </label>
            <input
              id="smr-lat"
              type="number"
              step="0.01"
              min="-90"
              max="90"
              value={latitude}
              onChange={(e) => setLatitude(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="smr-lon" className="block text-xs font-semibold text-slate-700">
              Longitude (-180 to +180, E+)
            </label>
            <input
              id="smr-lon"
              type="number"
              step="0.01"
              min="-180"
              max="180"
              value={longitude}
              onChange={(e) => setLongitude(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="smr-utc" className="block text-xs font-semibold text-slate-700">
              Standard UTC Offset (hours)
            </label>
            <input
              id="smr-utc"
              type="number"
              step="0.5"
              min="-12"
              max="14"
              value={utcOffset}
              onChange={(e) => setUtcOffset(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm text-slate-900"
            />
          </div>
        </div>
      )}

      {/* Results Display */}
      {!result ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Please enter a valid birth date between 1900 and 2100 to calculate your Big Three chart.
        </div>
      ) : (
        <div className="space-y-5">
          {/* Big Three Cards */}
          <div className="grid gap-4 md:grid-cols-3">
            {/* Sun Sign */}
            <div className="rounded-2xl border border-outline-variant bg-surface-container-low/50 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  Sun Sign · Core Identity
                </span>
                <span className="text-2xl" aria-hidden="true">
                  {result.sun.sign.symbol}
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">{result.sun.sign.name}</p>
              <p className="mt-0.5 text-xs font-semibold text-slate-500">
                {result.sun.formattedDegree} {result.sun.sign.name} ({result.sun.sign.dateRange})
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${ELEMENT_BADGE_STYLES[result.sun.sign.element]}`}
                >
                  {result.sun.sign.element}
                </span>
                <span className="rounded-full border border-outline-variant bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                  {result.sun.sign.modality}
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-600">{result.sun.sign.sunTrait}</p>
            </div>

            {/* Moon Sign */}
            <div className="rounded-2xl border border-outline-variant bg-surface-container-low/50 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  Moon Sign · Inner Emotions
                </span>
                <span className="text-2xl" aria-hidden="true">
                  {result.moon.sign.symbol}
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">{result.moon.sign.name}</p>
              <p className="mt-0.5 text-xs font-semibold text-slate-500">
                {result.timeUnknown && result.moonDayRange.changesDuringDay
                  ? `Cusp day: ${result.moonDayRange.startSign.name} → ${result.moonDayRange.endSign.name}`
                  : `${result.moon.formattedDegree} ${result.moon.sign.name}`}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${ELEMENT_BADGE_STYLES[result.moon.sign.element]}`}
                >
                  {result.moon.sign.element}
                </span>
                <span className="rounded-full border border-outline-variant bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                  {result.moon.sign.modality}
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-600">
                {result.moon.sign.moonTrait}
              </p>
            </div>

            {/* Rising Sign */}
            <div className="rounded-2xl border border-outline-variant bg-surface-container-low/50 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  Rising Sign · Ascendant (1st House)
                </span>
                <span className="text-2xl" aria-hidden="true">
                  {result.rising ? result.rising.sign.symbol : '✦'}
                </span>
              </div>
              {result.rising ? (
                <>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900">
                    {result.rising.sign.name}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-500">
                    {result.rising.formattedDegree} {result.rising.sign.name} · Ruler:{' '}
                    {result.chartRuler}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${ELEMENT_BADGE_STYLES[result.rising.sign.element]}`}
                    >
                      {result.rising.sign.element}
                    </span>
                    <span className="rounded-full border border-outline-variant bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                      {result.rising.sign.modality}
                    </span>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-600">
                    {result.rising.sign.risingTrait}
                  </p>
                </>
              ) : (
                <>
                  <p className="mt-2 text-xl font-extrabold text-slate-700">Birth Time Needed</p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    The Ascendant shifts zodiac signs roughly every 2 hours as Earth rotates.
                    Uncheck <strong>Unknown time</strong> and enter your birth time from your birth
                    certificate to calculate your exact Rising Sign and Chart Ruler.
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Element & Chart Diagnostics Bar */}
          <div className="flex flex-col gap-4 rounded-2xl border border-outline-variant bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Big Three Element Balance &amp; Ephemeris Summary
              </p>
              <div className="flex flex-wrap gap-2 text-xs font-semibold text-slate-800">
                <span>Fire: {result.elementBalance.Fire}</span>
                <span>&bull;</span>
                <span>Earth: {result.elementBalance.Earth}</span>
                <span>&bull;</span>
                <span>Air: {result.elementBalance.Air}</span>
                <span>&bull;</span>
                <span>Water: {result.elementBalance.Water}</span>
                {result.chartRuler && (
                  <>
                    <span>&bull;</span>
                    <span className="text-primary">Chart Ruler: {result.chartRuler}</span>
                  </>
                )}
              </div>
              {result.timeUnknown && !result.moonDayRange.changesDuringDay && (
                <p className="text-xs text-emerald-700">
                  Good news: The Moon stayed in <strong>{result.moon.sign.name}</strong> all day on{' '}
                  {birthDate}, so your Moon Sign is confirmed even without an exact birth time.
                </p>
              )}
              {result.polarWarning && (
                <p className="text-xs text-amber-800">
                  High-latitude birth note: Ascendant angles near polar latitudes (±66.4°+) are
                  approximated because the ecliptic aligns closely with the horizon.
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
            >
              {copied ? 'Copied Big Three!' : 'Copy Big Three Summary'}
            </button>
          </div>

          <p className="text-xs leading-relaxed text-slate-500">
            <strong>Calculation Note:</strong> Uses Tropical Western zodiac coordinates computed
            locally via Meeus solar/lunar ephemeris and Local Sidereal Time formulas. Astrology
            interpretations are provided for cultural interest and personal reflection.
          </p>
        </div>
      )}
    </div>
  );
}
