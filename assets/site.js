{
  const { esc, money, CAT, CAT_PLURAL, PTA, specRows, digits, waLink, orderText, media, CHAT_ICON } = SM;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ORDER = ['new', 'used', 'acc'];
  const CAT_HASH = { new: 'new', used: 'used', acc: 'accessories' };
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5l-1.3-1.2C6 15.1 3 12.4 3 9.1 3 6.4 5.1 4.3 7.8 4.3c1.5 0 3 .7 4.2 1.9 1.2-1.2 2.7-1.9 4.2-1.9 2.7 0 4.8 2.1 4.8 4.8 0 3.3-3 6-7.7 10.2L12 20.5z"/></svg>';
  const BAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>';
  const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9"/></svg>';
  const TRASH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13M10 11v6M14 11v6"/></svg>';

  let store = { shop: {}, items: [] };
  const st = { q: '', cat: '', brand: '', pta: '', sort: 'new', offers: false };
  let view = 'home';
  let rendered = false;

  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage off */ } };
  let favs = new Set(load('sm_favs', []));
  let bag = load('sm_bag', []); // [{id, qty}]

  $$('.ic-wrap').forEach(e => { e.outerHTML = CHAT_ICON; });
  $('#yr').textContent = new Date().getFullYear();

  const pageUrl = () => location.href.split('#')[0];
  const itemUrl = it => pageUrl() + '#p-' + it.id;
  const byId = id => store.items.find(i => i.id === id);
  const live = () => store.items.filter(i => i.status !== 'sold');
  const pct = it => it.oldPrice > it.price ? Math.round((it.oldPrice - it.price) / it.oldPrice * 100) : 0;
  const newest = (a, b) => String(b.added || '').localeCompare(String(a.added || '')) || String(b.code).localeCompare(String(a.code));

  let toastT;
  function toast(html) {
    const t = $('#toast'); t.innerHTML = html; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200);
  }

  /* ---------- drawn phones for the banner ---------- */
  const phone = (cx, cy, w, rot, body, mod, front) => {
    const h = w * 2.05, x = cx - w / 2, y = cy - h / 2;
    const inner = front
      ? `<rect x="${x + w * .06}" y="${y + w * .06}" width="${w * .88}" height="${h - w * .12}" rx="${w * .12}" fill="#fff"/>
         <rect x="${x + w * .16}" y="${y + w * .3}" width="${w * .68}" height="${w * .62}" rx="${w * .1}" fill="${mod}"/>
         <rect x="${x + w * .16}" y="${y + w * 1.02}" width="${w * .5}" height="${w * .07}" rx="${w * .035}" fill="#1B1B20" opacity=".75"/>
         <rect x="${x + w * .16}" y="${y + w * 1.14}" width="${w * .34}" height="${w * .06}" rx="${w * .03}" fill="#1B1B20" opacity=".3"/>
         <rect x="${x + w * .16}" y="${y + w * 1.34}" width="${w * .68}" height="${w * .16}" rx="${w * .08}" fill="#FF4B4B"/>`
      : `<rect x="${x + w * .1}" y="${y + w * .1}" width="${w * .46}" height="${w * .52}" rx="${w * .13}" fill="${mod}"/>
         <circle cx="${x + w * .24}" cy="${y + w * .24}" r="${w * .085}" fill="#1B1B20"/><circle cx="${x + w * .24}" cy="${y + w * .48}" r="${w * .085}" fill="#1B1B20"/>
         <circle cx="${x + w * .44}" cy="${y + w * .36}" r="${w * .04}" fill="#fff" opacity=".8"/>`;
    return `<g transform="rotate(${rot} ${cx} ${cy})"><rect x="${x + 5}" y="${y + 9}" width="${w}" height="${h}" rx="${w * .17}" fill="#7a1020" opacity=".12"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * .17}" fill="${body}"/>
      <rect x="${x + 1.5}" y="${y + 1.5}" width="${w - 3}" height="${h - 3}" rx="${w * .16}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>${inner}</g>`;
  };
  const BANNER_ART = `<svg class="art" viewBox="0 0 260 200" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    ${phone(190, 118, 72, 14, '#FF4B4B', '#FF8A8A', false)}${phone(118, 128, 74, -8, '#1B1B20', '#FFD1D7', true)}</svg>`;

  /* ---------- shop details ---------- */
  function applyShop() {
    const s = store.shop;
    $('#notice').textContent = s.notice || ''; $('#notice').hidden = !s.notice;
    $$('[data-shop]').forEach(el => { const v = s[el.dataset.shop]; if (v) el.textContent = v; });
    const hi = 'Assalam o Alaikum ' + (s.name || '') + ', I have a question.';
    $$('[data-wa]').forEach(a => { a.href = waLink(s, hi); a.target = '_blank'; a.rel = 'noopener'; });
    $('#hoursRow').hidden = !s.hours;
    const q = encodeURIComponent(s.address || 'Multan Mall Plaza, Multan');
    const dir = s.mapLink || 'https://www.google.com/maps/search/?api=1&query=' + q;
    $('#dirLink').href = dir; $('#mapFallback').href = dir;
    $('#map').dataset.src = 'https://maps.google.com/maps?q=' + q + '&z=16&output=embed';
    document.title = (s.name || 'Shazain Mobiles') + ', Multan';
  }

  /* ---------- favourites + bag ---------- */
  const heartBtn = it => `<button class="heart" data-fav="${esc(it.id)}" aria-pressed="${favs.has(it.id)}" aria-label="Save ${esc(it.name)}">${HEART}</button>`;
  function toggleFav(id) {
    if (favs.has(id)) favs.delete(id); else favs.add(id);
    save('sm_favs', [...favs]);
    $$(`[data-fav="${CSS.escape(id)}"]`).forEach(b => b.setAttribute('aria-pressed', String(favs.has(id))));
    counts();
    if (view === 'saved') renderSaved();
  }
  const bagQty = id => (bag.find(b => b.id === id) || {}).qty || 0;
  function addToBag(id, qty = 1) {
    const it = byId(id); if (!it || it.status === 'sold') return;
    const row = bag.find(b => b.id === id);
    if (row) row.qty += qty; else bag.push({ id, qty });
    save('sm_bag', bag); counts(); refreshBagBtns();
    toast('Added to bag <a href="#bag">View bag</a>');
  }
  function setQty(id, q) {
    const row = bag.find(b => b.id === id); if (!row) return;
    row.qty = Math.max(0, Math.min(20, q));
    if (!row.qty) bag = bag.filter(b => b.id !== id);
    save('sm_bag', bag); counts(); refreshBagBtns(); renderBag();
  }
  function refreshBagBtns() {
    $$('[data-add]').forEach(b => { const inb = bagQty(b.dataset.add) > 0; b.classList.toggle('in', inb); b.innerHTML = inb ? CHECK : BAG; b.setAttribute('aria-label', inb ? 'In your bag' : 'Add to bag'); });
  }
  function counts() {
    bag = bag.filter(b => byId(b.id) && byId(b.id).status !== 'sold');
    const n = bag.reduce((s, b) => s + b.qty, 0), f = store.items.filter(i => favs.has(i.id)).length;
    [['#bagCount', n], ['#bagCountTop', n], ['#favCount', f]].forEach(([s, v]) => { const e = $(s); e.textContent = v; e.hidden = !v; });
  }

  /* ---------- filtering ---------- */
  function filtered() {
    const q = st.q.toLowerCase().trim();
    const list = store.items.filter(i => {
      if (st.cat && i.cat !== st.cat) return false;
      if (st.brand && i.brand !== st.brand) return false;
      if (st.pta && i.pta !== st.pta) return false;
      if (st.offers && !(i.oldPrice > i.price && i.status !== 'sold')) return false;
      if (!q) return true;
      return [i.brand, i.name, i.storage, i.color, i.short, i.code, CAT[i.cat]].join(' ').toLowerCase().includes(q);
    });
    list.sort({ new: newest, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price }[st.sort]);
    return [...list.filter(i => i.status !== 'sold'), ...list.filter(i => i.status === 'sold')];
  }
  const brands = () => [...new Set(store.items.map(i => (i.brand || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const anyFilter = () => !!(st.cat || st.brand || st.pta || st.offers || st.q || st.sort !== 'new');

  /* ---------- pieces ---------- */
  function card(it) {
    const sold = it.status === 'sold';
    const tag = sold ? '<span class="tag soldtag">Sold</span>' : it.cat === 'new' ? '<span class="tag">New</span>' : it.cat === 'used' ? '<span class="tag used">Used</span>' : pct(it) ? `<span class="tag">-${pct(it)}%</span>` : '';
    const badge = it.pta === 'approved' ? '<span class="badge pta">PTA</span>' : it.pta === 'cpid' ? '<span class="badge cpid">CPID</span>' : it.pta === 'non-pta' ? '<span class="badge npta">Non-PTA</span>' : it.pta === 'jv' ? '<span class="badge jv">JV</span>' : '';
    const sub = [it.brand, it.cat !== 'acc' ? it.storage : (SM.ACC_TYPES[it.accType] || '')].filter(Boolean).join(' · ');
    const inb = bagQty(it.id) > 0;
    return `<article class="card-i${sold ? ' sold' : ''}">
      <div style="position:relative">
        <button class="pad" data-open="${esc(it.id)}" aria-label="See ${esc(it.name)}">${media(it)}${tag}</button>
        ${heartBtn(it)}
        ${sold ? '' : `<button class="bagbtn${inb ? ' in' : ''}" data-add="${esc(it.id)}" aria-label="${inb ? 'In your bag' : 'Add to bag'}">${inb ? CHECK : BAG}</button>`}
      </div>
      <div class="info">
        <div class="nmrow"><h3><button data-open="${esc(it.id)}">${esc(it.name)}</button></h3>${badge}</div>
        <span class="sub">${esc(sub)}</span>
        <div class="pr"><b>${money(it.price)}</b>${it.oldPrice > it.price ? `<s>${money(it.oldPrice)}</s>` : ''}</div>
      </div>
    </article>`;
  }
  const grid = list => `<div class="grid">${list.map(card).join('')}</div>`;
  const askLink = what => waLink(store.shop, 'Assalam o Alaikum, I am looking for ' + what + '. Do you have it?');

  function chipRow(el, includeBrands) {
    const opts = [['', 'All'], ...ORDER.map(c => [c, CAT_PLURAL[c]])];
    let html = opts.map(([v, l]) => `<button data-cat="${v}" class="${view === 'browse' && st.cat === v && !st.brand ? 'on' : ''}">${esc(l)}</button>`).join('');
    if (includeBrands) html += brands().map(b => `<button data-brandchip="${esc(b)}" class="${view === 'browse' && st.brand === b ? 'on' : ''}">${esc(b)}</button>`).join('');
    el.innerHTML = html;
  }

  /* ---------- views ---------- */
  /* Banner words come from the admin panel (Offer banner). Empty or finished offers go back to the normal words. */
  function drawBanner(maxOff) {
    const raw = store.banner || {}, d = new Date();
    const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const b = raw.until && raw.until < today ? {} : raw;
    const own = !!(b.top || b.text || b.big);
    const w = own ? [b.top, b.text, b.big] : maxOff ? ['Up to ' + maxOff + '% off', 'Our best prices on phones and accessories', 'Shazain Offer']
      : ['New & used phones', 'Prices listed. Order on WhatsApp.', 'Shazain Mobiles'];
    const el = $('#banner');
    ['.t1', '.t2', '.t3'].forEach((c, i) => { const x = $(c, el); x.textContent = w[i] || ''; x.hidden = !w[i]; });
    el.dataset.go = own && b.goto ? b.goto : !own && maxOff ? 'offers' : 'browse';
    const pic = $('#ownPic'), vid = $('#reel');
    pic.hidden = !b.image; if (b.image && pic.getAttribute('src') !== b.image) pic.src = b.image;
    vid.hidden = !!b.image; el.classList.toggle('has-own', !!b.image);
    if (b.image || matchMedia('(prefers-reduced-motion:reduce)').matches) vid.pause(); else { vid.muted = true; vid.play().catch(() => {}); }
  }

  function renderHome() {
    const lv = live();
    drawBanner(Math.max(0, ...lv.map(pct)));
    chipRow($('#cats'), true);

    const deals = lv.filter(pct).sort((a, b) => pct(b) - pct(a));
    const rowItems = deals.length ? deals : [...lv].sort(newest).slice(0, 10);
    $('#dealsWrap').hidden = !rowItems.length;
    $('#dealsTitle').textContent = deals.length ? 'Hot Deals' : 'Just Arrived';
    $('#dealsWrap .link').hidden = !deals.length;
    $('#deals').innerHTML = rowItems.map(it => `<button class="deal" data-open="${esc(it.id)}">
        <span class="pad">${media(it)}${pct(it) ? `<span class="off">-${pct(it)}%</span>` : `<span class="off">${it.cat === 'used' ? 'Used' : it.cat === 'new' ? 'New' : 'Accessory'}</span>`}</span>
        <span class="nm">${esc(it.name)}</span>
        <span class="row"><b>${money(it.price)}</b><small>${pct(it) ? 'Save ' + money(it.oldPrice - it.price) : esc(it.brand)}</small></span></button>`).join('');

    if (!store.items.length) {
      $('#homeList').innerHTML = `<p class="empty"><b>New stock is being added.</b> <a href="${esc(askLink('a phone'))}" target="_blank" rel="noopener">Ask us on WhatsApp</a> for today's phones and prices.</p>`;
      return;
    }
    $('#homeList').innerHTML = ORDER.map(c => {
      const list = store.items.filter(i => i.cat === c).sort(newest);
      const show = [...list.filter(i => i.status !== 'sold'), ...list.filter(i => i.status === 'sold')].slice(0, 8);
      const body = show.length ? grid(show) : `<p class="empty">No ${CAT_PLURAL[c].toLowerCase()} listed right now. <a href="${esc(askLink('a ' + CAT[c].toLowerCase()))}" target="_blank" rel="noopener">Ask us on WhatsApp</a>.</p>`;
      return `<section class="block"><div class="sh"><h2>${CAT_PLURAL[c]}</h2>${list.length ? `<a class="link" href="#${CAT_HASH[c]}">See all</a>` : ''}</div>${body}</section>`;
    }).join('');
  }

  function renderBrowse() {
    chipRow($('#cats2'), false);
    const t = st.offers ? 'Offers' : st.cat ? CAT_PLURAL[st.cat] : st.pta ? (st.pta === 'jv' ? 'JV iPhones' : PTA[st.pta] + ' phones') : st.brand ? st.brand : st.q ? 'Search results' : 'All products';
    $('#browseTitle').textContent = t;
    const pills = [];
    if (st.q) pills.push(['q', `“${st.q}” ×`]);
    if (st.brand) pills.push(['brand', st.brand + ' ×']);
    if (st.pta) pills.push(['pta', PTA[st.pta] + ' ×']);
    if (st.offers) pills.push(['offers', 'On offer ×']);
    if (st.sort !== 'new') pills.push(['sort', (st.sort === 'low' ? 'Price: low to high' : 'Price: high to low') + ' ×']);
    $('#activeF').innerHTML = pills.map(([k, l]) => `<button data-unset="${k}">${esc(l)}</button>`).join('');
    const list = filtered();
    $('#browseList').innerHTML = list.length ? grid(list)
      : `<p class="empty">Nothing matches right now. <a href="${esc(askLink(st.q ? '"' + st.q + '"' : 'a phone'))}" target="_blank" rel="noopener">Ask us on WhatsApp</a>, new stock comes in often.</p>`;
    $('#fDot').hidden = !(st.brand || st.pta || st.sort !== 'new' || st.offers);
  }

  function renderSaved() {
    const list = store.items.filter(i => favs.has(i.id));
    $('#savedList').innerHTML = list.length ? grid(list) : '<p class="empty">Nothing saved yet. Tap the ♡ on any phone to keep it here. Saved items stay on this phone only.</p>';
  }

  function renderBag() {
    const rows = bag.map(b => ({ ...b, it: byId(b.id) })).filter(r => r.it);
    if (!rows.length) {
      $('#bagList').innerHTML = '<p class="empty">Your bag is empty. Tap the red bag button on any phone or accessory to add it here, then send your whole order on WhatsApp in one go.</p>';
      return;
    }
    const total = rows.reduce((s, r) => s + r.qty * r.it.price, 0);
    $('#bagList').innerHTML = rows.map(({ it, qty }) => `<div class="bagrow">
        <button class="pad" data-open="${esc(it.id)}" aria-label="See ${esc(it.name)}">${media(it)}</button>
        <div><h3>${esc(it.name)}</h3><div class="sub">${esc([it.brand, it.storage, PTA[it.pta]].filter(Boolean).join(' · '))}</div>
          <div class="ctl"><div class="qty"><button data-q="${esc(it.id)}" data-d="-1" aria-label="One less">−</button><span>${qty}</span><button class="plus" data-q="${esc(it.id)}" data-d="1" aria-label="One more">+</button></div><b>${money(it.price * qty)}</b></div></div>
        <button class="del" data-q="${esc(it.id)}" data-d="-99" aria-label="Remove ${esc(it.name)}">${TRASH}</button></div>`).join('') +
      `<div class="sum"><div><span>Items</span><span>${rows.reduce((s, r) => s + r.qty, 0)}</span></div>
        <div class="tot"><span>Total</span><span>${money(total)}</span></div>
        <div class="muted small">We confirm stock and final price on WhatsApp before you pay.</div></div>
      <a class="btn btn-r checkout" id="checkout" href="${esc(waLink(store.shop, bagText(rows, total)))}" target="_blank" rel="noopener">${CHAT_ICON}${money(total)} | Order on WhatsApp</a>
      <p style="text-align:center;margin:12px 0 24px"><button class="link" id="clearBag">Clear bag</button></p>`;
  }
  function bagText(rows, total) {
    const s = store.shop;
    const lines = ['Assalam o Alaikum ' + (s.name || '') + ',', 'I want to order these from your website:', ''];
    rows.forEach(({ it, qty }, i) => {
      lines.push(`${i + 1}. *${[it.brand, it.name].filter(Boolean).join(' ')}* (${it.code})`);
      const d = [it.storage, it.color, PTA[it.pta], it.cat === 'used' && it.condition ? 'Condition ' + it.condition : ''].filter(Boolean).join(' · ');
      if (d) lines.push('   ' + d);
      lines.push(`   Qty ${qty} × ${money(it.price).replace('\u00a0', ' ')} = ${money(it.price * qty).replace('\u00a0', ' ')}`);
    });
    lines.push('', 'Total: ' + money(total).replace('\u00a0', ' '), 'Please confirm availability. Thank you.');
    return lines.join('\n');
  }

  function render() {
    rendered = true;
    counts();
    if (view === 'home') renderHome();
    if (view === 'browse') renderBrowse();
    if (view === 'saved') renderSaved();
    if (view === 'bag') renderBag();
    if (view === 'shop') { const m = $('#map'); if (!m.src && m.dataset.src) m.src = m.dataset.src; }
    $$('.view').forEach(v => { v.hidden = v.dataset.v !== view; });
    $$('.nav [data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === view));
    $('#fDot').hidden = !(st.brand || st.pta || st.sort !== 'new' || st.offers);
    $$('.quick button').forEach(b => {
      const on = view === 'browse' && !st.offers && (b.dataset.ptafilter ? st.pta === b.dataset.ptafilter : st.cat === b.dataset.cat);
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    });
  }

  function go(v, scroll = true) {
    view = v; render();
    if (scroll) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* ---------- product detail ---------- */
  const dlg = $('#pd');
  let pdQty = 1;
  function openItem(id) {
    const it = byId(id); if (!it) return;
    const sold = it.status === 'sold';
    pdQty = 1;
    const imgs = it.images && it.images.length ? it.images : [null];
    const slides = imgs.map(src => `<div>${src ? `<img src="${esc(src)}" alt="${esc(it.brand + ' ' + it.name)}">` : media(it)}</div>`).join('');
    const thumbs = imgs.length > 1 ? `<div class="thumbs">${imgs.map((s, i) => `<button data-th="${i}" class="${i ? '' : 'on'}" aria-label="Photo ${i + 1}"><img src="${esc(s)}" alt=""></button>`).join('')}</div>` : '';
    const chips = [
      it.cat === 'used' && it.condition ? `<span class="badge" style="background:var(--chip)">Condition ${esc(it.condition)}</span>` : '',
      it.pta === 'approved' ? '<span class="badge pta">PTA approved</span>' : it.pta === 'cpid' ? '<span class="badge cpid">CPID approved</span>' : it.pta === 'non-pta' ? '<span class="badge npta">Non-PTA</span>' : it.pta === 'jv' ? '<span class="badge jv">JV</span>' : '',
      sold ? '<span class="badge soldtag">Sold</span>' : ''
    ].join('');
    const text = [it.short, it.desc].filter(Boolean).join('\n');
    const buy = esc(waLink(store.shop, orderText(it, store.shop, itemUrl(it))));
    $('#pdBody').innerHTML = `<button class="pd-close" data-close aria-label="Close">×</button>
      <div class="pd-wrap">
        <div class="pd-media"><div class="pd-stage"><div class="gal" id="gal">${slides}</div>${heartBtn(it)}</div>${thumbs}</div>
        <div class="pd-info">
          <h2>${esc(it.name)}</h2>
          <div class="sub">${esc(it.brand)} · ${esc(CAT[it.cat])}</div>
          ${chips ? `<div class="pd-chips">${chips}</div>` : ''}
          <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap"><b style="font-size:26px">${money(it.price)}</b>${it.oldPrice > it.price ? `<s class="muted">${money(it.oldPrice)}</s><span class="badge npta">Save ${money(it.oldPrice - it.price)}</span>` : ''}</div>
          ${text ? `<h3>Description</h3><p class="desc${text.length > 140 ? ' clip' : ''}" id="desc">${esc(text)}</p>${text.length > 140 ? '<button class="more" id="more">Read more</button>' : ''}` : ''}
          <dl class="specs">${specRows(it).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
          ${sold
            ? `<div class="pd-bar"><a class="btn btn-r" href="${buy}" target="_blank" rel="noopener">${CHAT_ICON}Ask for similar on WhatsApp</a></div>`
            : `<div class="pd-bar"><div class="qty"><button data-pq="-1" aria-label="One less">−</button><span id="pdq">1</span><button class="plus" data-pq="1" aria-label="One more">+</button></div>
               <button class="btn btn-r" id="pdAdd" data-id="${esc(it.id)}">Add to Bag | <span id="pdTot">${money(it.price)}</span></button></div>
               <a class="btn btn-wa pd-alt" id="pdBuy" href="${buy}" target="_blank" rel="noopener">${CHAT_ICON}Buy now on WhatsApp</a>`}
          <p class="note">WhatsApp opens with this item's details already written. Just press send.</p>
        </div>
      </div>`;
    if (!dlg.open) dlg.showModal();
    const gal = $('#gal');
    gal.addEventListener('scroll', () => {
      const n = Math.round(gal.scrollLeft / gal.clientWidth);
      $$('[data-th]').forEach(b => b.classList.toggle('on', +b.dataset.th === n));
    }, { passive: true });
  }
  dlg.addEventListener('click', e => {
    if (e.target === dlg || e.target.closest('[data-close]')) { dlg.close(); return; }
    const th = e.target.closest('[data-th]');
    if (th) { const gal = $('#gal'); gal.scrollTo({ left: gal.clientWidth * +th.dataset.th, behavior: 'smooth' }); }
    const pq = e.target.closest('[data-pq]');
    if (pq) {
      pdQty = Math.max(1, Math.min(20, pdQty + +pq.dataset.pq));
      $('#pdq').textContent = pdQty;
      const it = byId($('#pdAdd').dataset.id);
      $('#pdTot').textContent = money(it.price * pdQty);
    }
    if (e.target.closest('#pdAdd')) { addToBag(e.target.closest('#pdAdd').dataset.id, pdQty); dlg.close(); }
    if (e.target.id === 'more') { $('#desc').classList.toggle('clip'); e.target.textContent = $('#desc').classList.contains('clip') ? 'Read more' : 'Show less'; }
  });
  dlg.addEventListener('close', () => { if (location.hash.startsWith('#p-')) history.back(); });

  /* ---------- filter sheet ---------- */
  const fs = $('#fsheet');
  let draft = {};
  function drawSheet() {
    const opt = (group, val, label) => `<button data-g="${group}" data-v="${esc(val)}" class="${draft[group] === val ? 'on' : ''}">${esc(label)}</button>`;
    $('#fCat').innerHTML = [['', 'All'], ...ORDER.map(c => [c, CAT_PLURAL[c]])].map(([v, l]) => opt('cat', v, l)).join('');
    $('#fBrand').innerHTML = [['', 'All brands'], ...brands().map(b => [b, b])].map(([v, l]) => opt('brand', v, l)).join('');
    $('#fPta').innerHTML = [['', 'Any'], ['approved', 'PTA approved'], ['cpid', 'CPID approved'], ['non-pta', 'Non-PTA'], ['jv', 'JV']].map(([v, l]) => opt('pta', v, l)).join('');
    $('#fSort').innerHTML = [['new', 'Newest'], ['low', 'Price: low to high'], ['high', 'Price: high to low']].map(([v, l]) => opt('sort', v, l)).join('');
  }
  $('#filterBtn').addEventListener('click', () => { draft = { cat: st.cat, brand: st.brand, pta: st.pta, sort: st.sort }; drawSheet(); fs.showModal(); });
  fs.addEventListener('click', e => {
    if (e.target === fs || e.target.closest('[data-close]')) { fs.close(); return; }
    const b = e.target.closest('[data-g]');
    if (b) { draft[b.dataset.g] = b.dataset.v; drawSheet(); }
  });
  $('#fReset').addEventListener('click', () => { draft = { cat: '', brand: '', pta: '', sort: 'new' }; drawSheet(); });
  $('#fApply').addEventListener('click', () => {
    Object.assign(st, draft, { offers: false }); fs.close();
    setHash(st.cat ? CAT_HASH[st.cat] : 'browse');
  });

  /* ---------- events ---------- */
  function setHash(h) { if (location.hash === '#' + h) route(); else location.hash = h; }
  document.addEventListener('click', e => {
    const fav = e.target.closest('[data-fav]');
    if (fav) { e.preventDefault(); toggleFav(fav.dataset.fav); return; }
    const add = e.target.closest('[data-add]');
    if (add) { e.preventDefault(); if (bagQty(add.dataset.add)) setHash('bag'); else addToBag(add.dataset.add); return; }
    const o = e.target.closest('[data-open]');
    if (o) { e.preventDefault(); if (dlg.open) dlg.close(); setTimeout(() => { location.hash = 'p-' + o.dataset.open; }, dlg.open ? 60 : 0); return; }
    const q = e.target.closest('[data-q]');
    if (q) { setQty(q.dataset.q, bagQty(q.dataset.q) + +q.dataset.d); return; }
    const go2 = e.target.closest('#banner');
    if (go2) {
      const g = go2.dataset.go; Object.assign(st, { cat: '', brand: '', pta: '', offers: false, q: '' }); $('#q').value = '';
      if (g === 'offers') { st.offers = true; setHash('browse'); }
      else if (CAT_HASH[g]) { st.cat = g; setHash(CAT_HASH[g]); }
      else if (g.startsWith('pta:')) { st.pta = g.slice(4); setHash('browse'); }
      else setHash('browse');
      return;
    }
    const lg = e.target.closest('.logo .wm');
    if (lg) { lg.classList.remove('anim'); void lg.offsetWidth; lg.classList.add('anim'); }
    if (e.target.closest('[data-offers]')) { Object.assign(st, { cat: '', brand: '', pta: '', offers: true, q: '' }); $('#q').value = ''; setHash('browse'); return; }
    const c = e.target.closest('[data-cat]');
    if (c && c.closest('.quick')) { st.pta = ''; st.q = ''; $('#q').value = ''; }
    if (c) { Object.assign(st, { cat: c.dataset.cat, brand: '', offers: false }); setHash(c.dataset.cat ? CAT_HASH[c.dataset.cat] : 'browse'); return; }
    const pf = e.target.closest('[data-ptafilter]');
    if (pf) { Object.assign(st, { pta: pf.dataset.ptafilter, cat: '', brand: '', offers: false, q: '' }); $('#q').value = ''; setHash('browse'); return; }
    const bc = e.target.closest('[data-brandchip]');
    if (bc) { Object.assign(st, { brand: bc.dataset.brandchip, cat: '', offers: false }); setHash('browse'); return; }
    const un = e.target.closest('[data-unset]');
    if (un) { const k = un.dataset.unset; if (k === 'q') { st.q = ''; $('#q').value = ''; } else if (k === 'sort') st.sort = 'new'; else if (k === 'offers') st.offers = false; else st[k] = ''; render(); return; }
    const v = e.target.closest('[data-view]');
    if (v) { e.preventDefault(); if (v.dataset.view === 'browse' && v.closest('.nav')) Object.assign(st, { cat: '', brand: '', pta: '', offers: false }); setHash(v.dataset.view); return; }
    if (e.target.id === 'clearBag') { bag = []; save('sm_bag', bag); render(); return; }
    if (e.target.closest('[data-goto-pta]')) { e.preventDefault(); setHash('pta'); }
  });

  let t;
  $('#q').addEventListener('input', e => {
    clearTimeout(t);
    t = setTimeout(() => {
      st.q = e.target.value;
      if (st.q.trim() && view !== 'browse') { Object.assign(st, { cat: '', offers: false }); setHash('browse'); } else render();
    }, 150);
  });
  $('#q').addEventListener('keydown', e => { if (e.key === 'Enter') { st.q = e.target.value; if (view !== 'browse') setHash('browse'); else render(); e.target.blur(); } });

  /* voice search (Chrome on Android and desktop) */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    const mic = $('#micBtn'); mic.hidden = false;
    mic.addEventListener('click', () => {
      try {
        const r = new SR(); r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 1;
        mic.classList.add('on');
        r.onresult = ev => { const txt = ev.results[0][0].transcript.replace(/\.$/, ''); $('#q').value = txt; $('#q').dispatchEvent(new Event('input')); };
        r.onend = () => mic.classList.remove('on');
        r.onerror = () => { mic.classList.remove('on'); toast('Voice search did not work. Please type instead.'); };
        r.start();
      } catch (err) { mic.classList.remove('on'); }
    });
  }


  /* ---------- routing ---------- */
  const VIEWS = ['home', 'browse', 'saved', 'bag', 'shop'];
  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith('p-')) { if (!rendered) render(); openItem(h.slice(2)); return; }
    if (dlg.open) dlg.close();
    const cat = Object.keys(CAT_HASH).find(k => CAT_HASH[k] === h);
    if (cat) { Object.assign(st, { cat, brand: st.brand && store.items.some(i => i.cat === cat && i.brand === st.brand) ? st.brand : '', offers: false }); go('browse'); return; }
    if (h === 'offers') { st.offers = true; go('browse'); return; }
    if (h === 'pta' || h === 'visit') { go('shop', false); requestAnimationFrame(() => { const el = document.getElementById(h); el && el.scrollIntoView({ block: 'start' }); }); return; }
    go(VIEWS.includes(h) ? h : 'home');
  }
  window.addEventListener('hashchange', route);

  async function start() {
    try {
      const r = await fetch('data/store.json?v=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      store = await r.json();
      store.items = (store.items || []).filter(i => !i.hidden);
      store.shop = store.shop || {};
    } catch (err) {
      $('#homeList').innerHTML = '<p class="empty">Could not load the phone list. Please refresh the page.</p>';
      return;
    }
    applyShop();
    if (location.hash.startsWith('#p-')) { const h = location.hash; history.replaceState(null, '', '#home'); go('home', false); location.hash = h.slice(1); return; }
    route();
  }
  start();
}
{ const dev = document.querySelector('.foot .dev');
  if (dev && 'IntersectionObserver' in window) { dev.classList.add('wait'); new IntersectionObserver(e => dev.classList.toggle('wait', !e[e.length - 1].isIntersecting), { threshold: .35 }).observe(dev); } }
