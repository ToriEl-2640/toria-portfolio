import { html, raw } from '../lib/html.mjs';
import { icon, sectionHead } from './chrome.mjs';
import { LIB_KINDS, LIB_STATUS, IDEA_KINDS } from '../lib/library.mjs';
import { renderMarkdown } from '../lib/markdown.mjs';
import { postCard } from './blog.mjs';

const isExt = (u) => /^https?:/.test(u);
const fmt = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });

function actions(ctx, it) {
  const a = [];
  if (it.url) a.push({ href: it.url, label: it.kind === 'game' ? 'Play it' : 'Open it', ext: true });
  if (it.download) a.push({ href: isExt(it.download) ? it.download : ctx.link(it.download), label: 'Download', ext: isExt(it.download), dl: !isExt(it.download) });
  if (it.repo) a.push({ href: it.repo, label: 'GitHub', ext: true });
  return a;
}
const btn = (a, i) => html`<a class="btn ${i === 0 ? 'btn--primary' : 'btn--ghost'} btn--sm" href="${a.href}"${a.ext ? raw(' target="_blank" rel="noopener noreferrer"') : ''}${a.dl ? raw(' download') : ''}>${a.label}${icon(a.ext ? 'external' : 'arrow', 'icon icon--sm')}</a>`;

export function libCard(ctx, it) {
  const acts = actions(ctx, it);
  const titleHref = it.hasPage ? ctx.link(`library/${it.slug}/`) : (acts[0] && acts[0].href);
  const titleExt = !it.hasPage && acts[0] && acts[0].ext;
  const all = [...(it.hasPage ? [{ href: ctx.link(`library/${it.slug}/`), label: 'Read more', ext: false }] : []), ...acts].slice(0, 3);
  return html`<article class="article libcard" data-kind="${it.kind}" data-status="${it.status}" data-tags="${it.tags.join(' ').toLowerCase()}" data-search="${[it.title, it.summary, LIB_KINDS[it.kind], ...it.tags].join(' ').toLowerCase()}">
  <p class="article__meta"><span class="lib-kind lib-kind--${it.kind}">${LIB_KINDS[it.kind]}</span><span class="lib-status lib-status--${it.status}">${LIB_STATUS[it.status]}</span></p>
  <h3>${titleHref ? html`<a href="${titleHref}"${titleExt ? raw(' target="_blank" rel="noopener noreferrer"') : ''}>${it.title}</a>` : it.title}</h3>
  <p>${it.summary}</p>
  ${it.tags.length ? html`<ul class="chips chips--small">${it.tags.map((x) => html`<li>${x}</li>`)}</ul>` : ''}
  <p class="libcard__actions">${all.map(btn)}</p>
</article>`;
}

export function askBanner(ctx) {
  const a = ctx.content.ask;
  return html`<aside class="ask-banner">
  <div><p class="ask-banner__title display">${a.homeTitle}</p><p>${a.homeText}</p></div>
  <a class="btn btn--primary" href="${ctx.link('ask/')}">Ask a question${icon('arrow', 'icon icon--sm')}</a>
</aside>`;
}

/** Homepage section. */
export function freeCorner(ctx) {
  const { library, libraryItems } = ctx.content;
  const shown = libraryItems.slice(0, library.homeCount);
  return html`<section class="section section--blush-soft" id="free" aria-labelledby="free-title">
  <div class="container">
    ${sectionHead({ num: '07', label: 'Free Corner', title: html`<span id="free-title">${library.heading}</span>`, intro: library.intro })}
    ${shown.length ? html`<div class="article-grid">${shown.map((it) => libCard(ctx, it))}</div>
      <p class="center"><a class="btn btn--outline" href="${ctx.link('library/')}">${libraryItems.length > shown.length ? `Browse all ${libraryItems.length}` : 'Open the Free Corner'}${icon('arrow', 'icon icon--sm')}</a></p>`
      : html`<div class="empty-state"><p>${library.emptyMessage}</p></div>`}
    ${askBanner(ctx)}
  </div>
</section>`;
}

export function libraryIndex(ctx) {
  const { library, libraryItems, ask } = ctx.content;
  const kinds = Object.keys(LIB_KINDS).filter((k) => libraryItems.some((i) => i.kind === k));
  const statuses = Object.keys(LIB_STATUS).filter((k) => libraryItems.some((i) => i.status === k));
  const aud = library.audiences.filter((a) => libraryItems.some((i) => i.tags.map((t) => t.toLowerCase()).includes(a.id)));
  const group = (name, label, opts) => opts.length > 1 ? html`<div class="filters" role="group" aria-label="${label}" data-lib-group="${name}"><button type="button" class="chip-btn" data-lib-filter="all" aria-pressed="true">All ${label.toLowerCase()}</button>${opts.map(([v, l]) => html`<button type="button" class="chip-btn" data-lib-filter="${v}" aria-pressed="false">${l}</button>`)}</div>` : '';
  return html`<div class="cs-index">
  <header class="cs-hero"><div class="container">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="${ctx.link('#home')}">Home</a><span aria-hidden="true">/</span><span>Free Corner</span></nav>
    <p class="eyebrow"><span class="eyebrow__rule" aria-hidden="true"></span>Free Corner</p>
    <h1 class="display cs-hero__title">${library.indexTitle}</h1>
    <p class="lede">${library.indexIntro}</p>
  </div></header>
  <div class="container blog-body">
    ${libraryItems.length ? html`<div class="lib-tools">
      <label class="visually-hidden" for="lib-search">Search the Free Corner</label>
      <input id="lib-search" type="search" placeholder="Search tools, templates and ideas" data-lib-search>
      ${group('audience', 'Audiences', aud.map((a) => [a.id, a.label]))}
      ${group('kind', 'Types', kinds.map((k) => [k, LIB_KINDS[k]]))}
      ${group('status', 'Status', statuses.map((k) => [k, LIB_STATUS[k]]))}
    </div>
    <div class="article-grid" data-lib-list>${libraryItems.map((it) => libCard(ctx, it))}</div>
    <p class="muted center" data-lib-empty hidden>Nothing matches. Try clearing a filter.</p>`
      : html`<div class="empty-state"><p>${library.emptyMessage}</p></div>`}
    ${askBanner(ctx)}
  </div>
</div>`;
}

export function libraryPage(ctx, it) {
  const { library } = ctx.content;
  const acts = actions(ctx, it);
  return html`<article class="post">
  <header class="cs-hero"><div class="container">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="${ctx.link('#home')}">Home</a><span aria-hidden="true">/</span><a href="${ctx.link('library/')}">Free Corner</a></nav>
    <p class="eyebrow"><span class="eyebrow__rule" aria-hidden="true"></span><span class="lib-kind lib-kind--${it.kind}">${LIB_KINDS[it.kind]}</span> <span class="lib-status lib-status--${it.status}">${LIB_STATUS[it.status]}</span></p>
    <h1 class="display cs-hero__title post__title">${it.title}</h1>
    <p class="lede">${it.summary}</p>
    <p class="post__meta"><time datetime="${it.date}">${fmt(it.date)}</time></p>
    ${acts.length ? html`<p class="post__actions">${acts.map(btn)}</p>` : ''}
    ${it.tags.length ? html`<ul class="chips chips--small">${it.tags.map((x) => html`<li>${x}</li>`)}</ul>` : ''}
  </div></header>
  <div class="container">
    ${it.status !== 'ready' ? html`<aside class="callout"><p class="callout__label">Work in progress</p><p>${library.wipNote}</p></aside>` : ''}
    <div class="prose">${raw(renderMarkdown(it.body, { link: ctx.link }))}</div>
    ${IDEA_KINDS.has(it.kind) ? html`<aside class="callout"><p class="callout__label">Please note</p><p>${library.ideaDisclaimer}</p></aside>` : ''}
    <p class="center"><a class="btn btn--outline" href="${ctx.link('ask/')}">Have a question about this? Ask me</a></p>
  </div>
</article>`;
}

export function askPage(ctx) {
  const { ask, site, posts } = ctx.content;
  const c = site.contact;
  const answers = posts.filter((p) => p.type === 'ask-me');
  return html`<div class="cs-index">
  <header class="cs-hero"><div class="container">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="${ctx.link('#home')}">Home</a><span aria-hidden="true">/</span><span>Ask me</span></nav>
    <p class="eyebrow"><span class="eyebrow__rule" aria-hidden="true"></span>Ask me</p>
    <h1 class="display cs-hero__title">${ask.heading}</h1>
    <p class="lede">${ask.intro}</p>
  </div></header>
  <div class="container ask-layout">
    <div>
      <h2 class="display ask-h">How it works</h2>
      <ol class="ask-steps">${ask.how.map((s) => html`<li>${s}</li>`)}</ol>
      <p class="muted small">${ask.limits}</p>
    </div>
    <form class="form ask-form" novalidate method="post" action="${c.formEndpoint || '#'}" data-ask-form ${c.formEndpoint ? raw(`data-endpoint="${c.formEndpoint}"`) : ''} ${c.email ? raw(`data-email="${c.email}"`) : ''}>
      <div class="field"><label for="ask-q">Your question</label><textarea id="ask-q" name="question" rows="5" required minlength="10" maxlength="1500"></textarea></div>
      <div class="field"><label for="ask-topic">Topic</label><select id="ask-topic" name="topic" required><option value="">Choose a topic</option>${ask.topics.map((t) => html`<option>${t}</option>`)}</select></div>
      <div class="field"><label for="ask-name">Name or nickname <span class="opt">(optional)</span></label><input id="ask-name" name="name" type="text" autocomplete="given-name" maxlength="80"></div>
      <div class="field"><label for="ask-email">Email <span class="opt">(optional, only if you want to hear when it is answered)</span></label><input id="ask-email" name="email" type="email" autocomplete="email" maxlength="160"></div>
      <div class="field field--check"><input id="ask-public" name="public" type="checkbox"><label for="ask-public">${ask.consent}</label></div>
      <div class="hp" aria-hidden="true"><label for="ask-web">Leave this field empty</label><input id="ask-web" name="website" type="text" tabindex="-1" autocomplete="off"></div>
      <button class="btn btn--primary" type="submit" data-submit>Send my question</button>
      <p class="form__status" role="status" aria-live="polite" data-form-status></p>
    </form>
  </div>
  <div class="container blog-body">
    <h2 class="display ask-h">Answered questions</h2>
    ${answers.length ? html`<div class="article-grid">${answers.map((p) => postCard(ctx, p))}</div>` : html`<div class="empty-state"><p>${ask.emptyMessage}</p></div>`}
  </div>
</div>`;
}
