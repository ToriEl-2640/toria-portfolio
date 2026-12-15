// Brand art generated at build time in the colours of the chosen theme:
// favicon (SVG), Open Graph card and touch icon (PNG).
import { themes } from '../../scripts/contrast.mjs';
import { encodePng, canvas, ring, disc } from './png.mjs';

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export function brandAssets(themeName = 'sunrise') {
  const t = themes()[themeName] || themes().sunrise;
  const [ink, gold, accent, cream, clay] = [t.ink, t.gold, t['teal-2'], t.ivory, t.clay];
  const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${ink}"/><g fill="none" stroke-width="2.2"><circle cx="32" cy="25" r="14" stroke="${gold}"/><circle cx="23" cy="40" r="14" stroke="${accent}"/><circle cx="41" cy="40" r="14" stroke="${clay}"/></g><circle cx="32" cy="35" r="2.4" fill="${cream}"/></svg>\n`;
  const trio = (c, cx, cy, r, stroke) => {
    const d = r * 0.62;
    ring(c, cx, cy - d * 0.9, r, stroke, rgb(gold)); ring(c, cx - d, cy + d * 0.85, r, stroke, rgb(accent)); ring(c, cx + d, cy + d * 0.85, r, stroke, rgb(clay));
    disc(c, cx, cy + d * 0.27, stroke * 1.6, rgb(cream));
  };
  const og = canvas(1200, 630, rgb(ink)); trio(og, 820, 300, 150, 3);
  for (let i = 0; i < 3; i++) disc(og, 120 + i * 26, 540, 5, rgb([gold, accent, clay][i]));
  const icon = canvas(180, 180, rgb(ink)); trio(icon, 90, 86, 40, 2.4);
  return { favicon, og: encodePng(og), touch: encodePng(icon) };
}
