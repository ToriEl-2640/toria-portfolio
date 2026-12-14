// Small, safe Markdown renderer (no dependencies). All text is HTML-escaped first.
// Supports: headings, paragraphs, bold, italic, inline code, links, images, lists,
// blockquotes, fenced code, tables and horizontal rules. Raw HTML is never passed through.
import { esc } from './html.mjs';

const isExternal = (u) => /^https?:\/\//i.test(u);
function safeUrl(u) {
  const url = u.trim();
  if (/^(https?:|mailto:)/i.test(url) || /^[#/]/.test(url) || !/^[a-z][a-z0-9+.-]*:/i.test(url)) return url;
  return null; // javascript:, data:, etc.
}
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function renderMarkdown(src, { link = (x) => x } = {}) {
  const href = (u) => (isExternal(u) || u.startsWith('mailto:') || u.startsWith('#') ? u : link(u));
  function inline(text) {
    const codes = [];
    let s = text.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
    s = esc(s);
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, url) => {
      const u = safeUrl(url.replace(/&amp;/g, '&'));
      if (!u) return alt;
      // Remote images are blocked by the site's CSP, so link to them instead.
      if (isExternal(u)) return `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${alt || u}</a>`;
      return `<img src="${esc(href(u))}" alt="${alt}" loading="lazy" decoding="async">`;
    });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
      const u = safeUrl(url.replace(/&amp;/g, '&'));
      if (!u) return label;
      return isExternal(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${label}</a>` : `<a href="${esc(href(u))}">${label}</a>`;
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>').replace(/(^|[\s(])_([^_\s][^_]*)_(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>');
    return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[i])}</code>`);
  }

  const lines = src.replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  const used = new Set();
  let i = 0;
  const para = [];
  const flush = () => { if (para.length) { out.push(`<p>${inline(para.join(' '))}</p>`); para.length = 0; } };
  while (i < lines.length) {
    const line = lines[i];
    if (/^```/.test(line)) {
      flush(); const buf = []; i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++; out.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`); continue;
    }
    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) {
      flush(); const level = h[1].length + 1; // page title is the h1
      let id = slugify(h[2]) || 'section'; while (used.has(id)) id += '-2'; used.add(id);
      out.push(`<h${level} id="${id}">${inline(h[2])}</h${level}>`); i++; continue;
    }
    if (/^(-{3,}|\*{3,})\s*$/.test(line)) { flush(); out.push('<hr>'); i++; continue; }
    if (/^>\s?/.test(line)) {
      flush(); const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
      out.push(`<blockquote>${renderMarkdown(buf.join('\n'), { link })}</blockquote>`); continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      flush(); const ordered = /^\s*\d+\./.test(line); const items = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, ''));
      const tag = ordered ? 'ol' : 'ul';
      out.push(`<${tag}>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</${tag}>`); continue;
    }
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(lines[i + 1])) {
      flush();
      const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = cells(line); i += 2; const rows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) rows.push(cells(lines[i++]));
      out.push(`<div class="table-wrap"><table><thead><tr>${head.map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (!line.trim()) { flush(); i++; continue; }
    para.push(line.trim()); i++;
  }
  flush();
  return out.join('\n');
}

export const wordCount = (md) => (md.replace(/```[\s\S]*?```/g, ' ').match(/[\p{L}\p{N}'’-]+/gu) || []).length;
