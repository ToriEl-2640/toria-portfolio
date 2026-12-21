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
    for (const c of kids.flat(Infinity)) { if (c == null || c === false) continue; e.append(c.nodeType ? c : document.createTextNode(String(c))); }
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
    ['content/library.json', 'Free Corner settings', 'The heading, intro and notes shown on the Free Corner.'],
    ['content/ask.json', 'Ask me page', 'The text on the Ask me page, including the topics people can choose.'],
  ];
  let main;
  function shell() {
    root.textContent = '';
    const nav = h('nav', { class: 'side', 'aria-label': 'Editor sections' },
      h('p', { class: 'side__brand' }, 'Site editor'),
      navBtn('Blog posts', () => showEntries('posts')),
      navBtn('Free tools and templates', () => showEntries('library')),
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
  const open = (...nodes) => { main.textContent = ''; banner.hidden = true; main.append(banner, ...nodes.flat(Infinity).filter((n) => n && n.nodeType)); window.scrollTo(0, 0); };
  const loading = () => open(h('p', { class: 'muted' }, 'Loading…'));

  // ---- generic JSON editor -------------------------------------------------------
  const READONLY = new Set(['slug', 'id', 'type', 'icon', 'kind', 'basePath', 'siteUrl', 'language', 'locale']);
  const TITLE_KEYS = ['title', 'name', 'org', 'label', 'award', 'heading', 'role', 'period', 'text'];
  const blank = (v) => Array.isArray(v) ? [] : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x)])) : typeof v === 'number' ? 0 : typeof v === 'boolean' ? false : '';

  const SELECTS = { theme: [['slate', 'Slate (minimal: navy, white, one blue, muted gold)'], ['splash', 'Splash (sky blue, white and golden yellow)'], ['lagoon', 'Lagoon (aqua, ocean blue and gold)'], ['cobalt', 'Cobalt (blue and yellow, touch of red)'], ['tangerine', 'Tangerine (orange with plum)'], ['bloom', 'Bloom (plum, rose and gold)'], ['emerald', 'Emerald (deep green and copper)'], ['sunrise', 'Sunrise (teal, coral and gold)']] };
  function leaf(parent, key, label) {
    const v = parent[key]; const id = uid(); const ro = typeof key === 'string' && READONLY.has(key);
    if (typeof key === 'string' && SELECTS[key] && typeof v === 'string') { const sel = h('select', { id, onchange: (e) => { parent[key] = e.target.value; markDirty(); } }, SELECTS[key].map(([val, l]) => h('option', { value: val }, l))); sel.value = v; return h('div', { class: 'field' }, h('label', { for: id }, label), sel, h('span', { class: 'hint' }, 'Pick a colour theme for the whole site, then Save and publish.')); }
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

  // ---- entries: blog posts and Free Corner items ------------------------------------
  const FIELD_DEFS = {
    tags: { label: 'Tags', hint: 'Separate with commas. Use "nigeria" or "web3" to appear under those audience filters.' },
    publication: { label: 'Publisher' },
    url: { label: 'Link', type: 'url', ph: 'https://' },
    repo: { label: 'GitHub link', type: 'url', ph: 'https://github.com/' },
    pdf: { label: 'PDF', hint: 'Upload a paper, or paste an https link.', upload: 'assets/papers', uploadLabel: 'Upload a PDF', accept: 'application/pdf' },
    download: { label: 'Download file', hint: 'Upload a file people can download (PDF, Word, Excel, zip), or paste an https link.', upload: 'assets/downloads', uploadLabel: 'Upload a file', accept: '' },
  };
  const COLLS = {
    posts: {
      dir: 'content/posts', listTitle: 'Blog posts', single: 'post', newLabel: '+ New post', typeKey: 'type', typeLabel: 'Type',
      types: [['article', 'Article'], ['free-read', 'Free read'], ['research', 'Research'], ['note', 'Note'], ['ask-me', 'Ask me answer']], typeHint: 'Use "Ask me answer" for answers to reader questions.',
      bodyLabel: 'The post', bodyHint: 'Plain text. Use ## for a heading, **bold**, *italic*, - for bullet points, [text](https://link) for links.',
      extras: ['tags', 'publication', 'url', 'pdf'], urlLabel: 'Link to the original', urlHint: 'If it was first published elsewhere.',
      order: ['title', 'date', 'type', 'summary', 'tags', 'publication', 'url', 'pdf', 'draft'], emptyText: 'No posts yet. Click "New post" to write the first one.',
    },
    library: {
      dir: 'content/library', listTitle: 'Free tools and templates', single: 'item', newLabel: '+ New item', typeKey: 'kind', typeLabel: 'What is it?',
      types: [['tool', 'Tool'], ['game', 'Game'], ['template', 'Template'], ['business-idea', 'Business idea'], ['proposal', 'Proposal'], ['idea', 'Idea'], ['resource', 'Resource']],
      statusKey: 'status', statuses: [['idea', 'Just an idea'], ['in-progress', 'In progress'], ['ready', 'Ready to use']],
      bodyLabel: 'Details (optional)', bodyHint: 'Plain text. For a business idea or proposal: who it is for, the problem, how it could earn, what it needs to start, and what you are unsure about. Half-finished is fine.',
      extras: ['tags', 'url', 'repo', 'download'], urlLabel: 'Link to use it', urlHint: 'Where people can open the tool or read the original.',
      order: ['title', 'date', 'kind', 'status', 'summary', 'tags', 'url', 'repo', 'download', 'draft'], emptyText: 'Nothing here yet. Click "New item" to add your first tool, template or idea.',
    },
  };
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
  function serializeEntry(coll, p) {
    const L = ['---'];
    for (const k of coll.order) { const v = p[k]; if (v === '' || v == null || v === false) continue; if (Array.isArray(v)) { if (v.length) L.push(`${k}: [${v.join(', ')}]`); } else L.push(`${k}: ${v === true ? 'true' : q(v)}`); }
    L.push('---', ''); return L.join('\n') + (p.body || '').trim() + '\n';
  }

  async function showEntries(collId) {
    const coll = COLLS[collId]; loading();
    try {
      const files = (await listDir(coll.dir)).filter((f) => f.name.endsWith('.md') && !f.name.startsWith('_'));
      const items = await Promise.all(files.map(async (f) => { try { const { text } = await readFile(f.path); return { f, ...parsePost(text) }; } catch (e) { return { f, meta: {}, body: '' }; } }));
      items.sort((a, b) => String(b.meta.date || '').localeCompare(String(a.meta.date || '')));
      const tname = (m) => (coll.types.find(([v]) => v === m[coll.typeKey]) || [])[1] || m[coll.typeKey];
      const sname = (m) => coll.statusKey ? (coll.statuses.find(([v]) => v === m[coll.statusKey]) || [])[1] : '';
      open(h('h1', {}, coll.listTitle),
        h('p', {}, h('button', { class: 'btn btn--primary', type: 'button', onclick: () => editEntry(collId, null) }, coll.newLabel)),
        items.length ? h('ul', { class: 'posts' }, items.map(({ f, meta }) => h('li', {}, h('button', { class: 'post', type: 'button', onclick: () => editEntry(collId, f.path) }, h('strong', {}, meta.title || f.name), h('span', {}, [tname(meta), sname(meta), meta.date, meta.draft ? 'draft' : 'published'].filter(Boolean).join(' · '))))))
          : h('p', { class: 'muted' }, coll.emptyText));
    } catch (e) { open(h('p', { class: 'banner banner--err' }, friendly(e))); }
  }
  const showPosts = () => showEntries('posts');

  async function editEntry(collId, path) {
    const coll = COLLS[collId]; loading();
    let sha, post = { title: '', date: today(), [coll.typeKey]: coll.types[0][0], ...(coll.statusKey ? { [coll.statusKey]: coll.statuses[0][0] } : {}), summary: '', tags: [], publication: '', url: '', repo: '', pdf: '', download: '', draft: false, body: '' };
    try {
      if (path) { const r = await readFile(path); sha = r.sha; const { meta, body } = parsePost(r.text); post = { ...post, ...meta, tags: Array.isArray(meta.tags) ? meta.tags : [], body }; }
    } catch (e) { return open(h('p', { class: 'banner banner--err' }, friendly(e))); }
    dirty = false;
    const f = {};
    const slugVal = path ? path.split('/').pop().replace(/\.md$/, '') : '';
    const text = (key, label, opts = {}) => { const id = uid(); f[key] = h(opts.area ? 'textarea' : 'input', { id, ...(opts.area ? { rows: opts.rows || 3 } : { type: opts.type || 'text' }), maxlength: opts.max, placeholder: opts.ph, oninput: markDirty }); f[key].value = Array.isArray(post[key]) ? post[key].join(', ') : (post[key] ?? ''); return h('div', { class: 'field' }, h('label', { for: id }, label), f[key], opts.hint && h('span', { class: 'hint' }, opts.hint)); };
    const select = (key, label, options, hint) => { const id = uid(); f[key] = h('select', { id, onchange: markDirty }, options.map(([v, l]) => h('option', { value: v }, l))); f[key].value = post[key]; return h('div', { class: 'field' }, h('label', { for: id }, label), f[key], hint && h('span', { class: 'hint' }, hint)); };
    const slugId = uid(); f.slug = h('input', { id: slugId, type: 'text', value: slugVal, ...(path ? { readonly: true, class: 'ro' } : {}), oninput: markDirty });
    const draftId = uid(); f.draft = h('input', { id: draftId, type: 'checkbox', checked: !!post.draft, onchange: markDirty });
    const body = h('textarea', { id: uid(), class: 'body', rows: 18, oninput: markDirty }); body.value = post.body; f.body = body;
    const upload = async (file, dir) => {
      if (file.size > 8 * 1024 * 1024) throw new Error('That file is over 8 MB. Please use a smaller one.');
      const name = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^-|-$/g, ''); const p = `public/${dir}/${name}`;
      await putFile(p, await fileToB64(file), `Upload ${name} via site editor`, await existingSha(p)); return `${dir}/${name}`;
    };
    const imgIn = h('input', { type: 'file', hidden: true, accept: 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml' });
    imgIn.addEventListener('change', async () => {
      const file = imgIn.files[0]; if (!file) return; say('info', 'Uploading image…');
      try { const site = await upload(file, 'assets/img/posts'); const md = `\n![Describe this image](${site})\n`; const pos = body.selectionStart ?? body.value.length; body.value = body.value.slice(0, pos) + md + body.value.slice(pos); markDirty(); say('ok', 'Image uploaded and added. Change "Describe this image" to a short description for screen readers.'); }
      catch (e) { say('err', friendly(e)); } imgIn.value = '';
    });
    const extraBlocks = coll.extras.map((key) => {
      const d = { ...FIELD_DEFS[key] }; if (key === 'url') { d.label = coll.urlLabel; d.hint = coll.urlHint; }
      const block = [text(key, d.label, d)];
      if (d.upload) { const fi = h('input', { type: 'file', hidden: true, accept: d.accept || undefined }); fi.addEventListener('change', async () => { const file = fi.files[0]; if (!file) return; say('info', 'Uploading…'); try { f[key].value = await upload(file, d.upload); markDirty(); say('ok', 'File uploaded and attached. Save to publish.'); } catch (e) { say('err', friendly(e)); } fi.value = ''; }); block.push(h('p', {}, h('button', { class: 'btn btn--ghost', type: 'button', onclick: () => fi.click() }, d.uploadLabel), fi)); }
      return block;
    });

    const errs = h('p', { class: 'banner banner--err', role: 'alert', hidden: true });
    const save = h('button', { class: 'btn btn--primary', type: 'button', onclick: async () => {
      const p = { title: f.title.value.trim(), date: f.date.value, summary: f.summary.value.trim(), draft: f.draft.checked, body: f.body.value, [coll.typeKey]: f[coll.typeKey].value };
      if (coll.statusKey) p[coll.statusKey] = f[coll.statusKey].value;
      for (const k of coll.extras) p[k] = k === 'tags' ? f.tags.value.split(',').map((x) => x.trim()).filter(Boolean) : f[k].value.trim();
      const slug = path ? slugVal : slugify(f.slug.value || p.title);
      const problems = [];
      if (!p.title) problems.push('Add a title.'); if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date)) problems.push('Choose a date.'); if (!p.summary) problems.push('Add a one or two sentence summary.');
      for (const k of ['url', 'repo']) if (p[k] && !/^https:\/\//.test(p[k])) problems.push(`The ${k === 'repo' ? 'GitHub' : ''} link must start with https://`);
      for (const k of ['pdf', 'download']) if (p[k] && !/^(https:\/\/|assets\/)/.test(p[k])) problems.push('The file must be an https link or an uploaded file.');
      if (!p.body.trim() && !p.url && !p.pdf && !p.repo && !p.download) problems.push('Write some details, or add a link or a file.');
      if (!slug) problems.push('Add a web address name (letters, numbers and hyphens).');
      if (problems.length) { errs.hidden = false; errs.textContent = problems.join(' '); errs.scrollIntoView({ block: 'nearest' }); return; } errs.hidden = true;
      save.disabled = true; say('info', 'Saving…');
      try { const target = path || `${coll.dir}/${slug}.md`; const sh = path ? sha : await existingSha(target); if (!path && sh) throw Object.assign(new Error('Something with that web address name already exists. Choose another.'), { status: 0 });
        const r = await putFile(target, b64encode(serializeEntry(coll, p)), `${path ? 'Edit' : 'Add'} ${coll.single} "${p.title}" via site editor`, sh); sha = r.content.sha; dirty = false; savedMsg();
        if (!path) setTimeout(() => editEntry(collId, target), 50);
      } catch (e) { say('err', friendly(e)); } finally { save.disabled = false; }
    } }, 'Save and publish');
    const del = path && h('button', { class: 'btn btn--danger', type: 'button', onclick: async () => { if (!confirm(`Delete this ${coll.single} permanently? You can recover it from GitHub history.`)) return; try { await deleteFile(path, `Delete ${coll.single} "${post.title}" via site editor`, sha); dirty = false; showEntries(collId); } catch (e) { say('err', friendly(e)); } } }, `Delete ${coll.single}`);

    open(h('h1', {}, path ? `Edit ${coll.single}` : `New ${coll.single}`), errs,
      text('title', 'Title', { max: 140 }),
      !path && h('div', { class: 'field' }, h('label', { for: slugId }, 'Web address name'), f.slug, h('span', { class: 'hint' }, 'Letters, numbers and hyphens, for example "my-first-idea". Leave blank to use the title. Cannot be changed later.')),
      h('div', { class: 'row2' }, text('date', 'Date', { type: 'date' }), select(coll.typeKey, coll.typeLabel, coll.types, coll.typeHint)),
      coll.statusKey && select(coll.statusKey, 'How finished is it?', coll.statuses, 'It is fine to share early. This label keeps it honest.'),
      text('summary', 'Short summary', { area: true, rows: 2, max: 300, hint: 'Shown on the card and in search results.' }),
      h('div', { class: 'field' }, h('label', { for: f.body.id }, coll.bodyLabel), h('span', { class: 'hint' }, coll.bodyHint), f.body,
        h('p', {}, h('button', { class: 'btn btn--ghost', type: 'button', onclick: () => imgIn.click() }, 'Insert an image'), imgIn)),
      h('details', { class: 'more', open: !!(post.tags.length || post.publication || post.url || post.repo || post.pdf || post.download) }, h('summary', {}, 'Links, files and tags'), extraBlocks),
      h('div', { class: 'field field--check' }, f.draft, h('label', { for: draftId }, 'Keep as a draft (hidden from the site)')),
      h('div', { class: 'bar' }, save, del));
  }

  // ---- uploads ----------------------------------------------------------------------
  function showUploads() {
    const dirSel = h('select', { id: 'dir' }, h('option', { value: 'assets/img/posts' }, 'Blog post image'), h('option', { value: 'assets/papers' }, 'Paper or PDF'), h('option', { value: 'assets/downloads' }, 'Template or download'), h('option', { value: 'assets/img' }, 'Other image (for example a portrait)'));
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
