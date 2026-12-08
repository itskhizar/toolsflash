export const INITIAL_CATEGORIES = [
  {
    name: 'PDF Workflows',
    slug: 'pdf-workflows',
    description:
      'Practical tutorials for merging, splitting, compressing, and converting PDF files privately.',
  },
  {
    name: 'Image Optimization',
    slug: 'image-optimization',
    description:
      'Tips for compressing photos, choosing WebP vs. JPEG vs. PNG, and improving Core Web Vitals.',
  },
  {
    name: 'Everyday Productivity',
    slug: 'productivity',
    description:
      'Clean browser workflows for permanent QR codes, documents, calculators, and online privacy.',
  },
];

export const INITIAL_AUTHORS = [
  {
    name: 'Khizar',
    slug: 'khizar',
    bio: 'Founder of ToolsFlash. Building fast, privacy-first browser utilities for PDFs, images, and everyday tasks.',
    avatar: '',
  },
  {
    name: 'ToolsFlash Editorial',
    slug: 'toolsflash-editorial',
    bio: 'Practical tutorials and technical comparisons on document workflows, web performance, and local browser privacy.',
    avatar: '',
  },
];

export interface SeedPost {
  title: string;
  slug: string;
  excerpt: string;
  categorySlug: string;
  authorSlug: string;
  related_tool: string;
  tags: string[];
  seo_title: string;
  seo_description: string;
  canonical_url?: string;
  noindex?: boolean;
  status: 'draft' | 'review' | 'scheduled' | 'published' | 'archived';
  publish_date: string;
  cover_image: string;
  cover_alt: string;
  cover_caption: string;
  content: string;
}

/**
 * 3 structured sample posts seeded strictly as DRAFTS so the site owner can see the
 * recommended article structure, WebP cover image setup, SEO metadata, and internal tool
 * linking without ever auto-publishing unreviewed filler articles.
 */
export const INITIAL_POSTS: SeedPost[] = [
  {
    title: '[Draft Sample] How to Merge PDF Files Privately Without Uploading to the Cloud',
    slug: 'how-to-merge-pdf-files-privately',
    excerpt:
      'Combine contracts, bank statements, and application packets directly inside your browser so sensitive files never touch a third-party server.',
    categorySlug: 'pdf-workflows',
    authorSlug: 'khizar',
    related_tool: 'merge-pdf',
    tags: ['pdf', 'merge-pdf', 'privacy'],
    seo_title: 'How to Merge PDF Files Privately in Your Browser | ToolsFlash',
    seo_description:
      'Merge multiple PDF files locally inside your web browser with zero server uploads. Includes ordering tips, page checks, and troubleshooting.',
    status: 'draft',
    publish_date: '2026-12-06T09:00:00Z',
    cover_image: '/images/blog/merge-pdf-files-privately-in-browser.webp',
    cover_alt:
      'ToolsFlash Merge PDF workflow diagram showing multiple PDF documents combined locally in a web browser',
    cover_caption:
      'Client-side PDF merging keeps confidential contracts and statements strictly on your own device.',
    content: `
      <p><strong>Short answer:</strong> You can merge multiple PDF documents without uploading them anywhere by using a browser-based PDF merger powered by JavaScript (such as <a href="/pdf-tools/merge-pdf">ToolsFlash Merge PDF</a>). Every page is copied directly in your computer or phone’s local memory and saved back to your device in seconds.</p>

      <h2>Why Cloud PDF Mergers Create Unnecessary Privacy Exposure</h2>
      <p>Think about the files people merge most often: signed employment agreements, rental leases, medical claims, tax forms, and passport scans paired with utility bills. When you upload those documents to a traditional server-side PDF website, they leave your network, pass through external load balancers, land on remote temporary storage, and wait in a background processing queue.</p>
      <p>Even well-intentioned cloud converters promise automatic deletion after an hour or two, yet you still have to trust their storage permissions, access logs, and breach response. Modern browsers completely remove that trade-off. Using client-side libraries like <code>pdf-lib</code>, your browser reads the binary PDF object tree directly on your CPU, appends pages cleanly, and generates a brand-new PDF download without sending a single byte of your document over the internet.</p>

      <h2>Step-by-Step: Merge PDFs Locally in Your Browser</h2>
      <ol>
        <li>Open the <a href="/pdf-tools/merge-pdf">ToolsFlash Merge PDF tool</a> in Chrome, Firefox, Safari, or Edge.</li>
        <li>Drag and drop two or more PDF files onto the workspace, or click to select them from your device storage.</li>
        <li>Review the detected page count next to each file to make sure you did not accidentally pick a draft version.</li>
        <li>Arrange documents into the exact reading sequence using the reorder buttons (for example: Cover Letter first, Resume second, Reference Letters third).</li>
        <li>Enter a clean output filename—such as <code>alex-morgan-application-packet.pdf</code>—and click <strong>Merge PDFs</strong>.</li>
        <li>Download the finished PDF immediately and open it in your viewer to double-check every page transition.</li>
      </ol>

      <h2>How to Prepare Messy Source Files Before Merging</h2>
      <p>A clean merged PDF starts with tidy source documents. Before combining everything into one file, check these three common scenarios:</p>
      <ul>
        <li><strong>Mixed paper scans and photos:</strong> If one of your attachments is still a smartphone JPG or PNG screenshot, run it through <a href="/pdf-tools/jpg-to-pdf">JPG to PDF</a> first with A4 or US Letter page sizing and small margins so every page shares uniform dimensions.</li>
        <li><strong>Unwanted extra pages:</strong> When a 20-page handbook only contains two relevant pages, extract those exact pages with <a href="/pdf-tools/split-pdf">Split PDF</a> before merging so your final packet stays focused.</li>
        <li><strong>Oversized email attachments:</strong> If your merged file exceeds a portal’s 5 MB or 10 MB upload cap, run the output through <a href="/pdf-tools/compress-pdf">Compress PDF</a> using Balanced mode to shrink embedded scan images without blurring text.</li>
      </ul>

      <h2>Browser-Side Merging vs. Desktop Apps vs. Cloud Upload Sites</h2>
      <table>
        <thead>
          <tr>
            <th>Method</th>
            <th>Uploads Files?</th>
            <th>Requires Install?</th>
            <th>Works on Mobile?</th>
            <th>Best For</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Browser-side (ToolsFlash)</td>
            <td>No (100% local)</td>
            <td>No</td>
            <td>Yes</td>
            <td>Fast everyday merging of sensitive documents</td>
          </tr>
          <tr>
            <td>Cloud PDF websites</td>
            <td>Yes</td>
            <td>No</td>
            <td>Yes</td>
            <td>Non-sensitive files when cloud OCR/conversion is needed</td>
          </tr>
          <tr>
            <td>Desktop PDF editors</td>
            <td>No</td>
            <td>Yes (often paid)</td>
            <td>Limited</td>
            <td>Heavy legal redaction and print prepress workflows</td>
          </tr>
        </tbody>
      </table>

      <h2>Does Local Merging Preserve Searchable Text and Vector Graphics?</h2>
      <p>Yes. Unlike naive tools that flatten PDF pages into blurry screenshots, native PDF object copying preserves selectable text, embedded fonts, crisp vector charts, and original page aspect ratios. Recipients can still search inside the merged document with <code>Ctrl+F</code> and copy text cleanly.</p>

      <h3>What If a PDF Is Password-Protected?</h3>
      <p>If one of your source files requires an open password (common with bank statements and payroll slips), browser libraries cannot read its pages while encrypted. Open the file in your system PDF viewer, enter the password you are authorized to use, choose <em>Print &rarr; Save as PDF</em> to create an unlocked personal copy, and then merge it normally.</p>

      <h2>How to Verify Zero Uploads Yourself</h2>
      <p>You do not have to take any privacy claim on faith. Press <code>F12</code> in a desktop browser, open the <strong>Network</strong> tab, clear the log, and merge two sample PDFs on ToolsFlash. You will see zero file POST requests leave your browser—confirming your documents stay 100% under your control.</p>

      <p><em>Editor checklist before publishing: replace this draft note with a real screenshot of your merge workflow, verify all internal links, and switch status from Draft to Published.</em></p>
    `,
  },
  {
    title: '[Draft Sample] How to Compress Images for Email and Fast Websites Without Blur',
    slug: 'compress-images-for-email-and-web',
    excerpt:
      'Choose the right format (WebP, JPEG, or PNG) and quality slider settings to shrink multi-megabyte photos by up to 80% while keeping details sharp.',
    categorySlug: 'image-optimization',
    authorSlug: 'toolsflash-editorial',
    related_tool: 'compress-image',
    tags: ['compress-image', 'webp', 'core-web-vitals', 'image-optimization'],
    seo_title: 'Compress Images for Email & Web (JPG, PNG, WebP) | ToolsFlash',
    seo_description:
      'Practical settings for compressing JPG, PNG, and WebP photos for email attachments, job portals, and faster Google Core Web Vitals.',
    status: 'draft',
    publish_date: '2026-12-06T10:00:00Z',
    cover_image: '/images/blog/compress-images-for-email-and-web-webp.webp',
    cover_alt:
      'Comparison graphic illustrating WebP, JPEG, and PNG image compression in a browser without quality loss',
    cover_caption:
      'Choosing the right format and dimension ceiling shrinks photo weight dramatically before email or web publishing.',
    content: `
      <p><strong>Short answer:</strong> For most web photos and blog covers, export to <strong>WebP at 78–85% quality</strong> with a maximum width of <strong>1200–1600 px</strong>. For email attachments and government or HR upload portals, choose <strong>JPEG at 75–80% quality</strong> capped at <strong>1920 px</strong> using <a href="/image-tools/compress-image">ToolsFlash Compress Image</a>.</p>

      <h2>Why Modern Smartphone Photos Are So Heavy</h2>
      <p>A single photo snapped on a modern phone easily measures 4000 &times; 3000 pixels and weighs 4 MB to 9 MB. Attach five unoptimized product shots to an email and you immediately hit standard 25 MB attachment limits. Publish that same raw image at the top of a blog post and mobile visitors on cellular data wait several seconds for the Largest Contentful Paint (LCP) element to appear—hurting both user retention and search performance.</p>

      <h2>WebP vs. JPEG vs. PNG: Which Format Should You Pick?</h2>
      <table>
        <thead>
          <tr>
            <th>Format</th>
            <th>Compression Type</th>
            <th>Transparency</th>
            <th>Typical Size Savings</th>
            <th>Best Use Case</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>WebP</strong></td>
            <td>Lossy or lossless</td>
            <td>Yes</td>
            <td>25–35% smaller than JPEG</td>
            <td>Websites, blogs, Google Images, fast landing pages</td>
          </tr>
          <tr>
            <td><strong>JPEG / JPG</strong></td>
            <td>Lossy</td>
            <td>No</td>
            <td>Baseline photo standard</td>
            <td>Email attachments, print kiosks, legacy upload portals</td>
          </tr>
          <tr>
            <td><strong>PNG</strong></td>
            <td>Lossless</td>
            <td>Yes</td>
            <td>Larger for photos; sharp for UI</td>
            <td>Logos, crisp UI screenshots, diagrams with thin text</td>
          </tr>
        </tbody>
      </table>

      <h2>Recommended Compression Targets by Use Case</h2>
      <ul>
        <li><strong>Blog hero &amp; Google Images:</strong> 1200 px wide, WebP, 80–84% quality (typically 25 KB–90 KB per graphic). Always set explicit <code>width</code> and <code>height</code> attributes and descriptive <code>alt</code> text.</li>
        <li><strong>Email attachments:</strong> 1600–1920 px max side, JPEG, 75–80% quality, Target Max Size around <code>0.5 MB</code> so five photos comfortably stay under 3 MB total.</li>
        <li><strong>Strict 100 KB / 200 KB portal forms:</strong> First resize dimensions down to 800–1000 px using <a href="/image-tools/resize-image">Resize Image</a>, then dial the quality slider in <a href="/image-tools/compress-image">Compress Image</a> until the side-by-side preview hits your exact byte budget cleanly.</li>
        <li><strong>iPhone HEIC photos:</strong> If a portal refuses Apple <code>.heic</code> files, convert them locally with <a href="/heic-to-jpg">HEIC to JPG</a> before compressing.</li>
      </ul>

      <h2>Step-by-Step: Shrink Photos Locally Without Losing Clarity</h2>
      <ol>
        <li>Open <a href="/image-tools/compress-image">ToolsFlash Compress Image</a> and drop your JPEG, PNG, or WebP photo.</li>
        <li>Pick your output format (choose <strong>WebP</strong> for websites or <strong>JPEG</strong> for email).</li>
        <li>Set <strong>Max Width/Height</strong> to match how big the image will actually be viewed—never ship a 4000 px image for an 800 px container.</li>
        <li>Start with <strong>80% quality</strong> and inspect the instant before-and-after preview plus the exact percentage saved.</li>
        <li>Download the optimized image immediately—your photo stayed inside a local browser Web Worker the entire time.</li>
      </ol>

      <h3>Common Mistake: Compressing Only Quality Without Resizing Dimensions</h3>
      <p>Lowering JPEG quality from 80% down to 30% on a 4032 &times; 3024 photo introduces ugly blocky artifacts around faces and text while still leaving a hefty file. Halving dimensions from 4032 px down to 1600 px cuts total pixel count by over 80% immediately, letting you keep a crisp 80% quality setting with virtually invisible compression.</p>

      <p><em>Editor checklist before publishing: add a real before/after compression table from your own test image with exact KB measurements, verify alt text, and change status from Draft to Published.</em></p>
    `,
  },
  {
    title: '[Draft Sample] Static vs. Dynamic QR Codes: How to Create Codes That Never Expire',
    slug: 'static-vs-dynamic-qr-codes-explained',
    excerpt:
      'Avoid dead flyers and surprise monthly paywalls by understanding static QR codes, error correction levels, and PNG vs. SVG exports for links and Wi-Fi.',
    categorySlug: 'productivity',
    authorSlug: 'khizar',
    related_tool: 'qr-code-generator',
    tags: ['qr-code', 'qr-code-generator', 'wifi', 'print'],
    seo_title: 'Static vs Dynamic QR Codes: Never Expire | ToolsFlash',
    seo_description:
      'Understand static vs dynamic QR codes, when to export SVG vs PNG, and how to create permanent URL and guest Wi-Fi QR codes privately.',
    status: 'draft',
    publish_date: '2026-12-06T11:00:00Z',
    cover_image: '/images/blog/create-static-qr-codes-wifi-and-links.webp',
    cover_alt:
      'Static QR code illustration showing permanent PNG and vector SVG exports for URLs and Wi-Fi networks',
    cover_caption:
      'Static QR codes embed your exact destination directly inside the matrix—no redirect servers and no trial expiration.',
    content: `
      <p><strong>Short answer:</strong> A <strong>static QR code</strong> encodes your destination URL, email link, or Wi-Fi credentials directly inside the black-and-white grid, so it works forever with zero recurring fees. A <strong>dynamic QR code</strong> points to a paid redirect server that can break every printed poster the moment a subscription expires.</p>

      <h2>The Hidden Trap Behind "Free Trial" QR Code Websites</h2>
      <p>Many top search results advertise a "free QR generator," yet silently generate a dynamic short-link pointing to their own domain. Two weeks after you print 500 restaurant menus, product inserts, or event badges, the trial lapses and scanners hit a "This QR code has been deactivated" screen until you pay a monthly plan.</p>
      <p>Whenever your link is already stable—such as your homepage, booking page, digital menu URL, vCard link, or office guest Wi-Fi—a static QR code generated locally in your browser is faster to scan, completely private, and permanently free.</p>

      <h2>Static vs. Dynamic QR Codes Compared</h2>
      <table>
        <thead>
          <tr>
            <th>Feature</th>
            <th>Static QR Code</th>
            <th>Dynamic QR Code</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Expiration</td>
            <td>Never expires</td>
            <td>Stops working if redirect service/plan ends</td>
          </tr>
          <tr>
            <td>Third-party tracking</td>
            <td>None</td>
            <td>Logs scan IP, device, and time on vendor server</td>
          </tr>
          <tr>
            <td>Can edit target after printing?</td>
            <td>No (unless pointing to a URL you control)</td>
            <td>Yes, via vendor dashboard</td>
          </tr>
          <tr>
            <td>Works offline (Wi-Fi / plain text)?</td>
            <td>Yes</td>
            <td>No (requires internet redirect)</td>
          </tr>
        </tbody>
      </table>

      <h2>How to Create a Permanent QR Code in 30 Seconds</h2>
      <ol>
        <li>Open the <a href="/developer-tools/qr-code-generator">ToolsFlash QR Code Generator</a>.</li>
        <li>Select your payload tab: <strong>URL / Text</strong>, <strong>Wi-Fi</strong>, or <strong>Email</strong>.</li>
        <li>Enter your exact destination (for example, <code>https://yourdomain.com/menu</code> or your guest Wi-Fi SSID and WPA password).</li>
        <li>Pick a high-contrast foreground and background—dark navy or pure black modules on a pure white background scan fastest across older phone cameras.</li>
        <li>Choose <strong>Medium (15%)</strong> or <strong>High (30%)</strong> error correction if the code will be printed on packaging or outdoor signage where minor scuffs happen.</li>
        <li>Download <strong>Vector SVG</strong> for print designers or <strong>PNG (512–1024 px)</strong> for slides, PDFs, and web pages.</li>
      </ol>

      <h2>Why Browser-Only Generation Is Crucial for Wi-Fi QR Codes</h2>
      <p>Creating a one-scan guest Wi-Fi card for your home, cafe, or office is wonderfully convenient because modern iOS and Android cameras natively recognize standard <code>WIFI:T:WPA;S:...;P:...;;</code> payloads. However, you should never submit your router network name and password to a remote web server. ToolsFlash encodes your Wi-Fi QR code purely inside your browser tab so your credentials never travel across the network.</p>

      <h3>Print &amp; Scanning Checklist</h3>
      <ul>
        <li>Keep a clean quiet zone (white border) around all four sides of the QR grid.</li>
        <li>Print codes at least <strong>2 cm &times; 2 cm (0.8 in)</strong> wide for close-up flyers, and scale up proportionally for wall posters.</li>
        <li>Always test your printed proof with both an iPhone and an Android phone before approving a full print run.</li>
      </ul>

      <p><em>Editor checklist before publishing: include a photo of a real printed test scan, double-check all tool links, and switch status from Draft to Published.</em></p>
    `,
  },
];
