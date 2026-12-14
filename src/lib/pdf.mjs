// Minimal text PDF writer (standard fonts, WinAnsi). Enough for a clean one-to-two page CV.
const W = 595.28, H = 841.89, M = 54;
const WIN = { '–': 0x96, '—': 0x97, '’': 0x92, '‘': 0x91, '“': 0x93, '”': 0x94, '·': 0xb7, '•': 0x95, '×': 0xd7, '…': 0x85, '²': 0xb2 };
const enc = (s) => Buffer.from([...s].map((ch) => (WIN[ch] ?? (ch.charCodeAt(0) < 256 ? ch.charCodeAt(0) : 63))));
const esc = (b) => Buffer.from(b.toString('latin1').replace(/([\\()])/g, '\\$1'), 'latin1');
// approximate Helvetica / Times widths (average) for wrapping
const avg = { F1: 0.5, F2: 0.53, F3: 0.46 };

export function buildPdf(blocks, meta) {
  const pages = [[]];
  let y = H - M;
  const cur = () => pages[pages.length - 1];
  const need = (h) => { if (y - h < M) { pages.push([]); y = H - M; } };
  const text = (font, size, str, x = M, color = '0.08 0.12 0.16') => {
    cur().push(Buffer.concat([Buffer.from(`BT /${font} ${size} Tf ${color} rg ${x.toFixed(1)} ${y.toFixed(1)} Td (`), esc(enc(str)), Buffer.from(') Tj ET\n')]));
  };
  const wrap = (str, font, size, width) => {
    const words = str.split(/\s+/), lines = []; let line = '';
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (t.length * size * avg[font] > width && line) { lines.push(line); line = w; } else line = t;
    }
    if (line) lines.push(line);
    return lines;
  };
  for (const b of blocks) {
    if (b.t === 'name') { need(40); text('F2', 24, b.text); y -= 24; text('F1', 10.5, b.sub, M, '0.25 0.35 0.4'); y -= 10;
      cur().push(Buffer.from(`0.69 0.57 0.33 RG 1 w ${M} ${y} m ${W - M} ${y} l S\n`)); y -= 20; }
    else if (b.t === 'h') { need(40); y -= 8; text('F1', 9, b.text.toUpperCase(), M, '0.12 0.37 0.40'); y -= 6;
      cur().push(Buffer.from(`0.85 0.82 0.75 RG 0.5 w ${M} ${y} m ${W - M} ${y} l S\n`)); y -= 15; }
    else if (b.t === 'role') { need(44); text('F2', 11.5, b.title); const w = b.period.length * 5.2; text('F1', 9.5, b.period, W - M - w, '0.25 0.35 0.4'); y -= 14; if (b.sub) { text('F3', 10, b.sub, M, '0.25 0.35 0.4'); y -= 13; } }
    else if (b.t === 'p') { for (const l of wrap(b.text, 'F1', 10, W - 2 * M)) { need(14); text('F1', 10, l); y -= 13.5; } y -= 3; }
    else if (b.t === 'b') { for (const [i, l] of wrap(b.text, 'F1', 10, W - 2 * M - 14).entries()) { need(14); if (i === 0) text('F1', 10, '•', M + 2); text('F1', 10, l, M + 14); y -= 13.5; } }
    else if (b.t === 'gap') y -= b.n;
  }
  const objs = [];
  const add = (b) => { objs.push(Buffer.isBuffer(b) ? b : Buffer.from(b, 'latin1')); return objs.length; };
  add('<< /Type /Catalog /Pages 2 0 R >>');
  add(''); // pages placeholder
  const fonts = ['Helvetica', 'Helvetica-Bold', 'Times-Italic'].map((f) => add(`<< /Type /Font /Subtype /Type1 /BaseFont /${f} /Encoding /WinAnsiEncoding >>`));
  const info = add(`<< /Title (${meta.title}) /Author (${meta.author}) >>`);
  const kids = [];
  for (const p of pages) {
    const content = Buffer.concat(p);
    const cid = add(Buffer.concat([Buffer.from(`<< /Length ${content.length} >>\nstream\n`), content, Buffer.from('\nendstream')]));
    kids.push(add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${fonts[0]} 0 R /F2 ${fonts[1]} 0 R /F3 ${fonts[2]} 0 R >> >> /Contents ${cid} 0 R >>`));
  }
  objs[1] = Buffer.from(`<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`);
  const out = [Buffer.from('%PDF-1.4\n')]; const offsets = []; let pos = out[0].length;
  objs.forEach((o, i) => { offsets.push(pos); const b = Buffer.concat([Buffer.from(`${i + 1} 0 obj\n`), o, Buffer.from('\nendobj\n')]); out.push(b); pos += b.length; });
  const xref = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${pos}\n%%EOF\n`;
  out.push(Buffer.from(xref));
  return Buffer.concat(out);
}
