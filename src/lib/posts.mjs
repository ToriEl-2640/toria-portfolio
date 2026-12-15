// Loads blog posts from content/posts/*.md. Files starting with "_" are ignored (templates).
import fs from 'node:fs';
import path from 'node:path';
import { wordCount } from './markdown.mjs';

export const POST_TYPES = { article: 'Article', 'free-read': 'Free read', research: 'Research', note: 'Note', 'ask-me': 'Ask me' };

export function parseFrontMatter(raw, file) {
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(raw.replace(/\r\n?/g, '\n'));
  if (!m) throw new Error(`${file}: missing front matter (--- block) at the top`);
  const meta = {};
  for (const line of m[1].split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const kv = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (!kv) throw new Error(`${file}: cannot read front matter line "${line}"`);
    let v = kv[2].trim();
    const quoted = /^(["']).*\1$/.test(v);
    if (!quoted) v = v.replace(/\s+#.*$/, ''); // allow trailing "# comments" on unquoted values
    if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    else if (/^(true|false)$/.test(v)) v = v === 'true';
    else v = v.replace(/^["']|["']$/g, '');
    meta[kv[1]] = v;
  }
  return { meta, body: m[2].trim() };
}

export function loadPosts(dir) {
  if (!fs.existsSync(dir)) return [];
  const posts = [];
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.md') && !f.startsWith('_'))) {
    const slug = f.replace(/\.md$/, '');
    if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) throw new Error(`${f}: file name must be lowercase letters, numbers and hyphens`);
    const { meta, body } = parseFrontMatter(fs.readFileSync(path.join(dir, f), 'utf8'), f);
    if (meta.draft === true) continue;
    for (const k of ['title', 'date', 'type', 'summary']) if (!meta[k]) throw new Error(`${f}: front matter "${k}" is required`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date) || Number.isNaN(Date.parse(meta.date))) throw new Error(`${f}: date must be YYYY-MM-DD`);
    if (!POST_TYPES[meta.type]) throw new Error(`${f}: type must be one of ${Object.keys(POST_TYPES).join(', ')}`);
    if (meta.url && !/^https?:\/\//.test(meta.url)) throw new Error(`${f}: url must start with https://`);
    if (meta.pdf && !/^(https?:\/\/|assets\/)/.test(meta.pdf)) throw new Error(`${f}: pdf must be an https URL or a path under assets/`);
    if (!body && !meta.url && !meta.pdf) throw new Error(`${f}: needs body text, a url or a pdf`);
    const words = wordCount(body);
    posts.push({
      slug, ...meta, tags: Array.isArray(meta.tags) ? meta.tags : [], body,
      hasPage: Boolean(body), // posts with no body link straight to the external url or pdf
      readingTime: meta.readingTime || (words >= 80 ? `${Math.max(1, Math.round(words / 220))} min read` : ''),
    });
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}
