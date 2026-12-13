/* Maison Verrel — the site below the rail: scroll storytelling, shop, PDP, search, wishlist, checkout. */
(function () {
  'use strict';
  const MV = window.MV, $ = MV.$, $$ = MV.$$;
  const body = document.body;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- images ---------- */
  const imgTag = (im, sizes, cls, max) => {
    const st = im.zoom ? ' style="object-position:' + im.pos + ';transform-origin:' + im.pos + ';scale:' + im.zoom + '"' : '';
    return '<img class="' + (cls || '') + '" src="' + MV.img(im.id, 800) + '" srcset="' + MV.srcset(im.id, max) + '" sizes="' + sizes +
      '" loading="lazy" decoding="async" alt="' + esc(im.alt) + '"' + st + '>';
  };
  const markLoaded = (img) => { if (img.complete && img.naturalWidth) img.classList.add('loaded'); };
  document.addEventListener('load', (e) => { if (e.target.tagName === 'IMG') e.target.classList.add('loaded'); }, true);
  $$('img[data-src]').forEach((img) => {
    const id = img.dataset.src, w = +img.dataset.w || 1200;
    img.loading = img.closest('.prologue') ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.srcset = MV.srcset(id, w);
    img.sizes = w > 1200 ? '100vw' : '(max-width:820px) 60vw, 30vw';
    img.src = MV.img(id, Math.min(w, 1200));
    markLoaded(img);
  });

  /* ---------- collections ---------- */
  const arrow = '<svg viewBox="0 0 15 10"><path d="M0 5h14M10 1l4 4-4 4"/></svg>';
  $('.col-grid').innerHTML = MV.COLLECTIONS.map((c) =>
    '<a class="col-card" href="#shop" data-col="' + c.key + '"><div class="ph">' +
    imgTag({ id: c.a, alt: c.altA }, '(max-width:820px) 50vw, 40vw', 'a') + imgTag({ id: c.b, alt: c.altB }, '(max-width:820px) 50vw, 40vw', 'b') +
    '</div><div class="col-meta"><div><h3>' + esc(c.title) + '</h3><p>' + esc(c.note) + '</p></div><span class="col-go">' + arrow + '</span></div></a>').join('');

  /* ---------- product grid ---------- */
  const sizeRange = (s) => (s.length > 1 ? s[0] + '–' + s[s.length - 1] : s[0]);
  const heart = '<svg viewBox="0 0 22 22"><path d="M11 19s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 11 6.4 4.3 4.3 0 0 1 18.5 9c0 5.4-7.5 10-7.5 10z"/></svg>';
  $('.p-grid').innerHTML = MV.PRODUCTS.map((p) =>
    '<article class="p-card" data-pid="' + p.id + '" data-tags="' + p.tags.join(' ') + '">' +
    '<div class="p-media" data-open>' + (p.tags.includes('new') ? '<span class="p-badge">New</span>' : '') +
    '<div class="ph">' + imgTag(p.images[0], '(max-width:820px) 50vw, 25vw', 'i1') + (p.images[1] ? imgTag(p.images[1], '(max-width:820px) 50vw, 25vw', 'i2') : '') + '</div>' +
    '<button type="button" class="p-wish' + (MV.isWished(p.id) ? ' on' : '') + '" aria-label="Save ' + esc(p.name) + ' to wishlist" aria-pressed="' + MV.isWished(p.id) + '">' + heart + '</button>' +
    '<button type="button" class="p-quick">Quick view</button></div>' +
    '<div class="p-info"><div><h3 class="p-name" data-open>' + esc(p.name) + '</h3><p class="p-cat">' + esc(p.cat) + '</p></div><span class="p-price">' + MV.money(p.price) + '</span></div>' +
    '<div class="p-foot"><div class="p-sw">' + p.colors.map((c) => '<i title="' + esc(c.n) + '" style="background:' + c.h + '"></i>').join('') + '</div>' +
    '<span class="p-sizes">' + sizeRange(p.sizes) + '</span></div></article>').join('');
  $$('.ph img').forEach(markLoaded);

  $('.p-grid').addEventListener('click', (e) => {
    const card = e.target.closest('.p-card');
    if (!card) return;
    const pid = card.dataset.pid;
    if (e.target.closest('.p-wish')) { MV.toggleWish(pid); return; }
    if (e.target.closest('.p-quick')) { openPDP({ type: 'prod', pid }, { quick: true }); return; }
    if (e.target.closest('[data-open]')) openPDP({ type: 'prod', pid });
  });
  document.addEventListener('mv:wish', (e) => {
    $$('.p-card[data-pid="' + e.detail.pid + '"] .p-wish').forEach((b) => { const on = MV.isWished(e.detail.pid); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    if (cur && cur.type === 'prod') $('.pdp-wish').classList.toggle('on', MV.isWished(cur.pid));
    if ($('.wish').classList.contains('on')) renderWish();
  });

  function applyFilter(f) {
    $$('.filters button').forEach((b) => b.classList.toggle('on', b.dataset.filter === f));
    const cards = $$('.p-card');
    cards.forEach((c) => c.classList.toggle('hide', f !== 'all' && !c.dataset.tags.split(' ').includes(f)));
    if (window.gsap && !MV.reduced()) gsap.fromTo(cards.filter((c) => !c.classList.contains('hide')), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.04, ease: 'power3.out' });
    window.ScrollTrigger && ScrollTrigger.refresh();
  }
  $$('.filters button').forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.filter)));
  $('.col-grid').addEventListener('click', (e) => {
    const c = e.target.closest('.col-card');
    if (!c) return;
    e.preventDefault();
    applyFilter(c.dataset.col);
    scrollToEl($('#shop'));
  });

  /* ---------- lookbook ---------- */
  $('.lb-track').innerHTML = MV.LOOKBOOK.map((l) => '<figure class="lb-card"><div class="ph">' + imgTag({ id: l.id, alt: l.alt }, '(max-width:820px) 72vw, 30vw') +
    '</div><figcaption>' + esc(l.cap) + '</figcaption></figure>').join('');
  $('.lb-total').textContent = String(MV.LOOKBOOK.length).padStart(2, '0');
  $$('.ph img').forEach(markLoaded);

  /* ---------- 3D tilt on collection cards (fine pointers only) ---------- */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.col-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        if (MV.reduced()) return;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transition = 'transform .15s ease-out';
        card.style.transform = 'rotateX(' + (-y * 7).toFixed(2) + 'deg) rotateY(' + (x * 9).toFixed(2) + 'deg)';
      });
      card.addEventListener('pointerleave', () => { card.style.transition = ''; card.style.transform = ''; });
    });
  }

  /* ---------- smooth scroll + anchors ---------- */
  function scrollToEl(el) {
    if (!el) return;
    if (MV.lenis) MV.lenis.scrollTo(el, { offset: el.id === 'top' ? 0 : -10, duration: 1.4 });
    else el.scrollIntoView({ behavior: MV.reduced() ? 'auto' : 'smooth' });
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.closest('.col-card')) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    if (MV.rail && MV.rail.isOpen()) MV.rail.close({ instant: true });
    if (MV.cartOpen) MV.closeCart();
    scrollToEl(el);
  });

  /* ---------- sticky header ---------- */
  const sticky = $('.sticky'), lookbook = $('#lookbook');
  const secLinks = $$('.s-links a').map((a) => [a, $(a.getAttribute('href'))]);
  function onScroll() {
    const y = window.scrollY, h = window.innerHeight;
    sticky.classList.toggle('on', y > h * 0.9);
    sticky.classList.toggle('dark', lookbook.getBoundingClientRect().top <= 64);
    secLinks.forEach(([a, s]) => { const r = s.getBoundingClientRect(); a.classList.toggle('on', r.top <= 80 && r.bottom > 80); });
    const cue = $('.scroll-cue');
    if (cue) cue.style.opacity = Math.max(0, 1 - ($('#edit').getBoundingClientRect().top * -1) / 200);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- product detail / quick view ---------- */
  const pdp = $('.pdp');
  let cur = null, sel = {}, pdpOpen = false;

  function railSlides() {
    const main = $('.pdp-main');
    const w = main.clientWidth, h = main.clientHeight;
    $$('.pdp-main .rail-slide').forEach((s) => { s.innerHTML = ''; MV.fitFace(s, s.dataset.view, cur.k, w * 0.86, h * 0.9); s.firstChild.style.left = (w - parseFloat(s.firstChild.style.width)) / 2 + 'px'; s.firstChild.style.top = h * 0.05 + 'px'; });
  }

  function showSlide(i) {
    $$('.pdp-main .slide').forEach((s, j) => s.classList.toggle('on', j === i));
    $$('.pdp-thumbs button').forEach((b, j) => b.classList.toggle('on', j === i));
    $('.pdp-main').classList.remove('zoom');
    sel.slide = i;
  }

  function openPDP(item, opts) {
    opts = opts || {};
    cur = item;
    const isRail = item.type === 'rail';
    const p = isRail ? null : MV.productById(item.pid);
    const name = isRail ? MV.GARMENT_NAMES[item.k] : p.name;
    const price = isRail ? MV.RAIL_PRICE : p.price;
    const sizes = isRail ? ['S', 'M', 'L', 'XL'] : p.sizes;
    const colors = isRail ? [{ n: name.split(' ')[0], h: ['#141414', '#EFE7D6', '#5B1A1E', '#8A7966', '#D9C29A', '#EEE8DC', '#8A7966', '#5B1A1E'][item.k] }] : p.colors;
    sel = { size: sizes[Math.min(1, sizes.length - 1)], color: colors[0].n, qty: 1, slide: 0 };
    pdp.classList.toggle('quick', !!opts.quick);
    pdp.classList.toggle('is-rail', isRail);
    $('.pdp-cat').textContent = isRail ? 'The Rail · Evening & Tailoring' : p.cat;
    $('.pdp-name').textContent = name;
    $('.pdp-price').textContent = MV.money(price);
    $('.pdp-desc').textContent = isRail ? MV.GARMENT_INFO[item.k].desc : p.desc;
    $('.pdp-material').textContent = isRail ? MV.GARMENT_INFO[item.k].mat : p.mat;
    $('.pdp-color-name').textContent = sel.color;
    $('.pdp-qty').textContent = 1;
    $('.pdp-wish').style.display = isRail ? 'none' : '';
    if (!isRail) $('.pdp-wish').classList.toggle('on', MV.isWished(p.id));

    const main = $('.pdp-main'), thumbs = $('.pdp-thumbs');
    if (isRail) {
      const views = [['front', 'Front'], ['back', 'Back'], ['side', 'Side']];
      main.innerHTML = views.map((v, i) => '<div class="slide rail-slide' + (i ? '' : ' on') + '" data-view="' + v[0] + '" role="img" aria-label="' + esc(name) + ', ' + v[1].toLowerCase() + ' view"></div>').join('');
      thumbs.innerHTML = views.map((v, i) => '<button type="button" class="' + (i ? '' : 'on') + '" data-i="' + i + '" aria-label="' + v[1] + ' view"><span class="lbl">' + v[1] + '</span></button>').join('');
      $$('button', thumbs).forEach((b, i) => MV.fitFace(b, views[i][0], item.k, 64, 80));
    } else {
      main.innerHTML = p.images.map((im, i) => '<div class="slide' + (i ? '' : ' on') + '">' + imgTag(im, '(max-width:820px) 100vw, 55vw', '', 1800).replace('loading="lazy"', i ? 'loading="lazy"' : 'loading="eager"') + '</div>').join('');
      thumbs.innerHTML = p.images.map((im, i) => '<button type="button" class="' + (i ? '' : 'on') + '" data-i="' + i + '" aria-label="View ' + (i + 1) + '">' + imgTag(im, '64px', '', 480) + (im.zoom ? '<span class="lbl">Detail</span>' : '') + '</button>').join('');
    }
    $('.pdp-colors').innerHTML = colors.map((c) => '<button type="button" class="' + (c.n === sel.color ? 'on' : '') + '" data-c="' + esc(c.n) + '" style="background:' + c.h + '" aria-label="' + esc(c.n) + '"></button>').join('');
    $('.pdp-sizes').innerHTML = sizes.map((s) => '<button type="button" class="' + (s === sel.size ? 'on' : '') + '">' + esc(s) + '</button>').join('');

    const rel = isRail ? ['p05', 'p06', 'p10'].map(MV.productById)
      : MV.PRODUCTS.filter((q) => q.id !== p.id && q.tags.some((t) => p.tags.includes(t))).slice(0, 3);
    $('.pdp-related').innerHTML = rel.map((q) => '<button type="button" data-pid="' + q.id + '"><div class="ph">' + imgTag(q.images[0], '160px', '', 480) +
      '</div><span>' + esc(q.name) + '</span><em>' + MV.money(q.price) + '</em></button>').join('');
    $$('.pdp img').forEach(markLoaded);
    $('.pdp-info').scrollTop = 0;

    if (!pdpOpen) { pdpOpen = true; MV.lock(); }
    pdp.classList.add('on');
    pdp.setAttribute('aria-hidden', 'false');
    if (isRail) requestAnimationFrame(railSlides);
    setTimeout(() => $('.pdp-close').focus({ preventScroll: true }), 60);
  }
  MV.openPDP = openPDP;
  function closePDP() {
    if (!pdpOpen) return;
    pdpOpen = false;
    pdp.classList.remove('on');
    pdp.setAttribute('aria-hidden', 'true');
    MV.unlock();
  }
  $('.pdp-close').addEventListener('click', closePDP);
  pdp.addEventListener('click', (e) => { if (e.target === pdp) closePDP(); });
  window.addEventListener('resize', () => { if (pdpOpen && cur.type === 'rail') railSlides(); });

  $('.pdp-thumbs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) showSlide(+b.dataset.i); });
  $('.pdp-main').addEventListener('click', (e) => {
    const m = $('.pdp-main');
    if (cur.type === 'rail') return;
    const r = m.getBoundingClientRect();
    const im = $('.slide.on img', m);
    if (im && !m.classList.contains('zoom')) im.style.transformOrigin = ((e.clientX - r.left) / r.width) * 100 + '% ' + ((e.clientY - r.top) / r.height) * 100 + '%';
    m.classList.toggle('zoom');
  });
  $('.pdp-main').addEventListener('pointermove', (e) => {
    const m = $('.pdp-main');
    if (!m.classList.contains('zoom')) return;
    const r = m.getBoundingClientRect(), im = $('.slide.on img', m);
    if (im) im.style.transformOrigin = ((e.clientX - r.left) / r.width) * 100 + '% ' + ((e.clientY - r.top) / r.height) * 100 + '%';
  });
  $('.pdp-colors').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    sel.color = b.dataset.c;
    $$('.pdp-colors button').forEach((x) => x.classList.toggle('on', x === b));
    $('.pdp-color-name').textContent = sel.color;
    if (cur.type === 'prod') { const c = MV.productById(cur.pid).colors.find((x) => x.n === sel.color); if (c && c.img != null) showSlide(c.img); }
  });
  $('.pdp-sizes').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    sel.size = b.textContent;
    $$('.pdp-sizes button').forEach((x) => x.classList.toggle('on', x === b));
  });
  $('.pdp-qty-wrap').addEventListener('click', (e) => {
    const b = e.target.closest('[data-q]');
    if (!b) return;
    sel.qty = Math.max(1, Math.min(9, sel.qty + +b.dataset.q));
    $('.pdp-qty').textContent = sel.qty;
  });
  $('.pdp-wish').addEventListener('click', () => cur.type === 'prod' && MV.toggleWish(cur.pid));
  $('.pdp-related').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) openPDP({ type: 'prod', pid: b.dataset.pid }, { quick: pdp.classList.contains('quick') }); });

  const pdpAdd = $('.pdp-add');
  pdpAdd.addEventListener('click', () => {
    if (pdpAdd.classList.contains('loading')) return;
    const item = cur.type === 'rail' ? { type: 'rail', k: cur.k, size: sel.size, qty: sel.qty }
      : { type: 'prod', pid: cur.pid, size: sel.size, color: sel.color, qty: sel.qty };
    if (MV.reduced()) { MV.addToCart(item); MV.btnSuccess(pdpAdd, 'Added to bag'); MV.toast('Added to your bag', 'View bag', () => { closePDP(); MV.openCart(); }); return; }
    pdpAdd.classList.add('loading');
    $('.t', pdpAdd).textContent = 'Adding…';
    setTimeout(() => {
      pdpAdd.classList.remove('loading');
      $('.t', pdpAdd).textContent = 'Add to cart';
      const slide = $('.pdp-main .slide.on');
      const src = cur.type === 'rail' ? slide.firstChild : $('img', slide);
      const r = src.getBoundingClientRect();
      const clone = src.cloneNode(true);
      Object.assign(clone.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', zIndex: 9999,
        margin: 0, pointerEvents: 'none', objectFit: 'cover', borderRadius: '4px', transform: 'none', transition: 'none', scale: '1' });
      clone.className = 'fly-clone';
      document.body.appendChild(clone);
      // shrink the source rect for very tall photos so the arc reads as a garment, not a page
      MV.flyToBag(clone, r, () => { MV.addToCart(item); MV.btnSuccess(pdpAdd, 'Added to bag'); MV.toast('Added to your bag', 'View bag', () => { closePDP(); MV.openCart(); }); });
    }, 700);
  });

  /* ---------- search ---------- */
  const search = $('.search'), sInput = $('.search input'), sRes = $('.search-results');
  const railHits = MV.GARMENT_NAMES.map((n, k) => ({ type: 'rail', k, name: n, cat: 'The Rail', price: MV.RAIL_PRICE }));
  function runSearch() {
    const q = sInput.value.trim().toLowerCase();
    const prods = MV.PRODUCTS.map((p) => ({ type: 'prod', pid: p.id, name: p.name, cat: p.cat, price: p.price, p }));
    const all = prods.concat(railHits);
    const hits = q ? all.filter((h) => (h.name + ' ' + h.cat + ' ' + (h.p ? h.p.tags.join(' ') + ' ' + h.p.mat : 'silk wool evening tailoring')).toLowerCase().includes(q)) : prods.slice(0, 6);
    sRes.innerHTML = (q ? '' : '<p>Popular this week</p>') + (hits.length ? hits.map((h, i) =>
      '<button type="button" data-i="' + i + '"><div class="ph' + (h.type === 'rail' ? ' rail-ph' : '') + '">' + (h.p ? imgTag(h.p.images[0], '200px', '', 480) : '') + '</div><span>' + esc(h.name) + '</span><em>' + esc(h.cat) + ' · ' + MV.money(h.price) + '</em></button>').join('')
      : '<p>Nothing matches “' + esc(q) + '”. Try “silk”, “coat” or “tailoring”.</p>');
    $$('button', sRes).forEach((b, i) => {
      const h = hits[i];
      if (h.type === 'rail') { const ph = $('.ph', b); requestAnimationFrame(() => MV.fitFace(ph, 'front', h.k, ph.clientWidth, ph.clientHeight)); }
      b.addEventListener('click', () => { closeSearch(); openPDP(h.type === 'rail' ? { type: 'rail', k: h.k } : { type: 'prod', pid: h.pid }); });
    });
    $$('img', sRes).forEach(markLoaded);
  }
  let searchOpen = false;
  function openSearch() { if (searchOpen) return; searchOpen = true; MV.lock(); search.classList.add('on'); search.setAttribute('aria-hidden', 'false'); runSearch(); setTimeout(() => sInput.focus(), 80); }
  function closeSearch() { if (!searchOpen) return; searchOpen = false; MV.unlock(); search.classList.remove('on'); search.setAttribute('aria-hidden', 'true'); }
  sInput.addEventListener('input', runSearch);
  $('.search-close').addEventListener('click', closeSearch);
  $$('[data-open-search]').forEach((b) => b.addEventListener('click', openSearch));

  /* ---------- wishlist ---------- */
  const wish = $('.wish');
  let wishOpen = false;
  function renderWish() {
    const items = MV.wishItems().map(MV.productById).filter(Boolean);
    $('.wish-list').innerHTML = items.length ? items.map((p) => '<div class="w-row" data-pid="' + p.id + '"><div class="ph">' + imgTag(p.images[0], '72px', '', 480) +
      '</div><div><b>' + esc(p.name) + '</b><span>' + MV.money(p.price) + '</span></div><div class="w-act"><button type="button" data-a="view">Choose size</button><button type="button" data-a="rm">Remove</button></div></div>').join('')
      : '<p style="color:var(--muted);line-height:1.6">Nothing saved yet. Tap the heart on any piece to keep it here.</p>';
    $$('.wish img').forEach(markLoaded);
  }
  $('.wish-list').addEventListener('click', (e) => {
    const b = e.target.closest('button'), row = e.target.closest('.w-row');
    if (!b || !row) return;
    if (b.dataset.a === 'rm') MV.toggleWish(row.dataset.pid);
    else { closeWish(); openPDP({ type: 'prod', pid: row.dataset.pid }, { quick: true }); }
  });
  function openWish() { if (wishOpen) return; wishOpen = true; MV.lock(); renderWish(); wish.classList.add('on'); wish.setAttribute('aria-hidden', 'false'); }
  function closeWish() { if (!wishOpen) return; wishOpen = false; MV.unlock(); wish.classList.remove('on'); wish.setAttribute('aria-hidden', 'true'); }
  $$('[data-open-wish]').forEach((b) => b.addEventListener('click', openWish));
  $('.wish-close').addEventListener('click', closeWish);
  wish.addEventListener('click', (e) => { if (e.target === wish) closeWish(); });

  /* ---------- checkout + demo payment gateway ----------
     Demo only: card data is validated in the page, never stored, never sent anywhere. */
  const co = $('.checkout'), form = $('.co-form'), proc = $('.pay-proc'), done = $('.co-done');
  let step = 0, coOpen = false, busy = false;
  const RM = () => MV.reduced();
  const digits = (v) => (v || '').replace(/\D/g, '');
  const pm = () => (form.querySelector('input[name=pm]:checked') || {}).value || 'card';
  const shipCost = () => +((form.querySelector('input[name=ship]:checked') || {}).value || 0);
  const codFee = () => (pm() === 'cod' ? 10 : 0);
  const grand = () => MV.cartTotal() + shipCost() + codFee();
  const luhn = (n) => { let sum = 0, alt = false; for (let i = n.length - 1; i >= 0; i--) { let d = +n[i]; if (alt) { d *= 2; if (d > 9) d -= 9; } sum += d; alt = !alt; } return sum % 10 === 0; };

  function coSummary() {
    $('.co-items').innerHTML = '';
    MV.cartItems().forEach((it) => {
      const info = MV.itemInfo(it);
      const row = document.createElement('div');
      row.className = 'co-item';
      row.appendChild(MV.thumb(it, 56, 70));
      row.lastChild.style.cssText = 'width:56px;height:70px';
      const mid = document.createElement('div');
      mid.innerHTML = '<b></b><span></span>';
      mid.firstChild.textContent = info.name;
      mid.lastChild.textContent = 'Size ' + it.size + (it.color ? ' · ' + it.color : '') + ' · Qty ' + it.qty;
      row.appendChild(mid);
      const t = document.createElement('b');
      t.textContent = MV.money(info.price * it.qty);
      row.appendChild(t);
      $('.co-items').appendChild(row);
    });
    const sh = shipCost();
    $('[data-co-sub]').textContent = MV.money(MV.cartTotal());
    $('[data-co-ship]').textContent = sh ? MV.money(sh) : 'Complimentary';
    $('.co-fee').hidden = !codFee();
    $('[data-co-total]').textContent = MV.money(grand());
    if (step === 3) $('.co-next .t').textContent = pm() === 'cod' ? 'Place order' : 'Pay ' + MV.money(grand());
  }

  const payLabel = () => {
    const f = new FormData(form);
    if (pm() === 'card') return 'Card •••• ' + digits(f.get('cc')).slice(-4);
    if (pm() === 'wallet') return 'Mobile wallet ••• ' + digits(f.get('wphone')).slice(-3);
    return 'Cash on delivery';
  };

  function setStep(n, dir) {
    const prev = $('.co-step.on');
    const next = $('.co-step[data-step="' + n + '"]');
    step = n;
    const swap = () => {
      $$('.co-step').forEach((f) => f.classList.toggle('on', f === next));
      if (!RM() && prev && prev !== next) next.animate([{ opacity: 0, transform: 'translateX(' + 24 * (dir || 1) + 'px)' }, { opacity: 1, transform: 'none' }],
        { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
    };
    // anticipation: the old step eases out a little before the new one arrives
    if (!RM() && prev && prev !== next) prev.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + -18 * (dir || 1) + 'px)' }],
      { duration: 160, easing: 'cubic-bezier(.4,0,1,1)' }).onfinish = swap;
    else swap();
    $$('.co-steps li').forEach((l, i) => { l.classList.toggle('on', i === n); l.classList.toggle('past', i < n); });
    $('.co-progress i').style.transform = 'scaleX(' + (n + 1) / 4 + ')';
    $('.co-back').style.visibility = n ? 'visible' : 'hidden';
    $('.co-next .t').textContent = ['Continue to delivery', 'Continue to payment', 'Review order', ''][n];
    $('.co-err').textContent = '';
    if (n === 3) {
      const f = new FormData(form);
      const ship = form.querySelector('input[name=ship]:checked').closest('label').querySelector('b').textContent;
      $('.co-review').innerHTML = '<div class="rv"><span>Contact</span><p><b>' + esc(f.get('first') + ' ' + f.get('last')) + '</b><br>' + esc(f.get('email')) + '</p></div>' +
        '<div class="rv"><span>Ship to</span><p>' + esc(f.get('addr')) + '<br>' + esc(f.get('city')) + ' ' + esc(f.get('zip')) + ', ' + esc(f.get('country')) + '</p></div>' +
        '<div class="rv"><span>Delivery</span><p>' + esc(ship) + (f.get('gift') ? ' · gift wrapped' : '') + '</p></div>' +
        '<div class="rv"><span>Payment</span><p>' + esc(payLabel()) + '</p></div>';
    }
    coSummary();
  }

  function fail(msg, inputs) {
    $('.co-err').textContent = msg;
    (inputs || []).forEach((i) => i.classList.add('bad'));
    if (!RM()) form.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }],
      { duration: 380, easing: 'ease-out' });
    return false;
  }
  function valid() {
    $$('.co-step.on input').forEach((i) => i.classList.remove('bad'));
    const bad = [];
    $$('.co-step.on input[required]').forEach((i) => {
      if (!i.value.trim() || (i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value.trim()))) bad.push(i);
    });
    if (bad.length) return fail('Please complete the highlighted fields.', bad);
    if (step === 2) {
      const el = (n) => form.elements[n];
      if (pm() === 'card') {
        const n = digits(el('cc').value), [mm, yy] = el('exp').value.split('/').map((x) => +x);
        const now = new Date(), expOk = mm >= 1 && mm <= 12 && yy >= 0 && new Date(2000 + yy, mm, 1) > now;
        const b = [];
        if (n.length < 13 || n.length > 19 || !luhn(n)) b.push(el('cc'));
        if (!expOk) b.push(el('exp'));
        if (!/^\d{3,4}$/.test(el('cvc').value)) b.push(el('cvc'));
        if (!el('ccname').value.trim()) b.push(el('ccname'));
        if (b.length) return fail('Check the highlighted card details. Tip: use a test card below.', b);
      } else if (pm() === 'wallet') {
        const d = digits(el('wphone').value);
        if (d.length < 10 || d.length > 14) return fail('Enter a wallet number with 10–14 digits.', [el('wphone')]);
      }
    }
    return true;
  }

  /* payment method switching */
  form.addEventListener('change', (e) => {
    if (e.target.name === 'pm') {
      $$('.pay-pane').forEach((p) => {
        const on = p.dataset.pane === pm();
        p.hidden = !on;
        if (on && !RM()) p.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' });
      });
      $('.co-err').textContent = '';
    }
    coSummary();
  });

  /* live card preview: number grouping, expiry slash, flip for the security code */
  const card = $('.card3d');
  const ccIn = form.elements.cc, expIn = form.elements.exp, cvcIn = form.elements.cvc, nameIn = form.elements.ccname;
  function paintCard() {
    const n = digits(ccIn.value).slice(0, 19);
    const shown = (n + '•'.repeat(Math.max(0, 16 - n.length))).replace(/(.{4})/g, '$1 ').trim();
    $('.card-num').textContent = shown;
    $('.card-exp').textContent = expIn.value || 'MM/YY';
    $('.card-name').textContent = (nameIn.value || 'Your name').toUpperCase().slice(0, 24);
    $('.card-cvc').textContent = cvcIn.value ? cvcIn.value.replace(/./g, '•') : '•••';
  }
  ccIn.addEventListener('input', () => {
    const n = digits(ccIn.value).slice(0, 19);
    ccIn.value = n.replace(/(\d{4})(?=\d)/g, '$1 ');
    paintCard();
  });
  expIn.addEventListener('input', (e) => {
    let d = digits(expIn.value).slice(0, 4);
    if (d.length >= 3) d = d.slice(0, 2) + '/' + d.slice(2);
    else if (d.length === 2 && e.inputType !== 'deleteContentBackward') d += '/';
    expIn.value = d;
    paintCard();
  });
  cvcIn.addEventListener('input', () => { cvcIn.value = digits(cvcIn.value).slice(0, 4); paintCard(); });
  nameIn.addEventListener('input', paintCard);
  cvcIn.addEventListener('focus', () => card.classList.add('flip'));
  cvcIn.addEventListener('blur', () => card.classList.remove('flip'));
  $$('.pay-fill').forEach((b) => b.addEventListener('click', () => {
    const f = new FormData(form);
    ccIn.value = b.dataset.card.replace(/(\d{4})(?=\d)/g, '$1 ');
    const d = new Date();
    expIn.value = '12/' + String((d.getFullYear() + 3) % 100).padStart(2, '0');
    cvcIn.value = '123';
    nameIn.value = ((f.get('first') || 'Test') + ' ' + (f.get('last') || 'Customer')).trim();
    $$('[data-pay]').forEach((i) => i.classList.remove('bad'));
    $('.co-err').textContent = '';
    paintCard();
    if (!RM()) card.animate([{ transform: 'rotateY(0) translateY(0)' }, { transform: 'rotateY(-12deg) translateY(-6px)', offset: 0.4 }, { transform: 'rotateY(0) translateY(0)' }],
      { duration: 520, easing: 'cubic-bezier(.3,1.3,.5,1)' });
  }));
  card.addEventListener('pointermove', (e) => {
    if (RM() || card.classList.contains('flip')) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--rx', (((e.clientY - r.top) / r.height - 0.5) * -10).toFixed(2) + 'deg');
    card.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 14).toFixed(2) + 'deg');
    card.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
  });
  card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });

  /* processing: ring fills through stages; wallet asks for a demo approval code; decline test card fails */
  const wait = (ms) => new Promise((r) => setTimeout(r, RM() ? Math.min(ms, 250) : ms));
  const ringBar = $('.pr-bar');
  const setRing = (p) => { ringBar.style.strokeDashoffset = (327 * (1 - p)).toFixed(1); };
  const say = (msg) => {
    const m = $('.proc-msg');
    if (RM()) { m.textContent = msg; return; }
    m.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 140 }).onfinish = () => {
      m.textContent = msg;
      m.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)' });
    };
  };
  function waitOtp() {
    return new Promise((res) => {
      const box = $('.proc-otp'), inp = $('.otp-in');
      const code = String(Math.floor(100000 + Math.random() * 900000));
      $('.otp-code').textContent = code.slice(0, 3) + ' ' + code.slice(3);
      box.hidden = false;
      inp.value = '';
      inp.classList.remove('bad');
      setTimeout(() => inp.focus(), 60);
      const go = () => {
        if (digits(inp.value) !== code) {
          inp.classList.add('bad');
          if (!RM()) inp.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 300 });
          return;
        }
        box.hidden = true;
        $('.otp-ok').removeEventListener('click', go);
        inp.removeEventListener('keydown', key);
        res();
      };
      const key = (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
      $('.otp-ok').addEventListener('click', go);
      inp.addEventListener('keydown', key);
    });
  }
  async function pay() {
    busy = true;
    const method = pm(), num = digits(ccIn.value);
    form.hidden = true;
    $('.co-steps').hidden = true;
    $('.co-progress').hidden = true;
    proc.hidden = false;
    proc.classList.remove('err', 'ok');
    setRing(0);
    $('.proc-msg').textContent = 'Securing connection…';
    if (!RM()) proc.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
    await wait(120); setRing(0.22);
    await wait(800);
    if (method !== 'cod') { say(method === 'card' ? 'Authorising with your bank…' : 'Waiting for wallet approval…'); setRing(0.5); await wait(900); }
    if (method === 'wallet') { say('Approve the demo payment'); await waitOtp(); say('Approved'); setRing(0.7); await wait(500); }
    if (method === 'card' && num === '4000000000000002') {
      proc.classList.add('err');
      say('Declined by the bank (demo). Try the approving test card.');
      setRing(1);
      await wait(1900);
      proc.hidden = true;
      form.hidden = false;
      $('.co-steps').hidden = false;
      $('.co-progress').hidden = false;
      setStep(2, -1);
      fail('That test card was declined. Use “Fill test card (approves)”.', [ccIn]);
      busy = false;
      return;
    }
    say(method === 'cod' ? 'Reserving your pieces…' : 'Confirming your order…');
    setRing(0.9);
    await wait(750);
    setRing(1);
    proc.classList.add('ok');
    await wait(380);
    confirmOrder(method);
  }

  /* confirmation: staged entrance → check draws with overshoot → particles on arcs → receipt and timeline follow through */
  function confirmOrder(method) {
    const f = new FormData(form);
    const items = MV.cartItems();
    const no = 'MV-' + Math.floor(100000 + Math.random() * 900000);
    $('.co-no').textContent = no;
    $('.done-name').textContent = (f.get('first') || '').trim() + '.';
    $('.rc-date').textContent = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    $('.rc-items').innerHTML = '';
    items.forEach((it) => {
      const info = MV.itemInfo(it);
      const row = document.createElement('div');
      row.className = 'rc-item';
      row.appendChild(MV.thumb(it, 44, 56));
      row.lastChild.style.cssText = 'width:44px;height:56px';
      const mid = document.createElement('div');
      mid.innerHTML = '<b></b><span></span>';
      mid.firstChild.textContent = info.name;
      mid.lastChild.textContent = 'Size ' + it.size + ' · Qty ' + it.qty;
      row.appendChild(mid);
      const t = document.createElement('b');
      t.textContent = MV.money(info.price * it.qty);
      row.appendChild(t);
      $('.rc-items').appendChild(row);
    });
    $('.rc-pay').textContent = payLabel();
    $('.rc-ship').textContent = form.querySelector('input[name=ship]:checked').closest('label').querySelector('b').textContent;
    $('.rc-sum').textContent = MV.money(grand());
    // forget the payment details immediately
    $$('[data-pay]').forEach((i) => (i.value = ''));
    paintCard();
    MV.clearCart();
    proc.hidden = true;
    co.classList.add('done');
    co.scrollTop = 0;
    done.focus({ preventScroll: true });
    busy = false;
    if (RM()) return;

    const E = 'cubic-bezier(.22,1,.36,1)';
    const mark = $('.done-mark');
    mark.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.08,.94)', opacity: 1, offset: 0.6 }, { transform: 'scale(.97,1.03)', offset: 0.8 }, { transform: 'scale(1)' }],
      { duration: 620, easing: 'cubic-bezier(.3,1.3,.5,1)' });
    $('.dm-c').animate([{ strokeDashoffset: 315 }, { strokeDashoffset: 0 }], { duration: 640, easing: E, fill: 'backwards' });
    $('.dm-k').animate([{ strokeDashoffset: 70 }, { strokeDashoffset: 0 }], { duration: 360, delay: 460, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'backwards' });
    burst($('.done-burst'));
    $$('.done-kicker, .done-title > span, .done-lede').forEach((el, i) =>
      el.animate([{ opacity: 0, transform: 'translateY(18px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
        { duration: 700, delay: 520 + i * 70, easing: E, fill: 'backwards' }));
    $('.receipt').animate([{ opacity: 0, transform: 'translateY(40px) rotateX(14deg)' }, { opacity: 1, transform: 'none' }],
      { duration: 820, delay: 900, easing: E, fill: 'backwards' });
    $$('.rc-item').forEach((r, i) => r.animate([{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }],
      { duration: 500, delay: 1150 + i * 70, easing: E, fill: 'backwards' }));
    $$('.timeline li').forEach((li, i) => li.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
      { duration: 500, delay: 1300 + i * 90, easing: E, fill: 'backwards' }));
    $('.timeline').animate([{ '--fill': '0%' }, { '--fill': '12%' }], { duration: 900, delay: 1600, easing: E, fill: 'both' });
    $('.co-finish').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 1700, fill: 'backwards' });
  }
  function burst(host) {
    host.innerHTML = '';
    const cols = ['#C2A877', '#E9DCBC', '#1A1716', '#7F6743', '#F6F1E7'];
    for (let i = 0; i < 26; i++) {
      const p = document.createElement('i');
      p.style.background = cols[i % cols.length];
      if (i % 3 === 0) p.style.borderRadius = '50%';
      host.appendChild(p);
      const ang = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
      const d = 70 + Math.random() * 70;
      const x = Math.cos(ang) * d, y = Math.sin(ang) * d;
      const spin = (Math.random() * 540 - 270) | 0;
      // arc: fly out, then gravity pulls the piece down as it fades
      p.animate([
        { transform: 'translate(-50%,-50%) rotate(0) scale(.4)', opacity: 0 },
        { transform: 'translate(calc(-50% + ' + x * 0.75 + 'px), calc(-50% + ' + (y * 0.75 - 18) + 'px)) rotate(' + spin / 2 + 'deg) scale(1)', opacity: 1, offset: 0.35 },
        { transform: 'translate(calc(-50% + ' + x + 'px), calc(-50% + ' + (y + 46) + 'px)) rotate(' + spin + 'deg) scale(.7)', opacity: 0 }
      ], { duration: 1300 + Math.random() * 500, delay: 560, easing: 'cubic-bezier(.15,.7,.35,1)', fill: 'backwards' }).onfinish = () => p.remove();
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (busy || !valid()) return;
    if (step < 3) return setStep(step + 1, 1);
    pay();
  });
  $('.co-back').addEventListener('click', () => step > 0 && !busy && setStep(step - 1, -1));
  function openCheckout() {
    if (!MV.cartItems().length) return;
    MV.closeCart();
    coOpen = true;
    MV.lock();
    co.classList.remove('done');
    form.elements.pm[0].checked = true; // each checkout starts on Card
    $$('.pay-pane').forEach((p) => (p.hidden = p.dataset.pane !== 'card'));
    $$('.co-form input').forEach((i) => i.classList.remove('bad'));
    form.hidden = false;
    proc.hidden = true;
    $('.proc-otp').hidden = true;
    $('.co-steps').hidden = false;
    $('.co-progress').hidden = false;
    $$('.co-step').forEach((f) => f.classList.toggle('on', f.dataset.step === '0'));
    setStep(0);
    co.classList.add('on');
    co.setAttribute('aria-hidden', 'false');
    co.scrollTop = 0;
    setTimeout(() => form.querySelector('input').focus({ preventScroll: true }), 80);
  }
  function closeCheckout() {
    if (!coOpen || busy) return;
    coOpen = false;
    MV.unlock();
    $$('[data-pay]').forEach((i) => (i.value = ''));
    paintCard();
    co.classList.remove('on');
    co.setAttribute('aria-hidden', 'true');
  }
  $('.d-checkout').addEventListener('click', openCheckout);
  $('.co-close').addEventListener('click', closeCheckout);
  $('.co-finish').addEventListener('click', closeCheckout);

  /* ---------- newsletter ---------- */
  $('.news-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const i = $('#news-email'), msg = $('.news-msg');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value.trim())) { msg.textContent = 'Please enter a valid email address.'; return; }
    msg.textContent = 'Thank you — the next letter is on its way to you.';
    i.value = '';
  });

  /* ---------- Escape for every overlay, topmost first ---------- */
  MV.overlayEsc = () => {
    if (coOpen) { closeCheckout(); return true; }
    if (searchOpen) { closeSearch(); return true; }
    if (wishOpen) { closeWish(); return true; }
    if (pdpOpen) { closePDP(); return true; }
    return false;
  };

  /* =========================================================
     Scroll storytelling (GSAP + ScrollTrigger + Lenis)
     ========================================================= */
  function initMotion() {
    if (!window.gsap || !window.ScrollTrigger) return; // libraries unavailable: the page stays fully static and usable
    gsap.registerPlugin(ScrollTrigger);

    if (window.Lenis && !MV.reduced()) {
      const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
      MV.lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
      if (document.documentElement.classList.contains('locked')) lenis.stop();
    }

    const mm = gsap.matchMedia();
    mm.add({ motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 821px)' }, (ctx) => {
      const { motion, desktop } = ctx.conditions;
      if (!motion) return;
      document.documentElement.classList.add('pro-motion');

      /* Prologue: the frame opens into a full-bleed photograph, in 3D */
      const frame = $('.pro-frame');
      const startW = () => (desktop ? Math.min(innerWidth * 0.34, 440) : innerWidth * 0.62);
      gsap.set(frame, { translate: 'none' });
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.prologue', start: 'top top', end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true } });
      tl.fromTo(frame, { xPercent: -50, yPercent: -50, width: startW, height: () => startW() * 4 / 3, rotateX: 16, rotateY: -10, borderRadius: 2 },
        { xPercent: -50, yPercent: -50, width: () => document.documentElement.clientWidth + 2, height: () => innerHeight + 2, rotateX: 0, rotateY: 0, borderRadius: 0, ease: 'power2.inOut', duration: 1 }, 0)
        .fromTo('.pro-frame img', { scale: 1.3 }, { scale: 1, ease: 'none', duration: 1 }, 0)
        .to('.pro-shade', { opacity: 1, duration: 0.4 }, 0.55)
        .fromTo('.pro-bg-word', { scale: 1 }, { scale: 1.35, opacity: 0, duration: 0.8 }, 0)
        .to('.pro-side-l', { yPercent: -90, xPercent: -60, rotate: -6, opacity: 0, duration: 0.8 }, 0)
        .to('.pro-side-r', { yPercent: 80, xPercent: 60, rotate: 5, opacity: 0, duration: 0.8 }, 0)
        .fromTo('.pro-kicker', { opacity: 0, y: 20 }, { opacity: 0.8, y: 0, duration: 0.2 }, 0.62)
        .fromTo('.pro-title > *', { opacity: 0, yPercent: 60, rotateX: -50 }, { opacity: 1, yPercent: 0, rotateX: 0, stagger: 0.05, duration: 0.25, ease: 'power3.out' }, 0.66)
        .fromTo('.pro-sub', { opacity: 0, y: 20 }, { opacity: 0.82, y: 0, duration: 0.2 }, 0.82)
        .to({}, { duration: 0.15 });
      ScrollTrigger.refresh();

      /* Section titles: letters rise in 3D */
      $$('.split').forEach((t) => {
        if (!t.dataset.split) {
          t.dataset.split = 1;
          t.innerHTML = t.textContent.split('').map((c) => (c === ' ' ? ' ' : '<span class="ch">' + esc(c) + '</span>')).join('');
        }
        gsap.from($$('.ch', t), { yPercent: 70, rotateX: -80, opacity: 0, transformOrigin: '50% 100% -20px', stagger: 0.025, duration: 0.9, ease: 'power4.out',
          scrollTrigger: { trigger: t, start: 'top 85%' } });
      });
      gsap.from('.sec-lede, .filters', { opacity: 0, y: 24, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.sec-lede', start: 'top 90%' } });

      /* Collections: cards swing up out of depth */
      gsap.from('.col-card', { y: 120, rotateX: 18, opacity: 0, transformOrigin: '50% 100%', stagger: 0.1, duration: 1.2, ease: 'expo.out',
        clearProps: 'transform', scrollTrigger: { trigger: '.col-grid', start: 'top 80%' } });
      $$('.col-card .ph img').forEach((im) => gsap.fromTo(im, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: im.closest('.col-card'), scrub: true } }));

      /* Products: anticipation → reveal, batched */
      gsap.set('.p-card', { opacity: 0, y: 60 });
      ScrollTrigger.batch('.p-card', { start: 'top 92%', onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out', overwrite: true }) });

      /* Story: parallax photograph, words light up as you read */
      gsap.fromTo('.story-img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.story-hero', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from('.story-big span', { yPercent: 80, opacity: 0, rotateX: -40, stagger: 0.12, ease: 'power3.out', duration: 1,
        scrollTrigger: { trigger: '.story-hero', start: 'top 60%' } });
      const lead = $('.story-lead');
      if (!lead.dataset.split) { lead.dataset.split = 1; lead.innerHTML = lead.textContent.trim().split(/\s+/).map((w) => '<span class="wd">' + esc(w) + '</span>').join(' '); }
      gsap.to('.story-lead .wd', { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: lead, start: 'top 80%', end: 'bottom 45%', scrub: true } });
      gsap.fromTo('.story-fig.f1', { y: 80 }, { y: -40, ease: 'none', scrollTrigger: { trigger: '.story-cols', scrub: true } });
      gsap.fromTo('.story-fig.f2', { y: 160 }, { y: -100, ease: 'none', scrollTrigger: { trigger: '.story-cols', scrub: true } });
      $$('[data-count]').forEach((b) => {
        const o = { v: 0 }, to = +b.dataset.count;
        gsap.to(o, { v: to, duration: 1.8, ease: 'power2.out', onUpdate: () => (b.textContent = Math.round(o.v)), scrollTrigger: { trigger: b, start: 'top 85%' } });
      });

      /* Lookbook: pinned horizontal gallery with depth (desktop) */
      if (desktop) {
        const track = $('.lb-track');
        const dist = () => track.scrollWidth - innerWidth;
        const lb = gsap.to(track, { x: () => -dist(), ease: 'none',
          scrollTrigger: { trigger: '.lookbook', start: 'top top', end: () => '+=' + dist(), pin: '.lb-pin', scrub: 1, invalidateOnRefresh: true,
            onUpdate: (s) => {
              $('.lb-bar i').style.transform = 'scaleX(' + s.progress + ')';
              $('.lb-now').textContent = String(Math.min(MV.LOOKBOOK.length, 1 + Math.floor(s.progress * MV.LOOKBOOK.length))).padStart(2, '0');
            } } });
        $$('.lb-card').forEach((c) => {
          gsap.fromTo($('img', c), { xPercent: -8 }, { xPercent: 8, ease: 'none',
            scrollTrigger: { trigger: c, containerAnimation: lb, start: 'left right', end: 'right left', scrub: true } });
          gsap.fromTo(c, { rotateY: -14, z: -120, opacity: 0.4 }, { rotateY: 0, z: 0, opacity: 1, ease: 'power2.out',
            scrollTrigger: { trigger: c, containerAnimation: lb, start: 'left right', end: 'left 55%', scrub: true } });
        });
        gsap.set('.lb-track', { transformPerspective: 1400 });
      } else {
        $$('.lb-card').forEach((c) => gsap.from(c, { opacity: 0, y: 40, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'left 95%', horizontal: false } }));
      }

      /* Footer: giant wordmark rises */
      gsap.from('.f-giant', { yPercent: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.f-giant', start: 'top bottom', end: 'bottom bottom', scrub: true } });
      gsap.from('.news-title', { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.footer', start: 'top 75%' } });
      return () => document.documentElement.classList.remove('pro-motion');
    });

    window.addEventListener('load', () => ScrollTrigger.refresh());
  }
  if (document.readyState === 'complete' || window.gsap) initMotion();
  else window.addEventListener('DOMContentLoaded', initMotion);
})();
