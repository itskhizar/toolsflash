import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Plus,
  Trash2,
  RotateCcw,
  Upload,
  FileJson,
  Camera,
  X,
  Eye,
  PenLine,
} from 'lucide-react';
import { downloadBlob, sanitizeFilename } from '@/lib/download';
import {
  buildCvPdfBytes,
  CV_ACCENT_COLORS,
  DEFAULT_CV,
  type CvData,
  type CvPageFormat,
  type CvTemplate,
} from './logic';

const STORAGE_KEY = 'tf_cv_draft_v1';

async function cropSquarePhotoToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        const canvas = document.createElement('canvas');
        canvas.width = 320;
        canvas.height = 320;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, sx, sy, side, side, 0, 0, 320, 320);
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.readAsDataURL(file);
  });
}

export const CvBuilder: React.FC = () => {
  const [data, setData] = useState<CvData>(DEFAULT_CV);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const importRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setData({ ...DEFAULT_CV, ...(JSON.parse(saved) as Partial<CvData>) });
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [data]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose a JPG, PNG, or WebP photo.');
      return;
    }
    try {
      const dataUrl = await cropSquarePhotoToDataUrl(file);
      setData((prev) => ({ ...prev, photoDataUrl: dataUrl }));
    } catch {
      setPhotoError('Could not process that image. Please try another photo.');
    } finally {
      if (photoInputRef.current) photoInputRef.current.value = '';
    }
  };

  const handleDownloadPdf = async () => {
    const bytes = await buildCvPdfBytes(data);
    const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
    downloadBlob(blob, `${sanitizeFilename(data.fullName || 'cv', 'cv')}-curriculum-vitae.pdf`);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    downloadBlob(blob, `${sanitizeFilename(data.fullName || 'cv', 'cv')}-cv-draft.json`);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as Partial<CvData>;
      if (parsed && typeof parsed.fullName === 'string') {
        setData({ ...DEFAULT_CV, ...parsed });
      }
    } catch {
      // Ignore malformed JSON
    } finally {
      if (importRef.current) importRef.current.value = '';
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="rounded-full bg-indigo-50 px-2.5 py-1 font-bold text-indigo-700">
            Multi-Page CV (2+ Pages + Photo)
          </span>
          <a href="/pdf-tools/resume-builder" className="font-semibold text-primary hover:underline">
            Need a concise 1-page ATS Resume? Open Resume Builder &rarr;
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileJson className="h-3.5 w-3.5" />
            Save JSON
          </button>
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Upload className="h-3.5 w-3.5" />
            Load JSON
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json"
            className="sr-only"
            onChange={handleImportJson}
          />
          <button
            type="button"
            onClick={() => setData(DEFAULT_CV)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white hover:opacity-90"
          >
            <Download className="h-4 w-4" />
            Download CV PDF
          </button>
        </div>
      </div>

      {/* Style & Photo Controls */}
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            CV Template
          </label>
          <select
            value={data.template}
            onChange={(e) => setData({ ...data, template: e.target.value as CvTemplate })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
          >
            <option value="european-modern">European Modern (Top Bar)</option>
            <option value="academic-classic">Academic Classic (Serif)</option>
            <option value="executive-clean">Executive Two-Tone Header</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Page Format
          </label>
          <select
            value={data.pageFormat}
            onChange={(e) => setData({ ...data, pageFormat: e.target.value as CvPageFormat })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
          >
            <option value="a4">A4 (International Standard)</option>
            <option value="letter">US Letter (8.5&quot; &times; 11&quot;)</option>
          </select>
        </div>

        <div>
          <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Accent Color
          </span>
          <div className="mt-1.5 flex items-center gap-2">
            {CV_ACCENT_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                title={c.label}
                aria-label={`CV accent ${c.label}`}
                onClick={() => setData({ ...data, accentColor: c.hex })}
                className={`h-6 w-6 cursor-pointer rounded-full border-2 transition ${
                  data.accentColor === c.hex ? 'scale-110 border-slate-900' : 'border-transparent'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>

        <div className="flex items-end">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={data.showPageNumbers}
              onChange={(e) => setData({ ...data, showPageNumbers: e.target.checked })}
            />
            Show Page Numbers (Page 1 of N)
          </label>
        </div>
      </div>

      {/* Mobile & Tablet Sticky Edit / Preview Switcher */}
      <div className="sticky top-16 z-20 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/95 p-1.5 shadow-sm backdrop-blur lg:hidden">
        <div className="grid flex-1 grid-cols-2 gap-1">
          <button
            type="button"
            onClick={() => setMobileTab('edit')}
            className={`inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              mobileTab === 'edit'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <PenLine className="h-3.5 w-3.5" />
            Edit CV
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              mobileTab === 'preview'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Live Preview
          </button>
        </div>
        <button
          type="button"
          onClick={handleDownloadPdf}
          className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
        >
          <Download className="h-3.5 w-3.5" />
          PDF
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form Column */}
        <div className={`space-y-4 lg:col-span-6 ${mobileTab === 'preview' ? 'hidden lg:block' : 'block'}`}>
          {/* Profile Photo + Personal Details */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Personal Details &amp; Optional Photo
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-primary hover:text-primary"
                >
                  <Camera className="h-3.5 w-3.5" />
                  {data.photoDataUrl ? 'Change Photo' : 'Add Headshot Photo'}
                </button>
                {data.photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setData({ ...data, photoDataUrl: '' })}
                    className="inline-flex cursor-pointer items-center gap-0.5 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700"
                  >
                    <X className="h-3 w-3" /> Remove
                  </button>
                )}
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={handlePhotoUpload}
                />
              </div>
            </div>

            {photoError && <p className="text-xs font-medium text-rose-600">{photoError}</p>}

            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Full Name"
                value={data.fullName}
                onChange={(e) => setData({ ...data, fullName: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Academic / Professional Title"
                value={data.title}
                onChange={(e) => setData({ ...data, title: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                type="email"
                placeholder="Email"
                value={data.email}
                onChange={(e) => setData({ ...data, email: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Phone"
                value={data.phone}
                onChange={(e) => setData({ ...data, phone: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="City, Country"
                value={data.location}
                onChange={(e) => setData({ ...data, location: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="LinkedIn / ORCID / Portfolio"
                value={data.website}
                onChange={(e) => setData({ ...data, website: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Nationality (optional)"
                value={data.nationality || ''}
                onChange={(e) => setData({ ...data, nationality: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="Date of Birth (optional)"
                value={data.dateOfBirth || ''}
                onChange={(e) => setData({ ...data, dateOfBirth: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>

          {/* Profile */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Curriculum Vitae Profile
            </h3>
            <textarea
              rows={3}
              value={data.profile}
              onChange={(e) => setData({ ...data, profile: e.target.value })}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm"
            />
          </div>

          {/* Experience */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Experience
              </h3>
              <button
                type="button"
                onClick={() =>
                  setData({
                    ...data,
                    experience: [
                      ...data.experience,
                      { id: `cv-exp-${Date.now()}`, role: '', organization: '', location: '', dates: '', details: '' },
                    ],
                  })
                }
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add Position
              </button>
            </div>
            {data.experience.map((exp) => (
              <div key={exp.id} className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Role / Title"
                    value={exp.role}
                    onChange={(e) =>
                      setData({
                        ...data,
                        experience: data.experience.map((x) =>
                          x.id === exp.id ? { ...x, role: e.target.value } : x
                        ),
                      })
                    }
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Organization / University"
                    value={exp.organization}
                    onChange={(e) =>
                      setData({
                        ...data,
                        experience: data.experience.map((x) =>
                          x.id === exp.id ? { ...x, organization: e.target.value } : x
                        ),
                      })
                    }
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Location"
                    value={exp.location}
                    onChange={(e) =>
                      setData({
                        ...data,
                        experience: data.experience.map((x) =>
                          x.id === exp.id ? { ...x, location: e.target.value } : x
                        ),
                      })
                    }
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Dates"
                      value={exp.dates}
                      onChange={(e) =>
                        setData({
                          ...data,
                          experience: data.experience.map((x) =>
                            x.id === exp.id ? { ...x, dates: e.target.value } : x
                          ),
                        })
                      }
                      className="min-w-0 flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setData({
                          ...data,
                          experience: data.experience.filter((x) => x.id !== exp.id),
                        })
                      }
                      className="cursor-pointer text-rose-600"
                      aria-label="Remove position"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={3}
                  placeholder="Key responsibilities, research, or achievements (one per line)..."
                  value={exp.details}
                  onChange={(e) =>
                    setData({
                      ...data,
                      experience: data.experience.map((x) =>
                        x.id === exp.id ? { ...x, details: e.target.value } : x
                      ),
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 p-2 text-xs"
                />
              </div>
            ))}
          </div>

          {/* Education */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Education &amp; Theses
              </h3>
              <button
                type="button"
                onClick={() =>
                  setData({
                    ...data,
                    education: [
                      ...data.education,
                      { id: `cv-edu-${Date.now()}`, degree: '', institution: '', dates: '', thesisOrNotes: '' },
                    ],
                  })
                }
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add Qualification
              </button>
            </div>
            {data.education.map((edu) => (
              <div key={edu.id} className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Degree / Qualification"
                    value={edu.degree}
                    onChange={(e) =>
                      setData({
                        ...data,
                        education: data.education.map((x) =>
                          x.id === edu.id ? { ...x, degree: e.target.value } : x
                        ),
                      })
                    }
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="University / Institution"
                    value={edu.institution}
                    onChange={(e) =>
                      setData({
                        ...data,
                        education: data.education.map((x) =>
                          x.id === edu.id ? { ...x, institution: e.target.value } : x
                        ),
                      })
                    }
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Dates"
                    value={edu.dates}
                    onChange={(e) =>
                      setData({
                        ...data,
                        education: data.education.map((x) =>
                          x.id === edu.id ? { ...x, dates: e.target.value } : x
                        ),
                      })
                    }
                    className="w-32 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Thesis title, GPA, or honors"
                    value={edu.thesisOrNotes}
                    onChange={(e) =>
                      setData({
                        ...data,
                        education: data.education.map((x) =>
                          x.id === edu.id ? { ...x, thesisOrNotes: e.target.value } : x
                        ),
                      })
                    }
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        education: data.education.filter((x) => x.id !== edu.id),
                      })
                    }
                    className="cursor-pointer text-rose-600"
                    aria-label="Remove education"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Publications / Research */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Publications, Research &amp; Awards
              </h3>
              <button
                type="button"
                onClick={() =>
                  setData({
                    ...data,
                    publications: [
                      ...data.publications,
                      { id: `cv-pub-${Date.now()}`, title: '', venue: '', year: '' },
                    ],
                  })
                }
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add Item
              </button>
            </div>
            {data.publications.map((pub) => (
              <div key={pub.id} className="grid gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-[1fr_1fr_76px_auto]">
                <input
                  type="text"
                  placeholder="Paper / Award Title"
                  value={pub.title}
                  onChange={(e) =>
                    setData({
                      ...data,
                      publications: data.publications.map((x) =>
                        x.id === pub.id ? { ...x, title: e.target.value } : x
                      ),
                    })
                  }
                  className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="Journal / Venue"
                  value={pub.venue}
                  onChange={(e) =>
                    setData({
                      ...data,
                      publications: data.publications.map((x) =>
                        x.id === pub.id ? { ...x, venue: e.target.value } : x
                      ),
                    })
                  }
                  className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="Year"
                  value={pub.year}
                  onChange={(e) =>
                    setData({
                      ...data,
                      publications: data.publications.map((x) =>
                        x.id === pub.id ? { ...x, year: e.target.value } : x
                      ),
                    })
                  }
                  className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      publications: data.publications.filter((x) => x.id !== pub.id),
                    })
                  }
                  className="cursor-pointer self-center text-rose-600"
                  aria-label="Remove publication"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Skills, Certifications, Languages & References */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Skills &amp; Competencies
              </h3>
              <textarea
                rows={2}
                value={data.skills}
                onChange={(e) => setData({ ...data, skills: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-2 text-xs"
              />
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Certifications &amp; Memberships
              </h3>
              <input
                type="text"
                value={data.certifications}
                onChange={(e) => setData({ ...data, certifications: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Languages
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      languages: [
                        ...data.languages,
                        { id: `lang-${Date.now()}`, language: '', proficiency: '' },
                      ],
                    })
                  }
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <Plus className="h-3 w-3" /> Add Language
                </button>
              </div>
              <div className="mt-1.5 space-y-1.5">
                {data.languages.map((lang) => (
                  <div key={lang.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Language"
                      value={lang.language}
                      onChange={(e) =>
                        setData({
                          ...data,
                          languages: data.languages.map((x) =>
                            x.id === lang.id ? { ...x, language: e.target.value } : x
                          ),
                        })
                      }
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Proficiency (e.g. C2 / Fluent)"
                      value={lang.proficiency}
                      onChange={(e) =>
                        setData({
                          ...data,
                          languages: data.languages.map((x) =>
                            x.id === lang.id ? { ...x, proficiency: e.target.value } : x
                          ),
                        })
                      }
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setData({
                          ...data,
                          languages: data.languages.filter((x) => x.id !== lang.id),
                        })
                      }
                      className="cursor-pointer text-rose-600"
                      aria-label="Remove language"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-200 pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  References
                </h3>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={data.referencesOnRequest}
                    onChange={(e) => setData({ ...data, referencesOnRequest: e.target.checked })}
                  />
                  Show &ldquo;Available upon request&rdquo;
                </label>
              </div>
              {!data.referencesOnRequest && (
                <div className="mt-2 space-y-2">
                  {data.references.map((ref) => (
                    <div key={ref.id} className="grid gap-1.5 rounded-lg border border-slate-200 bg-white p-2.5 sm:grid-cols-3">
                      <input
                        type="text"
                        placeholder="Referee Name"
                        value={ref.name}
                        onChange={(e) =>
                          setData({
                            ...data,
                            references: data.references.map((x) =>
                              x.id === ref.id ? { ...x, name: e.target.value } : x
                            ),
                          })
                        }
                        className="rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Title & Institution"
                        value={ref.title}
                        onChange={(e) =>
                          setData({
                            ...data,
                            references: data.references.map((x) =>
                              x.id === ref.id ? { ...x, title: e.target.value } : x
                            ),
                          })
                        }
                        className="rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          placeholder="Email / Phone"
                          value={ref.contact}
                          onChange={(e) =>
                            setData({
                              ...data,
                              references: data.references.map((x) =>
                                x.id === ref.id ? { ...x, contact: e.target.value } : x
                              ),
                            })
                          }
                          className="min-w-0 flex-1 rounded border border-slate-300 px-2 py-1 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setData({
                              ...data,
                              references: data.references.filter((x) => x.id !== ref.id),
                            })
                          }
                          className="cursor-pointer text-rose-600"
                          aria-label="Remove referee"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        references: [
                          ...data.references,
                          { id: `ref-${Date.now()}`, name: '', title: '', contact: '' },
                        ],
                      })
                    }
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <Plus className="h-3 w-3" /> Add Referee
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Live CV Preview */}
        <div
          className={`lg:col-span-6 lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-1 ${
            mobileTab === 'edit' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="mb-2.5 flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
            <span className="font-bold text-slate-700">
              Live {data.pageFormat === 'a4' ? 'A4' : 'US Letter'} CV Preview
            </span>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex cursor-pointer items-center gap-1 font-bold text-primary hover:underline"
            >
              <Download className="h-3.5 w-3.5" />
              Export PDF
            </button>
          </div>
          <div
            className="overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm"
            style={{
              fontFamily:
                data.template === 'academic-classic'
                  ? 'Georgia, "Times New Roman", serif'
                  : 'system-ui, -apple-system, sans-serif',
            }}
          >
            {data.template === 'european-modern' && (
              <div className="h-2.5 w-full" style={{ backgroundColor: data.accentColor }} />
            )}

            <div
              className={`flex items-start justify-between gap-4 p-6 ${
                data.template === 'executive-clean' ? 'border-b-2 bg-slate-50' : 'border-b'
              }`}
              style={{ borderColor: data.accentColor }}
            >
              <div className="min-w-0 flex-1">
                <h2 className="text-2xl font-extrabold text-slate-900">
                  {data.fullName || 'Your Full Name'}
                </h2>
                {data.title && (
                  <p className="mt-0.5 text-sm font-semibold" style={{ color: data.accentColor }}>
                    {data.title}
                  </p>
                )}
                <p className="mt-2 text-[11px] leading-relaxed text-slate-600">
                  {[
                    data.email,
                    data.phone,
                    data.location,
                    data.website,
                    data.nationality ? `Nationality: ${data.nationality}` : '',
                    data.dateOfBirth ? `DOB: ${data.dateOfBirth}` : '',
                  ]
                    .filter((s) => s.trim())
                    .join(' • ')}
                </p>
              </div>
              {data.photoDataUrl && (
                <img
                  src={data.photoDataUrl}
                  alt={data.fullName || 'CV headshot'}
                  className="h-20 w-20 shrink-0 rounded-lg border-2 object-cover"
                  style={{ borderColor: data.accentColor }}
                />
              )}
            </div>

            <div className="space-y-4 p-6 text-xs">
              {data.profile.trim() && (
                <section>
                  <h3
                    className="border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: data.accentColor }}
                  >
                    Curriculum Vitae Profile
                  </h3>
                  <p className="mt-1.5 leading-relaxed text-slate-700">{data.profile}</p>
                </section>
              )}

              {data.experience.some((e) => e.role.trim() || e.organization.trim()) && (
                <section>
                  <h3
                    className="border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: data.accentColor }}
                  >
                    Professional &amp; Research Experience
                  </h3>
                  <div className="mt-2 space-y-3">
                    {data.experience.map((exp) => (
                      <div key={exp.id}>
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="font-bold text-slate-900">
                            {[exp.role, exp.organization].filter(Boolean).join(' — ')}
                          </p>
                          <span className="shrink-0 text-[10px] text-slate-500">{exp.dates}</span>
                        </div>
                        {exp.location && (
                          <p className="text-[10px] italic text-slate-500">{exp.location}</p>
                        )}
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700">
                          {exp.details
                            .split('\n')
                            .map((b) => b.replace(/^[•\-*\s]+/, '').trim())
                            .filter(Boolean)
                            .map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {data.education.some((e) => e.degree.trim() || e.institution.trim()) && (
                <section>
                  <h3
                    className="border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: data.accentColor }}
                  >
                    Education &amp; Academic Qualifications
                  </h3>
                  <div className="mt-2 space-y-2">
                    {data.education.map((edu) => (
                      <div key={edu.id}>
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="font-bold text-slate-900">{edu.degree}</p>
                          <span className="shrink-0 text-[10px] text-slate-500">{edu.dates}</span>
                        </div>
                        <p className="text-slate-700">{edu.institution}</p>
                        {edu.thesisOrNotes && (
                          <p className="text-[11px] italic text-slate-500">{edu.thesisOrNotes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {data.publications.some((p) => p.title.trim()) && (
                <section>
                  <h3
                    className="border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: data.accentColor }}
                  >
                    Publications, Research &amp; Awards
                  </h3>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-700">
                    {data.publications
                      .filter((p) => p.title.trim())
                      .map((pub) => (
                        <li key={pub.id}>
                          {[pub.title, pub.venue, pub.year].filter(Boolean).join(' — ')}
                        </li>
                      ))}
                  </ul>
                </section>
              )}

              {data.skills.trim() && (
                <section>
                  <h3
                    className="border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: data.accentColor }}
                  >
                    Core Competencies &amp; Technical Skills
                  </h3>
                  <p className="mt-1.5 text-slate-700">{data.skills}</p>
                </section>
              )}

              {data.languages.some((l) => l.language.trim()) && (
                <section>
                  <h3
                    className="border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: data.accentColor }}
                  >
                    Languages
                  </h3>
                  <p className="mt-1.5 text-slate-700">
                    {data.languages
                      .filter((l) => l.language.trim())
                      .map((l) => `${l.language}${l.proficiency ? ` (${l.proficiency})` : ''}`)
                      .join(' • ')}
                  </p>
                </section>
              )}

              {(data.referencesOnRequest || data.references.some((r) => r.name.trim())) && (
                <section>
                  <h3
                    className="border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: data.accentColor }}
                  >
                    References
                  </h3>
                  {data.referencesOnRequest ? (
                    <p className="mt-1.5 text-slate-700">References available upon request.</p>
                  ) : (
                    <div className="mt-1.5 space-y-1.5">
                      {data.references
                        .filter((r) => r.name.trim())
                        .map((ref) => (
                          <div key={ref.id}>
                            <p className="font-bold text-slate-900">{ref.name}</p>
                            <p className="text-slate-600">
                              {[ref.title, ref.contact].filter(Boolean).join(' • ')}
                            </p>
                          </div>
                        ))}
                    </div>
                  )}
                </section>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CvBuilder;
