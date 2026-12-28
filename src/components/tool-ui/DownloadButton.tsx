import React from 'react';
import { Download, RotateCcw, CheckCircle2 } from 'lucide-react';
import { formatBytes } from '@/lib/download';

export interface DownloadButtonProps {
  filename: string;
  sizeBytes?: number;
  summary?: string;
  onDownload: () => void;
  onReset?: () => void;
  buttonText?: string;
}

export const DownloadButton: React.FC<DownloadButtonProps> = ({
  filename,
  sizeBytes,
  summary,
  onDownload,
  onReset,
  buttonText = 'Download File',
}) => {
  const handleDownloadClick = () => {
    try {
      const w = window as unknown as { dataLayer?: Record<string, unknown>[] };
      if (Array.isArray(w.dataLayer)) {
        w.dataLayer.push({
          event: 'tool_conversion',
          conversion_type: 'tool_download',
          file_name: filename,
          page_path: window.location.pathname,
        });
      }
    } catch {
      // Ignore analytics errors
    }
    onDownload();
  };

  return (
    <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" aria-hidden="true" />
          <div>
            <p className="text-sm font-bold text-emerald-950">Ready to download</p>
            <p className="mt-0.5 text-xs text-emerald-800">
              <span className="font-mono font-medium">{filename}</span>
              {typeof sizeBytes === 'number' && ` (${formatBytes(sizeBytes)})`}
            </p>
            {summary && <p className="mt-1 text-xs font-medium text-emerald-700">{summary}</p>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadClick}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {buttonText}
          </button>
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Start Over
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
