import React, { useEffect, useState } from 'react';
import { Download, Plus, Trash2, RotateCcw } from 'lucide-react';
import { downloadBlob, sanitizeFilename } from '@/lib/download';
import { buildResumePdfBytes, DEFAULT_RESUME, type ResumeData } from './logic';

const STORAGE_KEY = 'tf_resume_draft_v1';

export const ResumeBuilder: React.FC = () => {
  const [data, setData] = useState<ResumeData>(DEFAULT_RESUME);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setData(JSON.parse(saved) as ResumeData);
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

  const handleDownloadPdf = async () => {
    const bytes = await buildResumePdfBytes(data);
    const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
    downloadBlob(blob, `${sanitizeFilename(data.fullName || 'resume', 'resume')}-resume.pdf`);
  };

  const addExperience = () => {
    setData({
      ...data,
      experience: [
        ...data.experience,
        { id: `exp-${Date.now()}`, role: '', company: '', dates: '', bullets: '' },
      ],
    });
  };

  const addEducation = () => {
    setData({
      ...data,
      education: [...data.education, { id: `edu-${Date.now()}`, degree: '', school: '', dates: '' }],
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          Auto-saved locally in your browser. Zero uploads, zero watermarks.
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setData(DEFAULT_RESUME)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Sample
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Download className="h-4 w-4" />
            Download Resume PDF
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Form Column */}
        <div className="space-y-5">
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
              placeholder="LinkedIn or Portfolio URL"
              value={data.website}
              onChange={(e) => setData({ ...data, website: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <textarea
              rows={3}
              placeholder="Professional Summary"
              value={data.summary}
              onChange={(e) => setData({ ...data, summary: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white p-3 text-sm sm:col-span-2"
            />
          </div>

          {/* Experience */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Work Experience
              </h3>
              <button
                type="button"
                onClick={addExperience}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add Role
              </button>
            </div>
            {data.experience.map((exp, idx) => (
              <div key={exp.id} className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    placeholder="Job Title"
                    value={exp.role}
                    onChange={(e) => {
                      const next = [...data.experience];
                      next[idx] = { ...exp, role: e.target.value };
                      setData({ ...data, experience: next });
                    }}
                    className="flex-1 rounded border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setData({ ...data, experience: data.experience.filter((x) => x.id !== exp.id) })
                    }
                    className="cursor-pointer p-1 text-slate-400 hover:text-rose-600"
                    aria-label="Remove role"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Company"
                    value={exp.company}
                    onChange={(e) => {
                      const next = [...data.experience];
                      next[idx] = { ...exp, company: e.target.value };
                      setData({ ...data, experience: next });
                    }}
                    className="rounded border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Dates (e.g. 2022 – Present)"
                    value={exp.dates}
                    onChange={(e) => {
                      const next = [...data.experience];
                      next[idx] = { ...exp, dates: e.target.value };
                      setData({ ...data, experience: next });
                    }}
                    className="rounded border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <textarea
                  rows={3}
                  placeholder="One bullet achievement per line..."
                  value={exp.bullets}
                  onChange={(e) => {
                    const next = [...data.experience];
                    next[idx] = { ...exp, bullets: e.target.value };
                    setData({ ...data, experience: next });
                  }}
                  className="w-full rounded border border-slate-200 p-2 text-xs"
                />
              </div>
            ))}
          </div>

          {/* Education & Skills */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Education
              </h3>
              <button
                type="button"
                onClick={addEducation}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add Education
              </button>
            </div>
            {data.education.map((edu, idx) => (
              <div key={edu.id} className="grid gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-3">
                <input
                  type="text"
                  placeholder="Degree"
                  value={edu.degree}
                  onChange={(e) => {
                    const next = [...data.education];
                    next[idx] = { ...edu, degree: e.target.value };
                    setData({ ...data, education: next });
                  }}
                  className="rounded border border-slate-200 px-2.5 py-1.5 text-xs sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="Years"
                  value={edu.dates}
                  onChange={(e) => {
                    const next = [...data.education];
                    next[idx] = { ...edu, dates: e.target.value };
                    setData({ ...data, education: next });
                  }}
                  className="rounded border border-slate-200 px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="University / Institution"
                  value={edu.school}
                  onChange={(e) => {
                    const next = [...data.education];
                    next[idx] = { ...edu, school: e.target.value };
                    setData({ ...data, education: next });
                  }}
                  className="rounded border border-slate-200 px-2.5 py-1.5 text-xs sm:col-span-3"
                />
              </div>
            ))}

            <div className="pt-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Skills (comma-separated)
              </label>
              <textarea
                rows={2}
                value={data.skills}
                onChange={(e) => setData({ ...data, skills: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Live Paper Preview */}
        <div className="h-fit rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="border-b border-slate-200 pb-4">
            <h2 className="font-headline text-2xl font-bold text-slate-900">
              {data.fullName || 'Your Name'}
            </h2>
            {data.headline && <p className="text-sm font-semibold text-blue-600">{data.headline}</p>}
            <p className="mt-1.5 text-xs text-slate-500">
              {[data.email, data.phone, data.location, data.website].filter(Boolean).join(' • ')}
            </p>
          </div>

          {data.summary && (
            <div className="mt-4">
              <h3 className="border-b border-slate-100 pb-1 text-[11px] font-bold uppercase tracking-wider text-blue-600">
                Professional Summary
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">{data.summary}</p>
            </div>
          )}

          {data.experience.length > 0 && (
            <div className="mt-4">
              <h3 className="border-b border-slate-100 pb-1 text-[11px] font-bold uppercase tracking-wider text-blue-600">
                Experience
              </h3>
              <div className="mt-2 space-y-3">
                {data.experience.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex justify-between gap-2 text-xs">
                      <strong className="text-slate-900">
                        {[exp.role, exp.company].filter(Boolean).join(' — ')}
                      </strong>
                      <span className="shrink-0 text-slate-500">{exp.dates}</span>
                    </div>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-slate-700">
                      {exp.bullets
                        .split('\n')
                        .map((b) => b.trim())
                        .filter(Boolean)
                        .map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.education.length > 0 && (
            <div className="mt-4">
              <h3 className="border-b border-slate-100 pb-1 text-[11px] font-bold uppercase tracking-wider text-blue-600">
                Education
              </h3>
              <div className="mt-2 space-y-2 text-xs">
                {data.education.map((edu) => (
                  <div key={edu.id} className="flex justify-between gap-2">
                    <div>
                      <strong className="text-slate-900">{edu.degree}</strong>
                      <p className="text-slate-600">{edu.school}</p>
                    </div>
                    <span className="shrink-0 text-slate-500">{edu.dates}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.skills && (
            <div className="mt-4">
              <h3 className="border-b border-slate-100 pb-1 text-[11px] font-bold uppercase tracking-wider text-blue-600">
                Skills
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">{data.skills}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
