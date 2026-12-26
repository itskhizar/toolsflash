import React, { useState } from 'react';
import { ScanText, Copy, Check, Download } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, sanitizeFilename } from '@/lib/download';
import { runBrowserOcr, type OcrLanguage } from './logic';

export const OcrImageToText: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [lang, setLang] = useState<OcrLanguage>('eng');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [text, setText] = useState('');
  const [confidence, setConfidence] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setText('');
    setConfidence(null);
    setError(null);
  };

  const handleExtract = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setProgress(5);
    setStatus('Initializing OCR...');
    try {
      const res = await runBrowserOcr(file, lang, (pct, lbl) => {
        setProgress(pct);
        setStatus(lbl);
      });
      setText(res.text);
      setConfidence(res.confidence);
      if (!res.text) {
        setError('No readable text detected in this image. Try a sharper, higher-contrast image.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OCR processing failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleCopy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadTxt = () => {
    if (!text) return;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    downloadBlob(blob, `${sanitizeFilename(file?.name || 'ocr', 'ocr')}-text.txt`);
  };

  return (
    <div className="space-y-5">
      <Dropzone
        accept="image/png,image/jpeg,image/webp,image/bmp,.png,.jpg,.jpeg,.webp,.bmp"
        multiple={false}
        onFiles={handleFile}
        title="Drop a screenshot, scan, or photo to extract text"
        subtitle="Powered by browser-side Tesseract OCR — zero file uploads"
      />

      {file && (
        <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-[140px_1fr]">
          {previewUrl && (
            <img
              src={previewUrl}
              alt="Source for OCR"
              className="max-h-32 w-full rounded-lg border border-slate-200 bg-white object-contain"
            />
          )}
          <div className="flex flex-col justify-between gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Document Language
                </label>
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value as OcrLanguage)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="eng">English</option>
                  <option value="spa">Spanish (Español)</option>
                  <option value="fra">French (Français)</option>
                  <option value="deu">German (Deutsch)</option>
                  <option value="por">Portuguese (Português)</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  disabled={processing}
                  onClick={handleExtract}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  <ScanText className="h-4 w-4" />
                  {processing ? 'Scanning...' : 'Extract Text (OCR)'}
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-500">
              Selected: <strong>{file.name}</strong>
            </p>
          </div>
        </div>
      )}

      {processing && <ProgressBar progress={progress} label={status} />}
      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {text && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Extracted Text {confidence !== null ? `(Confidence: ${confidence}%)` : ''}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Download className="h-3.5 w-3.5" />
                Download .txt
              </button>
            </div>
          </div>
          <textarea
            rows={10}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-900"
          />
        </div>
      )}
    </div>
  );
};

export default OcrImageToText;
