/* Shared helpers for the shop page and the admin panel */
window.SM = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const money = n => 'Rs ' + Math.round(Number(n) || 0).toLocaleString('en-US');

  const CAT = { new: 'New phone', used: 'Used phone', acc: 'Accessory' };
  const CAT_PLURAL = { new: 'New phones', used: 'Used phones', acc: 'Accessories' };
  const PTA = { approved: 'PTA approved', cpid: 'CPID approved', 'non-pta': 'Non-PTA', jv: 'JV' };
  const ACC_TYPES = {
    charger: 'Charger', cable: 'Cable', powerbank: 'Power bank', earbuds: 'Earbuds / headphones',
    case: 'Cover / case', glass: 'Screen protector', watch: 'Smart watch', other: 'Other'
  };

  /* Short spec line shown on cards */
  const specLine = it => {
    const p = [];
    if (it.cat !== 'acc') {
      if (it.storage) p.push(it.storage);
      if (it.cat === 'used' && it.condition) p.push('Condition ' + it.condition);
      if (PTA[it.pta]) p.push(PTA[it.pta]);
    } else if (ACC_TYPES[it.accType]) p.push(ACC_TYPES[it.accType]);
    return p.join(' · ');
  };

  /* Full spec rows for the detail view */
  const specRows = it => {
    const r = [['Type', CAT[it.cat] || ''], ['Brand', it.brand]];
    if (it.cat !== 'acc') {
      r.push(['RAM / Storage', it.storage], ['Colour', it.color], ['PTA status', PTA[it.pta] || '']);
      if (it.cat === 'used') r.push(['Condition', it.condition], ['Battery health', it.battery], ['Comes with', it.box]);
      if (it.cat === 'new') r.push(['Warranty', it.warranty]);
    } else r.push(['Category', ACC_TYPES[it.accType] || '']);
    r.push(['Item code', it.code]);
    return r.filter(([, v]) => v);
  };

  const digits = s => String(s || '').replace(/\D/g, '');

  const waLink = (shop, text) =>
    'https://wa.me/' + digits(shop.whatsapp) + (text ? '?text=' + encodeURIComponent(text) : '');

  const orderText = (it, shop, url) => {
    const sold = it.status === 'sold';
    const lines = [
      'Assalam o Alaikum ' + (shop.name || '') + ',',
      sold ? 'I saw this on your website. Is it still available, or do you have something similar?'
           : 'I want to buy this. I selected it on your website:',
      '',
      '*' + [it.brand, it.name].filter(Boolean).join(' ') + '*',
      'Type: ' + (CAT[it.cat] || '')
    ];
    if (it.cat !== 'acc') {
      if (it.storage) lines.push('RAM / Storage: ' + it.storage);
      if (it.color) lines.push('Colour: ' + it.color);
      if (PTA[it.pta]) lines.push('PTA: ' + PTA[it.pta]);
      if (it.cat === 'used') {
        if (it.condition) lines.push('Condition: ' + it.condition);
        if (it.battery) lines.push('Battery health: ' + it.battery);
      }
    }
    lines.push('Price: ' + money(it.price).replace(' ', ' '), 'Item code: ' + it.code);
    if (url) lines.push('Link: ' + url);
    lines.push('', sold ? 'Thank you.' : 'Is it available?');
    return lines.join('\n');
  };

  /* Drawn placeholders when an item has no photo yet */
  const TONES = [['#20263f', '#3a4266'], ['#d9dce4', '#f1f2f6'], ['#2b3f8f', '#4a63c9'], ['#6c2632', '#9a3e4c'], ['#e9e2d4', '#f7f2e8'], ['#33363b', '#5a5e66']];
  const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

  const phoneArt = it => {
    const [a, b] = TONES[hash(it.id || it.name) % TONES.length];
    const light = a.startsWith('#d') || a.startsWith('#e');
    const txt = light ? '#2a2f3d' : '#ffffff';
    return `<svg class="ph" viewBox="0 0 200 200" aria-hidden="true">
      <ellipse cx="100" cy="184" rx="52" ry="7" fill="#0f1430" opacity=".12"/>
      <rect x="58" y="14" width="84" height="166" rx="16" fill="${a}"/>
      <rect x="58" y="14" width="84" height="166" rx="16" fill="none" stroke="${b}" stroke-width="2"/>
      <rect x="66" y="24" width="36" height="40" rx="10" fill="${b}"/>
      <circle cx="78" cy="36" r="7" fill="#0f1430" opacity=".85"/><circle cx="78" cy="53" r="7" fill="#0f1430" opacity=".85"/>
      <circle cx="93" cy="44" r="3" fill="#fff" opacity=".6"/>
      <text x="100" y="140" text-anchor="middle" font-size="11" font-weight="700" fill="${txt}" opacity=".75" font-family="Outfit,Arial,sans-serif">${esc((it.brand || '').slice(0, 12))}</text>
    </svg>`;
  };

  const ACC_ICON = {
    charger: '<rect x="70" y="70" width="60" height="70" rx="12"/><path d="M88 70V48M112 70V48M100 140v24"/>',
    cable: '<path d="M60 150c0-40 80-30 80-70V56"/><rect x="128" y="34" width="24" height="26" rx="5"/><rect x="48" y="146" width="24" height="26" rx="5"/>',
    powerbank: '<rect x="62" y="44" width="76" height="120" rx="14"/><path d="M104 78l-14 24h20l-14 24"/>',
    earbuds: '<path d="M72 70a18 18 0 1 1 0 36v38"/><path d="M128 70a18 18 0 1 0 0 36v38"/>',
    case: '<rect x="62" y="30" width="76" height="144" rx="16"/><rect x="72" y="40" width="26" height="30" rx="7"/>',
    glass: '<rect x="62" y="30" width="76" height="144" rx="14"/><path d="M80 60l30-18M80 90l46-28"/>',
    watch: '<rect x="70" y="66" width="60" height="70" rx="16"/><path d="M80 66V36h40v30M80 136v30h40v-30"/>',
    other: '<rect x="56" y="62" width="88" height="80" rx="12"/><path d="M56 88h88M100 62v80"/>'
  };
  const accArt = it => `<svg class="ph acc" viewBox="0 0 200 200" aria-hidden="true">
      <ellipse cx="100" cy="184" rx="48" ry="6" fill="#0f1430" opacity=".1"/>
      <g fill="none" stroke="#FF4B4B" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${ACC_ICON[it.accType] || ACC_ICON.other}</g>
    </svg>`;

  /* Image for an item; resolve() lets the admin swap in photos not yet uploaded */
  const media = (it, resolve = p => p, cls = '') => {
    const src = it.images && it.images[0];
    if (src) return `<img class="${cls}" src="${esc(resolve(src))}" alt="${esc(it.brand + ' ' + it.name)}" loading="lazy">`;
    return it.cat === 'acc' ? accArt(it) : phoneArt(it);
  };

  const CHAT_ICON = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3C6.8 3 2.7 6.6 2.7 11.1c0 2.4 1.1 4.5 3 6l-.9 3.9 4.3-2.2c.9.3 1.9.4 2.9.4 5.2 0 9.3-3.6 9.3-8.1S17.2 3 12 3z"/><g style="fill:var(--dot,#1fa855)"><circle cx="8" cy="11.2" r="1.3"/><circle cx="12" cy="11.2" r="1.3"/><circle cx="16" cy="11.2" r="1.3"/></g></svg>';

  /* Modern dropdown that replaces the browser's plain <select> menu.
     The real <select> stays in the page (hidden) and keeps the value. */
  const dropdown = sel => {
    if (sel._dd) { sel._dd.refresh(); return sel._dd; }
    const wrap = document.createElement('div');
    wrap.className = 'dd';
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(sel);
    sel.classList.add('dd-native'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'dd-btn';
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    const lab = sel.getAttribute('aria-label') || (sel.closest('label') && sel.closest('label').firstChild.textContent.trim()) || '';
    if (lab) btn.setAttribute('aria-label', lab);
    const back = document.createElement('div'); back.className = 'dd-back'; back.hidden = true;
    const list = document.createElement('div'); list.className = 'dd-list'; list.setAttribute('role', 'listbox'); list.hidden = true;
    wrap.append(btn, back, list);
    const TICK = '<svg class="dd-k" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    const label = () => {
      const o = sel.options[sel.selectedIndex];
      btn.innerHTML = `<span class="dd-v">${esc(o ? o.textContent : '')}</span><svg class="dd-c" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg>`;
      wrap.classList.toggle('dd-empty', !sel.value);
    };
    const build = () => {
      list.innerHTML = (lab ? `<div class="dd-h">${esc(lab)}</div>` : '') + [...sel.options].map((o, i) =>
        `<button type="button" role="option" class="dd-o" data-i="${i}" aria-selected="${i === sel.selectedIndex}">${esc(o.textContent)}${TICK}</button>`).join('');
    };
    const sheet = () => window.innerWidth <= 600;
    const place = () => {
      list.classList.toggle('dd-sheet', sheet());
      if (sheet()) { list.style.cssText = ''; return; }
      const b = btn.getBoundingClientRect();
      const w = Math.max(b.width, 210);
      const h = Math.min(list.scrollHeight, 340);
      let top = b.bottom + 8;
      if (top + h > window.innerHeight - 8 && b.top > h + 16) top = b.top - h - 8;
      const left = Math.max(8, Math.min(b.left, window.innerWidth - w - 8));
      list.style.cssText = `top:${top}px;left:${left}px;width:${w}px`;
    };
    const onScroll = e => { if (!list.contains(e.target)) close(); };
    const outside = e => { if (!wrap.contains(e.target)) close(); };
    function open() {
      document.querySelectorAll('.dd.open select').forEach(s => s !== sel && s._dd && s._dd.close());
      build(); list.hidden = false; back.hidden = !sheet();
      btn.setAttribute('aria-expanded', 'true'); wrap.classList.add('open');
      place();
      const cur = list.querySelector('[aria-selected=true]') || list.querySelector('.dd-o');
      if (cur) { cur.focus({ preventScroll: true }); cur.scrollIntoView({ block: 'nearest' }); }
      document.addEventListener('pointerdown', outside, true);
      window.addEventListener('scroll', onScroll, true);
      window.addEventListener('resize', close);
    }
    function close(focus) {
      if (list.hidden) return;
      list.hidden = true; back.hidden = true;
      btn.setAttribute('aria-expanded', 'false'); wrap.classList.remove('open');
      document.removeEventListener('pointerdown', outside, true);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', close);
      if (focus === true) btn.focus();
    }
    const pick = i => {
      if (sel.selectedIndex !== i) { sel.selectedIndex = i; sel.dispatchEvent(new Event('change', { bubbles: true })); }
      label(); close(true);
    };
    btn.addEventListener('click', () => (list.hidden ? open() : close()));
    btn.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); } });
    back.addEventListener('click', () => close());
    list.addEventListener('click', e => { const o = e.target.closest('.dd-o'); if (o) pick(+o.dataset.i); });
    list.addEventListener('keydown', e => {
      const items = [...list.querySelectorAll('.dd-o')];
      const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); (items[i + 1] || items[i]).focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); (items[i - 1] || items[0]).focus(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
      else if (e.key === 'Tab') close();
    });
    sel.addEventListener('change', label);
    label();
    sel._dd = { refresh: label, close };
    return sel._dd;
  };

  return { esc, money, CAT, CAT_PLURAL, PTA, ACC_TYPES, specLine, specRows, digits, waLink, orderText, media, CHAT_ICON, dropdown };
})();
