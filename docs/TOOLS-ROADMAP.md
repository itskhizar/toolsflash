# ToolsFlash Complete Tool Checklist & Rollout Status

Every tool runs **100% client-side in the browser** with zero file uploads. To protect search quality under Google's Helpful Content guidance, tools are rolled out in curated waves: **47 tools are `live`** across all 7 categories today, **40 additional tools are fully built, unit-tested, and queued as `planned`** (ready to promote with a 1-line `status: 'live'` flip after editorial review), and **1 tool (`excel-to-pdf`) is deferred**.

---

## Summary by Category

| Category | Hub Route | Live | Built (`planned`) | Deferred | Total Built |
|---|---|---:|---:|---:|---:|
| PDF Tools | `/pdf-tools` | 12 | 8 | 0 | 20 |
| Image Tools | `/image-tools` | 8 | 15 | 0 | 23 |
| Video & Audio | `/video-tools` | 4 | 6 | 0 | 10 |
| Text Tools | `/text-tools` | 6 | 3 | 0 | 9 |
| Calculators | `/calculators` | 8 | 0 | 0 | 8 |
| Developer Tools | `/developer-tools` | 6 | 7 | 0 | 13 |
| Data & Spreadsheet | `/data-tools` | 3 | 1 | 1 (`excel-to-pdf`) | 4 |
| **Total** | — | **47** | **40** | **1** | **87** |

---

## 1. PDF Tools (`/pdf-tools`)

| Tool | Canonical URL | Status | Library |
|---|---|---|---|
| Merge PDF | `/pdf-tools/merge-pdf` | **Live** | `pdf-lib` |
| Split PDF | `/pdf-tools/split-pdf` | **Live** | `pdf-lib` |
| Compress PDF | `/pdf-tools/compress-pdf` | **Live** | `pdf-lib` + `pdfjs-dist` |
| Rotate PDF | `/pdf-tools/rotate-pdf` | **Live** | `pdf-lib` |
| Delete PDF Pages | `/pdf-tools/delete-pdf-pages` | **Live** | `pdf-lib` |
| Sign PDF (eSign) | `/pdf-tools/sign-pdf` | **Live** | `pdf-lib` |
| JPG / PNG to PDF | `/pdf-tools/jpg-to-pdf` | **Live** | `pdf-lib` |
| PDF to JPG | `/pdf-tools/pdf-to-jpg` | **Live** | `pdfjs-dist` + Canvas + `jszip` |
| PDF to Word | `/pdf-tools/pdf-to-word` | **Live** | `pdfjs-dist` + `docx` |
| Word to PDF | `/pdf-tools/word-to-pdf` | **Live** | `mammoth` + `jspdf` |
| Invoice Generator | `/pdf-tools/invoice-generator` | **Live** | `jspdf` |
| Resume Builder | `/pdf-tools/resume-builder` | **Live** | `jspdf` |
| Rearrange PDF | `/pdf-tools/rearrange-pdf` | Built (`planned`) | `pdf-lib` |
| Crop PDF | `/pdf-tools/crop-pdf` | Built (`planned`) | `pdf-lib` |
| Add Page Numbers to PDF | `/pdf-tools/add-page-numbers-pdf` | Built (`planned`) | `pdf-lib` |
| Watermark PDF | `/pdf-tools/watermark-pdf` | Built (`planned`) | `pdf-lib` |
| Protect PDF | `/pdf-tools/protect-pdf` | Built (`planned`) | `@cantoo/pdf-lib` |
| Unlock PDF (known password) | `/pdf-tools/unlock-pdf` | Built (`planned`) | `@cantoo/pdf-lib` |
| PDF to PNG | `/pdf-tools/pdf-to-png` | Built (`planned`) | `pdfjs-dist` + Canvas + `jszip` |
| Extract PDF Images | `/pdf-tools/extract-pdf-images` | Built (`planned`) | `pdf-lib` + `jszip` |

## 2. Image Tools (`/image-tools`)

| Tool | Canonical URL | Status | Library |
|---|---|---|---|
| Compress Image | `/image-tools/compress-image` | **Live** | `browser-image-compression` |
| Resize Image | `/image-tools/resize-image` | **Live** | HTML5 Canvas |
| Crop Image | `/image-tools/crop-image` | **Live** | HTML5 Canvas |
| Image Converter | `/image-tools/image-converter` | **Live** | HTML5 Canvas |
| HEIC to JPG | `/image-tools/heic-to-jpg` | **Live** | `heic2any` |
| SVG to PNG | `/image-tools/svg-to-png` | **Live** | HTML5 Canvas |
| Image Metadata Viewer & Stripper | `/image-tools/image-metadata-viewer` | **Live** | Pure TypeScript + Canvas |
| Background Remover | `/image-tools/background-remover` | **Live** | HTML5 Canvas |
| Flip & Rotate Image | `/image-tools/flip-image` | Built (`planned`) | HTML5 Canvas |
| Grayscale Image | `/image-tools/grayscale-image` | Built (`planned`) | HTML5 Canvas |
| Add Border to Image | `/image-tools/add-border-image` | Built (`planned`) | HTML5 Canvas |
| Round Crop Image | `/image-tools/round-crop-image` | Built (`planned`) | HTML5 Canvas |
| Add Text to Image | `/image-tools/add-text-to-image` | Built (`planned`) | HTML5 Canvas |
| Combine Images | `/image-tools/combine-images` | Built (`planned`) | HTML5 Canvas |
| Split Image | `/image-tools/split-image` | Built (`planned`) | HTML5 Canvas + `jszip` |
| Photo Collage Maker | `/image-tools/photo-collage` | Built (`planned`) | HTML5 Canvas |
| Pixelate Image | `/image-tools/pixelate-image` | Built (`planned`) | HTML5 Canvas |
| WebP to JPG | `/image-tools/webp-to-jpg` | Built (`planned`) | HTML5 Canvas |
| PNG to JPG | `/image-tools/png-to-jpg` | Built (`planned`) | HTML5 Canvas |
| JPG to PNG | `/image-tools/jpg-to-png` | Built (`planned`) | HTML5 Canvas |
| TIFF to JPG | `/image-tools/tiff-to-jpg` | Built (`planned`) | `utif2` + HTML5 Canvas |
| AVIF to JPG | `/image-tools/avif-to-jpg` | Built (`planned`) | HTML5 Canvas |
| GIF to PNG | `/image-tools/gif-to-png` | Built (`planned`) | HTML5 Canvas |

## 3. Video & Audio (`/video-tools`)

> All Video & Audio tools use single-threaded `ffmpeg.wasm` (`@ffmpeg/core`, no COOP/COEP headers needed so AdSense stays active) with a 50 MB mobile memory warning and 200 MB safety ceiling.

| Tool | Canonical URL | Status | Library |
|---|---|---|---|
| Video Converter (MOV/AVI/MKV/WebM/MP4) | `/video-tools/video-converter` | **Live** | `ffmpeg.wasm` |
| MP4 to MP3 | `/video-tools/mp4-to-mp3` | **Live** | `ffmpeg.wasm` |
| Compress Video | `/video-tools/compress-video` | **Live** | `ffmpeg.wasm` |
| Video to GIF / WebP | `/video-tools/video-to-gif` | **Live** | `ffmpeg.wasm` |
| Extract Audio | `/video-tools/extract-audio` | Built (`planned`) | `ffmpeg.wasm` |
| Trim Video | `/video-tools/trim-video` | Built (`planned`) | `ffmpeg.wasm` |
| Mute Video | `/video-tools/mute-video` | Built (`planned`) | `ffmpeg.wasm` |
| Resize Video | `/video-tools/resize-video` | Built (`planned`) | `ffmpeg.wasm` |
| Audio Converter (M4A/AAC/OGG/WAV/MP3) | `/video-tools/audio-converter` | Built (`planned`) | `ffmpeg.wasm` |
| MP4 to WAV / OGG | `/video-tools/mp4-to-wav` | Built (`planned`) | `ffmpeg.wasm` |

## 4. Text Tools (`/text-tools`)

| Tool | Canonical URL | Status | Library |
|---|---|---|---|
| Word Counter | `/text-tools/word-counter` | **Live** | Pure TypeScript |
| Text Case Converter | `/text-tools/text-case-converter` | **Live** | Pure TypeScript |
| Text Diff Checker | `/text-tools/text-diff` | **Live** | Pure TypeScript |
| Remove Duplicate Lines | `/text-tools/remove-duplicate-lines` | **Live** | Pure TypeScript |
| Text to PDF | `/text-tools/text-to-pdf` | **Live** | `jspdf` |
| OCR (Image to Text) | `/text-tools/ocr-image-to-text` | **Live** | `tesseract.js` |
| Lorem Ipsum Generator | `/text-tools/lorem-ipsum-generator` | Built (`planned`) | Pure TypeScript |
| Find and Replace | `/text-tools/find-and-replace` | Built (`planned`) | Pure TypeScript |
| Slug Generator | `/text-tools/slug-generator` | Built (`planned`) | Pure TypeScript |

## 5. Calculators (`/calculators`)

| Tool | Canonical URL | Status | Library |
|---|---|---|---|
| Loan & EMI Calculator | `/calculators/loan-emi-calculator` | **Live** | Pure TypeScript |
| Percentage Calculator | `/calculators/percentage-calculator` | **Live** | Pure TypeScript |
| GPA Calculator | `/calculators/gpa-calculator` | **Live** | Pure TypeScript |
| Date Difference Calculator | `/calculators/date-difference-calculator` | **Live** | Pure TypeScript |
| BMI Calculator | `/calculators/bmi-calculator` | **Live** | Pure TypeScript |
| Age Calculator | `/calculators/age-calculator` | **Live** | Pure TypeScript |
| Currency Converter | `/calculators/currency-converter` | **Live** | Pure TypeScript + public FX fallback |
| Unit Converter | `/calculators/unit-converter` | **Live** | Pure TypeScript |

## 6. Developer Tools (`/developer-tools`)

| Tool | Canonical URL | Status | Library |
|---|---|---|---|
| JSON Formatter | `/developer-tools/json-formatter` | **Live** | Pure TypeScript |
| CSV to JSON | `/developer-tools/csv-to-json` | **Live** | `PapaParse` |
| Regex Tester | `/developer-tools/regex-tester` | **Live** | Pure TypeScript |
| Base64 Encoder / Decoder | `/developer-tools/base64-encoder-decoder` | **Live** | Web APIs |
| Password Generator | `/developer-tools/password-generator` | **Live** | Web Crypto API |
| QR Code Generator | `/developer-tools/qr-code-generator` | **Live** | `qrcode` |
| URL Encoder / Decoder | `/developer-tools/url-encoder-decoder` | Built (`planned`) | Pure TypeScript |
| Hash Generator (MD5/SHA) | `/developer-tools/hash-generator` | Built (`planned`) | Web Crypto API + Pure TS |
| UUID Generator (v4 / v7) | `/developer-tools/uuid-generator` | Built (`planned`) | Web Crypto API |
| Color Converter & Contrast | `/developer-tools/color-converter` | Built (`planned`) | Pure TypeScript |
| JSON to XML | `/developer-tools/json-to-xml` | Built (`planned`) | Pure TypeScript |
| XML to JSON | `/developer-tools/xml-to-json` | Built (`planned`) | Pure TypeScript |
| XML to CSV | `/developer-tools/xml-to-csv` | Built (`planned`) | Pure TypeScript |

## 7. Data & Spreadsheet (`/data-tools`)

| Tool | Canonical URL | Status | Library |
|---|---|---|---|
| CSV to Excel | `/data-tools/csv-to-excel` | **Live** | `PapaParse` + SheetJS (`xlsx`) |
| Excel to CSV | `/data-tools/excel-to-csv` | **Live** | SheetJS (`xlsx`) + `jszip` |
| Split CSV | `/data-tools/split-csv` | **Live** | `PapaParse` + `jszip` |
| Split Excel | `/data-tools/split-excel` | Built (`planned`) | SheetJS (`xlsx`) + `jszip` |
| Excel to PDF | — | **Deferred** | Deferred to later release (complex browser pagination) |

## Permanently Excluded / Disallowed
- Social-media video downloaders (`/video-downloader`, `/youtube-downloader`, `/tiktok-downloader`, `/instagram-downloader`, etc.) → HTTP `410 Gone`.
- AI writing / image generator tools, temp mail, URL shorteners, and password crackers → Excluded.
