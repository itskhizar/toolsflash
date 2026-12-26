export type PayPeriod = 'annual' | 'monthly' | 'biweekly' | 'weekly' | 'daily' | 'hourly';

export interface SalaryCalcInput {
  amount: number;
  period: PayPeriod;
  hoursPerWeek: number;
  daysPerWeek: number;
  paidWeeksPerYear: number;
  unpaidWeeksOff?: number;
  overtimeHoursPerWeek?: number;
  overtimeMultiplier?: number;
  taxRatePercent?: number;
}

export interface SalaryRow {
  hourly: number;
  daily: number;
  weekly: number;
  biweekly: number;
  semiMonthly: number;
  monthly: number;
  annual: number;
}

export interface SalaryBreakdown {
  gross: SalaryRow;
  net: SalaryRow;
  overtimeAnnual: number;
  taxAnnual: number;
  effectiveHourly: number;
  workingWeeks: number;
  totalAnnualHours: number;
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function calculateSalaryBreakdown(input: SalaryCalcInput): SalaryBreakdown {
  const amount = Math.max(0, Number.isFinite(input.amount) ? input.amount : 0);
  const hoursPerWeek = Math.max(1, Math.min(168, input.hoursPerWeek || 40));
  const daysPerWeek = Math.max(1, Math.min(7, input.daysPerWeek || 5));
  const paidWeeks = Math.max(1, Math.min(52, input.paidWeeksPerYear || 52));
  const unpaidWeeksOff = Math.max(0, Math.min(paidWeeks - 1, input.unpaidWeeksOff || 0));
  const workingWeeks = Math.max(1, paidWeeks - unpaidWeeksOff);
  const overtimeHours = Math.max(0, Math.min(80, input.overtimeHoursPerWeek || 0));
  const overtimeMult = Math.max(1, Math.min(4, input.overtimeMultiplier || 1.5));
  const taxRate = Math.max(0, Math.min(80, input.taxRatePercent || 0)) / 100;

  let baseAnnual = 0;
  switch (input.period) {
    case 'annual':
      baseAnnual = amount;
      break;
    case 'monthly':
      baseAnnual = amount * 12;
      break;
    case 'biweekly':
      baseAnnual = amount * (paidWeeks / 2);
      break;
    case 'weekly':
      baseAnnual = amount * paidWeeks;
      break;
    case 'daily':
      baseAnnual = amount * daysPerWeek * workingWeeks;
      break;
    case 'hourly':
      baseAnnual = amount * hoursPerWeek * workingWeeks;
      break;
  }

  const baseHourly = baseAnnual / (hoursPerWeek * workingWeeks);
  const overtimeAnnual = overtimeHours * baseHourly * overtimeMult * workingWeeks;
  const totalGrossAnnual = baseAnnual + overtimeAnnual;
  const totalAnnualHours = (hoursPerWeek + overtimeHours) * workingWeeks;

  const buildRow = (annualVal: number): SalaryRow => ({
    hourly: round2(annualVal / (hoursPerWeek * workingWeeks)),
    daily: round2(annualVal / (daysPerWeek * workingWeeks)),
    weekly: round2(annualVal / workingWeeks),
    biweekly: round2(annualVal / (paidWeeks / 2)),
    semiMonthly: round2(annualVal / 24),
    monthly: round2(annualVal / 12),
    annual: round2(annualVal),
  });

  const taxAnnual = round2(totalGrossAnnual * taxRate);
  const totalNetAnnual = Math.max(0, totalGrossAnnual - taxAnnual);

  return {
    gross: buildRow(totalGrossAnnual),
    net: buildRow(totalNetAnnual),
    overtimeAnnual: round2(overtimeAnnual),
    taxAnnual,
    effectiveHourly: round2(totalGrossAnnual / totalAnnualHours),
    workingWeeks,
    totalAnnualHours: round2(totalAnnualHours),
  };
}

export function salaryBreakdownToCsv(
  b: SalaryBreakdown,
  currencySymbol: string
): string {
  const rows: [string, number, number][] = [
    ['Hourly', b.gross.hourly, b.net.hourly],
    ['Daily', b.gross.daily, b.net.daily],
    ['Weekly', b.gross.weekly, b.net.weekly],
    ['Biweekly', b.gross.biweekly, b.net.biweekly],
    ['Semi-Monthly', b.gross.semiMonthly, b.net.semiMonthly],
    ['Monthly', b.gross.monthly, b.net.monthly],
    ['Annual', b.gross.annual, b.net.annual],
  ];
  return [
    `Period,Gross (${currencySymbol}),Estimated Net (${currencySymbol})`,
    ...rows.map(([label, g, n]) => `${label},${g.toFixed(2)},${n.toFixed(2)}`),
  ].join('\n');
}
