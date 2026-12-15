import fs from 'node:fs';
import path from 'node:path';
import { loadPosts } from './posts.mjs';
import { loadLibrary } from './library.mjs';
export const ROOT = path.resolve(import.meta.dirname, '../..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', f), 'utf8'));

/** Read PNG dimensions from the file header so width/height attributes are always right. */
export function pngSize(rel) {
  const file = path.join(ROOT, 'public', rel);
  if (!fs.existsSync(file)) throw new Error(`Missing image: ${rel}`);
  const b = fs.readFileSync(file);
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}
function fixImg(o) { if (o && o.src && /\.png$/.test(o.src)) Object.assign(o, pngSize(o.src)); }

export function loadContent() {
  const site = read('site.json');
  if (process.env.SITE_URL) site.siteUrl = process.env.SITE_URL.replace(/\/$/, '');
  if (process.env.BASE_PATH) site.basePath = process.env.BASE_PATH;
  const caseStudies = fs.readdirSync(path.join(ROOT, 'content/case-studies')).filter((f) => f.endsWith('.json')).map((f) => read(`case-studies/${f}`));
  const projects = read('projects.json');
  projects.projects.forEach((p) => fixImg(p.media));
  caseStudies.forEach((c) => {
    fixImg(c.hero);
    c.sections.forEach((s) => s.blocks.forEach((b) => b.type === 'gallery' && b.items.forEach(fixImg)));
  });
  return {
    site, projects, caseStudies,
    experience: read('experience.json'), expertise: read('expertise.json'),
    contributions: read('contributions.json'), achievements: read('achievements.json'),
    research: read('research.json'), blog: read('blog.json'),
    posts: loadPosts(process.env.POSTS_DIR || path.join(ROOT, 'content/posts')),
    library: read('library.json'), ask: read('ask.json'),
    libraryItems: loadLibrary(process.env.LIBRARY_DIR || path.join(ROOT, 'content/library')),
  };
}
