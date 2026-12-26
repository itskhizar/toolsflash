import React, { useEffect, useRef, useState } from 'react';
import { Grid3X3, Download, Archive } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { loadImageFromFile, type LoadedImage } from '@/lib/canvas-utils';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import {
  computeGridTiles,
  sliceImageIntoTiles,
  type SlicedTileItem,
  type SplitOutputFormat,
} from './logic';

const GRID_PRESETS = [
  { label: '2×2 (4 Tiles)', rows: 2, cols: 2 },
  { label: '3×3 (9 Tiles)', rows: 3, cols: 3 },
  { label: '1×3 (Carousel)', rows: 1, cols: 3 },
  { label: '3×1 (Vertical Stack)', rows: 3, cols: 1 },
];

export const SplitImage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loaded, setLoaded] = useState<LoadedImage | null>(null);
  const [rows, setRows] = useState<number>(3);
  const [cols, setCols] = useState<number>(3);
  const [format, setFormat] = useState<SplitOutputFormat>('image/png');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tiles, setTiles] = useState<SlicedTileItem[]>([]);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      loaded?.revoke();
    };
  }, [loaded]);

  useEffect(() => {
    return () => {
      tiles.forEach((t) => URL.revokeObjectURL(t.previewUrl));
    };
  }, [tiles]);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !loaded) return;

    const scale = Math.min(1, 620 / loaded.width, 380 / loaded.height);
    const drawW = Math.max(1, Math.round(loaded.width * scale));
    const drawH = Math.max(1, Math.round(loaded.height * scale));

    canvas.width = drawW;
    canvas.height = drawH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(loaded.img, 0, 0, drawW, drawH);

    const gridTiles = computeGridTiles(drawW, drawH, rows, cols);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    for (const t of gridTiles) {
      ctx.strokeRect(t.x, t.y, t.width, t.height);
    }
    ctx.setLineDash([]);

    // Number badges per tile
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const t of gridTiles) {
      const cx = t.x + t.width / 2;
      const cy = t.y + t.height / 2;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
      ctx.beginPath();
      ctx.arc(cx, cy, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(String(t.index + 1), cx, cy);
    }
  }, [loaded, rows, cols]);

  const handleFiles = async (incoming: File[]) => {
    const f = incoming[0];
    if (!f) return;
    setError(null);
    setTiles([]);
    try {
      const nextLoaded = await loadImageFromFile(f);
      setFile(f);
      setLoaded(nextLoaded);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not decode image.');
    }
  };

  const handleSplit = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    try {
      const nextTiles = await sliceImageIntoTiles(file, rows, cols, format, 0.92);
      setTiles(nextTiles);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Grid split failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadZip = async () => {
    if (tiles.length === 0 || !file) return;
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    for (const item of tiles) {
      zip.file(item.filename, item.blob);
    }
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, `${sanitizeFilename(file.name, 'image')}-${rows}x${cols}-tiles.zip`);
  };

  return (
    <div className="space-y-5">
      <Dropzone
        accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,.jpg,.jpeg,.png,.webp,.gif,.bmp"
        multiple={false}
        onFiles={handleFiles}
        title="Drop an image to slice into grid tiles"
        subtitle="Split into 2×2, 3×3, 1×3, or up to 8×8 tiles with ZIP export"
      />

      {file && loaded && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">{file.name}</span>
            <span className="font-mono">
              {loaded.width} &times; {loaded.height} px &rarr; {rows * cols} tiles
            </span>
          </div>

          {/* Quick presets */}
          <div className="flex flex-wrap gap-2">
            {GRID_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setRows(p.rows);
                  setCols(p.cols);
                  setTiles([]);
                }}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  rows === p.rows && cols === p.cols
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Live grid overlay preview */}
          <div className="flex justify-center rounded-xl border border-slate-200 bg-slate-900/5 p-3">
            <canvas ref={previewCanvasRef} className="max-w-full rounded-lg shadow-xs" />
          </div>

          {/* Rows / Cols / Format */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Rows</span>
                <span className="font-mono">{rows}</span>
              </div>
              <input
                type="range"
                min={1}
                max={8}
                step={1}
                value={rows}
                onChange={(e) => {
                  setRows(Number(e.target.value));
                  setTiles([]);
                }}
                className="mt-2.5 w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Columns</span>
                <span className="font-mono">{cols}</span>
              </div>
              <input
                type="range"
                min={1}
                max={8}
                step={1}
                value={cols}
                onChange={(e) => {
                  setCols(Number(e.target.value));
                  setTiles([]);
                }}
                className="mt-2.5 w-full accent-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Tile Format</label>
              <select
                value={format}
                onChange={(e) => {
                  setFormat(e.target.value as SplitOutputFormat);
                  setTiles([]);
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="image/png">PNG (Lossless)</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/webp">WebP</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={handleSplit}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Grid3X3 className="h-4 w-4" />
            {processing ? 'Slicing Tiles...' : `Split into ${rows * cols} Tiles`}
          </button>
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {tiles.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <p className="text-sm font-semibold text-slate-900">
              Sliced {tiles.length} tiles ({rows} rows &times; {cols} cols)
            </p>
            <button
              type="button"
              onClick={handleDownloadZip}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <Archive className="h-4 w-4" />
              Download All as ZIP
            </button>
          </div>

          <div
            className="grid gap-3"
            style={{ gridTemplateColumns: `repeat(${Math.min(cols, 4)}, minmax(0, 1fr))` }}
          >
            {tiles.map((item) => (
              <div
                key={item.filename}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-2.5"
              >
                <img
                  src={item.previewUrl}
                  alt={item.filename}
                  className="mb-2 aspect-square w-full rounded-lg border border-slate-100 bg-slate-50 object-contain"
                />
                <p className="truncate font-mono text-[11px] font-semibold text-slate-800">
                  Row {item.tile.row}, Col {item.tile.col}
                </p>
                <p className="mb-2 font-mono text-[10px] text-slate-500">
                  {item.tile.width}&times;{item.tile.height} &middot; {formatBytes(item.blob.size)}
                </p>
                <button
                  type="button"
                  onClick={() => downloadBlob(item.blob, item.filename)}
                  className="mt-auto inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  Save Tile
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SplitImage;
