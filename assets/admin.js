{
  const { esc, money, CAT_PLURAL, specLine, media, digits, dropdown } = SM;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const CFG_KEY = 'sm_admin_cfg';
  const STORE_PATH = 'data/store.json';

  /* Keep each label's title and its small hint on one line */
  $$('label').forEach(l => {
    if (l.closest('.kind,.seg,.drop,.search')) return;
    const first = [...l.childNodes].findIndex(n => n.nodeType === 1 && n.matches('input,select,textarea,.dd'));
    if (first <= 0) return;
    const head = document.createElement('span'); head.className = 'lt';
    [...l.childNodes].slice(0, first).forEach(n => head.appendChild(n));
    l.prepend(head);
  });

  let cfg = null;
  try { cfg = JSON.parse(localStorage.getItem(CFG_KEY)); } catch (e) { cfg = null; }
  let demo = false;
  let store = null;          // what is live on the website
  let published = null;      // copy of last published store (to find removed photos)
  let tab = 'new';
  let q = '';
  const pending = new Map(); // image path -> base64 waiting to upload
  const preview = new Map(); // image path -> data URL for showing before upload
  const resolve = p => preview.get(p) || p;
  const clone = o => JSON.parse(JSON.stringify(o));

  /* ---------- small UI helpers ---------- */
  let toastT;
  function toast(msg, bad) {
    const t = $('#toast');
    t.textContent = msg; t.className = 'toast show' + (bad ? ' bad' : '');
    clearTimeout(toastT); toastT = setTimeout(() => { t.className = 'toast'; }, bad ? 7000 : 4500);
  }
  const busy = (on, text) => { $('#busy').hidden = !on; if (text) $('#busyText').textContent = text; };

  function ask(title, text, yes = 'Delete') {
    return new Promise(res => {
      const d = $('#confirm');
      $('#cfTitle').textContent = title; $('#cfText').textContent = text; $('#cfYes').textContent = yes;
      const done = v => { d.close(); d.onclick = null; res(v); };
      d.onclick = e => { if (e.target.closest('[data-yes]')) done(true); else if (e.target.closest('[data-no]') || e.target === d) done(false); };
      d.oncancel = () => res(false);
      d.showModal();
    });
  }

  /* ---------- GitHub ---------- */
  const R = () => `/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}`;
  async function gh(path, opt = {}) {
    const headers = { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + cfg.token };
    if (opt.body) headers['Content-Type'] = 'application/json';
    const r = await fetch('https://api.github.com' + path, { ...opt, headers, cache: 'no-store' });
    if (!r.ok) {
      let m = ''; try { m = (await r.json()).message; } catch (e) { /* ignore */ }
      const err = new Error(m || 'GitHub error ' + r.status); err.status = r.status; throw err;
    }
    return r.status === 204 ? null : r.json();
  }
  const b64ToText = b => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, '')), c => c.charCodeAt(0)));

  function friendly(err) {
    if (!navigator.onLine) return 'No internet connection. Check your internet and try again.';
    if (err.status === 401) return 'The secret key is wrong or has expired. Open Settings, disconnect, and connect again with a new key.';
    if (err.status === 403) return 'This key is not allowed to save. When creating it, set Contents to "Read and write".';
    if (err.status === 404) return 'Website not found. Check the username and repository name.';
    if (err.status === 409 || err.status === 422) return 'The website was busy. Please try saving again.';
    return 'Could not save: ' + err.message;
  }

  async function connect(c) {
    cfg = { owner: c.owner.trim(), repo: c.repo.trim(), token: c.token.trim() };
    const repo = await gh(R());
    if (repo.permissions && !repo.permissions.push) { const e = new Error('read-only'); e.status = 403; throw e; }
    cfg.branch = repo.default_branch || 'main';
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) { /* private mode */ }
  }

  async function fetchStore() {
    if (demo) { const r = await fetch(STORE_PATH + '?v=' + Date.now()); return r.json(); }
    const f = await gh(`${R()}/contents/${STORE_PATH}?ref=${encodeURIComponent(cfg.branch)}`);
    return JSON.parse(b64ToText(f.content));
  }

  const imagesOf = s => new Set([...(s?.items || []).flatMap(i => i.images || []), ...(s?.banner?.image ? [s.banner.image] : [])]);

  /* Publishes the new store (and any new photos) as one GitHub commit */
  async function publish(next, message) {
    if (demo) return;
    const ref = await gh(`${R()}/git/ref/heads/${encodeURIComponent(cfg.branch)}`);
    const baseSha = ref.object.sha;
    const baseCommit = await gh(`${R()}/git/commits/${baseSha}`);
    const tree = [{ path: STORE_PATH, mode: '100644', type: 'blob', content: JSON.stringify(next, null, 2) + '\n' }];
    const used = imagesOf(next);
    for (const [path, b64] of pending) {
      if (!used.has(path)) continue;
      const blob = await gh(`${R()}/git/blobs`, { method: 'POST', body: JSON.stringify({ content: b64, encoding: 'base64' }) });
      tree.push({ path, mode: '100644', type: 'blob', sha: blob.sha });
    }
    const gone = [...imagesOf(published)].filter(p => !used.has(p) && p.startsWith('images/'));
    if (gone.length) {
      const full = await gh(`${R()}/git/trees/${baseCommit.tree.sha}?recursive=1`);
      const have = new Set(full.tree.map(t => t.path));
      gone.filter(p => have.has(p)).forEach(path => tree.push({ path, mode: '100644', type: 'blob', sha: null }));
    }
    const newTree = await gh(`${R()}/git/trees`, { method: 'POST', body: JSON.stringify({ base_tree: baseCommit.tree.sha, tree }) });
    const commit = await gh(`${R()}/git/commits`, { method: 'POST', body: JSON.stringify({ message, tree: newTree.sha, parents: [baseSha] }) });
    await gh(`${R()}/git/refs/heads/${encodeURIComponent(cfg.branch)}`, { method: 'PATCH', body: JSON.stringify({ sha: commit.sha }) });
    for (const p of [...pending.keys()]) if (used.has(p)) pending.delete(p);
  }

  /* Every change goes through here: publish first, then show it */
  async function commitStore(next, message, okMsg) {
    busy(true, demo ? 'Saving…' : 'Publishing to your website…');
    try {
      await publish(next, message);
      store = next; published = clone(next);
      render();
      toast(demo ? 'Saved in demo only. Connect to publish for real.' : (okMsg || 'Saved.') + ' The website updates in about 1 minute.');
      return true;
    } catch (err) {
      toast(friendly(err), true);
      return false;
    } finally { busy(false); }
  }

  /* ---------- start ---------- */
  function showSetup(msg) {
    $('#app').hidden = true; $('#setup').hidden = false; $('#addBar').hidden = true;
    const e = $('#setupErr'); e.hidden = !msg; e.textContent = msg || '';
    if (location.hostname.endsWith('.github.io')) {
      const owner = location.hostname.split('.')[0];
      const seg = location.pathname.split('/').filter(Boolean)[0];
      $('#sOwner').value = cfg?.owner || owner;
      $('#sRepo').value = cfg?.repo || (seg && !seg.endsWith('.html') ? seg : owner + '.github.io');
    } else { $('#sOwner').value = cfg?.owner || 'shazainmobile'; $('#sRepo').value = cfg?.repo || 'shazain-mobiles'; }
  }

  async function startApp() {
    busy(true, 'Loading your items…');
    try {
      store = await fetchStore();
      store.items = store.items || []; store.shop = store.shop || {};
      published = clone(store);
      $('#setup').hidden = true; $('#app').hidden = false; $('#addBar').hidden = false;
      $('#demoBar').hidden = !demo;
      const pill = $('#connPill');
      pill.textContent = demo ? 'Demo mode' : 'Connected'; pill.classList.toggle('demo', demo);
      render();
    } catch (err) {
      showSetup(friendly(err).replace('Could not save: ', 'Could not load: '));
    } finally { busy(false); }
  }

  $('#setupForm').addEventListener('submit', async e => {
    e.preventDefault();
    const c = { owner: $('#sOwner').value, repo: $('#sRepo').value, token: $('#sToken').value };
    if (!c.owner.trim() || !c.repo.trim() || !c.token.trim()) { showSetup('Please fill in all three boxes.'); return; }
    busy(true, 'Connecting…');
    try { demo = false; await connect(c); $('#sToken').value = ''; busy(false); await startApp(); toast('Connected. You can now add items.'); }
    catch (err) { busy(false); showSetup(friendly(err)); }
  });
  $('#demoBtn').addEventListener('click', () => { demo = true; startApp(); });
  $('#exitDemo').addEventListener('click', () => { demo = false; showSetup(); });

  /* ---------- list ---------- */
  function render() {
    const counts = { new: 0, used: 0, acc: 0 };
    store.items.forEach(i => { counts[i.cat] = (counts[i.cat] || 0) + 1; });
    $$('#tabs button').forEach(b => {
      const t = b.dataset.tab;
      b.setAttribute('aria-selected', String(t === tab));
      const label = { new: 'New phones', used: 'Used phones', acc: 'Accessories', banner: 'Offer banner', shop: 'Shop details' }[t];
      b.innerHTML = esc(label) + (t in counts ? `<span>${counts[t]}</span>` : '');
    });
    const sold = store.items.filter(i => i.status === 'sold').length;
    $('#summary').textContent = `${store.items.length} items on the website${sold ? `, ${sold} marked sold` : ''}.`;
    $('#sampleNote').hidden = !store.items.some(i => i.sample);

    const isShop = tab === 'shop';
    const isBanner = tab === 'banner';
    $('#listView').hidden = isShop || isBanner; $('#shopForm').hidden = !isShop; $('#bannerForm').hidden = !isBanner; $('#addBar').hidden = isBanner || isShop;
    if (isBanner) { fillBanner(); return; }
    if (isShop) { fillShopForm(); return; }

    const ql = q.toLowerCase();
    const list = store.items.filter(i => i.cat === tab && (!ql || [i.brand, i.name, i.code, i.storage].join(' ').toLowerCase().includes(ql)))
      .sort((a, b) => String(b.added || '').localeCompare(String(a.added || '')));
    $('#rows').innerHTML = list.length ? list.map(row).join('') :
      `<li class="empty">${q ? 'No items match your search.' : `No ${CAT_PLURAL[tab].toLowerCase()} yet. Tap <b>Add phone or accessory</b> to add one.`}</li>`;
  }

  function row(it) {
    const sold = it.status === 'sold';
    const pta = { approved: ['pta', 'PTA'], cpid: ['cpid', 'CPID'], 'non-pta': ['npta', 'Non-PTA'], jv: ['jv', 'JV'] }[it.pta];
    return `<li class="row${sold ? ' sold' : ''}">
      <div class="th">${media(it, resolve)}${sold ? '<span class="tag sold">Sold</span>' : it.sample ? '<span class="tag">Sample</span>' : ''}</div>
      <div class="info">
        <div class="nmrow"><div class="nm">${esc(it.brand)} ${esc(it.name)}</div>${pta && it.cat !== 'acc' ? `<span class="badge ${pta[0]}">${pta[1]}</span>` : ''}</div>
        <div class="meta">${esc([it.storage, it.cat === 'used' && it.condition ? it.condition : '', it.code].filter(Boolean).join(' · '))}</div>
        <div class="pr">${money(it.price)}</div>
      </div>
      <div class="acts">
        <button class="btn btn-line" data-act="edit" data-id="${esc(it.id)}">Edit</button>
        <button class="btn btn-ghost" data-act="sold" data-id="${esc(it.id)}">${sold ? 'In stock' : 'Sold'}</button>
        <button class="btn btn-danger-soft" data-act="del" data-id="${esc(it.id)}">Delete</button>
      </div>
    </li>`;
  }

  $('#tabs').addEventListener('click', e => {
    const b = e.target.closest('[data-tab]'); if (!b) return;
    tab = b.dataset.tab; q = ''; $('#q').value = ''; render();
  });
  $('#q').addEventListener('input', e => { q = e.target.value; render(); });

  $('#rows').addEventListener('click', async e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const it = store.items.find(i => i.id === b.dataset.id); if (!it) return;
    const name = `${it.brand} ${it.name}`.trim();
    if (b.dataset.act === 'edit') openEditor(it);
    if (b.dataset.act === 'sold') {
      const next = clone(store);
      const n = next.items.find(i => i.id === it.id);
      n.status = n.status === 'sold' ? 'available' : 'sold';
      await commitStore(next, `${n.status === 'sold' ? 'Mark sold' : 'Back in stock'}: ${name}`, n.status === 'sold' ? `${name} marked as sold.` : `${name} is back in stock.`);
    }
    if (b.dataset.act === 'del') {
      if (!(await ask('Delete this item?', `"${name}" will be removed from the website. This cannot be undone.`))) return;
      const next = clone(store);
      next.items = next.items.filter(i => i.id !== it.id);
      await commitStore(next, `Delete: ${name}`, `${name} deleted.`);
    }
  });

  $('#clearSamples').addEventListener('click', async () => {
    if (!(await ask('Remove sample items?', 'All items marked "Sample" will be removed from the website. Your own items stay.', 'Remove samples'))) return;
    const next = clone(store);
    next.items = next.items.filter(i => !i.sample);
    await commitStore(next, 'Remove sample items', 'Sample items removed.');
  });

  $('#addBtn').addEventListener('click', () => openEditor(null));
  $('#addBtnM').addEventListener('click', () => openEditor(null));

  /* ---------- editor ---------- */
  const ed = $('#editor');
  const form = $('#itemForm');
  let draft = null;
  const toNum = v => Number(String(v || '').replace(/[^\d.]/g, '')) || 0;

  function openEditor(it) {
    draft = it ? clone(it) : { cat: ['new', 'used', 'acc'].includes(tab) ? tab : 'new', status: 'available', pta: 'approved', images: [], accType: 'charger' };
    $('#edTitle').textContent = it ? 'Edit item' : 'Add item';
    form.reset();
    const f = form.elements;
    ['brand', 'name', 'storage', 'color', 'battery', 'warranty', 'short', 'desc'].forEach(k => { f[k].value = draft[k] || ''; });
    f.price.value = draft.price || ''; f.oldPrice.value = draft.oldPrice || '';
    f.condition.value = draft.condition || ''; f.box.value = draft.box || ''; f.accType.value = draft.accType || 'charger';
    setRadio('cat', draft.cat); setRadio('pta', draft.pta ?? ''); setRadio('status', draft.status || 'available');
    $$('select', form).forEach(sl => dropdown(sl).refresh());
    markSugg();
    $('#formErr').hidden = true;
    applyCat(); priceHint(); drawPhotos();
    ed.showModal();
    form.querySelector('.sheet-body').scrollTop = 0;
  }
  function setRadio(name, v) { const r = form.querySelector(`input[name="${name}"][value="${CSS.escape(v || '')}"]`); if (r) r.checked = true; }
  function applyCat() {
    const cat = form.elements.cat.value;
    $$('[data-for]', form).forEach(el => { el.hidden = !el.dataset.for.split(' ').includes(cat); });
    form.elements.name.placeholder = cat === 'acc' ? '20W Fast Charger' : cat === 'used' ? 'iPhone 13 Pro' : 'Galaxy A56 5G';
  }
  function priceHint() { const n = toNum(form.elements.price.value); $('#priceHint').textContent = n ? 'Shows as ' + money(n) : ''; }
  form.addEventListener('change', e => { if (e.target.name === 'cat') applyCat(); });
  $$('select', form).forEach(sl => dropdown(sl));

  /* quick-pick chips under some boxes */
  const SUGG = {
    brand: ['Apple', 'Samsung', 'Xiaomi', 'vivo', 'OPPO', 'Infinix', 'Tecno', 'realme', 'Google', 'OnePlus', 'Honor', 'Nokia'],
    storage: ['4GB / 64GB', '4GB / 128GB', '6GB / 128GB', '8GB / 128GB', '8GB / 256GB', '12GB / 256GB', '12GB / 512GB', '64GB', '128GB', '256GB', '512GB'],
    color: ['Black', 'White', 'Blue', 'Green', 'Gold', 'Silver', 'Purple', 'Titanium'],
    warranty: ['1 year official warranty', 'Shop warranty', 'No warranty']
  };
  $$('[data-suggest]', form).forEach(inp => {
    const box = document.createElement('div');
    box.className = 'sugg'; box.dataset.target = inp.name;
    box.innerHTML = SUGG[inp.dataset.suggest].map(v => `<button type="button" data-v="${esc(v)}">${esc(v)}</button>`).join('');
    inp.after(box);
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-v]'); if (!b) return;
      inp.value = b.dataset.v; markSugg();
    });
    inp.addEventListener('input', markSugg);
  });
  function markSugg() {
    $$('.sugg', form).forEach(box => {
      const v = (form.elements[box.dataset.target].value || '').trim().toLowerCase();
      $$('button', box).forEach(b => b.classList.toggle('on', b.dataset.v.toLowerCase() === v));
    });
  }

  /* drag photos onto the box (computer) */
  const drop = $('#dropZone');
  ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, () => drop.classList.remove('over')));
  drop.addEventListener('drop', e => { e.preventDefault(); addPhotos([...e.dataTransfer.files].filter(f => f.type.startsWith('image/'))); });
  form.elements.price.addEventListener('input', priceHint);

  function drawPhotos() {
    $('#phList').innerHTML = draft.images.map((p, i) => `<div class="ph-item${i === 0 ? ' main' : ''}">
      <img src="${esc(resolve(p))}" alt="Photo ${i + 1}">
      <button type="button" class="rm" data-rm="${i}" aria-label="Remove photo">×</button>
      <button type="button" class="rot" data-rot="${i}" aria-label="Turn photo">↻</button>
      <button type="button" class="mk" data-mk="${i}">${i === 0 ? 'Main photo' : 'Make main'}</button></div>`).join('')
      || '';
  }
  $('#phList').addEventListener('click', e => {
    const rm = e.target.closest('[data-rm]'), mk = e.target.closest('[data-mk]'), rot = e.target.closest('[data-rot]');
    if (rot) { rot.disabled = true; rotatePhoto(+rot.dataset.rot).catch(() => { rot.disabled = false; toast('This photo could not be turned. Try again.', true); }); return; }
    if (rm) { draft.images.splice(+rm.dataset.rm, 1); drawPhotos(); }
    if (mk && +mk.dataset.mk > 0) { const [p] = draft.images.splice(+mk.dataset.mk, 1); draft.images.unshift(p); drawPhotos(); }
  });

  /* Load a photo the right way up. Phone cameras store "turn this photo" as a hidden tag (EXIF);
     createImageBitmap with imageOrientation applies it, and we read the tag ourselves as a backup. */
  function exifOrientation(buf) {
    try {
      const v = new DataView(buf);
      if (v.getUint16(0) !== 0xFFD8) return 1;
      let off = 2;
      while (off < v.byteLength - 4) {
        const marker = v.getUint16(off); off += 2;
        if (marker === 0xFFE1) {
          if (v.getUint32(off + 2) !== 0x45786966) return 1;
          const t = off + 8, little = v.getUint16(t) === 0x4949;
          const ifd = t + v.getUint32(t + 4, little), n = v.getUint16(ifd, little);
          for (let i = 0; i < n; i++) { const e = ifd + 2 + i * 12; if (v.getUint16(e, little) === 0x0112) return v.getUint16(e + 8, little); }
          return 1;
        } else if ((marker & 0xFF00) !== 0xFF00) break;
        off += v.getUint16(off);
      }
    } catch (err) { /* not a JPEG we can read */ }
    return 1;
  }
  const loadImg = src => new Promise((res, rej) => { const img = new Image(); img.onload = () => res(img); img.onerror = () => rej(new Error('bad image')); img.src = src; });
  /* Every photo is saved under 500 KB: keep the best quality that fits, and only then make it smaller. */
  const MAX_BYTES = 480 * 1024;
  const sizeOf = d => Math.floor((d.length - d.indexOf(',') - 1) * 3 / 4);
  function underLimit(cv) {
    for (;;) {
      let out;
      for (const q of [0.85, 0.8, 0.75, 0.7, 0.65]) { out = cv.toDataURL('image/jpeg', q); if (sizeOf(out) <= MAX_BYTES) return out; }
      if (Math.max(cv.width, cv.height) < 500) return out;
      const sm = document.createElement('canvas'); sm.width = Math.round(cv.width * 0.85); sm.height = Math.round(cv.height * 0.85);
      const cx = sm.getContext('2d'); cx.imageSmoothingQuality = 'high'; cx.drawImage(cv, 0, 0, sm.width, sm.height); cv = sm;
    }
  }
  function toCanvas(src, w, h, rot = 0, flip = false) {
    const max = 1400, s = Math.min(1, max / Math.max(w, h));
    const dw = Math.round(w * s), dh = Math.round(h * s);
    const side = rot % 180 !== 0;
    const cv = document.createElement('canvas'); cv.width = side ? dh : dw; cv.height = side ? dw : dh;
    const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
    cx.translate(cv.width / 2, cv.height / 2); cx.rotate(rot * Math.PI / 180); if (flip) cx.scale(-1, 1);
    cx.drawImage(src, -dw / 2, -dh / 2, dw, dh);
    return underLimit(cv);
  }
  async function shrink(file) {
    if (window.createImageBitmap) {
      try { const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); const out = toCanvas(bmp, bmp.width, bmp.height); bmp.close && bmp.close(); return out; } catch (err) { /* fall back below */ }
    }
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImg(url);
      // Older browsers ignore the EXIF tag; newer ones already applied it (then naturalWidth matches the turned photo).
      const o = exifOrientation(await file.slice(0, 131072).arrayBuffer());
      const css = window.CSS && CSS.supports && CSS.supports('image-orientation', 'from-image');
      const turn = css ? 0 : ({ 3: 180, 6: 90, 8: 270 }[o] || 0);
      return toCanvas(img, img.naturalWidth, img.naturalHeight, turn);
    } finally { URL.revokeObjectURL(url); }
  }
  /* Turn a photo by 90° (the ↻ button) */
  async function rotatePhoto(i) {
    const old = draft.images[i];
    const img = await loadImg(resolve(old) + (preview.has(old) ? '' : '?r=' + Date.now()));
    const dataUrl = toCanvas(img, img.naturalWidth, img.naturalHeight, 90);
    const path = `images/${slug(form.elements.brand.value + '-' + form.elements.name.value)}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}.jpg`;
    preview.set(path, dataUrl); pending.set(path, dataUrl.split(',')[1]);
    draft.images[i] = path;
    drawPhotos();
  }
  const slug = s => String(s || 'item').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'item';
  $('#phInput').addEventListener('change', e => { const files = [...e.target.files]; e.target.value = ''; addPhotos(files); });
  async function addPhotos(files) {
    if (!files.length) return;
    for (const file of files) {
      try {
        const dataUrl = await shrink(file);
        const path = `images/${slug(form.elements.brand.value + '-' + form.elements.name.value)}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}.jpg`;
        preview.set(path, dataUrl); pending.set(path, dataUrl.split(',')[1]);
        draft.images.push(path);
      } catch (err) { toast('One photo could not be read. Try a JPG or PNG photo.', true); }
    }
    drawPhotos();
    toast(files.length === 1 ? 'Photo added.' : files.length + ' photos added.');
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = form.elements;
    const cat = f.cat.value;
    const errs = [];
    if (!cat) errs.push('choose what you are adding');
    if (!f.brand.value.trim()) errs.push('enter the brand');
    if (!f.name.value.trim()) errs.push('enter the model or item name');
    if (!toNum(f.price.value)) errs.push('enter the price');
    if (errs.length) { const el = $('#formErr'); el.textContent = 'Please ' + errs.join(', ') + '.'; el.hidden = false; el.scrollIntoView({ block: 'center' }); return; }

    const it = {
      id: draft.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      code: draft.code, cat,
      brand: f.brand.value.trim(), name: f.name.value.trim(),
      price: toNum(f.price.value), oldPrice: toNum(f.oldPrice.value),
      short: f.short.value.trim(), desc: f.desc.value.trim(),
      images: draft.images.slice(), status: f.status.value || 'available',
      added: draft.added || new Date().toISOString().slice(0, 10)
    };
    if (cat !== 'acc') Object.assign(it, { storage: f.storage.value.trim(), color: f.color.value.trim(), pta: f.pta.value });
    if (cat === 'used') Object.assign(it, { condition: f.condition.value, battery: f.battery.value.trim(), box: f.box.value });
    if (cat === 'new') it.warranty = f.warranty.value.trim();
    if (cat === 'acc') it.accType = f.accType.value;

    const next = clone(store);
    if (!it.code) { const n = next.nextCode || 1001; it.code = 'SM-' + n; next.nextCode = n + 1; }
    const idx = next.items.findIndex(i => i.id === it.id);
    if (idx >= 0) next.items[idx] = it; else next.items.unshift(it);
    const name = `${it.brand} ${it.name}`;
    $('#saveItem').disabled = true;
    const ok = await commitStore(next, `${idx >= 0 ? 'Update' : 'Add'}: ${name}`, `${name} ${idx >= 0 ? 'updated' : 'added'}.`);
    $('#saveItem').disabled = false;
    if (ok) { ed.close(); tab = cat; render(); }
  });

  ed.addEventListener('click', e => { if (e.target.closest('[data-close]')) ed.close(); });

  /* ---------- shop details ---------- */
  const shopForm = $('#shopForm');
  const SHOP_FIELDS = ['name', 'whatsapp', 'phone', 'address', 'mapLink', 'hours', 'notice'];
  function fillShopForm() {
    SHOP_FIELDS.forEach(k => { shopForm.elements[k].value = k === 'whatsapp' ? '+' + digits(store.shop.whatsapp) : (store.shop[k] || ''); });
  }
  shopForm.addEventListener('submit', async e => {
    e.preventDefault();
    const v = {};
    SHOP_FIELDS.forEach(k => { v[k] = shopForm.elements[k].value.trim(); });
    let wa = digits(v.whatsapp);
    if (wa.startsWith('0')) wa = '92' + wa.slice(1);
    if (wa.length < 11) { toast('Please enter the full WhatsApp number, like +92 317 6642366.', true); return; }
    if (!v.name) { toast('Please enter the shop name.', true); return; }
    v.whatsapp = wa;
    if (!v.phone) v.phone = '+' + wa;
    const next = clone(store); next.shop = { ...next.shop, ...v };
    await commitStore(next, 'Update shop details', 'Shop details saved.');
  });

  /* ---------- offer banner ---------- */
  const bnForm = $('#bannerForm'), bnPrev = $('#bnPrev');
  let bnImage = '';
  const BN = [
    ['New Year Offer', 'New Year Offer', 'Special prices', 'New year, new phone. Limited stock.'],
    ['Eid Sale', 'Eid Sale', 'Eid Mubarak', 'Special Eid prices on phones'],
    ['Ramadan Offer', 'Ramadan Offer', 'Ramadan Mubarak', 'Special prices all month'],
    ['14 August', '14 August Offer', 'Azadi Sale', 'Special prices this week'],
    ['New stock', 'Just arrived', 'New stock', 'Fresh phones are in the shop now'],
  ];
  $('#bnChips').innerHTML = BN.map((b, i) => `<button type="button" data-bn="${i}">${esc(b[0])}</button>`).join('');
  function drawBnPrev() {
    const f = bnForm.elements, any = f.top.value.trim() || f.big.value.trim() || f.text.value.trim();
    const w = any ? [f.top.value, f.text.value, f.big.value] : ['New & used phones', 'Prices listed. Order on WhatsApp.', 'Shazain Mobiles'];
    ['b', 'span', 'strong'].forEach((q, i) => { bnPrev.querySelector(q).textContent = w[i].trim(); });
    const pic = bnPrev.querySelector('img'), vid = bnPrev.querySelector('video');
    pic.hidden = !bnImage; if (bnImage) pic.src = resolve(bnImage);
    vid.hidden = !!bnImage; $('#bnNoPic').hidden = !bnImage;
    if (!bnImage) vid.play().catch(() => {});
  }
  function fillBanner() {
    const b = store.banner || {}, f = bnForm.elements;
    f.top.value = b.top || ''; f.big.value = b.big || ''; f.text.value = b.text || ''; f.until.value = b.until || '';
    f.goto.value = b.goto || 'browse'; bnImage = b.image || '';
    drawBnPrev();
  }
  bnForm.addEventListener('input', drawBnPrev);
  $('#bnChips').addEventListener('click', e => {
    const c = e.target.closest('[data-bn]'); if (!c) return;
    const b = BN[+c.dataset.bn], f = bnForm.elements;
    f.top.value = b[1]; f.big.value = b[2]; f.text.value = b[3]; drawBnPrev();
  });
  $('#bnFile').addEventListener('change', async e => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return;
    try {
      const dataUrl = await shrink(file), path = `images/banner-${Date.now().toString(36)}.jpg`;
      preview.set(path, dataUrl); pending.set(path, dataUrl.split(',')[1]); bnImage = path; drawBnPrev();
    } catch (err) { toast('This picture could not be read. Try a JPG or PNG photo.', true); }
  });
  $('#bnNoPic').addEventListener('click', () => { bnImage = ''; drawBnPrev(); });
  bnForm.addEventListener('submit', async e => {
    e.preventDefault();
    const f = bnForm.elements, v = { top: f.top.value.trim(), big: f.big.value.trim(), text: f.text.value.trim(), goto: f.goto.value, until: f.until.value, image: bnImage };
    const next = clone(store); next.banner = v;
    await commitStore(next, 'Update banner', 'Banner saved.');
  });
  $('#bnReset').addEventListener('click', async () => {
    const next = clone(store); delete next.banner;
    await commitStore(next, 'Banner back to normal', 'The banner is back to normal.');
  });

  /* ---------- settings ---------- */
  const setD = $('#settings');
  $('#settingsBtn').addEventListener('click', () => {
    $('#setInfo').textContent = demo ? 'Demo mode. Not connected to a website.' : `Connected to github.com/${cfg.owner}/${cfg.repo}.`;
    $('#disconnectBtn').hidden = demo;
    $('#adminUrl').textContent = location.href.split('#')[0];
    $('#copyUrl').textContent = 'Copy';
    setD.showModal();
  });
  setD.addEventListener('click', e => { if (e.target.closest('[data-no]') || e.target === setD) setD.close(); });
  $('#copyUrl').addEventListener('click', e => {
    navigator.clipboard.writeText($('#adminUrl').textContent).then(() => { e.target.textContent = 'Copied'; }, () => { e.target.textContent = 'Select and copy'; });
  });
  $('#backupBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'shazain-mobiles-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  $('#disconnectBtn').addEventListener('click', async () => {
    setD.close();
    if (!(await ask('Disconnect this device?', 'You will need the secret key to connect again.', 'Disconnect'))) return;
    try { localStorage.removeItem(CFG_KEY); } catch (e) { /* ignore */ }
    cfg = null; showSetup();
  });

  window.addEventListener('beforeunload', e => { if ($('#busy').hidden === false) { e.preventDefault(); e.returnValue = ''; } });

  if (cfg && cfg.token) startApp(); else showSetup();
}
