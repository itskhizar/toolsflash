export interface GeoCity {
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

export interface WeatherConditionMeta {
  label: string;
  emoji: string;
}

export const POPULAR_CITIES: GeoCity[] = [
  { name: 'New York', country: 'United States', admin1: 'New York', latitude: 40.7128, longitude: -74.006 },
  { name: 'London', country: 'United Kingdom', admin1: 'England', latitude: 51.5072, longitude: -0.1276 },
  { name: 'Dubai', country: 'United Arab Emirates', latitude: 25.2048, longitude: 55.2708 },
  { name: 'Lahore', country: 'Pakistan', admin1: 'Punjab', latitude: 31.5204, longitude: 74.3587 },
  { name: 'Tokyo', country: 'Japan', latitude: 35.6762, longitude: 139.6503 },
  { name: 'Sydney', country: 'Australia', admin1: 'New South Wales', latitude: -33.8688, longitude: 151.2093 },
];

export function cToF(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

export function formatTemp(celsius: number, unit: 'C' | 'F'): string {
  const val = unit === 'F' ? cToF(celsius) : celsius;
  return `${Math.round(val)}°${unit}`;
}

export function kmhToMph(kmh: number): number {
  return kmh * 0.621371;
}

export function describeWeatherCode(code: number): WeatherConditionMeta {
  if (code === 0) return { label: 'Clear Sky', emoji: '☀️' };
  if (code === 1) return { label: 'Mainly Clear', emoji: '🌤️' };
  if (code === 2) return { label: 'Partly Cloudy', emoji: '⛅' };
  if (code === 3) return { label: 'Overcast', emoji: '☁️' };
  if (code === 45 || code === 48) return { label: 'Foggy', emoji: '🌫️' };
  if (code >= 51 && code <= 57) return { label: 'Drizzle', emoji: '🌦️' };
  if (code >= 61 && code <= 67) return { label: 'Rain', emoji: '🌧️' };
  if (code >= 71 && code <= 77) return { label: 'Snow', emoji: '❄️' };
  if (code >= 80 && code <= 82) return { label: 'Rain Showers', emoji: '🌦️' };
  if (code >= 85 && code <= 86) return { label: 'Snow Showers', emoji: '🌨️' };
  if (code >= 95) return { label: 'Thunderstorm', emoji: '⛈️' };
  return { label: 'Variable Conditions', emoji: '🌡️' };
}

export function formatDayLabel(isoDate: string, idx: number): string {
  if (idx === 0) return 'Today';
  const d = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function formatHourLabel(isoTime: string): string {
  const d = new Date(isoTime);
  if (Number.isNaN(d.getTime())) return isoTime.slice(11, 16);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
}
