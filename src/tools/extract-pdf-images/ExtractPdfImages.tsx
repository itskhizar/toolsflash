import React, { useEffect, useState } from 'react';
import { Download, Archive, Image as ImageIcon, RotateCcw, Info } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { FileList, type FileListItem } from '@/components/tool-ui/FileList';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import {
  bundleExtractedImagesAsZip,
  extractEmbeddedImagesFromPdf,
  type ExtractedPdfImage,
} from './logic';

interface PreviewImageItem {
  image: ExtractedPdfImage;
  blob: Blob;
  previewUrl: string;
}

export const ExtractPdfImages: React.FC = () => {
  const [fileItem, setFileItem] = useState<FileListItem | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [hasExtracted, setHasExtracted] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [skippedCount, setSkippedCount] = useState(0);
  const [items, setItems] = useState<PreviewImageItem[]>([]);

  useEffect(() => {
    return () => {
      for (const item of items) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, [items]);

  const clearItems = () => {
    for (const item of items) {
      URL.revokeObjectURL(item.previewUrl);
    }
    setItems([]);
    setHasExtracted(false);
    setSkippedCount(0);
    setTotalPages(0);
  };

  const handleFilesSelected = (files: File[]) => {
    setError(null);
    clearItems();
    const file = files[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a valid PDF (.pdf) file.');
      return;
    }

    setFileItem({
      id: `${file.name}-${Date.now()}`,
      file,
      meta: 'Ready to scan embedded image streams',
    });
  };

  const handleReset = () => {
    clearItems();
    setFileItem(null);
    setError(null);
    setProgress(0);
  };

  const handleExtract = async () => {
    if (!fileItem) return;
    setError(null);
    clearItems();
    setIsProcessing(true);
    setProgress(20);

    try {
      const buf = await fileItem.file.arrayBuffer();
      setProgress(55);
      const base = sanitizeFilename(fileItem.file.name, 'pdf');
      const result = await extractEmbeddedImagesFromPdf(buf, base);
      setProgress(90);

      const built: PreviewImageItem[] = result.images.map((image) => {
        const blob = new Blob([new Uint8Array(image.bytes)], { type: image.mimeType });
        const previewUrl = URL.createObjectURL(blob);
        return { image, blob, previewUrl };
      });

      setItems(built);
      setTotalPages(result.totalPages);
      setSkippedCount(result.skippedCount);
      setHasExtracted(true);
      setProgress(100);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not inspect this PDF. It may be corrupted or encrypted with an open password.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadZip = async () => {
    if (items.length === 0) return;
    setZipping(true);
    try {
      const zipBlob = await bundleExtractedImagesAsZip(items.map((item) => item.image));
      const base = sanitizeFilename(fileItem?.file.name || 'pdf', 'pdf');
      downloadBlob(zipBlob, `${base}-extracted-images.zip`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build ZIP archive.');
    } finally {
      setZipping(false);
    }
  };

  return (
    <div>
      <Dropzone
        accept="application/pdf,.pdf"
        multiple={false}
        disabled={isProcessing}
        label="Drop a PDF file here or click to browse"
        hint="Extracts original embedded JPEG and Flate raster image streams locally"
        onFilesSelected={handleFilesSelected}
      />

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {fileItem && <FileList items={[fileItem]} onRemove={handleReset} />}

      {fileItem && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs text-slate-600">
            Scans PDF XObject streams for embedded JPEG photos and raster graphics at native pixel
            dimensions.
          </p>
          <button
            type="button"
            disabled={isProcessing}
            onClick={handleExtract}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImageIcon className="h-4 w-4" aria-hidden="true" />
            {isProcessing ? 'Scanning PDF...' : 'Extract Images'}
          </button>
        </div>
      )}

      {isProcessing && (
        <ProgressBar progress={progress} label="Inspecting embedded PDF image streams..." />
      )}

      {hasExtracted && items.length === 0 && (
        <div
          role="status"
          className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/80 p-5 text-sm text-amber-950"
        >
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
            <div className="space-y-2">
              <p className="font-bold">
                No extractable embedded raster images found across {totalPages}{' '}
                {totalPages === 1 ? 'page' : 'pages'}.
              </p>
              <p className="text-xs leading-relaxed text-amber-900">
                This PDF appears to contain vector graphics, drawings, or text rather than embedded
                JPEG/raster XObject images
                {skippedCount > 0
                  ? ` (${skippedCount} specialized fax/JBIG2 stream${
                      skippedCount === 1 ? ' was' : 's were'
                    } skipped)`
                  : ''}
                . To save full pages as images instead, try{' '}
                <a
                  href="/pdf-tools/pdf-to-jpg"
                  className="font-semibold text-blue-700 underline hover:text-blue-900"
                >
                  PDF to JPG
                </a>{' '}
                or PDF to PNG.
              </p>
            </div>
          </div>
        </div>
      )}

      {items.length > 0 && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div>
              <p className="text-sm font-bold text-emerald-950">
                Extracted {items.length} embedded {items.length === 1 ? 'image' : 'images'} from{' '}
                {totalPages} {totalPages === 1 ? 'page' : 'pages'}
              </p>
              {skippedCount > 0 && (
                <p className="text-xs text-emerald-800">
                  {skippedCount} unsupported specialized stream
                  {skippedCount === 1 ? ' was' : 's were'} skipped safely.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {items.length > 1 && (
                <button
                  type="button"
                  disabled={zipping}
                  onClick={handleDownloadZip}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Archive className="h-4 w-4" aria-hidden="true" />
                  {zipping ? 'Creating ZIP...' : 'Download All as ZIP'}
                </button>
              )}
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Start Over
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {items.map(({ image, blob, previewUrl }) => (
              <div
                key={image.filename}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <img
                  src={previewUrl}
                  alt={`Extracted image ${image.index} from page ${image.pageNumber}`}
                  className="aspect-[4/3] w-full border-b border-slate-100 bg-slate-50 object-contain p-2"
                />
                <div className="flex items-center justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-xs font-bold text-slate-900">
                        Image #{image.index}
                      </p>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-slate-700">
                        {image.extension}
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-slate-500">
                      Page {image.pageNumber} &middot; {image.width}&times;{image.height} &middot;{' '}
                      {formatBytes(blob.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadBlob(blob, image.filename)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Save
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ExtractPdfImages;
