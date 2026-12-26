import { useEffect, useMemo, useState } from 'react';
import { Check, Clock, Copy, Moon, Plus, Sun, X } from 'lucide-react';
import {
  buildMeetingScheduleText,
  formatTimeInZone,
  WORLD_CITIES,
  zonedWallTimeToUtc,
} from './logic';

const DEFAULT_CITY_IDS = ['nyc', 'lon', 'dxb', 'khi', 'tyo', 'syd'];

export default function WorldClockTimezoneConverter() {
  const [now, setNow] = useState(() => new Date());
  const [use24Hour, setUse24Hour] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>(DEFAULT_CITY_IDS);
  const [addCityId, setAddCityId] = useState('tor');

  // Meeting converter state
  const [sourceZone, setSourceZone] = useState('America/New_York');
  const [meetingDateStr, setMeetingDateStr] = useState(() => new Date().toISOString().slice(0, 10));
  const [meetingTimeStr, setMeetingTimeStr] = useState('10:00');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const selectedCities = useMemo(
    () =>
      selectedIds
        .map((id) => WORLD_CITIES.find((c) => c.id === id))
        .filter((c): c is (typeof WORLD_CITIES)[number] => Boolean(c)),
    [selectedIds]
  );

  const availableToAdd = useMemo(
    () => WORLD_CITIES.filter((c) => !selectedIds.includes(c.id)),
    [selectedIds]
  );

  const convertedInstant = useMemo(
    () => zonedWallTimeToUtc(meetingDateStr, meetingTimeStr, sourceZone),
    [meetingDateStr, meetingTimeStr, sourceZone]
  );

  const handleAddCity = () => {
    const target = availableToAdd.find((c) => c.id === addCityId) ?? availableToAdd[0];
    if (!target) return;
    setSelectedIds((prev) => [...prev, target.id]);
    const nextAvail = availableToAdd.find((c) => c.id !== target.id);
    if (nextAvail) setAddCityId(nextAvail.id);
  };

  const handleRemoveCity = (id: string) => {
    if (selectedIds.length <= 1) return;
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  };

  const copySchedule = async () => {
    try {
      const text = buildMeetingScheduleText(convertedInstant, selectedCities, use24Hour);
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-outline-variant bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          <span className="text-sm font-bold text-slate-900">Live World Clocks</span>
          <div className="ml-2 inline-flex overflow-hidden rounded-lg border border-outline-variant">
            <button
              type="button"
              onClick={() => setUse24Hour(false)}
              className={`cursor-pointer px-2.5 py-1 text-xs font-bold ${
                !use24Hour ? 'bg-slate-900 text-white' : 'bg-surface text-slate-700'
              }`}
            >
              12h
            </button>
            <button
              type="button"
              onClick={() => setUse24Hour(true)}
              className={`cursor-pointer px-2.5 py-1 text-xs font-bold ${
                use24Hour ? 'bg-slate-900 text-white' : 'bg-surface text-slate-700'
              }`}
            >
              24h
            </button>
          </div>
        </div>

        {availableToAdd.length > 0 && (
          <div className="flex items-center gap-2">
            <select
              aria-label="Add city clock"
              value={availableToAdd.some((c) => c.id === addCityId) ? addCityId : availableToAdd[0].id}
              onChange={(e) => setAddCityId(e.target.value)}
              className="rounded-xl border border-outline-variant bg-surface px-3 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-primary"
            >
              {availableToAdd.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.city} ({c.country})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAddCity}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" /> Add City
            </button>
          </div>
        )}
      </div>

      {/* Live Clocks Grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {selectedCities.map((c) => {
          const info = formatTimeInZone(now, c.timeZone, use24Hour);
          return (
            <div
              key={c.id}
              className="relative rounded-2xl border border-outline-variant bg-surface p-4 shadow-xs"
            >
              {selectedCities.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveCity(c.id)}
                  aria-label={`Remove ${c.city}`}
                  className="absolute right-3 top-3 cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                {info.isDaytime ? (
                  <Sun className="h-3.5 w-3.5 text-amber-500" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-indigo-500" />
                )}
                <span>{info.offset}</span>
              </div>
              <div className="mt-1 text-base font-bold text-slate-900">{c.city}</div>
              <div className="mt-2 font-mono text-2xl font-extrabold tracking-tight text-primary">
                {info.time}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {info.date} &bull; {c.country}
              </div>
            </div>
          );
        })}
      </div>

      {/* Meeting Time Converter */}
      <div className="rounded-2xl border border-outline-variant bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Meeting Time Zone Converter</h2>
            <p className="text-xs text-slate-500">
              Pick a date and time in one city to convert across all your selected cities with automatic DST.
            </p>
          </div>
          <button
            type="button"
            onClick={copySchedule}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-white hover:opacity-90"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied Schedule' : 'Copy Meeting Times'}
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="source-tz" className="text-xs font-semibold text-slate-700">
              Source City / Time Zone
            </label>
            <select
              id="source-tz"
              value={sourceZone}
              onChange={(e) => setSourceZone(e.target.value)}
              className="mt-1 w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm text-slate-900 outline-none focus:border-primary"
            >
              {WORLD_CITIES.map((c) => (
                <option key={c.id} value={c.timeZone}>
                  {c.city} ({c.country})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="meeting-date" className="text-xs font-semibold text-slate-700">
              Date
            </label>
            <input
              id="meeting-date"
              type="date"
              value={meetingDateStr}
              onChange={(e) => setMeetingDateStr(e.target.value)}
              className="mt-1 w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm text-slate-900 outline-none focus:border-primary"
            />
          </div>
          <div>
            <label htmlFor="meeting-time" className="text-xs font-semibold text-slate-700">
              Time
            </label>
            <input
              id="meeting-time"
              type="time"
              value={meetingTimeStr}
              onChange={(e) => setMeetingTimeStr(e.target.value)}
              className="mt-1 w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm text-slate-900 outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="mt-5 divide-y divide-outline-variant/60 rounded-xl border border-outline-variant bg-surface-container/20 px-4">
          {selectedCities.map((c) => {
            const conv = formatTimeInZone(convertedInstant, c.timeZone, use24Hour);
            return (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
              >
                <div>
                  <span className="font-bold text-slate-900">{c.city}</span>{' '}
                  <span className="text-xs text-slate-500">({conv.offset})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">{conv.date}</span>
                  <span className="font-mono font-bold text-primary">{conv.time}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
