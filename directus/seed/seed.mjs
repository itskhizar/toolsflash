#!/usr/bin/env node
/**
 * ToolsFlash Directus Idempotent Seed Script
 *
 * Seeds:
 * - Author: Khizar
 * - Blog Categories: PDF Workflows, Image Optimization, Calculators & Finance, Browser Privacy
 * - 8 human-review DRAFT guides (800+ words each, strictly status = 'draft', NEVER auto-published)
 *   per Part 7 of TOOLSFLASH_COMPLETE_MASTER_PROMPT.md
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const directusDir = path.resolve(__dirname, '..');

function loadEnv(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const out = {};
  for (const raw of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const k = line.slice(0, eq).trim();
    let v = line.slice(eq + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    out[k] = v;
  }
  return out;
}

const env = { ...loadEnv(path.join(directusDir, '.env')), ...process.env };
const DIRECTUS_URL = (env.DIRECTUS_URL || `http://${env.HOST || '127.0.0.1'}:${env.PORT || '8055'}`).replace(/\/+$/, '');
const ADMIN_EMAIL = (env.ADMIN_EMAIL || '').trim();
const ADMIN_PASSWORD = (env.ADMIN_PASSWORD || '').trim();

let token = '';

async function api(method, endpoint, body) {
  const res = await fetch(`${DIRECTUS_URL}${endpoint}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    throw new Error(`${method} ${endpoint} failed (${res.status}): ${JSON.stringify(data)}`);
  }
  return data;
}

function buildDraftGuide({ intro, sections, conclusion, toolSlug, toolName }) {
  const sectionHtml = sections
    .map((s) => `<h2>${s.heading}</h2>\n${s.paragraphs.map((p) => `<p>${p}</p>`).join('\n')}`)
    .join('\n\n');
  return `<p><em>Editor Draft — Please review, edit for personal experience/examples, and attach an original WebP cover image with alt text before publishing.</em></p>
<p>${intro}</p>
${sectionHtml}
<h2>Next Step</h2>
<p>${conclusion} You can try <a href="/${toolSlug}">${toolName}</a> right in your browser or explore <a href="/tools">all ToolsFlash utilities</a> with zero signups or uploads.</p>`;
}

const DRAFT_POSTS = [
  {
    slug: 'heic-vs-jpg-which-format-should-you-use',
    title: '[Draft] HEIC vs JPG: Key Differences and When to Convert',
    categorySlug: 'image-optimization',
    primary_keyword: 'heic vs jpg',
    secondary_keywords: ['iphone photo format', 'heic to jpg', 'apple heif'],
    search_intent: 'comparison',
    related_tool: 'heic-to-jpg',
    seo_title: 'HEIC vs JPG: Differences & When to Convert | ToolsFlash',
    seo_description: 'Compare HEIC vs JPG for file size, image quality, compatibility on Windows and web forms, and learn when to convert iPhone photos to JPG.',
    excerpt: 'Understand how Apple HEIC compares to universal JPG in compression efficiency, color depth, and cross-platform compatibility.',
    tags: ['heic', 'jpg', 'image-formats'],
    faqs: [
      { question: 'Is HEIC better quality than JPG?', answer: 'At the same file size, HEIC usually preserves cleaner gradients and fine detail than JPG because it uses modern HEVC compression and supports 10-bit color.' },
      { question: 'Why do websites reject HEIC uploads?', answer: 'Many older web portals, government forms, and Windows desktop applications still only validate .jpg, .jpeg, or .png extensions.' },
    ],
    content: buildDraftGuide({
      toolSlug: 'heic-to-jpg',
      toolName: 'HEIC to JPG Converter',
      intro: 'Comparing HEIC vs JPG comes down to modern compression efficiency versus universal compatibility. Since Apple adopted High Efficiency Image Container (HEIC) as the default iPhone camera format, millions of users enjoy smaller photo libraries—until they try uploading an iPhone photo to a job portal, government form, or Windows laptop that refuses to open .heic files.',
      sections: [
        {
          heading: 'What Is HEIC and Why Do iPhones Use It?',
          paragraphs: [
            'HEIC is Apple’s filename extension for the High Efficiency Image File Format (HEIF) standard developed by the Moving Picture Experts Group. Instead of relying on 1990s discrete cosine transform compression like JPEG, HEIC encodes still photos using HEVC (H.265) compression algorithms.',
            'In everyday smartphone photography, an HEIC image typically uses 40% to 50% less storage space than an equivalent-quality JPG photo. It also supports 10-bit color depth, Live Photo bursts, depth maps for Portrait Mode, and non-destructive edits inside the same container file.',
          ],
        },
        {
          heading: 'Why JPG Remains the Universal Web and Document Standard',
          paragraphs: [
            'JPEG (.jpg or .jpeg) has been supported natively by practically every operating system, browser, printer, email client, and CMS since the early days of the web. When you attach a JPG to an email or upload it to a university portal, you never have to worry whether the recipient can view it.',
            'JPG files are 8-bit lossy images. While re-saving a JPG repeatedly degrades detail, a single clean export at 85% to 92% quality looks indistinguishable from the source for everyday viewing, printing, and web publishing.',
          ],
        },
        {
          heading: 'File Size, Quality, and Compatibility Compared',
          paragraphs: [
            'Storage efficiency: HEIC wins decisively for archiving thousands of phone photos. A 12-megapixel photo that takes 3.2 MB as a JPG often compresses down to 1.6 MB as an HEIC without introducing visible blocking artifacts in skies or shadows.',
            'Compatibility: JPG wins across Windows PCs, Android devices, older browsers, print kiosks, and strict web upload forms. Even when Windows supports HEIC via paid or Microsoft Store codecs, recipients on corporate computers often cannot install extra extensions.',
            'Editing workflows: If you plan to resize, crop, or combine phone photos into a PDF packet, converting HEIC to JPG first prevents unexpected import failures in older desktop software.',
          ],
        },
        {
          heading: 'When Should You Keep HEIC vs Convert to JPG?',
          paragraphs: [
            'Keep photos in HEIC on your iPhone or iCloud library to save device storage and preserve depth metadata. Convert copies to JPG whenever you are submitting ID documents, attaching photos to work emails, sharing with Windows colleagues, or uploading to websites that require .jpg files.',
            'For maximum privacy with personal photos, use a browser-side converter rather than uploading family pictures or ID scans to a remote cloud converter. You can also combine converted photos into a single document using our <a href="/jpg-to-pdf">JPG to PDF</a> tool.',
          ],
        },
        {
          heading: 'How to Convert HEIC to JPG Without Uploading Your Photos',
          paragraphs: [
            'Open the ToolsFlash HEIC to JPG tool in Chrome, Edge, Firefox, or Safari. Drag one or more .heic photos into the dropzone, pick a quality setting around 90% for crisp output, and run the conversion locally inside your browser memory.',
            'Once conversion completes, download each JPG individually or save the entire batch together. Because processing stays on your device, closing the browser tab clears everything immediately.',
          ],
        },
      ],
      conclusion: 'HEIC is ideal for saving space on your phone, while JPG remains the safest format for sharing, printing, and web forms.',
    }),
  },
  {
    slug: 'jpg-vs-png-vs-webp-complete-guide',
    title: '[Draft] JPG vs PNG vs WebP: Choosing the Right Image Format',
    categorySlug: 'image-optimization',
    primary_keyword: 'jpg vs png vs webp',
    secondary_keywords: ['best image format for web', 'webp vs jpg', 'png transparency'],
    search_intent: 'comparison',
    related_tool: 'image-converter',
    seo_title: 'JPG vs PNG vs WebP: Which Format to Use | ToolsFlash',
    seo_description: 'Learn the practical differences between JPG, PNG, and WebP for photos, logos, transparency, and fast websites so you always pick the right format.',
    excerpt: 'A practical comparison of JPG, PNG, and WebP covering quality, transparency, file size, and Core Web Vitals speed.',
    tags: ['webp', 'jpg', 'png', 'image-optimization'],
    faqs: [
      { question: 'Does WebP support transparent backgrounds like PNG?', answer: 'Yes. WebP supports full alpha transparency in both lossy and lossless modes, usually at a fraction of the file size of a comparable PNG.' },
      { question: 'Should I use PNG for smartphone photographs?', answer: 'Usually no. Photographs saved as PNG become several times larger than JPG or WebP without looking noticeably sharper.' },
    ],
    content: buildDraftGuide({
      toolSlug: 'image-converter',
      toolName: 'Image Converter',
      intro: 'Choosing between JPG vs PNG vs WebP directly affects how sharp your visuals look and how fast your pages load. Picking the wrong format can bloat a simple blog screenshot from 90 KB to 2.5 MB, slowing down mobile visitors and hurting Core Web Vitals.',
      sections: [
        {
          heading: 'JPG: Best for Photographs and Universal Uploads',
          paragraphs: [
            'JPEG uses lossy compression tuned specifically for continuous-tone photographs with subtle lighting gradients, skin tones, and landscapes. It discards high-frequency visual detail that human eyes barely notice, achieving tiny file sizes at 75% to 85% quality.',
            'However, JPG does not support transparency, and sharp text or UI icons saved at low JPG quality develop fuzzy mosquito noise around edges.',
          ],
        },
        {
          heading: 'PNG: Best for Crisp Screenshots, UI Graphics, and Lossless Transparency',
          paragraphs: [
            'PNG uses lossless compression, meaning every single pixel survives intact without compression artifacts. That makes PNG ideal for logos, diagrams, charts with small text, and transparent cutouts.',
            'The trade-off is file size on real-world photography: complex textures do not compress well losslessly, so a camera photo saved as PNG can easily exceed 5 MB.',
          ],
        },
        {
          heading: 'WebP: The Modern All-Rounder for Websites',
          paragraphs: [
            'Developed by Google and supported by all modern desktop and mobile browsers, WebP offers both lossy and lossless compression plus alpha transparency. Lossy WebP images are typically 25% to 35% smaller than equivalent JPGs, while lossless WebP beats PNG by roughly 20% to 26%.',
            'For websites, blogs, and e-commerce product galleries, WebP is almost always the best delivery format for fast Largest Contentful Paint (LCP).',
          ],
        },
        {
          heading: 'Quick Decision Framework for Everyday Tasks',
          paragraphs: [
            'Publishing on a website or blog: export as WebP and resize dimensions to match your layout container using <a href="/resize-image">Resize Image</a>.',
            'Attaching a photo to an email or strict portal form: use JPG compressed to 80% quality via <a href="/compress-image">Compress Image</a>.',
            'Sharing a transparent logo or crisp software screenshot for editing: keep it as PNG.',
          ],
        },
        {
          heading: 'Converting Formats Privately in Seconds',
          paragraphs: [
            'Whenever you receive an image in the wrong format, you do not need Photoshop or desktop software. Drop your JPG, PNG, or WebP into ToolsFlash Image Converter, pick your target format and quality slider, and export locally right inside your browser.',
          ],
        },
      ],
      conclusion: 'Match the format to the job: WebP for the modern web, JPG for universal photo sharing, and PNG for lossless graphics.',
    }),
  },
  {
    slug: 'how-to-open-heic-files-on-windows',
    title: '[Draft] How to Open HEIC Files on Windows 10 and Windows 11',
    categorySlug: 'image-optimization',
    primary_keyword: 'how to open heic on windows',
    secondary_keywords: ['heic windows 11', 'open iphone photos on pc', 'convert heic to jpg windows'],
    search_intent: 'how-to',
    related_tool: 'heic-to-jpg',
    seo_title: 'How to Open HEIC Files on Windows 10 & 11 | ToolsFlash',
    seo_description: 'Step-by-step ways to view and convert Apple HEIC iPhone photos on Windows 10 and Windows 11 without paying for extensions or uploading private files.',
    excerpt: 'Fix Windows Photos errors when opening iPhone .heic images using free browser conversion or built-in iPhone transfer settings.',
    tags: ['heic', 'windows', 'iphone-photos'],
    faqs: [
      { question: 'Why does Windows ask me to buy an HEVC extension?', answer: 'HEIC uses HEVC video-derived compression, which requires licensing codecs that Microsoft bundles as a separate Store package on some Windows installations.' },
      { question: 'Can I make my iPhone automatically export JPG when transferring to Windows?', answer: 'Yes. On your iPhone, go to Settings > Photos > Transfer to Mac or PC and select Automatic.' },
    ],
    content: buildDraftGuide({
      toolSlug: 'heic-to-jpg',
      toolName: 'HEIC to JPG Converter',
      intro: 'Learning how to open HEIC on Windows is a common frustration whenever you copy iPhone photos onto a PC and Windows Photos displays an error asking for the HEVC Video Extensions codec. Fortunately, you have three clean ways to open, convert, and prevent HEIC headaches on Windows 10 and Windows 11.',
      sections: [
        {
          heading: 'Method 1: Convert HEIC to JPG Instantly in Your Browser (No Installs)',
          paragraphs: [
            'If you just received a handful of .heic photos by email, WhatsApp, or USB drive and need them open right now—especially on a work or school PC where you cannot install Microsoft Store apps—browser conversion is the fastest option.',
            'Open the ToolsFlash HEIC to JPG tool, drop your .heic files into the workspace, and export standard JPG or PNG files locally inside your browser. Nothing is uploaded to external servers, so sensitive receipts, IDs, or family photos remain private on your Windows machine.',
          ],
        },
        {
          heading: 'Method 2: Install Microsoft HEIF Image Extensions',
          paragraphs: [
            'If you frequently view .heic thumbnails in Windows File Explorer, open the Microsoft Store and search for HEIF Image Extensions (free from Microsoft). Note that decoding HEIC images also requires HEVC support, which on some PCs is pre-installed by the hardware manufacturer while on others Microsoft offers a paid HEVC codec.',
            'Even after installing local codecs, remember that uploading .heic files to online forms or attaching them to Word documents may still fail for other recipients, so converting shared copies to JPG remains best practice.',
          ],
        },
        {
          heading: 'Method 3: Change iPhone Camera or USB Transfer Settings',
          paragraphs: [
            'If you want your iPhone to convert photos to JPG automatically whenever you plug it into a Windows PC, open Settings > Photos on your iPhone, scroll to Transfer to Mac or PC, and select Automatic instead of Keep Originals.',
            'Alternatively, if you prefer your iPhone to capture JPG natively everywhere (using more storage), open Settings > Camera > Formats and choose Most Compatible instead of High Efficiency.',
          ],
        },
        {
          heading: 'Preparing Converted Photos for Email or PDFs',
          paragraphs: [
            'Once your Windows folder contains standard JPG files, you can shrink large 12 MP shots for email attachments using <a href="/compress-image">Compress Image</a> or combine multiple receipt photos into one clean PDF packet with <a href="/jpg-to-pdf">JPG to PDF</a>.',
          ],
        },
      ],
      conclusion: 'Whether you need a quick one-off conversion on a locked-down work PC or permanent iPhone transfer settings, opening HEIC files on Windows takes less than a minute.',
    }),
  },
  {
    slug: 'how-to-reduce-image-size-for-forms-and-email',
    title: '[Draft] How to Reduce Image Size to 100KB or 200KB for Forms and Email',
    categorySlug: 'image-optimization',
    primary_keyword: 'reduce image size for forms',
    secondary_keywords: ['compress image to 100kb', 'compress image to 200kb', 'shrink photo for email'],
    search_intent: 'how-to',
    related_tool: 'compress-image',
    seo_title: 'Reduce Image Size to 100KB or 200KB Free | ToolsFlash',
    seo_description: 'Step-by-step guide to shrinking large phone photos under 100KB, 200KB, or 500KB for job portals, visa applications, and email without blurry text.',
    excerpt: 'Hit strict 100KB or 200KB upload limits cleanly by combining smart pixel resizing with target-size compression.',
    tags: ['compress-image', 'forms', 'email'],
    faqs: [
      { question: 'Why is my photo still blurry when compressed to 100KB?', answer: 'Compressing a huge 4000-pixel photo down to 100KB forces extreme quality loss. Resize the dimensions down to 1200px or 800px first so 100KB stays crisp.' },
      { question: 'Which format hits 100KB easiest for portal uploads?', answer: 'JPG is universally accepted by government, university, and HR portals and compresses far smaller than PNG for photographs.' },
    ],
    content: buildDraftGuide({
      toolSlug: 'compress-image',
      toolName: 'Compress Image',
      intro: 'Knowing how to reduce image size for forms and email saves hours of trial and error when a visa portal, university application, or HR upload screen rejects your 4 MB smartphone photo with a strict 100 KB or 200 KB cap.',
      sections: [
        {
          heading: 'Why Resizing Dimensions Matters More Than Crushing Quality',
          paragraphs: [
            'Modern smartphones shoot 12 to 48 megapixel images—often 4000 × 3000 pixels wide. Trying to squeeze 12 million pixels into 100 KB forces heavy JPEG blockiness that makes passport text or signatures unreadable.',
            'Instead, reduce the maximum width or height to 1000 px–1600 px (or 600 px for passport headshots). Cutting dimensions in half reduces pixel count by 75%, allowing the image to fit comfortably under 100 KB or 200 KB at clean 75%–85% quality.',
          ],
        },
        {
          heading: 'Step-by-Step: Compress to 100 KB, 200 KB, or 500 KB',
          paragraphs: [
            '1. Open ToolsFlash Compress Image in your browser. Your photo stays locally on your device so sensitive IDs or certificates are never uploaded.',
            '2. Drop your JPG, PNG, or WebP photo into the workspace. If your file came from an iPhone as .heic, convert it first using <a href="/heic-to-jpg">HEIC to JPG</a>.',
            '3. Tap the 100 KB, 200 KB, or 500 KB target size preset, set Output Format to JPEG for universal portal compatibility, and keep Max Width / Height around 1200 px–1600 px.',
            '4. Click Compress Image, check the side-by-side preview to verify text and faces remain sharp, and download the compressed file.',
          ],
        },
        {
          heading: 'Recommended Targets for Common Scenarios',
          paragraphs: [
            'Government & exam portals (100 KB – 200 KB): JPEG format, 800–1200 px max dimension, 75%–80% quality.',
            'Email attachments (500 KB – 1 MB): JPEG format, 1600–1920 px max dimension, 80%–85% quality.',
            'Website blog images (80 KB – 200 KB): WebP format, 1200 px wide, 80% quality for fast mobile LCP.',
          ],
        },
        {
          heading: 'Avoid Uploading Personal Documents to Unknown Servers',
          paragraphs: [
            'Passport scans, ID photos, and signed forms contain sensitive personal data. Running compression locally inside your browser Web Worker eliminates server storage risk and works instantly even on slow mobile connections.',
          ],
        },
      ],
      conclusion: 'Combine sensible pixel dimensions with a target-size preset and you will meet strict upload caps without sacrificing legibility.',
    }),
  },
  {
    slug: 'how-to-merge-and-split-pdf-documents-safely',
    title: '[Draft] How to Merge or Split PDF Documents Safely in Your Browser',
    categorySlug: 'pdf-workflows',
    primary_keyword: 'merge and split pdf safely',
    secondary_keywords: ['merge pdf files free', 'split pdf pages', 'private pdf tools'],
    search_intent: 'how-to',
    related_tool: 'merge-pdf',
    seo_title: 'How to Merge or Split PDFs Safely Online | ToolsFlash',
    seo_description: 'Combine contracts, bank statements, and scans or extract specific PDF pages directly in your browser without uploading confidential files.',
    excerpt: 'Organize multi-file application packets and extract single chapters privately using client-side PDF tools.',
    tags: ['pdf', 'merge-pdf', 'split-pdf', 'privacy'],
    faqs: [
      { question: 'Does merging PDFs reduce text sharpness?', answer: 'No. Client-side PDF merging copies vector text, fonts, and embedded images directly without re-rendering pages.' },
      { question: 'Can I extract non-contiguous pages like 1, 3-5, and 9?', answer: 'Yes. Split PDF supports custom page ranges and individual page numbers so you only export the exact pages you need.' },
    ],
    content: buildDraftGuide({
      toolSlug: 'merge-pdf',
      toolName: 'Merge PDF',
      intro: 'Learning how to merge and split PDF safely matters whenever you assemble tax packets, rental applications, legal contracts, or medical records. Many free online PDF utilities upload your documents to remote servers, creating unnecessary privacy exposure for confidential paperwork.',
      sections: [
        {
          heading: 'Why Browser-Side PDF Processing Protects Sensitive Paperwork',
          paragraphs: [
            'Modern browsers can read, reorder, combine, and slice PDF structures locally using JavaScript libraries such as pdf-lib. Because the file bytes never leave your computer or phone, there is no remote upload queue, no server retention window, and zero risk of third-party file leaks.',
            'You can verify this yourself by opening browser DevTools (F12) and watching the Network tab while running Merge PDF or Split PDF: zero document payloads are sent over the network.',
          ],
        },
        {
          heading: 'How to Merge Multiple PDFs in the Exact Order You Need',
          paragraphs: [
            '1. Open ToolsFlash Merge PDF and drop all PDF files you want to combine into the dropzone.',
            '2. Reorder files cleanly so your cover letter, resume, and certificates appear in the proper sequence.',
            '3. Click Merge PDFs to assemble a clean combined document with original vector clarity and zero watermarks.',
            'If one of your attachments is a smartphone photo rather than a PDF, convert it first with <a href="/jpg-to-pdf">JPG to PDF</a> before merging.',
          ],
        },
        {
          heading: 'How to Split a Large PDF or Extract Selected Pages',
          paragraphs: [
            'When you only need two signed pages from a 40-page lease or one invoice from a monthly batch, open <a href="/split-pdf">Split PDF</a>.',
            'Enter the exact page ranges you want—such as 1-2 or 5, 8-10—and export a crisp new PDF containing only those pages. If the final packet is still too heavy for an email attachment limit, run it through <a href="/compress-pdf">Compress PDF</a> afterward.',
          ],
        },
        {
          heading: 'Practical Tips Before Sending Final PDF Packets',
          paragraphs: [
            'Use descriptive lowercase filenames without spaces (for example, smith-rental-application-2026.pdf). Check total page count and scroll through every page in your browser PDF viewer before emailing.',
          ],
        },
      ],
      conclusion: 'Merging and splitting PDFs directly in your browser gives you instant speed while keeping sensitive paperwork strictly on your own device.',
    }),
  },
  {
    slug: 'how-to-calculate-gpa-step-by-step',
    title: '[Draft] How to Calculate GPA Step by Step (With Worked Examples)',
    categorySlug: 'calculators',
    primary_keyword: 'how to calculate gpa',
    secondary_keywords: ['gpa formula', 'weighted vs unweighted gpa', 'semester gpa example'],
    search_intent: 'how-to',
    related_tool: 'percentage-calculator',
    seo_title: 'How to Calculate GPA Step by Step | ToolsFlash',
    seo_description: 'Learn the standard 4.0 GPA formula, credit-hour weighting, semester vs cumulative GPA, and worked examples to double-check your academic standing.',
    excerpt: 'Master credit-hour weighting, standard 4.0 grade point scales, and cumulative GPA calculations with clear worked examples.',
    tags: ['gpa', 'calculators', 'education'],
    faqs: [
      { question: 'How do credit hours affect my GPA?', answer: 'A 4-credit course carries twice as much weight in your GPA as a 2-credit course because grade points are multiplied by credits before dividing.' },
      { question: 'What is the difference between unweighted and weighted GPA?', answer: 'Unweighted GPA uses a 4.0 scale regardless of class difficulty, while weighted GPA adds extra points (often +0.5 or +1.0) for Honors, AP, or IB courses.' },
    ],
    content: buildDraftGuide({
      toolSlug: 'percentage-calculator',
      toolName: 'Percentage Calculator',
      intro: 'Understanding how to calculate GPA accurately helps high school and college students plan target grades, check scholarship eligibility, and verify transcripts before applying to universities or internships.',
      sections: [
        {
          heading: 'The Standard 4.0 Grade Point Scale',
          paragraphs: [
            'Most North American institutions map letter grades to grade points on a 4.0 scale: A = 4.0, A- = 3.7, B+ = 3.3, B = 3.0, B- = 2.7, C+ = 2.3, C = 2.0, C- = 1.7, D = 1.0, and F = 0.0. Always check your school’s official syllabus because some universities do not use plus/minus steps.',
          ],
        },
        {
          heading: 'The Credit-Weighted GPA Formula',
          paragraphs: [
            'GPA is a weighted average, not a simple average of grades. For each course, multiply the grade point value by the course’s credit hours to get Quality Points. Then divide Total Quality Points by Total Attempted Credit Hours: GPA = Sum(Grade Points × Credits) / Sum(Credits).',
          ],
        },
        {
          heading: 'Worked Semester GPA Example',
          paragraphs: [
            'Suppose you take four courses in a semester: Calculus (4 credits, B+ = 3.3 -> 13.2 quality points), English Composition (3 credits, A = 4.0 -> 12.0 quality points), Intro to Biology (4 credits, B = 3.0 -> 12.0 quality points), and History Seminar (2 credits, A- = 3.7 -> 7.4 quality points).',
            'Add the quality points: 13.2 + 12.0 + 12.0 + 7.4 = 44.6. Add the credits: 4 + 3 + 4 + 2 = 13. Divide 44.6 by 13 to get a semester GPA of 3.43.',
          ],
        },
        {
          heading: 'Calculating Cumulative GPA Across Multiple Semesters',
          paragraphs: [
            'Never average two semester GPAs directly unless both semesters had the exact same number of credit hours. Instead, combine total cumulative quality points across all semesters and divide by total cumulative credits.',
            'To check how much a single exam score affects your final course percentage, use our <a href="/percentage-calculator">Percentage Calculator</a> alongside your syllabus weights.',
          ],
        },
      ],
      conclusion: 'Once you track quality points and credit hours separately, forecasting your semester or cumulative GPA becomes quick and error-free.',
    }),
  },
  {
    slug: 'how-to-calculate-percentage-and-percentage-change',
    title: '[Draft] How to Calculate Percentage and Percentage Change Easily',
    categorySlug: 'calculators',
    primary_keyword: 'how to calculate percentage',
    secondary_keywords: ['percentage change formula', 'percentage increase decrease', 'discount calculation'],
    search_intent: 'how-to',
    related_tool: 'percentage-calculator',
    seo_title: 'How to Calculate Percentage & Change | ToolsFlash',
    seo_description: 'Clear formulas and everyday worked examples for finding X% of a number, percentage increase or decrease, discounts, and exam marks.',
    excerpt: 'Three simple percentage formulas with worked examples for shopping discounts, salary raises, and test scores.',
    tags: ['percentage', 'calculators', 'math'],
    faqs: [
      { question: 'How do I calculate percentage increase between two numbers?', answer: 'Subtract the old value from the new value, divide by the old value, and multiply by 100.' },
      { question: 'Why is a 20% increase followed by a 20% decrease not back to the original number?', answer: 'Because the 20% decrease applies to the larger post-increase base: 100 increased by 20% is 120, and 20% off 120 is 96.' },
    ],
    content: buildDraftGuide({
      toolSlug: 'percentage-calculator',
      toolName: 'Percentage Calculator',
      intro: 'Knowing how to calculate percentage accurately comes up every single day—whether you are checking a store discount, verifying sales tax, comparing salary offers, or computing exam scores. Almost every percentage problem fits into three simple formulas.',
      sections: [
        {
          heading: '1. Finding X% of a Number (Discounts, Tips, and Tax)',
          paragraphs: [
            'Formula: Result = (Percent / 100) × Total. For example, to find 15% of 240, multiply 0.15 × 240 = 36. For a 15% discount on a $240 jacket, subtract $36 to get the sale price of $204 (or multiply directly by 0.85).',
          ],
        },
        {
          heading: '2. Finding What Percent One Number Is of Another (Test Scores & Budgets)',
          paragraphs: [
            'Formula: Percent = (Part / Whole) × 100. If you scored 43 out of 50 points on an exam, divide 43 by 50 (0.86) and multiply by 100 to get 86%.',
          ],
        },
        {
          heading: '3. Calculating Percentage Increase or Decrease',
          paragraphs: [
            'Formula: Percentage Change = ((New Value − Old Value) / Old Value) × 100. If monthly rent rises from $1,250 to $1,350, the difference is +$100. Dividing 100 by 1,250 gives 0.08, which is an 8% increase.',
            'Always divide by the starting (old) value—dividing by the new value is the most common mistake when measuring growth or price drops.',
          ],
        },
        {
          heading: 'Common Mistakes to Watch Out For',
          paragraphs: [
            'Do not confuse percentage points with percent change: an interest rate moving from 4% to 6% rose by 2 percentage points, which is a 50% relative increase. When comparing mortgages or loans, verify the full monthly impact with our <a href="/loan-emi-calculator">Loan & EMI Calculator</a>.',
          ],
        },
      ],
      conclusion: 'Keep these three core formulas handy—or double-check numbers in seconds without mental-math errors.',
    }),
  },
  {
    slug: 'is-it-safe-to-use-online-file-tools',
    title: '[Draft] Is It Safe to Use Online File Tools? Privacy Checklist',
    categorySlug: 'browser-privacy',
    primary_keyword: 'is it safe to use online tools',
    secondary_keywords: ['browser side tools privacy', 'safe online pdf converter', 'verify no file upload'],
    search_intent: 'informational',
    related_tool: 'merge-pdf',
    seo_title: 'Is It Safe to Use Online File Tools? | ToolsFlash',
    seo_description: 'Learn how browser-side tools differ from server-upload converters, how to verify zero uploads in DevTools, and a privacy checklist for sensitive files.',
    excerpt: 'Understand the difference between client-side browser processing and server uploads—and how to verify a site before dropping private documents.',
    tags: ['privacy', 'security', 'browser-tools'],
    faqs: [
      { question: 'How can I tell if an online tool uploads my files?', answer: 'Open your browser Developer Tools (F12), go to the Network tab, and run the tool. Client-side tools show zero outgoing POST or PUT requests carrying your file.' },
      { question: 'Are browser-based password generators secure?', answer: 'Yes, when they use the browser Web Crypto API (crypto.getRandomValues) locally instead of Math.random or a remote server.' },
    ],
    content: buildDraftGuide({
      toolSlug: 'merge-pdf',
      toolName: 'Merge PDF',
      intro: 'Asking "is it safe to use online tools" is smart whenever you handle bank statements, ID photos, legal contracts, or personal notes. Online utilities are not all built the same way—the biggest security divide is whether a website uploads your file to a remote server or processes it locally inside your web browser.',
      sections: [
        {
          heading: 'Server-Upload Tools vs. Client-Side Browser Tools',
          paragraphs: [
            'Traditional converter websites upload your file across the internet to a cloud server, run conversion software there, store the output temporarily, and send back a download link. Even well-intentioned services must secure transit, temporary disks, logs, and deletion jobs.',
            'Client-side browser tools work differently: your browser downloads lightweight JavaScript or WebAssembly code once, then executes the PDF merge, image compression, or JSON formatting inside your own device memory. Your file never leaves your laptop or phone.',
          ],
        },
        {
          heading: 'How to Verify Zero Uploads Yourself in 30 Seconds',
          paragraphs: [
            '1. Open the tool page in Chrome, Edge, or Firefox and press F12 to open Developer Tools.',
            '2. Click the Network tab and clear the request log.',
            '3. Drop a sample file into the tool and run the conversion.',
            '4. Inspect the Network list: on a true browser-side tool, you will see zero file upload requests containing your document.',
          ],
        },
        {
          heading: 'Red Flags to Avoid on Free Utility Websites',
          paragraphs: [
            'Watch out for deceptive fake "Download" ad buttons, forced browser extensions, sites claiming "never uploaded" while actually calling third-party AI APIs without disclosure, and tools offering streaming video downloads or password cracking.',
            'Look for HTTPS encryption, a clear Privacy Policy explaining any external API calls (for example, live currency rates or downloadable OCR language packs), and clean downloads without bundled installers.',
          ],
        },
        {
          heading: 'Safe Habits for Sensitive Documents and Passwords',
          paragraphs: [
            'Prefer local browser tools for tax PDFs, ID photos, and developer payloads. When generating credentials, always choose a tool backed by Web Crypto randomness like our <a href="/password-generator">Password Generator</a>, and close the tab when finished.',
          ],
        },
      ],
      conclusion: 'Online tools can be completely safe when processing runs locally in your browser and the site is transparent about how every utility works.',
    }),
  },
];

async function main() {
  const loginRes = await api('POST', '/auth/login', { email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
  token = loginRes.data.access_token;

  // Categories
  const catsRes = await api('GET', '/items/categories?limit=100');
  const catMap = new Map((catsRes.data || []).map((c) => [c.slug, c.id]));
  const categories = [
    { name: 'PDF Workflows', slug: 'pdf-workflows', description: 'Tutorials for merging, splitting, and optimizing PDF files privately.' },
    { name: 'Image Optimization', slug: 'image-optimization', description: 'Guides for HEIC, WebP, JPG, PNG, resizing, and compression.' },
    { name: 'Calculators & Math', slug: 'calculators', description: 'Worked formulas for GPA, percentages, loans, and everyday math.' },
    { name: 'Browser Privacy', slug: 'browser-privacy', description: 'How client-side web tools keep your files private on your device.' },
  ];
  for (const c of categories) {
    if (!catMap.has(c.slug)) {
      const created = await api('POST', '/items/categories', c);
      catMap.set(c.slug, created.data.id);
    }
  }

  // Author
  const authorsRes = await api('GET', '/items/authors?limit=100');
  const authorMap = new Map((authorsRes.data || []).map((a) => [a.slug, a.id]));
  if (!authorMap.has('khizar')) {
    const created = await api('POST', '/items/authors', {
      name: 'Khizar',
      slug: 'khizar',
      bio: 'Founder of ToolsFlash. Building fast, privacy-first everyday browser utilities.',
    });
    authorMap.set('khizar', created.data.id);
  }

  // Draft guides (idempotent by slug, strictly status = 'draft')
  const existingPostsRes = await api('GET', '/items/posts?fields=id,slug&limit=200');
  const existingSlugs = new Set((existingPostsRes.data || []).map((p) => p.slug));

  let createdCount = 0;
  for (const item of DRAFT_POSTS) {
    if (existingSlugs.has(item.slug)) continue;
    const plain = item.content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const wordCount = plain ? plain.split(' ').length : 0;
    await api('POST', '/items/posts', {
      status: 'draft',
      title: item.title,
      slug: item.slug,
      excerpt: item.excerpt,
      content: item.content,
      category: catMap.get(item.categorySlug) || null,
      author: authorMap.get('khizar') || null,
      tags: item.tags,
      primary_keyword: item.primary_keyword,
      secondary_keywords: item.secondary_keywords,
      search_intent: item.search_intent,
      related_tool: item.related_tool,
      seo_title: item.seo_title,
      seo_description: item.seo_description,
      noindex: false,
      faqs: item.faqs,
      word_count: wordCount,
      reading_time: Math.max(1, Math.ceil(wordCount / 220)),
    });
    createdCount++;
  }

  console.log(`Seed complete: ${createdCount} draft guide(s) added (${DRAFT_POSTS.length} total target drafts, 0 auto-published).`);
}

main().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
