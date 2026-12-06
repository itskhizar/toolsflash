export type UnitCategoryId =
  | 'length'
  | 'weight'
  | 'temperature'
  | 'area'
  | 'volume'
  | 'speed'
  | 'data';

export interface UnitDef {
  id: string;
  label: string;
  symbol: string;
  toBase: number; // ignored for temperature
}

export const UNIT_CATEGORIES: Record<
  UnitCategoryId,
  { name: string; defaultFrom: string; defaultTo: string; units: UnitDef[] }
> = {
  length: {
    name: 'Length',
    defaultFrom: 'ft',
    defaultTo: 'm',
    units: [
      { id: 'mm', label: 'Millimeters', symbol: 'mm', toBase: 0.001 },
      { id: 'cm', label: 'Centimeters', symbol: 'cm', toBase: 0.01 },
      { id: 'm', label: 'Meters', symbol: 'm', toBase: 1 },
      { id: 'km', label: 'Kilometers', symbol: 'km', toBase: 1000 },
      { id: 'in', label: 'Inches', symbol: 'in', toBase: 0.0254 },
      { id: 'ft', label: 'Feet', symbol: 'ft', toBase: 0.3048 },
      { id: 'yd', label: 'Yards', symbol: 'yd', toBase: 0.9144 },
      { id: 'mi', label: 'Miles', symbol: 'mi', toBase: 1609.344 },
    ],
  },
  weight: {
    name: 'Weight / Mass',
    defaultFrom: 'lb',
    defaultTo: 'kg',
    units: [
      { id: 'mg', label: 'Milligrams', symbol: 'mg', toBase: 0.000001 },
      { id: 'g', label: 'Grams', symbol: 'g', toBase: 0.001 },
      { id: 'kg', label: 'Kilograms', symbol: 'kg', toBase: 1 },
      { id: 'oz', label: 'Ounces', symbol: 'oz', toBase: 0.028349523125 },
      { id: 'lb', label: 'Pounds', symbol: 'lb', toBase: 0.45359237 },
      { id: 'st', label: 'Stones (UK)', symbol: 'st', toBase: 6.35029318 },
      { id: 'ton', label: 'Metric Tons', symbol: 't', toBase: 1000 },
    ],
  },
  temperature: {
    name: 'Temperature',
    defaultFrom: 'f',
    defaultTo: 'c',
    units: [
      { id: 'f', label: 'Fahrenheit', symbol: '°F', toBase: 1 },
      { id: 'c', label: 'Celsius', symbol: '°C', toBase: 1 },
      { id: 'k', label: 'Kelvin', symbol: 'K', toBase: 1 },
    ],
  },
  area: {
    name: 'Area',
    defaultFrom: 'sqft',
    defaultTo: 'sqm',
    units: [
      { id: 'sqm', label: 'Square Meters', symbol: 'm²', toBase: 1 },
      { id: 'sqkm', label: 'Square Kilometers', symbol: 'km²', toBase: 1_000_000 },
      { id: 'sqft', label: 'Square Feet', symbol: 'ft²', toBase: 0.09290304 },
      { id: 'sqyd', label: 'Square Yards', symbol: 'yd²', toBase: 0.83612736 },
      { id: 'acre', label: 'Acres', symbol: 'ac', toBase: 4046.8564224 },
      { id: 'ha', label: 'Hectares', symbol: 'ha', toBase: 10_000 },
    ],
  },
  volume: {
    name: 'Volume',
    defaultFrom: 'gal',
    defaultTo: 'l',
    units: [
      { id: 'ml', label: 'Milliliters', symbol: 'mL', toBase: 0.001 },
      { id: 'l', label: 'Liters', symbol: 'L', toBase: 1 },
      { id: 'floz', label: 'US Fluid Ounces', symbol: 'fl oz', toBase: 0.0295735295625 },
      { id: 'cup', label: 'US Cups', symbol: 'cup', toBase: 0.2365882365 },
      { id: 'pt', label: 'US Pints', symbol: 'pt', toBase: 0.473176473 },
      { id: 'gal', label: 'US Gallons', symbol: 'gal', toBase: 3.785411784 },
    ],
  },
  speed: {
    name: 'Speed',
    defaultFrom: 'mph',
    defaultTo: 'kmh',
    units: [
      { id: 'ms', label: 'Meters / second', symbol: 'm/s', toBase: 1 },
      { id: 'kmh', label: 'Kilometers / hour', symbol: 'km/h', toBase: 1 / 3.6 },
      { id: 'mph', label: 'Miles / hour', symbol: 'mph', toBase: 0.44704 },
      { id: 'kt', label: 'Knots', symbol: 'kn', toBase: 0.514444444 },
    ],
  },
  data: {
    name: 'Digital Data',
    defaultFrom: 'mb',
    defaultTo: 'gb',
    units: [
      { id: 'b', label: 'Bytes', symbol: 'B', toBase: 1 },
      { id: 'kb', label: 'Kilobytes', symbol: 'KB', toBase: 1024 },
      { id: 'mb', label: 'Megabytes', symbol: 'MB', toBase: 1024 ** 2 },
      { id: 'gb', label: 'Gigabytes', symbol: 'GB', toBase: 1024 ** 3 },
      { id: 'tb', label: 'Terabytes', symbol: 'TB', toBase: 1024 ** 4 },
    ],
  },
};

export function convertUnit(
  value: number,
  category: UnitCategoryId,
  fromId: string,
  toId: string
): number {
  if (!Number.isFinite(value)) return 0;
  if (fromId === toId) return value;

  if (category === 'temperature') {
    let celsius = value;
    if (fromId === 'f') celsius = ((value - 32) * 5) / 9;
    else if (fromId === 'k') celsius = value - 273.15;

    if (toId === 'f') return (celsius * 9) / 5 + 32;
    if (toId === 'k') return celsius + 273.15;
    return celsius;
  }

  const units = UNIT_CATEGORIES[category].units;
  const fromUnit = units.find((u) => u.id === fromId);
  const toUnit = units.find((u) => u.id === toId);
  if (!fromUnit || !toUnit) return value;

  const baseVal = value * fromUnit.toBase;
  return baseVal / toUnit.toBase;
}
