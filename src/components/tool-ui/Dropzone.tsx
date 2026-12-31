import React, { useId, useRef, useState } from 'react';
import { Upload, AlertTriangle } from 'lucide-react';
import { formatBytes } from '@/lib/download';

export const SOFT_FILE_LIMIT_BYTES = 100 * 1024 * 1024; // 100 MB

export interface DropzoneProps {
  accept: string;
  multiple?: boolean;
  label?: string;
  title?: string;
  hint?: string;
  subtitle?: string;
  disabled?: boolean;
  onFilesSelected?: (files: File[]) => void;
  onFiles?: (files: File[]) => void;
}

export const Dropzone: React.FC<DropzoneProps> = ({
  accept,
  multiple = false,
  label,
  title,
  hint,
  subtitle,
  disabled = false,
  onFilesSelected,
  onFiles,
}) => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [sizeWarning, setSizeWarning] = useState<string | null>(null);

  const displayLabel = title || label || 'Drop files here or click to browse';
  const displayHint = subtitle || hint || 'Processed locally in your browser — never uploaded';
  const emitFiles = onFilesSelected || onFiles;

  const handleIncomingFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const totalSize = files.reduce((sum, f) => sum + f.size, 0);
    if (totalSize > SOFT_FILE_LIMIT_BYTES) {
      setSizeWarning(
        `Large selection (${formatBytes(totalSize)}). Browser processing may take a little longer on devices with limited RAM.`
      );
    } else {
      setSizeWarning(null);
    }
    emitFiles?.(multiple ? files : [files[0]]);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label={displayLabel}
        aria-disabled={disabled}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (!disabled) handleIncomingFiles(e.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all ${
          disabled
            ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60'
            : isDragging
              ? 'border-blue-500 bg-blue-50/70 shadow-inner'
              : 'border-slate-300 bg-slate-50/50 hover:border-blue-400 hover:bg-blue-50/30'
        }`}
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
          <Upload className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="text-base font-semibold text-slate-900">{displayLabel}</p>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">{displayHint}</p>
        <span className="mt-4 inline-flex items-center rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-700">
          {multiple ? 'Choose Files' : 'Choose File'}
        </span>
        <label htmlFor={inputId} className="sr-only">
          {displayLabel}
        </label>
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-label={displayLabel}
          className="sr-only"
          onChange={(e) => handleIncomingFiles(e.target.files)}
        />
      </div>

      {sizeWarning && (
        <div
          role="status"
          className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>{sizeWarning}</span>
        </div>
      )}
    </div>
  );
};
