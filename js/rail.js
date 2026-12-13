/* Maison Verrel — "The Rail" hero. Vanilla JS, one rAF loop. */
(function () {
  'use strict';
  const MV = window.MV, $ = MV.$, $$ = MV.$$;
  const root = document.documentElement, body = document.body;
  const hero = $('.hero'), page = $('.page'), zone = $('.rail-zone'), garmentsEl = $('.garments');
  const paths = { sh: $('.r-shadow'), tube: $('.r-tube'), hi: $('.r-hi') };
  const labelName = $('.label-name'), hintText = $('.hint-text'), thumbBar = $('.progress i');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const TAG_ROT = [-5, 4, -3, 6, -4, 3, -6, 4, -3, 5];

  let u = 1, W = 0, P = { top: 270, sag: 74, gap: 121, gs: 0.455, start: 113 }, phone = false;
  let reduced = MV.reduced();
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => (reduced = e.matches));
  const touchOnly = matchMedia('(hover: none)');
  const setHint = () => (hintText.textContent = touchOnly.matches ? 'Tap a piece · tap again to look closer' : 'Hover a piece · click to look closer');
  setHint();
  touchOnly.addEventListener('change', setHint);

  /* ---------- build the twenty pieces ---------- */
  const el = (cls, tag = 'div') => { const n = document.createElement(tag); n.className = cls; return n; };
  const pieces = MV.RAIL_ORDER.map((k, i) => {
    const g = el('g'), drop = el('drop'), sway = el('sway'), lift = el('lift');
    const side = el('face side'), front = el('face front'), tag = el('tag'), shadow = el('shadow');
    const hit = el('hit', 'button');
    hit.type = 'button';
    hit.setAttribute('aria-label', MV.GARMENT_NAMES[k] + ', $690');
    tag.textContent = '$690';
    tag.style.transform = 'rotate(' + TAG_ROT[i % 10] + 'deg)';
    lift.append(side, front, tag);
    sway.append(lift);
    drop.append(sway);
    g.append(shadow, drop, hit);
    garmentsEl.append(g);
    return { i, k, g, drop, sway, lift, side, front, tag, shadow, hit, off: 0, a: 0, av: 0, sideH: 0 };
  });

  /* ---------- layout ---------- */
  const railY = (x) => { const t = (x - W / 2) / (W / 2); return (P.top + P.sag * (1 - t * t)) * u; };
  const maxScroll = () => Math.max(0, (2 * P.start + 19 * P.gap) * u - W);

  function drawRail() {
    const y0 = railY(0), yc = 2 * railY(W / 2) - y0;
    const d = (o) => 'M0 ' + (y0 + o) + ' Q ' + W / 2 + ' ' + (yc + o) + ' ' + W + ' ' + (y0 + o);
    paths.sh.setAttribute('d', d(4 * u)); paths.sh.setAttribute('stroke-width', 3 * u);
    paths.tube.setAttribute('d', d(0)); paths.tube.setAttribute('stroke-width', 5.2 * u);
    paths.hi.setAttribute('d', d(-1.3 * u)); paths.hi.setAttribute('stroke-width', 1.1 * u);
  }

  function layout() {
    const iw = window.innerWidth, ih = window.innerHeight;
    if (!iw || !ih) return false; // hidden / collapsed frame: wait for the next resize
    phone = iw <= 820;
    u = phone ? Math.min(iw / 390, ih / 780) : Math.min(iw / 1440, ih / 900);
    root.style.setProperty('--u', u + 'px');
    const cs = getComputedStyle(root);
    const num = (n) => parseFloat(cs.getPropertyValue(n));
    P = { top: num('--rail-top'), sag: num('--rail-sag'), gap: num('--gap'), gs: num('--gs'), start: num('--start') };
    const s = P.gs * u;
    pieces.forEach((p) => {
      p.sideH = MV.paintFace(p.side, 'side', p.k, s);
      MV.paintFace(p.front, 'front', p.k, s);
      const sw = 110 * (P.gs / 0.48) * u, sh = 16 * u;
      Object.assign(p.shadow.style, { width: sw + 'px', height: sh + 'px', left: -sw / 2 + 'px', top: p.sideH + 4 * u - sh / 2 + 'px' });
      Object.assign(p.hit.style, { width: P.gap * u + 'px', left: (-P.gap * u) / 2 + 'px', height: p.sideH + 'px' });
    });
    W = page.clientWidth;
    drawRail();
    target = clamp(target, 0, maxScroll());
    if (qvOpen) placeQV(pieces[qvIdx].k);
    MV.u = u;
    return true;
  }

  /* ---------- scroll state + loop ---------- */
  let target = 0, cur = 0, vel = 0, last = performance.now(), hovIdx = -1, heroVisible = true;
  new IntersectionObserver((en) => (heroVisible = en[0].isIntersecting)).observe(hero);

  function frame(now) {
    const dt = Math.min(3, (now - last) / 16.667);
    last = now;
    const w = page.clientWidth;
    if (w && w !== W) { W = w; drawRail(); target = clamp(target, 0, maxScroll()); }
    if (heroVisible && W) {
      const prev = cur;
      cur += (target - cur) * (1 - Math.pow(1 - 0.085, dt));
      if (Math.abs(target - cur) < 0.02) cur = target;
      vel = dt > 0 ? (cur - prev) / dt : 0;
      const n = P.gs / 0.48;
      const kOff = 1 - Math.pow(1 - 0.16, dt);
      const swayT = clamp(-vel * 0.22, -7, 7);
      for (const p of pieces) {
        let to = 0;
        if (hovIdx >= 0) { const d = p.i - hovIdx; to = Math.sign(d) * [0, 50, 24, 9, 0][Math.min(Math.abs(d), 4)] * n * u; }
        p.off += (to - p.off) * kOff;
        const x = (P.start + p.i * P.gap) * u - cur + p.off;
        const y = railY(x) - 3 * u;
        p.g.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
        if (!reduced) {
          p.av += (swayT - p.a) * 0.05 * dt;
          p.av *= Math.pow(0.88, dt);
          p.a += p.av * dt;
          if (Math.abs(p.a) < 0.001 && Math.abs(p.av) < 0.001) p.a = p.av = 0;
          p.sway.style.transform = 'rotate(' + p.a.toFixed(3) + 'deg)';
        } else if (p.a) { p.a = p.av = 0; p.sway.style.transform = ''; }
      }
      const m = maxScroll();
      thumbBar.style.left = (m ? cur / m : 0) * 42 + '%';
    }
    requestAnimationFrame(frame);
  }

  /* ---------- hover: turn to face ---------- */
  function setHover(i) {
    if (hovIdx === i) return;
    if (hovIdx >= 0) pieces[hovIdx].g.classList.remove('hov');
    hovIdx = i;
    if (i >= 0) {
      pieces[i].g.classList.add('hov');
      labelName.textContent = MV.GARMENT_NAMES[pieces[i].k];
      body.classList.add('hovering');
    } else body.classList.remove('hovering');
  }

  let down = null, dragging = false, dragEndAt = 0, lastPT = 'mouse', adding = false;
  pieces.forEach((p) => {
    p.hit.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || dragging || adding || qvOpen) return;
      setHover(p.i);
    });
    p.hit.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse' && hovIdx === p.i) setHover(-1);
    });
    p.hit.addEventListener('focus', () => { if (!dragging && !qvOpen) setHover(p.i); });
    p.hit.addEventListener('blur', () => { if (hovIdx === p.i && lastPT !== 'touch') setHover(-1); });
    p.hit.addEventListener('click', (e) => {
      if (performance.now() - dragEndAt < 60 || adding) return;
      const keyboard = e.detail === 0;
      if (!keyboard && lastPT !== 'mouse' && hovIdx !== p.i) { setHover(p.i); return; } // touch: first tap turns
      openQV(p.i);
    });
  });

  /* ---------- drag with fling ---------- */
  zone.addEventListener('pointerdown', (e) => {
    lastPT = e.pointerType;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.pointerType !== 'mouse' && !e.target.closest('.hit')) setHover(-1);
    down = { x: e.clientX, y: e.clientY, t0: target, id: e.pointerId, s: [{ t: e.timeStamp, x: e.clientX }] };
    dragging = false;
  });
  window.addEventListener('pointermove', (e) => {
    if (!down || e.pointerId !== down.id) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!dragging) {
      if (Math.abs(dx) > 6 && (e.pointerType === 'mouse' || Math.abs(dx) > Math.abs(dy))) {
        dragging = true;
        zone.classList.add('dragging');
        setHover(-1);
        try { zone.setPointerCapture(e.pointerId); } catch (_) {}
      } else return;
    }
    target = clamp(down.t0 - dx * 1.15, 0, maxScroll());
    down.s.push({ t: e.timeStamp, x: e.clientX });
    while (down.s.length > 2 && e.timeStamp - down.s[0].t > 100) down.s.shift();
  });
  const endDrag = (e, cancel) => {
    if (!down || e.pointerId !== down.id) return;
    if (dragging) {
      const s = down.s, a = s[0], b = s[s.length - 1];
      const v = !cancel && b.t > a.t && e.timeStamp - b.t < 80 ? (b.x - a.x) / (b.t - a.t) : 0; // px/ms
      target = clamp(target - v * 260, 0, maxScroll());
      dragEndAt = performance.now();
    }
    dragging = false;
    down = null;
    zone.classList.remove('dragging');
  };
  window.addEventListener('pointerup', (e) => endDrag(e, false));
  window.addEventListener('pointercancel', (e) => endDrag(e, true));
  zone.addEventListener('dragstart', (e) => e.preventDefault());

  /* ---------- wheel: drives the rail, then hands over to the page ---------- */
  hero.addEventListener('wheel', (e) => {
    if (qvOpen) { e.preventDefault(); e.stopPropagation(); return; }
    let dx = e.deltaX, dy = e.deltaY;
    if (e.deltaMode === 1) { dx *= 16; dy *= 16; } else if (e.deltaMode === 2) { dx *= innerHeight; dy *= innerHeight; }
    const horiz = Math.abs(dx) > Math.abs(dy);
    const d = (horiz ? dx : dy) * 0.9;
    if (!horiz) {
      if (window.scrollY > 2 || MV.cartOpen) return;
      const m = maxScroll();
      if ((d > 0 && target >= m - 0.5) || (d < 0 && target <= 0.5)) return; // rail at its end: let the page scroll on
    }
    e.preventDefault();
    e.stopPropagation();
    target = clamp(target + d, 0, maxScroll());
  }, { passive: false });

  /* ---------- keys ---------- */
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (MV.overlayEsc && MV.overlayEsc()) return;
      if (qvOpen) closeQV(); else if (MV.cartOpen) MV.closeCart();
      return;
    }
    if (qvOpen || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && window.scrollY < innerHeight * 0.5) {
      e.preventDefault();
      target = clamp(target + (e.key === 'ArrowRight' ? 1 : -1) * P.gap * u, 0, maxScroll());
    }
  });

  /* ---------- quick-view ---------- */
  const qv = $('.qv'), qvImg = $('.qv-img'), rod = $('.qv-rod'), qFront = $('.qv-front'), qBack = $('.qv-back');
  const qInfo = $('.qv-info'), addBtn = $('.qv-add'), addTxt = $('.qv-add .t');
  let qvOpen = false, qvIdx = 0, qvToken = 0, qvSize = 'S', geo = { x: 0, y: 0, S: 1 };

  function placeQV(k) {
    if (!phone) geo = { x: 440 * u, y: 62 * u, S: 0.9 * u };
    else {
      const panelTop = page.clientHeight - 24 * u - qInfo.offsetHeight;
      const maxH = Math.max(MV.CROP.front[k][1], MV.CROP.back[k][1]) + 6;
      geo = { x: page.clientWidth / 2, y: 64 * u, S: Math.max(0.05 * u, Math.min(0.46 * u, (panelTop - 64 * u - 10 * u) / maxH)) };
    }
    qvImg.style.left = geo.x + 'px';
    qvImg.style.top = geo.y + 'px';
    MV.paintFace(qFront, 'front', k, geo.S);
    MV.paintFace(qBack, 'back', k, geo.S);
    rod.style.top = -geo.y + 'px';
    rod.style.height = geo.y + 'px';
  }
  /* transform that puts the qv layer's face onto a rect on the rail */
  function flightTo(rect, faceH) {
    const pr = page.getBoundingClientRect();
    const k = rect.height / faceH;
    const tx = rect.left + rect.width / 2 - pr.left - geo.x;
    const ty = rect.top - pr.top - geo.y;
    return 'translate(' + tx + 'px,' + ty + 'px) scale(' + k + ')';
  }
  const showingBack = () => qv.classList.contains('back');
  const currentFaceH = (k) => ((showingBack() ? MV.CROP.back[k][1] : MV.CROP.front[k][1]) + 6) * geo.S;

  function setView(v) {
    $$('.qv-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.view === v));
    MV.sheetReady[v].then(() => { if ($('.qv-tabs .on').dataset.view === v) qv.classList.toggle('back', v === 'back'); });
  }
  $$('.qv-tabs button').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
  $$('.qv-sizes button').forEach((b) => b.addEventListener('click', () => {
    $$('.qv-sizes button').forEach((x) => x.classList.toggle('on', x === b));
    qvSize = b.textContent;
  }));

  function openQV(i) {
    if (qvOpen || adding) return;
    const p = pieces[i];
    const token = ++qvToken;
    qvOpen = true;
    qvIdx = i;
    if (window.scrollY > 0) { MV.lenis ? MV.lenis.scrollTo(0, { immediate: true, force: true }) : window.scrollTo(0, 0); }
    MV.lock();
    $('.qv-count').textContent = i + 1 + ' / 20';
    $('.qv-name').textContent = $('.qv-meta-name').textContent = MV.GARMENT_NAMES[p.k];
    qv.classList.remove('back');
    setView('front');
    qvSize = 'S';
    $$('.qv-sizes button').forEach((x) => x.classList.toggle('on', x.textContent === 'S'));
    const srcEl = p.g.classList.contains('hov') ? p.front : p.side;
    const src = srcEl.getBoundingClientRect();
    setHover(-1);
    placeQV(p.k);
    p.g.classList.add('away');
    qvImg.getAnimations().forEach((a) => a.cancel());
    qv.classList.add('show');
    qv.setAttribute('aria-hidden', 'false');
    body.classList.add('qv-open');
    rod.classList.add('on');
    if (!reduced && src.height > 0) {
      qvImg.animate([{ transform: flightTo(src, currentFaceH(p.k)), opacity: 0.6 }, { transform: 'none', opacity: 1 }],
        { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
    setTimeout(() => { if (token === qvToken && qvOpen) $('.qv-close').focus({ preventScroll: true }); }, 60);
  }

  function closeQV(opts) {
    opts = opts || {};
    if (!qvOpen) return;
    qvOpen = false;
    const token = qvToken, p = pieces[qvIdx];
    body.classList.remove('qv-open');
    qv.setAttribute('aria-hidden', 'true');
    rod.classList.remove('on');
    MV.unlock();
    qvImg.getAnimations().forEach((a) => a.cancel());
    const finish = () => {
      if (token !== qvToken) return; // a newer open owns the layer now
      qv.classList.remove('show');
      p.g.classList.remove('away');
      qvImg.getAnimations().forEach((a) => a.cancel());
    };
    if (reduced || opts.instant) return finish();
    if (opts.noReturn) {
      finish();
      p.drop.animate([{ transform: 'translateY(' + -24 * u + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 520, delay: 260, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'backwards' });
      setTimeout(() => (p.av += 1.4), 260);
      return;
    }
    const dst = p.side.getBoundingClientRect();
    const a = qvImg.animate([{ transform: 'none', opacity: 1 }, { transform: flightTo(dst, currentFaceH(p.k)), opacity: 0 }],
      { duration: 520, easing: 'cubic-bezier(.55,0,.2,1)', fill: 'forwards' });
    a.onfinish = finish;
    p.hit.focus({ preventScroll: true });
  }
  $('.qv-close').addEventListener('click', () => closeQV());
  $('.qv-pdp').addEventListener('click', (e) => { e.preventDefault(); MV.openPDP && MV.openPDP({ type: 'rail', k: pieces[qvIdx].k }); });

  /* ---------- add to cart: fly into the bag ---------- */
  addBtn.addEventListener('click', () => {
    if (adding || !qvOpen) return;
    const p = pieces[qvIdx], size = qvSize;
    if (reduced) {
      MV.addToCart({ type: 'rail', k: p.k, size });
      closeQV({ instant: true });
      return;
    }
    adding = true;
    addBtn.classList.add('loading');
    addTxt.textContent = 'Adding…';
    setTimeout(() => {
      const face = showingBack() ? qBack : qFront;
      const r = face.getBoundingClientRect();
      const clone = face.cloneNode(false);
      clone.className = 'fly-clone';
      Object.assign(clone.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px',
        margin: '0', zIndex: 9999, pointerEvents: 'none', opacity: '1', transition: 'none' });
      document.body.appendChild(clone);
      closeQV({ noReturn: true });
      addBtn.classList.remove('loading');
      addTxt.textContent = 'Add to cart';
      MV.flyToBag(clone, r, () => {
        MV.addToCart({ type: 'rail', k: p.k, size });
        adding = false;
      });
    }, 1000);
  });

  MV.rail = { open: openQV, close: closeQV, isOpen: () => qvOpen };

  /* ---------- load sequence ---------- */
  let started = false;
  function startIntro() {
    if (started) return;
    started = true;
    root.classList.remove('is-loading');
    if (reduced) return;
    pieces.forEach((p, i) => {
      p.drop.animate([{ transform: 'translateY(' + -42 * u + 'px)', opacity: 0, filter: 'blur(6px)' }, { transform: 'none', opacity: 1, filter: 'blur(0px)' }],
        { duration: 620, delay: i * 70, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'backwards' });
      p.shadow.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: i * 70 + 300, easing: 'ease-out', fill: 'backwards' });
      setTimeout(() => { p.av += (i % 2 ? -1 : 1) * 1.6; }, i * 70 + 420);
    });
    $$('.headline .w').forEach((w, j) => {
      w.animate([{ filter: 'blur(12px)', opacity: 0, transform: 'translateY(' + 6 * u + 'px)' }, { filter: 'blur(0px)', opacity: 1, transform: 'none' }],
        { duration: 820, delay: 60 + j * 110, easing: 'cubic-bezier(.25,.8,.3,1)', fill: 'backwards' });
    });
    [$('.foot-left'), $('.progress'), $('.foot-right')].forEach((n, j) =>
      n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: [600, 680, 760][j], easing: 'ease-out', fill: 'backwards' }));
  }

  let laid = layout();
  window.addEventListener('resize', () => { laid = layout() || laid; });
  requestAnimationFrame(frame);
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.all([fontsReady, MV.sheetReady.side, MV.sheetReady.front]).then(() => { if (!laid) laid = layout(); startIntro(); });
  setTimeout(startIntro, 2500);
})();
