// WCAG contrast gate for every colour theme. Reads the CSS variables from the stylesheets,
// so a palette change that makes text hard to read fails the build checks.
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '..');
const css = (f) => fs.readFileSync(path.join(ROOT, 'src/styles', f), 'utf8');
const vars = (block) => Object.fromEntries([...block.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const lum = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
export const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

export function themes() {
  const base = vars(css('00-base.css').match(/:root\s*{([\s\S]*?)}/)[1]);
  const out = { sunrise: base };
  for (const m of css('60-themes.css').matchAll(/html\[data-theme="(\w+)"\]\s*{([\s\S]*?)}/g)) out[m[1]] = { ...base, ...vars(m[2]) };
  return out;
}
export function checkThemes() {
  const fails = [], report = [];
  for (const [name, t] of Object.entries(themes())) {
    const tints = ['ivory', 'paper', 'mint', 'peach', 'sky', 'blush', 'gold-tint'];
    const pairs = [];
    for (const bg of tints) for (const fg of ['text', 'muted', 'bronze', 'teal', 'coral']) pairs.push([fg, bg]);
    pairs.push(['ivory', 'ink'], ['gold', 'ink'], ['ivory', 'ink-end'], ['gold', 'ink-end'], ['teal', 'teal-soft'], ['bronze', 'gold-soft'], ['coral', 'coral-soft'], ['ink', 'gold'], ['coral', 'white']);
    let min = 99;
    for (const [fg, bg] of pairs) {
      const col = (k) => (k === 'white' ? '#ffffff' : t[k]);
      const r = ratio(col(fg), col(bg)); min = Math.min(min, r);
      if (r < 4.5) fails.push(`theme "${name}": ${fg} on ${bg} is ${r.toFixed(2)}:1 (needs 4.5:1)`);
    }
    for (const bg of ['teal', 'coral']) { const r = ratio('#ffffff', t[bg]); min = Math.min(min, r); if (r < 4.5) fails.push(`theme "${name}": white on ${bg} is ${r.toFixed(2)}:1`); }
    report.push(`${name}: lowest ${min.toFixed(2)}:1`);
  }
  return { fails, report };
}
if (import.meta.url === `file://${process.argv[1]}`) { const { fails, report } = checkThemes(); console.log(report.join('\n')); fails.forEach((f) => console.log('FAIL', f)); process.exit(fails.length ? 1 : 0); }
