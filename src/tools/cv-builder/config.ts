import type { ToolConfig } from '@/lib/tool-types';

export const cvBuilderConfig: ToolConfig = {
  slug: 'cv-builder',
  name: 'CV Builder',
  category: 'pdf',
  badge: 'CV PDF',
  privacyBadge: 'Built in your browser - zero uploads',
  seoTitle: 'Free Multi-Page CV Builder With Photo | ToolsFlash.org',
  seoDescription:
    'Create a multi-page Curriculum Vitae (CV) with optional headshot photo, publications, languages, and references. Export clean A4 or Letter PDF free.',
  h1: 'Free Multi-Page CV Builder (With Optional Photo)',
  intro:
    'CV Builder creates a comprehensive, multi-page Curriculum Vitae (CV) with an optional profile photo, research publications, languages, and references—exported cleanly to PDF inside your browser.',
  shortDescription: 'Build a multi-page academic or international CV with optional photo and PDF export.',
  icon: 'resume',
  howTo: [
    'Choose a CV layout (European Modern, Academic Classic, or Executive Two-Tone), accent color, and A4 or US Letter paper size.',
    'Fill in your personal details and optionally upload a headshot photo, which is cropped neatly in your browser.',
    'Add your full career history, academic degrees and theses, publications, languages, certifications, and references.',
    'Review the live formatted preview and click Download CV PDF to export a paginated, watermark-free PDF.',
  ],
  whyUse: [
    'Purpose-built for 2+ page Curriculum Vitae documents with automatic multi-page flow and clean "Page 1 of N" footers.',
    'Supports optional headshot photos cropped locally on HTML5 Canvas—your photo never touches any external server.',
    'Includes dedicated international and academic sections for theses, publications, CEFR language levels, nationality, and named referees.',
    'Saves your draft in localStorage and lets you export or re-import a portable JSON backup anytime with zero signup.',
  ],
  tips: [
    'Use A4 format for applications in the UK, Europe, Middle East, and South Asia, or switch to US Letter for North American academic institutions.',
    'Keep headshot photos well-lit with a neutral background; the builder automatically center-crops your image into a clean square.',
    'Applying for a corporate role in the US or Canada that expects a 1-page summary without a photo? Use our dedicated ATS Resume Builder instead.',
  ],
  privacyNote:
    'CV Builder processes your headshot photo on local HTML5 Canvas and generates the finished PDF via jsPDF inside your browser. Neither your photo nor your personal details are uploaded to ToolsFlash.',
  limitations: [
    'Exports directly to selectable-text PDF format (not editable .docx); use Save JSON to keep an editable backup copy.',
    'Browser localStorage drafts remain on your current device and browser only unless you export a JSON file.',
    'Very large photo files are resized to a crisp 320x320 square portrait so the exported PDF stays lightweight for email portals.',
  ],
  faq: [
    {
      q: 'What is the difference between a CV and a Resume?',
      a: 'A Resume is typically a concise 1-page summary tailored to one corporate job (usually without a photo), whereas a Curriculum Vitae (CV) spans 2 or more pages and details your full academic history, publications, languages, certifications, and references.',
    },
    {
      q: 'Is my uploaded CV photo sent to a server?',
      a: 'No. Your headshot is center-cropped locally on your browser Canvas and embedded directly into the generated PDF file on your device.',
    },
    {
      q: 'Does CV Builder automatically handle multiple pages?',
      a: 'Yes. As you add roles, degrees, publications, and references, jsPDF automatically flows content onto additional pages and adds clean "Page 1 of N" footers.',
    },
    {
      q: 'Is the downloaded CV completely free with no watermarks?',
      a: 'Yes. You can edit, preview, save JSON backups, and download clean A4 or Letter PDF files completely free with no account or paywall.',
    },
  ],
  related: ['resume-builder', 'merge-pdf', 'compress-pdf', 'word-to-pdf', 'word-counter'],
  keywords: [
    'free cv builder',
    'free cv maker online',
    'cv builder with photo',
    'curriculum vitae maker with photo',
    'multi page cv pdf generator',
    'academic cv builder online',
    'european cv maker free no signup',
  ],
};
