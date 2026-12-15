// Loads the "Free Corner" from content/library/*.md (files starting with "_" are ignored).
import fs from 'node:fs';
import path from 'node:path';
import { parseFrontMatter } from './posts.mjs';
import { wordCount } from './markdown.mjs';

export const LIB_KINDS = { tool: 'Tool', game: 'Game', template: 'Template', 'business-idea': 'Business idea', proposal: 'Proposal', idea: 'Idea', resource: 'Resource' };
export const LIB_STATUS = { idea: 'Just an idea', 'in-progress': 'In progress', ready: 'Ready to use' };
export const IDEA_KINDS = new Set(['business-idea', 'proposal', 'idea']);

export function loadLibrary(dir) {
  if (!fs.existsSync(dir)) return [];
  const items = [];
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.md') && !f.startsWith('_'))) {
    const slug = f.replace(/\.md$/, '');
    if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) throw new Error(`library/${f}: file name must be lowercase letters, numbers and hyphens`);
    const { meta, body } = parseFrontMatter(fs.readFileSync(path.join(dir, f), 'utf8'), `library/${f}`);
    if (meta.draft === true) continue;
    for (const k of ['title', 'date', 'kind', 'status', 'summary']) if (!meta[k]) throw new Error(`library/${f}: front matter "${k}" is required`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date) || Number.isNaN(Date.parse(meta.date))) throw new Error(`library/${f}: date must be YYYY-MM-DD`);
    if (!LIB_KINDS[meta.kind]) throw new Error(`library/${f}: kind must be one of ${Object.keys(LIB_KINDS).join(', ')}`);
    if (!LIB_STATUS[meta.status]) throw new Error(`library/${f}: status must be one of ${Object.keys(LIB_STATUS).join(', ')}`);
    for (const k of ['url', 'repo']) if (meta[k] && !/^https:\/\//.test(meta[k])) throw new Error(`library/${f}: ${k} must start with https://`);
    if (meta.download && !/^(https:\/\/|assets\/)/.test(meta.download)) throw new Error(`library/${f}: download must be an https link or a path under assets/`);
    if (!body && !meta.url && !meta.repo && !meta.download) throw new Error(`library/${f}: needs body text, a url, a repo or a download`);
    items.push({ slug, ...meta, tags: Array.isArray(meta.tags) ? meta.tags : [], body, hasPage: Boolean(body), words: wordCount(body) });
  }
  return items.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}
