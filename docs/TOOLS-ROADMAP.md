# ToolsFlash Tools Roadmap & Status

Every published tool runs locally inside the visitor's browser (with transparent disclosures on the two utilities that fetch public reference data: Currency Converter exchange rates and Tesseract OCR language files). Unfinished or policy-risky tools are never published.

## Live & Tested Tools

### PDF Tools (`/pdf-tools`)
| Tool | Route | Status | Primary Keyword | Library / Engine | Test Notes |
|---|---|---|---|---|---|
| Merge PDF | `/merge-pdf` | Live | merge pdf | `pdf-lib` | Unit tested in Vitest + real multi-PDF merge verified |
| Split PDF | `/split-pdf` | Live | split pdf | `pdf-lib` | Unit tested in Vitest + page range extraction verified |
| Compress PDF | `/compress-pdf` | Live | compress pdf | `pdf-lib` + `pdfjs-dist` + Canvas | Unit tested lossless mode + raster presets verified |
| JPG to PDF | `/jpg-to-pdf` | Live | jpg to pdf | `pdf-lib` | Unit tested + multi-image ordering verified |
| PDF to JPG | `/pdf-to-jpg` | Live | pdf to jpg | `pdfjs-dist` + Canvas + `jszip` | Lazy-loaded PDF.js worker + ZIP export verified |
| PDF to Word | `/pdf-to-word` | Live | pdf to word | `pdfjs-dist` + `docx` | Unit tested `.docx` builder; clearly discloses text-based PDF focus (complex layouts deferred to Gotenberg) |
| Word to PDF | `/word-to-pdf` | Live | word to pdf | `mammoth` + `jspdf` | Unit tested `.docx` text pagination; clearly discloses simplified layout (full Office fidelity deferred to Gotenberg) |
| Resume Builder | `/resume-builder` | Live | resume builder | `jspdf` | Unit tested PDF generation + ATS-friendly layout |
| Invoice Generator | `/invoice-generator` | Live | invoice generator | `jspdf` | Unit tested tax/subtotal math + clean PDF download |

### Image Tools (`/image-tools`)
| Tool | Route | Status | Primary Keyword | Library / Engine | Test Notes |
|---|---|---|---|---|---|
| Compress Image | `/compress-image` | Live | compress image | `browser-image-compression` | Unit tested savings math + 100KB/200KB/500KB/1MB target presets |
| Image Converter | `/image-converter` | Live | image converter | HTML5 Canvas | Supports JPG, PNG, WebP with quality control |
| Resize Image | `/resize-image` | Live | resize image | HTML5 Canvas | Unit tested aspect-ratio math + neutral pixel presets |
| HEIC to JPG | `/heic-to-jpg` | Live | heic to jpg | `heic2any` (lazy-loaded) | Lazy loads decoder only after file selection; JPG/PNG output |
| Background Remover | `/background-remover` | Live | remove background | Canvas RGBA edge-flood / global | Unit tested pixel buffer algorithm; zero server uploads |

### Text Tools (`/text-tools`)
| Tool | Route | Status | Primary Keyword | Library / Engine | Test Notes |
|---|---|---|---|---|---|
| Word Counter | `/word-counter` | Live | word counter | Pure TypeScript | Unit tested words, chars, reading/speaking time, keyword density |
| Text Case Converter | `/text-case-converter` | Live | text case converter | Pure TypeScript | Unit tested Title, Sentence, UPPER, lower, camelCase, snake_case |
| Text to PDF | `/text-to-pdf` | Live | text to pdf | `jspdf` | Unit tested pagination + font/page-size controls |
| OCR (Image to Text) | `/ocr-image-to-text` | Live | image to text ocr | `tesseract.js` (lazy-loaded) | Lazy-loaded; discloses public language pack download while keeping image local |

### Calculators (`/calculators`)
| Tool | Route | Status | Primary Keyword | Library / Engine | Test Notes |
|---|---|---|---|---|---|
| Loan & EMI Calculator | `/loan-emi-calculator` | Live | loan emi calculator | Pure TypeScript | Unit tested EMI formula, amortization schedule & CSV export |
| Percentage Calculator | `/percentage-calculator` | Live | percentage calculator | Pure TypeScript | Unit tested X% of Y, % of total, % change |
| Currency Converter | `/currency-converter` | Live | currency converter | `open.er-api.com` + offline fallback | Unit tested math; shows last-updated time & delayed-rate notice |
| BMI Calculator | `/bmi-calculator` | Live | bmi calculator | Pure TypeScript | Unit tested metric & imperial BMI with health disclaimer |
| Age Calculator | `/age-calculator` | Live | age calculator | Pure TypeScript | Unit tested exact years/months/days & next birthday |
| Unit Converter | `/unit-converter` | Live | unit converter | Pure TypeScript | Unit tested length, weight, temperature, volume, speed |

### Developer Tools (`/developer-tools`)
| Tool | Route | Status | Primary Keyword | Library / Engine | Test Notes |
|---|---|---|---|---|---|
| JSON Formatter | `/json-formatter` | Live | json formatter | Pure TypeScript | Unit tested format, validate, minify, sort keys |
| Base64 Encoder/Decoder | `/base64-encoder-decoder` | Live | base64 encode decode | UTF-8 + Web APIs | Unit tested UTF-8 round-trip & URL-safe encoding |
| Password Generator | `/password-generator` | Live | password generator | `crypto.getRandomValues` | Unit tested length, character classes, entropy |
| QR Code Generator | `/qr-code-generator` | Live | qr code generator | `qrcode` | Unit tested SVG/PNG static QR generation (URL, text, Wi-Fi, email) |

## Planned / Deferred Waves (Not Yet Published)
- **Wave 1B Image Additions**: Crop Image, Rotate/Flip Image, Watermark Image, Blur/Pixelate, Color Picker, Favicon Generator, Meme Generator, PNG to PDF dedicated hub.
- **Wave 2B PDF Additions**: Rotate PDF, Delete/Extract/Reorder Pages, Page Numbers, Watermark PDF, Protect/Unlock PDF (known password only), Sign PDF, Crop/Flatten/Metadata Editor.
- **Wave 3B Text Additions**: Remove Duplicate Lines, Sort Lines, Remove Extra Spaces, Lorem Ipsum, Text Diff, Find & Replace, Reverse Text, Slug Generator, Markdown Preview, Readability Score, Citation Generator, Random Picker.
- **Wave 4B Calculators**: Date Difference, Date Add/Subtract, GPA, CGPA to Percentage, Marks Percentage, Scientific, Fraction, Mean/Median/Mode, Ratio, Discount, Tip, Calorie/TDEE, Compound/Simple Interest, Salary/Hourly, Time Zone, Countdown/Timer/Stopwatch, Pomodoro.
- **Wave 5B Developer**: URL Encode/Decode, JWT Decoder (local only), Regex Tester, HTML/CSS/JS Minifier, Hash Generator (Web Crypto), UUID, Barcode, Meta Tag Generator, Open Graph Preview, Image to Base64, CSV/JSON Converters, Cron Explainer.
- **Wave 6 Audio & Video (Local Files Only)**: MP4 to MP3, Compress Video, Trim Video, Video to GIF, Audio Converter, Trim Audio (requires `ffmpeg.wasm` + strict size warnings; **never** URL-based downloaders).
- **Server-Side Office Fidelity (4 GB VPS upgrade)**: Full-layout Word/Excel/PowerPoint ↔ PDF conversion via a dedicated Gotenberg worker with auto-delete (see [SCALING.md](SCALING.md)).

## Permanently Retired / Disallowed Tools
- **Video Downloader** (`/video-downloader`, `/youtube-downloader`, `/tiktok-downloader`, `/instagram-downloader`, etc.): Permanently removed (returns HTTP `410 Gone`) to comply with Google Publisher Policies.
- **Temp Mail & URL Shortener** (`/temp-mail`, `/url-shortener`): Unpublished and return `410 Gone` due to abuse/reputation risk unless explicitly approved with full anti-abuse infrastructure.
- **Third-Party AI API Tools** (`/ai-image-generator`, `/voice-to-text`, `/ai-text-summarizer`): Not published; no third-party AI API keys or unverified server proxies exist in this repository.
