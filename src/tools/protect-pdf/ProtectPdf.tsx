import React, { useState } from 'react';
import { Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { FileList, type FileListItem } from '@/components/tool-ui/FileList';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, sanitizeFilename } from '@/lib/download';
import { getProtectPdfPageCount, protectPdfBytes } from './logic';

interface OutputState {
  blob: Blob;
  filename: string;
  totalPages: number;
}

export const ProtectPdf: React.FC = () => {
  const [fileItem, setFileItem] = useState<FileListItem | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [userPassword, setUserPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [allowPrinting, setAllowPrinting] = useState(true);
  const [allowCopying, setAllowCopying] = useState(false);
  const [allowModifying, setAllowModifying] = useState(false);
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
      const pages = await getProtectPdfPageCount(buf);
      setTotalPages(pages);
      setFileItem({
        id: `${file.name}-${Date.now()}`,
        file,
        meta: `${pages} ${pages === 1 ? 'page' : 'pages'}`,
      });
    } catch {
      setError(
        'Could not open this PDF. It may be corrupted or already encrypted—unlock it first before setting a new password.'
      );
      setFileItem(null);
      setTotalPages(0);
    }
  };

  const handleReset = () => {
    setFileItem(null);
    setTotalPages(0);
    setUserPassword('');
    setConfirmPassword('');
    setOwnerPassword('');
    setOutput(null);
    setError(null);
    setProgress(0);
  };

  const handleProtect = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!fileItem) return;
    setError(null);
    setOutput(null);

    if (!userPassword.trim()) {
      setError('Please enter a user open password.');
      return;
    }
    if (userPassword !== confirmPassword) {
      setError('Passwords do not match. Re-enter both fields carefully.');
      return;
    }

    setIsProcessing(true);
    setProgress(25);
    try {
      const buf = await fileItem.file.arrayBuffer();
      setProgress(60);
      const res = await protectPdfBytes(buf, {
        userPassword,
        ownerPassword: ownerPassword.trim() || undefined,
        permissions: {
          printing: allowPrinting,
          copying: allowCopying,
          modifying: allowModifying,
        },
      });
      setProgress(100);

      const blob = new Blob([new Uint8Array(res.bytes)], { type: 'application/pdf' });
      const base = sanitizeFilename(fileItem.file.name, 'document');
      setOutput({
        blob,
        filename: `${base}-protected.pdf`,
        totalPages: res.totalPages,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to encrypt PDF.');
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
        hint="Encrypt locally with AES-256 password protection — your password never leaves this tab"
        onFilesSelected={handleFilesSelected}
      />

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {fileItem && <FileList items={[fileItem]} onRemove={handleReset} />}

      {fileItem && totalPages > 0 && (
        <form
          onSubmit={handleProtect}
          className="mt-5 space-y-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
        >
          <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 text-xs text-blue-900">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
            <span>
              AES-256 encryption runs 100% locally in your browser. Save your password safely—there
              is no recovery option if lost.
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="protect-user-pass"
                className="block text-xs font-semibold text-slate-700"
              >
                User open password *
              </label>
              <div className="relative mt-1.5">
                <input
                  id="protect-user-pass"
                  type={showPasswords ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={userPassword}
                  onChange={(e) => {
                    setUserPassword(e.target.value);
                    setOutput(null);
                  }}
                  placeholder="Required to open the PDF"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-10 pl-3.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords((v) => !v)}
                  aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-700"
                >
                  {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="protect-confirm-pass"
                className="block text-xs font-semibold text-slate-700"
              >
                Confirm open password *
              </label>
              <input
                id="protect-confirm-pass"
                type={showPasswords ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setOutput(null);
                }}
                placeholder="Re-type open password"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="protect-owner-pass"
              className="block text-xs font-semibold text-slate-700"
            >
              Owner / permissions password (optional)
            </label>
            <input
              id="protect-owner-pass"
              type={showPasswords ? 'text' : 'password'}
              autoComplete="new-password"
              value={ownerPassword}
              onChange={(e) => {
                setOwnerPassword(e.target.value);
                setOutput(null);
              }}
              placeholder="Leave blank to reuse the user open password"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-slate-700">Reader permissions</p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={allowPrinting}
                  onChange={(e) => {
                    setAllowPrinting(e.target.checked);
                    setOutput(null);
                  }}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                Allow printing
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={allowCopying}
                  onChange={(e) => {
                    setAllowCopying(e.target.checked);
                    setOutput(null);
                  }}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                Allow copying text
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={allowModifying}
                  onChange={(e) => {
                    setAllowModifying(e.target.checked);
                    setOutput(null);
                  }}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                Allow modifying
              </label>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isProcessing || !userPassword.trim()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? 'Encrypting...' : 'Protect PDF'}
            </button>
          </div>
        </form>
      )}

      {isProcessing && <ProgressBar progress={progress} label="Encrypting PDF locally..." />}

      {output && (
        <DownloadButton
          filename={output.filename}
          sizeBytes={output.blob.size}
          summary={`Encrypted ${output.totalPages} ${
            output.totalPages === 1 ? 'page' : 'pages'
          } with AES-256 password protection.`}
          buttonText="Download Protected PDF"
          onDownload={() => downloadBlob(output.blob, output.filename)}
          onReset={handleReset}
        />
      )}
    </div>
  );
};

export default ProtectPdf;
