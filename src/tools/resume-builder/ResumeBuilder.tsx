import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Plus,
  Trash2,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Upload,
  FileJson,
  Sparkles,
  Eye,
  PenLine,
} from 'lucide-react';
import { downloadBlob, sanitizeFilename } from '@/lib/download';
import {
  analyzeResumeAts,
  buildResumePdfBytes,
  DEFAULT_RESUME,
  DEFAULT_RESUME_STYLE,
  RESUME_ACCENT_COLORS,
  type ResumeData,
  type ResumeFont,
  type ResumePageFormat,
  type ResumeStyleOptions,
  type ResumeTemplate,
} from './logic';

const STORAGE_KEY = 'tf_resume_draft_v2';

export const ResumeBuilder: React.FC = () => {
  const [data, setData] = useState<ResumeData>(DEFAULT_RESUME);
  const [showAtsPanel, setShowAtsPanel] = useState(false);
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const importRef = useRef<HTMLInputElement | null>(null);

  const style: ResumeStyleOptions = { ...DEFAULT_RESUME_STYLE, ...(data.style || {}) };

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('tf_resume_draft_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as ResumeData;
        setData({
          ...DEFAULT_RESUME,
          ...parsed,
          style: { ...DEFAULT_RESUME_STYLE, ...(parsed.style || {}) },
        });
      }
    } catch {
      // Ignore parse/storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage errors
    }
  }, [data]);

  const atsReport = useMemo(() => analyzeResumeAts(data), [data]);

  const updateStyle = <K extends keyof ResumeStyleOptions>(key: K, val: ResumeStyleOptions[K]) => {
    setData((prev) => ({
      ...prev,
      style: { ...DEFAULT_RESUME_STYLE, ...(prev.style || {}), [key]: val },
    }));
  };

  const handleDownloadPdf = async () => {
    const bytes = await buildResumePdfBytes(data);
    const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
    downloadBlob(blob, `${sanitizeFilename(data.fullName || 'resume', 'resume')}-ats-resume.pdf`);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    downloadBlob(blob, `${sanitizeFilename(data.fullName || 'resume', 'resume')}-draft.json`);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as ResumeData;
      if (parsed && typeof parsed.fullName === 'string') {
        setData({
          ...DEFAULT_RESUME,
          ...parsed,
          style: { ...DEFAULT_RESUME_STYLE, ...(parsed.style || {}) },
        });
      }
    } catch {
      // Ignore malformed JSON
    } finally {
      if (importRef.current) importRef.current.value = '';
    }
  };

  const addExperience = () => {
    setData({
      ...data,
      experience: [
        ...data.experience,
        { id: `exp-${Date.now()}`, role: '', company: '', location: '', dates: '', bullets: '' },
      ],
    });
  };

  const addEducation = () => {
    setData({
      ...data,
      education: [
        ...data.education,
        { id: `edu-${Date.now()}`, degree: '', school: '', dates: '', details: '' },
      ],
    });
  };

  const addProject = () => {
    setData({
      ...data,
      projects: [
        ...(data.projects || []),
        { id: `proj-${Date.now()}`, name: '', link: '', description: '' },
      ],
    });
  };

  const atsBadgeColor =
    atsReport.score >= 85
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : atsReport.score >= 60
        ? 'border-amber-200 bg-amber-50 text-amber-800'
        : 'border-rose-200 bg-rose-50 text-rose-800';

  return (
    <div className="space-y-5">
      {/* Top Action & ATS Score Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAtsPanel((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${atsBadgeColor}`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            ATS Score: {atsReport.score}/100 &bull; {atsReport.wordCount} words
          </button>
          <a
            href="/pdf-tools/cv-builder"
            className="text-xs font-semibold text-primary hover:underline"
          >
            Need a 2+ page CV with photo? Open CV Builder &rarr;
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            title="Save JSON backup"
          >
            <FileJson className="h-3.5 w-3.5" />
            Save JSON
          </button>
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            title="Load JSON backup"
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
            onClick={() => setData(DEFAULT_RESUME)}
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
            Download ATS PDF
          </button>
        </div>
      </div>

      {/* Expandable ATS Checklist */}
      {showAtsPanel && (
        <div className="grid gap-2 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
          {atsReport.checks.map((c) => (
            <div key={c.id} className="flex items-start gap-2 rounded-lg border border-slate-100 p-2.5 text-xs">
              {c.passed ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              )}
              <div>
                <p className="font-bold text-slate-900">{c.label}</p>
                <p className="mt-0.5 text-[11px] text-slate-600">{c.tip}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Customization Toolbar: Template, Accent Color, Font, Page Size */}
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            ATS Template
          </label>
          <select
            value={style.template}
            onChange={(e) => updateStyle('template', e.target.value as ResumeTemplate)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
          >
            <option value="classic-ats">Classic ATS (Recruiter Default)</option>
            <option value="modern-minimal">Modern Minimal (Top Accent)</option>
            <option value="executive">Executive Centered</option>
            <option value="compact-one-page">Compact One-Page</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Typography
          </label>
          <select
            value={style.fontFamily}
            onChange={(e) => updateStyle('fontFamily', e.target.value as ResumeFont)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
          >
            <option value="helvetica">Clean Sans (Helvetica)</option>
            <option value="times">Classic Serif (Times)</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Page Format
          </label>
          <select
            value={style.pageFormat}
            onChange={(e) => updateStyle('pageFormat', e.target.value as ResumePageFormat)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
          >
            <option value="letter">US Letter (8.5&quot; &times; 11&quot;)</option>
            <option value="a4">A4 International</option>
          </select>
        </div>

        <div>
          <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Accent Color
          </span>
          <div className="mt-1.5 flex items-center gap-2">
            {RESUME_ACCENT_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                title={c.label}
                aria-label={`Accent color ${c.label}`}
                onClick={() => updateStyle('accentColor', c.hex)}
                className={`h-6 w-6 cursor-pointer rounded-full border-2 transition ${
                  style.accentColor === c.hex ? 'scale-110 border-slate-900' : 'border-transparent'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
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
            Edit Resume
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
          <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 sm:col-span-2">
              Personal Details
            </h3>
            <input
              type="text"
              placeholder="Full Name"
              value={data.fullName}
              onChange={(e) => setData({ ...data, fullName: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Headline / Target Role"
              value={data.headline}
              onChange={(e) => setData({ ...data, headline: e.target.value })}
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
              placeholder="City, State / Country"
              value={data.location}
              onChange={(e) => setData({ ...data, location: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="LinkedIn / Portfolio URL"
              value={data.website}
              onChange={(e) => setData({ ...data, website: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Professional Summary
            </h3>
            <textarea
              rows={3}
              value={data.summary}
              onChange={(e) => setData({ ...data, summary: e.target.value })}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm"
            />
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Work Experience
              </h3>
              <button
                type="button"
                onClick={addExperience}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add Role
              </button>
            </div>
            {data.experience.map((exp, idx) => (
              <div key={exp.id} className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-500">Role #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        experience: data.experience.filter((item) => item.id !== exp.id),
                      })
                    }
                    className="cursor-pointer text-rose-600 hover:text-rose-800"
                    aria-label="Remove experience"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Job Title"
                    value={exp.role}
                    onChange={(e) =>
                      setData({
                        ...data,
                        experience: data.experience.map((item) =>
                          item.id === exp.id ? { ...item, role: e.target.value } : item
                        ),
                      })
                    }
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Company"
                    value={exp.company}
                    onChange={(e) =>
                      setData({
                        ...data,
                        experience: data.experience.map((item) =>
                          item.id === exp.id ? { ...item, company: e.target.value } : item
                        ),
                      })
                    }
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Location (optional)"
                    value={exp.location || ''}
                    onChange={(e) =>
                      setData({
                        ...data,
                        experience: data.experience.map((item) =>
                          item.id === exp.id ? { ...item, location: e.target.value } : item
                        ),
                      })
                    }
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Dates (e.g. 2022 – Present)"
                    value={exp.dates}
                    onChange={(e) =>
                      setData({
                        ...data,
                        experience: data.experience.map((item) =>
                          item.id === exp.id ? { ...item, dates: e.target.value } : item
                        ),
                      })
                    }
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <textarea
                  rows={3}
                  placeholder="One measurable achievement per line..."
                  value={exp.bullets}
                  onChange={(e) =>
                    setData({
                      ...data,
                      experience: data.experience.map((item) =>
                        item.id === exp.id ? { ...item, bullets: e.target.value } : item
                      ),
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 p-2 text-xs"
                />
              </div>
            ))}
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Projects (Optional)
              </h3>
              <button
                type="button"
                onClick={addProject}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add Project
              </button>
            </div>
            {(data.projects || []).map((proj) => (
              <div key={proj.id} className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Project Name"
                    value={proj.name}
                    onChange={(e) =>
                      setData({
                        ...data,
                        projects: (data.projects || []).map((p) =>
                          p.id === proj.id ? { ...p, name: e.target.value } : p
                        ),
                      })
                    }
                    className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Link (optional)"
                    value={proj.link || ''}
                    onChange={(e) =>
                      setData({
                        ...data,
                        projects: (data.projects || []).map((p) =>
                          p.id === proj.id ? { ...p, link: e.target.value } : p
                        ),
                      })
                    }
                    className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        projects: (data.projects || []).filter((p) => p.id !== proj.id),
                      })
                    }
                    className="cursor-pointer text-rose-600"
                    aria-label="Remove project"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Impact & tech stack..."
                  value={proj.description}
                  onChange={(e) =>
                    setData({
                      ...data,
                      projects: (data.projects || []).map((p) =>
                        p.id === proj.id ? { ...p, description: e.target.value } : p
                      ),
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 p-2 text-xs"
                />
              </div>
            ))}
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Education
              </h3>
              <button
                type="button"
                onClick={addEducation}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add Education
              </button>
            </div>
            {data.education.map((edu) => (
              <div key={edu.id} className="grid gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Degree"
                  value={edu.degree}
                  onChange={(e) =>
                    setData({
                      ...data,
                      education: data.education.map((item) =>
                        item.id === edu.id ? { ...item, degree: e.target.value } : item
                      ),
                    })
                  }
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="School / University"
                  value={edu.school}
                  onChange={(e) =>
                    setData({
                      ...data,
                      education: data.education.map((item) =>
                        item.id === edu.id ? { ...item, school: e.target.value } : item
                      ),
                    })
                  }
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="Dates (e.g. 2015 – 2019)"
                  value={edu.dates}
                  onChange={(e) =>
                    setData({
                      ...data,
                      education: data.education.map((item) =>
                        item.id === edu.id ? { ...item, dates: e.target.value } : item
                      ),
                    })
                  }
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="GPA / Honors (optional)"
                    value={edu.details || ''}
                    onChange={(e) =>
                      setData({
                        ...data,
                        education: data.education.map((item) =>
                          item.id === edu.id ? { ...item, details: e.target.value } : item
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
                        education: data.education.filter((item) => item.id !== edu.id),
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

          <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Skills (comma-separated ATS keywords)
              </h3>
              <textarea
                rows={2}
                value={data.skills}
                onChange={(e) => setData({ ...data, skills: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs"
              />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Certifications (optional)
              </h3>
              <input
                type="text"
                value={data.certifications || ''}
                onChange={(e) => setData({ ...data, certifications: e.target.value })}
                placeholder="e.g. AWS Solutions Architect • PMP"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Live ATS Resume Preview */}
        <div
          className={`lg:col-span-6 lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-1 ${
            mobileTab === 'edit' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="mb-2.5 flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
            <span className="font-bold text-slate-700">
              Live {style.pageFormat === 'a4' ? 'A4' : 'US Letter'} ATS Preview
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
                style.fontFamily === 'times'
                  ? 'Georgia, "Times New Roman", serif'
                  : 'system-ui, -apple-system, sans-serif',
            }}
          >
            {style.template === 'modern-minimal' && (
              <div className="h-2 w-full" style={{ backgroundColor: style.accentColor }} />
            )}
            <div className={style.template === 'compact-one-page' ? 'p-5 text-[11px]' : 'p-7 text-xs'}>
              <div className={style.template === 'executive' ? 'text-center' : ''}>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  {data.fullName || 'Your Name'}
                </h2>
                {data.headline && (
                  <p className="mt-0.5 text-sm font-semibold" style={{ color: style.accentColor }}>
                    {data.headline}
                  </p>
                )}
                <p className="mt-1.5 text-[11px] text-slate-500">
                  {[data.email, data.phone, data.location, data.website]
                    .filter((s) => s.trim())
                    .join(' • ')}
                </p>
              </div>

              <hr
                className="my-4"
                style={{
                  borderColor:
                    style.template === 'executive' || style.template === 'modern-minimal'
                      ? style.accentColor
                      : '#e2e8f0',
                }}
              />

              {data.summary.trim() && (
                <section className="mb-4">
                  <h3
                    className="border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: style.accentColor }}
                  >
                    Professional Summary
                  </h3>
                  <p className="mt-1.5 leading-relaxed text-slate-700">{data.summary}</p>
                </section>
              )}

              {data.experience.length > 0 && (
                <section className="mb-4">
                  <h3
                    className="border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: style.accentColor }}
                  >
                    Work Experience
                  </h3>
                  <div className="mt-2 space-y-3">
                    {data.experience.map((exp) => (
                      <div key={exp.id}>
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="font-bold text-slate-900">
                            {[exp.role, exp.company].filter(Boolean).join(' — ')}
                          </p>
                          <span className="shrink-0 text-[10px] text-slate-500">{exp.dates}</span>
                        </div>
                        {exp.location && (
                          <p className="text-[10px] italic text-slate-500">{exp.location}</p>
                        )}
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700">
                          {exp.bullets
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

              {(data.projects || []).some((p) => p.name.trim()) && (
                <section className="mb-4">
                  <h3
                    className="border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: style.accentColor }}
                  >
                    Projects
                  </h3>
                  <div className="mt-2 space-y-2">
                    {(data.projects || [])
                      .filter((p) => p.name.trim())
                      .map((proj) => (
                        <div key={proj.id}>
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="font-bold text-slate-900">{proj.name}</p>
                            {proj.link && (
                              <span className="text-[10px]" style={{ color: style.accentColor }}>
                                {proj.link}
                              </span>
                            )}
                          </div>
                          {proj.description && (
                            <p className="mt-0.5 text-slate-700">{proj.description}</p>
                          )}
                        </div>
                      ))}
                  </div>
                </section>
              )}

              {data.education.length > 0 && (
                <section className="mb-4">
                  <h3
                    className="border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: style.accentColor }}
                  >
                    Education
                  </h3>
                  <div className="mt-2 space-y-1.5">
                    {data.education.map((edu) => (
                      <div key={edu.id} className="flex items-baseline justify-between gap-2">
                        <div>
                          <p className="font-bold text-slate-900">{edu.degree}</p>
                          <p className="text-slate-600">
                            {[edu.school, edu.details].filter(Boolean).join(' • ')}
                          </p>
                        </div>
                        <span className="shrink-0 text-[10px] text-slate-500">{edu.dates}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {data.skills.trim() && (
                <section className="mb-4">
                  <h3
                    className="border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: style.accentColor }}
                  >
                    Skills
                  </h3>
                  <p className="mt-1.5 leading-relaxed text-slate-700">{data.skills}</p>
                </section>
              )}

              {data.certifications && data.certifications.trim() && (
                <section>
                  <h3
                    className="border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: style.accentColor }}
                  >
                    Certifications
                  </h3>
                  <p className="mt-1.5 text-slate-700">{data.certifications}</p>
                </section>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
