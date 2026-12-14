// Generates .qa/loader.js: a Playwright snippet that serves dist/ from memory on
// https://portfolio.test/ for environments where the browser cannot reach local files or ports.
// Usage: node scripts/qa-loader.mjs [path ...]   (default: every file under dist/)
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '../dist');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.pdf': 'application/pdf', '.xml': 'application/xml', '.txt': 'text/plain' };
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const files = Object.fromEntries(walk(root).map((f) => ['/' + path.relative(root, f), { t: types[path.extname(f)] || 'application/octet-stream', b: fs.readFileSync(f).toString('base64') }]));
const out = path.resolve(import.meta.dirname, '../.qa');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'files.json'), JSON.stringify(files));
fs.writeFileSync(path.join(out, 'loader.js'), `async (page) => {
  const files = ${JSON.stringify(files)};
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'; const toBytes = (b64) => { const n = b64.length; const pad = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0; const u = new Uint8Array(n / 4 * 3 - pad); let o = 0; for (let i = 0; i < n; i += 4) { const a = A.indexOf(b64[i]), b = A.indexOf(b64[i + 1]), c = A.indexOf(b64[i + 2]), d = A.indexOf(b64[i + 3]); const v = (a << 18) | (b << 12) | ((c < 0 ? 0 : c) << 6) | (d < 0 ? 0 : d); if (o < u.length) u[o++] = v >> 16 & 255; if (o < u.length) u[o++] = v >> 8 & 255; if (o < u.length) u[o++] = v & 255; } return typeof Buffer !== 'undefined' ? Buffer.from(u) : u; };
  await page.route('https://portfolio.test/**', (route) => {
    let p = route.request().url().slice('https://portfolio.test'.length).split('?')[0].split('#')[0];
    if (p.endsWith('/')) p += 'index.html';
    const f = files[p];
    if (!f) return route.fulfill({ status: 404, contentType: 'text/plain', body: 'not found' });
    return route.fulfill({ status: 200, contentType: f.t, body: toBytes(f.b) });
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('https://portfolio.test/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  return page.title();
}`);
console.log('files:', Object.keys(files).length, 'loader KB:', (fs.statSync(path.join(out, 'loader.js')).size / 1024).toFixed(0));
