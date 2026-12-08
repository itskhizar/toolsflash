import React, { useState } from 'react';
import { Unlock, Eye, EyeOff, Info } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { FileList, type FileListItem } from '@/components/tool-ui/FileList';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, sanitizeFilename } from '@/lib/download';
import { unlockPdfBytes } from './logic';

interface OutputState {
  blob: Blob;
  filename: string;
  totalPages: number;
}

export const UnlockPdf: React.FC = () => {
  const [fileItem, setFileItem] = useState<FileListItem | null>(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<OutputState | null>(null);

  const handleFilesSelected = (files: File[]) => {
    setError(null);
    setOutput(null);
    const file = files[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a valid PDF (.pdf) file.');
      return;
    }

    setFileItem({
      id: `${file.name}-${Date.now()}`,
      file,
      meta: 'Ready to unlock locally',
    });
  };

  const handleReset = () => {
    setFileItem(null);
    setPassword('');
    setOutput(null);
    setError(null);
    setProgress(0);
  };

  const handleUnlock = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!fileItem) return;
    setError(null);
    setOutput(null);
    setIsProcessing(true);
    setProgress(25);

    try {
      const buf = await fileItem.file.arrayBuffer();
      setProgress(60);
      const res = await unlockPdfBytes(buf, password);
      setProgress(100);

      const blob = new Blob([new Uint8Array(res.bytes)], { type: 'application/pdf' });
      const base = sanitizeFilename(fileItem.file.name, 'document');
      setOutput({
        blob,
        filename: `${base}-unlocked.pdf`,
        totalPages: res.totalPages,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to unlock PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
        <span>
          <strong>Known password required:</strong> Unlock PDF removes encryption locally only when
          you enter the valid password you already know. It never cracks or bypasses unknown
          passwords.
        </span>
      </div>

      <Dropzone
        accept="application/pdf,.pdf"
        multiple={false}
        disabled={isProcessing}
        label="Drop a password-protected PDF here or click to browse"
        hint="Decrypts strictly inside your browser tab — neither file nor password is uploaded"
        onFilesSelected={handleFilesSelected}
      />

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {fileItem && <FileList items={[fileItem]} onRemove={handleReset} />}

      {fileItem && (
        <form
          onSubmit={handleUnlock}
          className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
        >
          <div>
            <label
              htmlFor="unlock-pdf-password"
              className="block text-xs font-semibold text-slate-700"
            >
              Document password
            </label>
            <div className="relative mt-1.5">
              <input
                id="unlock-pdf-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="off"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setOutput(null);
                }}
                placeholder="Enter the PDF password you use to open this file"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-10 pl-3.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-700"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Leave blank only if the PDF opens without a prompt and only has editing restrictions.
            </p>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isProcessing}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Unlock className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? 'Unlocking...' : 'Unlock PDF'}
            </button>
          </div>
        </form>
      )}

      {isProcessing && <ProgressBar progress={progress} label="Decrypting PDF locally..." />}

      {output && (
        <DownloadButton
          filename={output.filename}
          sizeBytes={output.blob.size}
          summary={`Unlocked ${output.totalPages} ${
            output.totalPages === 1 ? 'page' : 'pages'
          } into a clean password-free PDF.`}
          buttonText="Download Unlocked PDF"
          onDownload={() => downloadBlob(output.blob, output.filename)}
          onReset={handleReset}
        />
      )}
    </div>
  );
};

export default UnlockPdf;
