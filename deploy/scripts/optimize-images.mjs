#!/usr/bin/env node
/**
 * ToolsFlash Upload-Time Image Optimizer (Low-Memory VPS Friendly)
 *
 * Converts any source PNG/JPG/WebP/SVG into responsive WebP variants (480w, 800w, 1200w)
 * plus optional 4:3 and 1:1 aspect crops for Google Images & Article JSON-LD structured data.
 *
 * Usage:
 *   node deploy/scripts/optimize-images.mjs <input-file> --out <dir> --name <descriptive-slug>
 *
 * Example:
 *   node deploy/scripts/optimize-images.mjs ./raw/merge-step-1.png --out public/images/blog --name merge-pdf-files-step-1
 */

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const WIDTHS = [480, 800, 1200];

function parseArgs(argv) {
  const args = { input: '', outDir: 'public/images/blog', name: '', quality: 82 };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--') && !args.input) {
      args.input = token;
    } else if (token === '--out' && argv[i + 1]) {
      args.outDir = argv[++i];
    } else if (token === '--name' && argv[i + 1]) {
      args.name = argv[++i];
    } else if (token === '--quality' && argv[i + 1]) {
      args.quality = Math.max(40, Math.min(95, Number(argv[++i]) || 82));
    }
  }
  return args;
}

function sanitizeSlug(raw) {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

async function main() {
  const { input, outDir, name, quality } = parseArgs(process.argv.slice(2));
  if (!input) {
    console.error(
      'Usage: node deploy/scripts/optimize-images.mjs <input-file> --out <dir> --name <descriptive-slug> [--quality 82]'
    );
    process.exit(1);
  }

  const inputPath = path.resolve(input);
  if (!fs.existsSync(inputPath)) {
    console.error(`Input file not found: ${inputPath}`);
    process.exit(1);
  }

  const baseName = sanitizeSlug(name || path.basename(inputPath, path.extname(inputPath)));
  const resolvedOut = path.resolve(outDir);
  fs.mkdirSync(resolvedOut, { recursive: true });

  // Constrain Sharp concurrency to protect low-memory 2 GB VPS environments
  sharp.concurrency(2);
  sharp.cache(false);

  const generated = [];

  // 1. Canonical 16:9 hero WebP (1200x675)
  const mainOut = path.join(resolvedOut, `${baseName}.webp`);
  await sharp(inputPath)
    .resize(1200, 675, { fit: 'cover', position: 'center' })
    .webp({ quality, effort: 5 })
    .toFile(mainOut);
  generated.push(mainOut);

  // 2. Responsive srcset widths (16:9)
  for (const w of WIDTHS) {
    const h = Math.round((w * 9) / 16);
    const outFile = path.join(resolvedOut, `${baseName}-${w}w.webp`);
    await sharp(inputPath)
      .resize(w, h, { fit: 'cover', position: 'center' })
      .webp({ quality, effort: 5 })
      .toFile(outFile);
    generated.push(outFile);
  }

  // 3. Structured-data aspect ratios (4:3 and 1:1) for Google Discover & BlogPosting JSON-LD
  const out4x3 = path.join(resolvedOut, `${baseName}-4x3.webp`);
  await sharp(inputPath)
    .resize(1200, 900, { fit: 'cover', position: 'center' })
    .webp({ quality, effort: 5 })
    .toFile(out4x3);
  generated.push(out4x3);

  const out1x1 = path.join(resolvedOut, `${baseName}-1x1.webp`);
  await sharp(inputPath)
    .resize(900, 900, { fit: 'cover', position: 'center' })
    .webp({ quality, effort: 5 })
    .toFile(out1x1);
  generated.push(out1x1);

  console.log(`Generated ${generated.length} WebP variants for "${baseName}":`);
  for (const file of generated) {
    const kb = (fs.statSync(file).size / 1024).toFixed(1);
    console.log(`  - ${path.relative(process.cwd(), file)} (${kb} KB)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
