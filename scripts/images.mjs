// Generates optimised and brand images into public/assets/img.
// Source screenshots are not stored in the repo twice: the originals live in
// public/assets/img/hex-and-hollow and are re-encoded only when smaller.
// Usage: node scripts/images.mjs [path-to-large-sources-dir]
import fs from 'node:fs';
import path from 'node:path';
import { decodePng, encodePng, resizeToWidth } from '../src/lib/png.mjs';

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

// Brand art (favicon, Open Graph card, touch icon) is generated at build time: see src/lib/brand.mjs.
console.log('images done');
