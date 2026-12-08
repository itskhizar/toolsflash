export type LetterGrade =
  | 'A+'
  | 'A'
  | 'A-'
  | 'B+'
  | 'B'
  | 'B-'
  | 'C+'
  | 'C'
  | 'C-'
  | 'D+'
  | 'D'
  | 'D-'
  | 'F';

export const GRADE_POINTS: Record<LetterGrade, number> = {
  'A+': 4.0,
  A: 4.0,
  'A-': 3.7,
  'B+': 3.3,
  B: 3.0,
  'B-': 2.7,
  'C+': 2.3,
  C: 2.0,
  'C-': 1.7,
  'D+': 1.3,
  D: 1.0,
  'D-': 0.7,
  F: 0.0,
};

export const LETTER_GRADES: readonly LetterGrade[] = [
  'A+',
  'A',
  'A-',
  'B+',
  'B',
  'B-',
  'C+',
  'C',
  'C-',
  'D+',
  'D',
  'D-',
  'F',
];

export interface CourseInput {
  id: string;
  name: string;
  credits: number;
  grade: LetterGrade;
}

export interface PriorAcademicRecord {
  cumulativeGpa: number;
  completedCredits: number;
}

export interface GpaResult {
  semesterGpa: number;
  semesterCredits: number;
  semesterQualityPoints: number;
  cumulativeGpa: number;
  totalCredits: number;
  totalQualityPoints: number;
  letterStanding: string;
  honorStanding: string;
  validCourseCount: number;
}

export function gpaToLetterStanding(gpa: number): string {
  if (gpa >= 3.85) return 'A';
  if (gpa >= 3.5) return 'A-';
  if (gpa >= 3.15) return 'B+';
  if (gpa >= 2.85) return 'B';
  if (gpa >= 2.5) return 'B-';
  if (gpa >= 2.15) return 'C+';
  if (gpa >= 1.85) return 'C';
  if (gpa >= 1.5) return 'C-';
  if (gpa >= 1.15) return 'D+';
  if (gpa >= 0.85) return 'D';
  if (gpa >= 0.5) return 'D-';
  return 'F';
}

export function gpaToHonorStanding(gpa: number): string {
  if (gpa >= 3.9) return 'Summa Cum Laude';
  if (gpa >= 3.7) return 'Magna Cum Laude';
  if (gpa >= 3.5) return 'Cum Laude / Dean’s List';
  if (gpa >= 2.0) return 'Good Academic Standing';
  return 'Academic Warning';
}

function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

/**
 * Calculates weighted semester GPA and optional updated cumulative GPA on a 4.0 scale.
 */
export function calculateGpa(
  courses: CourseInput[],
  prior?: PriorAcademicRecord
): GpaResult {
  let semesterCredits = 0;
  let semesterQualityPoints = 0;
  let validCourseCount = 0;

  for (const course of courses) {
    const credits = Number(course.credits);
    if (!Number.isFinite(credits) || credits <= 0) continue;
    const points = GRADE_POINTS[course.grade];
    if (points === undefined) continue;

    semesterCredits += credits;
    semesterQualityPoints += credits * points;
    validCourseCount += 1;
  }

  const semesterGpa = semesterCredits > 0 ? semesterQualityPoints / semesterCredits : 0;

  const priorCredits =
    prior && Number.isFinite(prior.completedCredits) && prior.completedCredits > 0
      ? prior.completedCredits
      : 0;
  const priorGpa =
    prior && Number.isFinite(prior.cumulativeGpa)
      ? Math.min(4.0, Math.max(0, prior.cumulativeGpa))
      : 0;

  const priorQualityPoints = priorCredits * priorGpa;
  const totalCredits = priorCredits + semesterCredits;
  const totalQualityPoints = priorQualityPoints + semesterQualityPoints;
  const cumulativeGpa = totalCredits > 0 ? totalQualityPoints / totalCredits : 0;

  return {
    semesterGpa: roundTo(semesterGpa, 3),
    semesterCredits: roundTo(semesterCredits, 2),
    semesterQualityPoints: roundTo(semesterQualityPoints, 2),
    cumulativeGpa: roundTo(cumulativeGpa, 3),
    totalCredits: roundTo(totalCredits, 2),
    totalQualityPoints: roundTo(totalQualityPoints, 2),
    letterStanding: totalCredits > 0 ? gpaToLetterStanding(cumulativeGpa) : 'N/A',
    honorStanding: totalCredits > 0 ? gpaToHonorStanding(cumulativeGpa) : 'Add graded credits',
    validCourseCount,
  };
}
