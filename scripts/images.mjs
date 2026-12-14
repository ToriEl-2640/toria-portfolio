// Generates optimised and brand images into public/assets/img.
// Source screenshots are not stored in the repo twice: the originals live in
// public/assets/img/hex-and-hollow and are re-encoded only when smaller.
// Usage: node scripts/images.mjs [path-to-large-sources-dir]
import fs from 'node:fs';
import path from 'node:path';
import { decodePng, encodePng, resizeToWidth, canvas, ring, disc } from '../src/lib/png.mjs';

const root = path.resolve(import.meta.dirname, '..');
const img = (...p) => path.join(root, 'public/assets/img', ...p);
const srcDir = process.argv[2];

// 1. Large source screenshots -> resized copies
if (srcDir) {
  const jobs = [['00-overview.png', 'overview.png', 1100], ['14-desktop-map.png', 'desktop-map.png', 900]];
  for (const [from, to, w] of jobs) {
    const out = encodePng(resizeToWidth(decodePng(fs.readFileSync(path.join(srcDir, from))), w));
    fs.writeFileSync(img('hex-and-hollow', to), out);
    console.log(`${to}: ${(out.length / 1024).toFixed(0)} KB`);
  }
}

// 2. Re-encode existing screenshots only if it makes them smaller
for (const f of fs.readdirSync(img('hex-and-hollow')).filter((f) => /^\d\d-.*\.png$/.test(f))) {
  const file = img('hex-and-hollow', f);
  const before = fs.readFileSync(file);
  const after = encodePng(decodePng(before));
  if (after.length < before.length) fs.writeFileSync(file, after);
}

// 3. Brand art: Open Graph card and touch icon (shapes only, no text)
const NAVY = [14, 26, 38], GOLD = [176, 146, 85], TEAL = [86, 160, 168], IVORY = [246, 241, 231];
function trio(c, cx, cy, r, stroke) {
  const d = r * 0.62;
  ring(c, cx, cy - d * 0.9, r, stroke, GOLD);
  ring(c, cx - d, cy + d * 0.85, r, stroke, TEAL);
  ring(c, cx + d, cy + d * 0.85, r, stroke, IVORY, 0.85);
  disc(c, cx, cy + d * 0.27, stroke * 1.6, GOLD);
}
const og = canvas(1200, 630, NAVY);
trio(og, 820, 300, 150, 3);
for (let i = 0; i < 3; i++) disc(og, 120 + i * 26, 540, 5, i === 0 ? GOLD : i === 1 ? TEAL : IVORY);
fs.writeFileSync(img('og-image.png'), encodePng(og));
const icon = canvas(180, 180, NAVY);
trio(icon, 90, 86, 40, 2.4);
fs.writeFileSync(img('apple-touch-icon.png'), encodePng(icon));
console.log('brand images written');
