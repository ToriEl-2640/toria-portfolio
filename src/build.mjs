// Static site build: content/*.json + src/components -> dist/
import fs from 'node:fs';
import path from 'node:path';
import { loadContent, ROOT } from './lib/content.mjs';
import { html } from './lib/html.mjs';
import { makeCtx, page } from './lib/shell.mjs';
import * as S from './components/sections.mjs';
import { caseStudyPage, caseStudyIndex } from './components/casestudy.mjs';
import * as B from './components/blog.mjs';
import * as F from './components/free.mjs';
import { esc } from './lib/html.mjs';
import { generateArt, pickGaps } from './lib/art.mjs';
import { brandAssets } from './lib/brand.mjs';
import { buildPdf } from './lib/pdf.mjs';

const DIST = path.join(ROOT, 'dist');
const content = loadContent();
const { site } = content;
const write = (rel, data) => { const f = path.join(DIST, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };

fs.rmSync(DIST, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'public'), DIST, { recursive: true });

// CSS and JS
const cssDir = path.join(ROOT, 'src/styles');
write('assets/css/main.css', fs.readdirSync(cssDir).filter((f) => f.endsWith('.css')).sort().map((f) => fs.readFileSync(path.join(cssDir, f), 'utf8')).join('\n'));
for (const f of fs.readdirSync(path.join(ROOT, 'src/client'))) write(`assets/js/${f}`, fs.readFileSync(path.join(ROOT, 'src/client', f)));

const brand = brandAssets(site.theme);
write('favicon.svg', brand.favicon);
write('assets/img/og-image.png', brand.og);
write('assets/img/apple-touch-icon.png', brand.touch);
const urls = [];

// Home
{
  const ctx = makeCtx(content, '', true);
  const order = [['about', S.about], ['journey', S.journey], ['expertise', S.expertise], ['portfolio', S.portfolio], ['contribute', S.contribute], ['achievements', S.achievements]];
  const artCfg = site.art || { seed: 1, bands: 0, heroBand: false };
  const artSeed = artCfg.seed === 'build' ? Date.now() % 1e9 : Number(artCfg.seed) || 1;
  const gaps = new Map(pickGaps(order.map(([id]) => id), artCfg.bands, artSeed).map((g) => [g.after, g.seed]));
  const body = html`${S.hero(ctx)}${artCfg.heroBand === false ? '' : S.art()}${S.snapshot(ctx)}${order.map(([id, fn]) => [fn(ctx), gaps.has(id) ? html`<div class="art-band art-band--gap" aria-hidden="true">${generateArt({ seed: gaps.get(id) })}</div>` : ''])}${S.contact(ctx)}`;
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Person', name: site.name, jobTitle: site.descriptor, url: ctx.abs(''),
    description: site.description, sameAs: site.social.filter((s) => s.url).map((s) => s.url),
    knowsAbout: ['Finance', 'Blockchain', 'Decentralised finance', 'Financial technology', 'ESG and sustainability research', 'Technical writing'],
  };
  write('index.html', page(ctx, { title: site.title, description: site.description, path: '', body, jsonLd }));
  urls.push('');
}
// Case studies
{
  const ctx = makeCtx(content, 'case-studies/', false);
  write('case-studies/index.html', page(ctx, {
    title: `Case Studies | ${site.name}`,
    description: 'Case studies explaining the work behind each project: the problem, planning, decisions, testing and lessons learned.',
    path: 'case-studies/', body: caseStudyIndex(ctx),
  }));
  urls.push('case-studies/');
  for (const cs of content.caseStudies) {
    const p = `case-studies/${cs.slug}/`;
    const c = makeCtx(content, p, false);
    write(`${p}index.html`, page(c, {
      title: `${cs.title}: Case Study | ${site.name}`, description: cs.summary, path: p, ogType: 'article', body: caseStudyPage(c, cs),
      jsonLd: { '@context': 'https://schema.org', '@type': 'WebPage', name: cs.title, description: cs.summary, url: c.abs(p), author: { '@type': 'Person', name: site.name } },
    }));
    urls.push(p);
  }
}
// Blog
{
  const posts = content.posts;
  const ctx = makeCtx(content, 'blog/', false);
  write('blog/index.html', page(ctx, { title: `Blog | ${site.name}`, description: content.blog.indexIntro + ' By ' + site.name + '.', path: 'blog/', body: B.blogIndex(ctx) }));
  urls.push('blog/');
  const pages = posts.filter((p) => p.hasPage);
  posts.forEach((p, i) => {
    if (!p.hasPage) return;
    const path_ = `blog/${p.slug}/`;
    const c = makeCtx(content, path_, false);
    write(`${path_}index.html`, page(c, {
      title: `${p.title} | ${site.name}`, description: p.summary.length < 50 ? `${p.summary} Writing by ${site.name}: articles, free reads and research.` : p.summary, path: path_, ogType: 'article', body: B.postPage(c, p, posts[i + 1], posts[i - 1]),
      jsonLd: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.summary, datePublished: p.date, url: c.abs(path_), keywords: p.tags.join(', '), author: { '@type': 'Person', name: site.name } },
    }));
    urls.push(path_);
  });
  const baseP = site.basePath.endsWith('/') ? site.basePath : site.basePath + '/';
  const itemUrl = (p) => p.hasPage ? `${site.siteUrl}${baseP}blog/${p.slug}/` : (p.url || `${site.siteUrl}${baseP}${p.pdf}`);
  write('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${esc(site.name)}: writing</title><link>${site.siteUrl}${baseP}blog/</link><description>${esc(content.blog.indexIntro)}</description>\n${posts.slice(0, 30).map((p) => `<item><title>${esc(p.title)}</title><link>${esc(itemUrl(p))}</link><guid>${esc(itemUrl(p))}</guid><pubDate>${new Date(p.date + 'T00:00:00Z').toUTCString()}</pubDate><description>${esc(p.summary)}</description></item>`).join('\n')}\n</channel></rss>\n`);
}
// Research
{
  const ctx = makeCtx(content, 'research/', false);
  write('research/index.html', page(ctx, { title: `Research | ${site.name}`, description: content.research.intro + ' By ' + site.name + '.', path: 'research/', body: S.researchPage(ctx) }));
  urls.push('research/');
}
// Free Corner and Ask me
{
  const ctx = makeCtx(content, 'library/', false);
  write('library/index.html', page(ctx, { title: `${content.library.indexTitle} | ${site.name}`, description: content.library.indexIntro + ' Free, by ' + site.name + '.', path: 'library/', body: F.libraryIndex(ctx) }));
  urls.push('library/');
  for (const it of content.libraryItems.filter((i) => i.hasPage)) {
    const p = `library/${it.slug}/`; const c = makeCtx(content, p, false);
    write(`${p}index.html`, page(c, { title: `${it.title} | ${site.name}`, description: it.summary.length < 50 ? `${it.summary} Free, by ${site.name}.` : it.summary, path: p, ogType: 'article', body: F.libraryPage(c, it) }));
    urls.push(p);
  }
  const a = makeCtx(content, 'ask/', false);
  write('ask/index.html', page(a, { title: `Ask me anything | ${site.name}`, description: content.ask.intro, path: 'ask/', body: F.askPage(a) }));
  urls.push('ask/');
}
// 404
{
  const ctx = makeCtx(content, '404.html', false);
  write('404.html', page(ctx, { title: `Page not found | ${site.name}`, description: 'The page you were looking for does not exist. Return to the home page or browse the case studies.', path: '404.html',
    body: html`<section class="section"><div class="container narrow"><p class="eyebrow">404</p><h1 class="display">That page isn't here.</h1><p class="lede">It may have moved. Try the home page or the case studies.</p><p><a class="btn btn--primary" href="${ctx.link('#home')}">Back to home</a> <a class="btn btn--outline" href="${ctx.link('case-studies/')}">Case studies</a></p></div></section>` }));
}
// Private editor at /admin/ (needs a GitHub token to do anything; not indexed, not in the sitemap)
{
  const a = site.admin;
  if (a) {
    const bp = site.basePath.endsWith('/') ? site.basePath : site.basePath + '/';
    for (const f of ['admin.js', 'admin.css']) write(`assets/admin/${f}`, fs.readFileSync(path.join(ROOT, 'src/admin', f)));
    write('admin/index.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Site editor</title><meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src https://api.github.com; base-uri 'none'; form-action 'none'">
<link rel="icon" href="${bp}favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="${bp}assets/admin/admin.css"></head>
<body><div id="app" data-repo="${esc(a.repo)}" data-branch="${esc(a.branch)}"><noscript>The site editor needs JavaScript.</noscript></div>
<script src="${bp}assets/admin/admin.js" defer></script></body></html>
`);
  }
}
// SEO files
const base = site.basePath.endsWith('/') ? site.basePath : site.basePath + '/';
const today = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${site.siteUrl}${base}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site.siteUrl}${base}sitemap.xml\n`);

// CV (generated from the same verified content)
{
  const { experience, achievements, projects } = content;
  const b = [{ t: 'name', text: site.name, sub: site.descriptor }];
  const email = site.contact.email;
  b.push({ t: 'p', text: [email, ...site.social.filter((s) => s.url).map((s) => s.url)].filter(Boolean).join('   ·   ') || 'Contact details to be added' });
  b.push({ t: 'h', text: 'Profile' }, { t: 'p', text: site.about.paragraphs.slice(0, 1)[0] }, { t: 'p', text: site.hero.intro });
  b.push({ t: 'h', text: 'Education' });
  site.about.education.forEach((e) => { b.push({ t: 'role', title: e.award, period: '', sub: e.institution }, { t: 'p', text: e.note }); });
  b.push({ t: 'h', text: 'Professional experience' });
  [...experience.entries.filter((e) => !/^Dates/.test(e.period)).reverse(), ...experience.entries.filter((e) => /^Dates/.test(e.period))].forEach((e) => {
    b.push({ t: 'role', title: `${e.role}, ${e.org}`, period: /^Dates/.test(e.period) ? '' : e.period, sub: e.location || '' });
    e.contributions.forEach((c) => b.push({ t: 'b', text: c })); b.push({ t: 'gap', n: 5 });
  });
  b.push({ t: 'h', text: 'Selected projects' });
  projects.projects.forEach((p) => { b.push({ t: 'role', title: p.name, period: p.year || '', sub: p.status }, { t: 'p', text: p.description }); });
  b.push({ t: 'h', text: 'Expertise' });
  content.expertise.categories.forEach((c) => b.push({ t: 'p', text: `${c.title}: ${[...c.established, ...c.developing.map((d) => d + ' (developing)')].join(', ')}.` }));
  b.push({ t: 'h', text: 'Achievements' });
  achievements.groups.filter((g) => g.items.length).forEach((g) => g.items.forEach((i) => b.push({ t: 'b', text: i })));
  write(site.cv.file, buildPdf(b, { title: `${site.name} CV`, author: site.name }));
}
console.log(`Built ${urls.length + 1} pages into dist/`);
