import React, { useMemo, useState } from 'react';
import { Check, Copy, Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  calculateGpa,
  GRADE_POINTS,
  LETTER_GRADES,
  type CourseInput,
  type LetterGrade,
} from './logic';

const INITIAL_COURSES: CourseInput[] = [
  { id: 'c-1', name: 'Calculus I', credits: 4, grade: 'A-' },
  { id: 'c-2', name: 'Computer Science', credits: 3, grade: 'A' },
  { id: 'c-3', name: 'English Composition', credits: 3, grade: 'B+' },
  { id: 'c-4', name: 'Physics Lab', credits: 1, grade: 'A' },
];

export const GpaCalculator: React.FC = () => {
  const [courses, setCourses] = useState<CourseInput[]>(INITIAL_COURSES);
  const [priorGpa, setPriorGpa] = useState<string>('');
  const [priorCredits, setPriorCredits] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const hasPrior = priorCredits.trim() !== '' && Number(priorCredits) > 0;

  const result = useMemo(
    () =>
      calculateGpa(
        courses,
        hasPrior
          ? {
              cumulativeGpa: Number(priorGpa) || 0,
              completedCredits: Number(priorCredits) || 0,
            }
          : undefined
      ),
    [courses, hasPrior, priorGpa, priorCredits]
  );

  const updateCourse = <K extends keyof CourseInput>(
    id: string,
    field: K,
    value: CourseInput[K]
  ) => {
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const addCourse = () => {
    setCourses((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}-${prev.length + 1}`,
        name: '',
        credits: 3,
        grade: 'A',
      },
    ]);
  };

  const removeCourse = (id: string) => {
    setCourses((prev) => (prev.length > 1 ? prev.filter((c) => c.id !== id) : prev));
  };

  const handleReset = () => {
    setCourses(INITIAL_COURSES);
    setPriorGpa('');
    setPriorCredits('');
  };

  const handleCopySummary = async () => {
    const lines = [
      `Semester GPA: ${result.semesterGpa.toFixed(2)} (${result.semesterCredits} credits)`,
      ...(hasPrior
        ? [`Cumulative GPA: ${result.cumulativeGpa.toFixed(2)} (${result.totalCredits} total credits)`]
        : []),
      `Standing: ${result.letterStanding} — ${result.honorStanding}`,
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-5">
      {/* Headline GPA Summary */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            Semester GPA
          </p>
          <p className="mt-1.5 font-headline text-4xl font-extrabold text-blue-600">
            {result.semesterGpa.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {result.semesterCredits} credits &middot; {result.semesterQualityPoints.toFixed(2)} quality points
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            {hasPrior ? 'Updated Cumulative GPA' : 'Standing (4.0 Scale)'}
          </p>
          <p className="mt-1.5 font-headline text-4xl font-extrabold text-slate-900">
            {result.cumulativeGpa.toFixed(2)}
          </p>
          <p className="mt-1 text-xs font-semibold text-emerald-700">
            Grade {result.letterStanding} &middot; {result.honorStanding}
          </p>
        </div>
      </div>

      {/* Course Rows */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
          <span className="text-xs font-semibold text-slate-700">
            Current Semester Courses ({courses.length})
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {copied ? 'Copied' : 'Copy Summary'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-100 p-3">
          {courses.map((course, index) => (
            <div
              key={course.id}
              className="grid grid-cols-1 gap-2.5 py-2.5 first:pt-1 last:pb-1 sm:grid-cols-12 sm:items-center"
            >
              <div className="sm:col-span-6">
                <label
                  htmlFor={`course-name-${course.id}`}
                  className="mb-1 block text-[11px] font-semibold text-slate-500 sm:sr-only"
                >
                  Course {index + 1} Name
                </label>
                <input
                  id={`course-name-${course.id}`}
                  type="text"
                  value={course.name}
                  onChange={(e) => updateCourse(course.id, 'name', e.target.value)}
                  placeholder={`Course ${index + 1} (e.g. Biology 101)`}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 sm:col-span-5">
                <div>
                  <label
                    htmlFor={`course-credits-${course.id}`}
                    className="mb-1 block text-[11px] font-semibold text-slate-500 sm:sr-only"
                  >
                    Credits
                  </label>
                  <input
                    id={`course-credits-${course.id}`}
                    type="number"
                    min={0}
                    max={20}
                    step={0.5}
                    value={course.credits}
                    onChange={(e) =>
                      updateCourse(course.id, 'credits', Math.max(0, Number(e.target.value) || 0))
                    }
                    aria-label={`Course ${index + 1} credits`}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`course-grade-${course.id}`}
                    className="mb-1 block text-[11px] font-semibold text-slate-500 sm:sr-only"
                  >
                    Grade
                  </label>
                  <select
                    id={`course-grade-${course.id}`}
                    value={course.grade}
                    onChange={(e) =>
                      updateCourse(course.id, 'grade', e.target.value as LetterGrade)
                    }
                    aria-label={`Course ${index + 1} grade`}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-mono text-xs font-semibold text-slate-900 focus:border-blue-500 focus:outline-none"
                  >
                    {LETTER_GRADES.map((grade) => (
                      <option key={grade} value={grade}>
                        {grade} ({GRADE_POINTS[grade].toFixed(1)})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end sm:col-span-1">
                <button
                  type="button"
                  disabled={courses.length <= 1}
                  onClick={() => removeCourse(course.id)}
                  aria-label={`Remove course ${course.name || index + 1}`}
                  className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-200 bg-slate-50/70 px-4 py-3">
          <button
            type="button"
            onClick={addCourse}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Course
          </button>
        </div>
      </div>

      {/* Optional Prior Cumulative GPA */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
          Optional: Prior Cumulative Record
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          Enter your existing cumulative GPA and completed credits before this semester to compute your updated cumulative GPA.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="prior-gpa" className="block text-xs font-semibold text-slate-700">
              Prior Cumulative GPA (0.00 – 4.00)
            </label>
            <input
              id="prior-gpa"
              type="number"
              min={0}
              max={4}
              step={0.01}
              value={priorGpa}
              onChange={(e) => setPriorGpa(e.target.value)}
              placeholder="e.g. 3.45"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="prior-credits" className="block text-xs font-semibold text-slate-700">
              Prior Completed Credits
            </label>
            <input
              id="prior-credits"
              type="number"
              min={0}
              max={400}
              step={0.5}
              value={priorCredits}
              onChange={(e) => setPriorCredits(e.target.value)}
              placeholder="e.g. 45"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default GpaCalculator;
