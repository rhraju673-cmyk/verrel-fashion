/* Maison Verrel — cart, wishlist, drawer, fly-to-bag. */
(function () {
  'use strict';
  const MV = window.MV;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  MV.$ = $; MV.$$ = $$;

  const unit = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u')) || 1;
  MV.unit = unit;

  /* ---------- scroll lock (shared by every overlay) ---------- */
  let locks = 0;
  MV.lock = () => { if (locks++ === 0) { document.documentElement.classList.add('locked'); MV.lenis && MV.lenis.stop(); } };
  MV.unlock = () => { if (locks > 0 && --locks === 0) { document.documentElement.classList.remove('locked'); MV.lenis && MV.lenis.start(); } };

  /* ---------- paint a crop of a garment sheet ---------- */
  MV.paintFace = (el, view, k, s) => {
    const [y, h, hookX] = MV.CROP[view][k];
    el.style.width = 340 * s + 'px';
    el.style.height = (h + 6) * s + 'px';
    el.style.left = -170 * s + 'px';
    el.style.backgroundImage = 'url("' + MV.SHEET[view] + '")';
    el.style.backgroundSize = 1360 * s + 'px auto';
    el.style.backgroundPosition = -(hookX - 170) * s + 'px ' + -y * s + 'px';
    el.style.backgroundRepeat = 'no-repeat';
    return (h + 6) * s;
  };
  /* a crop fitted and centred inside a w×h box */
  MV.fitFace = (box, view, k, w, h) => {
    const c = MV.CROP[view][k];
    const s = Math.min(w / 340, h / (c[1] + 6));
    const f = document.createElement('div');
    f.className = 'fit-face';
    const fh = MV.paintFace(f, view, k, s);
    f.style.position = 'absolute';
    f.style.left = (w - 340 * s) / 2 + 'px';
    f.style.top = (h - fh) / 2 + 'px';
    box.appendChild(f);
  };

  /* ---------- state ---------- */
  const CART_KEY = 'mv-cart-v1', WISH_KEY = 'mv-wish-v1';
  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  const DEFAULT_CART = [
    { type: 'rail', k: 3, size: 'M', qty: 1 },
    { type: 'rail', k: 4, size: 'S', qty: 1 },
    { type: 'rail', k: 1, size: 'M', qty: 1 }
  ];
  let cart = read(CART_KEY, null);
  if (!Array.isArray(cart)) cart = DEFAULT_CART.slice();
  cart = cart.filter((it) => it && (it.type === 'rail' ? MV.CROP.side[it.k] : MV.productById(it.pid)));
  let wish = read(WISH_KEY, []);
  if (!Array.isArray(wish)) wish = [];

  const keyOf = (it) => [it.type, it.type === 'rail' ? it.k : it.pid, it.size, it.color || ''].join('|');
  const itemInfo = (it) => {
    if (it.type === 'rail') return { name: MV.GARMENT_NAMES[it.k], price: MV.RAIL_PRICE };
    const p = MV.productById(it.pid);
    return { name: p.name, price: p.price, p };
  };
  MV.itemInfo = itemInfo;
  MV.cartItems = () => cart.slice();
  MV.cartCount = () => cart.reduce((a, it) => a + it.qty, 0);
  MV.cartTotal = () => cart.reduce((a, it) => a + it.qty * itemInfo(it).price, 0);

  /* ---------- drawer ---------- */
  const drawer = $('.drawer');
  const list = $('.d-list');

  function thumb(it, w, h) {
    const box = document.createElement('div');
    box.className = 'd-thumb';
    if (it.type === 'rail') {
      box.classList.add('rail');
      MV.fitFace(box, 'front', it.k, w, h);
    } else {
      const p = MV.productById(it.pid);
      const col = p.colors.find((c) => c.n === it.color);
      const im = p.images[col && col.img != null ? col.img : 0];
      const img = document.createElement('img');
      img.src = MV.img(im.id, 240);
      img.alt = im.alt;
      img.loading = 'lazy';
      box.appendChild(img);
    }
    return box;
  }
  MV.thumb = thumb;

  function rowEl(it, isNew) {
    const info = itemInfo(it);
    const u = unit();
    const row = document.createElement('div');
    row.className = 'd-row' + (isNew ? ' is-new' : '');
    row.dataset.key = keyOf(it);
    row.appendChild(thumb(it, 76 * u, 96 * u));
    const mid = document.createElement('div');
    mid.className = 'd-mid';
    mid.innerHTML =
      '<div class="d-name"></div><div class="d-sub"></div>' +
      '<div class="d-ctl"><div class="stepper"><button type="button" data-d="-1" aria-label="Decrease quantity">−</button>' +
      '<span class="d-qty"></span><button type="button" data-d="1" aria-label="Increase quantity">+</button></div>' +
      '<button type="button" class="d-trash" aria-label="Remove"><svg viewBox="0 0 20 20"><path d="M3.5 5.5h13M8 5.5V3.8h4v1.7M5.2 5.5l.9 11h7.8l.9-11M8.4 8.6v5.2M11.6 8.6v5.2"/></svg></button></div>';
    mid.querySelector('.d-name').textContent = info.name;
    mid.querySelector('.d-sub').innerHTML = '';
    const sub = mid.querySelector('.d-sub');
    sub.append('Size ' + it.size + (it.color ? ' · ' + it.color : ''), document.createElement('br'), MV.money(info.price));
    mid.querySelector('.d-qty').textContent = it.qty;
    row.appendChild(mid);
    const tot = document.createElement('div');
    tot.className = 'd-line';
    tot.textContent = MV.money(info.price * it.qty);
    row.appendChild(tot);
    return row;
  }

  function renderCart(newKey) {
    list.innerHTML = '';
    cart.forEach((it) => list.appendChild(rowEl(it, keyOf(it) === newKey)));
    const n = MV.cartCount();
    $$('[data-badge]').forEach((b) => (b.textContent = n));
    $$('[data-chip]').forEach((b) => (b.textContent = n));
    $$('[data-total]').forEach((b) => (b.textContent = MV.money(MV.cartTotal())));
    drawer.classList.toggle('empty', cart.length === 0);
    write(CART_KEY, cart);
    document.dispatchEvent(new CustomEvent('mv:cart'));
  }
  MV.renderCart = renderCart;

  list.addEventListener('click', (e) => {
    const row = e.target.closest('.d-row');
    if (!row) return;
    const i = cart.findIndex((it) => keyOf(it) === row.dataset.key);
    if (i < 0) return;
    const step = e.target.closest('[data-d]');
    if (step) {
      cart[i].qty = Math.max(1, Math.min(9, cart[i].qty + +step.dataset.d));
      renderCart();
    } else if (e.target.closest('.d-trash')) {
      const done = () => { cart.splice(i, 1); renderCart(); };
      if (MV.reduced()) return done();
      row.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(30px)' }], { duration: 280, easing: 'ease-in' }).onfinish = done;
    }
  });

  MV.addToCart = (it) => {
    const item = Object.assign({ qty: 1 }, it);
    const k = keyOf(item);
    const i = cart.findIndex((c) => keyOf(c) === k);
    if (i >= 0) { item.qty = Math.min(9, cart[i].qty + item.qty); cart.splice(i, 1); }
    cart.unshift(item);
    renderCart(k);
  };
  MV.clearCart = () => { cart = []; renderCart(); };

  /* open / close */
  const scrim = $('[data-scrim]');
  MV.cartOpen = false;
  MV.openCart = () => {
    if (MV.cartOpen) return;
    MV.cartOpen = true;
    const desktopTop = !MV.isPhone() && window.scrollY < 8;
    document.body.classList.add('cart-open');
    document.body.classList.toggle('cart-dim', !desktopTop);
    drawer.setAttribute('aria-hidden', 'false');
    MV.lock();
    setTimeout(() => $('.d-close').focus({ preventScroll: true }), 50);
  };
  MV.closeCart = () => {
    if (!MV.cartOpen) return;
    MV.cartOpen = false;
    document.body.classList.remove('cart-open');
    drawer.setAttribute('aria-hidden', 'true');
    MV.unlock();
  };
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-cart]')) { e.preventDefault(); MV.cartOpen ? MV.closeCart() : MV.openCart(); }
    if (e.target.closest('[data-close-cart]')) MV.closeCart();
  });
  $('.d-close').addEventListener('click', MV.closeCart);
  scrim.addEventListener('click', () => { MV.closeCart(); });

  /* ---------- wishlist ---------- */
  MV.isWished = (pid) => wish.includes(pid);
  MV.toggleWish = (pid) => {
    const i = wish.indexOf(pid);
    if (i >= 0) wish.splice(i, 1); else wish.unshift(pid);
    write(WISH_KEY, wish);
    $$('[data-wish-count]').forEach((b) => { b.textContent = wish.length; b.classList.toggle('zero', !wish.length); });
    document.dispatchEvent(new CustomEvent('mv:wish', { detail: { pid } }));
    MV.toast(i >= 0 ? 'Removed from wishlist' : 'Saved to wishlist');
    return i < 0;
  };
  MV.wishItems = () => wish.slice();
  $$('[data-wish-count]').forEach((b) => { b.textContent = wish.length; b.classList.toggle('zero', !wish.length); });

  /* ---------- toast (optional action) ---------- */
  let tt;
  MV.toast = (msg, actionLabel, action) => {
    const t = $('.toast');
    t.innerHTML = '';
    const sp = document.createElement('span');
    sp.textContent = msg;
    t.appendChild(sp);
    if (actionLabel) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = actionLabel;
      b.addEventListener('click', () => { t.classList.remove('on'); action && action(); });
      t.appendChild(b);
    }
    t.classList.toggle('has-action', !!actionLabel);
    t.classList.add('on');
    clearTimeout(tt);
    tt = setTimeout(() => t.classList.remove('on'), actionLabel ? 3600 : 2200);
  };

  /* ---------- button feedback: "Added ✓" morph (snappy + exaggerated, but brief) ---------- */
  MV.btnSuccess = (btn, label, ms) => {
    const t = btn.querySelector('.t');
    const orig = btn.dataset.label || (btn.dataset.label = t.textContent);
    btn.classList.remove('loading');
    btn.classList.add('ok');
    t.innerHTML = '<svg class="ok-ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9"/></svg>';
    t.append(label || 'Added');
    if (!MV.reduced()) btn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.035,.94)', offset: 0.25 }, { transform: 'scale(.985,1.03)', offset: 0.6 }, { transform: 'scale(1)' }],
      { duration: 420, easing: 'cubic-bezier(.3,1.4,.5,1)' });
    clearTimeout(btn._okT);
    btn._okT = setTimeout(() => { btn.classList.remove('ok'); t.textContent = orig; }, ms || 1600);
  };

  /* ---------- bag feedback & fly-to-bag ---------- */
  MV.bagTarget = () => {
    const heroBag = $('.hero .bag');
    const r = heroBag.getBoundingClientRect();
    if (r.bottom > 0 && r.top < window.innerHeight && window.scrollY < window.innerHeight * 0.5) return heroBag;
    return $('.sticky .bag svg');
  };

  /* landing: the bag squashes and stretches, a gold ring and sparks burst out on arcs */
  MV.bumpBag = () => {
    if (MV.reduced()) return;
    $$('[data-badge]').forEach((b) =>
      b.animate([{ transform: 'scale(1)', boxShadow: '0 0 0 0 rgba(194,168,119,0)' }, { transform: 'scale(1.5)', boxShadow: '0 0 0 6px rgba(194,168,119,.35)', offset: 0.35 },
        { transform: 'scale(1)', boxShadow: '0 0 0 10px rgba(194,168,119,0)' }], { duration: 560, easing: 'cubic-bezier(.3,1.6,.5,1)' }));
    $$('.hero .bag svg, .sticky .bag svg').forEach((b) =>
      b.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(1.28,.76) translateY(2px)', offset: 0.18 }, { transform: 'scale(.9,1.14) translateY(-3px) rotate(-5deg)', offset: 0.45 },
        { transform: 'scale(1.04,.97) rotate(2deg)', offset: 0.72 }, { transform: 'scale(1,1)' }], { duration: 620, easing: 'ease-out', transformOrigin: '50% 100%' }));
    const bag = MV.bagTarget().getBoundingClientRect();
    const cx = bag.left + bag.width / 2, cy = bag.top + bag.height / 2;
    const ring = document.createElement('i');
    ring.className = 'bag-ring';
    ring.style.left = cx + 'px'; ring.style.top = cy + 'px';
    document.body.appendChild(ring);
    ring.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0.95 }, { transform: 'translate(-50%,-50%) scale(2.4)', opacity: 0 }],
      { duration: 640, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => ring.remove();
    for (let i = 0; i < 7; i++) {
      const sp = document.createElement('i');
      sp.className = 'bag-spark';
      sp.style.left = cx + 'px'; sp.style.top = cy + 'px';
      document.body.appendChild(sp);
      const ang = -Math.PI / 2 + (i - 3) * 0.42, d = 26 + (i % 3) * 8;
      const x = Math.cos(ang) * d, y = Math.sin(ang) * d;
      sp.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + x * 0.7 + 'px),calc(-50% + ' + (y * 0.85 - 6) + 'px)) scale(1.1)', opacity: 1, offset: 0.5 },
        { transform: 'translate(calc(-50% + ' + x + 'px),calc(-50% + ' + (y + 10) + 'px)) scale(.2)', opacity: 0 }], // arc: rises, then falls
        { duration: 560 + i * 20, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => sp.remove();
    }
  };

  /* clone: an element already appended to body, position:fixed at its start rect.
     Anticipation (dip) → arc with squash & stretch and a slight tilt (follow-through) → two trailing ghosts → landing. */
  MV.flyToBag = (clone, rect, done) => {
    if (MV.reduced()) { clone.remove(); done && done(); return; }
    const bag = MV.bagTarget().getBoundingClientRect();
    const u = unit();
    const end = Math.max(0.04, (bag.height * 1.6) / rect.height);
    const ox = rect.left + rect.width * 0.5, oy = rect.top + rect.height * 0.42;
    const dx = bag.left + bag.width / 2 - ox, dy = bag.top + bag.height / 2 - oy;
    const lift = 200 * u, dir = dx >= 0 ? 1 : -1;
    const frames = [];
    const N = 14;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      // quadratic bezier: control point above the midpoint → a true arc (≈90u lift near 45%)
      const x = 2 * t * (1 - t) * (dx / 2) + t * t * dx;
      const y = 2 * t * (1 - t) * (dy / 2 - lift) + t * t * dy;
      const s = 1 + (end - 1) * Math.pow(t, 1.15);
      const st = Math.sin(Math.PI * t) * 0.14; // stretch along the flight, relaxes on arrival
      const rot = dir * 9 * Math.sin(Math.PI * t) * (1 - t * 0.6);
      frames.push({ transform: 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + rot.toFixed(2) + 'deg) scale(' + (s * (1 - st)).toFixed(4) + ',' + (s * (1 + st)).toFixed(4) + ')',
        opacity: 1 - 0.65 * Math.pow(t, 2), offset: t });
    }
    clone.style.transformOrigin = '50% 42%';
    clone.style.filter = 'drop-shadow(0 18px 22px rgba(40,28,16,.22))';
    const ghosts = [0.28, 0.13].map((op) => {
      const g = clone.cloneNode(true);
      g.style.opacity = '0';
      g.style.filter = 'blur(2px)';
      g.style.zIndex = 9998;
      document.body.insertBefore(g, clone);
      return { g, op };
    });
    const anticip = clone.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(0,' + 10 * u + 'px) scale(1.03,.95)' }],
      { duration: 150, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
    anticip.onfinish = () => {
      const a = clone.animate(frames, { duration: 820, easing: 'cubic-bezier(.55,.05,.35,1)', fill: 'forwards' });
      ghosts.forEach((o, i) => {
        o.g.animate(frames.map((f) => Object.assign({}, f, { opacity: o.op * f.opacity })), { duration: 820, delay: 50 + i * 50, easing: 'cubic-bezier(.55,.05,.35,1)', fill: 'both' })
          .onfinish = () => o.g.remove();
      });
      a.onfinish = () => { clone.remove(); done && done(); MV.bumpBag(); };
    };
  };

  renderCart();
})();
