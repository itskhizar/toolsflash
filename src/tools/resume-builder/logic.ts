export interface ResumeExperience {
  id: string;
  role: string;
  company: string;
  dates: string;
  bullets: string;
}

export interface ResumeEducation {
  id: string;
  degree: string;
  school: string;
  dates: string;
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
  experience: ResumeExperience[];
  education: ResumeEducation[];
}

export const DEFAULT_RESUME: ResumeData = {
  fullName: 'Jordan Taylor',
  headline: 'Senior Product Designer',
  email: 'jordan.taylor@example.com',
  phone: '(555) 234-8910',
  location: 'Austin, TX',
  website: 'linkedin.com/in/jordantaylor',
  summary:
    'Product designer with 6+ years of experience crafting high-converting web apps, design systems, and privacy-first consumer utilities.',
  skills: 'Product Strategy, Figma, Design Systems, TypeScript, Accessibility (WCAG), User Research',
  experience: [
    {
      id: 'exp-1',
      role: 'Lead Product Designer',
      company: 'Northstar Digital',
      dates: '2022 – Present',
      bullets:
        'Redesigned core onboarding flow, increasing activation by 28% across US and UK markets.\nBuilt a shared design token system adopted across 4 web and mobile engineering squads.',
    },
    {
      id: 'exp-2',
      role: 'UX Designer',
      company: 'Brightline Labs',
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
    },
  ],
};

/**
 * Pure jsPDF generator producing an ATS-friendly selectable-text PDF.
 */
export async function buildResumePdfBytes(data: ResumeData): Promise<Uint8Array> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'letter', orientation: 'portrait' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 16;
  const usableW = pageW - margin * 2;
  let y = 18;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageH - 16) {
      doc.addPage();
      y = 18;
    }
  };

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(24, 24, 27);
  doc.text(data.fullName || 'Your Name', margin, y);
  y += 7;

  if (data.headline.trim()) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(190, 18, 60);
    doc.text(data.headline.trim(), margin, y);
    y += 5.5;
  }

  const contactLine = [data.email, data.phone, data.location, data.website]
    .map((s) => s.trim())
    .filter(Boolean)
    .join('  •  ');
  if (contactLine) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(82, 82, 91);
    const wrapped = doc.splitTextToSize(contactLine, usableW) as string[];
    doc.text(wrapped, margin, y);
    y += wrapped.length * 4.5 + 2;
  }

  doc.setDrawColor(212, 212, 216);
  doc.line(margin, y, pageW - margin, y);
  y += 6;

  const drawSectionHeading = (label: string) => {
    ensureSpace(12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(190, 18, 60);
    doc.text(label.toUpperCase(), margin, y);
    y += 2;
    doc.setDrawColor(228, 228, 231);
    doc.line(margin, y, pageW - margin, y);
    y += 5;
  };

  // Summary
  if (data.summary.trim()) {
    drawSectionHeading('Professional Summary');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(39, 39, 42);
    const lines = doc.splitTextToSize(data.summary.trim(), usableW) as string[];
    for (const line of lines) {
      ensureSpace(5);
      doc.text(line, margin, y);
      y += 4.6;
    }
    y += 3;
  }

  // Experience
  if (data.experience.length > 0) {
    drawSectionHeading('Experience');
    for (const exp of data.experience) {
      ensureSpace(14);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(24, 24, 27);
      const leftTitle = [exp.role, exp.company].filter(Boolean).join(' — ');
      doc.text(leftTitle || 'Role', margin, y);

      if (exp.dates.trim()) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(82, 82, 91);
        doc.text(exp.dates.trim(), pageW - margin, y, { align: 'right' });
      }
      y += 5;

      const bullets = exp.bullets
        .split('\n')
        .map((b) => b.trim().replace(/^[•\-*]\s*/, ''))
        .filter(Boolean);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.8);
      doc.setTextColor(39, 39, 42);
      for (const bullet of bullets) {
        const bLines = doc.splitTextToSize(`•  ${bullet}`, usableW - 3) as string[];
        for (const bl of bLines) {
          ensureSpace(5);
          doc.text(bl, margin + 2, y);
          y += 4.5;
        }
      }
      y += 3;
    }
  }

  // Education
  if (data.education.length > 0) {
    drawSectionHeading('Education');
    for (const edu of data.education) {
      ensureSpace(10);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(24, 24, 27);
      doc.text(edu.degree || 'Degree', margin, y);
      if (edu.dates.trim()) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(82, 82, 91);
        doc.text(edu.dates.trim(), pageW - margin, y, { align: 'right' });
      }
      y += 4.5;
      if (edu.school.trim()) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(82, 82, 91);
        doc.text(edu.school.trim(), margin, y);
        y += 5.5;
      }
    }
  }

  // Skills
  if (data.skills.trim()) {
    drawSectionHeading('Skills');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(39, 39, 42);
    const lines = doc.splitTextToSize(data.skills.trim(), usableW) as string[];
    for (const line of lines) {
      ensureSpace(5);
      doc.text(line, margin, y);
      y += 4.6;
    }
  }

  return new Uint8Array(doc.output('arraybuffer'));
}
