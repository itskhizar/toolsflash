import React, { useEffect, useState } from 'react';
import { RefreshCw, Download, Archive } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { downloadBlob, formatBytes } from '@/lib/download';
import { convertJpgToPngFile, type JpgToPngItem } from './logic';

export const JpgToPng: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<JpgToPngItem[]>([]);

  useEffect(() => {
    return () => {
      results.forEach((r) => URL.revokeObjectURL(r.previewUrl));
    };
  }, [results]);

  const handleConvert = async () => {
    if (files.length === 0) return;
    setProcessing(true);
    setProgress(0);
    setError(null);
    results.forEach((r) => URL.revokeObjectURL(r.previewUrl));
    setResults([]);
    try {
      const converted: JpgToPngItem[] = [];
      for (let i = 0; i < files.length; i++) {
        converted.push(await convertJpgToPngFile(files[i]));
        setProgress(Math.round(((i + 1) / files.length) * 100));
      }
      setResults(converted);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'JPG to PNG conversion failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleZipAll = async () => {
    if (results.length === 0) return;
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    for (const item of results) {
      zip.file(item.filename, item.blob);
    }
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, 'toolsflash-jpg-to-png.zip');
  };

  return (
    <div className="space-y-5">
      <Dropzone
        accept="image/jpeg,.jpg,.jpeg"
        multiple
        onFiles={(incoming) => {
          setFiles(incoming);
          setResults([]);
          setError(null);
        }}
        title="Drop JPG or JPEG photos to convert to lossless PNG"
        subtitle="Batch convert JPG/JPEG images to PNG locally with instant previews"
      />

      {files.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="text-xs text-slate-600">
            <span className="font-semibold text-slate-900">{files.length} JPG file(s) ready</span>{' '}
            &middot; Lossless PNG preserves exact pixel fidelity with zero extra compression loss.
          </div>
          <button
            type="button"
            disabled={processing}
            onClick={handleConvert}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${processing ? 'animate-spin' : ''}`} />
            {processing ? 'Converting...' : `Convert ${files.length} File(s) to PNG`}
          </button>
        </div>
      )}

      {processing && <ProgressBar progress={progress} label="Encoding lossless PNG files..." />}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <p className="text-sm font-semibold text-slate-900">
              Converted {results.length} photo(s) to lossless PNG!
            </p>
            {results.length > 1 && (
              <button
                type="button"
                onClick={handleZipAll}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Archive className="h-4 w-4" />
                Download All (ZIP)
              </button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {results.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3"
              >
                <img
                  src={item.previewUrl}
                  alt={item.filename}
                  className="h-16 w-16 shrink-0 rounded-lg border border-slate-100 bg-slate-50 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-900">{item.filename}</p>
                  <p className="font-mono text-[11px] text-slate-500">
                    {formatBytes(item.originalSize)} &rarr; {formatBytes(item.blob.size)} &middot;{' '}
                    {item.width}&times;{item.height} px
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadBlob(item.blob, item.filename)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  Save
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default JpgToPng;
