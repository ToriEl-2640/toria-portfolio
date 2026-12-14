import { html, raw } from '../lib/html.mjs';
import { icon, extLink, sectionHead } from './chrome.mjs';
import { mockup } from './visuals.mjs';
import { todo } from './sections.mjs';

function block(ctx, b) {
  switch (b.type) {
    case 'p': return html`<p>${b.text}</p>`;
    case 'heading': return html`<h3>${b.text}</h3>`;
    case 'list': return html`<ul class="cs-list">${b.items.map((i) => html`<li>${i}</li>`)}</ul>`;
    case 'callout': return html`<aside class="callout"><p class="callout__label">${b.label}</p><p>${b.text}</p></aside>`;
    case 'todo': return todo(ctx, b.text);
    case 'table': return html`<div class="table-wrap"><table><thead><tr>${b.head.map((h) => html`<th scope="col">${h}</th>`)}</tr></thead><tbody>${b.rows.map((r) => html`<tr>${r.map((c, i) => i === 0 ? html`<th scope="row">${c}</th>` : html`<td>${c}</td>`)}</tr>`)}</tbody></table></div>`;
    case 'gallery': return html`<div class="gallery" role="list" tabindex="0" aria-label="Screenshot gallery, scrolls horizontally">${b.items.map((g) => html`<figure class="gallery__item" role="listitem"><a href="${ctx.link(g.src)}" target="_blank" rel="noopener"><img src="${ctx.link(g.src)}" alt="${g.alt}" width="${g.width}" height="${g.height}" loading="lazy" decoding="async"></a><figcaption>${g.caption}</figcaption></figure>`)}</div>`;
    case 'experiments': return html`<div class="exp-grid">${ctx.content.projects.experiments.map((e) => html`<article class="exp"><p class="exp__meta"><span class="tag tag--status">${e.status}</span><span>${e.year}</span></p><h3>${e.name}</h3><p>${e.text}</p><p class="exp__links">${e.links.map((l) => extLink(l.url, l.label, 'btn btn--ghost btn--sm'))}</p></article>`)}</div>`;
    default: throw new Error(`Unknown block type ${b.type}`);
  }
}

export function caseStudyPage(ctx, cs) {
  const hero = cs.hero.src
    ? html`<img src="${ctx.link(cs.hero.src)}" alt="${cs.hero.alt}" width="${cs.hero.width}" height="${cs.hero.height}" decoding="async" fetchpriority="high">`
    : html`${mockup(cs.hero.mockup)}<span class="project__badge">Illustrative mockup</span>`;
  return html`<article class="cs">
  <header class="cs-hero">
    <div class="container">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="${ctx.link('#portfolio')}">Portfolio</a><span aria-hidden="true">/</span><a href="${ctx.link('case-studies/')}">Case studies</a></nav>
      <p class="eyebrow"><span class="eyebrow__rule" aria-hidden="true"></span>${cs.kicker}</p>
      <h1 class="display cs-hero__title">${cs.title}</h1>
      <p class="lede">${cs.summary}</p>
      ${cs.links.length ? html`<p class="cs-hero__links">${cs.links.map((l, i) => extLink(l.url, l.label, i === 0 ? 'btn btn--primary' : 'btn btn--outline'))}</p>` : ''}
    </div>
  </header>
  <div class="container">
    <figure class="cs-figure ${cs.hero.src ? '' : 'is-mockup'}">${hero}</figure>
    <dl class="cs-facts">${cs.facts.map((f) => html`<div><dt>${f.label}</dt><dd>${f.value}</dd></div>`)}</dl>
    <div class="cs-layout">
      <nav class="cs-toc" aria-label="On this page"><p>On this page</p><ol>${cs.sections.map((s) => html`<li><a href="#${s.id}">${s.heading}</a></li>`)}</ol></nav>
      <div class="cs-body">
        ${cs.sections.map((s, i) => html`<section class="cs-section" id="${s.id}" aria-labelledby="${s.id}-h"><p class="cs-section__num">${String(i + 1).padStart(2, '0')}</p><h2 id="${s.id}-h" class="display">${s.heading}</h2>${s.blocks.map((b) => block(ctx, b))}</section>`)}
        <nav class="cs-next" aria-label="More case studies"><a href="${ctx.link('case-studies/')}">${icon('arrow', 'icon icon--sm')} All case studies</a><a href="${ctx.link('#contact')}">Discuss this work${icon('arrow', 'icon icon--sm')}</a></nav>
      </div>
    </div>
  </div>
</article>`;
}

export function caseStudyIndex(ctx) {
  const { caseStudies, projects } = ctx.content;
  const order = projects.projects.map((p) => p.slug);
  const sorted = [...caseStudies].sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
  return html`<div class="cs-index">
  <header class="cs-hero"><div class="container">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="${ctx.link('#home')}">Home</a><span aria-hidden="true">/</span><span>Case studies</span></nav>
    <p class="eyebrow"><span class="eyebrow__rule" aria-hidden="true"></span>Case studies</p>
    <h1 class="display cs-hero__title">The work behind the work.</h1>
    <p class="lede">Screenshots show what a project looks like. These pages explain what it took: the problem, the planning, the decisions, the testing and what I would do differently.</p>
  </div></header>
  <div class="container"><div class="cs-cards">
    ${sorted.map((cs, i) => {
      const p = projects.projects.find((x) => x.slug === cs.slug);
      return html`<article class="cs-card">
        <p class="cs-card__num">${p.number}</p>
        <div>
          <p class="project__meta"><span>${p.category}</span>${p.year ? html`<span>${p.year}</span>` : ''}</p>
          <h2 class="cs-card__title"><a href="${ctx.link(`case-studies/${cs.slug}/`)}">${cs.title}</a></h2>
          <p class="project__status">${p.status}</p>
          <p>${cs.summary}</p>
          <ol class="cs-card__outline">${cs.sections.map((s) => html`<li>${s.heading}</li>`)}</ol>
          <a class="btn btn--primary" href="${ctx.link(`case-studies/${cs.slug}/`)}">Read the case study${icon('arrow', 'icon icon--sm')}</a>
        </div>
      </article>`;
    })}
  </div></div>
</div>`;
}
