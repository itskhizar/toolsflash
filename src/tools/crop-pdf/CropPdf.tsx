import React, { useState } from 'react';
import { Crop } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { FileList, type FileListItem } from '@/components/tool-ui/FileList';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, sanitizeFilename } from '@/lib/download';
import {
  cropPdfMargins,
  inspectCropPdf,
  mmToPt,
  PT_PER_MM,
  type CropPdfInfo,
} from './logic';

type Unit = 'pt' | 'mm';

interface OutputState {
  blob: Blob;
  filename: string;
  croppedCount: number;
  totalPages: number;
}

export const CropPdf: React.FC = () => {
  const [fileItem, setFileItem] = useState<FileListItem | null>(null);
  const [pdfInfo, setPdfInfo] = useState<CropPdfInfo | null>(null);
  const [unit, setUnit] = useState<Unit>('pt');
  const [top, setTop] = useState('36');
  const [right, setRight] = useState('36');
  const [bottom, setBottom] = useState('36');
  const [left, setLeft] = useState('36');
  const [scope, setScope] = useState<'all' | 'custom'>('all');
  const [pageRange, setPageRange] = useState('1');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<OutputState | null>(null);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setOutput(null);
    const file = files[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a valid PDF (.pdf) file.');
      return;
    }

    try {
      const buf = await file.arrayBuffer();
      const info = await inspectCropPdf(buf);
      setPdfInfo(info);
      setPageRange(info.pageCount > 1 ? `1-${Math.min(info.pageCount, 3)}` : '1');
      setFileItem({
        id: `${file.name}-${Date.now()}`,
        file,
        meta: `${info.pageCount} ${info.pageCount === 1 ? 'page' : 'pages'} · ${Math.round(
          info.firstPageWidthPt
        )}×${Math.round(info.firstPageHeightPt)} pt`,
      });
    } catch {
      setError('Could not open this PDF. It may be corrupted or encrypted with an open password.');
      setFileItem(null);
      setPdfInfo(null);
    }
  };

  const handleUnitChange = (nextUnit: Unit) => {
    if (nextUnit === unit) return;
    const convert = (val: string) => {
      const n = Number.parseFloat(val);
      if (!Number.isFinite(n)) return '0';
      const converted = nextUnit === 'mm' ? n / PT_PER_MM : mmToPt(n);
      return String(Math.round(converted * 10) / 10);
    };
    setTop(convert(top));
    setRight(convert(right));
    setBottom(convert(bottom));
    setLeft(convert(left));
    setUnit(nextUnit);
    setOutput(null);
  };

  const applyUniformPreset = (value: number, targetUnit: Unit) => {
    setUnit(targetUnit);
    const str = String(value);
    setTop(str);
    setRight(str);
    setBottom(str);
    setLeft(str);
    setOutput(null);
  };

  const handleReset = () => {
    setFileItem(null);
    setPdfInfo(null);
    setOutput(null);
    setError(null);
    setProgress(0);
  };

  const toPt = (raw: string): number => {
    const val = Number.parseFloat(raw || '0');
    if (!Number.isFinite(val)) return Number.NaN;
    return unit === 'mm' ? mmToPt(val) : val;
  };

  const handleCrop = async () => {
    if (!fileItem) return;
    setError(null);
    setOutput(null);
    setIsProcessing(true);
    setProgress(25);

    try {
      const marginsPt = {
        top: toPt(top),
        right: toPt(right),
        bottom: toPt(bottom),
        left: toPt(left),
      };
      const buf = await fileItem.file.arrayBuffer();
      setProgress(60);
      const res = await cropPdfMargins(buf, marginsPt, scope === 'all' ? 'all' : pageRange);
      setProgress(100);

      const blob = new Blob([new Uint8Array(res.bytes)], { type: 'application/pdf' });
      const base = sanitizeFilename(fileItem.file.name, 'document');
      setOutput({
        blob,
        filename: `${base}-cropped.pdf`,
        croppedCount: res.croppedCount,
        totalPages: res.totalPages,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to crop PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  const previewW = pdfInfo ? pdfInfo.firstPageWidthPt - toPt(left) - toPt(right) : 0;
  const previewH = pdfInfo ? pdfInfo.firstPageHeightPt - toPt(top) - toPt(bottom) : 0;

  return (
    <div>
      <Dropzone
        accept="application/pdf,.pdf"
        multiple={false}
        disabled={isProcessing}
        label="Drop a PDF file here or click to browse"
        hint="Trim top, right, bottom, and left page margins in points or millimeters locally"
        onFilesSelected={handleFilesSelected}
      />

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {fileItem && <FileList items={[fileItem]} onRemove={handleReset} />}

      {fileItem && pdfInfo && (
        <div className="mt-5 space-y-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => handleUnitChange('pt')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  unit === 'pt'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Points (pt)
              </button>
              <button
                type="button"
                onClick={() => handleUnitChange('mm')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  unit === 'mm'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Millimeters (mm)
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyUniformPreset(36, 'pt')}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                0.5 in (36 pt)
              </button>
              <button
                type="button"
                onClick={() => applyUniformPreset(10, 'mm')}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                10 mm
              </button>
              <button
                type="button"
                onClick={() => applyUniformPreset(20, 'mm')}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                20 mm
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(
              [
                { id: 'crop-top', label: `Top (${unit})`, value: top, setter: setTop },
                { id: 'crop-right', label: `Right (${unit})`, value: right, setter: setRight },
                { id: 'crop-bottom', label: `Bottom (${unit})`, value: bottom, setter: setBottom },
                { id: 'crop-left', label: `Left (${unit})`, value: left, setter: setLeft },
              ] as const
            ).map((field) => (
              <div key={field.id}>
                <label htmlFor={field.id} className="block text-xs font-semibold text-slate-700">
                  {field.label}
                </label>
                <input
                  id={field.id}
                  type="number"
                  min={0}
                  step="any"
                  value={field.value}
                  onChange={(e) => {
                    field.setter(e.target.value);
                    setOutput(null);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-600">
            Page 1 original size:{' '}
            <span className="font-mono font-semibold text-slate-900">
              {Math.round(pdfInfo.firstPageWidthPt)} × {Math.round(pdfInfo.firstPageHeightPt)} pt
            </span>{' '}
            &rarr; After crop:{' '}
            <span
              className={`font-mono font-semibold ${
                previewW > 1 && previewH > 1 ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {previewW > 1 && previewH > 1
                ? `${Math.round(previewW)} × ${Math.round(previewH)} pt`
                : 'Margins exceed page size'}
            </span>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-slate-700">Target pages</p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setScope('all');
                  setOutput(null);
                }}
                className={`cursor-pointer rounded-xl border p-3 text-left transition-all ${
                  scope === 'all'
                    ? 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <p className="text-sm font-bold text-slate-900">
                  All Pages (1–{pdfInfo.pageCount})
                </p>
                <p className="text-xs text-slate-500">Trim margins across the entire document</p>
              </button>
              <button
                type="button"
                onClick={() => {
                  setScope('custom');
                  setOutput(null);
                }}
                className={`cursor-pointer rounded-xl border p-3 text-left transition-all ${
                  scope === 'custom'
                    ? 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <p className="text-sm font-bold text-slate-900">Custom Page Range</p>
                <p className="text-xs text-slate-500">Crop specific pages like 1-3, 5</p>
              </button>
            </div>

            {scope === 'custom' && (
              <div className="mt-3">
                <label
                  htmlFor="crop-page-range"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Page numbers or ranges (1 to {pdfInfo.pageCount})
                </label>
                <input
                  id="crop-page-range"
                  type="text"
                  value={pageRange}
                  onChange={(e) => {
                    setPageRange(e.target.value);
                    setOutput(null);
                  }}
                  placeholder={`e.g. 1-${Math.min(3, pdfInfo.pageCount)}`}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleCrop}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Crop className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? 'Cropping...' : 'Crop PDF'}
            </button>
          </div>
        </div>
      )}

      {isProcessing && <ProgressBar progress={progress} label="Applying PDF CropBox locally..." />}

      {output && (
        <DownloadButton
          filename={output.filename}
          sizeBytes={output.blob.size}
          summary={`Cropped ${output.croppedCount} of ${output.totalPages} ${
            output.totalPages === 1 ? 'page' : 'pages'
          }.`}
          buttonText="Download Cropped PDF"
          onDownload={() => downloadBlob(output.blob, output.filename)}
          onReset={handleReset}
        />
      )}
    </div>
  );
};

export default CropPdf;
