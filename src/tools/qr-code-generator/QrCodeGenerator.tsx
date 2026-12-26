import React, { useEffect, useMemo, useState } from 'react';
import { Download, Link2, Wifi, Mail, FileCode2 } from 'lucide-react';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, downloadDataUrl } from '@/lib/download';
import {
  buildEmailQrPayload,
  buildWifiQrPayload,
  generateQrPngDataUrl,
  generateQrSvgString,
  type QrErrorCorrectionLevel,
} from './logic';

type QrMode = 'text' | 'wifi' | 'email';

export const QrCodeGenerator: React.FC = () => {
  const [mode, setMode] = useState<QrMode>('text');
  const [textInput, setTextInput] = useState('https://toolsflash.org');

  // Wi-Fi fields
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [wifiEncryption, setWifiEncryption] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');

  // Email fields
  const [emailTo, setEmailTo] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');

  // Styling options
  const [size, setSize] = useState<number>(512);
  const [margin, setMargin] = useState<number>(2);
  const [darkColor, setDarkColor] = useState<string>('#0f172a');
  const [lightColor, setLightColor] = useState<string>('#ffffff');
  const [errorLevel, setErrorLevel] = useState<QrErrorCorrectionLevel>('M');

  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const payload = useMemo(() => {
    if (mode === 'wifi') {
      return buildWifiQrPayload({
        ssid: wifiSsid,
        password: wifiPassword,
        encryption: wifiEncryption,
      });
    }
    if (mode === 'email') {
      return buildEmailQrPayload(emailTo, emailSubject, emailBody);
    }
    return textInput.trim();
  }, [mode, textInput, wifiSsid, wifiPassword, wifiEncryption, emailTo, emailSubject, emailBody]);

  useEffect(() => {
    let active = true;
    if (!payload) {
      setPreviewDataUrl(null);
      setError(null);
      return;
    }

    generateQrPngDataUrl({
      text: payload,
      size,
      margin,
      darkColor,
      lightColor,
      errorCorrectionLevel: errorLevel,
    })
      .then((url) => {
        if (active) {
          setPreviewDataUrl(url);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setPreviewDataUrl(null);
          setError(err instanceof Error ? err.message : 'Unable to generate QR code.');
        }
      });

    return () => {
      active = false;
    };
  }, [payload, size, margin, darkColor, lightColor, errorLevel]);

  const handleDownloadPng = async () => {
    if (!payload) return;
    try {
      const dataUrl = await generateQrPngDataUrl({
        text: payload,
        size,
        margin,
        darkColor,
        lightColor,
        errorCorrectionLevel: errorLevel,
      });
      downloadDataUrl(dataUrl, `toolsflash-qr-${size}px.png`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PNG download failed.');
    }
  };

  const handleDownloadSvg = async () => {
    if (!payload) return;
    try {
      const svg = await generateQrSvgString({
        text: payload,
        size,
        margin,
        darkColor,
        lightColor,
        errorCorrectionLevel: errorLevel,
      });
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      downloadBlob(blob, 'toolsflash-qr.svg');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'SVG download failed.');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {/* Left: Inputs & Options */}
      <div className="space-y-5">
        {/* Content Type Tabs */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="QR Code Content Type">
          {(
            [
              { id: 'text', label: 'URL / Text', Icon: Link2 },
              { id: 'wifi', label: 'Wi-Fi', Icon: Wifi },
              { id: 'email', label: 'Email', Icon: Mail },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              onClick={() => setMode(id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                mode === id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        {/* Dynamic Inputs */}
        {mode === 'text' && (
          <div>
            <label htmlFor="qr-text-input" className="block text-xs font-semibold text-slate-700">
              Website URL or Text
            </label>
            <textarea
              id="qr-text-input"
              rows={3}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="https://example.com or any text message..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        )}

        {mode === 'wifi' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="qr-wifi-ssid" className="block text-xs font-semibold text-slate-700">
                Network Name (SSID)
              </label>
              <input
                id="qr-wifi-ssid"
                type="text"
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                placeholder="MyGuestWiFi"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="qr-wifi-enc" className="block text-xs font-semibold text-slate-700">
                Security
              </label>
              <select
                id="qr-wifi-enc"
                value={wifiEncryption}
                onChange={(e) => setWifiEncryption(e.target.value as 'WPA' | 'WEP' | 'nopass')}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              >
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Open (No password)</option>
              </select>
            </div>
            <div>
              <label htmlFor="qr-wifi-pass" className="block text-xs font-semibold text-slate-700">
                Password
              </label>
              <input
                id="qr-wifi-pass"
                type="text"
                disabled={wifiEncryption === 'nopass'}
                value={wifiPassword}
                onChange={(e) => setWifiPassword(e.target.value)}
                placeholder="Network password"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none disabled:opacity-50"
              />
            </div>
          </div>
        )}

        {mode === 'email' && (
          <div className="space-y-3">
            <div>
              <label htmlFor="qr-email-to" className="block text-xs font-semibold text-slate-700">
                Recipient Email
              </label>
              <input
                id="qr-email-to"
                type="email"
                value={emailTo}
                onChange={(e) => setEmailTo(e.target.value)}
                placeholder="hello@example.com"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="qr-email-subject" className="block text-xs font-semibold text-slate-700">
                Subject (optional)
              </label>
              <input
                id="qr-email-subject"
                type="text"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder="Quick inquiry"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="qr-email-body" className="block text-xs font-semibold text-slate-700">
                Message (optional)
              </label>
              <textarea
                id="qr-email-body"
                rows={2}
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                placeholder="Hi there..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Style & Technical Options */}
        <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
          <div>
            <label htmlFor="qr-size" className="block text-xs font-semibold text-slate-700">
              Download Size
            </label>
            <select
              id="qr-size"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              <option value={256}>256 &times; 256 px</option>
              <option value={512}>512 &times; 512 px (Recommended)</option>
              <option value={768}>768 &times; 768 px</option>
              <option value={1024}>1024 &times; 1024 px (High-Res)</option>
            </select>
          </div>

          <div>
            <label htmlFor="qr-ec" className="block text-xs font-semibold text-slate-700">
              Error Correction
            </label>
            <select
              id="qr-ec"
              value={errorLevel}
              onChange={(e) => setErrorLevel(e.target.value as QrErrorCorrectionLevel)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="L">Low (7%)</option>
              <option value="M">Medium (15% — Balanced)</option>
              <option value="Q">Quartile (25%)</option>
              <option value="H">High (30% — Print/Outdoor)</option>
            </select>
          </div>

          <div>
            <label htmlFor="qr-dark" className="block text-xs font-semibold text-slate-700">
              Foreground Color
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                id="qr-dark"
                type="color"
                value={darkColor}
                onChange={(e) => setDarkColor(e.target.value)}
                className="h-9 w-12 cursor-pointer rounded-md border border-slate-300 bg-white p-0.5"
              />
              <span className="font-mono text-xs text-slate-600">{darkColor}</span>
            </div>
          </div>

          <div>
            <label htmlFor="qr-light" className="block text-xs font-semibold text-slate-700">
              Background Color
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                id="qr-light"
                type="color"
                value={lightColor}
                onChange={(e) => setLightColor(e.target.value)}
                className="h-9 w-12 cursor-pointer rounded-md border border-slate-300 bg-white p-0.5"
              />
              <span className="font-mono text-xs text-slate-600">{lightColor}</span>
            </div>
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between">
              <label htmlFor="qr-margin" className="text-xs font-semibold text-slate-700">
                Quiet-Zone Margin
              </label>
              <span className="font-mono text-xs text-slate-500">{margin} modules</span>
            </div>
            <input
              id="qr-margin"
              type="range"
              min={0}
              max={6}
              value={margin}
              onChange={(e) => setMargin(Number(e.target.value))}
              className="mt-1.5 w-full accent-blue-600"
            />
          </div>
        </div>

        <ErrorMessage message={error} onDismiss={() => setError(null)} />
      </div>

      {/* Right: Live Preview + Downloads */}
      <div className="flex flex-col items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
        <div className="w-full">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Live QR Preview
          </p>
          <div className="mx-auto flex aspect-square max-w-[240px] items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
            {previewDataUrl ? (
              <img
                src={previewDataUrl}
                alt="Generated QR code preview"
                className="h-full w-full object-contain"
              />
            ) : (
              <p className="px-4 text-xs text-slate-400">
                Enter content on the left to generate your QR code instantly.
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 flex w-full flex-col gap-2">
          <button
            type="button"
            disabled={!previewDataUrl}
            onClick={handleDownloadPng}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download PNG ({size}px)
          </button>
          <button
            type="button"
            disabled={!previewDataUrl}
            onClick={handleDownloadSvg}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FileCode2 className="h-4 w-4" aria-hidden="true" />
            Download Vector SVG
          </button>
        </div>
      </div>
    </div>
  );
};

export default QrCodeGenerator;
