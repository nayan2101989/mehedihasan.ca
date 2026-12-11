/* Owner editor for mehedihasan.ca.
   Loaded only when someone taps "Sign in to edit". Visitors without the owner's
   GitHub key can open it but cannot change anything: every save is a GitHub commit
   that GitHub only accepts with a key that has write access to the site's repo.
   The key stays in this browser (localStorage) and is sent only to api.github.com. */
(() => {
 if (window.__mhEdit) { window.__mhEdit.open(); return; }
 const OWNER = 'nayan2101989', REPO = 'mehedihasan.ca', BRANCH = 'main';
 const API = `https://api.github.com/repos/${OWNER}/${REPO}`;
 const KEY = 'mh-edit-key';
 const KEY_URL = 'https://github.com/settings/personal-access-tokens/new?' + new URLSearchParams({
  name: 'Edit mehedihasan.ca', description: 'Lets the Sign in to edit link on mehedihasan.ca save my changes.',
  target_name: OWNER, expires_in: '366', contents: 'write' });
 const INLINE = new Set(['A','ABBR','B','BR','CITE','CODE','DFN','EM','I','KBD','MARK','Q','S','SAMP','SMALL','SPAN','STRONG','SUB','SUP','TIME','U','WBR','DATA','DEL','INS']);
 const SKIP = new Set(['SCRIPT','STYLE','SVG','BUTTON','INPUT','SELECT','TEXTAREA','DIALOG','TEMPLATE','NOSCRIPT','IFRAME','CANVAS','VIDEO','AUDIO']);
 const ITEM = 'li,article,figure,tr,.card,.e,.item,.news-item,.gi';

 // ---------- helpers ----------
 const $ = (s, r = document) => r.querySelector(s);
 const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'on') for (const [ev, f] of Object.entries(v)) e.addEventListener(ev, f); else if (k === 'text') e.textContent = v; else e.setAttribute(k, v); } kids.forEach(k => e.append(k)); return e; };
 const getKey = () => localStorage.getItem(KEY) || sessionStorage.getItem(KEY);
 const gh = async (path, opt = {}) => {
  const r = await fetch(API + path, { cache: 'no-store', ...opt, headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + getKey(), 'X-GitHub-Api-Version': '2022-11-28', ...(opt.headers || {}) } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.message || ('GitHub said ' + r.status)); e.status = r.status; throw e; }
  return j;
 };
 const b64dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
 const b64enc = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); };
 const filePath = () => {
  let p = decodeURIComponent(location.pathname).replace(/^\/+|\/+$/g, '');
  if (!p) return 'index.html';
  return /\.html?$/.test(p) ? p : p + '.html';
 };
 // Lines the owner did not touch are copied back from the file exactly as they were,
 // so a save only changes the lines that were really edited.
 const keepUntouched = (origMain, newMain) => {
  const tmp = document.createElement('div'); tmp.innerHTML = origMain;
  const k = l => l.replace(/style="([^"]*)"/g, (_, v) => 'style="' + v.replace(/\s+/g, '').replace(/;$/, '') + '"');
  const O = origMain.split('\n'), B = tmp.innerHTML.split('\n').map(k), N = newMain.split('\n'), NK = N.map(k);
  if (O.length !== B.length || B.length * N.length > 4e6) return newMain;
  const L = Array.from({ length: B.length + 1 }, () => new Uint16Array(N.length + 1));
  for (let i = B.length - 1; i >= 0; i--) for (let j = N.length - 1; j >= 0; j--) L[i][j] = B[i] === NK[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (j < N.length) {
   if (i < B.length && B[i] === NK[j]) { out.push(O[i]); i++; j++; }
   else if (i < B.length && L[i + 1][j] >= L[i][j + 1]) i++;
   else { out.push(N[j]); j++; }
  }
  return out.join('\n');
 };
 const MAIN_RE = /(<main\b[^>]*>)([\s\S]*)(<\/main>)/i;

 // ---------- styles ----------
 document.head.append(h('style', { id: 'mh-edit-css' }, `
#mh-ed{position:fixed;z-index:2147483000;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(560px,calc(100vw - 20px));max-height:min(80vh,640px);overflow:auto;background:#fff;color:#122033;border:1px solid #dbe2ea;border-radius:14px;box-shadow:0 18px 50px rgba(11,22,40,.28);font:15px/1.5 "IBM Plex Sans",system-ui,-apple-system,"Segoe UI",sans-serif;color-scheme:light}
#mh-ed *{box-sizing:border-box}
#mh-ed .in{padding:18px 18px 16px}
#mh-ed h2{font-size:20px;line-height:1.25;margin:0 0 6px;color:#0b1628}
#mh-ed p{margin:0 0 10px}#mh-ed small,#mh-ed .mut{color:#566579}
#mh-ed ol{margin:6px 0 12px;padding-left:22px}#mh-ed li{margin:4px 0}
#mh-ed .x{position:absolute;top:8px;right:10px;border:0;background:none;font-size:26px;line-height:1;color:#566579;cursor:pointer;padding:6px}
#mh-ed .b{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:42px;padding:0 16px;border-radius:9px;border:1.5px solid #c9d3df;background:#fff;color:#122033;font:600 15px/1 inherit;font-family:inherit;cursor:pointer;text-decoration:none}
#mh-ed .b.p{background:#0b1628;border-color:#0b1628;color:#fff}
#mh-ed .b.g{background:#e3a72f;border-color:#e3a72f;color:#1a1405}
#mh-ed .b.d{color:#a12b2b;border-color:#e3b9b9}
#mh-ed .b[disabled]{opacity:.5;cursor:default}
#mh-ed .row{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0}
#mh-ed .tb .b{min-height:38px;padding:0 12px;font-size:14px}
#mh-ed input[type=text],#mh-ed input[type=password],#mh-ed input[type=url]{width:100%;min-height:44px;padding:8px 12px;border:1.5px solid #c9d3df;border-radius:9px;font:15px/1.3 inherit;font-family:inherit;color:#122033;background:#fff}
#mh-ed label{display:block;font-weight:600;margin:10px 0 4px}
#mh-ed label.ck{display:flex;gap:8px;align-items:center;font-weight:400}
#mh-ed .st{margin-top:10px;font-size:14px;min-height:1.4em}#mh-ed .st.err{color:#a12b2b}#mh-ed .st.ok{color:#127a3a}
#mh-ed .img{display:flex;gap:12px;align-items:center;margin-top:10px;padding:10px;border:1px dashed #c9d3df;border-radius:10px}
#mh-ed .img img{width:72px;height:72px;object-fit:cover;border-radius:8px;flex:none;background:#eef2f6}
#mh-ed.mini .tl{display:none}
#mh-ed .sep{height:1px;background:#e5eaf0;margin:12px 0}
#mh-ed .hd{font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#566579;margin:0 0 2px}
body.mh-editing [data-mh-ed]{outline:1.5px dashed rgba(227,167,47,.75);outline-offset:3px;border-radius:3px;cursor:text}
body.mh-editing [data-mh-ed]:focus{outline:2px solid #e3a72f;background:rgba(227,167,47,.08)}
body.mh-editing main img{outline:2px dashed rgba(18,122,120,.8);outline-offset:2px;cursor:pointer}
body.mh-editing main img.mh-sel{outline:3px solid #127a78}
body.mh-editing{padding-bottom:260px}
body.mh-editing .nlist .old{display:grid}body.mh-editing .nmore{display:none}
`));

 // ---------- panel ----------
 const box = h('div', { id: 'mh-ed', role: 'dialog', 'aria-label': 'Edit this page' });
 const close = () => { if (state.editing) return; box.remove(); };
 const status = (msg, kind = '') => { const s = $('.st', box); if (s) { s.textContent = msg; s.className = 'st ' + kind; } };
 const render = (...kids) => {
  box.innerHTML = '';
  const inner = h('div', { class: 'in' }, ...kids);
  if (!state.editing) box.append(h('button', { class: 'x', type: 'button', 'aria-label': 'Close', text: '×', on: { click: close } }));
  box.append(inner);
  if (!box.isConnected) document.body.append(box);
 };
 const state = { editing: false, src: '', sha: '', path: '', imgs: new Map(), sel: null, range: null };

 const showSignIn = (err) => {
  const inp = h('input', { type: 'password', autocomplete: 'off', placeholder: 'Paste your key here (starts with github_pat_)', 'aria-label': 'Your GitHub key' });
  const keep = h('input', { type: 'checkbox', checked: '' });
  const go = h('button', { class: 'b p', type: 'button', text: 'Sign in' });
  go.onclick = async () => {
   const k = inp.value.trim(); if (!k) { status('Paste your key first.', 'err'); return; }
   go.disabled = true; status('Checking your key…');
   (keep.checked ? localStorage : sessionStorage).setItem(KEY, k);
   try {
    const repo = await gh('');
    if (!repo.permissions || !repo.permissions.push) throw Object.assign(new Error('no-push'), { status: 403 });
    startEditing();
   } catch (e) {
    localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); go.disabled = false;
    status(e.status === 401 ? 'That key did not work. Check you copied all of it.' : e.status === 403 || e.status === 404 ? 'That key cannot edit this site. Make sure you picked the mehedihasan.ca repository and "Contents: Read and write".' : 'Could not reach GitHub: ' + e.message, 'err');
   }
  };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') go.click(); });
  render(
   h('h2', { text: 'Are you the site owner?' }),
   h('p', { class: 'mut', text: 'Sign in to edit the words, dates, links and photos on this page. Visitors cannot change anything.' }),
   h('details', {}, h('summary', { text: 'First time on this phone or computer? Get your key (2 minutes)' }),
    h('ol', {},
     h('li', {}, 'Tap ', h('a', { href: KEY_URL, target: '_blank', rel: 'noopener', text: 'Get my key from GitHub' }), ' and sign in to GitHub.'),
     h('li', { text: 'Under "Repository access", choose "Only select repositories" and pick mehedihasan.ca.' }),
     h('li', { text: 'Check that "Contents" says "Read and write" (it is filled in for you).' }),
     h('li', { text: 'Tap "Generate token" at the bottom, then copy the key it shows.' }),
     h('li', { text: 'Come back here, paste it below and tap Sign in.' }))),
   h('label', { text: 'Your key' }), inp,
   h('label', { class: 'ck' }, keep, 'Keep me signed in on this device'),
   h('div', { class: 'row' }, go, h('a', { class: 'b', href: KEY_URL, target: '_blank', rel: 'noopener', text: 'Get my key' })),
   h('div', { class: 'st' }));
  if (err) status(err, 'err');
  setTimeout(() => inp.focus(), 50);
 };

 // ---------- editing ----------
 const main = () => $('main');
 const pickBlocks = (root) => {
  const out = [];
  const inlineOnly = el => [...el.childNodes].every(n => n.nodeType === 3 || n.nodeType === 8 || (n.nodeType === 1 && INLINE.has(n.tagName) && !n.querySelector('svg,img,button,input')));
  const walk = el => {
   for (const c of el.children) {
    if (SKIP.has(c.tagName.toUpperCase()) || c.matches('nav.crumbs, [aria-hidden=true]')) continue;
    if (inlineOnly(c)) { if (c.textContent.trim()) out.push(c); }
    else walk(c);
   }
  };
  walk(root);
  return out;
 };

 const startEditing = async () => {
  render(h('h2', { text: 'Opening the editor…' }), h('div', { class: 'st' }));
  state.path = filePath();
  try {
   const f = await gh(`/contents/${encodeURIComponent(state.path).replace(/%2F/g, '/')}?ref=${BRANCH}`);
   state.src = b64dec(f.content); state.sha = f.sha;
  } catch (e) {
   if (e.status === 401) { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); return showSignIn('Your key has expired or was removed. Please get a new one.'); }
   return render(h('h2', { text: 'This page cannot be edited here' }), h('p', { class: 'mut', text: e.status === 404 ? 'I could not find this page in the site files.' : 'GitHub said: ' + e.message }));
  }
  const m = state.src.match(MAIN_RE);
  if (!m || !main()) return render(h('h2', { text: 'This page cannot be edited here' }), h('p', { class: 'mut', text: 'It has no main content area.' }));
  // show the saved version (not script-added extras) while editing
  main().innerHTML = m[2];
  state.editing = true; state.imgs.clear();
  document.body.classList.add('mh-editing');
  state.orig = new WeakMap();
  pickBlocks(main()).forEach(el => { state.orig.set(el, el.innerHTML); el.setAttribute('contenteditable', 'true'); el.setAttribute('data-mh-ed', ''); el.spellcheck = true; });
  main().addEventListener('click', onClick, true);
  main().addEventListener('keydown', onKey, true);
  main().addEventListener('paste', onPaste, true);
  document.addEventListener('selectionchange', rememberRange);
  window.addEventListener('beforeunload', guard);
  showToolbar();
 };

 const guard = e => { if (state.editing) { e.preventDefault(); e.returnValue = ''; } };
 const rememberRange = () => { const s = getSelection(); if (s.rangeCount && main() && main().contains(s.anchorNode)) state.range = s.getRangeAt(0).cloneRange(); };
 const restoreRange = () => { if (!state.range) return false; const s = getSelection(); s.removeAllRanges(); s.addRange(state.range); return true; };
 const curBlock = () => { const n = state.range && state.range.startContainer; const el = n && (n.nodeType === 1 ? n : n.parentElement); return el && el.closest('[data-mh-ed]'); };
 const curItem = () => { const b = curBlock(); const it = b && b.closest(ITEM); return it && main().contains(it) ? it : null; };

 const onClick = e => {
  const img = e.target.closest('img');
  if (img && main().contains(img) && img.getAttribute('src')) { e.preventDefault(); e.stopPropagation(); selectImg(img); return; }
  if (e.target.closest('a,button,summary,label')) { e.preventDefault(); e.stopPropagation(); }
  const ed = e.target.closest('[data-mh-ed]');
  if (ed && document.activeElement !== ed) ed.focus();
 };
 const onPaste = e => {
  if (!e.target.closest || !e.target.closest('[data-mh-ed]')) return;
  e.preventDefault();
  const t = (e.clipboardData || window.clipboardData).getData('text/plain');
  document.execCommand('insertText', false, t);
 };
 const onKey = e => {
  const ed = e.target.closest && e.target.closest('[data-mh-ed]'); if (!ed) return;
  if (e.key === 'Enter' && !e.shiftKey) {
   e.preventDefault();
   if (/^(LI|P)$/.test(ed.tagName)) { addAfter(ed, true); }
   else document.execCommand('insertLineBreak');
  } else if (e.key === 'Backspace' && /^(LI|P)$/.test(ed.tagName) && !ed.textContent.trim() && !ed.querySelector('img')) {
   const sib = ed.previousElementSibling || ed.nextElementSibling;
   if (ed.tagName !== 'LI' || ed.parentElement.children.length > 1) { e.preventDefault(); const w = ws(ed); if (w) w.remove(); ed.remove(); if (sib && sib.hasAttribute('data-mh-ed')) placeCaret(sib, true); }
  }
 };
 const ws = el => { const p = el.previousSibling; return p && p.nodeType === 3 && !p.nodeValue.trim() ? p : null; };
 const placeCaret = (el, end) => { el.focus(); const r = document.createRange(); r.selectNodeContents(el); r.collapse(!end); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
 const addAfter = (el, empty) => {
  const c = el.cloneNode(!empty);
  if (empty) { for (const a of [...c.attributes]) if (a.name === 'id') c.removeAttribute('id'); c.innerHTML = '<br>'; }
  else c.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
  el.after(c); const w = ws(el); if (w) c.before(w.cloneNode());
  if (c.hasAttribute('data-mh-ed')) placeCaret(c, false); else { const f = c.querySelector('[data-mh-ed]'); if (f) placeCaret(f, false); }
  return c;
 };

 const showToolbar = (msg) => {
  const cmd = (name, label, title) => h('button', { class: 'b', type: 'button', title, on: { mousedown: e => e.preventDefault(), click: () => { restoreRange(); document.execCommand(name); } } }, label);
  const linkBtn = h('button', { class: 'b', type: 'button', text: 'Link', title: 'Add or change a link on the selected words', on: { mousedown: e => e.preventDefault(), click: showLink } });
  const dup = h('button', { class: 'b', type: 'button', text: '+ Copy item', title: 'Duplicate the list item or card you are in', on: { mousedown: e => e.preventDefault(), click: () => { const it = curItem(); if (!it) return status('Tap inside a list item or card first.', 'err'); addAfter(it, false); status('Copied. Now change the words in the new one.', 'ok'); } } });
  let armed = null;
  const rem = h('button', { class: 'b d', type: 'button', text: '− Remove item', title: 'Remove the list item or card you are in', on: { mousedown: e => e.preventDefault(), click: () => {
   const it = curItem(); if (!it) return status('Tap inside a list item or card first.', 'err');
   if (armed !== it) { armed = it; it.style.opacity = '.4'; rem.textContent = 'Tap again to remove'; setTimeout(() => { if (armed === it) { armed = null; it.style.opacity = ''; rem.textContent = '− Remove item'; } }, 4000); return; }
   const w = ws(it); if (w) w.remove(); it.remove(); armed = null; state.range = null; rem.textContent = '− Remove item'; status('Removed.', 'ok'); } } });
  const mv = (dir, label) => h('button', { class: 'b', type: 'button', text: label, title: dir < 0 ? 'Move the item you are in up' : 'Move the item you are in down', on: { mousedown: e => e.preventDefault(), click: () => {
   const it = curItem(); if (!it) return status('Tap inside a list item or card first.', 'err');
   const sib = dir < 0 ? it.previousElementSibling : it.nextElementSibling; if (!sib) return;
   const t = document.createComment(''); it.replaceWith(t); sib.replaceWith(it); t.replaceWith(sib); it.scrollIntoView({ block: 'center', behavior: 'smooth' }); restoreRange(); } } });
  const save = h('button', { class: 'b g', type: 'button', text: 'Save and publish', on: { click: () => saveAll(save) } });
  const cancel = h('button', { class: 'b', type: 'button', text: 'Cancel', on: { click: () => { state.editing = false; window.removeEventListener('beforeunload', guard); location.reload(); } } });
  const out = h('button', { class: 'b', type: 'button', text: 'Sign out', title: 'Forget your key on this device', on: { click: () => { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); state.editing = false; window.removeEventListener('beforeunload', guard); location.reload(); } } });
  render(
   h('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px' }, h('p', { class: 'hd', style: 'margin:0', text: 'Editing this page' }),
    h('button', { class: 'b', type: 'button', style: 'min-height:34px;padding:0 12px;font-size:13px', text: 'Hide tools', on: { click: e => { const m = box.classList.toggle('mini'); e.currentTarget.textContent = m ? 'Show tools' : 'Hide tools'; } } })),
   h('p', { class: 'mut tl', style: 'margin-top:6px' }, 'Tap any dashed text to change it. Tap a photo to replace it. Enter adds a new line item; Backspace on an empty one removes it.'),
   h('div', { class: 'row tb tl' }, cmd('bold', h('b', { text: 'B' }), 'Bold'), cmd('italic', h('i', { text: 'I' }), 'Italic'), linkBtn, dup, rem, mv(-1, '↑ Up'), mv(1, '↓ Down')),
   h('div', { id: 'mh-sub', class: 'tl' }),
   h('div', { class: 'sep tl' }),
   h('div', { class: 'row' }, save, cancel, out),
   h('div', { class: 'st' }));
  if (msg) status(msg, 'ok');
 };

 const showLink = () => {
  const sub = $('#mh-sub', box); sub.innerHTML = '';
  if (!state.range || !curBlock()) return status('First select the words you want to link.', 'err');
  const n = state.range.startContainer; const a = (n.nodeType === 1 ? n : n.parentElement).closest('a');
  const saved = state.range.cloneRange();
  const url = h('input', { type: 'url', placeholder: 'https://…', value: a ? a.getAttribute('href') : '' });
  const apply = h('button', { class: 'b p', type: 'button', text: 'Apply', on: { click: () => {
   const v = url.value.trim(); state.range = saved; restoreRange();
   if (a) { if (v) a.setAttribute('href', v); else a.replaceWith(...a.childNodes); }
   else if (v) { if (saved.collapsed) return status('Select some words first.', 'err'); document.execCommand('createLink', false, v); const na = getSelection().anchorNode; const el = na && (na.nodeType === 1 ? na : na.parentElement); const link = el && el.closest('a'); if (link && /^https?:/.test(v) && !v.includes(location.hostname)) { link.target = '_blank'; link.rel = 'noopener'; } }
   sub.innerHTML = ''; status(v ? 'Link set.' : 'Link removed.', 'ok'); } } });
  sub.append(h('label', { text: a ? 'Change link (leave empty to remove it)' : 'Link address' }), url, h('div', { class: 'row' }, apply, h('button', { class: 'b', type: 'button', text: 'Close', on: { click: () => { sub.innerHTML = ''; } } })));
  url.focus();
 };

 const selectImg = (img) => {
  main().querySelectorAll('img.mh-sel').forEach(i => i.classList.remove('mh-sel')); img.classList.add('mh-sel');
  const sub = $('#mh-sub', box); sub.innerHTML = '';
  const file = h('input', { type: 'file', accept: 'image/*', style: 'display:none' });
  const alt = h('input', { type: 'text', value: img.getAttribute('alt') || '' });
  alt.addEventListener('input', () => img.setAttribute('alt', alt.value));
  file.onchange = async () => {
   const fl = file.files[0]; if (!fl) return;
   status('Preparing photo…');
   try {
    const { blob, w, hgt } = await shrink(fl, 1800);
    const url = URL.createObjectURL(blob);
    const base = (state.path.replace(/\.html?$/, '').replace(/\W+/g, '-') || 'page');
    const repoPath = `assets/uploads/${base}-${Date.now().toString(36)}.jpg`;
    state.imgs.set(img, { blob, repoPath });
    img.removeAttribute('srcset'); img.src = url;
    if (img.getAttribute('width') && img.getAttribute('height')) img.setAttribute('height', Math.round(+img.getAttribute('width') * hgt / w));
    const pic = img.closest('picture'); if (pic) pic.querySelectorAll('source').forEach(s => s.remove());
    const za = img.closest('a.zoomable'); if (za) za.dataset.mhZoom = '1';
    prev.src = url; status('Photo ready. It uploads when you tap Save and publish.', 'ok');
   } catch (e) { status('Could not read that photo: ' + e.message, 'err'); }
  };
  const prev = h('img', { src: img.currentSrc || img.src, alt: '' });
  sub.append(h('div', { class: 'img' }, prev, h('div', {}, h('div', { class: 'row', style: 'margin:0' }, h('button', { class: 'b p', type: 'button', text: 'Replace photo', on: { click: () => file.click() } }), file))),
   h('label', { text: 'Photo description (for screen readers and Google)' }), alt);
 };

 const shrink = (fl, max) => new Promise((res, rej) => {
  const im = new Image(); const u = URL.createObjectURL(fl);
  im.onload = () => { const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)); const w = Math.round(im.naturalWidth * k), hgt = Math.round(im.naturalHeight * k);
   const c = document.createElement('canvas'); c.width = w; c.height = hgt; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, hgt); x.drawImage(im, 0, 0, w, hgt);
   c.toBlob(b => { URL.revokeObjectURL(u); b ? res({ blob: b, w, hgt }) : rej(new Error('could not convert')); }, 'image/jpeg', 0.86); };
  im.onerror = () => rej(new Error('not an image this browser can open')); im.src = u;
 });

 const cleanHTML = () => {
  const m = main().cloneNode(true);
  // map live images to their clones by position
  const live = [...main().querySelectorAll('img')], cl = [...m.querySelectorAll('img')];
  live.forEach((img, i) => { const up = state.imgs.get(img); if (up && cl[i]) { cl[i].setAttribute('src', '/' + up.repoPath); const za = cl[i].closest('a.zoomable'); if (za) za.setAttribute('href', '/' + up.repoPath); } });
  // undo the stray non-breaking spaces browsers add while typing
  const lb = [...main().querySelectorAll('[data-mh-ed]')];
  [...m.querySelectorAll('[data-mh-ed]')].forEach((e, i) => {
   const o = lb[i] && state.orig.get(lb[i]); if (o === undefined || o === e.innerHTML) return;
   const had = o.includes('\u00a0') || o.includes('&nbsp;');
   const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let t;
   while ((t = tw.nextNode())) { let v = t.nodeValue.replace(/\u00a0(?= )|(?<= )\u00a0/g, ''); if (!had) v = v.replace(/\u00a0/g, ' '); t.nodeValue = v; }
  });
  // keep <time datetime> in step with a changed date like "Dec 2026"
  const MON = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
  m.querySelectorAll('time[datetime]').forEach(t => { const x = t.textContent.trim().match(/^([A-Za-z]{3})[a-z]*\.?\s+(\d{4})$/); const y = t.textContent.trim().match(/^(\d{4})$/);
   if (x && MON.includes(x[1].toLowerCase())) t.setAttribute('datetime', x[2] + '-' + String(MON.indexOf(x[1].toLowerCase()) + 1).padStart(2, '0'));
   else if (y) t.setAttribute('datetime', y[1]); });
  // tidy what contenteditable leaves behind (only in editable text)
  m.querySelectorAll('[data-mh-ed] :is(b,i,strong,em,a):empty').forEach(e => e.remove());
  m.querySelectorAll('[data-mh-ed]').forEach(e => { if (e.innerHTML === '<br>') e.innerHTML = ''; else if (e.lastChild && e.lastChild.nodeName === 'BR' && e.childNodes.length > 1) e.lastChild.remove(); });
  m.querySelectorAll('li[data-mh-ed],p[data-mh-ed]').forEach(e => { if (!e.textContent.trim() && !e.querySelector('img,svg')) { const w = ws(e); if (w) w.remove(); e.remove(); } });
  m.querySelectorAll('[data-mh-ed]').forEach(e => { e.removeAttribute('data-mh-ed'); e.removeAttribute('contenteditable'); e.removeAttribute('spellcheck'); });
  m.querySelectorAll('[data-mh-zoom]').forEach(e => e.removeAttribute('data-mh-zoom'));
  m.querySelectorAll('.mh-sel').forEach(e => e.classList.remove('mh-sel'));
  m.querySelectorAll('[class=""]').forEach(e => e.removeAttribute('class'));
  m.querySelectorAll('[style=""]').forEach(e => e.removeAttribute('style'));
  m.querySelectorAll('[style]').forEach(e => { if (/^\s*opacity:\s*0?\.4;?\s*$/.test(e.getAttribute('style'))) e.removeAttribute('style'); });
  return m.innerHTML;
 };

 const saveAll = async (btn) => {
  btn.disabled = true;
  try {
   const newMain = keepUntouched(state.src.match(MAIN_RE)[2], cleanHTML());
   // 1. photos
   const ups = [...state.imgs].filter(([img]) => main().contains(img));
   for (let i = 0; i < ups.length; i++) {
    const { blob, repoPath } = ups[i][1];
    status(`Uploading photo ${i + 1} of ${ups.length}…`);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    await gh(`/contents/${repoPath}`, { method: 'PUT', body: JSON.stringify({ message: `Add photo for ${state.path} (edited on the site)`, content: b64enc(bytes), branch: BRANCH }) });
   }
   // 2. page: re-read the latest copy so nothing outside the main area is lost
   status('Saving the page…');
   const f = await gh(`/contents/${state.path}?ref=${BRANCH}`);
   const latest = b64dec(f.content);
   const lm = latest.match(MAIN_RE);
   if (!lm) throw new Error('the page file changed shape');
   if (f.sha !== state.sha && lm[2] !== state.src.match(MAIN_RE)[2]) throw new Error('this page was changed somewhere else while you were editing. Tap Cancel, then edit again');
   if (lm[2] === newMain && !state.imgs.size) { status('Nothing changed yet.', ''); btn.disabled = false; return; }
   const out = latest.replace(MAIN_RE, (_, a, __, c) => a + newMain + c);
   const res = await gh(`/contents/${state.path}`, { method: 'PUT', body: JSON.stringify({ message: `Edit ${state.path.replace(/\.html$/, '')} page on the site`, content: b64enc(new TextEncoder().encode(out)), sha: f.sha, branch: BRANCH }) });
   state.sha = res.content.sha; state.src = out; state.imgs.clear();
   state.editing = false; window.removeEventListener('beforeunload', guard);
   document.body.classList.remove('mh-editing');
   main().querySelectorAll('[data-mh-ed]').forEach(e => { e.removeAttribute('contenteditable'); e.removeAttribute('data-mh-ed'); });
   main().removeEventListener('click', onClick, true); main().removeEventListener('keydown', onKey, true); main().removeEventListener('paste', onPaste, true);
   render(h('h2', { text: 'Saved and published ✓' }),
    h('p', { text: 'Your changes will be live for everyone in about a minute. If you still see the old version after that, refresh the page.' }),
    h('div', { class: 'row' }, h('button', { class: 'b p', type: 'button', text: 'Edit more', on: { click: startEditing } }), h('button', { class: 'b', type: 'button', text: 'Done', on: { click: () => box.remove() } })));
  } catch (e) {
   btn.disabled = false;
   status(e.status === 401 ? 'Your key has expired. Sign out and sign in with a new one.' : 'Not saved: ' + e.message, 'err');
  }
 };

 const open = () => { if (state.editing) return; if (getKey()) startEditing(); else showSignIn(); };
 window.__mhEdit = { open };
 open();
})();
