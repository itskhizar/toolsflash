export interface CurrencyInfo {
  code: string;
  name: string;
  symbol: string;
}

export const SUPPORTED_CURRENCIES: CurrencyInfo[] = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'PKR', name: 'Pakistani Rupee', symbol: 'Rs' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: '﷼' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$' },
  { code: 'MXN', name: 'Mexican Peso', symbol: 'MX$' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$' },
];

/**
 * Fallback reference rates relative to 1 USD (used immediately before/if live API responds).
 */
export const FALLBACK_USD_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  CAD: 1.38,
  AUD: 1.53,
  CHF: 0.88,
  JPY: 152.5,
  CNY: 7.22,
  INR: 84.5,
  PKR: 278.5,
  AED: 3.6725,
  SAR: 3.75,
  SGD: 1.34,
  NZD: 1.67,
  MXN: 19.8,
  BRL: 5.75,
};

export function convertCurrencyAmount(
  amount: number,
  fromCode: string,
  toCode: string,
  usdRates: Record<string, number> = FALLBACK_USD_RATES
): { result: number; unitRate: number } {
  const fromRate = usdRates[fromCode] ?? 1;
  const toRate = usdRates[toCode] ?? 1;
  const unitRate = toRate / fromRate;
  return {
    result: amount * unitRate,
    unitRate,
  };
}
