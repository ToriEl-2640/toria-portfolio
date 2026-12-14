import { html, raw } from '../lib/html.mjs';
import { icon, sectionHead } from './chrome.mjs';
import { POST_TYPES } from '../lib/posts.mjs';
import { renderMarkdown } from '../lib/markdown.mjs';

const fmt = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
const isExt = (u) => /^https?:/.test(u);

/** Where a card should send the reader. */
function target(ctx, p) {
  if (p.hasPage) return { href: ctx.link(`blog/${p.slug}/`), ext: false, label: 'Read' };
  if (p.url) return { href: p.url, ext: true, label: 'Read the original' };
  const pdf = isExt(p.pdf) ? p.pdf : ctx.link(p.pdf);
  return { href: pdf, ext: true, label: 'Read the paper (PDF)' };
}

export function postCard(ctx, p) {
  const t = target(ctx, p);
  const rel = t.ext ? raw(' target="_blank" rel="noopener noreferrer"') : '';
  return html`<article class="article" data-category="${p.type}" data-search="${[p.title, p.summary, POST_TYPES[p.type], p.publication || '', ...p.tags].join(' ').toLowerCase()}">
  <p class="article__meta"><span class="article__type article__type--${p.type}">${POST_TYPES[p.type]}</span><time datetime="${p.date}">${fmt(p.date)}</time>${p.readingTime ? html`<span>${p.readingTime}</span>` : ''}</p>
  <h3><a href="${t.href}"${rel}>${p.title}</a></h3>
  <p>${p.summary}</p>
  ${p.tags.length ? html`<ul class="chips chips--small">${p.tags.map((x) => html`<li>${x}</li>`)}</ul>` : ''}
  <p class="article__pub">${p.publication ? html`<span>${p.publication}</span>` : html`<span></span>`}<a href="${t.href}"${rel}>${t.label}${icon(t.ext ? 'external' : 'arrow', 'icon icon--sm')}</a></p>
</article>`;
}

/** Homepage "Writing" section: latest posts, or an honest empty state. */
export function writing(ctx) {
  const { blog, posts } = ctx.content;
  const latest = posts.slice(0, blog.homeCount);
  return html`<section class="section section--tint" id="writing" aria-labelledby="writing-title">
  <div class="container">
    ${sectionHead({ num: '06', label: 'Writing', title: html`<span id="writing-title">${blog.heading}</span>`, intro: blog.intro })}
    ${latest.length
      ? html`<div class="article-grid">${latest.map((p) => postCard(ctx, p))}</div>
        <p class="center"><a class="btn btn--outline" href="${ctx.link('blog/')}">${posts.length > latest.length ? `All ${posts.length} pieces` : 'Open the blog'}${icon('arrow', 'icon icon--sm')}</a></p>`
      : html`<div class="empty-state"><p class="empty-state__mark" aria-hidden="true">${icon('pen', 'icon icon--lg')}</p><p>${blog.emptyMessage}</p></div>`}
  </div>
</section>`;
}

export function blogIndex(ctx) {
  const { blog, posts } = ctx.content;
  const types = Object.keys(POST_TYPES).filter((t) => posts.some((p) => p.type === t));
  return html`<div class="cs-index">
  <header class="cs-hero"><div class="container">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="${ctx.link('#home')}">Home</a><span aria-hidden="true">/</span><span>Blog</span></nav>
    <p class="eyebrow"><span class="eyebrow__rule" aria-hidden="true"></span>Blog</p>
    <h1 class="display cs-hero__title">${blog.indexTitle}</h1>
    <p class="lede">${blog.indexIntro}</p>
    <p class="muted small"><a href="${ctx.link('feed.xml')}">RSS feed</a></p>
  </div></header>
  <div class="container blog-body">
    ${posts.length >= 4 ? html`<div class="article-tools">
      <label class="visually-hidden" for="article-search">Search writing</label>
      <input id="article-search" type="search" placeholder="Search writing" data-article-search>
      <div class="filters" role="group" aria-label="Filter by type" data-filter-group="articles">
        <button type="button" class="chip-btn" data-filter="all" aria-pressed="true">All</button>
        ${types.map((t) => html`<button type="button" class="chip-btn" data-filter="${t}" aria-pressed="false">${POST_TYPES[t]}</button>`)}
      </div></div>` : ''}
    ${posts.length
      ? html`<div class="article-grid" data-filter-target="articles">${posts.map((p) => postCard(ctx, p))}</div><p class="muted center" data-empty hidden>Nothing matches. Try a different search.</p>`
      : html`<div class="empty-state"><p class="empty-state__mark" aria-hidden="true">${icon('pen', 'icon icon--lg')}</p><p>${blog.emptyMessage}</p></div>`}
  </div>
</div>`;
}

export function postPage(ctx, p, prev, next) {
  const body = renderMarkdown(p.body, { link: ctx.link });
  const pdf = p.pdf ? (isExt(p.pdf) ? p.pdf : ctx.link(p.pdf)) : null;
  const nav = (x, dir) => x ? html`<a class="post-nav__${dir}" href="${x.hasPage ? ctx.link(`blog/${x.slug}/`) : target(ctx, x).href}"><span>${dir === 'prev' ? 'Previous' : 'Next'}</span>${x.title}</a>` : '';
  return html`<article class="post">
  <header class="cs-hero"><div class="container">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="${ctx.link('#home')}">Home</a><span aria-hidden="true">/</span><a href="${ctx.link('blog/')}">Blog</a></nav>
    <p class="eyebrow"><span class="eyebrow__rule" aria-hidden="true"></span><span class="article__type article__type--${p.type}">${POST_TYPES[p.type]}</span></p>
    <h1 class="display cs-hero__title post__title">${p.title}</h1>
    <p class="lede">${p.summary}</p>
    <p class="post__meta"><time datetime="${p.date}">${fmt(p.date)}</time>${p.readingTime ? html`<span>${p.readingTime}</span>` : ''}${p.publication ? html`<span>${p.publication}</span>` : ''}</p>
    ${p.tags.length ? html`<ul class="chips chips--small">${p.tags.map((x) => html`<li>${x}</li>`)}</ul>` : ''}
  </div></header>
  <div class="container">
    <div class="prose">${raw(body)}</div>
    ${(p.url || pdf) ? html`<p class="post__actions">
      ${pdf ? html`<a class="btn btn--primary" href="${pdf}"${isExt(pdf) ? raw(' target="_blank" rel="noopener noreferrer"') : raw(' download')}>${p.type === 'research' ? 'Read the paper (PDF)' : 'Download PDF'}${icon(isExt(pdf) ? 'external' : 'arrow', 'icon icon--sm')}</a>` : ''}
      ${p.url ? html`<a class="btn btn--outline" href="${p.url}" target="_blank" rel="noopener noreferrer">Read the original${icon('external', 'icon icon--sm')}</a>` : ''}
    </p>` : ''}
    <nav class="post-nav" aria-label="More writing">${nav(prev, 'prev')}${nav(next, 'next')}</nav>
    <p class="center"><a class="link-quiet" href="${ctx.link('#contact')}">Want to discuss this? Get in touch</a></p>
  </div>
</article>`;
}
