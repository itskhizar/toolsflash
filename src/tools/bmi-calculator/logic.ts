export type BmiCategory = 'Underweight' | 'Normal Weight' | 'Overweight' | 'Obese';

export interface BmiResult {
  bmi: number;
  category: BmiCategory;
  bmiPrime: number;
  healthyMinKg: number;
  healthyMaxKg: number;
  healthyMinLbs: number;
  healthyMaxLbs: number;
}

export function calculateBmiMetric(weightKg: number, heightCm: number): BmiResult {
  const hM = Math.max(0.5, heightCm / 100);
  const w = Math.max(1, weightKg);
  const bmi = w / (hM * hM);

  let category: BmiCategory = 'Normal Weight';
  if (bmi < 18.5) category = 'Underweight';
  else if (bmi < 25) category = 'Normal Weight';
  else if (bmi < 30) category = 'Overweight';
  else category = 'Obese';

  const healthyMinKg = 18.5 * hM * hM;
  const healthyMaxKg = 24.9 * hM * hM;

  return {
    bmi: Number(bmi.toFixed(1)),
    category,
    bmiPrime: Number((bmi / 25).toFixed(2)),
    healthyMinKg: Number(healthyMinKg.toFixed(1)),
    healthyMaxKg: Number(healthyMaxKg.toFixed(1)),
    healthyMinLbs: Number((healthyMinKg * 2.20462).toFixed(1)),
    healthyMaxLbs: Number((healthyMaxKg * 2.20462).toFixed(1)),
  };
}

export function imperialToMetric(feet: number, inches: number, lbs: number): {
  heightCm: number;
  weightKg: number;
} {
  const totalInches = Math.max(12, feet * 12 + inches);
  return {
    heightCm: totalInches * 2.54,
    weightKg: Math.max(1, lbs) * 0.45359237,
  };
}
