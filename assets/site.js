{
  const { esc, money, CAT, CAT_PLURAL, specLine, specRows, waLink, orderText, media, CHAT_ICON, digits, dropdown } = SM;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ORDER = ['new', 'used', 'acc'];
  const HASH = { new: 'new', used: 'used', acc: 'accessories', fav: 'favourites' };
  const SUB = {
    new: 'Box packed, latest models.',
    used: 'Checked phones, condition and PTA status on every one.',
    acc: 'Chargers, covers, glass, earbuds and more.',
    fav: 'Phones you saved with the heart. Saved on this device only.'
  };
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5l-1.3-1.2C6 15.1 3 12.4 3 9.1 3 6.4 5.1 4.3 7.8 4.3c1.5 0 3 .7 4.2 1.9 1.2-1.2 2.7-1.9 4.2-1.9 2.7 0 4.8 2.1 4.8 4.8 0 3.3-3 6-7.7 10.2L12 20.5z"/></svg>';
  const GO = '<span class="go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8"/></svg></span>';

  let store = { shop: {}, items: [] };
  const st = { tab: 'all', q: '', brand: '', sort: 'new', offers: false };
  let favs = new Set();
  try { favs = new Set(JSON.parse(localStorage.getItem('sm_favs') || '[]')); } catch (e) { favs = new Set(); }
  let favIdx = 0;

  $$('.ic-wrap').forEach(e => { e.outerHTML = CHAT_ICON; });
  $('#yr').textContent = new Date().getFullYear();

  const pageUrl = () => location.href.split('#')[0];
  const itemUrl = it => pageUrl() + '#p-' + it.id;
  const buyHref = it => esc(waLink(store.shop, orderText(it, store.shop, itemUrl(it))));
  const heartBtn = it => `<button class="heart" data-fav="${esc(it.id)}" aria-pressed="${favs.has(it.id)}" aria-label="Save ${esc(it.name)}">${HEART}</button>`;

  /* ---------- drawn phones for the promo cards ---------- */
  const back = (cx, cy, w, rot, body, mod) => {
    const h = w * 2.05, x = cx - w / 2, y = cy - h / 2;
    return `<g transform="rotate(${rot} ${cx} ${cy})">
      <rect x="${x + 4}" y="${y + 8}" width="${w}" height="${h}" rx="${w * .17}" fill="#000" opacity=".08"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * .17}" fill="${body}"/>
      <rect x="${x + 1.5}" y="${y + 1.5}" width="${w - 3}" height="${h - 3}" rx="${w * .16}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
      <rect x="${x + w * .1}" y="${y + w * .1}" width="${w * .46}" height="${w * .52}" rx="${w * .13}" fill="${mod}"/>
      <circle cx="${x + w * .24}" cy="${y + w * .24}" r="${w * .085}" fill="#16161b"/>
      <circle cx="${x + w * .24}" cy="${y + w * .48}" r="${w * .085}" fill="#16161b"/>
      <circle cx="${x + w * .44}" cy="${y + w * .36}" r="${w * .04}" fill="#fff" opacity=".8"/></g>`;
  };
  const front = (cx, cy, w, rot, frame, acc) => {
    const h = w * 2.05, x = cx - w / 2, y = cy - h / 2, p = w * .06;
    return `<g transform="rotate(${rot} ${cx} ${cy})">
      <rect x="${x + 4}" y="${y + 8}" width="${w}" height="${h}" rx="${w * .17}" fill="#000" opacity=".08"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * .17}" fill="${frame}"/>
      <rect x="${x + p}" y="${y + p}" width="${w - 2 * p}" height="${h - 2 * p}" rx="${w * .12}" fill="#fff"/>
      <rect x="${cx - w * .14}" y="${y + p + 4}" width="${w * .28}" height="${w * .07}" rx="${w * .035}" fill="${frame}"/>
      <rect x="${x + w * .16}" y="${y + w * .3}" width="${w * .68}" height="${w * .62}" rx="${w * .1}" fill="${acc}"/>
      <rect x="${x + w * .16}" y="${y + w * 1.02}" width="${w * .5}" height="${w * .07}" rx="${w * .035}" fill="#1c1c21" opacity=".8"/>
      <rect x="${x + w * .16}" y="${y + w * 1.14}" width="${w * .34}" height="${w * .06}" rx="${w * .03}" fill="#1c1c21" opacity=".3"/>
      <rect x="${x + w * .16}" y="${y + w * 1.34}" width="${w * .68}" height="${w * .16}" rx="${w * .08}" fill="#1c9d50"/></g>`;
  };
  const ART = {
    mintL: `<svg class="art-l" viewBox="0 0 150 200" preserveAspectRatio="xMinYMax meet" aria-hidden="true">${back(70, 130, 74, -14, '#ff9f1c', '#ffc163')}</svg>`,
    mintR: `<svg class="art art-r" viewBox="0 0 150 200" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">${front(84, 128, 74, 12, '#1c1c21', '#bdf1cf')}</svg>`,
    yel: `<svg class="art" viewBox="0 0 260 200" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">${back(178, 118, 70, 14, '#2c2c34', '#4a4a55')}${front(110, 126, 72, -8, '#1c1c21', '#ffc94d')}</svg>`,
    lav: `<svg class="art" viewBox="0 0 260 200" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">${back(185, 116, 70, 12, '#6c4fc4', '#8e74e3')}${front(118, 124, 72, -6, '#2a1f4d', '#c4b0f5')}</svg>`,
    pink: `<svg class="art" viewBox="0 0 260 200" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
      <ellipse cx="150" cy="196" rx="100" ry="10" fill="#000" opacity=".06"/>
      <rect x="70" y="102" width="92" height="74" rx="30" fill="#fff"/><path d="M70 136h92" stroke="#e7b9cb" stroke-width="3"/>
      <circle cx="116" cy="158" r="4" fill="#1c9d50"/>
      <path d="M96 92c-14 0-18-20-6-26 10-5 22 2 20 14l-3 30" fill="#fff" stroke="#e7b9cb" stroke-width="3"/>
      <path d="M140 88c14 0 18-20 6-26-10-5-22 2-20 14l3 30" fill="#fff" stroke="#e7b9cb" stroke-width="3"/>
      <rect x="182" y="70" width="58" height="70" rx="14" fill="#1c1c21"/><rect x="196" y="56" width="8" height="16" rx="3" fill="#9a9aa5"/><rect x="218" y="56" width="8" height="16" rx="3" fill="#9a9aa5"/>
      <path d="M211 140c0 30 -10 44 -36 58" fill="none" stroke="#1c1c21" stroke-width="6" stroke-linecap="round"/></svg>`
  };

  /* ---------- shop details ---------- */
  function applyShop() {
    const s = store.shop;
    $$('[data-shop]').forEach(el => { const v = s[el.dataset.shop]; if (v) el.textContent = v; });
    const hi = 'Assalam o Alaikum ' + (s.name || '') + ', I have a question.';
    $$('[data-wa]').forEach(a => { a.href = waLink(s, hi); a.target = '_blank'; a.rel = 'noopener'; });
    const asks = {
      request: 'Assalam o Alaikum, I am looking for a phone that is not on your website. Model: ',
      price: 'Assalam o Alaikum, please tell me today\'s price for: '
    };
    $$('[data-ask]').forEach(a => { a.href = waLink(s, asks[a.dataset.ask]); });
    $('#callLink').href = 'tel:+' + digits(s.whatsapp);
    $('#hoursRow').hidden = !s.hours;
    const q = encodeURIComponent(s.address || 'Multan Mall Plaza, Multan');
    const dir = s.mapLink || 'https://www.google.com/maps/search/?api=1&query=' + q;
    $('#dirLink').href = dir; $('#mapFallback').href = dir;
    $('#map').src = 'https://maps.google.com/maps?q=' + q + '&z=16&output=embed';
    document.title = (s.name || 'Shazain Mobiles') + ', Multan';
  }

  const inCat = c => c === 'fav' ? store.items.filter(i => favs.has(i.id)) : store.items.filter(i => i.cat === c);
  const avail = c => inCat(c).filter(i => i.status !== 'sold');
  const newest = (a, b) => String(b.added || '').localeCompare(String(a.added || '')) || String(b.code).localeCompare(String(a.code));

  function fillBrands() {
    const brands = [...new Set(store.items.map(i => (i.brand || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    $('#brand').innerHTML = '<option value="">All brands</option>' + brands.map(b => `<option>${esc(b)}</option>`).join('');
    $('#brand').value = st.brand;
    dropdown($('#brand')).refresh();
    $('#bchips').innerHTML = ['', ...brands].map(b => `<button type="button" data-brand="${esc(b)}" class="${b === st.brand ? 'on' : ''}">${b ? esc(b) : 'All brands'}</button>`).join('');
  }
  function setBrand(b) {
    st.brand = b; $('#brand').value = b; dropdown($('#brand')).refresh();
    $$('#bchips button').forEach(x => x.classList.toggle('on', x.dataset.brand === b));
    render();
  }

  function filtered(cat) {
    const q = st.q.toLowerCase().trim();
    const list = inCat(cat).filter(i => {
      if (st.brand && i.brand !== st.brand) return false;
      if (st.offers && !(i.oldPrice > i.price)) return false;
      if (!q) return true;
      return [i.brand, i.name, i.storage, i.color, i.short, i.code].join(' ').toLowerCase().includes(q);
    });
    list.sort({ new: newest, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price }[st.sort]);
    return [...list.filter(i => i.status !== 'sold'), ...list.filter(i => i.status === 'sold')];
  }

  /* ---------- bento ---------- */
  function tile(it) {
    const label = it.oldPrice > it.price ? 'Avail offer' : '<span class="long">Buy on </span>WhatsApp';
    return `<div class="tile">${heartBtn(it)}
      <button class="shot" data-open="${esc(it.id)}" aria-label="See ${esc(it.name)}">${media(it)}</button>
      <div class="tl"><b>${esc(it.brand)} ${esc(it.name)}</b>${money(it.price)}</div>
      <a class="pill" href="${buyHref(it)}" target="_blank" rel="noopener">${CHAT_ICON}<span class="pt">${label}</span></a></div>`;
  }

  function favList() {
    const f = store.items.filter(i => favs.has(i.id));
    return f.length ? { title: 'Favourites', list: f } : { title: 'Just in', list: store.items.filter(i => i.status !== 'sold').sort(newest).slice(0, 6) };
  }
  function favCardInner() {
    const { title, list } = favList();
    if (!list.length) return '';
    favIdx = (favIdx + list.length) % list.length;
    const it = list[favIdx];
    return `<div class="favs-h"><span>${title}</span><div>
        <button data-fi="-1" aria-label="Previous">‹</button><button data-fi="1" aria-label="Next">›</button></div></div>
      <button class="favs-b" data-open="${esc(it.id)}" aria-label="See ${esc(it.name)}">
        <span class="im">${media(it)}</span><small><b>${esc(it.brand)} ${esc(it.name)}</b>${money(it.price)}</small></button>`;
  }

  function renderBento() {
    const show = st.tab === 'all' && !st.q && !st.brand && !st.offers;
    const el = $('#bento');
    el.hidden = !show;
    if (!show) return;
    const live = store.items.filter(i => i.status !== 'sold').sort(newest);
    const withImg = [...live.filter(i => i.images && i.images.length), ...live.filter(i => !(i.images && i.images.length))];
    const phones = withImg.filter(i => i.cat !== 'acc');
    const picks = [...new Set([...phones, ...withImg])].slice(0, 3);
    const save = Math.max(0, ...live.map(i => (i.oldPrice || 0) - (i.price || 0)));
    const n = c => avail(c).length;
    const full = picks.length >= 3;
    el.classList.toggle('lean', !full);
    if (!full) {
      el.innerHTML = `
      <div class="col l">
        <div class="promo p-mint">${ART.mintL}${ART.mintR}
          <h2>${save > 0 ? 'Save up to ' + money(save) : 'New &amp; used phones'}</h2>
          ${save > 0 ? '<button class="pill" data-offers>See offers</button>' : '<a class="pill" data-wa-hi href="#" target="_blank" rel="noopener">Ask on WhatsApp</a>'}
        </div>
        <button class="promo p-yel" data-go="used">${GO}${ART.yel}<h2>Used Phones</h2><p>Checked, with PTA status</p></button>
      </div>
      <div class="col r">
        <button class="promo p-lav" data-go="new">${GO}${ART.lav}<h2>New Phones</h2><p>Box packed, latest models</p></button>
        <button class="promo p-pink" data-go="acc">${GO}${ART.pink}<h2>Accessories</h2><p>Chargers, covers, earbuds</p></button>
      </div>`;
      const hi = el.querySelector('[data-wa-hi]');
      if (hi) hi.href = waLink(store.shop, 'Assalam o Alaikum ' + (store.shop.name || '') + ', which phones do you have available?');
      return;
    }
    el.innerHTML = `
      <div class="col l">
        <div class="promo p-mint">${ART.mintL}${ART.mintR}
          <h2>${save > 0 ? 'Save up to ' + money(save) : 'New &amp; used phones'}</h2>
          ${save > 0 ? '<button class="pill" data-offers>See offers</button>' : '<a class="pill" href="#new">Browse phones</a>'}
        </div>
        <button class="promo p-yel" data-go="used">${GO}${ART.yel}<h2>Used Phones</h2><p>Checked, with PTA status · ${n('used')} in stock</p></button>
        <div class="duo">${picks[2] ? tile(picks[2]) : ''}<div class="favs" id="favCard">${favCardInner()}</div></div>
      </div>
      <div class="col r">
        <div class="duo">${picks.slice(0, 2).map(tile).join('')}</div>
        <button class="promo p-lav" data-go="new">${GO}${ART.lav}<h2>New Phones</h2><p>Box packed, latest models · ${n('new')} in stock</p></button>
        <button class="promo p-pink" data-go="acc">${GO}${ART.pink}<h2>Accessories</h2><p>Chargers, covers, earbuds · ${n('acc')} in stock</p></button>
      </div>`;
  }

  /* ---------- shelves ---------- */
  function card(it) {
    const sold = it.status === 'sold';
    const chips = [
      it.cat === 'new' ? '<span class="chip new">New</span>' : it.cat === 'used' ? '<span class="chip used">Used</span>' : '',
      it.pta === 'approved' ? '<span class="chip pta">PTA</span>' : it.pta === 'non-pta' ? '<span class="chip npta">Non-PTA</span>' : '',
      it.oldPrice > it.price && !sold ? `<span class="chip off">Save ${money(it.oldPrice - it.price)}</span>` : '',
      sold ? '<span class="chip sold">Sold</span>' : ''
    ].join('');
    return `<article class="pc${sold ? ' sold' : ''}">
      <button class="shot" data-open="${esc(it.id)}" aria-label="See details of ${esc(it.name)}">${media(it)}</button>
      ${heartBtn(it)}
      <div class="pc-b">
        <span class="chips">${chips}</span>
        <span class="br">${esc(it.brand)}</span>
        <h3><button data-open="${esc(it.id)}">${esc(it.name)}</button></h3>
        <p class="sp">${esc(specLine({ ...it, pta: "" }))}</p>
        <div class="price"><b>${money(it.price)}</b>${it.oldPrice > it.price ? `<s>${money(it.oldPrice)}</s>` : ''}</div>
        <a class="pill" href="${buyHref(it)}" target="_blank" rel="noopener">${CHAT_ICON}<span class="pt">${sold ? 'Ask<span class="long"> for similar</span>' : '<span class="long">Buy on </span>WhatsApp'}</span></a>
      </div>
    </article>`;
  }

  function shelf(cat) {
    const list = filtered(cat);
    const title = cat === 'fav' ? 'Favourites' : CAT_PLURAL[cat];
    const ask = waLink(store.shop, 'Assalam o Alaikum, I am looking for ' + (st.q ? '"' + st.q + '"' : 'a phone') + '. Do you have it?');
    const body = list.length ? `<div class="grid">${list.map(card).join('')}</div>`
      : cat === 'fav' ? '<p class="empty">Nothing saved yet. Tap the heart on any phone to keep it here.</p>'
      : `<p class="empty">Nothing ${st.q || st.brand || st.offers ? 'matches' : 'listed'} here right now. <a href="${esc(ask)}" target="_blank" rel="noopener">Ask us on WhatsApp</a>, new stock comes in often.</p>`;
    return `<section class="shelf" id="${HASH[cat]}">
      <div class="shelf-h"><h2>${esc(title)}<sup>${list.length}</sup></h2><p>${SUB[cat]}</p></div>${body}</section>`;
  }

  function render() {
    renderBento();
    const cats = st.tab === 'all' ? ORDER : [st.tab];
    $('#list').innerHTML = (st.offers ? '<div class="offbar">Showing items on offer only <button data-clear-offers>Show all</button></div>' : '') + cats.map(shelf).join('');
    $$('[data-tab]').forEach(b => {
      const on = b.dataset.tab === st.tab;
      b.classList.toggle('on', on);
      if (b.getAttribute('role') === 'tab') b.setAttribute('aria-selected', String(on));
    });
    const shown = cats.reduce((n, c) => n + filtered(c).length, 0);
    $('#fCount').textContent = shown;
    updateFavCount();
  }

  function updateFavCount() {
    const n = store.items.filter(i => favs.has(i.id)).length;
    $('#favCount').textContent = n;
    $('#favBtn').classList.toggle('on', n > 0);
  }

  function toggleFav(id) {
    if (favs.has(id)) favs.delete(id); else favs.add(id);
    try { localStorage.setItem('sm_favs', JSON.stringify([...favs])); } catch (e) { /* storage off */ }
    $$(`[data-fav="${CSS.escape(id)}"]`).forEach(b => b.setAttribute('aria-pressed', String(favs.has(id))));
    updateFavCount();
    const fc = $('#favCard'); if (fc) fc.innerHTML = favCardInner();
    if (st.tab === 'fav') render();
  }

  function setTab(t, scroll = true) {
    st.tab = t; st.offers = false; render();
    try { history.replaceState(null, '', t === 'all' ? location.pathname + location.search : '#' + HASH[t]); } catch (e) { /* ignore */ }
    if (scroll) (t === 'all' ? $('#top') : $('.head')).scrollIntoView({ block: 'start' });
  }

  /* ---------- detail dialog ---------- */
  const dlg = $('#pd');
  function openItem(id) {
    const it = store.items.find(i => i.id === id);
    if (!it) return;
    const sold = it.status === 'sold';
    const imgs = it.images && it.images.length ? it.images : [null];
    const slides = imgs.map(src => `<div>${src ? `<img src="${esc(src)}" alt="${esc(it.brand + ' ' + it.name)}">` : media(it)}</div>`).join('');
    $('#pdBody').innerHTML = `
      <button class="x" data-close aria-label="Close">×</button>
      <div class="pd-gal"><div class="gal" id="gal">${slides}</div>
        ${imgs.length > 1 ? `<div class="gal-nav"><button data-g="-1" aria-label="Previous photo">‹</button><span id="galN">1 / ${imgs.length}</span><button data-g="1" aria-label="Next photo">›</button></div>` : ''}
      </div>
      <div class="pd-info">
        <p class="br">${esc(it.brand)} · ${esc(CAT[it.cat])}</p>
        <h2>${esc(it.name)}</h2>
        <div class="price"><b>${money(it.price)}</b>${it.oldPrice > it.price ? `<s>${money(it.oldPrice)}</s>` : ''}${sold ? '<span class="chip off" style="background:var(--red)">Sold</span>' : ''}</div>
        ${it.short ? `<p class="pd-desc"><b>${esc(it.short)}</b></p>` : ''}
        <dl class="pd-specs">${specRows(it).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
        ${it.desc ? `<p class="pd-desc">${esc(it.desc)}</p>` : ''}
        <div class="pd-acts">
          <a class="btn btn-wa${sold ? ' sold' : ''}" href="${buyHref(it)}" target="_blank" rel="noopener">${CHAT_ICON}${sold ? 'Ask for similar' : 'Buy on WhatsApp'}</a>
          ${heartBtn(it)}
          <button class="btn btn-white" id="copyLink" style="background:var(--card)">Copy link</button>
        </div>
        <p class="note">WhatsApp opens with this item's details already written. Just press send.</p>
      </div>`;
    if (!dlg.open) dlg.showModal();
    const gal = $('#gal');
    gal.addEventListener('scroll', () => {
      const el = $('#galN'); if (el) el.textContent = (Math.round(gal.scrollLeft / gal.clientWidth) + 1) + ' / ' + imgs.length;
    }, { passive: true });
    try { if (location.hash !== '#p-' + id) history.replaceState(null, '', '#p-' + id); } catch (e) { /* ignore */ }
  }
  dlg.addEventListener('click', e => {
    if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
    const g = e.target.closest('[data-g]');
    if (g) { const gal = $('#gal'); gal.scrollBy({ left: gal.clientWidth * +g.dataset.g, behavior: 'smooth' }); }
    if (e.target.id === 'copyLink') {
      const btn = e.target;
      navigator.clipboard.writeText(location.href).then(() => { btn.textContent = 'Link copied'; }, () => { btn.textContent = 'Copy failed'; });
    }
  });
  dlg.addEventListener('keydown', e => {
    const gal = $('#gal');
    if (gal && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) gal.scrollBy({ left: gal.clientWidth * (e.key === 'ArrowRight' ? 1 : -1), behavior: 'smooth' });
  });
  dlg.addEventListener('close', () => {
    try { if (location.hash.startsWith('#p-')) history.replaceState(null, '', st.tab === 'all' ? location.pathname + location.search : '#' + HASH[st.tab]); } catch (e) { /* ignore */ }
  });

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const fav = e.target.closest('[data-fav]');
    if (fav) { e.preventDefault(); toggleFav(fav.dataset.fav); return; }
    const o = e.target.closest('[data-open]');
    if (o) { e.preventDefault(); openItem(o.dataset.open); return; }
    const t = e.target.closest('[data-tab]');
    if (t) { setTab(t.dataset.tab); return; }
    const go = e.target.closest('[data-go]');
    if (go) { setTab(go.dataset.go); return; }
    const fi = e.target.closest('[data-fi]');
    if (fi) { favIdx += +fi.dataset.fi; $('#favCard').innerHTML = favCardInner(); return; }
    if (e.target.closest('[data-offers]')) { st.offers = true; st.tab = 'all'; render(); $('.head').scrollIntoView({ block: 'start' }); return; }
    if (e.target.closest('[data-clear-offers]')) { st.offers = false; render(); }
  });
  $('#favBtn').addEventListener('click', () => setTab('fav'));
  let t;
  $('#q').addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => { st.q = e.target.value; render(); }, 120); });
  $('#brand').addEventListener('change', e => setBrand(e.target.value));
  $('#sort').addEventListener('change', e => { st.sort = e.target.value; render(); });
  dropdown($('#brand')); dropdown($('#sort'));
  $('#bchips').addEventListener('click', e => { const b = e.target.closest('[data-brand]'); if (b) setBrand(b.dataset.brand); });

  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith('p-')) { openItem(h.slice(2)); return; }
    const cat = Object.keys(HASH).find(k => HASH[k] === h);
    if (cat) { st.tab = cat; st.offers = false; render(); requestAnimationFrame(() => $('.head').scrollIntoView({ block: 'start' })); }
  }
  window.addEventListener('hashchange', route);

  /* PTA tax & status check (official WEBOC + PTA SMS 8484) */
  const imeiIn = $('#imei'), ptaMsg = $('#ptaMsg'), smsBtn = $('#smsBtn');
  const cleanImei = () => imeiIn.value.replace(/\D/g, '');
  const luhn = d => { let s = 0; for (let i = 0; i < d.length; i++) { let n = +d[d.length - 1 - i]; if (i % 2) { n *= 2; if (n > 9) n -= 9; } s += n; } return s % 10 === 0; };
  const say = (t, c) => { ptaMsg.textContent = t; ptaMsg.className = 'pta-msg' + (c ? ' ' + c : ''); };
  imeiIn.addEventListener('input', () => {
    const d = cleanImei().slice(0, 15);
    if (imeiIn.value !== d) imeiIn.value = d;
    smsBtn.href = 'sms:8484' + (d ? '?body=' + d : '');
    if (!d) say('');
    else if (d.length < 15) say(d.length + ' of 15 digits');
    else say(luhn(d) ? 'Looks right. Now tap a button below.' : 'Please check the number, one digit may be wrong.', luhn(d) ? 'ok' : 'bad');
  });
  $('#webocBtn').addEventListener('click', e => {
    const d = cleanImei();
    if (d.length !== 15) { e.preventDefault(); say('Please type the full 15-digit IMEI first (dial *#06# to see it).', 'bad'); imeiIn.focus(); return; }
    try { navigator.clipboard.writeText(d).catch(() => {}); } catch (err) { /* clipboard not allowed */ }
    say('IMEI copied. On WEBOC, paste it in the box and tap Search.', 'ok');
  });
  smsBtn.addEventListener('click', e => {
    if (cleanImei().length !== 15) { e.preventDefault(); say('Please type the full 15-digit IMEI first (dial *#06# to see it).', 'bad'); imeiIn.focus(); }
  });
  $('#ptaForm').addEventListener('submit', e => { e.preventDefault(); $('#webocBtn').click(); });

  async function load() {
    try {
      const r = await fetch('data/store.json?v=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      store = await r.json();
      store.items = (store.items || []).filter(i => !i.hidden);
      store.shop = store.shop || {};
    } catch (err) {
      $('#list').innerHTML = '<p class="empty">Could not load the phone list. Please refresh the page.</p>';
      return;
    }
    applyShop(); fillBrands(); render(); route();
  }
  load();
}
