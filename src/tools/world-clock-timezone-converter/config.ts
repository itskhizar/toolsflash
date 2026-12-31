import type { ToolConfig } from '@/lib/tool-types';

export const worldClockTimezoneConfig: ToolConfig = {
  slug: 'world-clock-timezone-converter',
  name: 'World Clock & Time Zone Converter',
  category: 'calculator',
  badge: 'Daily',
  privacyBadge: 'Calculated in your browser - zero tracking',
  seoTitle: 'World Clock & World Time Converter Live Free | ToolsFlash',
  seoDescription:
    'Live world clock converter and world time converter for global cities. Compare EST, PST, GMT, IST, PKT, and JST meetings with automatic DST free.',
  h1: 'World Clock & World Time Zone Converter (Live Global Time)',
  intro:
    'World Clock & Time Zone Converter displays live ticking times across global cities and converts any meeting date and time between time zones with automatic Daylight Saving Time handling.',
  shortDescription: 'Compare live city clocks and convert meeting times across time zones.',
  icon: 'date-diff',
  howTo: [
    'Review the live ticking world clocks or add extra cities from the global time zone picker.',
    'Toggle between 12-hour (AM/PM) and 24-hour format anytime.',
    'To schedule a call, pick a source city, date, and time in the Meeting Time Converter section.',
    'Click Copy Meeting Times to paste a clean, multi-zone schedule directly into Slack, email, or WhatsApp.',
  ],
  whyUse: [
    'Automatically adjusts for Daylight Saving Time (EST vs. EDT, GMT vs. BST) using your browser Intl IANA time zone database.',
    'Lets remote teams, freelancers, and travelers compare multiple global cities side by side without manual UTC math.',
    'Generates a ready-to-share meeting schedule across every selected city in one click.',
    'Runs 100% locally in your browser with zero API latency, zero signup, and offline support.',
  ],
  tips: [
    'Always convert using city names (like America/New_York or Europe/London) instead of fixed abbreviations so Daylight Saving shifts never cause missed calls.',
    'Use the Day/Night badge on each city card to spot respectful working hours before proposing a meeting slot.',
    'Check local destination weather next with our Live Weather Forecast tool before international travel.',
  ],
  privacyNote:
    'World Clock & Time Zone Converter runs completely inside your browser using native JavaScript Intl.DateTimeFormat APIs. Zero schedule data or preferences leave your device.',
  limitations: [
    'Relies on your device system clock for the live ticking reference time; an inaccurate OS clock will offset live readings.',
    'Covers major global IANA cities; smaller towns should select the nearest major city in the same regional time zone.',
    'Historical dates prior to modern IANA time zone rules may differ from local historical conventions.',
  ],
  faq: [
    {
      q: 'Does this Time Zone Converter automatically handle Daylight Saving Time (DST)?',
      a: 'Yes. Because it uses standard IANA city time zones via the browser Intl API, it automatically switches between Standard Time and Daylight Saving Time for the exact meeting date you select.',
    },
    {
      q: 'How do I convert EST, PST, GMT, PKT, or IST meeting times?',
      a: 'Select the source city (for example, New York for EST/EDT or London for GMT/BST), pick your meeting date and time, and every other city card updates instantly with the exact local time and date.',
    },
    {
      q: 'Does the World Clock work offline without an internet connection?',
      a: 'Yes. Once the page loads, all live clocks and time zone conversions run purely inside your browser with zero external server requests.',
    },
    {
      q: 'Can I copy all converted city times for a calendar invite or email?',
      a: 'Yes. Click Copy Meeting Times to copy a formatted multi-city schedule straight to your clipboard.',
    },
  ],
  related: ['weather-forecast', 'time-to-days-converter', 'date-difference-calculator', 'age-calculator'],
  keywords: [
    'world clock',
    'world clock live',
    'world clock converter',
    'world time converter',
    'world clock time converter',
    'time zone converter',
    'meeting time converter',
    'est to pkt converter',
    'utc to local time',
    'global time checker',
  ],
};
