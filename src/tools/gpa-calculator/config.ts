import type { ToolConfig } from '@/lib/tool-types';

export const gpaCalculatorConfig: ToolConfig = {
  slug: 'gpa-calculator',
  name: 'GPA Calculator',
  category: 'calculator',
  privacyBadge: 'Calculated in your browser - no data sent',
  seoTitle: 'GPA Calculator Free - Semester & Cumulative | ToolsFlash',
  seoDescription:
    'Calculate your 4.0 scale semester GPA and updated cumulative GPA with dynamic course credits, plus/minus letter grades, and academic standing.',
  h1: 'College & High School GPA Calculator (4.0 Scale)',
  intro:
    'GPA Calculator computes weighted semester grade point averages and updated cumulative GPAs on the standard 4.0 plus/minus grading scale directly inside your browser.',
  shortDescription: 'Calculate weighted 4.0 semester GPA and updated cumulative GPA instantly.',
  icon: 'gpa',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript',
  applicationCategory: 'EducationalApplication',
  howTo: [
    'Enter each course name, credit hours, and expected or earned letter grade from A+ down to F.',
    'Click Add Course to append additional classes or remove unused rows at any time.',
    'Optionally fill in your Prior Cumulative GPA and Prior Completed Credits to forecast your updated overall GPA.',
    'Review your instant semester GPA, cumulative GPA, total quality points, and academic standing.',
  ],
  whyUse: [
    'Weights every course accurately by credit hours so four-credit lab classes count proportionally more than one-credit seminars.',
    'Combines current-term classes with prior transcript credits to test what grades you need to hit scholarship or dean list thresholds.',
    'Supports the full 13-tier standard 4.0 plus/minus grading scale from A+ (4.0) through D- (0.7) and F (0.0).',
    'Calculates every number privately on your device so academic records stay strictly off third-party servers.',
  ],
  tips: [
    'Use fractional credits like 0.5 or 1.5 if your university assigns half-unit labs or quarter-hour seminars.',
    'Adjust one or two course grades up or down to run fast what-if scenarios before finals week or course-drop deadlines.',
    'Verify whether your registrar caps A+ at 4.0 or awards 4.3 before comparing cumulative results with an official transcript.',
  ],
  privacyNote:
    'GPA Calculator performs all grade-point and credit-hour math locally in your browser tab. Course lists and transcript figures are never transmitted to or saved on ToolsFlash servers.',
  limitations: [
    'Uses the standard unweighted US 4.0 plus/minus scale where both A+ and A equal 4.0 quality points.',
    'Does not apply 5.0 honors, AP, or IB high school weightings or institution-specific grade-replacement policies.',
    'Pass/Fail, Audit, and Withdrawal grades should be omitted since they do not contribute quality points or GPA credits.',
  ],
  faq: [
    {
      q: 'How is weighted GPA calculated from credits and letter grades?',
      a: 'Multiply each course credit count by its grade-point value to get quality points, add all quality points together, and divide by total graded credits.',
    },
    {
      q: 'How does the Cumulative GPA section combine prior credits?',
      a: 'It multiplies your prior cumulative GPA by your prior completed credits, adds this semester’s quality points, and divides by your combined total credits.',
    },
    {
      q: 'Why do both A+ and A equal 4.0 on this scale?',
      a: 'Most US colleges and universities cap unweighted grade points at 4.000, so A+ and A carry the same 4.0 weight on a standard 4.0 transcript.',
    },
    {
      q: 'Are my course names and grades stored anywhere?',
      a: 'No. Everything calculates strictly inside your local browser tab and clears automatically when you refresh or close the page.',
    },
  ],
  related: ['percentage-calculator', 'age-calculator', 'date-difference-calculator', 'unit-converter'],
  keywords: [
    'gpa calculator',
    'cumulative gpa calculator',
    'semester gpa 4.0 scale',
    'college grade point average',
  ],
};
