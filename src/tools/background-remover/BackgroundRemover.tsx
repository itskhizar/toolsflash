import React, { useEffect, useRef, useState } from 'react';
import { Download, Pipette } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, sanitizeFilename } from '@/lib/download';
import { removeBackgroundFromRgba, sampleCornerRgb } from './logic';

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0'))
      .join('')
  );
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export const BackgroundRemover: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [sourceImage, setSourceImage] = useState<HTMLImageElement | null>(null);
  const [bgHex, setBgHex] = useState('#ffffff');
  const [tolerance, setTolerance] = useState(42);
  const [feather, setFeather] = useState(18);
  const [mode, setMode] = useState<'edge-flood' | 'global'>('edge-flood');
  const [error, setError] = useState<string | null>(null);

  const srcCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const outCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleFile = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setFile(f);
    setError(null);
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      // Sample corner pixel to auto-detect backdrop color
      const tmp = document.createElement('canvas');
      tmp.width = img.naturalWidth;
      tmp.height = img.naturalHeight;
      const ctx = tmp.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 0, tmp.width, tmp.height).data;
        const [r, g, b] = sampleCornerRgb(data, tmp.width, tmp.height);
        setBgHex(rgbToHex(r, g, b));
      }
      setSourceImage(img);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      setError('Could not load the selected image.');
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  useEffect(() => {
    if (!sourceImage || !srcCanvasRef.current || !outCanvasRef.current) return;
    const w = sourceImage.naturalWidth;
    const h = sourceImage.naturalHeight;

    const srcCanvas = srcCanvasRef.current;
    srcCanvas.width = w;
    srcCanvas.height = h;
    const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
    if (!srcCtx) return;
    srcCtx.drawImage(sourceImage, 0, 0);

    const imgData = srcCtx.getImageData(0, 0, w, h);
    const processed = removeBackgroundFromRgba(imgData.data, w, h, {
      targetRgb: hexToRgb(bgHex),
      tolerance,
      feather,
      mode,
    });

    const outCanvas = outCanvasRef.current;
    outCanvas.width = w;
    outCanvas.height = h;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) return;
    outCtx.putImageData(new ImageData(new Uint8ClampedArray(processed), w, h), 0, 0);
  }, [sourceImage, bgHex, tolerance, feather, mode]);

  const handleSampleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = srcCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const pixel = ctx.getImageData(x, y, 1, 1).data;
    setBgHex(rgbToHex(pixel[0], pixel[1], pixel[2]));
  };

  const handleDownload = () => {
    const canvas = outCanvasRef.current;
    if (!canvas || !file) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      downloadBlob(blob, `${sanitizeFilename(file.name, 'cutout')}-transparent.png`);
    }, 'image/png');
  };

  return (
    <div className="space-y-5">
      <Dropzone
        accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
        multiple={false}
        onFiles={handleFile}
        title="Drop a logo, signature, or product photo here"
        subtitle="Automatically detects backdrop color — click the original image to sample any color"
      />

      {sourceImage && (
        <>
          <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Removal Mode</label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as 'edge-flood' | 'global')}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium"
              >
                <option value="edge-flood">Smart Edge Flood (Keep Subject Safe)</option>
                <option value="global">Global Color (Logos &amp; Signatures)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Target Backdrop</label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  type="color"
                  value={bgHex}
                  onChange={(e) => setBgHex(e.target.value)}
                  className="h-9 w-11 cursor-pointer rounded border border-slate-300"
                />
                <span className="font-mono text-xs text-slate-600">{bgHex}</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Tolerance</span>
                <span className="font-mono">{tolerance}</span>
              </div>
              <input
                type="range"
                min={5}
                max={140}
                value={tolerance}
                onChange={(e) => setTolerance(Number(e.target.value))}
                className="mt-3 w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Edge Softness</span>
                <span className="font-mono">{feather}</span>
              </div>
              <input
                type="range"
                min={0}
                max={50}
                value={feather}
                onChange={(e) => setFeather(Number(e.target.value))}
                className="mt-3 w-full accent-blue-600"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Original (click background to sample)</span>
                <Pipette className="h-3.5 w-3.5 text-blue-600" />
              </div>
              <canvas
                ref={srcCanvasRef}
                onClick={handleSampleClick}
                className="max-h-72 w-full cursor-crosshair rounded-lg border border-slate-100 object-contain"
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-emerald-700">
                <span>Transparent PNG Preview</span>
              </div>
              <div
                className="overflow-hidden rounded-lg border border-slate-100"
                style={{
                  backgroundImage:
                    'linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)',
                  backgroundSize: '16px 16px',
                  backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
                }}
              >
                <canvas
                  ref={outCanvasRef}
                  className="max-h-72 w-full object-contain"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setSourceImage(null);
              }}
              className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Download className="h-4 w-4" />
              Download Transparent PNG
            </button>
          </div>
        </>
      )}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />
    </div>
  );
};

export default BackgroundRemover;
