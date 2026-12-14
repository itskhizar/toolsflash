import type { ToolConfig } from '@/lib/tool-types';

export const weatherForecastConfig: ToolConfig = {
  slug: 'weather-forecast',
  name: 'Weather Forecast',
  category: 'calculator',
  badge: 'Live',
  privacyBadge: 'Browser fetch via Open-Meteo - zero tracking',
  seoTitle: 'Live Weather Forecast - Hourly & 7-Day Weather | ToolsFlash',
  seoDescription:
    'Check live local weather, feels-like temp, humidity, wind, UV index, hourly rain, and 7-day forecasts for any city worldwide directly in your browser.',
  h1: 'Live Weather Forecast (Hourly & 7-Day City Weather)',
  intro:
    'Weather Forecast shows current conditions, feels-like temperature, wind speed, humidity, hourly rain chances, and a 7-day forecast for any city worldwide in your browser.',
  shortDescription: 'Check live temperature, hourly rain, wind, UV, and 7-day weather for any city.',
  icon: 'unit',
  howTo: [
    'Type any city, town, or postal area into the search bar and click Search (or select one of the quick popular cities).',
    'Optionally click Use My Location to fetch local weather using your browser geolocation coordinates.',
    'Toggle between Celsius (°C) and Fahrenheit (°F) anytime without re-running your search.',
    'Review the live current conditions, next 12-hour forecast strip, and 7-day daily high/low outlook.',
  ],
  whyUse: [
    'Loads fast with clean, distraction-free cards instead of cluttered weather portals packed with autoplay videos.',
    'Shows real-time temperature, feels-like temp, wind speed, humidity, UV index, and rain probability in one view.',
    'Runs directly in your browser using the open-source Open-Meteo API with zero account signup or server storage.',
    'Works smoothly on phones, tablets, and desktops for quick morning checks or travel planning.',
  ],
  tips: [
    'Switch between °C and °F using the top-right pill when checking destinations abroad.',
    'Check the hourly precipitation probability bar before commuting or scheduling outdoor errands.',
    'Pair this tool with our World Clock & Time Zone Converter when planning international flights or calls.',
  ],
  privacyNote:
    'Weather Forecast fetches public meteorological data directly from open-meteo.com (geocoding-api.open-meteo.com and api.open-meteo.com) inside your browser. ToolsFlash never stores your searches or GPS coordinates.',
  limitations: [
    'Requires an active internet connection so your browser can query Open-Meteo for up-to-date forecasts.',
    'Browser location detection only runs when you explicitly click Use My Location and grant browser permission.',
    'Forecast accuracy depends on regional numerical weather models provided by Open-Meteo; always follow official local weather alerts during severe storms.',
  ],
  faq: [
    {
      q: 'Where does the live weather data come from?',
      a: 'Your browser fetches open meteorological data directly from Open-Meteo, which combines high-resolution national weather service models (NOAA, ECMWF, DWD, and others) worldwide.',
    },
    {
      q: 'Does ToolsFlash store my city searches or GPS location?',
      a: 'No. City searches and optional browser geolocation stay strictly in your current browser tab and are never logged or saved on ToolsFlash servers.',
    },
    {
      q: 'Can I switch between Celsius and Fahrenheit?',
      a: 'Yes. Click the °C / °F toggle at the top of the tool to convert all current, hourly, and 7-day temperatures instantly.',
    },
    {
      q: 'How many days ahead does the weather forecast cover?',
      a: 'Every search returns current live conditions, the next 12 hours of hourly forecasts, and a complete 7-day daily outlook with high/low temperatures and rain probability.',
    },
  ],
  related: ['world-clock-timezone-converter', 'unit-converter', 'currency-converter', 'date-difference-calculator'],
  keywords: [
    'weather forecast',
    'live weather today',
    '7 day weather forecast',
    'hourly weather checker',
    'local weather online free',
    'city temperature search',
  ],
};
