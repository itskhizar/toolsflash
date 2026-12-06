import type { ToolConfig } from '@/lib/tool-types';

export const resumeBuilderConfig: ToolConfig = {
  slug: 'resume-builder',
  name: 'Resume Builder',
  category: 'pdf',
  badge: 'ATS PDF',
  seoTitle: 'Free ATS Resume Builder — Export Clean PDF Online | ToolsFlash',
  seoDescription:
    'Build a clean, recruiter-ready ATS resume right inside your browser and download a crisp PDF immediately—no sign-ups, no paywalls, zero uploads.',
  h1: 'Free ATS-Friendly Resume Builder',
  intro:
    'Create a polished, recruiter-friendly resume with live preview and instant PDF export—100% free inside your browser with zero sign-up walls, zero watermarks, and complete privacy.',
  shortDescription: 'Create an ATS-friendly resume with live preview & instant PDF export.',
  icon: 'resume',
  howTo: [
    'Fill in your contact header (Full Name, Job Title, Email, Phone, Location, Website/LinkedIn) and Professional Summary.',
    'Add or edit your Work Experience roles with bullet achievements, Education credentials, and Key Skills.',
    'Review the live formatted resume preview alongside the editor as you type.',
    'Click "Download Resume PDF" to save a clean, selectable-text ATS PDF immediately.',
  ],
  faq: [
    {
      q: 'Is my resume really free to download with no hidden subscription?',
      a: 'Yes! Unlike resume sites that let you type for 40 minutes and then demand a $29 card charge to download, ToolsFlash exports a clean, watermark-free PDF 100% free.',
    },
    {
      q: 'Is the exported PDF friendly for Applicant Tracking Systems (ATS)?',
      a: 'Yes. ToolsFlash renders a clean single-column hierarchy with real selectable PDF text, standard headings (Summary, Experience, Education, Skills), and zero complex tables that confuse ATS parsers.',
    },
    {
      q: 'Is my personal career data stored on a server?',
      a: 'Never. Your draft is saved only in your browser’s localStorage so you do not lose work on refresh, and PDF generation runs 100% locally via jsPDF.',
    },
    {
      q: 'Can I combine my exported resume with a cover letter into one PDF?',
      a: 'Yes! After downloading your resume PDF, open our free Merge PDF tool to combine your cover letter and resume in seconds.',
    },
  ],
  related: ['merge-pdf', 'word-to-pdf', 'invoice-generator'],
  keywords: ['free resume builder', 'ats resume maker', 'resume pdf generator', 'cv builder no signup'],
  sections: [
    {
      heading: 'No Paywall Surprises — Download Your Resume PDF Completely Free',
      body: 'Job seekers in the US, UK, Canada, and worldwide are tired of "free" resume builders that hold their finished CV hostage behind a paywall at the final download screen. ToolsFlash generates a crisp, print-ready PDF directly in your browser with zero accounts and zero watermarks.',
    },
    {
      heading: 'Designed to Pass Automated ATS Screening',
      body: 'Applicant Tracking Systems (Greenhouse, Lever, Workday, iCIMS) parse single-column, clearly labeled sections far more accurately than heavy multi-column graphics. Our clean layout highlights measurable achievements, dates, titles, and skills so both software and human recruiters scan your profile effortlessly.',
    },
    {
      heading: 'Private Local Auto-Save',
      body: 'Your contact info and career history stay strictly on your own device—never harvested by third-party recruiting databases.',
    },
  ],
};
