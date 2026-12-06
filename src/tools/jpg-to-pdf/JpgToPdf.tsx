import React, { useEffect, useState } from 'react';
import { FileImage } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { FileList, type FileListItem } from '@/components/tool-ui/FileList';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, sanitizeFilename } from '@/lib/download';
import {
  imagesToPdf,
  type ImagePdfInput,
  type PdfMarginOption,
  type PdfOrientationOption,
  type PdfPageSizeOption,
} from './logic';

async function fileToEmbeddableImage(file: File): Promise<ImagePdfInput> {
  const lower = file.name.toLowerCase();
  if (file.type === 'image/jpeg' || lower.endsWith('.jpg') || lower.endsWith('.jpeg')) {
    return { bytes: new Uint8Array(await file.arrayBuffer()), mimeType: 'image/jpeg', name: file.name };
  }
  if (file.type === 'image/png' || lower.endsWith('.png')) {
    return { bytes: new Uint8Array(await file.arrayBuffer()), mimeType: 'image/png', name: file.name };
  }

  // Convert WebP or other browser-decodable image formats to PNG via canvas
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable for image conversion.');
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();

  const pngBlob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!pngBlob) throw new Error(`Could not convert ${file.name} to PNG.`);
  return { bytes: new Uint8Array(await pngBlob.arrayBuffer()), mimeType: 'image/png', name: file.name };
}

export const JpgToPdf: React.FC = () => {
  const [items, setItems] = useState<FileListItem[]>([]);
  const [pageSize, setPageSize] = useState<PdfPageSizeOption>('a4');
  const [orientation, setOrientation] = useState<PdfOrientationOption>('auto');
  const [margin, setMargin] = useState<PdfMarginOption>('small');
  const [outputName, setOutputName] = useState('images-to-pdf');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<{ blob: Blob; filename: string; count: number } | null>(
    null
  );

  useEffect(() => {
    return () => {
      items.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    };
  }, []);

  const handleFilesSelected = (files: File[]) => {
    setError(null);
    setOutputBlob(null);

    const imageFiles = files.filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      setError('Please select valid image files (JPG, PNG, or WebP).');
      return;
    }

    const newItems: FileListItem[] = imageFiles.map((file) => ({
      id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      meta: file.type.replace('image/', '').toUpperCase(),
      previewUrl: URL.createObjectURL(file),
    }));

    setItems((prev) => [...prev, ...newItems]);
  };

  const handleMoveUp = (index: number) => {
    if (index <= 0) return;
    setOutputBlob(null);
    setItems((prev) => {
      const next = [...prev];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });
  };

  const handleMoveDown = (index: number) => {
    setOutputBlob(null);
    setItems((prev) => {
      if (index >= prev.length - 1) return prev;
      const next = [...prev];
      [next[index], next[index + 1]] = [next[index + 1], next[index]];
      return next;
    });
  };

  const handleRemove = (id: string) => {
    setOutputBlob(null);
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const handleClearAll = () => {
    items.forEach((i) => i.previewUrl && URL.revokeObjectURL(i.previewUrl));
    setItems([]);
    setOutputBlob(null);
    setError(null);
  };

  const handleConvert = async () => {
    if (items.length === 0) return;
    setError(null);
    setOutputBlob(null);
    setIsProcessing(true);
    setProgress(10);

    try {
      const prepared = await Promise.all(items.map((item) => fileToEmbeddableImage(item.file)));
      const bytes = await imagesToPdf(
        prepared,
        { pageSize, orientation, margin },
        (p) => setProgress(p)
      );
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const filename = `${sanitizeFilename(outputName, 'images-to-pdf')}.pdf`;
      setOutputBlob({ blob, filename, count: items.length });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to convert images to PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div>
      <Dropzone
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple
        disabled={isProcessing}
        label="Drop JPG, PNG, or WebP images here"
        hint="Add multiple images and reorder them to control PDF page order"
        onFilesSelected={handleFilesSelected}
      />

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      <FileList
        items={items}
        onMoveUp={handleMoveUp}
        onMoveDown={handleMoveDown}
        onRemove={handleRemove}
        onClearAll={handleClearAll}
      />

      {items.length > 0 && (
        <div className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="jpg-pdf-size" className="block text-xs font-semibold text-slate-700">
                Page Size
              </label>
              <select
                id="jpg-pdf-size"
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as PdfPageSizeOption)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              >
                <option value="a4">A4 (210 &times; 297 mm)</option>
                <option value="letter">US Letter (8.5 &times; 11 in)</option>
                <option value="fit">Fit to Image Size</option>
              </select>
            </div>

            <div>
              <label htmlFor="jpg-pdf-orientation" className="block text-xs font-semibold text-slate-700">
                Orientation
              </label>
              <select
                id="jpg-pdf-orientation"
                value={orientation}
                disabled={pageSize === 'fit'}
                onChange={(e) => setOrientation(e.target.value as PdfOrientationOption)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none disabled:opacity-50"
              >
                <option value="auto">Auto (Match Image)</option>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>

            <div>
              <label htmlFor="jpg-pdf-margin" className="block text-xs font-semibold text-slate-700">
                Page Margin
              </label>
              <select
                id="jpg-pdf-margin"
                value={margin}
                onChange={(e) => setMargin(e.target.value as PdfMarginOption)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              >
                <option value="none">No Margin (Full Bleed)</option>
                <option value="small">Small Margin</option>
                <option value="medium">Medium Margin</option>
                <option value="large">Large Margin</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex-1">
              <label htmlFor="jpg-pdf-name" className="block text-xs font-semibold text-slate-700">
                Output filename
              </label>
              <div className="mt-1.5 flex items-center rounded-lg border border-slate-300 bg-white">
                <input
                  id="jpg-pdf-name"
                  type="text"
                  value={outputName}
                  onChange={(e) => setOutputName(e.target.value)}
                  className="w-full rounded-l-lg px-3 py-2 text-sm text-slate-900 focus:outline-none"
                />
                <span className="border-l border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-500">
                  .pdf
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={isProcessing}
              onClick={handleConvert}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              <FileImage className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? 'Converting...' : `Convert ${items.length} ${items.length === 1 ? 'Image' : 'Images'} to PDF`}
            </button>
          </div>
        </div>
      )}

      {isProcessing && <ProgressBar progress={progress} label="Building PDF from images..." />}

      {outputBlob && (
        <DownloadButton
          filename={outputBlob.filename}
          sizeBytes={outputBlob.blob.size}
          summary={`Created a ${outputBlob.count}-page PDF locally in your browser.`}
          buttonText="Download PDF"
          onDownload={() => downloadBlob(outputBlob.blob, outputBlob.filename)}
          onReset={handleClearAll}
        />
      )}
    </div>
  );
};

export default JpgToPdf;
