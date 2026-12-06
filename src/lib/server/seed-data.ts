export const INITIAL_CATEGORIES = [
  {
    name: 'PDF Guides',
    slug: 'pdf-guides',
    description: 'Step-by-step tutorials for merging, splitting, and converting PDF files safely.',
  },
  {
    name: 'Image Optimization',
    slug: 'image-optimization',
    description:
      'Tips for compressing photos, choosing modern formats like WebP, and speeding up websites.',
  },
  {
    name: 'Everyday Productivity',
    slug: 'productivity',
    description: 'Quick workflows for QR codes, clean documents, and browser-based utilities.',
  },
];

export const INITIAL_AUTHORS = [
  {
    name: 'ToolsFlash Editorial',
    bio: 'Practical guides on PDFs, image optimization, privacy-first browser tools, and web productivity.',
    avatar: '',
  },
  {
    name: 'Khizar',
    bio: 'Founder of ToolsFlash. Building fast, zero-upload browser utilities for everyday tasks.',
    avatar: '',
  },
];

export interface SeedPost {
  title: string;
  slug: string;
  excerpt: string;
  categorySlug: string;
  tags: string[];
  seo_title: string;
  seo_description: string;
  publish_date: string;
  cover_image?: string;
  content: string;
}

/**
 * 10 original SEO-ready guides (matching Section 8.4 of project_requirements.md)
 * linking directly to ToolsFlash's Phase 1 browser tools.
 */
export const INITIAL_POSTS: SeedPost[] = [
  {
    title: 'How to Merge PDF Files Safely Without Uploading Them to the Cloud',
    slug: 'how-to-merge-pdf-files-safely',
    excerpt:
      'Learn how client-side PDF merging protects sensitive contracts, bank statements, and resumes while combining files in seconds.',
    categorySlug: 'pdf-guides',
    tags: ['pdf', 'privacy', 'merge-pdf'],
    seo_title: 'How to Merge PDF Files Safely Without Uploads | ToolsFlash',
    seo_description:
      'Combine PDF files right inside your browser with zero server uploads. Step-by-step guide to merging contracts, invoices, and resumes privately.',
    publish_date: '2026-03-10T09:00:00Z',
    content: `
      <h2>Why Cloud PDF Mergers Create Unnecessary Privacy Risk</h2>
      <p>Whenever you need to combine a signed agreement, tax return, or job application packet, traditional online PDF websites ask you to upload your documents to a remote server. Even when a site promises automatic deletion, your files still traverse third-party infrastructure, temporary storage buckets, and access logs.</p>
      <p>Modern browsers are powerful enough to manipulate PDF structures locally on your own CPU using JavaScript libraries like <code>pdf-lib</code>. That means zero network transfers, faster execution, and complete ownership of your files.</p>
      <h2>Step-by-Step: Combine PDFs in Your Browser</h2>
      <ol>
        <li>Open the free <a href="/merge-pdf">ToolsFlash Merge PDF tool</a>.</li>
        <li>Drag two or more PDF files onto the workspace (or select them from your device).</li>
        <li>Verify each document’s page count and arrange files in the exact order you want using the up and down controls.</li>
        <li>Give your combined file a clear name and click <strong>Merge PDFs</strong>.</li>
      </ol>
      <h3>Does Local Merging Preserve Searchable Text?</h3>
      <p>Yes. Because pages are copied at the native PDF object level instead of being converted to images, every font, hyperlink, vector chart, and selectable text layer remains sharp and intact.</p>
      <h2>Pro Tip: Trim Extra Pages First</h2>
      <p>If one of your source documents contains blank or irrelevant pages, run it through our <a href="/split-pdf">Split PDF tool</a> first to extract only the pages you need, then merge the clean results together.</p>
    `,
  },
  {
    title: 'How to Compress Images for Email and Websites Without Losing Clarity',
    slug: 'compress-images-for-email-and-web',
    excerpt:
      'A practical guide to JPEG, PNG, and WebP compression settings so your photos stay crisp while shrinking by up to 80%.',
    categorySlug: 'image-optimization',
    tags: ['images', 'webp', 'compression', 'seo'],
    seo_title: 'Compress Images for Email & Web (JPG, PNG, WebP) | ToolsFlash',
    seo_description:
      'Shrink large smartphone photos and screenshots for email attachments and fast websites using optimal quality and WebP settings.',
    publish_date: '2026-03-16T10:00:00Z',
    content: `
      <h2>Why Photo File Sizes Balloon on Modern Devices</h2>
      <p>Today’s smartphones capture 12 MP to 48 MP photos that regularly weigh between 3 MB and 10 MB each. Sending five unoptimized photos over email quickly hits attachment caps, and uploading them directly to a blog slows down Largest Contentful Paint (LCP).</p>
      <h2>Choosing the Right Format</h2>
      <ul>
        <li><strong>WebP</strong>: Ideal for websites and modern apps—often 25% to 35% smaller than JPEG at identical visual quality.</li>
        <li><strong>JPEG</strong>: Best universal choice for email attachments, HR portals, and government forms.</li>
        <li><strong>PNG</strong>: Keep PNG for crisp UI screenshots, icons, or graphics requiring transparent backgrounds.</li>
      </ul>
      <h2>Recommended Settings for Fast Results</h2>
      <p>Open the <a href="/compress-image">ToolsFlash Compress Image tool</a> and start with <strong>80% quality</strong> and a maximum dimension of <strong>1920 px</strong>. For email attachments, setting a Target Max Size of <code>0.5 MB</code> or <code>1 MB</code> keeps files lightweight while preserving sharp text and faces.</p>
      <h3>Side-by-Side Verification</h3>
      <p>Always glance at the live before-and-after preview before downloading. Because compression runs locally inside a browser Web Worker, experimenting with 70% vs. 85% quality takes only a second.</p>
    `,
  },
  {
    title: 'Static vs. Dynamic QR Codes: Why Static QR Codes Never Expire',
    slug: 'static-vs-dynamic-qr-codes-guide',
    excerpt:
      'Avoid broken flyers and surprise paywalls by understanding how permanent static QR codes work for links, menus, and guest Wi-Fi.',
    categorySlug: 'productivity',
    tags: ['qr-code', 'wifi', 'marketing'],
    seo_title: 'Static vs Dynamic QR Codes: Never Expire | ToolsFlash',
    seo_description:
      'Understand the difference between static and dynamic QR codes, when to export SVG vs PNG, and how to create permanent Wi-Fi and URL QR codes.',
    publish_date: '2026-03-22T08:30:00Z',
    content: `
      <h2>The Hidden Trap Behind "Free Trial" QR Generators</h2>
      <p>Many online QR tools create dynamic redirect links that point to their own tracking server first. Once a 14-day trial expires, every printed flyer, business card, or tabletop menu stops working until you pay a monthly fee.</p>
      <h2>Why Static QR Codes Are Better for Most Uses</h2>
      <p>A static QR code encodes your exact website URL, email address, or Wi-Fi credentials directly inside the grid. There is no middleman server, scans happen faster, and the code remains functional forever.</p>
      <h3>PNG vs. SVG: Which Format Should You Download?</h3>
      <p>Use <strong>PNG</strong> (512 px or 1024 px) for slides, social graphics, and PDFs. Use <strong>SVG</strong> whenever sending artwork to a print shop—vector paths stay razor-sharp at any print dimension.</p>
      <h2>Create One in 10 Seconds</h2>
      <p>Try the free <a href="/qr-code-generator">ToolsFlash QR Code Generator</a> to build URL, Email, or Guest Wi-Fi QR codes right inside your browser with both PNG and SVG downloads.</p>
    `,
  },
  {
    title: 'How to Extract Specific Pages From a Large PDF Document',
    slug: 'extract-specific-pages-from-pdf',
    excerpt:
      'Pull out just the signed signature page, a single chapter, or individual invoices from a bulky PDF in seconds.',
    categorySlug: 'pdf-guides',
    tags: ['split-pdf', 'pdf', 'workflow'],
    seo_title: 'How to Extract Specific Pages From a PDF Free | ToolsFlash',
    seo_description:
      'Learn how to pull out exact page ranges or split every page of a PDF into standalone files directly in your browser.',
    publish_date: '2026-03-28T11:00:00Z',
    content: `
      <h2>When You Only Need a Few Pages</h2>
      <p>Long reports, handbooks, and monthly billing bundles often contain dozens of pages when a colleague or client only asked for two. Sending only the relevant pages makes your email easier to read and avoids oversharing unrelated information.</p>
      <h2>Extracting Custom Page Ranges</h2>
      <p>With the <a href="/split-pdf">ToolsFlash Split PDF tool</a>, drop your PDF in, check the detected page count, and enter comma-separated pages or ranges such as <code>1-3, 5, 12-14</code>. ToolsFlash copies those exact pages into a crisp new PDF locally in your browser.</p>
      <h2>Splitting Every Page Into Separate Files</h2>
      <p>Need each certificate, receipt, or worksheet as its own file? Toggle <strong>Split Every Page</strong> to create individual one-page PDFs instantly ready to download.</p>
    `,
  },
  {
    title: 'How to Turn Phone Scans and JPG Photos Into a Clean A4 PDF',
    slug: 'convert-jpg-photos-to-a4-pdf',
    excerpt:
      'Combine multi-page paper scans, receipts, and screenshots into one tidy, print-ready PDF with proper margins and orientation.',
    categorySlug: 'pdf-guides',
    tags: ['jpg-to-pdf', 'scanning', 'pdf'],
    seo_title: 'Convert JPG Photos & Scans to a Clean A4 PDF | ToolsFlash',
    seo_description:
      'Turn smartphone photos, receipts, and PNG screenshots into a single properly formatted A4 or US Letter PDF in your browser.',
    publish_date: '2026-04-02T14:00:00Z',
    content: `
      <h2>Why PDF Beats Loose Image Attachments</h2>
      <p>Sending eight separate JPG scans of a rental agreement or expense report forces the recipient to open each photo individually. Converting those images into a single PDF keeps every page in sequence and prints cleanly on standard paper.</p>
      <h2>Tips for Crisp Image-to-PDF Conversions</h2>
      <ul>
        <li>Pick <strong>A4</strong> or <strong>US Letter</strong> with <strong>Auto Orientation</strong> when mixing vertical documents and horizontal charts.</li>
        <li>Add a <strong>Small</strong> or <strong>Medium</strong> margin so printers do not clip text near page edges.</li>
        <li>If your raw photos are huge, optimize them first with <a href="/compress-image">Compress Image</a> before building the PDF.</li>
      </ul>
      <h2>Convert Privately Right Now</h2>
      <p>Open <a href="/jpg-to-pdf">ToolsFlash JPG to PDF</a>, drop your JPG, PNG, or WebP images, arrange the thumbnails, and download your finished PDF with zero server uploads.</p>
    `,
  },
  {
    title: 'How to Turn Plain Text Notes and .txt Files Into Paginated PDFs',
    slug: 'convert-plain-text-notes-to-pdf',
    excerpt:
      'Create clean, numbered multi-page PDFs from meeting notes, plain text drafts, or code logs without opening a word processor.',
    categorySlug: 'productivity',
    tags: ['text-to-pdf', 'notes', 'productivity'],
    seo_title: 'Convert Plain Text & .txt Files to PDFs | ToolsFlash',
    seo_description:
      'Transform plain text notes, drafts, and .txt files into cleanly formatted multi-page PDF documents with page numbers right in your browser.',
    publish_date: '2026-04-06T09:30:00Z',
    content: `
      <h2>Fast Document Formatting Without Heavy Apps</h2>
      <p>Plain text files are lightweight and universal, yet they look bare when emailed to clients or submitted to portals that strictly require PDF format. Instead of launching a bulky desktop suite, you can convert plain text straight to a paginated PDF inside your browser.</p>
      <h2>Picking the Right Font for Your Content</h2>
      <ul>
        <li><strong>Helvetica</strong>: Crisp sans-serif ideal for meeting summaries, study notes, and project briefs.</li>
        <li><strong>Times</strong>: Classic serif suited for essays, cover letters, and formal correspondence.</li>
        <li><strong>Courier</strong>: Monospace font that keeps columns aligned for terminal logs, checklists, and snippets.</li>
      </ul>
      <h2>Generate Your PDF Locally</h2>
      <p>Paste your text or import any <code>.txt</code> file directly into <a href="/text-to-pdf">ToolsFlash Text to PDF</a>, enable automatic page numbers, and download your clean PDF immediately.</p>
    `,
  },
  {
    title: 'WebP vs. JPEG vs. PNG: Complete Guide to Image Formats in 2026',
    slug: 'webp-vs-jpeg-vs-png-guide',
    excerpt:
      'Stop guessing which image format to export. Learn how WebP, JPEG, and PNG compare for page speed, transparency, and photo quality.',
    categorySlug: 'image-optimization',
    tags: ['webp', 'jpeg', 'png', 'core-web-vitals'],
    seo_title: 'WebP vs JPEG vs PNG: Best Image Format Guide | ToolsFlash',
    seo_description:
      'Compare WebP, JPEG, and PNG for web performance, email compatibility, and print clarity—and convert images locally in your browser.',
    publish_date: '2026-04-10T10:15:00Z',
    content: `
      <h2>Why Image Format Choice Directly Impacts SEO</h2>
      <p>Images typically account for over half of total page weight on modern websites. Serving oversized PNG screenshots or uncompressed JPEGs hurts mobile loading speed and Largest Contentful Paint (LCP).</p>
      <h2>Quick Decision Matrix</h2>
      <ul>
        <li><strong>Choose WebP</strong> for blogs, landing pages, and e-commerce galleries. Every major browser supports WebP, and file sizes drop 25–40% compared to JPEG.</li>
        <li><strong>Choose JPEG</strong> when uploading to legacy job portals, email newsletters, or print kiosks that reject WebP.</li>
        <li><strong>Choose PNG</strong> only for sharp UI screenshots, diagrams with thin text, or logos needing alpha transparency.</li>
      </ul>
      <h2>Convert and Compress in One Step</h2>
      <p>Use the <a href="/compress-image">ToolsFlash Compress Image tool</a> to switch output format to WebP or JPEG while dialing in your exact quality and max pixel width—100% locally in your browser.</p>
    `,
  },
  {
    title: 'How to Create a Guest Wi-Fi QR Code for Your Home, Cafe, or Office',
    slug: 'create-guest-wifi-qr-code',
    excerpt:
      'Let visitors join your Wi-Fi network with one camera scan instead of spelling out long passwords—without exposing your credentials online.',
    categorySlug: 'productivity',
    tags: ['qr-code', 'wifi', 'small-business'],
    seo_title: 'How to Create a Guest Wi-Fi QR Code Free | ToolsFlash',
    seo_description:
      'Generate a private, permanent Wi-Fi QR code for WPA/WPA2 networks right inside your browser so guests can connect in one tap.',
    publish_date: '2026-04-14T12:00:00Z',
    content: `
      <h2>Never Read a 20-Character Wi-Fi Password Aloud Again</h2>
      <p>Strong Wi-Fi passwords are great for security, but frustrating for guests, AirBnB visitors, or office clients trying to get online. Both iOS and Android cameras natively recognize standard <code>WIFI:</code> QR codes and offer a one-tap Join prompt.</p>
      <h2>Why Browser-Only Generation Matters for Wi-Fi</h2>
      <p>Never type your router SSID and password into a website that sends form data to a remote server. ToolsFlash encodes the Wi-Fi payload exclusively in your browser tab so your network credentials never touch the internet.</p>
      <h2>How to Print a Crisp Wi-Fi Card</h2>
      <ol>
        <li>Open <a href="/qr-code-generator">ToolsFlash QR Code Generator</a> and click the <strong>Wi-Fi</strong> tab.</li>
        <li>Enter your exact Network Name (SSID), Security type (usually WPA/WPA2/WPA3), and password.</li>
        <li>Choose <strong>High (30%)</strong> error correction and download the <strong>Vector SVG</strong> for crystal-clear framing and printing.</li>
      </ol>
    `,
  },
  {
    title: 'How to Prepare a Clean Job Application Packet in One PDF',
    slug: 'combine-resume-cover-letter-portfolio-pdf',
    excerpt:
      'Combine your cover letter, resume, certificates, and work samples into a single professional PDF that hiring managers love.',
    categorySlug: 'pdf-guides',
    tags: ['resume', 'merge-pdf', 'career'],
    seo_title: 'Combine Resume & Cover Letter Into One PDF | ToolsFlash',
    seo_description:
      'Step-by-step workflow to merge your cover letter, resume, and portfolio scans into a clean, lightweight PDF application packet.',
    publish_date: '2026-04-18T09:00:00Z',
    content: `
      <h2>Why One Polished PDF Beats Four Separate Attachments</h2>
      <p>Applicant tracking systems and busy recruiters frequently limit uploads to a single file—or view attachments out of order. Bundling your cover letter, resume, and reference letters into a single cleanly named PDF ensures your story reads in the exact sequence you intended.</p>
      <h2>Recommended 3-Step Workflow</h2>
      <ol>
        <li>If your certificates or portfolio samples are JPG photos, convert them first using <a href="/jpg-to-pdf">JPG to PDF</a> with A4 or US Letter margins.</li>
        <li>Open <a href="/merge-pdf">Merge PDF</a> and drop in your Cover Letter, Resume, and Portfolio PDFs.</li>
        <li>Use the arrow controls to place Cover Letter first, Resume second, and Portfolio third, then name the file <code>firstname-lastname-application.pdf</code>.</li>
      </ol>
    `,
  },
  {
    title: 'Why Client-Side Browser Tools Are the Future of Online Privacy',
    slug: 'why-client-side-browser-tools-protect-privacy',
    excerpt:
      'How modern Web Workers and JavaScript PDF/image engines let you edit sensitive files online without ever sending a byte to a server.',
    categorySlug: 'productivity',
    tags: ['privacy', 'browser-tools', 'security'],
    seo_title: 'Why Client-Side Browser Tools Protect Your Privacy | ToolsFlash',
    seo_description:
      'Learn how client-side browser utilities eliminate cloud upload risks for PDFs, images, and documents while running faster than server converters.',
    publish_date: '2026-04-22T11:30:00Z',
    content: `
      <h2>The Old Model: Upload, Wait, Hope It Gets Deleted</h2>
      <p>For over a decade, using a free online PDF merger or photo compressor meant uploading private files to an unknown server, waiting in a processing queue, and downloading the result back. Even well-meaning services face data breaches, misconfigured storage buckets, and server outages.</p>
      <h2>The Client-Side Shift</h2>
      <p>Today’s web browsers ship with fast JIT JavaScript engines, Canvas APIs, Web Workers, and WebAssembly. That enables ToolsFlash utilities like <a href="/merge-pdf">Merge PDF</a>, <a href="/split-pdf">Split PDF</a>, <a href="/compress-image">Compress Image</a>, and <a href="/text-to-pdf">Text to PDF</a> to run directly inside your browser tab.</p>
      <h3>How You Can Verify Zero Uploads Yourself</h3>
      <p>Open your browser’s Developer Tools (<code>F12</code>), switch to the <strong>Network</strong> tab, and run any ToolsFlash tool. You will see zero file POST requests leave your device—proving your files remain 100% yours.</p>
    `,
  },
];
