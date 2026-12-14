// Procedural abstract artwork. Every piece is generated from a numeric seed, so the
// same seed always gives the same picture, and a new seed gives a new one.
// Output is decorative SVG (colours come from CSS classes, so it follows the theme).
import { raw } from './html.mjs';

export function rng(seed) {
  let a = (seed >>> 0) || 1;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export function shuffle(arr, r) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

const COLORS = ['gold', 'teal', 'clay', 'sage'];
const f = (n) => Math.round(n * 10) / 10;

/** Motifs drawn inside a cell of size s at (x, y). */
const motifs = {
  disc: (r, x, y, s, c) => `<circle cx="${f(x + s / 2)}" cy="${f(y + s / 2)}" r="${f(s * (0.28 + r() * 0.2))}" class="art__fill art__${c} art__soft"/>`,
  rings: (r, x, y, s, c) => [0.45, 0.3, 0.16].map((k) => `<circle cx="${f(x + s / 2)}" cy="${f(y + s / 2)}" r="${f(s * k)}" class="art__stroke art__${c}"/>`).join(''),
  arch: (r, x, y, s, c) => { const w = s * (0.45 + r() * 0.2), h = s * (0.7 + r() * 0.25), x0 = x + (s - w) / 2, y0 = y + s - h; return `<path class="art__fill art__${c} art__soft" d="M${f(x0)} ${f(y + s)}V${f(y0 + w / 2)}a${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(w)} 0V${f(y + s)}z"/>`; },
  half: (r, x, y, s, c) => { const rad = s * (0.35 + r() * 0.15); return `<path class="art__fill art__${c} art__soft" d="M${f(x + s / 2 - rad)} ${f(y + s / 2)}a${f(rad)} ${f(rad)} 0 0 1 ${f(rad * 2)} 0z"/>`; },
  quarter: (r, x, y, s, c) => `<path class="art__fill art__${c} art__soft" d="M${f(x + s * 0.15)} ${f(y + s * 0.85)}V${f(y + s * 0.15)}a${f(s * 0.7)} ${f(s * 0.7)} 0 0 1 ${f(s * 0.7)} ${f(s * 0.7)}z"/>`,
  dots: (r, x, y, s, c) => { let o = ''; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) o += `<circle cx="${f(x + s * 0.15 + i * s * 0.175)}" cy="${f(y + s * 0.15 + j * s * 0.175)}" r="1.6" class="art__fill art__ink" opacity=".45"/>`; return o; },
  squiggle: (r, x, y, s, c) => { const w = s * 0.18; return `<path class="art__stroke art__${c}" stroke-linecap="round" d="M${f(x + s * 0.1)} ${f(y + s / 2)}q${f(w / 2)} ${f(-w)} ${f(w)} 0t${f(w)} 0 ${f(w)} 0 ${f(w)} 0 ${f(w)} 0"/>`; },
  plus: (r, x, y, s, c) => { const k = s * 0.12, cx = x + s / 2, cy = y + s / 2; return `<path class="art__stroke art__${c}" stroke-linecap="round" d="M${f(cx - k)} ${f(cy)}h${f(k * 2)}M${f(cx)} ${f(cy - k)}v${f(k * 2)}"/>`; },
  lens: (r, x, y, s, c) => `<ellipse cx="${f(x + s / 2)}" cy="${f(y + s / 2)}" rx="${f(s * 0.42)}" ry="${f(s * 0.2)}" transform="rotate(${Math.round(-40 + r() * 80)} ${f(x + s / 2)} ${f(y + s / 2)})" class="art__fill art__${c} art__soft"/>`,
};
const MOTIF_NAMES = Object.keys(motifs);

/** Generate a wide band (or a card cover) of abstract art. */
export function generateArt({ seed, w = 1440, h = 220, cell = 120, wave = true }) {
  const r = rng(seed);
  const cols = Math.max(2, Math.round(w / cell)), rows = Math.max(1, Math.round(h / cell));
  const cw = w / cols, ch = h / rows;
  const colorOrder = shuffle(COLORS, r);
  let body = '';
  const picked = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (r() < 0.14) continue; // breathing room
      const name = MOTIF_NAMES[Math.floor(r() * MOTIF_NAMES.length)];
      const s = Math.min(cw, ch) * (1.1 + r() * 0.7);
      const jx = (r() - 0.5) * cw * 0.5, jy = (r() - 0.5) * ch * 0.5;
      const c = colorOrder[Math.floor(r() * (col % 2 ? 3 : 4))];
      picked.push([name, r, col * cw + (cw - s) / 2 + jx, row * ch + (ch - s) / 2 + jy, s, c]);
    }
  }
  // draw large/soft shapes first, line motifs last
  const order = (n) => (['dots', 'plus', 'squiggle', 'rings'].includes(n) ? 1 : 0);
  picked.sort((a, b) => order(a[0]) - order(b[0])).forEach(([n, rr, x, y, s, c]) => { body += motifs[n](rr, x, y, s, c); });
  let waveSvg = '';
  if (wave) {
    const y = h * (0.7 + r() * 0.12), amp = h * (0.1 + r() * 0.08);
    const path = `M0 ${f(y)}C${f(w * 0.2)} ${f(y - amp)} ${f(w * 0.4)} ${f(y + amp)} ${f(w * 0.6)} ${f(y)}S${f(w * 0.85)} ${f(y - amp)} ${w} ${f(y + amp * 0.4)}`;
    waveSvg = `<path class="art__fill art__${colorOrder[0]} art__soft art__soft--faint" d="${path}V${h}H0z"/><path class="art__stroke art__${colorOrder[1]}" d="${path}"/>`;
  }
  return raw(`<svg class="art" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">${body}${waveSvg}</svg>`);
}

/** Choose which gaps between homepage sections get an art band, using the site seed. */
export function pickGaps(gaps, count, seed) {
  const r = rng(seed);
  return shuffle(gaps, r).slice(0, count).map((g, i) => ({ after: g, seed: Math.floor(r() * 1e9) + i }));
}
