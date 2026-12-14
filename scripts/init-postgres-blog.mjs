#!/usr/bin/env node
/**
 * Initializes the PostgreSQL database, creates all ToolsFlash Blog & RBAC CMS tables,
 * seeds default SEO categories & authors, and creates/syncs the Admin and Publisher accounts
 * defined in `.env`.
 *
 * Usage:
 *   npm run db:init
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Pool } from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function fail(message) {
  console.error(`\n[db:init] ERROR: ${message}\n`);
  process.exit(1);
}

function normalizePostgresUrl(raw) {
  const match = raw.match(/^(postgres(?:ql)?:\/\/)([^/]+)(\/.*)?$/i);
  if (!match) return raw;
  const [, proto, authority, rest = ''] = match;
  const lastAt = authority.lastIndexOf('@');
  if (lastAt === -1) return raw;
  const userInfo = authority.slice(0, lastAt);
  const hostPort = authority.slice(lastAt + 1);
  if (!userInfo.includes('@')) return raw;
  const firstColon = userInfo.indexOf(':');
  if (firstColon === -1) return raw;
  const user = userInfo.slice(0, firstColon);
  const pass = userInfo.slice(firstColon + 1).replace(/@/g, '%40');
  return `${proto}${user}:${pass}@${hostPort}${rest}`;
}

async function ensureDatabaseExists(rawConnectionString) {
  const connectionString = normalizePostgresUrl(rawConnectionString);
  let parsed;
  try {
    parsed = new URL(connectionString);
  } catch {
    fail('DATABASE_URL is not a valid PostgreSQL connection URL.');
  }

  const dbName = parsed.pathname.replace(/^\//, '').trim();
  if (!dbName || !/^[a-zA-Z0-9_]+$/.test(dbName)) {
    fail(`Invalid database name in DATABASE_URL: "${dbName}". Use letters, numbers, and underscores only.`);
  }

  // Try connecting directly to the target database first
  const directPool = new Pool({ connectionString, connectionTimeoutMillis: 6000 });
  try {
    await directPool.query('SELECT 1');
    await directPool.end();
    console.log(`[db:init] Connected to PostgreSQL database "${dbName}".`);
    return;
  } catch (err) {
    await directPool.end().catch(() => {});
    const code = err && typeof err === 'object' ? err.code : undefined;
    if (code !== '3D000') {
      const msg = err instanceof Error ? err.message : String(err);
      if (/password authentication failed|SASL/i.test(msg)) {
        fail(
          `PostgreSQL rejected the credentials in DATABASE_URL.\n` +
            `Open c:\\toolsflash\\.env and set your real local PostgreSQL "postgres" password in DATABASE_URL, then re-run: npm run db:init`
        );
      }
      fail(`Could not connect to PostgreSQL: ${msg}`);
    }
  }

  // Database does not exist yet (code 3D000) -> connect to default `postgres` DB and create it
  console.log(`[db:init] Database "${dbName}" does not exist yet — creating it automatically...`);
  const adminUrl = new URL(connectionString);
  adminUrl.pathname = '/postgres';
  const adminPool = new Pool({ connectionString: adminUrl.toString(), connectionTimeoutMillis: 6000 });
  try {
    await adminPool.query(`CREATE DATABASE "${dbName}"`);
    console.log(`[db:init] Created PostgreSQL database "${dbName}".`);
  } finally {
    await adminPool.end();
  }
}

async function main() {
  const databaseUrl = normalizePostgresUrl((process.env.DATABASE_URL || '').trim());
  if (!databaseUrl) {
    fail('DATABASE_URL is missing. Copy .env.example to .env and configure DATABASE_URL.');
  }
  if (databaseUrl.includes('YOUR_POSTGRES_PASSWORD')) {
    fail(
      'Replace YOUR_POSTGRES_PASSWORD in c:\\toolsflash\\.env with your real PostgreSQL password, then re-run: npm run db:init'
    );
  }

  await ensureDatabaseExists(databaseUrl);

  const pool = new Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 8000 });
  try {
    // 1. Apply schema SQL
    const schemaPath = path.join(ROOT, 'database', 'blog-schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await pool.query(schemaSql);

    // Safe forward migrations for existing databases
    const migrations = [
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE`,
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ`,
      `UPDATE users SET role = 'publisher' WHERE role = 'editor'`,
      `ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check`,
      `ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('admin', 'publisher'))`,
      `ALTER TABLE authors ADD COLUMN IF NOT EXISTS slug TEXT`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS primary_keyword TEXT NOT NULL DEFAULT ''`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS secondary_keywords JSONB NOT NULL DEFAULT '[]'::jsonb`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS search_intent TEXT NOT NULL DEFAULT 'informational'`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS faqs JSONB NOT NULL DEFAULT '[]'::jsonb`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS og_image TEXT NOT NULL DEFAULT ''`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS created_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS word_count INTEGER NOT NULL DEFAULT 0`,
      `ALTER TABLE posts ADD COLUMN IF NOT EXISTS reading_time INTEGER NOT NULL DEFAULT 1`,
      `ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS phone TEXT NOT NULL DEFAULT ''`,
    ];
    for (const sql of migrations) {
      await pool.query(sql).catch(() => {});
    }
    console.log('[db:init] Schema & indexes verified (users, categories, authors, posts, contact_messages, redirects).');

    // 2. Upsert Admin & Publisher accounts from .env
    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || '';
    const adminName = (process.env.ADMIN_NAME || 'ToolsFlash Admin').trim();

    if (adminEmail && adminPassword) {
      await pool.query(
        `INSERT INTO users (email, name, password_hash, role, is_active)
         VALUES ($1, $2, $3, 'admin', TRUE)
         ON CONFLICT (email) DO UPDATE
           SET name = EXCLUDED.name,
               password_hash = EXCLUDED.password_hash,
               role = 'admin',
               is_active = TRUE`,
        [adminEmail, adminName, hashPassword(adminPassword)]
      );
      console.log(`[db:init] Admin account ready:     ${adminEmail} (role: admin)`);
    } else {
      console.warn('[db:init] Warning: ADMIN_EMAIL or ADMIN_PASSWORD missing in .env — skipped admin seed.');
    }

    const pubEmail = (process.env.PUBLISHER_EMAIL || '').trim().toLowerCase();
    const pubPassword = process.env.PUBLISHER_PASSWORD || '';
    const pubName = (process.env.PUBLISHER_NAME || 'ToolsFlash Publisher').trim();

    if (pubEmail && pubPassword && pubEmail !== adminEmail) {
      await pool.query(
        `INSERT INTO users (email, name, password_hash, role, is_active)
         VALUES ($1, $2, $3, 'publisher', TRUE)
         ON CONFLICT (email) DO UPDATE
           SET name = EXCLUDED.name,
               password_hash = EXCLUDED.password_hash,
               role = 'publisher',
               is_active = TRUE`,
        [pubEmail, pubName, hashPassword(pubPassword)]
      );
      console.log(`[db:init] Publisher account ready: ${pubEmail} (role: publisher)`);
    }

    // 3. Seed SEO Blog Categories
    const categories = [
      ['PDF Workflows', 'pdf-workflows', 'Practical tutorials for merging, splitting, compressing, and converting PDF files privately.'],
      ['Image Optimization', 'image-optimization', 'Tips for compressing photos, choosing WebP vs. JPEG vs. PNG, and improving Core Web Vitals.'],
      ['Everyday Productivity', 'productivity', 'Clean browser workflows for permanent QR codes, documents, calculators, and online privacy.'],
      ['Video & Audio Guides', 'video-tools', 'Browser-based video conversion, compression, GIF creation, and audio extraction walkthroughs.'],
      ['File & Spreadsheet Guides', 'file-tools', 'Practical tutorials for converting CSV and Excel workbooks and splitting large datasets safely.'],
      ['Developer & SEO Guides', 'developer-tools', 'JSON, regex, Base64, hashing, QR codes, and privacy-first developer utility guides.'],
    ];
    for (const [name, slug, description] of categories) {
      await pool.query(
        `INSERT INTO categories (name, slug, description)
         VALUES ($1, $2, $3)
         ON CONFLICT (slug) DO NOTHING`,
        [name, slug, description]
      );
    }

    // 4. Seed Default Authors (clean name-only editorial bylines)
    const authors = [
      ['Khizar', 'khizar', ''],
      ['ToolsFlash Editorial', 'toolsflash-editorial', ''],
    ];
    for (const [name, slug, bio] of authors) {
      await pool.query(
        `INSERT INTO authors (name, slug, bio, avatar)
         VALUES ($1, $2, $3, '')
         ON CONFLICT (slug) DO NOTHING`,
        [name, slug, bio]
      );
    }
    // Clear legacy seeded "Founder of ToolsFlash..." bios cleanly
    await pool.query(
      `UPDATE authors SET bio = '' WHERE slug IN ('khizar', 'toolsflash-editorial') AND bio LIKE 'Founder of ToolsFlash%'`
    );

    // 5. Publish flagship SEO + GEO CV Builder guide idempotently (never overwrites manual CMS edits)
    const cvArticleHtml = `<p><strong>Quick answer:</strong> You can create a <strong>free CV online</strong> with an optional headshot photo and automatic multi-page PDF layout using the <a href="/pdf-tools/cv-builder">ToolsFlash CV Builder</a>. Everything runs inside your browser with no account signup, no watermarks, and zero file uploads to external servers.</p>

<h2>CV vs. Resume: Which Document Should You Build?</h2>
<p>Before opening a <strong>browser-based cv maker</strong>, decide whether your target employer expects a Curriculum Vitae (CV) or a one-page resume. Mixing up <strong>curriculum vitae vs resume</strong> conventions is one of the fastest ways to look out of place on international or academic applications.</p>
<p>A resume is a concise, single-page summary tailored to one corporate role, typically without a photograph. A CV is a comprehensive, multi-page career record covering full academic qualifications, theses, peer-reviewed publications, languages, certifications, and named references.</p>

<table>
  <thead>
    <tr>
      <th>Feature</th>
      <th>Curriculum Vitae (CV)</th>
      <th>ATS Resume</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Typical Length</strong></td>
      <td>2 or more pages (auto-paginated)</td>
      <td>1 page (concise highlight)</td>
    </tr>
    <tr>
      <td><strong>Profile Photo</strong></td>
      <td>Optional (common in Europe, Middle East &amp; Asia)</td>
      <td>Omitted in US, UK &amp; Canada corporate hiring</td>
    </tr>
    <tr>
      <td><strong>Core Sections</strong></td>
      <td>Experience, Education &amp; Theses, Publications, Languages, References</td>
      <td>Summary, Experience, Projects, Education, Skills</td>
    </tr>
    <tr>
      <td><strong>Default Paper Size</strong></td>
      <td>A4 (210 &times; 297 mm) or US Letter</td>
      <td>US Letter (8.5 &times; 11 in) or A4</td>
    </tr>
    <tr>
      <td><strong>Recommended Tool</strong></td>
      <td><a href="/pdf-tools/cv-builder">ToolsFlash CV Builder</a></td>
      <td><a href="/pdf-tools/resume-builder">ToolsFlash ATS Resume Builder</a></td>
    </tr>
  </tbody>
</table>

<h2>How to Create a Free CV Online in 5 Simple Steps</h2>
<p>Most online document sites let you spend thirty minutes typing your career history and then block the download behind a surprise subscription paywall. Using a local <strong>cv builder with photo</strong> removes that friction completely.</p>
<ol>
  <li><strong>Open the tool and pick your layout:</strong> Visit the <a href="/pdf-tools/cv-builder">ToolsFlash CV Builder</a> and choose between <em>European Modern</em> (clean top accent bar), <em>Academic Classic</em> (timeless serif typography), or <em>Executive Two-Tone</em>.</li>
  <li><strong>Select paper format and accent color:</strong> Choose <strong>A4</strong> for applications in the UK, Europe, the Middle East, and South Asia, or <strong>US Letter</strong> for North American universities and research labs.</li>
  <li><strong>Add personal details and an optional headshot:</strong> Fill in your name, professional title, contact info, and optional nationality or date of birth. If your region expects a portrait, click <strong>Add Headshot Photo</strong>—the builder center-crops your JPG, PNG, or WebP image locally on HTML5 Canvas.</li>
  <li><strong>Complete your multi-page sections:</strong> Enter your professional profile, work and research roles, degrees and thesis titles, publications or awards, technical competencies, CEFR language levels, and either named referees or &ldquo;References available upon request.&rdquo;</li>
  <li><strong>Export your multi-page CV PDF:</strong> Verify the live preview beside the form, click <strong>Save JSON</strong> to keep a portable backup, and click <strong>Download CV PDF</strong> to save a selectable-text, watermark-free PDF with automatic &ldquo;Page 1 of N&rdquo; footers.</li>
</ol>

<h2>Essential Sections for a High-Impact Multi-Page CV PDF</h2>
<p>Hiring committees and university admissions panels scan a <strong>multi-page cv pdf</strong> in predictable order. Structuring each section cleanly helps both human reviewers and automated applicant tracking parsers extract your credentials accurately.</p>

<h3>1. Header, Contact Details, and Headshot Photo</h3>
<p>Place your full name, current or target academic/professional title, email, phone number, city/country, and LinkedIn or ORCID profile at the top. If you include a headshot in a <strong>european cv format</strong>, choose a well-lit front-facing photo against a neutral background; avoid busy vacation crops or low-resolution selfies.</p>

<h3>2. Professional and Research Experience</h3>
<p>List roles in reverse-chronological order with organization name, city, and exact date ranges. Open each bullet with a strong action verb and include measurable results—such as team size, grant funding secured, latency reduced, or users served—rather than copying generic job descriptions.</p>

<h3>3. Education, Theses, and Publications</h3>
<p>For an <strong>academic cv template</strong>, list degrees from highest to earliest along with thesis titles, honors, or GPA. Under <strong>Publications, Research &amp; Awards</strong>, include paper titles, journal or conference venues, and publication years so committees can verify your scholarship quickly.</p>

<h3>4. Languages, Certifications, and References</h3>
<p>International employers value standardized language labels such as <strong>CEFR (B2, C1, C2)</strong> or <em>Native / Bilingual</em>. For references, either list two referees with institutional email addresses or check the <strong>Available upon request</strong> toggle to protect their privacy during early screening.</p>

<h2>Formatting Best Practices: A4 vs. US Letter &amp; Portal Upload Limits</h2>
<p>Before submitting your finished <strong>free cv online</strong>, check the receiving portal&rsquo;s file requirements. Two quick checks prevent rejected uploads and clipped margins:</p>
<ul>
  <li><strong>Match regional paper dimensions:</strong> Printing a US Letter CV on European A4 paper leaves uneven margins. Switching the Page Format dropdown to <strong>A4</strong> before clicking Download keeps page breaks clean on international printers.</li>
  <li><strong>Combine supporting documents into one packet:</strong> When a scholarship or fellowship asks for your CV, cover letter, and degree transcripts as one file, join them locally using <a href="/pdf-tools/merge-pdf">ToolsFlash Merge PDF</a>.</li>
  <li><strong>Stay under strict portal file caps:</strong> If an application portal enforces a 1 MB or 2 MB limit after attaching transcripts, shrink the combined file cleanly with <a href="/pdf-tools/compress-pdf">ToolsFlash Compress PDF</a> while keeping text razor-sharp.</li>
  <li><strong>Tighten wording for clarity:</strong> Paste long profile summaries into <a href="/text-tools/word-counter">ToolsFlash Word Counter</a> to keep your opening profile punchy at 45 to 75 words.</li>
</ul>

<blockquote><p><strong>Recruiter Tip:</strong> Always save your CV file using a clear filename such as <code>amina-rahman-curriculum-vitae.pdf</code> rather than <code>cv-final-2.pdf</code>. ToolsFlash automatically generates a clean, URL-safe filename from your full name.</p></blockquote>

<h2>Privacy &amp; Honest Browser-Side Limits</h2>
<p>Your Curriculum Vitae contains sensitive personal information: home city, direct phone number, email address, employment timeline, referee contacts, and potentially your photograph. With a <strong>free cv online</strong> built in ToolsFlash, your photo is cropped locally via HTML5 Canvas and your PDF is compiled in browser memory via <code>jsPDF</code>—nothing is ever uploaded to our servers.</p>
<p>There are two practical browser-only trade-offs to keep in mind. First, auto-saved drafts live in your current browser&rsquo;s <code>localStorage</code>, so click <strong>Save JSON</strong> before switching laptops or clearing browser history. Second, exports are selectable-text PDFs rather than editable <code>.docx</code> files, which preserves identical typography on every recruiter&rsquo;s screen.</p>

<h2>Start Building Your Free Multi-Page CV Today</h2>
<p>Whether you are applying for a graduate fellowship, a European engineering role, or an international leadership position, you can build a polished <strong>free cv online</strong> in minutes. Open the <a href="/pdf-tools/cv-builder">ToolsFlash CV Builder</a> now—or switch to the <a href="/pdf-tools/resume-builder">ATS Resume Builder</a> if you need a concise one-page corporate resume.</p>`;

    const cvWordCount = cvArticleHtml
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ').length;
    const cvReadTime = Math.max(1, Math.ceil(cvWordCount / 220));
    const catRow = await pool.query(`SELECT id FROM categories WHERE slug = 'pdf-workflows' LIMIT 1`);
    const authorRow = await pool.query(`SELECT id FROM authors WHERE slug = 'khizar' LIMIT 1`);
    const adminRow = await pool.query(`SELECT id FROM users WHERE role = 'admin' ORDER BY id ASC LIMIT 1`);

    await pool.query(
      `INSERT INTO posts (
        title, slug, excerpt, content,
        cover_image, cover_alt, cover_caption, og_image,
        category_id, author_id, created_by_user_id, related_tool,
        primary_keyword, secondary_keywords, search_intent, tags, faqs,
        seo_title, seo_description, canonical_url, noindex, is_featured,
        word_count, reading_time, status, publish_date
      ) VALUES (
        $1, $2, $3, $4,
        $5, $6, $7, $8,
        $9, $10, $11, $12,
        $13, $14::jsonb, $15, $16::jsonb, $17::jsonb,
        $18, $19, '', FALSE, TRUE,
        $20, $21, 'published', NOW()
      )
      ON CONFLICT (slug) DO NOTHING`,
      [
        'How to Create a Free CV Online With Photo (Multi-Page PDF Guide)',
        'how-to-create-a-free-cv-online-with-photo',
        'Learn how to create a multi-page Curriculum Vitae with an optional photo, academic sections, and clean A4/Letter PDF export — 100% free in your browser.',
        cvArticleHtml,
        '/images/blog/how-to-create-a-free-cv-online-with-photo.webp',
        'Modern laptop displaying a multi-page Curriculum Vitae layout beside a printed A4 CV on a clean bright oak desk',
        'Design and export a clean multi-page CV PDF with optional photo directly inside your browser — zero signups or server uploads.',
        '/images/blog/how-to-create-a-free-cv-online-with-photo.webp',
        catRow.rows[0]?.id ?? null,
        authorRow.rows[0]?.id ?? null,
        adminRow.rows[0]?.id ?? null,
        'cv-builder',
        'free cv online',
        JSON.stringify([
          'cv builder with photo',
          'curriculum vitae vs resume',
          'multi-page cv pdf',
          'european cv format',
          'academic cv template',
          'browser-based cv maker',
        ]),
        'how-to',
        JSON.stringify(['cv', 'curriculum-vitae', 'pdf', 'career', 'resume', 'a4', 'privacy']),
        JSON.stringify([
          {
            question: 'What is the main difference between a CV and a Resume?',
            answer:
              'A resume is a concise 1-page tailored summary for corporate roles (usually without a photo), while a Curriculum Vitae (CV) spans 2 or more pages and details your full academic history, theses, publications, languages, certifications, and references.',
          },
          {
            question: 'Can I add a photo to my CV without uploading it to a server?',
            answer:
              'Yes. ToolsFlash CV Builder crops your JPG, PNG, or WebP headshot locally on HTML5 Canvas inside your browser and embeds it directly into the exported PDF with zero server uploads.',
          },
          {
            question: 'Should I export my CV in A4 or US Letter format?',
            answer:
              'Choose A4 (210 × 297 mm) for job and university applications in the UK, Europe, the Middle East, and South Asia, and choose US Letter (8.5 × 11 inches) for North American institutions.',
          },
          {
            question: 'Does the exported CV PDF include page numbers or watermarks?',
            answer:
              'The exported PDF never adds watermarks and is 100% free. You can toggle clean "Page 1 of N" footers on or off for multi-page CVs before downloading.',
          },
          {
            question: 'How do I save my CV draft so I can edit it later on another device?',
            answer:
              'Your draft auto-saves in your browser localStorage, and you can click Save JSON to download a lightweight backup file and re-import it anytime using Load JSON.',
          },
        ]),
        'How to Create a Free CV Online With Photo | ToolsFlash',
        'Build a free CV online with optional headshot photo, publications, languages, and references. Export a clean multi-page A4 or Letter PDF in your browser.',
        cvWordCount,
        cvReadTime,
      ]
    );
    console.log('[db:init] Verified flagship CV Builder SEO+GEO blog post (how-to-create-a-free-cv-online-with-photo).');

    // 5b. Publish flagship SEO + GEO + AEO Compress PDF guide idempotently (never overwrites manual CMS edits)
    const compressPdfArticleHtml = `<p><strong>Quick answer:</strong> To <strong>compress a PDF without losing quality</strong> for free, open <a href="/pdf-tools/compress-pdf">ToolsFlash Compress PDF</a>, drop your file, and select <strong>Lossless Structure</strong> for digital text documents or <strong>Balanced (150 DPI)</strong> for scanned packets. Everything processes 100% locally inside your browser with zero server uploads, no watermarks, and no daily file limits.</p>

<h2>Why Are PDF Files So Large in the First Place?</h2>
<p>Before you <strong>reduce PDF file size</strong>, knowing what bloats a document helps you pick the compression mode that keeps text razor-sharp. Most oversized PDFs—the ones rejected by Gmail, university application portals, visa systems, or HR forms—stem from three culprits:</p>
<ul>
  <li><strong>Uncompressed high-resolution scans:</strong> Phone camera apps and office scanners often save pages at 300–600 DPI raw bitmaps, turning a 5-page contract into a 15–30 MB file.</li>
  <li><strong>Embedded full font families &amp; hidden metadata:</strong> Exporting slide decks or design portfolios frequently packs entire unused font sets, thumbnail previews, and editing history into the PDF object stream.</li>
  <li><strong>Oversized photos inside Word or Google Docs:</strong> Inserting 4K smartphone pictures directly into a report without downsampling balloons the final PDF even when the document only has a few pages.</li>
</ul>

<h2>Compression Modes Compared: Lossless vs. Balanced vs. Maximum</h2>
<p>Choosing the wrong compression level either leaves your file too big for a portal upload or blurs fine print and signatures. Use the table below to match your document type to the right setting in <a href="/pdf-tools/compress-pdf">ToolsFlash Compress PDF</a>:</p>

<table>
  <thead>
    <tr>
      <th>Compression Mode</th>
      <th>Target Resolution</th>
      <th>Typical Size Reduction</th>
      <th>Selectable Text &amp; Links</th>
      <th>Best For</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Lossless Structure</strong></td>
      <td>Original vector quality</td>
      <td>10% – 35%</td>
      <td>Fully preserved</td>
      <td>Resumes, CVs, invoices, legal text PDFs, digital reports</td>
    </tr>
    <tr>
      <td><strong>Balanced (Recommended)</strong></td>
      <td>150 DPI optimized JPEG</td>
      <td>45% – 75%</td>
      <td>Rasterized pages</td>
      <td>Scanned contracts, ID packets, slide decks, email attachments</td>
    </tr>
    <tr>
      <td><strong>Maximum Compression</strong></td>
      <td>110 DPI compact JPEG</td>
      <td>70% – 90%</td>
      <td>Rasterized pages</td>
      <td>Strict 1 MB / 2 MB visa, government, or job portal limits</td>
    </tr>
  </tbody>
</table>

<h2>How to Compress a PDF Without Losing Quality in 5 Steps</h2>
<p>Cloud PDF tools force you to upload confidential tax records, bank statements, or signed agreements to third-party servers and often lock repeat downloads behind paywalls. Here is how to <strong>shrink a PDF online free</strong> completely inside your own browser:</p>
<ol>
  <li><strong>Open the local compressor:</strong> Go to <a href="/pdf-tools/compress-pdf">ToolsFlash Compress PDF</a> on any desktop or mobile browser (Chrome, Edge, Safari, or Firefox).</li>
  <li><strong>Select your PDF file:</strong> Drag and drop your document into the workspace or click to browse from your device—zero bytes leave your computer.</li>
  <li><strong>Pick the right compression tier:</strong> Choose <em>Lossless Structure</em> if you need crisp selectable text and clickable hyperlinks, or <em>Balanced (150 DPI)</em> for scanned documents and photo-heavy reports.</li>
  <li><strong>Run browser-side optimization:</strong> Click <strong>Compress PDF</strong>. ToolsFlash optimizes PDF object streams via <code>pdf-lib</code> or re-encodes heavy pages locally with <code>PDF.js</code>.</li>
  <li><strong>Verify savings and download:</strong> Check the exact before-and-after file size and percentage saved, then click <strong>Download Compressed PDF</strong>—watermark-free and ready to submit.</li>
</ol>

<h2>Target File Size Playbook: Under 1 MB, 2 MB, 5 MB &amp; 25 MB</h2>
<p>Most users searching how to <strong>compress PDF to 2MB</strong> or <strong>under 1MB</strong> are hitting a specific upload error. Match your portal limit with these proven workflows:</p>
<ul>
  <li><strong>Strict 1 MB or 2 MB government, visa &amp; job portals:</strong> Start with <em>Balanced (150 DPI)</em>; if the file is still above 2 MB, switch to <em>Maximum (110 DPI)</em> or remove unneeded cover pages first with <a href="/pdf-tools/split-pdf">ToolsFlash Split PDF</a>.</li>
  <li><strong>5 MB – 10 MB university &amp; scholarship packets:</strong> Combine your CV, cover letter, and transcripts with <a href="/pdf-tools/merge-pdf">ToolsFlash Merge PDF</a> first, then run the single combined packet through <em>Balanced</em> mode so every page shares uniform clarity.</li>
  <li><strong>25 MB Gmail &amp; Outlook email limits:</strong> Multi-page slide decks and brochures shrink cleanly by 50%–75% in <em>Balanced</em> mode, keeping charts legible on laptops and phones while sending instantly.</li>
  <li><strong>Submitting a CV or Resume?</strong> Generate an already-compact, vector-sharp PDF from scratch using the <a href="/pdf-tools/cv-builder">ToolsFlash CV Builder</a> or read our <a href="/blog/how-to-create-a-free-cv-online-with-photo">free multi-page CV PDF guide</a>.</li>
</ul>

<h2>Scanned PDFs vs. Digital Text PDFs: Avoiding Common Mistakes</h2>
<p>One of the most frequent surprises when trying to <strong>compress scanned PDF</strong> files versus digital Word exports is seeing very different reduction percentages:</p>

<h3>Digital Text PDFs (Word, Google Docs, Invoices, Resumes)</h3>
<p>Files exported directly from word processors are already compact vector documents—often 80 KB to 400 KB. Rasterizing them into JPEG images can sometimes make them <em>larger</em> and removes selectable text. Always use <strong>Lossless Structure</strong> for text-only PDFs, or edit the source file with <a href="/pdf-tools/pdf-to-word">PDF to Word</a> and compress oversized embedded images beforehand using <a href="/image-tools/compress-image">ToolsFlash Compress Image</a>.</p>

<h3>Scanned &amp; Photo-Heavy PDFs (Camera Scans, Receipts, Signed Forms)</h3>
<p>Scanned documents are essentially giant image containers wrapped inside a PDF shell. Because there is no vector text to preserve, <strong>Balanced (150 DPI)</strong> delivers dramatic 50%–80% size reductions while keeping handwriting, stamps, and fine print completely legible on screen and in print. If you are building a PDF from phone photos, convert them cleanly with <a href="/pdf-tools/jpg-to-pdf">JPG to PDF</a> before compressing.</p>

<blockquote><p><strong>Pro Tip for Official Uploads:</strong> Always open your compressed PDF at 100% zoom and check signatures, ID numbers, and small table footnotes before submitting to a visa, tax, or university portal.</p></blockquote>

<h2>Privacy &amp; Honest Browser-Side Limitations</h2>
<p>When you <strong>compress a PDF without uploading</strong> it on ToolsFlash, every operation executes locally inside your browser tab using <code>pdf-lib</code> and <code>PDF.js</code>. Bank statements, medical records, NDAs, and passport scans never touch a cloud server or third-party retention queue.</p>
<p>To set clear expectations, keep three browser-side limits in mind: (1) password-locked PDFs that require an open password must be unlocked before compression; (2) <em>Balanced</em> and <em>Maximum</em> modes rasterize pages into JPEG images, which removes clickable hyperlinks and copy-pasteable text; and (3) keeping single files under 100 MB ensures fast, crash-free memory usage on mobile devices.</p>

<h2>Shrink Your PDF Privately in Seconds</h2>
<p>Ready to <strong>compress a PDF without losing quality</strong> and beat stubborn upload limits? Open <a href="/pdf-tools/compress-pdf">ToolsFlash Compress PDF</a> now—free, instant, watermark-free, and 100% private in your browser.</p>`;

    const compressPdfWordCount = compressPdfArticleHtml
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ').length;
    const compressPdfReadTime = Math.max(1, Math.ceil(compressPdfWordCount / 220));

    await pool.query(
      `INSERT INTO posts (
        title, slug, excerpt, content,
        cover_image, cover_alt, cover_caption, og_image,
        category_id, author_id, created_by_user_id, related_tool,
        primary_keyword, secondary_keywords, search_intent, tags, faqs,
        seo_title, seo_description, canonical_url, noindex, is_featured,
        word_count, reading_time, status, publish_date
      ) VALUES (
        $1, $2, $3, $4,
        $5, $6, $7, $8,
        $9, $10, $11, $12,
        $13, $14::jsonb, $15, $16::jsonb, $17::jsonb,
        $18, $19, '', FALSE, TRUE,
        $20, $21, 'published', NOW()
      )
      ON CONFLICT (slug) DO NOTHING`,
      [
        'How to Compress a PDF Without Losing Quality (Free Browser Guide)',
        'how-to-compress-pdf-without-losing-quality',
        'Learn how to compress a PDF without losing quality, shrink scanned files under 1 MB or 2 MB, and keep private documents off cloud servers—100% free in your browser.',
        compressPdfArticleHtml,
        '/images/blog/how-to-compress-pdf-without-losing-quality.webp',
        'Silver laptop on a bright natural oak desk showing Annual_Report.pdf compressed from 18.4 MB to 1.6 MB with a green privacy shield beside printed reports',
        'Reduce PDF file size by up to 90% directly in your browser—zero server uploads, no signups, and no watermarks.',
        '/images/blog/how-to-compress-pdf-without-losing-quality.webp',
        catRow.rows[0]?.id ?? null,
        authorRow.rows[0]?.id ?? null,
        adminRow.rows[0]?.id ?? null,
        'compress-pdf',
        'compress pdf without losing quality',
        JSON.stringify([
          'reduce pdf file size',
          'compress pdf to 2mb',
          'shrink pdf online free',
          'compress pdf without uploading',
          'lossless pdf compression',
          'compress scanned pdf',
        ]),
        'how-to',
        JSON.stringify(['pdf', 'compress-pdf', 'file-size', 'privacy', 'productivity', 'browser-tools']),
        JSON.stringify([
          {
            question: 'How can I compress a PDF without losing text quality?',
            answer:
              'Use Lossless Structure mode in ToolsFlash Compress PDF. It strips unused metadata and optimizes PDF object streams while keeping vector text sharp, selectable, and searchable.',
          },
          {
            question: 'What is the best DPI setting to compress a scanned PDF for email or portals?',
            answer:
              'Balanced mode at 150 DPI is the sweet spot for scanned contracts, forms, and slide decks—typically reducing file size by 45% to 75% while keeping fine print clearly readable.',
          },
          {
            question: 'How do I compress a PDF to under 2 MB or 1 MB for a visa or job portal?',
            answer:
              'Start with Balanced (150 DPI) in ToolsFlash Compress PDF. If a large multi-page scan is still above 2 MB, switch to Maximum Compression (110 DPI) or remove unnecessary pages first using Split PDF.',
          },
          {
            question: 'Are my confidential PDF files uploaded to a server when I compress them on ToolsFlash?',
            answer:
              'No. ToolsFlash compresses PDFs 100% locally inside your browser using pdf-lib and PDF.js, so contracts, tax returns, and ID scans never leave your device.',
          },
          {
            question: 'Why did my small text-only PDF not shrink much in Balanced mode?',
            answer:
              'Text-only PDFs exported from Word or Google Docs are already compact vector files. Converting vector text into JPEG images can increase file size, so always use Lossless Structure for text-heavy PDFs.',
          },
          {
            question: 'Is there a daily file limit or watermark when compressing PDFs on ToolsFlash?',
            answer:
              'No. ToolsFlash is completely free with no account signup, no daily usage caps, and zero watermarks added to your downloaded PDF.',
          },
        ]),
        'How to Compress a PDF Without Losing Quality | ToolsFlash',
        'Compress a PDF without losing quality for free in your browser. Shrink files under 2 MB or 1 MB with lossless or 150 DPI modes and zero server uploads.',
        compressPdfWordCount,
        compressPdfReadTime,
      ]
    );
    console.log('[db:init] Verified flagship Compress PDF SEO+GEO+AEO blog post (how-to-compress-pdf-without-losing-quality).');

    // 5c. Idempotent flagship Image Cropper SEO+GEO+AEO guide (slug matches live GSC 314-impression page)
    const imgCatRow = await pool.query(`SELECT id FROM categories WHERE slug = 'image-optimization' LIMIT 1`);
    const cropImageArticleHtml = `<p><strong>Quick answer:</strong> The best free online image cropper for fast, private photo editing is <a href="/image-tools/crop-image">ToolsFlash Crop Image</a>. It runs 100% locally in your browser via HTML5 Canvas with 1:1, 4:3, 16:9, 3:2, and 9:16 aspect ratio presets, exact pixel coordinates, lossless PNG/JPG/WebP export, zero server uploads, no account signup, and zero watermarks.</p>

<h2>How Top Online Image Cropper Tools Compare (Pricing, Privacy &amp; Features)</h2>
<p>Most people searching for an online cropping tool fall into one of three needs: trimming social media photos to exact aspect ratios, preparing clean e-commerce or business assets without watermarks, or cropping private documents and screenshots without uploading them to a cloud server. Here is how modern image cropping options compare side by side:</p>

<table>
  <thead>
    <tr>
      <th>Tool Category / Example</th>
      <th>Pricing</th>
      <th>File Privacy</th>
      <th>Aspect Presets &amp; Exact Pixels</th>
      <th>Best For</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>ToolsFlash Crop Image</strong> (Browser-Local)</td>
      <td>$0 Free (No watermarks)</td>
      <td>100% local in browser (zero uploads)</td>
      <td>Free, 1:1, 4:3, 16:9, 3:2, 9:16 + exact X/Y/W/H px</td>
      <td>Fast everyday &amp; business cropping with strict privacy</td>
    </tr>
    <tr>
      <td><strong>Cloud Design Suites</strong> (Canva, Adobe Express, Fotor)</td>
      <td>Freemium ($10–$15/mo for Pro exports)</td>
      <td>Uploaded to cloud servers</td>
      <td>Templates &amp; presets; some HD exports require signup</td>
      <td>Full graphic design templates and team brand kits</td>
    </tr>
    <tr>
      <td><strong>Upload-Based Web Converters</strong> (iLoveIMG, ResizePixel)</td>
      <td>Free with ads / $5–$9/mo Pro</td>
      <td>Uploaded &amp; auto-deleted on remote servers</td>
      <td>Standard presets and pixel boxes</td>
      <td>Server-side batch queues when privacy is non-critical</td>
    </tr>
    <tr>
      <td><strong>Desktop Photo Editors</strong> (Photoshop, GIMP, macOS Preview)</td>
      <td>$0 (GIMP/Preview) to $22.99/mo (Photoshop)</td>
      <td>100% offline on local machine</td>
      <td>Full non-destructive layers &amp; RAW editing</td>
      <td>Heavy multi-layer retouching &amp; studio RAW workflows</td>
    </tr>
  </tbody>
</table>

<h2>How to Crop an Image Online Without Losing Quality (Step-by-Step)</h2>
<p>Cropping trims away unwanted outer pixels without re-scaling the pixels inside your selected frame. Follow these four steps to keep maximum sharpness:</p>
<ol>
  <li><strong>Open the local cropper:</strong> Visit <a href="/image-tools/crop-image">ToolsFlash Crop Image</a> and drop a JPG, PNG, or WebP file into the canvas workspace. If you are starting from an iPhone HEIC photo, convert it locally first with <a href="/image-tools/heic-to-jpg">HEIC to JPG</a>.</li>
  <li><strong>Choose your aspect ratio preset or Free mode:</strong> Select <code>1:1</code> for avatars and product squares, <code>16:9</code> for YouTube thumbnails and hero banners, <code>4:3</code> for presentations, or <code>9:16</code> for vertical Stories and Reels.</li>
  <li><strong>Dial in exact pixel framing:</strong> Drag the rule-of-thirds crop box directly over your subject, or type exact <strong>X, Y, Width, and Height</strong> values for pixel-perfect UI screenshots and store listings.</li>
  <li><strong>Pick the right export format and download:</strong> Export as lossless <strong>PNG</strong> for sharp UI text and logos, or choose <strong>WebP</strong> / high-quality <strong>JPG</strong> for photography. Download immediately with zero watermarks.</li>
</ol>

<h2>Standard Aspect Ratios &amp; Pixel Dimensions Cheat Sheet</h2>
<p>Using the right framing ratio before publishing prevents awkward automatic cropping on social feeds, search cards, and online stores:</p>
<table>
  <thead>
    <tr>
      <th>Platform / Use Case</th>
      <th>Recommended Ratio</th>
      <th>Ideal Export Size</th>
      <th>Recommended Format</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>YouTube Thumbnails &amp; Blog Hero Banners</td>
      <td><strong>16:9</strong> Widescreen</td>
      <td>1280 &times; 720 or 1200 &times; 675 px</td>
      <td>WebP or JPG</td>
    </tr>
    <tr>
      <td>Instagram Square, Avatars &amp; Product Grids</td>
      <td><strong>1:1</strong> Square</td>
      <td>1080 &times; 1080 or 1200 &times; 1200 px</td>
      <td>WebP or PNG</td>
    </tr>
    <tr>
      <td>Google Images, Slides &amp; Classic Photos</td>
      <td><strong>4:3</strong> Classic</td>
      <td>1200 &times; 900 px</td>
      <td>WebP or JPG</td>
    </tr>
    <tr>
      <td>Instagram Reels, TikTok &amp; YouTube Shorts</td>
      <td><strong>9:16</strong> Vertical</td>
      <td>1080 &times; 1920 px</td>
      <td>JPG or WebP</td>
    </tr>
    <tr>
      <td>DSLR Photography &amp; Print Postcards</td>
      <td><strong>3:2</strong> Photo</td>
      <td>1800 &times; 1200 px</td>
      <td>JPG or PNG</td>
    </tr>
  </tbody>
</table>

<h2>Free Image Cropping Tools for Business &amp; E-Commerce Teams</h2>
<p>Small businesses, agencies, and e-commerce sellers often waste hours fighting login walls or paying monthly seats just to trim product photos, team headshots, or client screenshots. A browser-local workflow gives your team a fast, repeatable pipeline at zero cost:</p>
<ul>
  <li><strong>Frame every product shot identically:</strong> Crop raw camera photos to <code>1:1</code> or <code>4:3</code> in <a href="/image-tools/crop-image">Crop Image</a> so catalog grids align cleanly.</li>
  <li><strong>Standardize exact dimensions:</strong> Follow up with <a href="/image-tools/resize-image">Resize Image</a> if your storefront requires exact pixel dimensions (such as 1200 &times; 1200 px).</li>
  <li><strong>Remove plain studio backdrops:</strong> Strip solid white or studio backgrounds into clean transparent cutouts with <a href="/image-tools/background-remover">Background Remover</a>.</li>
  <li><strong>Shrink file weight for Core Web Vitals:</strong> Pass finished assets through <a href="/image-tools/compress-image">Compress Image</a> or <a href="/image-tools/image-converter">Image Converter</a> to export lightweight WebP files—see our full <a href="/blog/compress-images-for-email-and-web">Image Compression Guide</a> for exact quality targets.</li>
</ul>

<h2>Cropping vs. Uncropping (AI Outpainting): Know the Difference</h2>
<p>Traditional <strong>cropping</strong> removes unwanted outer margins while keeping 100% authentic original pixels—making it the trustworthy standard for journalism, legal evidence, e-commerce specs, and brand photography. By contrast, <strong>uncropping (AI outpainting)</strong> uses generative models to invent new synthetic background pixels outside the original frame. In commercial contexts where product accuracy matters, stick to genuine pixel cropping and clean framing rather than synthetic outpainting that can distort product edges or text.</p>

<h2>Privacy &amp; Honest Browser Limits</h2>
<p>Unlike cloud editors that transmit your unpublished product launches, ID photos, or client screenshots to remote servers, <a href="/image-tools/crop-image">ToolsFlash Crop Image</a> runs strictly inside your browser tab using the native <strong>HTML5 Canvas API</strong>. You can open DevTools (F12 → Network) and verify zero file upload requests occur.</p>
<p><strong>Honest browser constraints:</strong></p>
<ul>
  <li>Cropping permanently removes pixels outside the selected rectangle in the exported copy (your original file on disk remains untouched).</li>
  <li>Supported raster inputs include JPG, PNG, WebP, GIF, and BMP; convert Apple HEIC files first via <a href="/image-tools/heic-to-jpg">HEIC to JPG</a> or package cropped scans into a document with <a href="/pdf-tools/jpg-to-pdf">JPG to PDF</a>.</li>
  <li>Ultra-high-resolution camera images above 8,000 px per side can consume noticeable RAM on older mobile browsers.</li>
</ul>

<h2>Start Cropping Photos Privately in Seconds</h2>
<p>Ready to frame crisp thumbnails, avatars, and product photos without signups, subscriptions, or server uploads? Open <a href="/image-tools/crop-image">ToolsFlash Crop Image</a> or explore our complete <a href="/image-tools">Image Tools</a> hub—and if you also work with documents, check our <a href="/blog/how-to-compress-pdf-without-losing-quality">PDF Compression Guide</a>.</p>`;

    const cropImageWordCount = cropImageArticleHtml
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ').length;
    const cropImageReadTime = Math.max(1, Math.ceil(cropImageWordCount / 220));

    await pool.query(
      `INSERT INTO posts (
        title, slug, excerpt, content,
        cover_image, cover_alt, cover_caption, og_image,
        category_id, author_id, created_by_user_id, related_tool,
        primary_keyword, secondary_keywords, search_intent, tags, faqs,
        seo_title, seo_description, canonical_url, noindex, is_featured,
        word_count, reading_time, status, publish_date
      ) VALUES (
        $1, $2, $3, $4,
        $5, $6, $7, $8,
        $9, $10, $11, $12,
        $13, $14::jsonb, $15, $16::jsonb, $17::jsonb,
        $18, $19, '', FALSE, TRUE,
        $20, $21, 'published', NOW()
      )
      ON CONFLICT (slug) DO NOTHING`,
      [
        'Best Online Image Cropper Tools Compared (Free, Private & No Watermarks)',
        'best-image-cropper-tool-for-perfect-photo-editing',
        'Compare the best free online image cropper tools for pricing, privacy, aspect ratios, and exact pixel control—plus how to crop JPG, PNG, and WebP locally in your browser.',
        cropImageArticleHtml,
        '/images/blog/best-image-cropper-tool-for-perfect-photo-editing.webp',
        'ToolsFlash browser-based image cropper showing a landscape photo framed with a rule-of-thirds grid, 1200x675 pixel dimensions, 16:9/1:1/4:3/9:16 aspect ratio presets, and a 100% browser zero-uploads privacy badge',
        'Crop JPG, PNG, and WebP images to exact aspect ratios or pixels locally in your browser with zero uploads and no watermarks.',
        '/images/blog/best-image-cropper-tool-for-perfect-photo-editing.webp',
        imgCatRow.rows[0]?.id ?? catRow.rows[0]?.id ?? null,
        authorRow.rows[0]?.id ?? null,
        adminRow.rows[0]?.id ?? null,
        'crop-image',
        'best online image cropper tool',
        JSON.stringify([
          'free image cropper online',
          'compare online image cropping tools',
          'crop image to aspect ratio',
          'photo cropper for business',
          'crop image without losing quality',
          'cropping vs uncropping images',
        ]),
        'comparison',
        JSON.stringify(['image-tools', 'crop-image', 'photo-editing', 'aspect-ratio', 'privacy', 'browser-tools']),
        JSON.stringify([
          {
            question: 'What is the best free online image cropper with no watermarks?',
            answer:
              'ToolsFlash Crop Image is one of the fastest free online image croppers because it runs 100% locally in your browser via HTML5 Canvas with 1:1, 4:3, 16:9, 3:2, and 9:16 presets, exact pixel inputs, zero uploads, and zero watermarks.',
          },
          {
            question: 'How much do popular online photo cropping tools cost?',
            answer:
              'Browser-local utilities like ToolsFlash Crop Image are completely free ($0) with no signup. Cloud suites such as Canva Pro, Fotor, and Adobe Express charge roughly $10 to $15 per month for premium exports, while Photoshop starts around $22.99 per month.',
          },
          {
            question: 'Which free image cropping tools are safe for business and e-commerce photos?',
            answer:
              'For confidential product launches, client screenshots, or commercial catalogs, choose a browser-local cropper like ToolsFlash Crop Image that processes files inside your device memory rather than uploading assets to third-party servers.',
          },
          {
            question: 'Does cropping an image online reduce its resolution or sharpness?',
            answer:
              'Cropping keeps full original pixel sharpness inside the selected rectangle. Export as lossless PNG for UI screenshots and graphics with sharp text, or high-quality WebP/JPG for photography.',
          },
          {
            question: 'What is the difference between cropping and uncropping an image?',
            answer:
              'Cropping trims away outer margins while keeping 100% authentic original pixels. Uncropping (AI outpainting) uses generative models to synthesize new pixels outside the original photo borders, which can introduce artifacts in commercial product images.',
          },
          {
            question: 'Can I crop a photo to exact pixel dimensions like 1200x675 or 1080x1080?',
            answer:
              'Yes. In ToolsFlash Crop Image, select Free mode or a ratio preset and type exact X, Y, Width, and Height pixel numbers before exporting as PNG, JPG, or WebP.',
          },
        ]),
        'Best Online Image Cropper Tools Compared (2026) | ToolsFlash',
        'Compare the best free online image croppers for pricing, privacy, and pixel accuracy. Learn how to crop JPG, PNG, and WebP locally with zero uploads.',
        cropImageWordCount,
        cropImageReadTime,
      ]
    );
    console.log('[db:init] Verified flagship Image Cropper SEO+GEO+AEO blog post (best-image-cropper-tool-for-perfect-photo-editing).');

    // 6. Summary counts
    const counts = await pool.query(`
      SELECT
        (SELECT COUNT(*)::int FROM users) AS users,
        (SELECT COUNT(*)::int FROM categories) AS categories,
        (SELECT COUNT(*)::int FROM authors) AS authors,
        (SELECT COUNT(*)::int FROM posts) AS posts,
        (SELECT COUNT(*)::int FROM contact_messages) AS messages,
        (SELECT COUNT(*)::int FROM redirects) AS redirects
    `);
    const row = counts.rows[0];
    console.log('\n[db:init] PostgreSQL CMS ready:');
    console.log(`  users=${row.users} | categories=${row.categories} | authors=${row.authors} | posts=${row.posts} | messages=${row.messages} | redirects=${row.redirects}`);
    console.log('\nNext steps:');
    console.log('  1. Start dev server: npm run dev');
    console.log('  2. Open CMS login:   http://localhost:4321/admin (or /login)\n');
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  fail(err instanceof Error ? err.message : String(err));
});
