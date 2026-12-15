import { html, raw } from '../lib/html.mjs';

export const icons = {
  ledger: '<path d="M4 5h16v14H4zM4 10h16M9 5v14M13 14h4"/>',
  lens: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="M15 15l5 5"/>',
  chain: '<rect x="3" y="9" width="9" height="6" rx="3"/><rect x="12" y="9" width="9" height="6" rx="3"/>',
  pen: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
  build: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  external: '<path d="M7 17L17 7M9 7h8v8"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  shuffle: '<path d="M3 7h3c5 0 5 10 10 10h5M3 17h3c1.6 0 2.7-.8 3.6-2M14.4 9C15.3 7.800 16.400 7 18 7h3M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  share: '<path d="M12 15V4M8 8l4-4 4 4M5 12v7h14v-7"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
};
export const icon = (name, cls = 'icon') =>
  raw(`<svg class="${cls}" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${icons[name]}</svg>`);

export function sectionHead({ num, label, title, intro, tone = '' }) {
  return html`<header class="section-head ${tone}">
    <p class="eyebrow"><span class="eyebrow__num">${num}</span><span class="eyebrow__rule" aria-hidden="true"></span>${label}</p>
    <h2 class="display">${title}</h2>
    ${intro ? html`<p class="lede">${intro}</p>` : ''}
  </header>`;
}

export function extLink(href, label, cls = 'btn btn--ghost') {
  const ext = /^https?:/.test(href);
  return html`<a class="${cls}" href="${href}"${ext ? raw(' target="_blank" rel="noopener noreferrer"') : ''}>${label}${ext ? icon('external', 'icon icon--sm') : ''}</a>`;
}

export function brand(ctx) {
  const { site, link } = ctx;
  return html`<a class="brand" href="${link('#home')}" aria-label="${site.name}, home">
    <span class="brand__mark" aria-hidden="true">${site.monogram}</span>
    <span class="brand__text"><span class="brand__name">${site.name}</span><span class="brand__role">Finance · Research · Technology</span></span>
  </a>`;
}

export function header(ctx) {
  const { site, link } = ctx;
  return html`<header class="site-header" data-header>
  <div class="container site-header__bar">
    ${brand(ctx)}
    <nav class="nav" id="site-nav" aria-label="Primary" data-nav>
      <ul class="nav__list">
        ${site.nav.map((n) => { const page = !n.href.startsWith('#') && (ctx.pagePath || '').startsWith(n.href.replace(/\/$/, '')); return html`<li><a class="nav__link" href="${link(n.href)}"${n.href.startsWith('#') ? raw(` data-navlink="${n.href.slice(1)}"`) : ''}${page ? raw(' aria-current="page"') : ''}>${n.label}</a></li>`; })}
      </ul>
      <a class="btn btn--primary nav__cta" href="${link('#contact')}">Let's Connect</a>
    </nav>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" data-nav-toggle>
      <span class="visually-hidden">Menu</span>
      <span class="nav-toggle__open">${icon('menu')}</span><span class="nav-toggle__close">${icon('close')}</span>
    </button>
  </div>
</header>`;
}

export function socialLinks(ctx, cls = 'social') {
  const { site } = ctx;
  return html`<ul class="${cls}">
    ${site.social.map((s) => s.url
      ? html`<li><a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.label}</a></li>`
      : (site.showPlaceholders ? html`<li class="is-placeholder"><span>${s.label} <small>(link to be added)</small></span></li>` : ''))}
  </ul>`;
}

export function shareBlock(ctx) {
  const { site, abs, pagePath } = ctx;
  const url = abs(pagePath || '');
  const text = `${site.name}: ${site.descriptor}`;
  const e = encodeURIComponent;
  const ext = raw(' target="_blank" rel="noopener noreferrer"');
  return html`<div class="share" data-share data-url="${url}" data-title="${text}">
    <p class="site-footer__title">Share this site</p>
    <ul class="share__list">
      <li><button type="button" class="share__btn" data-share-native hidden>${icon('share', 'icon icon--sm')} Share</button></li>
      <li><button type="button" class="share__btn" data-share-copy hidden>${icon('copy', 'icon icon--sm')} Copy link</button></li>
      <li><a class="share__btn" href="https://wa.me/?text=${e(text + ' ' + url)}"${ext}>WhatsApp</a></li>
      <li><a class="share__btn" href="https://www.linkedin.com/sharing/share-offsite/?url=${e(url)}"${ext}>LinkedIn</a></li>
      <li><a class="share__btn" href="https://twitter.com/intent/tweet?text=${e(text)}&url=${e(url)}"${ext}>X</a></li>
      <li><a class="share__btn" href="mailto:?subject=${e(text)}&body=${e(url)}">Email</a></li>
    </ul>
    <p class="visually-hidden" role="status" aria-live="polite" data-share-status></p>
  </div>`;
}

export function footer(ctx) {
  const { site, link } = ctx;
  const year = new Date().getFullYear();
  return html`<footer class="site-footer">
  <div class="container site-footer__grid">
    <div>
      <p class="site-footer__name">${site.name}</p>
      <p class="site-footer__role">${site.descriptor}</p>
      ${site.contact.email ? html`<p><a href="mailto:${site.contact.email}">${site.contact.email}</a></p>` : (site.showPlaceholders ? html`<p class="is-placeholder"><small>Email address to be added</small></p>` : '')}
    </div>
    <nav aria-label="Footer">
      <p class="site-footer__title">Explore</p>
      <ul class="footer-nav">
        ${site.nav.map((n) => html`<li><a href="${link(n.href)}">${n.label}</a></li>`)}
        <li><a href="${link('case-studies/')}">Case Studies</a></li>
        <li><a href="${link('ask/')}">Ask me</a></li>
      </ul>
    </nav>
    <div>
      <p class="site-footer__title">Elsewhere</p>
      ${socialLinks(ctx, 'footer-nav')}
    </div>
  </div>
  <div class="container site-footer__share">${shareBlock(ctx)}</div>
  <div class="container site-footer__base">
    <p>© ${year} ${site.name}. All rights reserved.</p>
    <a class="to-top" href="#main" data-to-top>${icon('up', 'icon icon--sm')} Back to top</a>
  </div>
</footer>`;
}
