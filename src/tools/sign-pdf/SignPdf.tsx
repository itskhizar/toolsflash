import React, { useEffect, useRef, useState } from 'react';
import { PenTool, Type, Upload, Eraser, Check } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { FileList, type FileListItem } from '@/components/tool-ui/FileList';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, sanitizeFilename } from '@/lib/download';
import {
  embedSignatureOnPdf,
  getSignPdfPageCount,
  type SignaturePlacement,
} from './logic';

type SignatureMode = 'draw' | 'type' | 'upload';
type TypedFontStyle = 'serif' | 'script' | 'classic';

interface OutputState {
  blob: Blob;
  filename: string;
  pageNumber: number;
  totalPages: number;
}

const INK_COLORS = [
  { label: 'Black Ink', value: '#0f172a' },
  { label: 'Blue Ink', value: '#1d4ed8' },
  { label: 'Navy Ink', value: '#1e3a8a' },
  { label: 'Crimson', value: '#991b1b' },
];

const PLACEMENT_OPTIONS: Array<{ value: SignaturePlacement; label: string }> = [
  { value: 'bottom-right', label: 'Bottom Right' },
  { value: 'bottom-left', label: 'Bottom Left' },
  { value: 'bottom-center', label: 'Bottom Center' },
  { value: 'top-right', label: 'Top Right' },
  { value: 'custom', label: 'Custom X% / Y%' },
];

const FONT_STYLE_MAP: Record<TypedFontStyle, { label: string; cssFont: string }> = {
  serif: {
    label: 'Italic Serif',
    cssFont: 'italic 64px Georgia, "Times New Roman", serif',
  },
  script: {
    label: 'Handwritten Script',
    cssFont: 'italic 68px "Segoe Script", "Brush Script MT", "Apple Chancery", Georgia, cursive',
  },
  classic: {
    label: 'Classic Editorial',
    cssFont: 'italic 600 58px "Palatino Linotype", "Book Antiqua", Georgia, serif',
  },
};

/**
 * Crops transparent whitespace around ink pixels on a canvas and returns PNG bytes.
 */
async function canvasToTrimmedPngBytes(source: HTMLCanvasElement): Promise<Uint8Array> {
  const ctx = source.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable.');

  const { width, height } = source;
  const imgData = ctx.getImageData(0, 0, width, height).data;

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = imgData[(y * width + x) * 4 + 3];
      if (alpha > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    throw new Error('Signature canvas is blank. Draw your signature first.');
  }

  const pad = 12;
  const cropX = Math.max(0, minX - pad);
  const cropY = Math.max(0, minY - pad);
  const cropW = Math.min(width - cropX, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(height - cropY, maxY - minY + 1 + pad * 2);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = Math.max(1, cropW);
  outCanvas.height = Math.max(1, cropH);
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) throw new Error('Canvas 2D context is unavailable.');
  outCtx.drawImage(source, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

  const blob = await new Promise<Blob>((resolve, reject) => {
    outCanvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to encode signature PNG.'))),
      'image/png'
    );
  });
  return new Uint8Array(await blob.arrayBuffer());
}

/**
 * Renders a typed signature onto an offscreen canvas with italic serif/script styling.
 */
async function renderTypedSignaturePng(
  text: string,
  color: string,
  style: TypedFontStyle
): Promise<Uint8Array> {
  const cleaned = text.trim();
  if (!cleaned) {
    throw new Error('Please type your signature text first.');
  }

  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 240;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable.');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = color;
  ctx.font = FONT_STYLE_MAP[style].cssFont;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cleaned, canvas.width / 2, canvas.height / 2, canvas.width - 48);

  return canvasToTrimmedPngBytes(canvas);
}

export const SignPdf: React.FC = () => {
  const [fileItem, setFileItem] = useState<FileListItem | null>(null);
  const [totalPages, setTotalPages] = useState(0);

  const [mode, setMode] = useState<SignatureMode>('draw');
  const [inkColor, setInkColor] = useState('#1d4ed8');
  const [strokeWidth, setStrokeWidth] = useState(3.2);
  const [hasDrawing, setHasDrawing] = useState(false);

  const [typedText, setTypedText] = useState('');
  const [typedStyle, setTypedStyle] = useState<TypedFontStyle>('serif');

  const [uploadedSigBytes, setUploadedSigBytes] = useState<Uint8Array | null>(null);
  const [uploadedSigPreview, setUploadedSigPreview] = useState<string | null>(null);
  const [uploadedSigName, setUploadedSigName] = useState<string>('');

  const [pageTargetMode, setPageTargetMode] = useState<'last' | 'specific'>('last');
  const [specificPage, setSpecificPage] = useState(1);
  const [placement, setPlacement] = useState<SignaturePlacement>('bottom-right');
  const [widthPercent, setWidthPercent] = useState(28);
  const [customX, setCustomX] = useState(74);
  const [customY, setCustomY] = useState(84);

  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<OutputState | null>(null);

  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    return () => {
      if (uploadedSigPreview) {
        URL.revokeObjectURL(uploadedSigPreview);
      }
    };
  }, [uploadedSigPreview]);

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
      const pages = await getSignPdfPageCount(buf);
      setTotalPages(pages);
      setSpecificPage(pages);
      setFileItem({
        id: `${file.name}-${Date.now()}`,
        file,
        meta: `${pages} ${pages === 1 ? 'page' : 'pages'}`,
      });
    } catch {
      setError('Could not open this PDF. It may be corrupted or encrypted with an open password.');
      setFileItem(null);
      setTotalPages(0);
    }
  };

  const handleClearCanvas = () => {
    const canvas = drawCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasDrawing(false);
    setOutput(null);
  };

  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const pt = getCanvasCoords(e);
    isDrawingRef.current = true;
    lastPointRef.current = pt;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = inkColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, strokeWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    setHasDrawing(true);
    setOutput(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const canvas = drawCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const pt = getCanvasCoords(e);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = strokeWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();

    lastPointRef.current = pt;
  };

  const handlePointerEnd = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleSignatureImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setOutput(null);
    const imgFile = e.target.files?.[0];
    if (!imgFile) return;

    const isPngOrJpg =
      imgFile.type === 'image/png' ||
      imgFile.type === 'image/jpeg' ||
      /\.(png|jpe?g)$/i.test(imgFile.name);

    if (!isPngOrJpg) {
      setError('Please upload a PNG or JPG signature image.');
      return;
    }

    const bytes = new Uint8Array(await imgFile.arrayBuffer());
    if (uploadedSigPreview) {
      URL.revokeObjectURL(uploadedSigPreview);
    }
    setUploadedSigBytes(bytes);
    setUploadedSigName(imgFile.name);
    setUploadedSigPreview(URL.createObjectURL(imgFile));
    e.target.value = '';
  };

  const handleReset = () => {
    setFileItem(null);
    setTotalPages(0);
    setOutput(null);
    setError(null);
    setProgress(0);
  };

  const handleSign = async () => {
    if (!fileItem) return;
    setError(null);
    setOutput(null);
    setIsProcessing(true);
    setProgress(20);

    try {
      let sigBytes: Uint8Array;
      if (mode === 'draw') {
        if (!drawCanvasRef.current || !hasDrawing) {
          throw new Error('Draw your signature on the pad before signing.');
        }
        sigBytes = await canvasToTrimmedPngBytes(drawCanvasRef.current);
      } else if (mode === 'type') {
        sigBytes = await renderTypedSignaturePng(typedText, inkColor, typedStyle);
      } else {
        if (!uploadedSigBytes) {
          throw new Error('Upload a PNG or JPG signature image before signing.');
        }
        sigBytes = uploadedSigBytes;
      }

      setProgress(55);
      const pdfBuf = await fileItem.file.arrayBuffer();
      const targetPage =
        pageTargetMode === 'last'
          ? 'last'
          : Math.min(totalPages, Math.max(1, Math.round(specificPage)));

      const result = await embedSignatureOnPdf(pdfBuf, sigBytes, {
        pageNumber: targetPage,
        placement,
        widthPercent,
        customXPercent: customX,
        customYPercent: customY,
      });
      setProgress(100);

      const blob = new Blob([new Uint8Array(result.bytes)], { type: 'application/pdf' });
      const base = sanitizeFilename(fileItem.file.name, 'document');
      setOutput({
        blob,
        filename: `${base}-signed.pdf`,
        pageNumber: result.pageNumber,
        totalPages: result.totalPages,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign PDF.');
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
        hint="Draw, type, or upload a signature and embed it onto any page locally"
        onFilesSelected={handleFilesSelected}
      />

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {fileItem && <FileList items={[fileItem]} onRemove={handleReset} />}

      {fileItem && totalPages > 0 && (
        <div className="mt-5 space-y-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          {/* Signature Mode Tabs */}
          <div>
            <p className="mb-2 text-xs font-semibold text-slate-700">1. Create your signature</p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'draw', label: 'Draw', Icon: PenTool },
                  { id: 'type', label: 'Type', Icon: Type },
                  { id: 'upload', label: 'Upload Image', Icon: Upload },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setMode(id);
                    setOutput(null);
                  }}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                    mode === id
                      ? 'border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Draw Mode */}
          {mode === 'draw' && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-600">Ink:</span>
                  {INK_COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      aria-label={c.label}
                      onClick={() => setInkColor(c.value)}
                      style={{ backgroundColor: c.value }}
                      className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border-2 transition-transform ${
                        inkColor === c.value
                          ? 'scale-110 border-blue-400 ring-2 ring-blue-300'
                          : 'border-white shadow-xs'
                      }`}
                    >
                      {inkColor === c.value && <Check className="h-3.5 w-3.5 text-white" />}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    Stroke
                    <input
                      type="range"
                      min={1.8}
                      max={6}
                      step={0.4}
                      value={strokeWidth}
                      onChange={(e) => setStrokeWidth(Number(e.target.value))}
                      className="w-20 accent-blue-600"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleClearCanvas}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear
                  </button>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/40">
                <canvas
                  ref={drawCanvasRef}
                  width={680}
                  height={200}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerEnd}
                  onPointerCancel={handlePointerEnd}
                  className="aspect-[17/5] w-full cursor-crosshair touch-none bg-transparent"
                />
                {!hasDrawing && (
                  <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-slate-400">
                    Sign here with mouse, trackpad, finger, or stylus
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Type Mode */}
          {mode === 'type' && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="sign-typed-name"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Full name or initials
                  </label>
                  <input
                    id="sign-typed-name"
                    type="text"
                    value={typedText}
                    onChange={(e) => {
                      setTypedText(e.target.value);
                      setOutput(null);
                    }}
                    placeholder="e.g. Jordan Patel"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sign-typed-style"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Signature style
                  </label>
                  <select
                    id="sign-typed-style"
                    value={typedStyle}
                    onChange={(e) => {
                      setTypedStyle(e.target.value as TypedFontStyle);
                      setOutput(null);
                    }}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    {(Object.keys(FONT_STYLE_MAP) as TypedFontStyle[]).map((key) => (
                      <option key={key} value={key}>
                        {FONT_STYLE_MAP[key].label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-600">Ink:</span>
                {INK_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    aria-label={c.label}
                    onClick={() => setInkColor(c.value)}
                    style={{ backgroundColor: c.value }}
                    className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border-2 ${
                      inkColor === c.value
                        ? 'scale-110 border-blue-400 ring-2 ring-blue-300'
                        : 'border-white shadow-xs'
                    }`}
                  >
                    {inkColor === c.value && <Check className="h-3.5 w-3.5 text-white" />}
                  </button>
                ))}
              </div>

              <div className="flex min-h-[88px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
                {typedText.trim() ? (
                  <span
                    style={{
                      color: inkColor,
                      fontFamily:
                        typedStyle === 'script'
                          ? '"Segoe Script", "Brush Script MT", Georgia, cursive'
                          : typedStyle === 'classic'
                            ? '"Palatino Linotype", Georgia, serif'
                            : 'Georgia, "Times New Roman", serif',
                      fontStyle: 'italic',
                      fontWeight: typedStyle === 'classic' ? 600 : 400,
                    }}
                    className="text-3xl sm:text-4xl"
                  >
                    {typedText}
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">
                    Live signature preview appears here
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Upload Mode */}
          {mode === 'upload' && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 px-4 py-6 text-center hover:border-blue-400 hover:bg-blue-50/30">
                <Upload className="mb-2 h-5 w-5 text-blue-600" aria-hidden="true" />
                <span className="text-sm font-semibold text-slate-800">
                  {uploadedSigName || 'Choose a PNG or JPG signature image'}
                </span>
                <span className="mt-0.5 text-xs text-slate-500">
                  Transparent PNG recommended for cleanest appearance
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                  onChange={handleSignatureImageUpload}
                  className="sr-only"
                />
              </label>

              {uploadedSigPreview && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <img
                    src={uploadedSigPreview}
                    alt="Uploaded signature preview"
                    className="max-h-16 max-w-[220px] object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (uploadedSigPreview) URL.revokeObjectURL(uploadedSigPreview);
                      setUploadedSigBytes(null);
                      setUploadedSigPreview(null);
                      setUploadedSigName('');
                      setOutput(null);
                    }}
                    className="cursor-pointer rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Placement & Target Page */}
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold text-slate-700">2. Placement &amp; page settings</p>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="sign-page-mode"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Target page
                </label>
                <select
                  id="sign-page-mode"
                  value={pageTargetMode}
                  onChange={(e) => {
                    setPageTargetMode(e.target.value as 'last' | 'specific');
                    setOutput(null);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="last">Last page (Page {totalPages})</option>
                  <option value="specific">Specific page (1–{totalPages})</option>
                </select>
                {pageTargetMode === 'specific' && (
                  <input
                    type="number"
                    min={1}
                    max={totalPages}
                    value={specificPage}
                    onChange={(e) => {
                      setSpecificPage(Number(e.target.value));
                      setOutput(null);
                    }}
                    className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900"
                  />
                )}
              </div>

              <div>
                <label
                  htmlFor="sign-placement"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Position on page
                </label>
                <select
                  id="sign-placement"
                  value={placement}
                  onChange={(e) => {
                    setPlacement(e.target.value as SignaturePlacement);
                    setOutput(null);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  {PLACEMENT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <label htmlFor="sign-width">Signature width</label>
                  <span className="font-mono text-blue-700">{widthPercent}%</span>
                </div>
                <input
                  id="sign-width"
                  type="range"
                  min={10}
                  max={60}
                  step={1}
                  value={widthPercent}
                  onChange={(e) => {
                    setWidthPercent(Number(e.target.value));
                    setOutput(null);
                  }}
                  className="mt-3 w-full accent-blue-600"
                />
              </div>
            </div>

            {placement === 'custom' && (
              <div className="grid gap-4 rounded-lg border border-blue-100 bg-blue-50/40 p-3 sm:grid-cols-2">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>Horizontal X (from left)</span>
                    <span className="font-mono">{customX}%</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={95}
                    value={customX}
                    onChange={(e) => {
                      setCustomX(Number(e.target.value));
                      setOutput(null);
                    }}
                    className="mt-1.5 w-full accent-blue-600"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>Vertical Y (from top)</span>
                    <span className="font-mono">{customY}%</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={95}
                    value={customY}
                    onChange={(e) => {
                      setCustomY(Number(e.target.value));
                      setOutput(null);
                    }}
                    className="mt-1.5 w-full accent-blue-600"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleSign}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <PenTool className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? 'Signing PDF...' : 'Sign PDF'}
            </button>
          </div>
        </div>
      )}

      {isProcessing && <ProgressBar progress={progress} label="Embedding signature locally..." />}

      {output && (
        <DownloadButton
          filename={output.filename}
          sizeBytes={output.blob.size}
          summary={`Signature placed on page ${output.pageNumber} of ${output.totalPages}.`}
          buttonText="Download Signed PDF"
          onDownload={() => downloadBlob(output.blob, output.filename)}
          onReset={handleReset}
        />
      )}
    </div>
  );
};

export default SignPdf;
