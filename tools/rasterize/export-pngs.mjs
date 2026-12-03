/**
 * AARVIA brand asset rasterizer.
 * Converts production SVGs into transparent PNGs at the exact sizes
 * required by the Logo Specification document.
 *
 * Usage:  node export-pngs.mjs
 */
import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(process.cwd(), '../..');
const read = (p) => readFileSync(resolve(ROOT, p), 'utf8');

/**
 * Render one SVG to PNG at a target width (aspect preserved).
 */
function render(svgPath, outPath, width, bg) {
  const svg = read(svgPath);
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    background: bg || undefined,
    font: { loadSystemFonts: true },
  });
  const png = resvg.render().asPng();
  mkdirSync(dirname(resolve(ROOT, outPath)), { recursive: true });
  writeFileSync(resolve(ROOT, outPath), png);
  console.log(`OK  ${outPath}  (${width}px wide)`);
}

/* ── Logo exports ─────────────────────────────────────────── */

// Primary horizontal logo — transparent, 3 scales
render('assets/brand/logo/aarvia-primary.svg',      'assets/brand/logo/aarvia-primary.png',      1170); // 390 x 3
render('assets/brand/logo/aarvia-primary.svg',      'assets/brand/logo/aarvia-primary@2x.png',    780);
render('assets/brand/logo/aarvia-primary-dark.svg', 'assets/brand/logo/aarvia-primary-dark.png',  1170);

// Icon-only symbol — transparent
render('assets/brand/logo/aarvia-symbol.svg',        'assets/brand/logo/aarvia-symbol.png',        360);
render('assets/brand/logo/aarvia-compact.svg',       'assets/brand/logo/aarvia-compact.png',       128);

// Monochrome
render('assets/brand/logo/aarvia-monochrome-light.svg', 'assets/brand/logo/aarvia-monochrome-light.png', 1170);
render('assets/brand/logo/aarvia-monochrome-dark.svg',  'assets/brand/logo/aarvia-monochrome-dark.png',  1170);

/* ── App icon exports (all major platforms) ───────────────── */

render('assets/brand/app-icon/aarvia-icon.svg', 'assets/brand/app-icon/aarvia-icon-1024.png', 1024);
render('assets/brand/app-icon/aarvia-icon.svg', 'assets/brand/app-icon/aarvia-icon-512.png',  512);
render('assets/brand/app-icon/aarvia-icon.svg', 'assets/brand/app-icon/aarvia-icon-192.png',  192);
render('assets/brand/app-icon/aarvia-icon.svg', 'assets/brand/app-icon/aarvia-icon-180.png',  180);
render('assets/brand/app-icon/aarvia-icon.svg', 'assets/brand/app-icon/aarvia-icon-152.png',  152);
render('assets/brand/app-icon/aarvia-icon.svg', 'assets/brand/app-icon/aarvia-icon-48.png',   48);

/* ── Favicon ──────────────────────────────────────────────── */

render('assets/brand/favicon/aarvia-favicon.svg', 'assets/brand/favicon/aarvia-favicon-32.png', 32);

/* ── Landscape / wide previews (navy bg baked in via SVG rect) */

render('assets/brand/logo/aarvia-landscape-16x9.svg', 'assets/brand/previews/aarvia-landscape-preview.png', 1600);
render('assets/brand/logo/aarvia-wide-2x1.svg',       'assets/brand/previews/aarvia-wide-preview.png',      1200);

/* ── Square preview (icon on navy) for brand sheet ───────── */

render('assets/brand/app-icon/aarvia-icon.svg', 'assets/brand/previews/aarvia-square-preview.png', 1024);

console.log('\nAll PNG exports complete.');
