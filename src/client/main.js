// Progressive enhancement only: every section is readable and usable without this file,
// except form submission, which needs JavaScript.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Header: shadow on scroll, mobile menu ------------------------------
  const header = $('[data-header]');
  const toggle = $('[data-nav-toggle]');
  const nav = $('[data-nav]');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
  });
  window.matchMedia('(min-width: 61em)').addEventListener('change', (m) => m.matches && setMenu(false));

  // ---- Active nav link while scrolling (home page) -----------------------
  const links = new Map($$('[data-navlink]').map((a) => [a.dataset.navlink, a]));
  if (document.body.classList.contains('is-home') && 'IntersectionObserver' in window) {
    const ids = ['home', 'about', 'journey', 'expertise', 'portfolio', 'research', 'writing', 'contact'];
    const secs = ids.map((id) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.removeAttribute('aria-current'));
        const a = links.get(en.target.id);
        if (a) a.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach((s) => io.observe(s));
  }

  // ---- Reveal on scroll ----------------------------------------------------
  const revealTargets = $$('.section-head, .cap, .project, .topic, .contrib__row, .ach, .timeline__item, .article, .stat, .exp, .cs-card, .cs-section');
  if ('IntersectionObserver' in window && !reduced) {
    revealTargets.forEach((el) => el.classList.add('reveal'));
    const ro = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); ro.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    revealTargets.forEach((el) => ro.observe(el));
  }

  // ---- Animated statistics -----------------------------------------------
  const counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !reduced) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        co.unobserve(en.target);
        const el = en.target;
        const end = Number(el.dataset.count);
        const node = [...el.childNodes].find((n) => n.nodeType === 3);
        const t0 = performance.now();
        const step = (t) => {
          const p = Math.min(1, (t - t0) / 900);
          node.nodeValue = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(step);
        };
        node.nodeValue = '0';
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => co.observe(c));
  }

  // ---- Timeline: expand / collapse all ------------------------------------
  const all = $('[data-toggle-all]');
  if (all) {
    const cards = $$('[data-timeline] details');
    all.addEventListener('click', () => {
      const open = all.getAttribute('aria-pressed') !== 'true';
      cards.forEach((d) => { d.open = open; });
      all.setAttribute('aria-pressed', String(open));
      all.textContent = open ? 'Collapse all' : 'Expand all';
    });
  }

  // ---- Filters (research topics, articles) --------------------------------
  const search = $('[data-article-search]');
  const state = { research: 'all', articles: 'all' };
  const applyFilter = (name) => {
    const target = $(`[data-filter-target="${name}"]`);
    if (!target) return;
    const q = name === 'articles' && search ? search.value.trim().toLowerCase() : '';
    let shown = 0;
    [...target.children].forEach((c) => {
      const key = name === 'research' ? (c.dataset.tags || '').split(' ') : [c.dataset.category];
      const okCat = state[name] === 'all' || key.includes(state[name]);
      const okQ = !q || (c.dataset.search || '').includes(q);
      c.hidden = !(okCat && okQ);
      if (!c.hidden) shown++;
    });
    const empty = target.parentElement.querySelector('[data-empty]');
    if (empty) empty.hidden = shown > 0;
  };
  $$('[data-filter-group]').forEach((group) => {
    const name = group.dataset.filterGroup;
    group.addEventListener('click', (e) => {
      const b = e.target.closest('[data-filter]');
      if (!b) return;
      state[name] = b.dataset.filter;
      $$('[data-filter]', group).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      applyFilter(name);
    });
  });
  if (search) search.addEventListener('input', () => applyFilter('articles'));

  // ---- Back to top --------------------------------------------------------
  const top = $('[data-to-top]');
  if (top) top.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    const m = $('#main'); if (m) { m.setAttribute('tabindex', '-1'); m.focus({ preventScroll: true }); }
  });

  // ---- Contact form -------------------------------------------------------
  const form = $('[data-contact-form]');
  if (!form) return;
  const status = $('[data-form-status]', form);
  const submit = $('[data-submit]', form);
  const endpoint = form.dataset.endpoint;
  const email = form.dataset.email;
  const say = (kind, msg) => { status.className = `form__status is-${kind}`; status.textContent = msg; };

  if (!endpoint && !email) {
    submit.disabled = true;
    say('info', 'The contact form is not connected yet. Please check back soon, or use one of the links beside it.');
  }
  const validators = {
    name: (v) => v.trim().length >= 2 || 'Please enter your name.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email address.',
    reason: (v) => !!v || 'Please choose a reason for contacting.',
    message: (v) => v.trim().length >= 10 || 'Please write a message of at least 10 characters.',
  };
  const fieldError = (input, msg) => {
    const f = input.closest('.field');
    let err = $('.field__error', f);
    if (msg) {
      if (!err) { err = document.createElement('p'); err.className = 'field__error'; err.id = `${input.id}-err`; f.appendChild(err); }
      err.textContent = msg; input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', err.id);
    } else { if (err) err.remove(); input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
  };
  $$('input, select, textarea', form).forEach((i) => i.addEventListener('blur', () => { const v = validators[i.name]; if (v) { const r = v(i.value); fieldError(i, r === true ? '' : r); } }));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!endpoint && !email) return;
    const data = Object.fromEntries(new FormData(form).entries());
    let first = null;
    Object.keys(validators).forEach((k) => {
      const input = form.elements[k];
      const r = validators[k](data[k] || '');
      fieldError(input, r === true ? '' : r);
      if (r !== true && !first) first = input;
    });
    if (first) { say('error', 'Please check the highlighted fields.'); first.focus(); return; }
    if (data.website) { say('success', 'Thank you. Your message has been sent.'); form.reset(); return; } // honeypot: silently drop
    const payload = { name: data.name.trim(), email: data.email.trim(), organisation: (data.organisation || '').trim(), reason: data.reason, message: data.message.trim() };

    if (!endpoint) {
      const body = `${payload.message}\n\n${payload.name}${payload.organisation ? `, ${payload.organisation}` : ''}\n${payload.email}`;
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(payload.reason)}&body=${encodeURIComponent(body)}`;
      say('success', 'Your email app should open with the message ready to send. If it does not, write to ' + email + ' directly.');
      return;
    }
    submit.disabled = true; submit.textContent = 'Sending…'; say('info', 'Sending your message…');
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 15000);
      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload), signal: ctl.signal });
      clearTimeout(to);
      if (!res.ok) throw new Error(String(res.status));
      say('success', 'Thank you. Your message has been sent and I will reply as soon as I can.');
      form.reset();
    } catch (err) {
      say('error', 'Sorry, the message could not be sent. Please try again' + (email ? `, or email ${email} directly.` : ' in a moment.'));
    } finally { submit.disabled = false; submit.textContent = 'Send message'; }
  });
})();
