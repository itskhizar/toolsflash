import type { ToolConfig } from '@/lib/tool-types';

export const bmiCalculatorConfig: ToolConfig = {
  slug: 'bmi-calculator',
  name: 'BMI Calculator',
  category: 'calculator',
  privacyBadge: 'Calculated in your browser - no data sent',
  seoTitle: 'BMI Calculator Free - Imperial & Metric | ToolsFlash',
  seoDescription:
    'Calculate your Body Mass Index (BMI), healthy weight range, and BMI category instantly using US Imperial (ft/in, lbs) or Metric (cm, kg) units.',
  h1: 'Body Mass Index (BMI) Calculator',
  intro:
    'BMI Calculator computes your Body Mass Index, WHO weight category, and healthy weight range in Imperial or Metric units, in your browser.',
  shortDescription: 'Calculate BMI, weight category & healthy range (Imperial & Metric).',
  icon: 'bmi',
  howTo: [
    'Select either US Imperial (feet, inches, and pounds) or Metric (centimeters and kilograms).',
    'Enter your height and current weight to calculate your BMI score live.',
    'Review your position on the visual BMI scale and WHO category (Underweight, Normal, Overweight, or Obese).',
    'Check the calculated Healthy Weight Range (BMI 18.5 to 24.9) tailored to your height.',
  ],
  whyUse: [
    'Switches cleanly between US Imperial (ft/in, lbs) and Metric (cm, kg) without manual unit math.',
    'Shows your personalized healthy weight window alongside your numeric BMI score.',
    'Uses standard CDC and World Health Organization adult BMI formulas with instant updates.',
    'Keeps personal height and weight measurements strictly inside your browser tab.',
  ],
  tips: [
    'Measure height barefoot and weigh yourself at a consistent time of day (such as morning) for repeatable tracking.',
    'Use the Healthy Weight Range readout as a broad reference alongside waist circumference and body composition.',
    'Need to convert stones, pounds, or centimeters first? Check our Unit Converter.',
  ],
  privacyNote:
    'BMI Calculator computes your score strictly in local JavaScript inside your browser. Your height and weight are never transmitted to or stored by ToolsFlash.',
  limitations: [
    'Standard adult BMI thresholds apply to adults aged 20 and older; children and teens require age- and sex-specific growth percentiles.',
    'BMI does not distinguish between lean muscle mass and body fat, so muscular athletes may register an elevated BMI.',
    'Provided for general educational information only and is not a substitute for professional medical advice or diagnosis.',
  ],
  faq: [
    {
      q: 'What is considered a healthy BMI range for adults?',
      a: 'According to the CDC and World Health Organization (WHO), a healthy adult BMI falls between 18.5 and 24.9. Below 18.5 is Underweight, 25.0 to 29.9 is Overweight, and 30.0 or higher is Obese.',
    },
    {
      q: 'How is BMI calculated in US Imperial vs. Metric units?',
      a: 'Metric uses Weight (kg) ÷ Height (m)². US Imperial uses (Weight in lbs ÷ Height in inches²) × 703. Both produce the exact same BMI score.',
    },
    {
      q: 'Are there limitations to BMI?',
      a: 'Yes. BMI estimates body mass relative to height and does not distinguish between lean muscle mass and body fat—athletes with high muscle mass may register an elevated BMI despite low body fat.',
    },
    {
      q: 'Is my height or weight data saved?',
      a: 'Never. All calculations run strictly inside your browser tab with zero server transmission.',
    },
  ],
  related: ['poshan-calculator', 'age-calculator', 'unit-converter', 'percentage-calculator'],
  keywords: ['bmi calculator', 'body mass index calculator', 'healthy weight calculator', 'bmi imperial'],
};
