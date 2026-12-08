import React, { useState } from 'react';
import { Stamp } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { FileList, type FileListItem } from '@/components/tool-ui/FileList';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, sanitizeFilename } from '@/lib/download';
import {
  getWatermarkPdfPageCount,
  watermarkPdfBytes,
  type WatermarkLayout,
  type WatermarkOrientation,
} from './logic';

interface OutputState {
  blob: Blob;
  filename: string;
  totalPages: number;
}

const PRESET_TEXTS = ['CONFIDENTIAL', 'DRAFT', 'DO NOT COPY', 'SAMPLE'];
const COLOR_SWATCHES = ['#64748b', '#dc2626', '#1d4ed8', '#0f172a', '#059669'];

export const WatermarkPdf: React.FC = () => {
  const [fileItem, setFileItem] = useState<FileListItem | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [text, setText] = useState('CONFIDENTIAL');
  const [orientation, setOrientation] = useState<WatermarkOrientation>('diagonal');
  const [layout, setLayout] = useState<WatermarkLayout>('center');
  const [opacity, setOpacity] = useState(0.25);
  const [fontSize, setFontSize] = useState(48);
  const [colorHex, setColorHex] = useState('#64748b');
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
      const pages = await getWatermarkPdfPageCount(buf);
      setTotalPages(pages);
      setFileItem({
        id: `${file.name}-${Date.now()}`,
        file,
        meta: `${pages} ${pages === 1 ? 'page' : 'pages'}`,
      });
    } catch {
      setError('Could not read this PDF. It may be corrupted or encrypted with an open password.');
      setFileItem(null);
      setTotalPages(0);
    }
  };

  const handleLayoutChange = (nextLayout: WatermarkLayout) => {
    setLayout(nextLayout);
    setFontSize(nextLayout === 'tiled' ? 28 : 48);
    setOutput(null);
  };

  const handleReset = () => {
    setFileItem(null);
    setTotalPages(0);
    setOutput(null);
    setError(null);
    setProgress(0);
  };

  const handleApply = async () => {
    if (!fileItem) return;
    setError(null);
    setOutput(null);
    setIsProcessing(true);
    setProgress(25);

    try {
      const buf = await fileItem.file.arrayBuffer();
      setProgress(60);
      const res = await watermarkPdfBytes(buf, {
        text,
        orientation,
        layout,
        opacity,
        fontSize,
        colorHex,
      });
      setProgress(100);

      const blob = new Blob([new Uint8Array(res.bytes)], { type: 'application/pdf' });
      const base = sanitizeFilename(fileItem.file.name, 'document');
      setOutput({
        blob,
        filename: `${base}-watermarked.pdf`,
        totalPages: res.totalPages,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to watermark PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div>
      <Dropzone
        accept="application/pdf,.pdf"
        multiple={false}
        disabled={isProcessing}
        label="Drop a PDF file here or click to browse"
        hint="Stamp custom diagonal, horizontal, or tiled text watermarks locally"
        onFilesSelected={handleFilesSelected}
      />

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {fileItem && <FileList items={[fileItem]} onRemove={handleReset} />}

      {fileItem && totalPages > 0 && (
        <div className="mt-5 space-y-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="watermark-text"
                className="block text-xs font-semibold text-slate-700"
              >
                Watermark text
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_TEXTS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setText(preset);
                      setOutput(null);
                    }}
                    className="cursor-pointer rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="watermark-text"
              type="text"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setOutput(null);
              }}
              placeholder="CONFIDENTIAL"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-xs font-semibold text-slate-700">Angle</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setOrientation('diagonal');
                    setOutput(null);
                  }}
                  className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                    orientation === 'diagonal'
                      ? 'border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  Diagonal (45°)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOrientation('horizontal');
                    setOutput(null);
                  }}
                  className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                    orientation === 'horizontal'
                      ? 'border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  Horizontal (0°)
                </button>
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold text-slate-700">Placement layout</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleLayoutChange('center')}
                  className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                    layout === 'center'
                      ? 'border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  Centered
                </button>
                <button
                  type="button"
                  onClick={() => handleLayoutChange('tiled')}
                  className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                    layout === 'tiled'
                      ? 'border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  Tiled 2×3 Grid
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <label htmlFor="watermark-opacity">Opacity</label>
                <span className="font-mono text-blue-700">{Math.round(opacity * 100)}%</span>
              </div>
              <input
                id="watermark-opacity"
                type="range"
                min={0.05}
                max={0.8}
                step={0.05}
                value={opacity}
                onChange={(e) => {
                  setOpacity(Number(e.target.value));
                  setOutput(null);
                }}
                className="mt-2.5 w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <label htmlFor="watermark-size">Font size</label>
                <span className="font-mono text-blue-700">{fontSize} pt</span>
              </div>
              <input
                id="watermark-size"
                type="range"
                min={14}
                max={96}
                step={2}
                value={fontSize}
                onChange={(e) => {
                  setFontSize(Number(e.target.value));
                  setOutput(null);
                }}
                className="mt-2.5 w-full accent-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="watermark-color"
                className="block text-xs font-semibold text-slate-700"
              >
                Color
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  id="watermark-color"
                  type="color"
                  value={colorHex}
                  onChange={(e) => {
                    setColorHex(e.target.value);
                    setOutput(null);
                  }}
                  className="h-8 w-10 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
                />
                <div className="flex gap-1">
                  {COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Color ${hex}`}
                      onClick={() => {
                        setColorHex(hex);
                        setOutput(null);
                      }}
                      style={{ backgroundColor: hex }}
                      className={`h-6 w-6 cursor-pointer rounded-full border-2 ${
                        colorHex.toLowerCase() === hex
                          ? 'border-blue-400 ring-2 ring-blue-300'
                          : 'border-white shadow-xs'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Visual miniature page preview */}
          <div className="flex justify-center">
            <div className="relative flex h-44 w-36 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
              {layout === 'tiled' ? (
                <div className="grid h-full w-full grid-cols-2 grid-rows-3 place-items-center p-2">
                  {Array.from({ length: 6 }, (_, idx) => (
                    <span
                      key={idx}
                      style={{
                        color: colorHex,
                        opacity,
                        transform: orientation === 'diagonal' ? 'rotate(-45deg)' : undefined,
                        fontSize: `${Math.max(8, Math.round(fontSize * 0.25))}px`,
                      }}
                      className="max-w-full truncate font-bold tracking-wide select-none"
                    >
                      {text.trim() || 'WATERMARK'}
                    </span>
                  ))}
                </div>
              ) : (
                <span
                  style={{
                    color: colorHex,
                    opacity,
                    transform: orientation === 'diagonal' ? 'rotate(-45deg)' : undefined,
                    fontSize: `${Math.max(10, Math.round(fontSize * 0.34))}px`,
                  }}
                  className="px-2 text-center font-bold tracking-wide whitespace-nowrap select-none"
                >
                  {text.trim() || 'WATERMARK'}
                </span>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isProcessing || !text.trim()}
              onClick={handleApply}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Stamp className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? 'Watermarking...' : 'Apply Watermark'}
            </button>
          </div>
        </div>
      )}

      {isProcessing && <ProgressBar progress={progress} label="Stamping watermark locally..." />}

      {output && (
        <DownloadButton
          filename={output.filename}
          sizeBytes={output.blob.size}
          summary={`Applied watermark across all ${output.totalPages} ${
            output.totalPages === 1 ? 'page' : 'pages'
          }.`}
          buttonText="Download Watermarked PDF"
          onDownload={() => downloadBlob(output.blob, output.filename)}
          onReset={handleReset}
        />
      )}
    </div>
  );
};

export default WatermarkPdf;
