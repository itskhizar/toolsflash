/**
 * Residential Solar Panel Savings, System Sizing (kW) & 25-Year Payback Calculator.
 * 100% browser-side educational home energy model.
 */

export interface SolarSavingsInput {
  monthlyElectricBill: number;
  electricityRatePerKwh: number; // e.g., $0.17 / kWh
  peakSunHoursPerDay: number; // e.g., 4.5 (North) .. 6.2 (Southwest)
  offsetTargetPct: number; // 50..100%
  costPerWatt: number; // e.g., $2.85 / W
  incentivePct: number; // e.g., 30% tax credit / state rebate (editable!)
  annualUtilityInflationPct: number; // e.g., 3.5%
  panelWattage?: number; // default 400W modern residential panel
}

export interface SolarYearRow {
  year: number;
  annualProductionKwh: number;
  utilityRate: number;
  annualSavings: number;
  cumulativeSavings: number;
  netCumulativePosition: number;
}

export interface SolarSavingsResult {
  monthlyUsageKwh: number;
  recommendedSystemKw: number;
  estimatedPanelCount: number;
  estimatedRoofAreaSqFt: number;
  grossSystemCost: number;
  estimatedIncentiveAmount: number;
  netSystemCost: number;
  year1ProductionKwh: number;
  year1AnnualSavings: number;
  year1MonthlySavings: number;
  paybackYears: number;
  lifetime25YrGrossSavings: number;
  lifetime25YrNetProfit: number;
  roi25YrPct: number;
  lifetimeCo2OffsetTons: number;
  yearlySchedule: SolarYearRow[];
}

export function calculateSolarSavings(input: SolarSavingsInput): SolarSavingsResult {
  const monthlyBill = Math.max(20, input.monthlyElectricBill || 180);
  const rate = Math.max(0.05, input.electricityRatePerKwh || 0.17);
  const sunHours = Math.max(2.5, Math.min(8, input.peakSunHoursPerDay || 4.8));
  const offsetRatio = Math.max(0.25, Math.min(1, (input.offsetTargetPct || 90) / 100));
  const costPerWatt = Math.max(1.2, input.costPerWatt || 2.85);
  const incentiveRatio = Math.max(0, Math.min(0.7, (input.incentivePct || 0) / 100));
  const utilityInflation = Math.max(0, Math.min(0.15, (input.annualUtilityInflationPct || 3.5) / 100));
  const panelWattage = Math.max(250, input.panelWattage || 400);

  // Typical 0.80 AC/DC derate factor (inverter losses, heat, shading)
  const derateFactor = 0.8;
  const monthlyUsageKwh = monthlyBill / rate;
  const targetAnnualKwh = monthlyUsageKwh * 12 * offsetRatio;

  const rawKw = targetAnnualKwh / (sunHours * 365 * derateFactor);
  const estimatedPanelCount = Math.max(4, Math.ceil((rawKw * 1000) / panelWattage));
  const recommendedSystemKw = Number(((estimatedPanelCount * panelWattage) / 1000).toFixed(2));
  const estimatedRoofAreaSqFt = Math.round(estimatedPanelCount * 18.5); // ~18.5 sq ft per 400W panel

  const grossSystemCost = Math.round(recommendedSystemKw * 1000 * costPerWatt);
  const estimatedIncentiveAmount = Math.round(grossSystemCost * incentiveRatio);
  const netSystemCost = Math.max(0, grossSystemCost - estimatedIncentiveAmount);

  const year1BaseKwh = recommendedSystemKw * sunHours * 365 * derateFactor;
  const annualDegradation = 0.005; // 0.5% / yr standard monocrystalline degradation

  const yearlySchedule: SolarYearRow[] = [];
  let cumulativeSavings = 0;
  let paybackYears = 25;
  let paybackFound = false;
  let total25YrKwh = 0;

  for (let year = 1; year <= 25; year++) {
    const prodKwh = year1BaseKwh * Math.pow(1 - annualDegradation, year - 1);
    const yrRate = rate * Math.pow(1 + utilityInflation, year - 1);
    const annualSavings = prodKwh * yrRate;
    const prevCum = cumulativeSavings;
    cumulativeSavings += annualSavings;
    total25YrKwh += prodKwh;

    if (!paybackFound && cumulativeSavings >= netSystemCost) {
      const needed = Math.max(0, netSystemCost - prevCum);
      const frac = annualSavings > 0 ? needed / annualSavings : 0;
      paybackYears = Number((year - 1 + frac).toFixed(1));
      paybackFound = true;
    }

    yearlySchedule.push({
      year,
      annualProductionKwh: Math.round(prodKwh),
      utilityRate: Number(yrRate.toFixed(3)),
      annualSavings: Math.round(annualSavings),
      cumulativeSavings: Math.round(cumulativeSavings),
      netCumulativePosition: Math.round(cumulativeSavings - netSystemCost),
    });
  }

  const year1AnnualSavings = yearlySchedule[0]?.annualSavings ?? 0;
  const lifetime25YrGrossSavings = Math.round(cumulativeSavings);
  const lifetime25YrNetProfit = Math.round(cumulativeSavings - netSystemCost);
  const roi25YrPct =
    netSystemCost > 0 ? Number(((lifetime25YrNetProfit / netSystemCost) * 100).toFixed(0)) : 0;
  // US EPA average ~0.00040 metric tons CO2 avoided per kWh
  const lifetimeCo2OffsetTons = Number((total25YrKwh * 0.0004).toFixed(1));

  return {
    monthlyUsageKwh: Math.round(monthlyUsageKwh),
    recommendedSystemKw,
    estimatedPanelCount,
    estimatedRoofAreaSqFt,
    grossSystemCost,
    estimatedIncentiveAmount,
    netSystemCost,
    year1ProductionKwh: Math.round(year1BaseKwh),
    year1AnnualSavings,
    year1MonthlySavings: Math.round(year1AnnualSavings / 12),
    paybackYears,
    lifetime25YrGrossSavings,
    lifetime25YrNetProfit,
    roi25YrPct,
    lifetimeCo2OffsetTons,
    yearlySchedule,
  };
}

export function solarScheduleToCsv(res: SolarSavingsResult): string {
  const header = 'Year,Production (kWh),Utility Rate ($/kWh),Annual Savings ($),Cumulative Savings ($),Net Profit/Loss ($)';
  const rows = res.yearlySchedule.map(
    (r) =>
      `${r.year},${r.annualProductionKwh},${r.utilityRate},${r.annualSavings},${r.cumulativeSavings},${r.netCumulativePosition}`
  );
  return [header, ...rows].join('\n');
}
