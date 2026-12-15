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
    const ids = ['home', 'about', 'journey', 'expertise', 'portfolio', 'research', 'writing', 'free', 'contact'];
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

  // ---- Catalogue slideshow --------------------------------------------------
  $$('[data-carousel]').forEach((root) => {
    const track = $('[data-slides]', root);
    const controls = $('[data-carousel-controls]', root);
    const dotsEl = $('[data-dots]', root);
    const playBtn = $('[data-carousel-play]', root);
    const MAX = 8;
    let timer = null;

    const shuffle = () => {
      const slides = $$('[data-slide]', track);
      for (let i = slides.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [slides[i], slides[j]] = [slides[j], slides[i]]; }
      slides.forEach((s, i) => { s.hidden = i >= MAX; track.appendChild(s); });
      track.scrollTo({ left: 0 });
      buildDots();
    };
    const visible = () => $$('[data-slide]', track).filter((s) => !s.hidden);
    const step = () => { const s = visible()[0]; return s ? s.getBoundingClientRect().width + 20 : 300; };
    const buildDots = () => {
      dotsEl.textContent = '';
      visible().forEach((s, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.setAttribute('aria-label', `Go to slide ${i + 1}: ${s.getAttribute('aria-label')}`);
        b.addEventListener('click', () => { stop(); track.scrollTo({ left: s.offsetLeft - track.offsetLeft, behavior: reduced ? 'auto' : 'smooth' }); });
        dotsEl.appendChild(b);
      });
      markDot();
    };
    const markDot = () => {
      const slides = visible(); const left = track.scrollLeft + 4;
      let idx = 0; slides.forEach((s, i) => { if (s.offsetLeft - track.offsetLeft <= left) idx = i; });
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) idx = slides.length - 1;
      $$('button', dotsEl).forEach((b, i) => (i === idx ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    };
    const next = (dir = 1) => {
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      if (dir > 0 && atEnd) track.scrollTo({ left: 0, behavior: reduced ? 'auto' : 'smooth' });
      else if (dir < 0 && track.scrollLeft <= 4) track.scrollTo({ left: track.scrollWidth, behavior: reduced ? 'auto' : 'smooth' });
      else track.scrollBy({ left: dir * step(), behavior: reduced ? 'auto' : 'smooth' });
    };
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } playBtn.setAttribute('aria-pressed', 'false'); playBtn.setAttribute('aria-label', 'Start automatic slideshow'); track.setAttribute('aria-live', 'off'); };
    const start = () => { if (reduced) return; timer = setInterval(() => next(1), 5500); playBtn.setAttribute('aria-pressed', 'true'); playBtn.setAttribute('aria-label', 'Pause automatic slideshow'); };

    controls.hidden = false; dotsEl.hidden = false;
    shuffle();
    $('[data-carousel-prev]', root).addEventListener('click', () => { stop(); next(-1); });
    $('[data-carousel-next]', root).addEventListener('click', () => { stop(); next(1); });
    $('[data-carousel-shuffle]', root).addEventListener('click', () => { stop(); shuffle(); });
    playBtn.addEventListener('click', () => (timer ? stop() : start()));
    if (reduced) playBtn.hidden = true;
    track.addEventListener('scroll', () => window.requestAnimationFrame(markDot), { passive: true });
    track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); stop(); next(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); next(-1); } });
    root.addEventListener('mouseenter', () => { if (timer) stop(); });
    root.addEventListener('focusin', () => { if (timer) stop(); });
  });

  // ---- Share ------------------------------------------------------------------
  $$('[data-share]').forEach((box) => {
    const url = box.dataset.url || window.location.href;
    const title = box.dataset.title || document.title;
    const status = $('[data-share-status]', box);
    const nativeBtn = $('[data-share-native]', box);
    const copyBtn = $('[data-share-copy]', box);
    if (navigator.share) {
      nativeBtn.hidden = false;
      nativeBtn.addEventListener('click', async () => { try { await navigator.share({ title, text: title, url }); } catch (e) { /* user cancelled */ } });
    }
    copyBtn.hidden = false;
    copyBtn.addEventListener('click', async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(url); ok = true; } catch (e) {
        const t = document.createElement('textarea'); t.value = url; t.setAttribute('readonly', ''); t.className = 'visually-hidden'; document.body.appendChild(t); t.select();
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; } t.remove();
      }
      status.textContent = ok ? 'Link copied.' : 'Could not copy. The address is ' + url;
      const label = copyBtn.lastChild; const old = label.textContent;
      if (ok) { label.textContent = ' Copied'; setTimeout(() => { label.textContent = old; }, 1800); }
    });
  });

  // ---- Free Corner filters ----------------------------------------------------
  const libList = $('[data-lib-list]');
  if (libList) {
    const sel = { audience: 'all', kind: 'all', status: 'all' };
    const search = $('[data-lib-search]');
    const apply = () => {
      const q = search ? search.value.trim().toLowerCase() : ''; let shown = 0;
      $$('.libcard', libList).forEach((c) => {
        const ok = (sel.audience === 'all' || (c.dataset.tags || '').split(' ').includes(sel.audience))
          && (sel.kind === 'all' || c.dataset.kind === sel.kind) && (sel.status === 'all' || c.dataset.status === sel.status)
          && (!q || (c.dataset.search || '').includes(q));
        c.hidden = !ok; if (ok) shown++;
      });
      const empty = $('[data-lib-empty]'); if (empty) empty.hidden = shown > 0;
    };
    $$('[data-lib-group]').forEach((g) => g.addEventListener('click', (e) => {
      const b = e.target.closest('[data-lib-filter]'); if (!b) return;
      sel[g.dataset.libGroup] = b.dataset.libFilter;
      $$('[data-lib-filter]', g).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); apply();
    }));
    if (search) search.addEventListener('input', apply);
  }

  // ---- Forms (contact and ask me) -----------------------------------------------
  function setupForm(form, { validators, payload, mailSubject, mailBody, okMessage }) {
    const status = $('[data-form-status]', form);
    const submit = $('[data-submit]', form);
    const endpoint = form.dataset.endpoint;
    const email = form.dataset.email;
    const label = submit.textContent;
    const say = (kind, msg) => { status.className = `form__status is-${kind}`; status.textContent = msg; };
    if (!endpoint && !email) {
      submit.disabled = true;
      say('info', 'This form is not connected yet. Please check back soon, or use one of the other ways to get in touch.');
    }
    const fieldError = (input, msg) => {
      const f = input.closest('.field'); let err = $('.field__error', f);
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
      data.public = form.elements.public ? form.elements.public.checked : undefined;
      let first = null;
      Object.keys(validators).forEach((k) => {
        const input = form.elements[k]; const r = validators[k](data[k] || '');
        fieldError(input, r === true ? '' : r); if (r !== true && !first) first = input;
      });
      if (first) { say('error', 'Please check the highlighted fields.'); first.focus(); return; }
      if (data.website) { say('success', okMessage); form.reset(); return; } // honeypot: silently drop
      const body = payload(data);
      if (!endpoint) {
        window.location.href = `mailto:${email}?subject=${encodeURIComponent(mailSubject(data))}&body=${encodeURIComponent(mailBody(data))}`;
        say('success', 'Your email app should open with the message ready to send. If it does not, write to ' + email + ' directly.');
        return;
      }
      submit.disabled = true; submit.textContent = 'Sending…'; say('info', 'Sending…');
      try {
        const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 15000);
        const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body), signal: ctl.signal });
        clearTimeout(to);
        if (!res.ok) throw new Error(String(res.status));
        say('success', okMessage); form.reset();
      } catch (err) {
        say('error', 'Sorry, that could not be sent. Please try again' + (email ? `, or email ${email} directly.` : ' in a moment.'));
      } finally { submit.disabled = false; submit.textContent = label; }
    });
  }
  const need = (n, msg) => (v) => v.trim().length >= n || msg;
  const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email address.';
  $$('[data-contact-form]').forEach((form) => setupForm(form, {
    validators: { name: need(2, 'Please enter your name.'), email: validEmail, reason: (v) => !!v || 'Please choose a reason for contacting.', message: need(10, 'Please write a message of at least 10 characters.') },
    payload: (d) => ({ name: d.name.trim(), email: d.email.trim(), organisation: (d.organisation || '').trim(), reason: d.reason, message: d.message.trim() }),
    mailSubject: (d) => d.reason,
    mailBody: (d) => `${d.message.trim()}\n\n${d.name.trim()}${d.organisation ? `, ${d.organisation.trim()}` : ''}\n${d.email.trim()}`,
    okMessage: 'Thank you. Your message has been sent and I will reply as soon as I can.',
  }));
  $$('[data-ask-form]').forEach((form) => setupForm(form, {
    validators: { question: need(10, 'Please write your question (at least 10 characters).'), topic: (v) => !!v || 'Please choose a topic.', email: (v) => !v.trim() || validEmail(v) },
    payload: (d) => ({ kind: 'ask-me', topic: d.topic, question: d.question.trim(), name: (d.name || '').trim(), email: (d.email || '').trim(), canPublish: !!d.public }),
    mailSubject: (d) => `Ask me: ${d.topic}`,
    mailBody: (d) => `${d.question.trim()}\n\nFrom: ${(d.name || 'anonymous').trim()} ${(d.email || '').trim()}\nOK to publish: ${d.public ? 'yes' : 'no'}`,
    okMessage: 'Thank you. I have your question. I answer a selection each month.',
  }));
})();
