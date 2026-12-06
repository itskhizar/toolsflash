import React from 'react';

export interface ProgressBarProps {
  progress: number; // 0 to 100
  label?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ progress, label = 'Processing...' }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/50 p-4" role="status" aria-live="polite">
      <div className="mb-2 flex items-center justify-between text-xs font-semibold text-blue-900">
        <span>{label}</span>
        <span>{clamped}%</span>
      </div>
      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-blue-100"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-200"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};
