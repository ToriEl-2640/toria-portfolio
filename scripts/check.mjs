// Quality gate for the built site (dist/). Fails (exit 1) on errors; prints warnings
// for content still to be completed. Usage: npm run build && npm run check
import fs from 'node:fs';
import path from 'node:path';
import { checkThemes } from './contrast.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/site.json'), 'utf8'));
const base = process.env.BASE_PATH || site.basePath;
const errors = [], warnings = [];
const err = (p, m) => errors.push(`${p}: ${m}`);

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const pages = walk(DIST).filter((f) => f.endsWith('.html'));
const idsByPage = new Map();
const rel = (f) => path.relative(DIST, f);
const ids = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const htmlOf = new Map(pages.map((f) => [f, fs.readFileSync(f, 'utf8')]));
for (const [f, h] of htmlOf) idsByPage.set(f, ids(h));

function resolveInternal(from, href) {
  let [p, hash] = href.split('#');
  if (p === '') return { file: from, hash };
  if (base !== '/' && p.startsWith(base)) p = p.slice(base.length - 1);
  let target = p.startsWith('/') ? path.join(DIST, p) : path.resolve(path.dirname(from), p);
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
  return { file: target, hash };
}

let linkCount = 0, imgCount = 0, placeholders = 0;
for (const [f, h] of htmlOf) {
  const p = rel(f);
  if (p.startsWith('admin')) {
    if (!/noindex/.test(h) || !/connect-src https:\/\/api\.github\.com;/.test(h) || /unsafe-inline|unsafe-eval/.test(h)) err(p, 'admin page must be noindex with a strict CSP');
    continue;
  }
  const count = (re) => (h.match(re) || []).length;
  if (!/<title>[^<]{10,}<\/title>/.test(h)) err(p, 'missing or short <title>');
  const title = (h.match(/<title>([^<]*)/) || [])[1] || '';
  if (title.length > 70) warnings.push(`${p}: title is ${title.length} chars (aim for <= 70)`);
  const desc = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  if (!desc || desc.length < 50) err(p, 'missing or short meta description');
  else if (desc.length > 320) warnings.push(`${p}: meta description is ${desc.length} chars`);
  for (const t of ['canonical', 'og:title', 'og:description', 'og:image', 'og:url', 'twitter:card']) if (!h.includes(t)) err(p, `missing ${t}`);
  if (count(/<h1[\s>]/g) !== 1) err(p, `expected exactly one h1, found ${count(/<h1[\s>]/g)}`);
  if (!/<html lang="/.test(h)) err(p, 'missing html lang');
  if (!h.includes('class="skip-link"')) err(p, 'missing skip link');
  if (/\sstyle="/.test(h)) err(p, 'inline style attribute (blocked by CSP)');
  if ([...h.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>/g)].length) err(p, 'inline script (blocked by CSP)');
  // duplicate ids
  const all = [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = all.filter((x, i) => all.indexOf(x) !== i);
  if (dup.length) err(p, `duplicate ids: ${[...new Set(dup)].join(', ')}`);
  // images
  for (const m of h.matchAll(/<img\b[^>]*>/g)) {
    imgCount++;
    if (!/\salt="[^"]+"/.test(m[0])) err(p, `image without alt: ${m[0].slice(0, 80)}`);
    if (!/\swidth="\d+"/.test(m[0]) || !/\sheight="\d+"/.test(m[0])) err(p, 'image without width/height');
  }
  // buttons must have an accessible name; inputs must have labels
  for (const m of h.matchAll(/<input\b[^>]*\bid="([^"]+)"[^>]*>/g)) if (!h.includes(`for="${m[1]}"`)) err(p, `input #${m[1]} has no label`);
  // links
  for (const m of h.matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>/g)) {
    const href = m[1].replace(/&amp;/g, '&'); linkCount++;
    if (/^https?:/.test(href)) {
      if (/target="_blank"/.test(m[0]) && !/rel="[^"]*noopener/.test(m[0])) err(p, `external link without noopener: ${href}`);
      continue;
    }
    if (/^(mailto:|tel:)/.test(href)) continue;
    if (href === '#' || href === '') { err(p, 'empty/placeholder href'); continue; }
    const { file, hash } = resolveInternal(f, href);
    if (!fs.existsSync(file)) { err(p, `broken link: ${href}`); continue; }
    if (hash && file.endsWith('.html') && !(idsByPage.get(file) || ids(fs.readFileSync(file, 'utf8'))).has(hash)) err(p, `missing anchor: ${href}`);
  }
  // asset references
  for (const m of h.matchAll(/\b(?:src|href)="([^"#]+\.(?:png|svg|css|js|pdf))"/g)) {
    if (/^https?:/.test(m[1])) continue;
    if (!fs.existsSync(resolveInternal(f, m[1]).file)) err(p, `missing asset: ${m[1]}`);
  }
  placeholders += count(/class="todo\b/g) + count(/class="is-placeholder"/g) + count(/class="topic__sample"/g);
}

// sitemap / robots / CV
for (const f of ['sitemap.xml', 'robots.txt', 'favicon.svg', 'assets/Victoria-Eloho-CV.pdf', 'assets/img/og-image.png']) if (!fs.existsSync(path.join(DIST, f))) errors.push(`missing ${f}`);
const sm = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
const nPages = pages.filter((f) => !f.endsWith('404.html') && !rel(f).startsWith('admin')).length;
if ((sm.match(/<loc>/g) || []).length !== nPages) errors.push(`sitemap lists ${(sm.match(/<loc>/g) || []).length} URLs but ${nPages} pages exist`);
const pdf = fs.readFileSync(path.join(DIST, 'assets/Victoria-Eloho-CV.pdf'));
if (!pdf.subarray(0, 5).equals(Buffer.from('%PDF-')) || !pdf.toString('latin1').includes('%%EOF')) errors.push('CV PDF is malformed');
else {
  const s = pdf.toString('latin1'); const sx = Number(s.match(/startxref\n(\d+)/)[1]);
  if (!s.startsWith('xref', sx)) errors.push('CV PDF xref offset is wrong');
}
// CSS: no @import / remote urls (privacy + CSP)
const css = fs.readFileSync(path.join(DIST, 'assets/css/main.css'), 'utf8');
if (/@import|url\(\s*['"]?https?:/.test(css)) errors.push('CSS loads remote resources');

// colour themes: every palette must pass WCAG AA
const themeCheck = checkThemes();
themeCheck.fails.forEach((f) => errors.push(f));

// content configuration warnings
if (/example\.com/.test(site.siteUrl) && !process.env.SITE_URL) warnings.push('siteUrl is still https://example.com: set it in content/site.json or SITE_URL before deploying (canonical, OG and sitemap use it)');
if (!site.contact.email) warnings.push('contact.email not set: form falls back to a disabled state');
if (!site.contact.formEndpoint) warnings.push('contact.formEndpoint not set: form uses mailto fallback only if an email is set');
if (!site.portrait) warnings.push('portrait not set: placeholder shown');
for (const s of site.social) if (!s.url) warnings.push(`social link "${s.label}" not set`);
if (placeholders) warnings.push(`${placeholders} labelled placeholders are visible on the site (search for "To be added"/"to be added")`);

console.log('Themes: ' + themeCheck.report.join('; '));
console.log(`Checked ${pages.length} pages, ${linkCount} links, ${imgCount} images.`);
warnings.forEach((w) => console.log(`  warn  ${w}`));
errors.forEach((e) => console.log(`  ERROR ${e}`));
if (errors.length) { console.log(`\n${errors.length} error(s).`); process.exit(1); }
console.log('\nAll checks passed.');
