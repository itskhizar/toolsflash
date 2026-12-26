import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';

// PDF tools (11)
import { rotatePdfBytes } from '@/tools/rotate-pdf/logic';
import { deletePdfPagesBytes } from '@/tools/delete-pdf-pages/logic';
import { embedSignatureOnPdf } from '@/tools/sign-pdf/logic';
import { rearrangePdfPages } from '@/tools/rearrange-pdf/logic';
import { cropPdfMargins, mmToPt } from '@/tools/crop-pdf/logic';
import { addPageNumbersToPdf, formatPageNumberLabel } from '@/tools/add-page-numbers-pdf/logic';
import { watermarkPdfBytes } from '@/tools/watermark-pdf/logic';
import { protectPdfBytes } from '@/tools/protect-pdf/logic';
import { unlockPdfBytes } from '@/tools/unlock-pdf/logic';
import { buildPngFilename, estimateRasterMegapixels } from '@/tools/pdf-to-png/logic';
import { extractEmbeddedImagesFromPdf } from '@/tools/extract-pdf-images/logic';

// Image tools (18)
import { computeCenteredCrop, clampCropRect } from '@/tools/crop-image/logic';
import { parseImageMetadata } from '@/tools/image-metadata-viewer/logic';
import { parseSvgDimensions, sanitizeSvgMarkup } from '@/tools/svg-to-png/logic';
import { computeTransformedDimensions } from '@/tools/flip-image/logic';
import { applyGrayscaleToRgba } from '@/tools/grayscale-image/logic';
import { computeFramedCanvasSize } from '@/tools/add-border-image/logic';
import { computeSquareCenterCrop } from '@/tools/round-crop-image/logic';
import { getAnchorCoordinates, wrapTextLines } from '@/tools/add-text-to-image/logic';
import { computeCombinedLayout } from '@/tools/combine-images/logic';
import { computeGridTiles } from '@/tools/split-image/logic';
import { computeCollageCells } from '@/tools/photo-collage/logic';
import { pixelateRgbaRegion } from '@/tools/pixelate-image/logic';
import { buildConvertedFilename } from '@/tools/webp-to-jpg/logic';
import { computeCompressionDelta } from '@/tools/png-to-jpg/logic';
import { buildPngOutputName } from '@/tools/jpg-to-png/logic';
import { buildTiffOutputName, isTiffFilename } from '@/tools/tiff-to-jpg/logic';
import { buildAvifOutputName } from '@/tools/avif-to-jpg/logic';
import { buildGifOutputName } from '@/tools/gif-to-png/logic';

// Video & Audio tools (10)
import { buildVideoConvertArgs } from '@/tools/video-converter/logic';
import { buildMp4ToMp3Args } from '@/tools/mp4-to-mp3/logic';
import { buildCompressVideoArgs, calculateVideoSavings } from '@/tools/compress-video/logic';
import { buildVideoToGifArgs } from '@/tools/video-to-gif/logic';
import { buildExtractAudioArgs } from '@/tools/extract-audio/logic';
import { buildTrimVideoArgs } from '@/tools/trim-video/logic';
import { buildMuteVideoArgs } from '@/tools/mute-video/logic';
import { buildResizeVideoArgs, normalizeEvenWidth } from '@/tools/resize-video/logic';
import { buildAudioConvertArgs } from '@/tools/audio-converter/logic';
import { buildMp4ToWavArgs } from '@/tools/mp4-to-wav/logic';

// Text tools (5)
import { computeLineDiff } from '@/tools/text-diff/logic';
import { deduplicateLines } from '@/tools/remove-duplicate-lines/logic';
import { generateLoremIpsum } from '@/tools/lorem-ipsum-generator/logic';
import { runFindAndReplace } from '@/tools/find-and-replace/logic';
import { generateBatchSlugs, generateSlug } from '@/tools/slug-generator/logic';

// Calculators (2)
import { calculateGpa } from '@/tools/gpa-calculator/logic';
import { addDurationToDate, calculateDateDifference } from '@/tools/date-difference-calculator/logic';

// Developer tools (9)
import { convertCsvToJson } from '@/tools/csv-to-json/logic';
import { evaluateRegex } from '@/tools/regex-tester/logic';
import { decodeUrlText, encodeUrlText, parseQueryParams } from '@/tools/url-encoder-decoder/logic';
import { computeAllHashes, md5Bytes, verifyChecksum } from '@/tools/hash-generator/logic';
import { generateUuidBatch, generateUuidV4, generateUuidV7 } from '@/tools/uuid-generator/logic';
import { contrastRatio, hexToRgb, rgbToHex, rgbToHsl } from '@/tools/color-converter/logic';
import { jsonToXml } from '@/tools/json-to-xml/logic';
import { xmlToJson } from '@/tools/xml-to-json/logic';
import { xmlToCsv } from '@/tools/xml-to-csv/logic';

// Data & Spreadsheet tools (4)
import { csvTextToXlsxBytes } from '@/tools/csv-to-excel/logic';
import { readWorkbookSheets, sheetToCsvText } from '@/tools/excel-to-csv/logic';
import { splitCsvText } from '@/tools/split-csv/logic';
import { splitWorkbookBySheets, splitWorkbookSheetByRows } from '@/tools/split-excel/logic';

// Registry & schema checks
import { ALL_TOOL_CONFIGS, LIVE_TOOL_CONFIGS } from '@/data/tools';
import { buildSoftwareApplicationSchema } from '@/lib/seo';
import { CATEGORIES, getToolUrl } from '@/lib/tool-types';

const TINY_PNG = Uint8Array.from(
  Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64'
  )
);

async function makePdf(pages: number): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i++) {
    const page = doc.addPage([400, 600]);
    page.drawText(`Sample page ${i + 1}`, { x: 40, y: 540, size: 16 });
  }
  return doc.save();
}

describe('Wave 2 — 11 New PDF Tools', () => {
  it('rotates, deletes, signs, rearranges, crops, numbers, and watermarks PDFs', async () => {
    const pdf3 = await makePdf(3);

    const rotated = await rotatePdfBytes(pdf3, 90, '1-2');
    expect(rotated.rotatedCount).toBe(2);
    expect(rotated.totalPages).toBe(3);
    const rotDoc = await PDFDocument.load(rotated.bytes);
    expect(rotDoc.getPage(0).getRotation().angle).toBe(90);
    expect(rotDoc.getPage(2).getRotation().angle).toBe(0);

    const deleted = await deletePdfPagesBytes(pdf3, [2]);
    expect(deleted.remainingPageCount).toBe(2);
    await expect(deletePdfPagesBytes(pdf3, [1, 2, 3])).rejects.toThrow();

    const signed = await embedSignatureOnPdf(pdf3, TINY_PNG, {
      pageNumber: 3,
      placement: 'bottom-right',
      widthPercent: 25,
    });
    expect(signed.totalPages).toBe(3);

    const reordered = await rearrangePdfPages(pdf3, [3, 1, 2]);
    expect(reordered.outputPageCount).toBe(3);

    expect(mmToPt(10)).toBeCloseTo(28.3465, 2);
    const cropped = await cropPdfMargins(pdf3, { top: 20, right: 20, bottom: 20, left: 20 });
    expect(cropped.croppedCount).toBe(3);

    expect(formatPageNumberLabel(2, 5, 'page-n-of-total')).toBe('Page 2 of 5');
    const numbered = await addPageNumbersToPdf(pdf3, {
      format: 'page-n',
      position: 'bottom-center',
      startNumber: 1,
      skipFirstPage: false,
      fontSize: 12,
      marginPt: 24,
    });
    expect(numbered.totalPages).toBe(3);
    expect(numbered.numberedCount).toBe(3);

    const watermarked = await watermarkPdfBytes(pdf3, {
      text: 'CONFIDENTIAL',
      orientation: 'diagonal',
      layout: 'center',
      opacity: 0.25,
      fontSize: 36,
      colorHex: '#cc0000',
    });
    expect(watermarked.totalPages).toBe(3);
  });

  it('protects & unlocks PDFs with known password, and runs PDF-to-PNG / image extractor helpers', async () => {
    const pdf2 = await makePdf(2);
    const enc = await protectPdfBytes(pdf2, {
      userPassword: 'secret-pass',
      ownerPassword: 'owner-pass',
      permissions: {
        printing: true,
        copying: false,
        modifying: false,
      },
    });
    expect(enc.totalPages).toBe(2);

    await expect(unlockPdfBytes(enc.bytes, 'wrong-password')).rejects.toThrow();
    const unlocked = await unlockPdfBytes(enc.bytes, 'secret-pass');
    expect(unlocked.totalPages).toBe(2);
    const plain = await PDFDocument.load(unlocked.bytes);
    expect(plain.getPageCount()).toBe(2);

    expect(buildPngFilename('report.pdf', 3, 12)).toBe('report-page-03.png');
    expect(estimateRasterMegapixels(612, 792, 2)).toBeGreaterThan(1);

    const extracted = await extractEmbeddedImagesFromPdf(pdf2);
    expect(Array.isArray(extracted.images)).toBe(true);
  }, 15_000);
});

describe('Wave 2 — 18 New Image Tools', () => {
  it('computes crop, EXIF/PNG metadata, SVG dims, flip, grayscale, border, round crop & text overlay', () => {
    expect(computeCenteredCrop(1600, 900, 1)).toEqual({ x: 350, y: 0, width: 900, height: 900 });
    expect(clampCropRect({ x: -10, y: 50, width: 2000, height: 100 }, 800, 600)).toEqual({
      x: 0,
      y: 50,
      width: 800,
      height: 100,
    });

    const meta = parseImageMetadata(TINY_PNG, 'pixel.png', 'image/png');
    expect(meta.format).toBe('PNG');
    expect(meta.width).toBe(1);
    expect(meta.height).toBe(1);

    const svgDims = parseSvgDimensions('<svg viewBox="0 0 240 120"><rect width="240" height="120"/></svg>');
    expect(svgDims.width).toBe(240);
    expect(svgDims.height).toBe(120);
    expect(sanitizeSvgMarkup('<svg><script>alert(1)</script><circle r="5"/></svg>')).not.toContain('<script');

    expect(computeTransformedDimensions(800, 600, 90)).toEqual({ width: 600, height: 800 });

    const rgba = new Uint8ClampedArray([255, 0, 0, 255]);
    const gray = applyGrayscaleToRgba(rgba, { intensity: 100, contrast: 0, brightness: 0, sepia: false });
    expect(gray[0]).toBe(gray[1]);
    expect(gray[1]).toBe(gray[2]);

    const framed = computeFramedCanvasSize(400, 300, 20, 'solid');
    expect(framed.canvasWidth).toBe(440);
    expect(framed.canvasHeight).toBe(340);
    expect(framed.left).toBe(20);
    expect(framed.top).toBe(20);

    expect(computeSquareCenterCrop(1200, 800)).toEqual({ x: 200, y: 0, size: 800 });
    expect(wrapTextLines('one two three four', 8).length).toBeGreaterThan(1);
    expect(getAnchorCoordinates(1000, 500, 'center', 20)).toEqual({
      x: 500,
      y: 250,
      textAlign: 'center',
      textBaseline: 'middle',
    });
  });

  it('computes combine, grid split, collage, pixelation, and format conversion helpers', () => {
    const combined = computeCombinedLayout(
      [
        { width: 400, height: 300 },
        { width: 400, height: 200 },
      ],
      'vertical',
      10,
      false
    );
    expect(combined.canvasWidth).toBe(400);
    expect(combined.canvasHeight).toBe(510);

    expect(computeGridTiles(900, 600, 2, 3)).toHaveLength(6);
    expect(computeCollageCells('2x2-grid', 1000, 1000, 20)).toHaveLength(4);

    const grid = new Uint8ClampedArray(4 * 4 * 4).fill(100);
    grid[0] = 200;
    const pix = pixelateRgbaRegion(grid, 4, 4, { x: 0, y: 0, width: 4, height: 4 }, 2);
    expect(pix.length).toBe(grid.length);

    expect(buildConvertedFilename('photo.webp', 'jpg')).toBe('photo.jpg');
    expect(computeCompressionDelta(1000, 400).savedPercent).toBe(60);
    expect(buildPngOutputName('pic.jpeg')).toBe('pic.png');
    expect(isTiffFilename('scan.TIF')).toBe(true);
    expect(buildTiffOutputName('scan.tiff', 'jpg')).toBe('scan.jpg');
    expect(buildAvifOutputName('hero.avif', 'jpg')).toBe('hero.jpg');
    expect(buildGifOutputName('anim.gif', 'png')).toBe('anim.png');
  });
});

describe('Wave 2 — 10 Video & Audio Tools (FFmpeg CLI Builders)', () => {
  it('builds safe deterministic FFmpeg arguments for all 10 media tools', () => {
    expect(buildVideoConvertArgs('in.mov', 'out.mp4', 'mp4', 'balanced')).toContain('libx264');
    expect(buildMp4ToMp3Args('in.mp4', 'out.mp3', '192k')).toContain('192k');
    expect(buildCompressVideoArgs('in.mp4', 'out.mp4', 'strong', '720')).toContain('33');
    expect(calculateVideoSavings(10_000_000, 4_000_000).savedPercent).toBe(60);

    const gifArgs = buildVideoToGifArgs('in.mp4', 'out.gif', {
      format: 'gif',
      startSec: 1,
      durationSec: 4,
      fps: 10,
      width: 480,
    });
    expect(gifArgs.join(' ')).toContain('palettegen');

    expect(buildExtractAudioArgs('in.mp4', 'out.ogg', 'ogg', '192k')).toContain('libvorbis');
    expect(buildTrimVideoArgs('in.mp4', 'out.mp4', 2, 10, false)).toContain('copy');
    expect(buildMuteVideoArgs('in.mp4', 'out.mp4')).toContain('-an');
    expect(normalizeEvenWidth(721)).toBe(720);
    expect(buildResizeVideoArgs('in.mp4', 'out.mp4', 720).join(' ')).toContain('scale=720:-2');
    expect(buildAudioConvertArgs('in.m4a', 'out.wav', 'wav', '192k')).toContain('pcm_s16le');
    expect(buildMp4ToWavArgs('in.mp4', 'out.wav', 'wav', 44100, 2)).toContain('44100');
  });
});

describe('Wave 2 — 5 Text Tools & 2 Calculators', () => {
  it('computes text diff, dedupe, lorem ipsum, find/replace, and slugs', () => {
    const diff = computeLineDiff('a\nb\nc', 'a\nx\nc');
    expect(diff.addedCount).toBe(1);
    expect(diff.removedCount).toBe(1);

    const deduped = deduplicateLines('apple\nBanana\napple\n', {
      caseInsensitive: true,
      trimWhitespace: true,
      removeBlankLines: true,
      keepOccurrence: 'first',
      sort: 'asc',
    });
    expect(deduped.output).toBe('apple\nBanana');
    expect(deduped.duplicatesRemoved).toBe(1);

    const lorem = generateLoremIpsum({
      unit: 'paragraphs',
      count: 2,
      startWithClassic: true,
      format: 'plain',
    });
    expect(lorem.output.startsWith('Lorem ipsum')).toBe(true);

    const replaced = runFindAndReplace('cat dog cat', 'cat', 'fox', {
      caseSensitive: false,
      wholeWord: true,
      useRegex: false,
    });
    expect(replaced.output).toBe('fox dog fox');
    expect(replaced.matchCount).toBe(2);

    expect(
      generateSlug('Café & Résumé: Best Tools 2026!', {
        separator: '-',
        removeStopWords: false,
        maxLength: 0,
      })
    ).toBe('cafe-resume-best-tools-2026');
    expect(generateBatchSlugs('Hello World\nSecond Title')).toHaveLength(2);
  });

  it('computes semester & cumulative GPA and exact calendar/business date differences', () => {
    const gpa = calculateGpa(
      [
        { id: '1', name: 'Math', credits: 4, grade: 'A' },
        { id: '2', name: 'History', credits: 3, grade: 'B' },
      ],
      { cumulativeGpa: 3.5, completedCredits: 30 }
    );
    expect(gpa.semesterGpa).toBeCloseTo(3.57, 2);
    expect(gpa.cumulativeGpa).toBeCloseTo(3.51, 2);

    const diff = calculateDateDifference('2026-01-01', '2026-01-11', false);
    expect(diff.totalDays).toBe(10);
    expect(diff.businessDays + diff.weekendDays).toBe(10);

    const added = addDurationToDate('2026-01-31', 1, 'months', 'add');
    expect(added.resultIso).toBe('2026-02-28');
  });
});

describe('Wave 2 — 9 Developer Tools & 4 Data Tools', () => {
  it('converts CSV/JSON/XML, tests regex, encodes URLs, hashes MD5/SHA, generates UUIDs & converts colors', async () => {
    const jsonRes = await convertCsvToJson('name,age\nAli,28\nSara,31', {
      delimiter: 'auto',
      hasHeader: true,
      dynamicTyping: true,
      indent: 2,
    });
    expect(JSON.parse(jsonRes.output)).toEqual([
      { name: 'Ali', age: 28 },
      { name: 'Sara', age: 31 },
    ]);

    const regexRes = evaluateRegex('(\\w+)@(\\w+\\.\\w+)', 'g', 'Contact hi@toolsflash.org today');
    expect(regexRes.matches).toHaveLength(1);
    expect(regexRes.matches[0].groups[0]).toBe('hi');

    expect(decodeUrlText(encodeUrlText('a b&c=1', 'component'), 'component')).toBe('a b&c=1');
    expect(parseQueryParams('https://toolsflash.org?a=1&b=hello%20world').params).toHaveLength(2);

    expect(md5Bytes(new TextEncoder().encode('abc'))).toBe('900150983cd24fb0d6963f7d28e17f72');
    const hashes = await computeAllHashes(new TextEncoder().encode('abc'));
    expect(hashes.sha256).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(verifyChecksum(hashes.sha256.toUpperCase(), hashes).algorithm).toBe('sha256');

    expect(generateUuidV4()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
    );
    expect(generateUuidV7()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
    );
    expect(
      generateUuidBatch({
        version: 'v4',
        count: 5,
        uppercase: true,
        removeHyphens: false,
        wrapQuotes: false,
      })
    ).toHaveLength(5);

    const rgb = hexToRgb('#be123c');
    expect(rgb).not.toBeNull();
    if (rgb) {
      expect(rgbToHex(rgb)).toBe('#be123c');
      expect(rgbToHsl(rgb).s).toBeGreaterThan(70);
    }
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1);

    const xmlRes = jsonToXml('{"user":{"name":"Ali","age":28}}', {
      rootName: 'root',
      itemName: 'item',
      indent: 2,
      includeDeclaration: true,
    });
    expect(xmlRes.xml).toContain('<name>Ali</name>');

    const backJson = xmlToJson(
      '<root><item id="1"><name>Ali</name></item><item id="2"><name>Sara</name></item></root>'
    );
    expect(JSON.parse(backJson.json)).toBeDefined();

    const xmlCsv = xmlToCsv(
      '<rows><row><name>Ali</name><city>Lahore</city></row><row><name>Sara</name><city>Karachi</city></row></rows>'
    );
    expect(xmlCsv.csv).toContain('name,city');
    expect(xmlCsv.rows).toHaveLength(2);
  });

  it('converts CSV <-> Excel and splits CSV & Excel workbooks cleanly', async () => {
    const csvSample = 'id,product,price\n1,Pen,1.5\n2,Book,9.0\n3,Bag,24.5\n4,Lamp,18.0';
    const xlsxRes = await csvTextToXlsxBytes(csvSample, { sheetName: 'Products', delimiter: 'auto' });
    expect(xlsxRes.bytes[0]).toBe(0x50); // ZIP / XLSX magic bytes PK
    expect(xlsxRes.rowCount).toBe(5);

    const sheets = await readWorkbookSheets(xlsxRes.bytes);
    expect(sheets[0].name).toBe('Products');
    const backCsv = await sheetToCsvText(xlsxRes.bytes, 'Products', ',');
    expect(backCsv).toContain('id,product,price');
    expect(backCsv).toContain('Book');

    const csvChunks = await splitCsvText(csvSample, {
      mode: 'rows',
      rowsPerFile: 2,
      parts: 2,
      repeatHeader: true,
    });
    expect(csvChunks.chunks).toHaveLength(2);
    expect(csvChunks.chunks[1].csvText).toContain('id,product,price');

    const bySheets = await splitWorkbookBySheets(xlsxRes.bytes, 'products');
    expect(bySheets).toHaveLength(1);
    const byRows = await splitWorkbookSheetByRows(xlsxRes.bytes, 'Products', 2, true, 'products');
    expect(byRows).toHaveLength(2);
  });

  it('validates unified registry schema output (WebApplication, no fake aggregateRating, unique slugs)', () => {
    const slugSet = new Set(ALL_TOOL_CONFIGS.map((t) => t.slug));
    expect(slugSet.size).toBe(ALL_TOOL_CONFIGS.length);

    for (const tool of LIVE_TOOL_CONFIGS) {
      const schema = buildSoftwareApplicationSchema({
        name: tool.name,
        description: tool.seoDescription,
        url: `https://toolsflash.org${getToolUrl(tool)}`,
        category: CATEGORIES[tool.category].name,
        applicationCategory: tool.applicationCategory,
      });
      expect(schema['@type']).toBe('WebApplication');
      expect(schema.operatingSystem).toBe('Any');
      expect(schema.browserRequirements).toBe('Requires JavaScript');
      expect(schema).not.toHaveProperty('aggregateRating');
      expect(schema).not.toHaveProperty('review');
    }
  });
});
