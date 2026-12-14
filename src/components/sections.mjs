import { html, raw } from '../lib/html.mjs';
import { icon, sectionHead, extLink } from './chrome.mjs';
import { venn, portrait, mockup } from './visuals.mjs';

export const todo = (ctx, text) => ctx.site.showPlaceholders ? html`<p class="todo"><span class="todo__tag">To be added</span> ${text}</p>` : '';

export function hero(ctx) {
  const { site, link } = ctx;
  const h = site.hero;
  return html`<section class="hero" id="home" aria-labelledby="hero-title">
  <div class="container hero__grid">
    <div class="hero__copy">
      <p class="eyebrow"><span class="eyebrow__rule" aria-hidden="true"></span>${h.eyebrow}</p>
      <p class="hero__name">${site.name}</p>
      <p class="hero__descriptor">${site.heroDescriptor}</p>
      <h1 id="hero-title" class="hero__title">${h.headline}</h1>
      <p class="hero__intro">${h.intro}</p>
      <div class="hero__actions">
        <a class="btn btn--primary" href="${link(h.primaryCta.href)}">${h.primaryCta.label}${icon('arrow', 'icon icon--sm')}</a>
        <a class="btn btn--outline" href="${link(h.secondaryCta.href)}">${h.secondaryCta.label}</a>
        <a class="link-quiet" href="${link(site.cv.file)}" download>${site.cv.label}</a>
      </div>
    </div>
    <div class="hero__visual">
      <div class="hero__venn" aria-hidden="false">${venn()}</div>
      ${portrait(ctx)}
    </div>
  </div>
</section>`;
}

export function snapshot(ctx) {
  const { site } = ctx;
  return html`<section class="snapshot" aria-label="Professional snapshot">
  <div class="container">
    <ul class="snapshot__list">
      ${site.snapshot.map((s) => html`<li class="stat">
        <p class="stat__value display" ${s.value != null ? raw(`data-count="${s.value}"`) : ''}>${s.value != null ? s.value : s.text}${s.suffix ? html`<span class="stat__suffix">${s.suffix.trim()}</span>` : ''}</p>
        <p class="stat__label">${s.label}</p>
        <p class="stat__detail">${s.detail}</p>
      </li>`)}
    </ul>
  </div>
</section>`;
}

export function about(ctx) {
  const a = ctx.site.about;
  return html`<section class="section" id="about" aria-labelledby="about-title">
  <div class="container">
    <div class="about__grid">
      <div class="about__lead">
        <p class="eyebrow"><span class="eyebrow__num">01</span><span class="eyebrow__rule" aria-hidden="true"></span>About</p>
        <h2 id="about-title" class="display">${a.heading}</h2>
        <blockquote class="pullquote"><p>${a.philosophy}</p><footer>Working principle</footer></blockquote>
        <div class="edu">
          <p class="edu__title">Education</p>
          ${a.education.map((e) => html`<div class="edu__item"><p class="edu__award">${e.award}</p>${e.institution ? html`<p class="edu__inst">${e.institution}</p>` : ''}<p class="edu__note">${e.note}</p></div>`)}
        </div>
      </div>
      <div class="about__body">
        ${a.paragraphs.map((p) => html`<p>${p}</p>`)}
        <h3 class="about__sub">What I bring</h3>
        <ul class="abilities">
          ${a.abilities.map((x) => html`<li>${icon('check', 'icon icon--sm')}<span>${x}</span></li>`)}
        </ul>
      </div>
    </div>
  </div>
</section>`;
}

export function journey(ctx) {
  const { experience: ex } = ctx.content;
  return html`<section class="section section--tint" id="journey" aria-labelledby="journey-title">
  <div class="container">
    ${sectionHead({ num: '02', label: 'Journey', title: html`<span id="journey-title">Finance, media, blockchain, research and technology.</span>`, intro: 'A path that moved from financial management into blockchain education, documentation and research, and now into building digital products.' })}
    <div class="timeline-tools"><button class="btn btn--quiet" type="button" data-toggle-all="timeline" aria-pressed="false">Expand all</button></div>
    <ol class="timeline" data-timeline>
      ${ex.entries.map((e, i) => html`<li class="timeline__item">
        <span class="timeline__dot" aria-hidden="true"></span>
        <details class="tl-card" ${i === 0 ? raw('open') : ''}>
          <summary>
            <span class="tl-card__period">${e.period}</span>
            <span class="tl-card__main"><span class="tl-card__org">${e.org}</span><span class="tl-card__role">${e.role}</span></span>
            <span class="tl-card__theme">${e.theme}</span>
            <span class="tl-card__chev" aria-hidden="true"></span>
          </summary>
          <div class="tl-card__body">
            ${e.location ? html`<p class="tl-card__loc">${e.location}</p>` : ''}
            <p>${e.summary}</p>
            <h4>Key contributions</h4>
            <ul>${e.contributions.map((c) => html`<li>${c}</li>`)}</ul>
          </div>
        </details>
      </li>`)}
    </ol>
    <div class="beyond">
      <h3>${ex.beyond.heading}</h3>
      <p class="muted">${ex.beyond.intro}</p>
      <ul class="beyond__list">
        ${ex.beyond.items.map((b) => html`<li><span class="beyond__year">${b.year}</span><span><a href="${/^https?:/.test(b.url) ? b.url : ctx.link(b.url)}"${/^https?:/.test(b.url) ? raw(' target="_blank" rel="noopener noreferrer"') : ''}>${b.title}</a><small>${b.note}</small></span></li>`)}
      </ul>
    </div>
  </div>
</section>`;
}

export function expertise(ctx) {
  const x = ctx.content.expertise;
  return html`<section class="section" id="expertise" aria-labelledby="expertise-title">
  <div class="container">
    ${sectionHead({ num: '03', label: 'Expertise', title: html`<span id="expertise-title">Areas of expertise</span>`, intro: x.intro })}
    <ul class="legend" aria-label="Legend"><li><span class="tag tag--est">Established</span></li><li><span class="tag tag--dev">Developing</span></li></ul>
    <div class="cap-grid">
      ${x.categories.map((c) => html`<article class="cap" id="cap-${c.id}">
        <div class="cap__icon">${icon(c.icon, 'icon icon--lg')}</div>
        <h3>${c.title}</h3>
        <p class="cap__desc">${c.description}</p>
        ${c.established.length ? html`<p class="cap__label"><span class="tag tag--est">Established</span></p><ul class="chips">${c.established.map((i) => html`<li>${i}</li>`)}</ul>` : ''}
        ${c.developing.length ? html`<p class="cap__label"><span class="tag tag--dev">Developing</span></p><ul class="chips chips--dev">${c.developing.map((i) => html`<li>${i}</li>`)}</ul>` : ''}
      </article>`)}
    </div>
  </div>
</section>`;
}

export function projectCard(ctx, p, i) {
  const { link } = ctx;
  const m = p.media;
  const media = m.type === 'screenshot'
    ? html`<img src="${link(m.src)}" alt="${m.alt}" width="${m.width}" height="${m.height}" loading="lazy" decoding="async">`
    : mockup(m.kind);
  return html`<article class="project ${i % 2 ? 'project--flip' : ''}" id="project-${p.slug}">
  <a class="project__media ${m.type === 'mockup' ? 'is-mockup' : ''}" href="${link(`case-studies/${p.slug}/`)}" tabindex="-1" aria-hidden="true">
    ${media}
    ${m.type === 'mockup' ? html`<span class="project__badge">Illustrative mockup</span>` : ''}
  </a>
  <div class="project__body">
    <p class="project__meta"><span class="project__num">${p.number}</span><span>${p.category}</span>${p.year ? html`<span>${p.year}</span>` : ''}</p>
    <h3 class="project__title"><a href="${link(`case-studies/${p.slug}/`)}">${p.name}</a></h3>
    <p class="project__status">${p.status}</p>
    <p>${p.description}</p>
    <ul class="chips">${p.highlights.slice(0, 5).map((h) => html`<li>${h}</li>`)}</ul>
    <details class="project__more">
      <summary>Problem, contribution and methods</summary>
      <dl>
        <dt>Problem</dt><dd>${p.problem}</dd>
        <dt>My contribution</dt><dd>${p.contribution}</dd>
        <dt>Methods and technologies</dt><dd>${p.methods.join(' · ')}</dd>
      </dl>
    </details>
    <div class="project__links">
      <a class="btn btn--primary" href="${link(`case-studies/${p.slug}/`)}">Read the case study${icon('arrow', 'icon icon--sm')}</a>
      ${p.links.map((l) => extLink(l.url, l.label))}
    </div>
  </div>
</article>`;
}

export function portfolio(ctx) {
  const { projects } = ctx.content;
  return html`<section class="section section--tint" id="portfolio" aria-labelledby="portfolio-title">
  <div class="container">
    ${sectionHead({ num: '04', label: 'Portfolio', title: html`<span id="portfolio-title">Featured projects</span>`, intro: 'Five bodies of work, each described for what it actually is: a released product, a thesis, a venture concept, professional practice, and a running series of experiments.' })}
    <div class="projects">${projects.projects.map((p, i) => projectCard(ctx, p, i))}</div>
    <p class="center"><a class="btn btn--outline" href="${ctx.link('case-studies/')}">See all case studies${icon('arrow', 'icon icon--sm')}</a></p>
  </div>
</section>`;
}

export function research(ctx) {
  const r = ctx.content.research;
  const f = r.featured;
  return html`<section class="section" id="research" aria-labelledby="research-title">
  <div class="container">
    ${sectionHead({ num: '05', label: 'Research', title: html`<span id="research-title">${r.heading}</span>`, intro: r.intro })}
    <article class="featured-research">
      <p class="eyebrow eyebrow--light">${f.kicker}</p>
      <h3 class="display">${f.title}</h3>
      <p class="featured-research__summary">${f.summary}</p>
      <dl class="fr-facts">
        ${f.facts.map((x) => html`<div class="fr-fact"><dt>${x.label}</dt><dd>${x.value ? x.value : (ctx.site.showPlaceholders ? html`<span class="todo todo--dark"><span class="todo__tag">To be added</span> ${x.todo}</span>` : html`<span class="muted">Available in the full case study.</span>`)}</dd></div>`)}
      </dl>
      <a class="btn btn--gold" href="${ctx.link(`case-studies/${f.slug}/`)}">Read the research case study${icon('arrow', 'icon icon--sm')}</a>
    </article>
    <div class="filters" role="group" aria-label="Filter research topics" data-filter-group="research">
      ${r.filters.map((x, i) => html`<button type="button" class="chip-btn" data-filter="${x.id}" aria-pressed="${i === 0 ? 'true' : 'false'}">${x.label}</button>`)}
    </div>
    <div class="topic-grid" data-filter-target="research">
      ${r.topics.map((t, i) => html`<article class="topic" data-tags="${t.tags.join(' ')}">
        <p class="topic__num">${String(i + 1).padStart(2, '0')}</p>
        <h3>${t.title}</h3>
        <p>${t.text}</p>
        <h4>Questions I am interested in</h4>
        <ul>${t.questions.map((q) => html`<li>${q}</li>`)}</ul>
        <p class="topic__related"><span>Related work</span>${t.related.length ? t.related.map((l) => html`<a href="${ctx.link(l.href)}">${l.label}</a>`) : html`<em>None published yet</em>`}</p>
      </article>`)}
    </div>
    <p class="muted center" data-empty hidden>No topics match this filter.</p>
    ${todo(ctx, 'Research sample links for each topic. The thesis case study is the only sample linked so far; add more under "related" in content/research.json.')}
  </div>
</section>`;
}

export function articleCard(a) {
  return html`<article class="article" data-category="${a.category}" data-search="${[a.title, a.summary, a.category, a.publication].join(' ').toLowerCase()}">
  <p class="article__meta"><span>${a.category}</span>${a.date ? html`<time datetime="${a.date}">${new Date(a.date + 'T00:00:00Z').toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })}</time>` : ''}${a.readingTime ? html`<span>${a.readingTime}</span>` : ''}</p>
  <h3><a href="${a.url}" target="_blank" rel="noopener noreferrer">${a.title}</a></h3>
  <p>${a.summary}</p>
  <p class="article__pub">${a.publication ? html`Published in ${a.publication}` : ''}<a href="${a.url}" target="_blank" rel="noopener noreferrer">Read the article${icon('external', 'icon icon--sm')}</a></p>
</article>`;
}

export function writing(ctx) {
  const w = ctx.content.articles;
  const list = [...w.articles].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const filterable = list.length >= 4;
  return html`<section class="section section--tint" id="writing" aria-labelledby="writing-title">
  <div class="container">
    ${sectionHead({ num: '06', label: 'Writing', title: html`<span id="writing-title">${w.heading}</span>`, intro: w.intro })}
    ${filterable ? html`<div class="article-tools">
      <label class="visually-hidden" for="article-search">Search articles</label>
      <input id="article-search" type="search" placeholder="Search articles" data-article-search>
      <div class="filters" role="group" aria-label="Filter articles by category" data-filter-group="articles">
        <button type="button" class="chip-btn" data-filter="all" aria-pressed="true">All</button>
        ${w.categories.filter((c) => list.some((a) => a.category === c)).map((c) => html`<button type="button" class="chip-btn" data-filter="${c}" aria-pressed="false">${c}</button>`)}
      </div></div>` : ''}
    ${list.length
      ? html`<div class="article-grid" data-filter-target="articles">${list.map(articleCard)}</div><p class="muted center" data-empty hidden>No articles match your search.</p>`
      : html`<div class="empty-state"><p class="empty-state__mark" aria-hidden="true">${icon('pen', 'icon icon--lg')}</p><p>${w.emptyMessage}</p></div>`}
  </div>
</section>`;
}

export function contribute(ctx) {
  const c = ctx.content.contributions;
  return html`<section class="section" id="contribute" aria-labelledby="contribute-title">
  <div class="container">
    ${sectionHead({ num: '07', label: 'Collaboration', title: html`<span id="contribute-title">${c.heading}</span>`, intro: c.intro })}
    <ol class="contrib">
      ${c.items.map((x, i) => html`<li class="contrib__row"><span class="contrib__num">${String(i + 1).padStart(2, '0')}</span><h3>${x.title}</h3><p>${x.text}</p></li>`)}
    </ol>
  </div>
</section>`;
}

export function achievements(ctx) {
  const a = ctx.content.achievements;
  return html`<section class="section section--tint" id="achievements" aria-labelledby="ach-title">
  <div class="container">
    ${sectionHead({ num: '08', label: 'Achievements', title: html`<span id="ach-title">Selected achievements</span>`, intro: 'Verifiable items only. Edit content/achievements.json to add more.' })}
    <div class="ach-grid">
      ${a.groups.map((g) => html`<section class="ach"><h3>${g.title}</h3>${g.items.length ? html`<ul>${g.items.map((i) => html`<li>${i}</li>`)}</ul>` : todo(ctx, 'No certifications listed yet.')}</section>`)}
    </div>
    <p class="muted small">${a.note}</p>
  </div>
</section>`;
}

export function contact(ctx) {
  const { site } = ctx;
  const c = site.contact;
  const wa = c.whatsapp ? `https://wa.me/${String(c.whatsapp).replace(/\D/g, '')}` : null;
  const channel = (label, url, text) => url
    ? html`<li><span class="channel__label">${label}</span><a href="${url}"${/^https?:/.test(url) ? raw(' target="_blank" rel="noopener noreferrer"') : ''}>${text}</a></li>`
    : (site.showPlaceholders ? html`<li class="is-placeholder"><span class="channel__label">${label}</span><span>To be added</span></li>` : '');
  const li = site.social.find((s) => s.id === 'linkedin'), gh = site.social.find((s) => s.id === 'github'), pr = site.social.find((s) => s.id === 'profiles');
  return html`<section class="section section--dark contact" id="contact" aria-labelledby="contact-title">
  <div class="container contact__grid">
    <div>
      <p class="eyebrow eyebrow--light"><span class="eyebrow__num">09</span><span class="eyebrow__rule" aria-hidden="true"></span>Contact</p>
      <h2 id="contact-title" class="display">Have an interesting opportunity or idea?</h2>
      <p class="lede">I'm always interested in meaningful work involving research, finance, emerging technology, and practical innovation. Let's start a conversation.</p>
      <ul class="channels">
        ${channel('Email', c.email ? `mailto:${c.email}` : null, c.email)}
        ${channel('LinkedIn', li?.url, 'View profile')}
        ${channel('GitHub', gh?.url, 'github.com/ToriEl-2640')}
        ${channel('Professional profiles', pr?.url, 'View profiles')}
        ${wa ? channel('WhatsApp', wa, 'Message on WhatsApp') : ''}
      </ul>
    </div>
    <form class="form" novalidate method="post" action="${c.formEndpoint || '#'}" data-contact-form ${c.formEndpoint ? raw(`data-endpoint="${c.formEndpoint}"`) : ''} ${c.email ? raw(`data-email="${c.email}"`) : ''}>
      <div class="field"><label for="f-name">Name</label><input id="f-name" name="name" type="text" autocomplete="name" required maxlength="120"></div>
      <div class="field"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email" required maxlength="160"></div>
      <div class="field"><label for="f-org">Organisation <span class="opt">(optional)</span></label><input id="f-org" name="organisation" type="text" autocomplete="organization" maxlength="160"></div>
      <div class="field"><label for="f-reason">Reason for contacting</label>
        <select id="f-reason" name="reason" required><option value="">Select a reason</option>${c.reasons.map((r) => html`<option>${r}</option>`)}</select></div>
      <div class="field"><label for="f-msg">Message</label><textarea id="f-msg" name="message" rows="5" required minlength="10" maxlength="3000"></textarea></div>
      <div class="hp" aria-hidden="true"><label for="f-web">Leave this field empty</label><input id="f-web" name="website" type="text" tabindex="-1" autocomplete="off"></div>
      <button class="btn btn--gold" type="submit" data-submit>Send message</button>
      <p class="form__status" role="status" aria-live="polite" data-form-status></p>
    </form>
  </div>
</section>`;
}
