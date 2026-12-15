// Private editor for this site. Runs entirely in your browser and talks only to the
// GitHub API (api.github.com) using a fine-grained token that you paste in. No other
// server and no third-party code is involved. Saving makes a commit; the site then
// rebuilds and publishes itself.
(() => {
  const root = document.getElementById('app');
  const REPO = root.dataset.repo;
  const BRANCH = root.dataset.branch;
  const API = 'https://api.github.com';
  const KEY = 'portfolio-admin-token';
  let token = sessionStorage.getItem(KEY) || localStorage.getItem(KEY) || '';
  let dirty = false;

  // ---- tiny DOM helper (text only, never innerHTML) -----------------------
  const h = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'value') e.value = v;
      else if (k === 'checked') e.checked = true;
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) { if (c == null || c === false) continue; e.append(c.nodeType ? c : document.createTextNode(String(c))); }
    return e;
  };
  let uidN = 0; const uid = () => `f${++uidN}`;
  const pretty = (k) => String(k).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' ').replace(/^./, (c) => c.toUpperCase());
  const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  const today = () => new Date().toISOString().slice(0, 10);

  // ---- GitHub API -----------------------------------------------------------
  async function gh(path, { method = 'GET', body } = {}) {
    const res = await fetch(API + path, {
      method, cache: 'no-store',
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      let m = ''; try { m = (await res.json()).message; } catch (e) { /* no body */ }
      const err = new Error(m || res.statusText); err.status = res.status; throw err;
    }
    return res.status === 204 ? null : res.json();
  }
  const enc = (p) => p.split('/').map(encodeURIComponent).join('/');
  const b64decode = (b) => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\n/g, '')), (c) => c.charCodeAt(0)));
  const b64encode = (s) => { const bytes = new TextEncoder().encode(s); let bin = ''; bytes.forEach((b) => { bin += String.fromCharCode(b); }); return btoa(bin); };
  const readFile = async (path) => { const r = await gh(`/repos/${REPO}/contents/${enc(path)}?ref=${encodeURIComponent(BRANCH)}`); return { text: b64decode(r.content), sha: r.sha }; };
  const listDir = async (path) => { try { return await gh(`/repos/${REPO}/contents/${enc(path)}?ref=${encodeURIComponent(BRANCH)}`); } catch (e) { if (e.status === 404) return []; throw e; } };
  const putFile = (path, contentB64, message, sha) => gh(`/repos/${REPO}/contents/${enc(path)}`, { method: 'PUT', body: { message, content: contentB64, branch: BRANCH, ...(sha ? { sha } : {}) } });
  const deleteFile = (path, message, sha) => gh(`/repos/${REPO}/contents/${enc(path)}`, { method: 'DELETE', body: { message, sha, branch: BRANCH } });
  async function existingSha(path) { try { return (await readFile(path)).sha; } catch (e) { if (e.status === 404) return undefined; throw e; } }
  const fileToB64 = (file) => new Promise((resolve, reject) => { const fr = new FileReader(); fr.onload = () => resolve(String(fr.result).split(',')[1]); fr.onerror = reject; fr.readAsDataURL(file); });
  const friendly = (e) => e.status === 401 ? 'Your token was rejected or has expired. Sign out and sign in with a new token.'
    : e.status === 403 ? 'GitHub refused this action. Check that the token has "Contents: Read and write" for this repository.'
    : e.status === 404 ? 'Not found. Check that the token can access this repository.'
    : e.status === 409 || e.status === 422 ? 'This file changed on GitHub since you opened it. Reload the page and try again.'
    : e.message || 'Something went wrong.';

  // ---- status banner -----------------------------------------------------------
  const banner = h('p', { class: 'banner', role: 'status', 'aria-live': 'polite', hidden: true });
  const say = (kind, msg, link) => {
    banner.className = `banner banner--${kind}`; banner.hidden = false; banner.textContent = msg;
    if (link) { banner.append(' ', h('a', { href: link.href, target: '_blank', rel: 'noopener noreferrer' }, link.text)); }
    banner.scrollIntoView({ block: 'nearest' });
  };
  const savedMsg = () => say('ok', 'Saved. Your site will update in about a minute.', { href: `https://github.com/${REPO}/actions`, text: 'Watch the update (green tick = live)' });
  window.addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
  const markDirty = () => { dirty = true; };

  // ---- sign in -----------------------------------------------------------------
  function renderLogin(error) {
    root.textContent = '';
    const input = h('input', { id: 'tok', type: 'password', autocomplete: 'off', spellcheck: 'false', required: true });
    const remember = h('input', { id: 'rem', type: 'checkbox' });
    const form = h('form', { class: 'card login', onsubmit: async (e) => {
      e.preventDefault(); token = input.value.trim(); if (!token) return;
      try {
        const r = await gh(`/repos/${REPO}`);
        if (!r.permissions || !r.permissions.push) throw Object.assign(new Error('This token can read the repository but not change it. Give it "Contents: Read and write".'), { status: 0 });
        (remember.checked ? localStorage : sessionStorage).setItem(KEY, token);
        start();
      } catch (err) { token = ''; renderLogin(friendly(err)); }
    } },
      h('h1', {}, 'Site editor'),
      h('p', {}, 'Sign in with a GitHub access token to edit your site. The token stays in this browser and is only ever sent to GitHub.'),
      error && h('p', { class: 'banner banner--err', role: 'alert' }, error),
      h('label', { for: 'tok' }, 'GitHub access token'), input,
      h('label', { class: 'check', for: 'rem' }, remember, ' Remember me on this device (only on a private computer)'),
      h('button', { class: 'btn btn--primary', type: 'submit' }, 'Sign in'),
      h('details', {}, h('summary', {}, 'How do I get a token?'),
        h('ol', {},
          h('li', {}, 'Open ', h('a', { href: 'https://github.com/settings/personal-access-tokens/new', target: '_blank', rel: 'noopener noreferrer' }, 'GitHub: new fine-grained token'), ' (sign in as the site owner).'),
          h('li', {}, 'Name: Site editor. Expiration: 90 days.'),
          h('li', {}, `Repository access: "Only select repositories", then choose ${REPO.split('/')[1]}.`),
          h('li', {}, 'Permissions, Repository permissions: set "Contents" to "Read and write". Leave everything else.'),
          h('li', {}, 'Click Generate token, copy it, paste it above. Never share it.'))));
    root.append(form);
  }

  // ---- shell -------------------------------------------------------------------
  const FILES = [
    ['content/site.json', 'Site, bio and contact', 'Your name, headline, intro, biography, email, social links and the contact form address.'],
    ['content/experience.json', 'Experience', 'Your timeline and the "Beyond the timeline" list.'],
    ['content/expertise.json', 'Expertise', 'The capability cards. Items listed under "established" or "developing".'],
    ['content/projects.json', 'Projects', 'Featured projects and the experiments list.'],
    ['content/research.json', 'Research', 'Research topics and the featured research facts.'],
    ['content/contributions.json', 'What I can contribute', 'The collaboration areas.'],
    ['content/achievements.json', 'Achievements', 'Academic, professional, projects, certifications and competitions.'],
    ['content/blog.json', 'Blog settings', 'The heading and intro of the writing section.'],
  ];
  let main;
  function shell() {
    root.textContent = '';
    const nav = h('nav', { class: 'side', 'aria-label': 'Editor sections' },
      h('p', { class: 'side__brand' }, 'Site editor'),
      navBtn('Blog posts', () => showPosts()),
      h('p', { class: 'side__group' }, 'Pages'),
      FILES.map(([p, label, help]) => navBtn(label, () => showJson(p, label, help))),
      navBtn('Case studies', () => showCaseStudies()),
      h('p', { class: 'side__group' }, 'Files'),
      navBtn('Upload images and PDFs', () => showUploads()),
      h('p', { class: 'side__group' }, ' '),
      h('a', { class: 'side__link', href: './../', target: '_blank', rel: 'noopener' }, 'View the site'),
      h('button', { class: 'side__btn', type: 'button', onclick: () => { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); token = ''; dirty = false; renderLogin(); } }, 'Sign out'));
    main = h('main', { class: 'main', id: 'main' });
    root.append(nav, main);
  }
  function navBtn(label, fn) {
    return h('button', { class: 'side__btn', type: 'button', onclick: () => { if (dirty && !confirm('You have unsaved changes. Leave without saving?')) return; dirty = false; document.querySelectorAll('.side__btn').forEach((b) => b.removeAttribute('aria-current')); fn(); } }, label);
  }
  const open = (...nodes) => { main.textContent = ''; banner.hidden = true; main.append(banner, ...nodes.flat().filter((n) => n && n.nodeType)); window.scrollTo(0, 0); };
  const loading = () => open(h('p', { class: 'muted' }, 'Loading…'));

  // ---- generic JSON editor -------------------------------------------------------
  const READONLY = new Set(['slug', 'id', 'type', 'icon', 'kind', 'basePath', 'siteUrl', 'language', 'locale']);
  const TITLE_KEYS = ['title', 'name', 'org', 'label', 'award', 'heading', 'role', 'period', 'text'];
  const blank = (v) => Array.isArray(v) ? [] : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x)])) : typeof v === 'number' ? 0 : typeof v === 'boolean' ? false : '';

  function leaf(parent, key, label) {
    const v = parent[key]; const id = uid(); const ro = typeof key === 'string' && READONLY.has(key);
    if (typeof v === 'boolean') return h('div', { class: 'field field--check' }, h('input', { id, type: 'checkbox', checked: v, onchange: (e) => { parent[key] = e.target.checked; markDirty(); } }), h('label', { for: id }, label));
    const long = typeof v === 'string' && (v.length > 80 || v.includes('\n'));
    const base = { id, ...(ro ? { readonly: true, class: 'ro' } : {}) };
    let ctl;
    if (typeof v === 'number') ctl = h('input', { ...base, type: 'number', step: 'any', value: String(v), oninput: (e) => { parent[key] = e.target.value === '' ? 0 : Number(e.target.value); markDirty(); } });
    else if (long) { ctl = h('textarea', { ...base, rows: Math.min(10, Math.max(3, Math.ceil(v.length / 70))), oninput: (e) => { parent[key] = e.target.value; markDirty(); } }); ctl.value = v; }
    else ctl = h('input', { ...base, type: 'text', value: v == null ? '' : v, placeholder: v == null ? 'Not set' : '', oninput: (e) => { parent[key] = e.target.value === '' && v === null ? null : e.target.value; markDirty(); } });
    return h('div', { class: 'field' }, h('label', { for: id }, label), ctl, ro && h('span', { class: 'hint' }, 'Fixed. Ask for help to change this.'));
  }
  function row(parent, key, label) {
    const v = parent[key];
    if (Array.isArray(v)) return listEl(parent, key, label);
    if (v && typeof v === 'object') return h('fieldset', { class: 'group' }, h('legend', {}, label), objEl(v));
    return leaf(parent, key, label);
  }
  const objEl = (o) => h('div', { class: 'obj' }, Object.keys(o).map((k) => row(o, k, pretty(k))));
  function listEl(parent, key, label) {
    const arr = parent[key]; const box = h('div', { class: 'list' });
    const render = () => {
      box.textContent = '';
      arr.forEach((item, i) => {
        const t = item && typeof item === 'object' && !Array.isArray(item) ? TITLE_KEYS.map((k) => item[k]).find((x) => typeof x === 'string' && x) : null;
        const tools = h('span', { class: 'tools' },
          h('button', { type: 'button', 'aria-label': 'Move up', disabled: i === 0, onclick: () => { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; markDirty(); render(); } }, '↑'),
          h('button', { type: 'button', 'aria-label': 'Move down', disabled: i === arr.length - 1, onclick: () => { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; markDirty(); render(); } }, '↓'),
          h('button', { type: 'button', class: 'danger', 'aria-label': 'Remove this item', onclick: () => { if (confirm('Remove this item?')) { arr.splice(i, 1); markDirty(); render(); } } }, 'Remove'));
        const inner = row(arr, i, t ? t.slice(0, 60) : `Item ${i + 1}`);
        box.append(h('div', { class: 'item' }, tools, inner));
      });
      box.append(h('button', { type: 'button', class: 'btn btn--ghost', onclick: () => { arr.push(blank(arr.length ? arr[arr.length - 1] : '')); markDirty(); render(); } }, `+ Add to ${label.toLowerCase()}`));
    };
    render();
    return h('fieldset', { class: 'group group--list' }, h('legend', {}, label), box);
  }

  async function showJson(path, title, help) {
    loading();
    try {
      const { text, sha } = await readFile(path);
      const data = JSON.parse(text); dirty = false;
      const save = h('button', { class: 'btn btn--primary', type: 'button', onclick: async () => {
        save.disabled = true; say('info', 'Saving…');
        try { const out = JSON.stringify(data, null, 2) + '\n'; JSON.parse(out); const r = await putFile(path, b64encode(out), `Edit ${title} via site editor`, cur.sha); cur.sha = r.content.sha; dirty = false; savedMsg(); }
        catch (e) { say('err', friendly(e)); } finally { save.disabled = false; }
      } }, 'Save and publish');
      const cur = { sha };
      open(h('h1', {}, title), h('p', { class: 'muted' }, help), objEl(data), h('div', { class: 'bar' }, save));
    } catch (e) { open(h('p', { class: 'banner banner--err' }, friendly(e))); }
  }

  async function showCaseStudies() {
    loading();
    try {
      const files = (await listDir('content/case-studies')).filter((f) => f.name.endsWith('.json'));
      open(h('h1', {}, 'Case studies'), h('p', { class: 'muted' }, 'Choose one to edit. Fill in any "To be added" blocks with your own words.'),
        h('ul', { class: 'plain' }, files.map((f) => h('li', {}, h('button', { class: 'btn btn--ghost', type: 'button', onclick: () => showJson(f.path, f.name.replace('.json', '').replace(/-/g, ' '), 'Each section has paragraphs, lists or "To be added" notes. Edit the text and save.') }, f.name.replace('.json', ''))))));
    } catch (e) { open(h('p', { class: 'banner banner--err' }, friendly(e))); }
  }

  // ---- blog posts -----------------------------------------------------------------
  const TYPES = [['article', 'Article'], ['free-read', 'Free read'], ['research', 'Research'], ['note', 'Note']];
  function parsePost(raw) {
    const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(raw.replace(/\r\n?/g, '\n'));
    const meta = {}; if (!m) return { meta, body: raw };
    for (const line of m[1].split('\n')) {
      if (!line.trim() || line.trim().startsWith('#')) continue;
      const kv = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line); if (!kv) continue;
      let v = kv[2].trim(); const quoted = /^(["']).*\1$/.test(v); if (!quoted) v = v.replace(/\s+#.*$/, '');
      if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
      else if (/^(true|false)$/.test(v)) v = v === 'true'; else v = v.replace(/^["']|["']$/g, '');
      meta[kv[1]] = v;
    }
    return { meta, body: m[2].trim() };
  }
  const q = (v) => { const s = String(v); return /^["'[]/.test(s) || /\s#/.test(s) || /^\s|\s$/.test(s) ? `"${s}"` : s; };
  function serializePost(p) {
    const L = ['---']; const add = (k, v) => { if (v === '' || v == null || v === false) return; if (Array.isArray(v)) { if (v.length) L.push(`${k}: [${v.join(', ')}]`); } else L.push(`${k}: ${v === true ? 'true' : q(v)}`); };
    add('title', p.title); add('date', p.date); add('type', p.type); add('summary', p.summary); add('tags', p.tags); add('publication', p.publication); add('url', p.url); add('pdf', p.pdf); add('draft', p.draft);
    L.push('---', ''); return L.join('\n') + (p.body || '').trim() + '\n';
  }

  async function showPosts() {
    loading();
    try {
      const files = (await listDir('content/posts')).filter((f) => f.name.endsWith('.md') && !f.name.startsWith('_'));
      const items = await Promise.all(files.map(async (f) => { try { const { text } = await readFile(f.path); return { f, ...parsePost(text) }; } catch (e) { return { f, meta: {}, body: '' }; } }));
      items.sort((a, b) => String(b.meta.date || '').localeCompare(String(a.meta.date || '')));
      open(h('h1', {}, 'Blog posts'),
        h('p', {}, h('button', { class: 'btn btn--primary', type: 'button', onclick: () => editPost(null) }, '+ New post')),
        items.length ? h('ul', { class: 'posts' }, items.map(({ f, meta }) => h('li', {}, h('button', { class: 'post', type: 'button', onclick: () => editPost(f.path) }, h('strong', {}, meta.title || f.name), h('span', {}, [meta.type, meta.date, meta.draft ? 'draft' : 'published'].filter(Boolean).join(' · '))))))
          : h('p', { class: 'muted' }, 'No posts yet. Click "New post" to write the first one.'));
    } catch (e) { open(h('p', { class: 'banner banner--err' }, friendly(e))); }
  }

  async function editPost(path) {
    loading();
    let sha, post = { title: '', date: today(), type: 'article', summary: '', tags: [], publication: '', url: '', pdf: '', draft: false, body: '' };
    try {
      if (path) { const r = await readFile(path); sha = r.sha; const { meta, body } = parsePost(r.text); post = { ...post, ...meta, tags: Array.isArray(meta.tags) ? meta.tags : [], body }; }
    } catch (e) { return open(h('p', { class: 'banner banner--err' }, friendly(e))); }
    dirty = false;
    const f = {};
    const slugVal = path ? path.split('/').pop().replace(/\.md$/, '') : '';
    const text = (key, label, opts = {}) => { const id = uid(); f[key] = h(opts.area ? 'textarea' : 'input', { id, ...(opts.area ? { rows: opts.rows || 3 } : { type: opts.type || 'text' }), maxlength: opts.max, placeholder: opts.ph, oninput: markDirty }); f[key].value = Array.isArray(post[key]) ? post[key].join(', ') : (post[key] ?? ''); return h('div', { class: 'field' }, h('label', { for: id }, label), f[key], opts.hint && h('span', { class: 'hint' }, opts.hint)); };
    const sel = uid(); f.type = h('select', { id: sel, onchange: markDirty }, TYPES.map(([v, l]) => h('option', { value: v }, l))); f.type.value = post.type;
    const slugId = uid(); f.slug = h('input', { id: slugId, type: 'text', value: slugVal, ...(path ? { readonly: true, class: 'ro' } : {}), oninput: (e) => { e.target.dataset.touched = '1'; markDirty(); } });
    const draftId = uid(); f.draft = h('input', { id: draftId, type: 'checkbox', checked: !!post.draft, onchange: markDirty });
    const body = h('textarea', { id: uid(), class: 'body', rows: 18, oninput: markDirty }); body.value = post.body; f.body = body;
    const fileIn = h('input', { type: 'file', hidden: true, accept: 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml' });
    const pdfIn = h('input', { type: 'file', hidden: true, accept: 'application/pdf' });
    const upload = async (file, dir) => {
      if (file.size > 8 * 1024 * 1024) throw new Error('That file is over 8 MB. Please use a smaller one.');
      const name = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^-|-$/g, ''); const p = `public/${dir}/${name}`;
      await putFile(p, await fileToB64(file), `Upload ${name} via site editor`, await existingSha(p)); return `${dir}/${name}`;
    };
    fileIn.addEventListener('change', async () => {
      const file = fileIn.files[0]; if (!file) return; say('info', 'Uploading image…');
      try { const site = await upload(file, 'assets/img/posts'); const md = `\n![Describe this image](${site})\n`; const pos = body.selectionStart ?? body.value.length; body.value = body.value.slice(0, pos) + md + body.value.slice(pos); markDirty(); say('ok', `Image uploaded and added to your post. Change "Describe this image" to a short description for screen readers.`); }
      catch (e) { say('err', friendly(e)); } fileIn.value = '';
    });
    pdfIn.addEventListener('change', async () => {
      const file = pdfIn.files[0]; if (!file) return; say('info', 'Uploading PDF…');
      try { const site = await upload(file, 'assets/papers'); f.pdf.value = site; markDirty(); say('ok', 'PDF uploaded and attached to this post.'); } catch (e) { say('err', friendly(e)); } pdfIn.value = '';
    });

    const errs = h('p', { class: 'banner banner--err', role: 'alert', hidden: true });
    const save = h('button', { class: 'btn btn--primary', type: 'button', onclick: async () => {
      const p = { title: f.title.value.trim(), date: f.date.value, type: f.type.value, summary: f.summary.value.trim(), tags: f.tags.value.split(',').map((x) => x.trim()).filter(Boolean), publication: f.publication.value.trim(), url: f.url.value.trim(), pdf: f.pdf.value.trim(), draft: f.draft.checked, body: f.body.value };
      const slug = path ? slugVal : slugify(f.slug.value || p.title);
      const problems = [];
      if (!p.title) problems.push('Add a title.'); if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date)) problems.push('Choose a date.'); if (!p.summary) problems.push('Add a one or two sentence summary.');
      if (p.url && !/^https:\/\//.test(p.url)) problems.push('The original link must start with https://'); if (p.pdf && !/^(https:\/\/|assets\/)/.test(p.pdf)) problems.push('The PDF must be an https link or an uploaded file.');
      if (!p.body.trim() && !p.url && !p.pdf) problems.push('Write the post, or add a link to the original, or attach a PDF.'); if (!slug) problems.push('Add a web address name (letters, numbers and hyphens).');
      if (problems.length) { errs.hidden = false; errs.textContent = problems.join(' '); errs.scrollIntoView({ block: 'nearest' }); return; } errs.hidden = true;
      save.disabled = true; say('info', 'Saving…');
      try { const target = path || `content/posts/${slug}.md`; const sh = path ? sha : await existingSha(target); if (!path && sh) throw Object.assign(new Error('A post with that web address name already exists. Choose another.'), { status: 0 });
        const r = await putFile(target, b64encode(serializePost(p)), `${path ? 'Edit' : 'Add'} post "${p.title}" via site editor`, sh); sha = r.content.sha; dirty = false; savedMsg();
        if (!path) setTimeout(() => editPost(target), 50);
      } catch (e) { say('err', friendly(e)); } finally { save.disabled = false; }
    } }, 'Save and publish');
    const del = path && h('button', { class: 'btn btn--danger', type: 'button', onclick: async () => { if (!confirm('Delete this post permanently? You can recover it from GitHub history.')) return; try { await deleteFile(path, `Delete post "${post.title}" via site editor`, sha); dirty = false; showPosts(); } catch (e) { say('err', friendly(e)); } } }, 'Delete post');

    open(h('h1', {}, path ? 'Edit post' : 'New post'), errs,
      text('title', 'Title', { max: 140 }),
      !path && h('div', { class: 'field' }, h('label', { for: slugId }, 'Web address name'), f.slug, h('span', { class: 'hint' }, 'Letters, numbers and hyphens, for example "why-consensus-matters". Leave blank to use the title. Cannot be changed later.')),
      h('div', { class: 'row2' }, text('date', 'Date', { type: 'date' }), h('div', { class: 'field' }, h('label', { for: sel }, 'Type'), f.type, h('span', { class: 'hint' }, 'Free read and Research are labelled on the card.'))),
      text('summary', 'Short summary', { area: true, rows: 2, max: 300, hint: 'Shown on the card and in search results.' }),
      h('div', { class: 'field' }, h('label', { for: f.body.id }, 'The post'), h('span', { class: 'hint' }, 'Plain text. Use ## for a heading, **bold**, *italic*, - for bullet points, [text](https://link) for links.'), f.body,
        h('p', {}, h('button', { class: 'btn btn--ghost', type: 'button', onclick: () => fileIn.click() }, 'Insert an image'), fileIn)),
      h('details', { class: 'more', open: !!(post.tags.length || post.publication || post.url || post.pdf) }, h('summary', {}, 'More options (tags, original link, PDF)'),
        text('tags', 'Tags', { hint: 'Separate with commas.' }), text('publication', 'Publisher'), text('url', 'Link to the original', { type: 'url', ph: 'https://', hint: 'If it was first published elsewhere.' }),
        text('pdf', 'PDF', { hint: 'Upload a paper, or paste an https link.' }), h('p', {}, h('button', { class: 'btn btn--ghost', type: 'button', onclick: () => pdfIn.click() }, 'Upload a PDF'), pdfIn)),
      h('div', { class: 'field field--check' }, f.draft, h('label', { for: draftId }, 'Keep as a draft (hidden from the site)')),
      h('div', { class: 'bar' }, save, del));
  }

  // ---- uploads ----------------------------------------------------------------------
  function showUploads() {
    const dirSel = h('select', { id: 'dir' }, h('option', { value: 'assets/img/posts' }, 'Blog post image'), h('option', { value: 'assets/papers' }, 'Paper or PDF'), h('option', { value: 'assets/img' }, 'Other image (for example a portrait)'));
    const file = h('input', { id: 'file', type: 'file' }); const out = h('p', { class: 'muted' });
    const go = h('button', { class: 'btn btn--primary', type: 'button', onclick: async () => {
      const fl = file.files[0]; if (!fl) return say('err', 'Choose a file first.'); if (fl.size > 8 * 1024 * 1024) return say('err', 'That file is over 8 MB. Please use a smaller one.');
      go.disabled = true; say('info', 'Uploading…');
      try { const name = fl.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^-|-$/g, ''); const p = `public/${dirSel.value}/${name}`; await putFile(p, await fileToB64(fl), `Upload ${name} via site editor`, await existingSha(p));
        say('ok', 'Uploaded. It goes live in about a minute.'); out.textContent = `Use this path: ${dirSel.value}/${name}`; file.value = ''; } catch (e) { say('err', friendly(e)); } finally { go.disabled = false; } } }, 'Upload');
    open(h('h1', {}, 'Upload images and PDFs'), h('p', { class: 'muted' }, 'Files go live with your next publish. To use a portrait, upload it as "Other image", then set Portrait in Site, bio and contact to the path shown.'),
      h('div', { class: 'field' }, h('label', { for: 'dir' }, 'What is it?'), dirSel), h('div', { class: 'field' }, h('label', { for: 'file' }, 'File (up to 8 MB)'), file), h('div', { class: 'bar' }, go), out);
  }

  // ---- start ------------------------------------------------------------------------
  function start() { shell(); showPosts(); }
  if (token) { gh(`/repos/${REPO}`).then(() => start()).catch((e) => { token = ''; sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); renderLogin(e.status === 401 ? 'Your saved token has expired. Please sign in again.' : friendly(e)); }); } else renderLogin();
})();
