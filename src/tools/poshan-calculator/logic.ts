/**
 * WHO Child Growth Standards (2006) LMS-based Growth Monitoring & Poshan Calculator Engine.
 * Supports children 0 to 60 months (0–5 years), boys and girls:
 * - Weight-for-Age Z-score (WAZ -> Underweight classification)
 * - Height/Length-for-Age Z-score (HAZ -> Stunting classification)
 * - Weight-for-Height/Length Z-score (WHZ -> Wasting / SAM / MAM / Overweight classification)
 * - BMI-for-Age Z-score (BAZ) & exact Percentile
 * - Optional MUAC (Mid-Upper Arm Circumference) screening for 6–59 months
 */

export type ChildGender = 'boy' | 'girl';

export type GrowthStatusLevel = 'normal' | 'moderate' | 'severe' | 'high';

export interface GrowthMetricResult {
  key: 'waz' | 'haz' | 'whz' | 'baz';
  label: string;
  shortLabel: string;
  zScore: number;
  percentile: number;
  medianReference: number;
  unit: string;
  status: string;
  level: GrowthStatusLevel;
  explanation: string;
}

export interface MuacResult {
  cm: number;
  status: string;
  level: GrowthStatusLevel;
  note: string;
}

export interface PoshanAssessment {
  gender: ChildGender;
  ageMonths: number;
  weightKg: number;
  heightCm: number;
  bmi: number;
  waz: GrowthMetricResult;
  haz: GrowthMetricResult;
  whz: GrowthMetricResult;
  baz: GrowthMetricResult;
  muac: MuacResult | null;
  overallStatus: 'Healthy Growth' | 'Moderate Attention Needed (MAM / Moderate Risk)' | 'Urgent Medical Follow-Up (SAM / Severe Risk)' | 'Above Normal Weight Range';
  overallLevel: GrowthStatusLevel;
  summaryText: string;
}

interface LmsPoint {
  x: number; // age in months OR height in cm
  L: number;
  M: number;
  S: number;
}

// WHO 2006 Weight-for-Age LMS anchors (0–60 months)
const WFA_BOYS: LmsPoint[] = [
  { x: 0, L: 0.3487, M: 3.3464, S: 0.14602 },
  { x: 1, L: 0.2297, M: 4.4709, S: 0.13395 },
  { x: 2, L: 0.197, M: 5.5675, S: 0.12385 },
  { x: 3, L: 0.1738, M: 6.3762, S: 0.11727 },
  { x: 6, L: 0.1395, M: 7.934, S: 0.10958 },
  { x: 9, L: 0.1128, M: 8.9014, S: 0.10681 },
  { x: 12, L: 0.082, M: 9.6479, S: 0.1066 },
  { x: 18, L: 0.0156, M: 10.9429, S: 0.10796 },
  { x: 24, L: -0.0437, M: 12.1515, S: 0.11011 },
  { x: 30, L: -0.0928, M: 13.3084, S: 0.11258 },
  { x: 36, L: -0.1319, M: 14.3429, S: 0.11535 },
  { x: 42, L: -0.1628, M: 15.3292, S: 0.11845 },
  { x: 48, L: -0.1869, M: 16.3489, S: 0.12174 },
  { x: 54, L: -0.2054, M: 17.3424, S: 0.12516 },
  { x: 60, L: -0.2187, M: 18.3366, S: 0.12867 },
];

const WFA_GIRLS: LmsPoint[] = [
  { x: 0, L: 0.3809, M: 3.2322, S: 0.14171 },
  { x: 1, L: 0.1714, M: 4.1873, S: 0.13724 },
  { x: 2, L: 0.0962, M: 5.1282, S: 0.1300 },
  { x: 3, L: 0.0402, M: 5.8458, S: 0.12619 },
  { x: 6, L: -0.0756, M: 7.297, S: 0.12268 },
  { x: 9, L: -0.1516, M: 8.2254, S: 0.12046 },
  { x: 12, L: -0.2016, M: 8.9481, S: 0.11906 },
  { x: 18, L: -0.2643, M: 10.2315, S: 0.11809 },
  { x: 24, L: -0.3042, M: 11.4775, S: 0.11867 },
  { x: 30, L: -0.3312, M: 12.6904, S: 0.12082 },
  { x: 36, L: -0.3522, M: 13.8503, S: 0.12377 },
  { x: 42, L: -0.3698, M: 14.9547, S: 0.12731 },
  { x: 48, L: -0.3849, M: 16.0697, S: 0.13128 },
  { x: 54, L: -0.3981, M: 17.1525, S: 0.13561 },
  { x: 60, L: -0.4095, M: 18.2193, S: 0.14017 },
];

// WHO 2006 Length/Height-for-Age LMS anchors (0–60 months, L = 1 for normal distribution)
const HFA_BOYS: LmsPoint[] = [
  { x: 0, L: 1, M: 49.8842, S: 0.03795 },
  { x: 1, L: 1, M: 54.7244, S: 0.03557 },
  { x: 2, L: 1, M: 58.4249, S: 0.03424 },
  { x: 3, L: 1, M: 61.4292, S: 0.03328 },
  { x: 6, L: 1, M: 67.6236, S: 0.03165 },
  { x: 9, L: 1, M: 71.9687, S: 0.03117 },
  { x: 12, L: 1, M: 75.7488, S: 0.03152 },
  { x: 18, L: 1, M: 82.2587, S: 0.03344 },
  { x: 24, L: 1, M: 87.1161, S: 0.0353 },
  { x: 30, L: 1, M: 91.9114, S: 0.03692 },
  { x: 36, L: 1, M: 96.0835, S: 0.03819 },
  { x: 42, L: 1, M: 99.895, S: 0.03923 },
  { x: 48, L: 1, M: 103.3273, S: 0.04016 },
  { x: 54, L: 1, M: 106.6634, S: 0.04102 },
  { x: 60, L: 1, M: 109.9638, S: 0.04182 },
];

const HFA_GIRLS: LmsPoint[] = [
  { x: 0, L: 1, M: 49.1477, S: 0.0379 },
  { x: 1, L: 1, M: 53.6872, S: 0.0364 },
  { x: 2, L: 1, M: 57.0673, S: 0.03568 },
  { x: 3, L: 1, M: 59.8029, S: 0.0352 },
  { x: 6, L: 1, M: 65.7311, S: 0.03448 },
  { x: 9, L: 1, M: 70.1435, S: 0.03448 },
  { x: 12, L: 1, M: 74.015, S: 0.03497 },
  { x: 18, L: 1, M: 80.7079, S: 0.03651 },
  { x: 24, L: 1, M: 85.7153, S: 0.03818 },
  { x: 30, L: 1, M: 90.7014, S: 0.03939 },
  { x: 36, L: 1, M: 95.0515, S: 0.04029 },
  { x: 42, L: 1, M: 99.0488, S: 0.04106 },
  { x: 48, L: 1, M: 102.7312, S: 0.04177 },
  { x: 54, L: 1, M: 106.1972, S: 0.04244 },
  { x: 60, L: 1, M: 109.447, S: 0.04308 },
];

// WHO 2006 Weight-for-Length/Height LMS anchors (45 cm to 120 cm)
const WFH_BOYS: LmsPoint[] = [
  { x: 45, L: -0.3521, M: 2.441, S: 0.09182 },
  { x: 50, L: -0.3521, M: 3.319, S: 0.0887 },
  { x: 55, L: -0.3521, M: 4.539, S: 0.0861 },
  { x: 60, L: -0.3521, M: 5.936, S: 0.084 },
  { x: 65, L: -0.3521, M: 7.269, S: 0.0825 },
  { x: 70, L: -0.3521, M: 8.431, S: 0.0814 },
  { x: 75, L: -0.3521, M: 9.524, S: 0.0806 },
  { x: 80, L: -0.3521, M: 10.614, S: 0.0802 },
  { x: 85, L: -0.3521, M: 11.714, S: 0.0801 },
  { x: 90, L: -0.3521, M: 12.912, S: 0.0803 },
  { x: 95, L: -0.3521, M: 14.083, S: 0.0811 },
  { x: 100, L: -0.3521, M: 15.391, S: 0.0823 },
  { x: 105, L: -0.3521, M: 16.824, S: 0.0839 },
  { x: 110, L: -0.3521, M: 18.429, S: 0.086 },
  { x: 115, L: -0.3521, M: 20.193, S: 0.0885 },
  { x: 120, L: -0.3521, M: 22.138, S: 0.0914 },
];

const WFH_GIRLS: LmsPoint[] = [
  { x: 45, L: -0.3833, M: 2.4607, S: 0.09029 },
  { x: 50, L: -0.3833, M: 3.362, S: 0.0891 },
  { x: 55, L: -0.3833, M: 4.504, S: 0.0879 },
  { x: 60, L: -0.3833, M: 5.792, S: 0.0869 },
  { x: 65, L: -0.3833, M: 7.041, S: 0.086 },
  { x: 70, L: -0.3833, M: 8.151, S: 0.0853 },
  { x: 75, L: -0.3833, M: 9.21, S: 0.0848 },
  { x: 80, L: -0.3833, M: 10.291, S: 0.0847 },
  { x: 85, L: -0.3833, M: 11.428, S: 0.0851 },
  { x: 90, L: -0.3833, M: 12.633, S: 0.0859 },
  { x: 95, L: -0.3833, M: 13.861, S: 0.0871 },
  { x: 100, L: -0.3833, M: 15.197, S: 0.0888 },
  { x: 105, L: -0.3833, M: 16.678, S: 0.0909 },
  { x: 110, L: -0.3833, M: 18.316, S: 0.0935 },
  { x: 115, L: -0.3833, M: 20.118, S: 0.0964 },
  { x: 120, L: -0.3833, M: 22.094, S: 0.0996 },
];

// WHO 2006 BMI-for-Age LMS anchors (0–60 months)
const BFA_BOYS: LmsPoint[] = [
  { x: 0, L: -0.0631, M: 13.4069, S: 0.0956 },
  { x: 3, L: 0.0825, M: 16.8891, S: 0.0842 },
  { x: 6, L: -0.0566, M: 17.3452, S: 0.0817 },
  { x: 12, L: -0.1784, M: 16.8211, S: 0.0804 },
  { x: 24, L: -0.2586, M: 16.0176, S: 0.0807 },
  { x: 36, L: -0.3017, M: 15.5542, S: 0.0819 },
  { x: 48, L: -0.3401, M: 15.3249, S: 0.0841 },
  { x: 60, L: -0.3827, M: 15.2072, S: 0.0872 },
];

const BFA_GIRLS: LmsPoint[] = [
  { x: 0, L: -0.0631, M: 13.3363, S: 0.0925 },
  { x: 3, L: 0.0442, M: 16.3652, S: 0.0869 },
  { x: 6, L: -0.0997, M: 16.8881, S: 0.0856 },
  { x: 12, L: -0.2206, M: 16.3578, S: 0.0853 },
  { x: 24, L: -0.3046, M: 15.6542, S: 0.0862 },
  { x: 36, L: -0.3518, M: 15.3676, S: 0.0884 },
  { x: 48, L: -0.3914, M: 15.2528, S: 0.0916 },
  { x: 60, L: -0.4319, M: 15.2493, S: 0.0956 },
];

function interpolateLms(table: LmsPoint[], x: number): { L: number; M: number; S: number } {
  const clamped = Math.max(table[0].x, Math.min(table[table.length - 1].x, x));
  for (let i = 0; i < table.length - 1; i++) {
    const a = table[i];
    const b = table[i + 1];
    if (clamped >= a.x && clamped <= b.x) {
      const t = b.x === a.x ? 0 : (clamped - a.x) / (b.x - a.x);
      return {
        L: a.L + (b.L - a.L) * t,
        M: a.M + (b.M - a.M) * t,
        S: a.S + (b.S - a.S) * t,
      };
    }
  }
  const last = table[table.length - 1];
  return { L: last.L, M: last.M, S: last.S };
}

/**
 * Computes WHO LMS Z-score with WHO's standard restricted linear tail adjustment beyond ±3 SD.
 */
export function computeWhoZScore(value: number, L: number, M: number, S: number): number {
  if (value <= 0 || M <= 0 || S <= 0) return 0;
  let z: number;
  if (Math.abs(L) < 1e-6) {
    z = Math.log(value / M) / S;
  } else {
    z = (Math.pow(value / M, L) - 1) / (L * S);
  }

  // WHO standard correction for extreme tails (|z| > 3)
  if (z > 3) {
    const sd3pos = M * Math.pow(1 + L * S * 3, 1 / L);
    const sd23pos = sd3pos - M * Math.pow(1 + L * S * 2, 1 / L);
    if (sd23pos > 0) z = 3 + (value - sd3pos) / sd23pos;
  } else if (z < -3) {
    const sd3neg = M * Math.pow(1 + L * S * -3, 1 / L);
    const sd23neg = M * Math.pow(1 + L * S * -2, 1 / L) - sd3neg;
    if (sd23neg > 0) z = -3 + (value - sd3neg) / sd23neg;
  }

  return Math.round(Math.max(-6, Math.min(6, z)) * 100) / 100;
}

/** Standard normal cumulative distribution function (Abramowitz & Stegun approximation) */
export function zScoreToPercentile(z: number): number {
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const erf = 1 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
  const p = 0.5 * (1 + sign * erf) * 100;
  return Math.round(Math.max(0.1, Math.min(99.9, p)) * 10) / 10;
}

export function calculateAgeInMonths(dobIso: string, referenceIso?: string): number {
  const dob = new Date(dobIso + 'T00:00:00');
  const ref = referenceIso ? new Date(referenceIso + 'T00:00:00') : new Date();
  if (Number.isNaN(dob.getTime()) || Number.isNaN(ref.getTime())) return 0;
  const diffDays = Math.max(0, (ref.getTime() - dob.getTime()) / (1000 * 60 * 60 * 24));
  return Math.round((diffDays / 30.4375) * 10) / 10;
}

export function evaluateMuac(muacCm: number | null, ageMonths: number): MuacResult | null {
  if (muacCm === null || !Number.isFinite(muacCm) || muacCm <= 0) return null;
  if (ageMonths < 6) {
    return {
      cm: muacCm,
      status: 'Not Applicable (< 6 months)',
      level: 'normal',
      note: 'Standard WHO MUAC cut-offs apply to children aged 6 to 59 months.',
    };
  }
  if (muacCm < 11.5) {
    return {
      cm: muacCm,
      status: 'SAM (Severe Acute Malnutrition)',
      level: 'severe',
      note: 'MUAC below 11.5 cm indicates severe acute malnutrition — seek prompt pediatric/NRC evaluation.',
    };
  }
  if (muacCm < 12.5) {
    return {
      cm: muacCm,
      status: 'MAM (Moderate Acute Malnutrition)',
      level: 'moderate',
      note: 'MUAC between 11.5 and 12.4 cm indicates moderate acute malnutrition — supplementary nutrition & follow-up advised.',
    };
  }
  return {
    cm: muacCm,
    status: 'Normal MUAC',
    level: 'normal',
    note: 'MUAC of 12.5 cm or above falls within the healthy WHO reference zone.',
  };
}

export function assessPoshanGrowth(params: {
  gender: ChildGender;
  ageMonths: number;
  weightKg: number;
  heightCm: number;
  muacCm?: number | null;
}): PoshanAssessment {
  const ageMonths = Math.max(0, Math.min(60, params.ageMonths));
  const weightKg = Math.max(1.5, Math.min(40, params.weightKg));
  const heightCm = Math.max(45, Math.min(125, params.heightCm));
  const heightM = heightCm / 100;
  const bmi = Math.round((weightKg / (heightM * heightM)) * 100) / 100;

  const wfaLms = interpolateLms(params.gender === 'boy' ? WFA_BOYS : WFA_GIRLS, ageMonths);
  const hfaLms = interpolateLms(params.gender === 'boy' ? HFA_BOYS : HFA_GIRLS, ageMonths);
  const wfhLms = interpolateLms(params.gender === 'boy' ? WFH_BOYS : WFH_GIRLS, heightCm);
  const bfaLms = interpolateLms(params.gender === 'boy' ? BFA_BOYS : BFA_GIRLS, ageMonths);

  const wazZ = computeWhoZScore(weightKg, wfaLms.L, wfaLms.M, wfaLms.S);
  const hazZ = computeWhoZScore(heightCm, hfaLms.L, hfaLms.M, hfaLms.S);
  const whzZ = computeWhoZScore(weightKg, wfhLms.L, wfhLms.M, wfhLms.S);
  const bazZ = computeWhoZScore(bmi, bfaLms.L, bfaLms.M, bfaLms.S);

  const waz: GrowthMetricResult = {
    key: 'waz',
    label: 'Weight-for-Age (Underweight)',
    shortLabel: 'WAZ',
    zScore: wazZ,
    percentile: zScoreToPercentile(wazZ),
    medianReference: Math.round(wfaLms.M * 10) / 10,
    unit: 'kg',
    status:
      wazZ < -3
        ? 'Severely Underweight'
        : wazZ < -2
          ? 'Moderately Underweight'
          : wazZ > 2
            ? 'High Weight-for-Age'
            : 'Normal Weight',
    level: wazZ < -3 ? 'severe' : wazZ < -2 ? 'moderate' : wazZ > 2 ? 'high' : 'normal',
    explanation:
      wazZ < -2
        ? 'Weight is below the WHO -2 SD threshold for this age and gender.'
        : wazZ > 2
          ? 'Weight is above +2 SD for this age; review weight-for-height and diet balance.'
          : 'Weight falls cleanly inside the healthy WHO -2 SD to +2 SD zone.',
  };

  const haz: GrowthMetricResult = {
    key: 'haz',
    label: 'Height-for-Age (Stunting)',
    shortLabel: 'HAZ',
    zScore: hazZ,
    percentile: zScoreToPercentile(hazZ),
    medianReference: Math.round(hfaLms.M * 10) / 10,
    unit: 'cm',
    status:
      hazZ < -3
        ? 'Severely Stunted'
        : hazZ < -2
          ? 'Moderately Stunted'
          : hazZ > 3
            ? 'Very Tall for Age'
            : 'Normal Height',
    level: hazZ < -3 ? 'severe' : hazZ < -2 ? 'moderate' : 'normal',
    explanation:
      hazZ < -2
        ? 'Linear height is below WHO -2 SD, indicating possible chronic undernutrition (stunting).'
        : 'Height/length matches healthy WHO linear growth standards for this age.',
  };

  const whz: GrowthMetricResult = {
    key: 'whz',
    label: 'Weight-for-Height (Wasting / SAM-MAM)',
    shortLabel: 'WHZ',
    zScore: whzZ,
    percentile: zScoreToPercentile(whzZ),
    medianReference: Math.round(wfhLms.M * 10) / 10,
    unit: 'kg',
    status:
      whzZ < -3
        ? 'SAM (Severe Wasting)'
        : whzZ < -2
          ? 'MAM (Moderate Wasting)'
          : whzZ > 3
            ? 'Obese'
            : whzZ > 2
              ? 'Overweight'
              : 'Normal',
    level:
      whzZ < -3
        ? 'severe'
        : whzZ < -2
          ? 'moderate'
          : whzZ > 2
            ? 'high'
            : 'normal',
    explanation:
      whzZ < -3
        ? 'Below -3 SD (SAM): Severe acute malnutrition — prioritize prompt medical evaluation.'
        : whzZ < -2
          ? 'Between -3 SD and -2 SD (MAM): Moderate wasting — provide nutrient-dense feeding and monthly tracking.'
          : whzZ > 2
            ? 'Above +2 SD: Weight is elevated relative to height; encourage active play and balanced meals.'
            : 'Healthy weight relative to current height/length.',
  };

  const baz: GrowthMetricResult = {
    key: 'baz',
    label: 'BMI-for-Age',
    shortLabel: 'BAZ',
    zScore: bazZ,
    percentile: zScoreToPercentile(bazZ),
    medianReference: Math.round(bfaLms.M * 10) / 10,
    unit: 'kg/m²',
    status:
      bazZ < -3
        ? 'Severely Wasted'
        : bazZ < -2
          ? 'Wasted'
          : bazZ > 3
            ? 'Obese'
            : bazZ > 2
              ? 'Overweight'
              : 'Normal BMI',
    level: bazZ < -3 ? 'severe' : bazZ < -2 ? 'moderate' : bazZ > 2 ? 'high' : 'normal',
    explanation: `Child BMI is ${bmi} kg/m² vs. WHO median ${Math.round(bfaLms.M * 10) / 10} kg/m².`,
  };

  const muac = evaluateMuac(params.muacCm ?? null, ageMonths);

  const levels = [waz.level, haz.level, whz.level, baz.level, ...(muac ? [muac.level] : [])];
  let overallLevel: GrowthStatusLevel = 'normal';
  let overallStatus: PoshanAssessment['overallStatus'] = 'Healthy Growth';
  if (levels.includes('severe')) {
    overallLevel = 'severe';
    overallStatus = 'Urgent Medical Follow-Up (SAM / Severe Risk)';
  } else if (levels.includes('moderate')) {
    overallLevel = 'moderate';
    overallStatus = 'Moderate Attention Needed (MAM / Moderate Risk)';
  } else if (levels.includes('high')) {
    overallLevel = 'high';
    overallStatus = 'Above Normal Weight Range';
  }

  const summaryText = [
    `ToolsFlash Poshan Growth Summary (WHO 2006 Standards)`,
    `Child: ${params.gender === 'boy' ? 'Boy' : 'Girl'} | Age: ${ageMonths} months | Weight: ${weightKg} kg | Height: ${heightCm} cm | BMI: ${bmi}`,
    `Overall: ${overallStatus}`,
    `- Weight-for-Age (WAZ): ${waz.zScore} SD (${waz.status}, median ${waz.medianReference} kg)`,
    `- Height-for-Age (HAZ): ${haz.zScore} SD (${haz.status}, median ${haz.medianReference} cm)`,
    `- Weight-for-Height (WHZ): ${whz.zScore} SD (${whz.status}, median ${whz.medianReference} kg)`,
    `- BMI-for-Age (BAZ): ${baz.zScore} SD (${baz.status})`,
    ...(muac ? [`- MUAC: ${muac.cm} cm (${muac.status})`] : []),
  ].join('\n');

  return {
    gender: params.gender,
    ageMonths,
    weightKg,
    heightCm,
    bmi,
    waz,
    haz,
    whz,
    baz,
    muac,
    overallStatus,
    overallLevel,
    summaryText,
  };
}
