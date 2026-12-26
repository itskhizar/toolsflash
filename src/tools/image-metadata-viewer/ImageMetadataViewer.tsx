import React, { useEffect, useState } from 'react';
import { Camera, MapPin, ShieldCheck, FileImage, Layers } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { loadImageFromFile } from '@/lib/canvas-utils';
import { downloadBlob, formatBytes } from '@/lib/download';
import {
  parseImageMetadata,
  stripMetadataViaCanvas,
  type ImageMetadataResult,
} from './logic';

export const ImageMetadataViewer: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [meta, setMeta] = useState<ImageMetadataResult | null>(null);
  const [stripping, setStripping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cleanCopy, setCleanCopy] = useState<{ blob: Blob; filename: string } | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFiles = async (files: File[]) => {
    const incoming = files[0];
    if (!incoming) return;
    setError(null);
    setCleanCopy(null);
    setFile(incoming);

    try {
      const buffer = await incoming.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const parsed = parseImageMetadata(bytes, incoming.name, incoming.type);

      // Fill missing dimensions (e.g. WebP/AVIF) using browser image decoding
      if (parsed.width === null || parsed.height === null) {
        try {
          const loaded = await loadImageFromFile(incoming);
          parsed.width = loaded.width;
          parsed.height = loaded.height;
          loaded.revoke();
        } catch {
          // Keep parsed header info even if image preview fails
        }
      }

      setMeta(parsed);
      setPreviewUrl(URL.createObjectURL(incoming));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read image metadata.');
    }
  };

  const handleStrip = async () => {
    if (!file) return;
    setStripping(true);
    setError(null);
    try {
      const cleaned = await stripMetadataViaCanvas(file);
      setCleanCopy({ blob: cleaned.blob, filename: cleaned.filename });
      downloadBlob(cleaned.blob, cleaned.filename);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to strip metadata.');
    } finally {
      setStripping(false);
    }
  };

  const exifRows: { label: string; value?: string | number }[] = meta
    ? [
        { label: 'Camera Make', value: meta.exif.make },
        { label: 'Camera Model', value: meta.exif.model },
        { label: 'Software', value: meta.exif.software },
        { label: 'Date / Time', value: meta.exif.dateTime },
        { label: 'Orientation', value: meta.exif.orientation },
        { label: 'Exposure Time', value: meta.exif.exposureTime },
        { label: 'Aperture (F-Number)', value: meta.exif.fNumber },
        { label: 'ISO Speed', value: meta.exif.iso },
        { label: 'Focal Length', value: meta.exif.focalLength },
      ].filter((r) => r.value !== undefined)
    : [];

  return (
    <div className="space-y-5">
      <Dropzone
        accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
        multiple={false}
        onFiles={handleFiles}
        title="Drop a photo to inspect EXIF & metadata"
        subtitle="Reads camera settings, GPS coordinates, and PNG chunks completely offline"
      />

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {meta && file && (
        <div className="space-y-4">
          {/* Header summary + Strip Metadata action */}
          <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt={meta.filename}
                  className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
                />
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">{meta.filename}</p>
                <p className="font-mono text-xs text-slate-600">
                  {meta.format} &middot;{' '}
                  {meta.width && meta.height ? `${meta.width} × ${meta.height} px` : 'Unknown dims'}{' '}
                  &middot; {formatBytes(meta.fileSize)}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">MIME: {meta.mimeType}</p>
              </div>
            </div>

            <button
              type="button"
              disabled={stripping}
              onClick={handleStrip}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4" />
              {stripping ? 'Cleaning...' : 'Strip Metadata & Download Clean Copy'}
            </button>
          </div>

          {/* GPS Privacy Alert if coordinates detected */}
          {meta.exif.gps && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <div>
                  <p className="text-sm font-bold text-amber-950">
                    GPS Location Data Detected in Image
                  </p>
                  <p className="mt-1 font-mono text-xs text-amber-900">
                    {meta.exif.gps.formatted} ({meta.exif.gps.latitude}, {meta.exif.gps.longitude})
                  </p>
                  <p className="mt-1 text-xs text-amber-800">
                    Click &ldquo;Strip Metadata &amp; Download Clean Copy&rdquo; above before posting
                    this image publicly if you want to remove location coordinates.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* File & Camera EXIF Grid */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
                <FileImage className="h-4 w-4 text-blue-600" />
                File Details
              </h3>
              <dl className="divide-y divide-slate-100 text-xs">
                <div className="flex justify-between py-2">
                  <dt className="text-slate-500">Filename</dt>
                  <dd className="max-w-[60%] truncate font-mono font-semibold text-slate-900">
                    {meta.filename}
                  </dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-slate-500">Format</dt>
                  <dd className="font-mono font-semibold text-slate-900">{meta.format}</dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-slate-500">MIME Type</dt>
                  <dd className="font-mono font-semibold text-slate-900">{meta.mimeType}</dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-slate-500">Dimensions</dt>
                  <dd className="font-mono font-semibold text-slate-900">
                    {meta.width && meta.height ? `${meta.width} × ${meta.height} px` : 'N/A'}
                  </dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-slate-500">File Size</dt>
                  <dd className="font-mono font-semibold text-slate-900">
                    {formatBytes(meta.fileSize)} ({meta.fileSize.toLocaleString()} bytes)
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
                <Camera className="h-4 w-4 text-blue-600" />
                EXIF Camera Metadata
              </h3>
              {exifRows.length > 0 ? (
                <dl className="divide-y divide-slate-100 text-xs">
                  {exifRows.map((row) => (
                    <div key={row.label} className="flex justify-between gap-2 py-2">
                      <dt className="text-slate-500">{row.label}</dt>
                      <dd className="text-right font-mono font-semibold text-slate-900">
                        {String(row.value)}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                  No standard EXIF camera tags were found in this file header.
                </p>
              )}
            </div>
          </div>

          {/* PNG Header & Text Chunks */}
          {meta.png && (
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
                <Layers className="h-4 w-4 text-blue-600" />
                PNG Header &amp; Text Chunks
              </h3>
              <dl className="grid gap-2 text-xs sm:grid-cols-2">
                <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <dt className="text-slate-500">Color Type</dt>
                  <dd className="font-mono font-semibold text-slate-900">{meta.png.colorType}</dd>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <dt className="text-slate-500">Bit Depth</dt>
                  <dd className="font-mono font-semibold text-slate-900">{meta.png.bitDepth}-bit</dd>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <dt className="text-slate-500">Interlacing</dt>
                  <dd className="font-mono font-semibold text-slate-900">{meta.png.interlace}</dd>
                </div>
                {meta.png.dpiX !== undefined && meta.png.dpiY !== undefined && (
                  <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                    <dt className="text-slate-500">Physical DPI</dt>
                    <dd className="font-mono font-semibold text-slate-900">
                      {meta.png.dpiX} &times; {meta.png.dpiY} DPI
                    </dd>
                  </div>
                )}
              </dl>

              {meta.png.textChunks.length > 0 && (
                <div className="mt-3 space-y-1.5">
                  <p className="text-[11px] font-semibold text-slate-600">Embedded PNG Text Tags</p>
                  {meta.png.textChunks.map((chunk, idx) => (
                    <div
                      key={`${chunk.keyword}-${idx}`}
                      className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                    >
                      <span className="font-semibold text-slate-800">{chunk.keyword}:</span>{' '}
                      <span className="break-all font-mono text-slate-600">{chunk.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {cleanCopy && (
            <DownloadButton
              filename={cleanCopy.filename}
              sizeBytes={cleanCopy.blob.size}
              summary="All EXIF camera tags, GPS coordinates, and header text chunks were stripped via Canvas re-encoding."
              buttonText="Download Clean Copy Again"
              onDownload={() => downloadBlob(cleanCopy.blob, cleanCopy.filename)}
              onReset={() => {
                setFile(null);
                setMeta(null);
                setPreviewUrl(null);
                setCleanCopy(null);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default ImageMetadataViewer;
