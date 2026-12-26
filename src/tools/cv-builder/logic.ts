export type CvTemplate = 'academic-classic' | 'european-modern' | 'executive-clean';
export type CvPageFormat = 'a4' | 'letter';

export interface CvExperience {
  id: string;
  role: string;
  organization: string;
  location: string;
  dates: string;
  details: string;
}

export interface CvEducation {
  id: string;
  degree: string;
  institution: string;
  dates: string;
  thesisOrNotes: string;
}

export interface CvPublication {
  id: string;
  title: string;
  venue: string;
  year: string;
}

export interface CvLanguage {
  id: string;
  language: string;
  proficiency: string;
}

export interface CvReference {
  id: string;
  name: string;
  title: string;
  contact: string;
}

export interface CvData {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  nationality?: string;
  dateOfBirth?: string;
  photoDataUrl?: string;
  profile: string;
  experience: CvExperience[];
  education: CvEducation[];
  publications: CvPublication[];
  skills: string;
  certifications: string;
  languages: CvLanguage[];
  referencesOnRequest: boolean;
  references: CvReference[];
  template: CvTemplate;
  accentColor: string;
  pageFormat: CvPageFormat;
  showPageNumbers: boolean;
}

export const CV_ACCENT_COLORS = [
  { label: 'Navy', hex: '#1e3a8a' },
  { label: 'Crimson', hex: '#be123c' },
  { label: 'Teal', hex: '#0f766e' },
  { label: 'Slate', hex: '#334155' },
  { label: 'Emerald', hex: '#047857' },
  { label: 'Charcoal', hex: '#18181b' },
];

export const DEFAULT_CV: CvData = {
  fullName: 'Dr. Amina Rahman',
  title: 'Senior Data Scientist & Research Lead',
  email: 'amina.rahman@example.com',
  phone: '+44 7700 900123',
  location: 'London, United Kingdom',
  website: 'linkedin.com/in/aminarahman',
  nationality: 'British / Pakistani',
  dateOfBirth: '',
  photoDataUrl: '',
  profile:
    'Applied machine learning researcher and engineering lead with 8+ years of experience delivering production NLP pipelines, peer-reviewed publications, and cross-functional analytics platforms across Europe and South Asia.',
  experience: [
    {
      id: 'cv-exp-1',
      role: 'Principal Data Scientist',
      organization: 'Meridian Analytics Ltd.',
      location: 'London, UK',
      dates: '2022 – Present',
      details:
        'Lead a 7-person applied ML team building document classification models serving 2.4M monthly requests.\nReduced cloud inference cost by 41% through quantization and batch pipeline optimization.\nMentor junior researchers and oversee quarterly model bias & privacy audits.',
    },
    {
      id: 'cv-exp-2',
      role: 'Research Scientist',
      organization: 'Nordic Digital Institute',
      location: 'Stockholm, Sweden',
      dates: '2019 – 2022',
      details:
        'Published 4 peer-reviewed papers on multilingual document understanding and low-resource OCR.\nCollaborated with 3 European universities on EU Horizon research deliverables.',
    },
  ],
  education: [
    {
      id: 'cv-edu-1',
      degree: 'Ph.D. in Computer Science (Natural Language Processing)',
      institution: 'University of Edinburgh',
      dates: '2015 – 2019',
      thesisOrNotes: 'Thesis: Scalable Document Representation for Multilingual Information Retrieval',
    },
    {
      id: 'cv-edu-2',
      degree: 'M.Sc. in Data Science (Distinction)',
      institution: 'Imperial College London',
      dates: '2014 – 2015',
      thesisOrNotes: 'Dean’s List; Graduated top 5% of cohort',
    },
  ],
  publications: [
    {
      id: 'cv-pub-1',
      title: 'Efficient Client-Side Document Parsing Without Cloud Telemetry',
      venue: 'Proceedings of Document Engineering Symposium (DocEng)',
      year: '2023',
    },
    {
      id: 'cv-pub-2',
      title: 'Cross-Lingual Layout Extraction for Academic PDFs',
      venue: 'European Conference on Information Retrieval (ECIR)',
      year: '2021',
    },
  ],
  skills:
    'Python, TypeScript, PyTorch, SQL, PostgreSQL, Statistical Modeling, NLP, Technical Writing, Research Leadership, Docker',
  certifications:
    'AWS Certified Machine Learning Specialty (2023) • Fellow of the Higher Education Academy (FHEA)',
  languages: [
    { id: 'lang-1', language: 'English', proficiency: 'Native / Bilingual (C2)' },
    { id: 'lang-2', language: 'Urdu', proficiency: 'Native / Bilingual' },
    { id: 'lang-3', language: 'German', proficiency: 'Intermediate (B1)' },
  ],
  referencesOnRequest: false,
  references: [
    {
      id: 'ref-1',
      name: 'Prof. Martin Lindqvist',
      title: 'Chair of Applied Informatics, Nordic Digital Institute',
      contact: 'm.lindqvist@example.edu',
    },
  ],
  template: 'european-modern',
  accentColor: '#1e3a8a',
  pageFormat: 'a4',
  showPageNumbers: true,
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return [30, 58, 138];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [Number.isFinite(r) ? r : 30, Number.isFinite(g) ? g : 58, Number.isFinite(b) ? b : 138];
}

/**
 * Pure client-side jsPDF generator for Multi-Page Curriculum Vitae (2+ pages)
 * with optional embedded headshot photo and automatic page numbering.
 */
export async function buildCvPdfBytes(data: CvData): Promise<Uint8Array> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({
    unit: 'mm',
    format: data.pageFormat || 'a4',
    orientation: 'portrait',
  });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 16;
  const usableW = pageW - margin * 2;
  const [ar, ag, ab] = hexToRgb(data.accentColor || '#1e3a8a');
  const font = data.template === 'academic-classic' ? 'times' : 'helvetica';
  const hasPhoto = Boolean(data.photoDataUrl && data.photoDataUrl.startsWith('data:image/'));
  let y = 18;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageH - 18) {
      doc.addPage();
      y = 18;
    }
  };

  // Top header styling by template
  if (data.template === 'european-modern') {
    doc.setFillColor(ar, ag, ab);
    doc.rect(0, 0, pageW, 5, 'F');
    y = 20;
  } else if (data.template === 'executive-clean') {
    doc.setFillColor(248, 250, 252);
    doc.rect(0, 0, pageW, 42, 'F');
    doc.setDrawColor(ar, ag, ab);
    doc.setLineWidth(0.8);
    doc.line(0, 42, pageW, 42);
    y = 17;
  }

  const photoSize = 26;
  const textRightLimit = hasPhoto ? usableW - photoSize - 6 : usableW;

  if (hasPhoto && data.photoDataUrl) {
    try {
      const imgFormat = data.photoDataUrl.includes('image/png') ? 'PNG' : 'JPEG';
      doc.addImage(
        data.photoDataUrl,
        imgFormat,
        pageW - margin - photoSize,
        y - 6,
        photoSize,
        photoSize,
        undefined,
        'FAST'
      );
      doc.setDrawColor(ar, ag, ab);
      doc.setLineWidth(0.4);
      doc.rect(pageW - margin - photoSize, y - 6, photoSize, photoSize);
    } catch {
      // Ignore malformed image data
    }
  }

  // Name, Title, Contact
  doc.setFont(font, 'bold');
  doc.setFontSize(21);
  doc.setTextColor(24, 24, 27);
  doc.text(data.fullName || 'Your Full Name', margin, y);
  y += 6.5;

  if (data.title.trim()) {
    doc.setFont(font, 'normal');
    doc.setFontSize(11.5);
    doc.setTextColor(ar, ag, ab);
    const titleLines = doc.splitTextToSize(data.title.trim(), textRightLimit) as string[];
    doc.text(titleLines, margin, y);
    y += titleLines.length * 5;
  }

  const contactParts = [
    data.email,
    data.phone,
    data.location,
    data.website,
    data.nationality ? `Nationality: ${data.nationality}` : '',
    data.dateOfBirth ? `DOB: ${data.dateOfBirth}` : '',
  ]
    .map((s) => (s || '').trim())
    .filter(Boolean);

  if (contactParts.length > 0) {
    doc.setFont(font, 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    const contactLines = doc.splitTextToSize(contactParts.join('  •  '), textRightLimit) as string[];
    doc.text(contactLines, margin, y);
    y += contactLines.length * 4.3;
  }

  if (hasPhoto && y < 44) {
    y = 44;
  } else {
    y += 4;
  }

  if (data.template !== 'executive-clean') {
    doc.setDrawColor(ar, ag, ab);
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageW - margin, y);
    y += 7;
  } else {
    y = Math.max(y, 49);
  }

  const drawHeading = (label: string) => {
    ensureSpace(13);
    doc.setFont(font, 'bold');
    doc.setFontSize(11);
    doc.setTextColor(ar, ag, ab);
    doc.text(label.toUpperCase(), margin, y);
    y += 1.8;
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, y, pageW - margin, y);
    y += 5;
  };

  if (data.profile.trim()) {
    drawHeading('Curriculum Vitae Profile');
    doc.setFont(font, 'normal');
    doc.setFontSize(10);
    doc.setTextColor(39, 39, 42);
    const lines = doc.splitTextToSize(data.profile.trim(), usableW) as string[];
    ensureSpace(lines.length * 4.8);
    doc.text(lines, margin, y);
    y += lines.length * 4.8 + 4;
  }

  const validExp = data.experience.filter((e) => e.role.trim() || e.organization.trim());
  if (validExp.length > 0) {
    drawHeading('Professional & Research Experience');
    for (const exp of validExp) {
      ensureSpace(15);
      doc.setFont(font, 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(24, 24, 27);
      doc.text([exp.role.trim(), exp.organization.trim()].filter(Boolean).join(' — '), margin, y);
      if (exp.dates.trim()) {
        doc.setFont(font, 'normal');
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text(exp.dates.trim(), pageW - margin, y, { align: 'right' });
      }
      y += 4.6;
      if (exp.location.trim()) {
        doc.setFont(font, 'italic');
        doc.setFontSize(8.8);
        doc.setTextColor(100, 116, 139);
        doc.text(exp.location.trim(), margin, y);
        y += 4;
      }
      const bullets = exp.details
        .split('\n')
        .map((b) => b.replace(/^[•\-*\s]+/, '').trim())
        .filter(Boolean);
      doc.setFont(font, 'normal');
      doc.setFontSize(9.8);
      doc.setTextColor(39, 39, 42);
      for (const b of bullets) {
        const wrapped = doc.splitTextToSize(`•  ${b}`, usableW - 2) as string[];
        ensureSpace(wrapped.length * 4.6 + 1);
        doc.text(wrapped, margin + 2, y);
        y += wrapped.length * 4.6 + 0.8;
      }
      y += 3;
    }
  }

  const validEdu = data.education.filter((e) => e.degree.trim() || e.institution.trim());
  if (validEdu.length > 0) {
    drawHeading('Education & Academic Qualifications');
    for (const edu of validEdu) {
      ensureSpace(12);
      doc.setFont(font, 'bold');
      doc.setFontSize(10.3);
      doc.setTextColor(24, 24, 27);
      doc.text(edu.degree.trim() || 'Qualification', margin, y);
      if (edu.dates.trim()) {
        doc.setFont(font, 'normal');
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text(edu.dates.trim(), pageW - margin, y, { align: 'right' });
      }
      y += 4.5;
      if (edu.institution.trim()) {
        doc.setFont(font, 'normal');
        doc.setFontSize(9.8);
        doc.setTextColor(63, 63, 70);
        doc.text(edu.institution.trim(), margin, y);
        y += 4.4;
      }
      if (edu.thesisOrNotes.trim()) {
        doc.setFont(font, 'italic');
        doc.setFontSize(9.2);
        doc.setTextColor(82, 82, 91);
        const notes = doc.splitTextToSize(edu.thesisOrNotes.trim(), usableW) as string[];
        ensureSpace(notes.length * 4.4);
        doc.text(notes, margin, y);
        y += notes.length * 4.4 + 2;
      } else {
        y += 1.5;
      }
    }
  }

  const validPubs = data.publications.filter((p) => p.title.trim());
  if (validPubs.length > 0) {
    drawHeading('Publications, Research & Awards');
    for (const pub of validPubs) {
      const text = [pub.title.trim(), pub.venue.trim(), pub.year.trim()].filter(Boolean).join(' — ');
      const lines = doc.splitTextToSize(`•  ${text}`, usableW - 2) as string[];
      ensureSpace(lines.length * 4.6 + 1);
      doc.setFont(font, 'normal');
      doc.setFontSize(9.6);
      doc.setTextColor(39, 39, 42);
      doc.text(lines, margin + 2, y);
      y += lines.length * 4.6 + 1.5;
    }
    y += 2;
  }

  if (data.skills.trim()) {
    drawHeading('Core Competencies & Technical Skills');
    doc.setFont(font, 'normal');
    doc.setFontSize(9.8);
    doc.setTextColor(39, 39, 42);
    const lines = doc.splitTextToSize(data.skills.trim(), usableW) as string[];
    ensureSpace(lines.length * 4.6);
    doc.text(lines, margin, y);
    y += lines.length * 4.6 + 4;
  }

  if (data.certifications.trim()) {
    drawHeading('Certifications & Professional Memberships');
    doc.setFont(font, 'normal');
    doc.setFontSize(9.8);
    doc.setTextColor(39, 39, 42);
    const lines = doc.splitTextToSize(data.certifications.trim(), usableW) as string[];
    ensureSpace(lines.length * 4.6);
    doc.text(lines, margin, y);
    y += lines.length * 4.6 + 4;
  }

  const validLangs = data.languages.filter((l) => l.language.trim());
  if (validLangs.length > 0) {
    drawHeading('Languages');
    doc.setFont(font, 'normal');
    doc.setFontSize(9.8);
    doc.setTextColor(39, 39, 42);
    const langLine = validLangs
      .map((l) => `${l.language.trim()}${l.proficiency.trim() ? ` (${l.proficiency.trim()})` : ''}`)
      .join('  •  ');
    const lines = doc.splitTextToSize(langLine, usableW) as string[];
    ensureSpace(lines.length * 4.6);
    doc.text(lines, margin, y);
    y += lines.length * 4.6 + 4;
  }

  const validRefs = data.references.filter((r) => r.name.trim());
  if (data.referencesOnRequest || validRefs.length > 0) {
    drawHeading('References');
    doc.setFont(font, 'normal');
    doc.setFontSize(9.6);
    doc.setTextColor(39, 39, 42);
    if (data.referencesOnRequest) {
      doc.text('References available upon request.', margin, y);
      y += 5;
    } else {
      for (const ref of validRefs) {
        ensureSpace(10);
        doc.setFont(font, 'bold');
        doc.text(ref.name.trim(), margin, y);
        y += 4.3;
        doc.setFont(font, 'normal');
        const sub = [ref.title.trim(), ref.contact.trim()].filter(Boolean).join(' • ');
        if (sub) {
          doc.text(sub, margin, y);
          y += 5;
        }
      }
    }
  }

  // Add subtle multi-page footer ("Name — Curriculum Vitae   |   Page 1 of 2")
  if (data.showPageNumbers) {
    const totalPages = doc.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setFont(font, 'normal');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(`${data.fullName || 'Curriculum Vitae'} — Curriculum Vitae`, margin, pageH - 8);
      doc.text(`Page ${p} of ${totalPages}`, pageW - margin, pageH - 8, { align: 'right' });
    }
  }

  return new Uint8Array(doc.output('arraybuffer'));
}
