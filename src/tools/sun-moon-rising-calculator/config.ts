import type { ToolConfig } from '@/lib/tool-types';

export const sunMoonRisingCalculatorConfig: ToolConfig = {
  slug: 'sun-moon-rising-calculator',
  name: 'Sun, Moon & Rising Sign Calculator',
  category: 'calculator',
  badge: 'Big Three',
  privacyBadge: 'Calculated locally — birth data never sent',
  seoTitle: 'Sun, Moon & Rising Sign Calculator Free | ToolsFlash',
  seoDescription:
    'Calculate your astrology Big Three—Sun sign, Moon sign, and Rising sign (Ascendant)—with exact zodiac degrees, chart ruler, and elements locally.',
  h1: 'Free Sun, Moon & Rising Sign Calculator (Big Three)',
  intro:
    'Sun, Moon & Rising Sign Calculator computes your Tropical natal Big Three—Sun sign, Moon sign, and Rising sign (Ascendant)—with exact ecliptic degrees, chart ruler, and element balance directly inside your browser.',
  shortDescription: 'Find your Sun, Moon, and Rising (Ascendant) signs with exact zodiac degrees.',
  icon: 'age',
  howTo: [
    'Enter your Gregorian birth date using the date picker.',
    'Type your exact local birth time, or check Unknown time to verify your Sun and Moon signs.',
    'Select your nearest birth city (or enter custom latitude, longitude, and UTC offset) and toggle Daylight Saving Time if applicable.',
    'Review your Sun, Moon, and Rising signs with exact zodiac degrees, element balance, and copyable summary.',
  ],
  whyUse: [
    'Computes real solar and lunar ecliptic longitudes plus Local Sidereal Time Ascendant geometry locally in TypeScript.',
    'Reveals exact zodiac degrees, ruling planet (chart ruler), element balance, and Cardinal/Fixed/Mutable modalities.',
    'Checks whether the Moon changed signs during your birth date when your exact birth time is unknown.',
    'Runs 100% client-side with zero account registration and zero storage of personal birth details.',
  ],
  tips: [
    'Check your birth certificate or hospital record for the exact minute—the Rising sign shifts roughly every two hours.',
    'Enable the Daylight Saving Time (+1h) checkbox if you were born during summer clock months in regions observing DST.',
    'Choose Custom Coordinates if your hometown is more than 150 miles away from a listed preset city.',
  ],
  privacyNote:
    'Sun, Moon & Rising Sign Calculator runs all astronomical ephemeris and sidereal equations locally inside your browser tab. Your birth date, time, and city are never uploaded or saved.',
  limitations: [
    'Uses the Tropical Western zodiac system rather than the Sidereal / Vedic Lahiri ayanamsha.',
    'Requires manual Daylight Saving Time selection because historical local DST laws vary by year and municipality.',
    'Astrological traits and Big Three readings are intended strictly for cultural exploration and personal reflection.',
  ],
  faq: [
    {
      q: 'What are the Sun, Moon, and Rising signs in a birth chart?',
      a: 'Known as the Big Three, your Sun sign reflects core identity, your Moon sign represents emotional instincts, and your Rising sign (Ascendant) marks the 1st House zodiac sign rising on the eastern horizon at birth.',
    },
    {
      q: 'Can I find my Moon and Rising sign without my exact birth time?',
      a: 'You can always calculate your Sun sign and often confirm your Moon sign if the Moon stayed in one sign all day. However, calculating an accurate Rising sign requires an exact birth time and birth location.',
    },
    {
      q: 'Why does birth city matter for my Rising sign (Ascendant)?',
      a: 'The Ascendant depends on Local Sidereal Time and geographic latitude and longitude, because the eastern horizon points toward a different degree of the ecliptic from different cities at the same instant.',
    },
    {
      q: 'What is a Chart Ruler in natal astrology?',
      a: 'Your Chart Ruler is the traditional or modern planetary ruler of your Rising sign—for example, Mars for Aries Rising or Venus for Taurus and Libra Rising.',
    },
  ],
  related: ['chinese-gender-predictor', 'age-calculator', 'date-difference-calculator', 'world-clock-timezone-converter'],
  keywords: [
    'sun moon rising calculator',
    'sun moon and rising sign calculator',
    'rising sign calculator',
    'ascendant calculator',
    'moon sign calculator',
    'big 3 astrology calculator',
    'free birth chart calculator',
    'natal chart big three',
  ],
};
