import type { ToolConfig } from '@/lib/tool-types';

export const bmiCalculatorConfig: ToolConfig = {
  slug: 'bmi-calculator',
  name: 'BMI Calculator',
  category: 'calculator',
  seoTitle: 'BMI Calculator Free — US Imperial & Metric Units | ToolsFlash',
  seoDescription:
    'Calculate your Body Mass Index (BMI), healthy weight range, and BMI category instantly using US Imperial (feet/inches, lbs) or Metric (cm, kg) units.',
  h1: 'Body Mass Index (BMI) Calculator',
  intro:
    'Calculate your exact Body Mass Index (BMI), health category, and ideal weight range for your height using either US Imperial (feet/inches & pounds) or Metric (cm & kg) measurements.',
  shortDescription: 'Calculate BMI, weight category & healthy range (Imperial & Metric).',
  icon: 'bmi',
  howTo: [
    'Switch between US Imperial (ft / in & lbs) and Metric (cm & kg) units.',
    'Enter your height and current weight—your BMI updates instantaneously.',
    'Review your visual BMI scale marker and WHO weight category (Underweight, Normal, Overweight, or Obese).',
    'Check the calculated Healthy Weight Range for your exact height.',
  ],
  faq: [
    {
      q: 'What is considered a healthy BMI range for adults?',
      a: 'According to the CDC and World Health Organization (WHO), a healthy adult BMI falls between 18.5 and 24.9. Below 18.5 is Underweight, 25.0–29.9 is Overweight, and 30.0 or higher is Obese.',
    },
    {
      q: 'How is BMI calculated in US Imperial vs. Metric units?',
      a: 'Metric uses Weight (kg) ÷ Height (m)². US Imperial uses (Weight in lbs ÷ Height in inches²) × 703. Both produce the exact same BMI score.',
    },
    {
      q: 'Are there limitations to BMI?',
      a: 'Yes. BMI estimates body mass relative to height and does not directly distinguish between lean muscle mass and body fat—athletes with high muscle mass may register an elevated BMI despite low body fat.',
    },
    {
      q: 'Is my height or weight data saved?',
      a: 'Never. All calculations run strictly inside your browser tab with zero server transmission.',
    },
  ],
  related: ['age-calculator', 'unit-converter', 'percentage-calculator'],
  keywords: ['bmi calculator', 'body mass index calculator', 'healthy weight calculator', 'bmi imperial'],
  sections: [
    {
      heading: 'Understand Your Body Mass Index & Healthy Weight Range',
      body: 'Body Mass Index (BMI) is a widely used health screening metric developed to assess whether an adult’s body weight falls within a healthy proportion to their height. Alongside your numeric BMI score, ToolsFlash computes the exact healthy weight window (BMI 18.5 to 24.9) tailored to your height in both pounds and kilograms.',
    },
    {
      heading: 'Instant Switching Between US Units and Metric Units',
      body: 'No manual unit conversions required—enter feet and inches plus pounds in US Imperial mode, or centimeters and kilograms in Metric mode.',
    },
    {
      heading: 'Medical Disclaimer',
      body: 'This BMI calculator is provided for general informational and educational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment.',
    },
  ],
};
