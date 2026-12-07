export type QrErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export interface QrGenerateOptions {
  text: string;
  size: number;
  margin: number;
  darkColor: string;
  lightColor: string;
  errorCorrectionLevel: QrErrorCorrectionLevel;
}

export interface WifiPayloadInput {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
  hidden?: boolean;
}

function escapeWifiField(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

/**
 * Builds a standard WIFI: QR payload string.
 */
export function buildWifiQrPayload(input: WifiPayloadInput): string {
  const ssid = input.ssid.trim();
  if (!ssid) return '';
  const enc = input.encryption;
  const pass = enc === 'nopass' ? '' : escapeWifiField(input.password);
  const hidden = input.hidden ? 'H:true;' : '';
  return `WIFI:T:${enc};S:${escapeWifiField(ssid)};P:${pass};${hidden};`;
}

/**
 * Builds a standard mailto: QR payload string.
 */
export function buildEmailQrPayload(email: string, subject?: string, body?: string): string {
  const trimmed = email.trim();
  if (!trimmed) return '';
  const params = new URLSearchParams();
  if (subject?.trim()) params.set('subject', subject.trim());
  if (body?.trim()) params.set('body', body.trim());
  const qs = params.toString();
  return qs ? `mailto:${trimmed}?${qs}` : `mailto:${trimmed}`;
}

/**
 * Generates a PNG Data URL from text/options. Pure async function.
 */
export async function generateQrPngDataUrl(options: QrGenerateOptions): Promise<string> {
  const content = options.text.trim();
  if (!content) {
    throw new Error('Please enter text, a URL, or details to encode into a QR code.');
  }

  const { default: QRCode } = await import('qrcode');
  return QRCode.toDataURL(content, {
    width: Math.min(2048, Math.max(128, options.size)),
    margin: Math.min(10, Math.max(0, options.margin)),
    errorCorrectionLevel: options.errorCorrectionLevel,
    color: {
      dark: options.darkColor || '#0f172a',
      light: options.lightColor || '#ffffff',
    },
  });
}

/**
 * Generates a crisp scalable SVG string for print/vector use.
 */
export async function generateQrSvgString(options: QrGenerateOptions): Promise<string> {
  const content = options.text.trim();
  if (!content) {
    throw new Error('Please enter text, a URL, or details to encode into a QR code.');
  }

  const { default: QRCode } = await import('qrcode');
  return QRCode.toString(content, {
    type: 'svg',
    width: Math.min(2048, Math.max(128, options.size)),
    margin: Math.min(10, Math.max(0, options.margin)),
    errorCorrectionLevel: options.errorCorrectionLevel,
    color: {
      dark: options.darkColor || '#0f172a',
      light: options.lightColor || '#ffffff',
    },
  });
}
