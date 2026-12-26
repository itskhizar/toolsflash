export type ResumeTemplate = 'classic-ats' | 'modern-minimal' | 'executive' | 'compact-one-page';
export type ResumeFont = 'helvetica' | 'times';
export type ResumePageFormat = 'letter' | 'a4';

export interface ResumeExperience {
  id: string;
  role: string;
  company: string;
  location?: string;
  dates: string;
  bullets: string;
}

export interface ResumeEducation {
  id: string;
  degree: string;
  school: string;
  dates: string;
  details?: string;
}

export interface ResumeProject {
  id: string;
  name: string;
  link?: string;
  description: string;
}

export interface ResumeStyleOptions {
  template: ResumeTemplate;
  accentColor: string;
  fontFamily: ResumeFont;
  pageFormat: ResumePageFormat;
}

export interface ResumeData {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  summary: string;
  skills: string;
  certifications?: string;
  experience: ResumeExperience[];
  education: ResumeEducation[];
  projects?: ResumeProject[];
  style?: ResumeStyleOptions;
}

export interface AtsCheckItem {
  id: string;
  label: string;
  passed: boolean;
  tip: string;
}

export interface AtsReport {
  score: number;
  wordCount: number;
  checks: AtsCheckItem[];
}

export const DEFAULT_RESUME_STYLE: ResumeStyleOptions = {
  template: 'classic-ats',
  accentColor: '#be123c',
  fontFamily: 'helvetica',
  pageFormat: 'letter',
};

export const RESUME_ACCENT_COLORS = [
  { label: 'Crimson', hex: '#be123c' },
  { label: 'Navy Blue', hex: '#1d4ed8' },
  { label: 'Teal', hex: '#0f766e' },
  { label: 'Slate', hex: '#334155' },
  { label: 'Violet', hex: '#6d28d9' },
  { label: 'Charcoal', hex: '#111827' },
];

export const DEFAULT_RESUME: ResumeData = {
  fullName: 'Jordan Taylor',
  headline: 'Senior Product Designer',
  email: 'jordan.taylor@example.com',
  phone: '(555) 234-8910',
  location: 'Austin, TX',
  website: 'linkedin.com/in/jordantaylor',
  summary:
    'Senior product designer with 6+ years of experience crafting high-converting web applications, accessible design systems, and fast privacy-first consumer utilities for global teams.',
  skills: 'Product Strategy, Figma, Design Systems, TypeScript, Accessibility (WCAG), User Research, Prototyping, A/B Testing',
  certifications: 'Google UX Design Professional Certificate • W3C Web Accessibility Specialist',
  experience: [
    {
      id: 'exp-1',
      role: 'Lead Product Designer',
      company: 'Northstar Digital',
      location: 'Austin, TX',
      dates: '2022 – Present',
      bullets:
        'Redesigned core onboarding flow, increasing activation by 28% across US and UK markets.\nBuilt a shared design token system adopted across 4 web and mobile engineering squads.\nLed accessibility audits that raised WCAG 2.1 AA compliance to 99% across 18 core flows.',
    },
    {
      id: 'exp-2',
      role: 'UX Designer',
      company: 'Brightline Labs',
      location: 'Remote',
      dates: '2019 – 2022',
      bullets:
        'Shipped responsive self-serve billing and analytics tools serving 120,000+ monthly active users.\nConducted 45+ moderated usability interviews to cut checkout drop-off by 19%.',
    },
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'B.S. in Human-Computer Interaction',
      school: 'University of Texas at Austin',
      dates: '2015 – 2019',
      details: 'GPA 3.8/4.0',
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'Open UI Kit',
      link: 'github.com/jordantaylor/open-ui-kit',
      description: 'Accessible React & Tailwind component kit downloaded 18,000+ times on npm.',
    },
  ],
  style: DEFAULT_RESUME_STYLE,
};

const ACTION_VERBS = new Set([
  'accelerated', 'achieved', 'architected', 'automated', 'built', 'conducted', 'created',
  'delivered', 'designed', 'developed', 'directed', 'drove', 'engineered', 'established',
  'expanded', 'generated', 'grew', 'implemented', 'improved', 'increased', 'launched', 'led',
  'managed', 'mentored', 'migrated', 'optimized', 'orchestrated', 'owned', 'pioneered',
  'produced', 'redesigned', 'reduced', 'refactored', 'scaled', 'shipped', 'spearheaded',
  'streamlined', 'transformed',
]);

export function analyzeResumeAts(data: ResumeData): AtsReport {
  const allBullets = data.experience
    .flatMap((e) => e.bullets.split('\n'))
    .map((b) => b.replace(/^[•\-*\s]+/, '').trim())
    .filter(Boolean);

  const wordSource = [
    data.fullName,
    data.headline,
    data.summary,
    data.skills,
    data.certifications || '',
    ...data.experience.flatMap((e) => [e.role, e.company, e.bullets]),
    ...data.education.flatMap((e) => [e.degree, e.school, e.details || '']),
    ...(data.projects || []).flatMap((p) => [p.name, p.description]),
  ].join(' ');
  const wordCount = wordSource.trim() ? wordSource.trim().split(/\s+/).length : 0;

  const hasContact = Boolean(data.fullName.trim() && data.email.trim() && data.phone.trim());
  const summaryWords = data.summary.trim() ? data.summary.trim().split(/\s+/).length : 0;
  const goodSummary = summaryWords >= 18 && summaryWords <= 90;
  const quantifiedBullets = allBullets.filter((b) => /\d+[%+$xX]?|\$\d+/.test(b)).length;
  const hasMetrics = quantifiedBullets >= 2;
  const actionVerbBullets = allBullets.filter((b) => {
    const first = b.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '') || '';
    return ACTION_VERBS.has(first);
  }).length;
  const hasActionVerbs = allBullets.length > 0 && actionVerbBullets >= Math.min(2, allBullets.length);
  const skillsCount = data.skills
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean).length;
  const goodSkills = skillsCount >= 5;
  const hasEdu = data.education.some((e) => e.degree.trim() && e.school.trim());
  const onePageRange = wordCount >= 180 && wordCount <= 680;

  const checks: AtsCheckItem[] = [
    {
      id: 'contact',
      label: 'Complete Contact Header',
      passed: hasContact,
      tip: hasContact
        ? 'Name, email, and phone are cleanly formatted in selectable text.'
        : 'Include your full name, email address, and phone number.',
    },
    {
      id: 'summary',
      label: 'Focused Professional Summary',
      passed: goodSummary,
      tip: goodSummary
        ? `${summaryWords} words — concise and recruiter-scannable.`
        : `Aim for 20–85 words summarizing your role and impact (currently ${summaryWords}).`,
    },
    {
      id: 'metrics',
      label: 'Quantified Achievements',
      passed: hasMetrics,
      tip: hasMetrics
        ? `${quantifiedBullets} bullet(s) include concrete numbers or percentages.`
        : 'Add measurable impact (%, $, user counts, or time saved) to at least 2 bullets.',
    },
    {
      id: 'verbs',
      label: 'Strong Action Verbs',
      passed: hasActionVerbs,
      tip: hasActionVerbs
        ? `${actionVerbBullets} bullet(s) open with recruiter-preferred action verbs.`
        : 'Start experience bullets with action verbs like Built, Led, Reduced, or Increased.',
    },
    {
      id: 'skills',
      label: 'ATS Keyword Skills List',
      passed: goodSkills,
      tip: goodSkills
        ? `${skillsCount} skills listed for ATS keyword matching.`
        : 'List at least 5 relevant technical or domain skills separated by commas.',
    },
    {
      id: 'education',
      label: 'Education Section Filled',
      passed: hasEdu,
      tip: hasEdu
        ? 'Degree and institution are clearly structured.'
        : 'Add your degree and university/school.',
    },
    {
      id: 'length',
      label: 'One-Page Conciseness Target',
      passed: onePageRange,
      tip: onePageRange
        ? `${wordCount} words — ideal density for a crisp 1-page ATS resume.`
        : wordCount < 180
          ? `Only ${wordCount} words — add more measurable achievements.`
          : `${wordCount} words — consider trimming for a 1-page resume or use CV Builder for 2+ pages.`,
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);
  return { score, wordCount, checks };
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return [190, 18, 60];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [Number.isFinite(r) ? r : 190, Number.isFinite(g) ? g : 18, Number.isFinite(b) ? b : 60];
}

/**
 * Pure jsPDF generator producing a selectable-text, ATS-friendly PDF with 4 customizable templates.
 */
export async function buildResumePdfBytes(data: ResumeData): Promise<Uint8Array> {
  const { jsPDF } = await import('jspdf');
  const style: ResumeStyleOptions = { ...DEFAULT_RESUME_STYLE, ...(data.style || {}) };
  const doc = new jsPDF({ unit: 'mm', format: style.pageFormat, orientation: 'portrait' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const isCompact = style.template === 'compact-one-page';
  const isCentered = style.template === 'executive';
  const isModern = style.template === 'modern-minimal';
  const margin = isCompact ? 13 : 16;
  const usableW = pageW - margin * 2;
  const font = style.fontFamily;
  const [ar, ag, ab] = hexToRgb(style.accentColor);
  const bodySize = isCompact ? 9 : 9.8;
  const lineH = isCompact ? 4.1 : 4.6;
  let y = isCompact ? 14 : 18;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageH - 14) {
      doc.addPage();
      y = 16;
    }
  };

  // Optional subtle top accent bar for Modern Minimal
  if (isModern) {
    doc.setFillColor(ar, ag, ab);
    doc.rect(0, 0, pageW, 3.5, 'F');
    y += 2;
  }

  // Header
  doc.setFont(font, 'bold');
  doc.setFontSize(isCompact ? 18 : 21);
  doc.setTextColor(24, 24, 27);
  doc.text(
    data.fullName || 'Your Name',
    isCentered ? pageW / 2 : margin,
    y,
    isCentered ? { align: 'center' } : undefined
  );
  y += isCompact ? 6 : 7;

  if (data.headline.trim()) {
    doc.setFont(font, isModern ? 'bold' : 'normal');
    doc.setFontSize(isCompact ? 10 : 11);
    doc.setTextColor(ar, ag, ab);
    doc.text(
      data.headline.trim(),
      isCentered ? pageW / 2 : margin,
      y,
      isCentered ? { align: 'center' } : undefined
    );
    y += 5;
  }

  const contactLine = [data.email, data.phone, data.location, data.website]
    .map((s) => s.trim())
    .filter(Boolean)
    .join('  •  ');
  if (contactLine) {
    doc.setFont(font, 'normal');
    doc.setFontSize(9);
    doc.setTextColor(82, 82, 91);
    const wrapped = doc.splitTextToSize(contactLine, usableW) as string[];
    doc.text(
      wrapped,
      isCentered ? pageW / 2 : margin,
      y,
      isCentered ? { align: 'center' } : undefined
    );
    y += wrapped.length * 4.2 + 2;
  }

  doc.setDrawColor(isModern || isCentered ? ar : 212, isModern || isCentered ? ag : 212, isModern || isCentered ? ab : 216);
  doc.setLineWidth(isCentered ? 0.5 : 0.35);
  doc.line(margin, y, pageW - margin, y);
  y += isCompact ? 5 : 6;

  const drawSectionHeading = (label: string) => {
    ensureSpace(11);
    doc.setFont(font, 'bold');
    doc.setFontSize(isCompact ? 9.5 : 10.5);
    doc.setTextColor(ar, ag, ab);
    doc.text(label.toUpperCase(), margin, y);
    y += 1.6;
    doc.setDrawColor(228, 228, 231);
    doc.setLineWidth(0.25);
    doc.line(margin, y, pageW - margin, y);
    y += isCompact ? 4 : 4.8;
  };

  if (data.summary.trim()) {
    drawSectionHeading('Professional Summary');
    doc.setFont(font, 'normal');
    doc.setFontSize(bodySize);
    doc.setTextColor(39, 39, 42);
    const lines = doc.splitTextToSize(data.summary.trim(), usableW) as string[];
    doc.text(lines, margin, y);
    y += lines.length * lineH + (isCompact ? 3 : 4);
  }

  const validExp = data.experience.filter((e) => e.role.trim() || e.company.trim());
  if (validExp.length > 0) {
    drawSectionHeading('Work Experience');
    for (const exp of validExp) {
      ensureSpace(14);
      doc.setFont(font, 'bold');
      doc.setFontSize(isCompact ? 9.8 : 10.5);
      doc.setTextColor(24, 24, 27);
      const headerLeft = [exp.role.trim(), exp.company.trim()].filter(Boolean).join(' — ');
      doc.text(headerLeft, margin, y);
      if (exp.dates.trim()) {
        doc.setFont(font, 'normal');
        doc.setFontSize(8.8);
        doc.setTextColor(113, 113, 122);
        doc.text(exp.dates.trim(), pageW - margin, y, { align: 'right' });
      }
      y += isCompact ? 4.2 : 4.8;

      if (exp.location && exp.location.trim()) {
        doc.setFont(font, 'italic');
        doc.setFontSize(8.5);
        doc.setTextColor(113, 113, 122);
        doc.text(exp.location.trim(), margin, y);
        y += 3.8;
      }

      const bullets = exp.bullets
        .split('\n')
        .map((b) => b.replace(/^[•\-*\s]+/, '').trim())
        .filter(Boolean);
      doc.setFont(font, 'normal');
      doc.setFontSize(bodySize);
      doc.setTextColor(39, 39, 42);
      for (const bullet of bullets) {
        const wrapped = doc.splitTextToSize(`•  ${bullet}`, usableW - 2) as string[];
        ensureSpace(wrapped.length * lineH + 1.5);
        doc.text(wrapped, margin + 2, y);
        y += wrapped.length * lineH + 0.8;
      }
      y += isCompact ? 2 : 3;
    }
  }

  const validProjects = (data.projects || []).filter((p) => p.name.trim());
  if (validProjects.length > 0) {
    drawSectionHeading('Projects');
    for (const proj of validProjects) {
      ensureSpace(10);
      doc.setFont(font, 'bold');
      doc.setFontSize(isCompact ? 9.6 : 10.2);
      doc.setTextColor(24, 24, 27);
      doc.text(proj.name.trim(), margin, y);
      if (proj.link && proj.link.trim()) {
        doc.setFont(font, 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(ar, ag, ab);
        doc.text(proj.link.trim(), pageW - margin, y, { align: 'right' });
      }
      y += 4.3;
      if (proj.description.trim()) {
        doc.setFont(font, 'normal');
        doc.setFontSize(bodySize);
        doc.setTextColor(39, 39, 42);
        const lines = doc.splitTextToSize(proj.description.trim(), usableW) as string[];
        ensureSpace(lines.length * lineH);
        doc.text(lines, margin, y);
        y += lines.length * lineH + 2.2;
      }
    }
  }

  const validEdu = data.education.filter((e) => e.degree.trim() || e.school.trim());
  if (validEdu.length > 0) {
    drawSectionHeading('Education');
    for (const edu of validEdu) {
      ensureSpace(10);
      doc.setFont(font, 'bold');
      doc.setFontSize(isCompact ? 9.6 : 10.2);
      doc.setTextColor(24, 24, 27);
      doc.text(edu.degree.trim() || 'Degree', margin, y);
      if (edu.dates.trim()) {
        doc.setFont(font, 'normal');
        doc.setFontSize(8.8);
        doc.setTextColor(113, 113, 122);
        doc.text(edu.dates.trim(), pageW - margin, y, { align: 'right' });
      }
      y += 4.3;
      const schoolLine = [edu.school.trim(), edu.details?.trim()].filter(Boolean).join(' • ');
      if (schoolLine) {
        doc.setFont(font, 'normal');
        doc.setFontSize(bodySize);
        doc.setTextColor(63, 63, 70);
        doc.text(schoolLine, margin, y);
        y += isCompact ? 4.5 : 5.2;
      }
    }
  }

  if (data.skills.trim()) {
    drawSectionHeading('Skills');
    doc.setFont(font, 'normal');
    doc.setFontSize(bodySize);
    doc.setTextColor(39, 39, 42);
    const lines = doc.splitTextToSize(data.skills.trim(), usableW) as string[];
    ensureSpace(lines.length * lineH);
    doc.text(lines, margin, y);
    y += lines.length * lineH + 3;
  }

  if (data.certifications && data.certifications.trim()) {
    drawSectionHeading('Certifications');
    doc.setFont(font, 'normal');
    doc.setFontSize(bodySize);
    doc.setTextColor(39, 39, 42);
    const lines = doc.splitTextToSize(data.certifications.trim(), usableW) as string[];
    ensureSpace(lines.length * lineH);
    doc.text(lines, margin, y);
  }

  const arr = doc.output('arraybuffer');
  return new Uint8Array(arr);
}
