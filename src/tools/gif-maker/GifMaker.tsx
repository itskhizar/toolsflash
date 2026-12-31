import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  Film,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob } from '@/lib/download';
import { buildGifBlobFromImages, delayMsToFps, type GifFitMode } from './logic';

interface LoadedFrame {
  id: string;
  fileName: string;
  previewUrl: string;
  img: HTMLImageElement;
  naturalWidth: number;
  naturalHeight: number;
}

const SIZE_PRESETS = [
  { id: '480x480', label: '480 × 480 (Square)', width: 480, height: 480 },
  { id: '600x338', label: '600 × 338 (16:9)', width: 600, height: 338 },
  { id: '640x480', label: '640 × 480 (4:3)', width: 640, height: 480 },
  { id: '720x405', label: '720 × 405 (HD Web)', width: 720, height: 405 },
  { id: 'auto', label: 'Match First Image (Max 720px)', width: 0, height: 0 },
];

function loadImageElement(file: File): Promise<LoadedFrame> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        fileName: file.name,
        previewUrl: url,
        img,
        naturalWidth: img.naturalWidth || 480,
        naturalHeight: img.naturalHeight || 480,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not decode image "${file.name}". Use JPG, PNG, or WebP.`));
    };
    img.src = url;
  });
}

export const GifMaker: React.FC = () => {
  const [frames, setFrames] = useState<LoadedFrame[]>([]);
  const [sizePreset, setSizePreset] = useState<string>('480x480');
  const [customWidth, setCustomWidth] = useState<number>(480);
  const [customHeight, setCustomHeight] = useState<number>(480);
  const [delayMs, setDelayMs] = useState<number>(250);
  const [loopCount, setLoopCount] = useState<number>(0);
  const [fitMode, setFitMode] = useState<GifFitMode>('contain');
  const [bgColor, setBgColor] = useState<string>('#0f172a');
  const [dither, setDither] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [processing, setProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; url: string; size: number } | null>(null);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<LoadedFrame[]>([]);
  const resultRef = useRef<{ blob: Blob; url: string; size: number } | null>(null);
  framesRef.current = frames;
  resultRef.current = result;

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      framesRef.current.forEach((f) => URL.revokeObjectURL(f.previewUrl));
      if (resultRef.current) URL.revokeObjectURL(resultRef.current.url);
    };
  }, []);

  // Compute effective output dimensions
  const resolveDimensions = (): { width: number; height: number } => {
    if (sizePreset === 'auto' && frames.length > 0) {
      const first = frames[0];
      const maxDim = 720;
      const scale = Math.min(1, maxDim / Math.max(first.naturalWidth, first.naturalHeight));
      return {
        width: Math.max(64, Math.round(first.naturalWidth * scale)),
        height: Math.max(64, Math.round(first.naturalHeight * scale)),
      };
    }
    const found = SIZE_PRESETS.find((p) => p.id === sizePreset);
    if (found && found.width > 0) return { width: found.width, height: found.height };
    return {
      width: Math.max(64, Math.min(1080, customWidth || 480)),
      height: Math.max(64, Math.min(1080, customHeight || 480)),
    };
  };

  const dims = resolveDimensions();

  // Live animation loop for the preview canvas
  useEffect(() => {
    if (!isPlaying || frames.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % frames.length);
    }, Math.max(40, delayMs));
    return () => window.clearInterval(timer);
  }, [isPlaying, frames.length, delayMs]);

  // Draw current active frame onto preview canvas
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || frames.length === 0) return;
    const safeIdx = activeIndex % frames.length;
    const frame = frames[safeIdx];
    if (!frame) return;

    canvas.width = dims.width;
    canvas.height = dims.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, dims.width, dims.height);

    const scale =
      fitMode === 'cover'
        ? Math.max(dims.width / frame.naturalWidth, dims.height / frame.naturalHeight)
        : Math.min(dims.width / frame.naturalWidth, dims.height / frame.naturalHeight);
    const drawW = frame.naturalWidth * scale;
    const drawH = frame.naturalHeight * scale;
    ctx.drawImage(frame.img, (dims.width - drawW) / 2, (dims.height - drawH) / 2, drawW, drawH);
  }, [frames, activeIndex, dims.width, dims.height, fitMode, bgColor]);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    if (result) {
      URL.revokeObjectURL(result.url);
      setResult(null);
    }
    const maxAllowed = 45;
    const remaining = maxAllowed - frames.length;
    if (remaining <= 0) {
      setError(`Maximum of ${maxAllowed} frames reached to keep browser memory smooth.`);
      return;
    }

    const slice = files.slice(0, remaining);
    try {
      const loaded = await Promise.all(slice.map(loadImageElement));
      setFrames((prev) => {
        const next = [...prev, ...loaded];
        if (prev.length === 0 && loaded.length > 0 && sizePreset === 'auto') {
          const first = loaded[0];
          const sc = Math.min(1, 720 / Math.max(first.naturalWidth, first.naturalHeight));
          setCustomWidth(Math.round(first.naturalWidth * sc));
          setCustomHeight(Math.round(first.naturalHeight * sc));
        }
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load one or more image files.');
    }
  };

  const moveFrame = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= frames.length) return;
    setFrames((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
    setResult(null);
  };

  const duplicateFrame = (index: number) => {
    if (frames.length >= 45) return;
    const src = frames[index];
    if (!src) return;
    setFrames((prev) => {
      const copy = [...prev];
      copy.splice(index + 1, 0, {
        ...src,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      });
      return copy;
    });
    setResult(null);
  };

  const removeFrame = (index: number) => {
    setFrames((prev) => {
      const copy = [...prev];
      copy.splice(index, 1);
      return copy;
    });
    setActiveIndex(0);
    setResult(null);
  };

  const reverseFrames = () => {
    setFrames((prev) => [...prev].reverse());
    setResult(null);
  };

  const clearAll = () => {
    frames.forEach((f) => URL.revokeObjectURL(f.previewUrl));
    if (result) URL.revokeObjectURL(result.url);
    setFrames([]);
    setActiveIndex(0);
    setResult(null);
    setError(null);
  };

  const handleGenerateGif = () => {
    if (frames.length < 1) {
      setError('Add at least one image (two or more for animation) before creating a GIF.');
      return;
    }
    setError(null);
    setProcessing(true);

    // Yield one frame so the button loading state paints immediately
    window.setTimeout(() => {
      try {
        const { blob } = buildGifBlobFromImages(
          frames.map((f) => f.img),
          {
            width: dims.width,
            height: dims.height,
            delayMs,
            loopCount,
            fitMode,
            backgroundColor: bgColor,
            dither,
          }
        );
        if (result) URL.revokeObjectURL(result.url);
        const url = URL.createObjectURL(blob);
        setResult({ blob, url, size: blob.size });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'GIF encoding failed in browser.');
      } finally {
        setProcessing(false);
      }
    }, 30);
  };

  return (
    <div className="space-y-6">
      <Dropzone
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        onFiles={handleFilesSelected}
        label="Drop JPG, PNG, or WebP images here (2–45 frames)"
        hint="All frames are sequenced and encoded locally inside your browser — zero uploads"
      />

      {error && <ErrorMessage message={error} />}

      {frames.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          {/* Left: Live Preview + Frame Sequencer */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-950/95 p-4 text-center">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                <span className="font-semibold">
                  Live Preview ({dims.width} × {dims.height} px · {delayMsToFps(delayMs)} FPS)
                </span>
                <div className="flex items-center gap-2">
                  <span>
                    Frame {(activeIndex % frames.length) + 1} / {frames.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 font-semibold text-white hover:bg-slate-700"
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>
                </div>
              </div>
              <canvas
                ref={previewCanvasRef}
                className="mx-auto max-h-80 max-w-full rounded-lg border border-slate-800 bg-slate-900"
              />
            </div>

            {/* Frame Strip */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Frame Order ({frames.length} {frames.length === 1 ? 'Frame' : 'Frames'})
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={reverseFrames}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-primary hover:text-primary"
                  >
                    <Repeat className="h-3.5 w-3.5" /> Reverse
                  </button>
                  <button
                    type="button"
                    onClick={clearAll}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-rose-700 hover:border-rose-300"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Clear All
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {frames.map((frame, idx) => (
                  <div
                    key={frame.id}
                    className={`rounded-xl border bg-white p-2 transition-colors ${
                      idx === activeIndex % frames.length
                        ? 'border-primary ring-2 ring-primary/20'
                        : 'border-slate-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setActiveIndex(idx);
                      }}
                      className="block w-full cursor-pointer overflow-hidden rounded-lg bg-slate-100"
                    >
                      <img
                        src={frame.previewUrl}
                        alt={`GIF frame ${idx + 1}: ${frame.fileName}`}
                        className="aspect-square w-full object-cover"
                      />
                    </button>
                    <p className="mt-1.5 truncate text-[11px] font-semibold text-slate-700">
                      #{idx + 1} · {frame.fileName}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => moveFrame(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Move frame ${idx + 1} left`}
                        className="cursor-pointer rounded bg-slate-100 p-1 text-slate-600 hover:bg-slate-200 disabled:opacity-35"
                      >
                        <ArrowLeft className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveFrame(idx, 1)}
                        disabled={idx === frames.length - 1}
                        aria-label={`Move frame ${idx + 1} right`}
                        className="cursor-pointer rounded bg-slate-100 p-1 text-slate-600 hover:bg-slate-200 disabled:opacity-35"
                      >
                        <ArrowRight className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateFrame(idx)}
                        aria-label={`Duplicate frame ${idx + 1}`}
                        className="cursor-pointer rounded bg-slate-100 p-1 text-slate-600 hover:bg-slate-200"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFrame(idx)}
                        aria-label={`Remove frame ${idx + 1}`}
                        className="cursor-pointer rounded bg-rose-50 p-1 text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Animation Settings & Export */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
              Animation Settings
            </h2>

            <div>
              <label htmlFor="gif-size-preset" className="block text-xs font-semibold text-slate-700">
                Canvas Size
              </label>
              <select
                id="gif-size-preset"
                value={sizePreset}
                onChange={(e) => {
                  setSizePreset(e.target.value);
                  setResult(null);
                }}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {SIZE_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
                <option value="custom">Custom Pixels</option>
              </select>
            </div>

            {sizePreset === 'custom' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="gif-custom-w" className="block text-xs font-semibold text-slate-700">
                    Width (px)
                  </label>
                  <input
                    id="gif-custom-w"
                    type="number"
                    min={64}
                    max={1080}
                    value={customWidth}
                    onChange={(e) => setCustomWidth(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="gif-custom-h" className="block text-xs font-semibold text-slate-700">
                    Height (px)
                  </label>
                  <input
                    id="gif-custom-h"
                    type="number"
                    min={64}
                    max={1080}
                    value={customHeight}
                    onChange={(e) => setCustomHeight(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <label htmlFor="gif-delay-range">Frame Delay (Speed)</label>
                <span className="font-mono text-primary">
                  {delayMs} ms ({delayMsToFps(delayMs)} FPS)
                </span>
              </div>
              <input
                id="gif-delay-range"
                type="range"
                min={60}
                max={1500}
                step={20}
                value={delayMs}
                onChange={(e) => {
                  setDelayMs(Number(e.target.value));
                  setResult(null);
                }}
                className="mt-1.5 w-full accent-primary"
              />
              <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                <span>Fast (60 ms)</span>
                <span>Slideshow (500 ms)</span>
                <span>Slow (1.5 s)</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="gif-fit-mode" className="block text-xs font-semibold text-slate-700">
                  Image Fit
                </label>
                <select
                  id="gif-fit-mode"
                  value={fitMode}
                  onChange={(e) => {
                    setFitMode(e.target.value as GifFitMode);
                    setResult(null);
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900"
                >
                  <option value="contain">Contain (No Crop)</option>
                  <option value="cover">Cover (Fill Frame)</option>
                </select>
              </div>
              <div>
                <label htmlFor="gif-loop-count" className="block text-xs font-semibold text-slate-700">
                  Loop Count
                </label>
                <select
                  id="gif-loop-count"
                  value={loopCount}
                  onChange={(e) => {
                    setLoopCount(Number(e.target.value));
                    setResult(null);
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900"
                >
                  <option value={0}>Infinite Loop</option>
                  <option value={1}>Play Once (1×)</option>
                  <option value={3}>3 Loops</option>
                  <option value={5}>5 Loops</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label htmlFor="gif-bg-color" className="text-xs font-semibold text-slate-700">
                Canvas Background
              </label>
              <input
                id="gif-bg-color"
                type="color"
                value={bgColor}
                onChange={(e) => {
                  setBgColor(e.target.value);
                  setResult(null);
                }}
                className="h-8 w-14 cursor-pointer rounded border border-slate-300 bg-white"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={dither}
                onChange={(e) => {
                  setDither(e.target.checked);
                  setResult(null);
                }}
                className="h-4 w-4 rounded accent-primary"
              />
              Smooth color dithering (recommended for photos)
            </label>

            <button
              type="button"
              onClick={handleGenerateGif}
              disabled={processing}
              className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white shadow-xs transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <Film className="h-4 w-4" />
              {processing ? 'Encoding GIF Locally…' : 'Create Animated GIF'}
            </button>

            {result && (
              <div className="space-y-3">
                <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
                  <img
                    src={result.url}
                    alt="Generated animated GIF preview"
                    className="mx-auto max-h-48 rounded-lg border border-slate-200"
                  />
                </div>
                <DownloadButton
                  filename="toolsflash-animation.gif"
                  sizeBytes={result.size}
                  summary={`${frames.length} frames · ${dims.width}×${dims.height} px · ${delayMsToFps(delayMs)} FPS`}
                  buttonText="Download GIF"
                  onDownload={() => downloadBlob(result.blob, 'toolsflash-animation.gif')}
                  onReset={clearAll}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GifMaker;
