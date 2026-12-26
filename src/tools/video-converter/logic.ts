export type VideoOutputFormat = 'mp4' | 'webm' | 'mov' | 'mkv';
export type VideoConvertQuality = 'high' | 'balanced' | 'compact';

export interface VideoFormatMeta {
  value: VideoOutputFormat;
  label: string;
  extension: string;
  mimeType: string;
  codecs: string;
  description: string;
}

export const VIDEO_OUTPUT_FORMATS: VideoFormatMeta[] = [
  {
    value: 'mp4',
    label: 'MP4',
    extension: 'mp4',
    mimeType: 'video/mp4',
    codecs: 'H.264 / AAC',
    description: 'Universal playback across web, mobile, and desktop',
  },
  {
    value: 'webm',
    label: 'WebM',
    extension: 'webm',
    mimeType: 'video/webm',
    codecs: 'VP8 / Opus',
    description: 'Open web-optimized container for modern browsers',
  },
  {
    value: 'mov',
    label: 'MOV',
    extension: 'mov',
    mimeType: 'video/quicktime',
    codecs: 'H.264 / AAC',
    description: 'Apple QuickTime container for macOS & iOS editing',
  },
  {
    value: 'mkv',
    label: 'MKV',
    extension: 'mkv',
    mimeType: 'video/x-matroska',
    codecs: 'H.264 / AAC',
    description: 'Flexible Matroska container for desktop players',
  },
];

export const VIDEO_QUALITY_PRESETS: {
  value: VideoConvertQuality;
  label: string;
  detail: string;
}[] = [
  { value: 'high', label: 'High Quality', detail: 'Crisper detail, larger output' },
  { value: 'balanced', label: 'Balanced', detail: 'Recommended everyday clarity & size' },
  { value: 'compact', label: 'Compact', detail: 'Smaller file for quick sharing' },
];

export function getVideoFormatMeta(format: VideoOutputFormat): VideoFormatMeta {
  return VIDEO_OUTPUT_FORMATS.find((f) => f.value === format) ?? VIDEO_OUTPUT_FORMATS[0];
}

/**
 * Builds deterministic FFmpeg CLI arguments for video container & codec conversion.
 */
export function buildVideoConvertArgs(
  inPath: string,
  outPath: string,
  format: VideoOutputFormat,
  quality: VideoConvertQuality = 'balanced'
): string[] {
  if (!inPath.trim() || !outPath.trim()) {
    throw new Error('Input and output file paths are required.');
  }

  if (format === 'webm') {
    const vp8Settings: Record<VideoConvertQuality, { crf: string; bitrate: string }> = {
      high: { crf: '12', bitrate: '2000k' },
      balanced: { crf: '20', bitrate: '1200k' },
      compact: { crf: '30', bitrate: '600k' },
    };
    const { crf, bitrate } = vp8Settings[quality];
    return [
      '-i',
      inPath,
      '-c:v',
      'libvpx',
      '-crf',
      crf,
      '-b:v',
      bitrate,
      '-c:a',
      'libopus',
      '-b:a',
      '128k',
      outPath,
    ];
  }

  const h264Crf: Record<VideoConvertQuality, string> = {
    high: '19',
    balanced: '23',
    compact: '28',
  };

  const args = [
    '-i',
    inPath,
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    h264Crf[quality],
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    '128k',
  ];

  if (format === 'mp4' || format === 'mov') {
    args.push('-movflags', '+faststart');
  }

  args.push(outPath);
  return args;
}
