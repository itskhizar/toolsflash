import { useCallback, useEffect, useState } from 'react';
import { CloudRain, Droplets, Loader2, MapPin, Search, Sun, Wind } from 'lucide-react';
import {
  describeWeatherCode,
  formatDayLabel,
  formatHourLabel,
  formatTemp,
  kmhToMph,
  POPULAR_CITIES,
  type GeoCity,
} from './logic';

interface WeatherPayload {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    weather_code: number;
    wind_speed_10m: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    precipitation_probability: number[];
    weather_code: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    uv_index_max: number[];
  };
}

export default function WeatherForecast() {
  const [query, setQuery] = useState('');
  const [unit, setUnit] = useState<'C' | 'F'>('C');
  const [city, setCity] = useState<GeoCity>(POPULAR_CITIES[0]);
  const [weather, setWeather] = useState<WeatherPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchForecast = useCallback(async (target: GeoCity) => {
    setLoading(true);
    setError(null);
    setCity(target);
    try {
      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${target.latitude}&longitude=${target.longitude}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
        `&hourly=temperature_2m,precipitation_probability,weather_code` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max` +
        `&timezone=auto&forecast_days=7`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Weather service temporarily unavailable.');
      const data = (await res.json()) as WeatherPayload;
      setWeather(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load weather forecast right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchForecast(POPULAR_CITIES[0]);
  }, [fetchForecast]);

  const handleCitySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=1&language=en&format=json`
      );
      if (!geoRes.ok) throw new Error('City search service temporarily unavailable.');
      const geoData = (await geoRes.json()) as { results?: GeoCity[] };
      const match = geoData.results?.[0];
      if (!match) {
        setError(`No matching city found for "${trimmed}". Try another city name.`);
        setLoading(false);
        return;
      }
      await fetchForecast(match);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search city.');
      setLoading(false);
    }
  };

  const handleUseMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setError('Geolocation is not supported in this browser.');
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        void fetchForecast({
          name: 'Your Location',
          country: `${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      },
      () => {
        setError('Location permission denied. Search any city manually above.');
        setLoading(false);
      },
      { timeout: 8000 }
    );
  };

  const currentMeta = weather ? describeWeatherCode(weather.current.weather_code) : null;
  const nowHourIdx = weather
    ? Math.max(
        0,
        weather.hourly.time.findIndex((t) => new Date(t).getTime() >= Date.now() - 3600_000)
      )
    : 0;
  const next12Hours = weather
    ? weather.hourly.time.slice(nowHourIdx, nowHourIdx + 12).map((time, idx) => ({
        time,
        temp: weather.hourly.temperature_2m[nowHourIdx + idx],
        rain: weather.hourly.precipitation_probability[nowHourIdx + idx] ?? 0,
        code: weather.hourly.weather_code[nowHourIdx + idx],
      }))
    : [];

  return (
    <div className="space-y-6">
      {/* Search & Unit Controls */}
      <div className="rounded-2xl border border-outline-variant bg-surface p-5 sm:p-6">
        <form onSubmit={handleCitySearch} className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any city worldwide (e.g. London, Karachi, Toronto, Paris)..."
              className="w-full rounded-xl border border-outline-variant bg-surface-container/40 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white hover:opacity-90 disabled:opacity-60 sm:flex-none"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              Search
            </button>
            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={loading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:border-primary hover:text-primary"
            >
              <MapPin className="h-4 w-4" />
              <span className="hidden sm:inline">My Location</span>
            </button>
            <div className="inline-flex overflow-hidden rounded-xl border border-outline-variant">
              {(['C', 'F'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnit(u)}
                  className={`cursor-pointer px-3 py-2 text-xs font-bold ${
                    unit === u ? 'bg-slate-900 text-white' : 'bg-surface text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  °{u}
                </button>
              ))}
            </div>
          </div>
        </form>

        {/* Quick Cities */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Popular:</span>
          {POPULAR_CITIES.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => void fetchForecast(c)}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                city.name === c.name
                  ? 'bg-primary text-white'
                  : 'border border-outline-variant bg-surface text-slate-700 hover:border-primary hover:text-primary'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}
      </div>

      {/* Live Weather Dashboard */}
      {weather && currentMeta && (
        <>
          <div className="rounded-2xl border border-outline-variant bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 text-white shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-rose-300">
                  Live Conditions
                </p>
                <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                  {city.name}
                  {city.admin1 ? `, ${city.admin1}` : ''}
                </h2>
                <p className="text-xs text-slate-300">{city.country}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-4xl" aria-hidden="true">
                  {currentMeta.emoji}
                </span>
                <div className="text-right">
                  <div className="text-4xl font-extrabold tracking-tight">
                    {formatTemp(weather.current.temperature_2m, unit)}
                  </div>
                  <div className="text-xs font-medium text-slate-300">{currentMeta.label}</div>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-white/10 p-3">
                <div className="text-[11px] font-medium text-slate-300">Feels Like</div>
                <div className="mt-1 text-lg font-bold">
                  {formatTemp(weather.current.apparent_temperature, unit)}
                </div>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <div className="flex items-center gap-1 text-[11px] font-medium text-slate-300">
                  <Droplets className="h-3.5 w-3.5" /> Humidity
                </div>
                <div className="mt-1 text-lg font-bold">{weather.current.relative_humidity_2m}%</div>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <div className="flex items-center gap-1 text-[11px] font-medium text-slate-300">
                  <Wind className="h-3.5 w-3.5" /> Wind
                </div>
                <div className="mt-1 text-lg font-bold">
                  {unit === 'F'
                    ? `${Math.round(kmhToMph(weather.current.wind_speed_10m))} mph`
                    : `${Math.round(weather.current.wind_speed_10m)} km/h`}
                </div>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <div className="flex items-center gap-1 text-[11px] font-medium text-slate-300">
                  <Sun className="h-3.5 w-3.5" /> Peak UV Today
                </div>
                <div className="mt-1 text-lg font-bold">
                  {(weather.daily.uv_index_max[0] ?? 0).toFixed(1)}
                </div>
              </div>
            </div>
          </div>

          {/* Next 12 Hours */}
          <div className="rounded-2xl border border-outline-variant bg-surface p-5">
            <h3 className="mb-3 text-sm font-bold text-slate-900">Next 12 Hours</h3>
            <div className="flex gap-2.5 overflow-x-auto pb-2">
              {next12Hours.map((hr) => {
                const meta = describeWeatherCode(hr.code);
                return (
                  <div
                    key={hr.time}
                    className="flex min-w-[82px] shrink-0 flex-col items-center rounded-xl border border-outline-variant bg-surface-container/30 p-3 text-center"
                  >
                    <span className="text-[11px] font-semibold text-slate-500">
                      {formatHourLabel(hr.time)}
                    </span>
                    <span className="my-1.5 text-xl" aria-hidden="true">
                      {meta.emoji}
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {formatTemp(hr.temp, unit)}
                    </span>
                    <span className="mt-1 inline-flex items-center gap-0.5 text-[11px] font-medium text-sky-700">
                      <CloudRain className="h-3 w-3" />
                      {hr.rain}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 7-Day Forecast */}
          <div className="rounded-2xl border border-outline-variant bg-surface p-5">
            <h3 className="mb-3 text-sm font-bold text-slate-900">7-Day Forecast</h3>
            <div className="divide-y divide-outline-variant/60">
              {weather.daily.time.map((dateStr, idx) => {
                const meta = describeWeatherCode(weather.daily.weather_code[idx]);
                const hi = weather.daily.temperature_2m_max[idx];
                const lo = weather.daily.temperature_2m_min[idx];
                const rain = weather.daily.precipitation_probability_max[idx] ?? 0;
                return (
                  <div
                    key={dateStr}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                  >
                    <span className="w-32 font-semibold text-slate-900">
                      {formatDayLabel(dateStr, idx)}
                    </span>
                    <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
                      <span aria-hidden="true">{meta.emoji}</span>
                      {meta.label}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700">
                      <CloudRain className="h-3.5 w-3.5" />
                      {rain}%
                    </span>
                    <span className="font-bold text-slate-900">
                      {formatTemp(hi, unit)}{' '}
                      <span className="font-normal text-slate-500">/ {formatTemp(lo, unit)}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
