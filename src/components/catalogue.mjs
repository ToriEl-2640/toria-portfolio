import { html, raw } from '../lib/html.mjs';
import { icon } from './chrome.mjs';
import { generateArt, hash } from '../lib/art.mjs';
import { POST_TYPES } from '../lib/posts.mjs';

const isExt = (u) => /^https?:/.test(u);

/** Everything worth browsing: all projects and all published writing. Order is shuffled in the browser. */
export function catalogueItems(ctx) {
  const { projects, posts } = ctx.content;
  const items = projects.projects.map((p) => ({
    kind: 'Project', meta: p.year || '', title: p.name, text: p.description, seed: hash(p.slug),
    href: ctx.link(`case-studies/${p.slug}/`), ext: false, cta: 'Read the case study',
  }));
  for (const p of posts.slice(0, 12)) {
    const href = p.hasPage ? ctx.link(`blog/${p.slug}/`) : (p.url || (isExt(p.pdf) ? p.pdf : ctx.link(p.pdf)));
    items.push({ kind: POST_TYPES[p.type], meta: p.date.slice(0, 4), title: p.title, text: p.summary, seed: hash(p.slug), href, ext: !p.hasPage, cta: p.hasPage ? 'Read it' : 'Read the original' });
  }
  return items;
}

export function catalogue(ctx) {
  const items = catalogueItems(ctx);
  return html`<div class="catalogue" role="region" aria-roledescription="carousel" aria-label="Catalogue of projects and writing" data-carousel>
  <div class="catalogue__head">
    <div>
      <h3 class="display catalogue__title">From the catalogue</h3>
      <p class="muted">A rotating selection of projects and writing. Reload for a different mix.</p>
    </div>
    <div class="catalogue__controls" data-carousel-controls hidden>
      <button type="button" class="icon-btn" data-carousel-shuffle aria-label="Shuffle the selection">${icon('shuffle')}</button>
      <button type="button" class="icon-btn" data-carousel-play aria-pressed="false" aria-label="Start automatic slideshow">${icon('play')}</button>
      <button type="button" class="icon-btn" data-carousel-prev aria-label="Previous slide">${icon('arrow', 'icon icon--flip')}</button>
      <button type="button" class="icon-btn" data-carousel-next aria-label="Next slide">${icon('arrow')}</button>
    </div>
  </div>
  <ul class="slides" data-slides tabindex="0" aria-label="Slides, scroll sideways to browse" aria-live="off">
    ${items.map((it, i) => html`<li class="slide" role="group" aria-roledescription="slide" aria-label="${it.title}" data-slide>
      <div class="slide__art">${generateArt({ seed: it.seed, w: 480, h: 240, cell: 120 })}<span class="slide__kind">${it.kind}${it.meta ? html` · ${it.meta}` : ''}</span></div>
      <div class="slide__body">
        <h4><a class="slide__link" href="${it.href}"${it.ext ? raw(' target="_blank" rel="noopener noreferrer"') : ''}>${it.title}</a></h4>
        <p>${it.text}</p>
        <span class="slide__cta">${it.cta}${icon(it.ext ? 'external' : 'arrow', 'icon icon--sm')}</span>
      </div>
    </li>`)}
  </ul>
  <div class="dots" data-dots role="group" aria-label="Choose slide" hidden></div>
</div>`;
}
