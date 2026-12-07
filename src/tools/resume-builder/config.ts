import type { ToolConfig } from '@/lib/tool-types';

export const resumeBuilderConfig: ToolConfig = {
  slug: 'resume-builder',
  name: 'Resume Builder',
  category: 'pdf',
  badge: 'ATS PDF',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Free ATS Resume Builder - Export Clean PDF | ToolsFlash',
  seoDescription:
    'Build a clean, recruiter-ready ATS resume right inside your browser and download a crisp PDF immediately - no sign-ups, no paywalls, zero uploads.',
  h1: 'Free ATS-Friendly Resume Builder',
  intro:
    'Resume Builder creates a clean, single-column ATS-friendly resume with live preview and instant PDF download in your browser.',
  shortDescription: 'Build an ATS-friendly resume with live preview and instant PDF export.',
  icon: 'resume',
  howTo: [
    'Fill in your header details (name, target job title, email, phone, location, and portfolio or LinkedIn) plus a concise professional summary.',
    'Add your work experience roles with measurable bullet achievements, education credentials, and key skills.',
    'Check the live formatted preview beside the editor to verify readability and spacing as you type.',
    'Click "Download Resume PDF" to save a selectable-text, watermark-free PDF immediately.',
  ],
  whyUse: [
    'Exports your finished resume PDF completely free—no surprise download paywall after you spend time writing.',
    'Uses a clean single-column structure and selectable text so Applicant Tracking Systems parse headings and dates reliably.',
    'Auto-saves your draft only inside your browser’s local storage so refreshing the tab does not wipe your progress.',
    'Keeps personal phone numbers, home locations, and work history off third-party recruiting databases.',
  ],
  tips: [
    'Start each experience bullet with a strong action verb and quantify impact with concrete numbers, percentages, or timeframes.',
    'Keep resumes to one page for early-career roles and up to two pages for senior or technical leadership roles.',
    'Combine your exported resume PDF with a matching cover letter PDF using Merge PDF before uploading to hiring portals.',
  ],
  privacyNote:
    'Resume Builder generates your PDF locally via jsPDF and stores drafts only in your browser’s localStorage. Your personal career history is never sent to ToolsFlash servers.',
  limitations: [
    'Uses one focused, recruiter-friendly single-column ATS layout rather than multi-column graphic design templates.',
    'Drafts saved in localStorage stay on the current browser and device only; clearing browser site data resets saved edits.',
    'Exports to PDF format only (not editable .docx); keep a backup copy of your text if you switch devices.',
  ],
  faq: [
    {
      q: 'Is my resume really free to download with no hidden subscription?',
      a: 'Yes. ToolsFlash exports a clean, watermark-free PDF immediately with no account signup or paywall at download time.',
    },
    {
      q: 'Is the exported PDF friendly for Applicant Tracking Systems (ATS)?',
      a: 'Yes. It outputs standard selectable PDF text in a clear single-column hierarchy with conventional headings (Summary, Experience, Education, Skills) that Greenhouse, Lever, and Workday parse cleanly.',
    },
    {
      q: 'Is my personal career data stored on a server?',
      a: 'No. Drafts are saved locally in your browser’s localStorage for convenience, and PDF rendering runs completely on your device.',
    },
    {
      q: 'Can I combine my exported resume with a cover letter into one PDF?',
      a: 'Yes. After downloading your resume, open ToolsFlash Merge PDF to join your cover letter and resume into one organized packet.',
    },
  ],
  related: ['merge-pdf', 'word-to-pdf', 'invoice-generator', 'word-counter'],
  keywords: ['free resume builder', 'ats resume maker', 'resume pdf generator', 'cv builder no signup'],
};
