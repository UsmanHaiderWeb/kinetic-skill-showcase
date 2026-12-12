(() => {
  const root = document.documentElement;
  const STATIC = /[?&]static/.test(location.search);
  root.classList.add(STATIC ? 'static' : 'js');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const fine = matchMedia('(pointer:fine)').matches;
  const ARROW = '<svg viewBox="0 0 16 16"><path fill="none" stroke="currentColor" stroke-width="2" d="M3 13 13 3m0 8.65V3H4.35"/></svg>';

  document.querySelectorAll('.split').forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="transition-delay:${(i * 0.025).toFixed(3)}s">${w.replace(/&/g, '&amp;')}</span></span>`).join(' ');
  });

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const d = +(el.dataset.delay || 0);
      setTimeout(() => el.classList.add('-in'), d);
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  const stagger = (sel, step) => document.querySelectorAll(sel).forEach((el, i, all) => { el.dataset.delay = (i % (all.length > 6 ? 4 : all.length)) * step; io.observe(el); });
  document.querySelectorAll('.reveal-up,.split,.Divider').forEach(el => io.observe(el));
  stagger('.Logoreel .item', 70);
  stagger('.Faq details', 60);
  stagger('.tile', 80);
  document.querySelectorAll('.cards .col:last-child .card').forEach(el => { el.dataset.delay = 120; });
  document.querySelectorAll('.entries .entry').forEach((el, i) => { el.dataset.delay = i * 100; });
  if (STATIC) document.querySelectorAll('.Divider,.split,.reveal-up').forEach(el => el.classList.add('-in'));

  const nav = document.querySelector('.Navbar');
  let lastY = scrollY;
  const onScrollHeader = () => {
    const y = scrollY;
    nav.classList.toggle('-fixed', y > 10);
    if (y < lastY - 2 && y > 10) nav.classList.add('-visible');
    else if (y > lastY + 2 || y <= 10) nav.classList.remove('-visible');
    lastY = y;
  };
  addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();
  const dd = document.querySelector('.nav.-dd');
  dd.querySelector('button').addEventListener('click', () => dd.classList.toggle('-open'));

  const items = [...document.querySelectorAll('.Feature .item')];
  const featMain = document.querySelector('.Feature .main');
  const measureFeat = () => {
    featMain.style.height = '';
    items.forEach(it => { const c = it.querySelector('.item__content'); it.style.setProperty('--h', c.scrollHeight + 'px'); });
    let full = 0;
    items.forEach(it => { const prev = it.style.getPropertyValue('--p'); it.style.setProperty('--p', 1); full += it.offsetHeight; it.style.setProperty('--p', prev || 0); });
    full += (items.length - 1) * parseFloat(getComputedStyle(featMain.firstElementChild).rowGap || 0);
    featMain.style.height = full + 'px';
  };
  const updFeat = () => {
    const vh = innerHeight;
    items.forEach((it, i) => {
      let p = 1;
      if (i > 0 && !STATIC) {
        const top = it.getBoundingClientRect().top;
        p = clamp((vh * 0.7 - top) / 258);
      }
      it.style.setProperty('--p', p.toFixed(4));
      it.style.setProperty('--e', (1 - (1 - p) * (1 - p)).toFixed(4));
      it.classList.toggle('-on', p > 0.5);
    });
  };

  const reel = document.querySelector('.Preview .main');
  const updReel = () => {
    const r = reel.getBoundingClientRect();
    const k = clamp((innerHeight - r.top) / (innerHeight + r.height));
    reel.style.setProperty('--py', (-10 + 20 * k).toFixed(2) + '%');
  };
  let ticking = false;
  const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; updFeat(); updReel(); }); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measureFeat(); updFeat(); updReel(); });
  const initFeat = () => { measureFeat(); updFeat(); updReel(); };
  document.fonts && document.fonts.ready.then(initFeat);
  addEventListener('load', initFeat);
  initFeat();

  const strings = [...document.querySelectorAll('.Divider')].map(el => ({
    el, path: el.querySelector('path'), w: 0, cx: 0, cy: 0, vx: 0, vy: 0, tx: 0, ty: 0, hover: false, left: 0
  }));
  const layoutStrings = () => strings.forEach(s => { s.w = s.el.offsetWidth; if (!s.hover) { s.cx = s.w / 2; s.cy = 100; } s.path.setAttribute('d', `M0,100 Q${s.cx},${s.cy} ${s.w},100`); });
  layoutStrings();
  addEventListener('resize', layoutStrings);
  let mouseY = -1, prevMouseY = -1;
  strings.forEach(s => {
    s.el.addEventListener('mouseenter', e => {
      const r = s.el.getBoundingClientRect();
      const dir = (e.clientY - prevMouseY) >= 0 ? 1 : -1;
      s.hover = true; s.tx = e.clientX - r.left; s.ty = 100 + dir * 35;
    });
    s.el.addEventListener('mousemove', e => { const r = s.el.getBoundingClientRect(); s.tx = e.clientX - r.left; });
    s.el.addEventListener('mouseleave', () => {
      s.hover = false;
      const dx = s.cx - s.w / 2, dy = s.cy - 100;
      s.vx = -dx * 21; s.vy = -dy * 21;
    });
  });

  const cur = document.querySelector('.Cursor');
  const curInner = cur.querySelector('.inner');
  const curText = cur.querySelector('.text');
  let mx = -100, my = -100, cx = -100, cy = -100, ang = 0, seen = false;
  addEventListener('mousemove', e => {
    prevMouseY = mouseY < 0 ? e.clientY : mouseY;
    mouseY = e.clientY;
    mx = e.clientX; my = e.clientY;
    if (!seen) { seen = true; cx = mx; cy = my; cur.classList.remove('-hidden'); }
  }, { passive: true });
  document.addEventListener('mouseleave', () => cur.classList.add('-hidden'));
  document.addEventListener('mouseenter', () => { if (seen) cur.classList.remove('-hidden'); });
  addEventListener('mousedown', () => cur.classList.add('-active'));
  addEventListener('mouseup', () => cur.classList.remove('-active'));
  document.addEventListener('mouseover', e => {
    const t = e.target.closest ? e.target : null;
    if (!t) return;
    const icon = t.closest('[data-cursor-icon]');
    const ptr = t.closest('a,button,summary,.Divider');
    cur.classList.toggle('-icon', !!icon);
    cur.classList.toggle('-pointer', !icon && !!ptr && !ptr.classList.contains('Divider'));
    if (icon && !curText.innerHTML) curText.innerHTML = ARROW;
  });

  let last = performance.now();
  const loop = now => {
    const dt = Math.min(64, now - last); last = now;
    const k = 1 - Math.pow(0.79, dt / 16.67);
    const dx = mx - cx, dy = my - cy;
    cx += dx * k; cy += dy * k;
    const dist = Math.hypot(mx - cx, my - cy);
    if (dist > 0.6) ang = Math.atan2(my - cy, mx - cx) * 180 / Math.PI;
    const st = Math.min(dist * 0.0015, 0.225);
    cur.style.transform = `translate(${cx.toFixed(2)}px,${cy.toFixed(2)}px) rotate(${ang.toFixed(2)}deg) scale(${(1 + st).toFixed(4)},${(1 - st).toFixed(4)})`;
    curInner.style.transform = `rotate(${(-ang).toFixed(2)}deg)`;

    const h = dt / 1000;
    strings.forEach(s => {
      if (!s.w) return;
      if (s.hover) {
        const kk = 1 - Math.pow(0.78, dt / 16.67);
        s.cx += (s.tx - s.cx) * kk; s.cy += (s.ty - s.cy) * kk; s.vx = s.vy = 0;
      } else {
        const w = 16, z = 0.22;
        const n = 4, hh = h / n;
        for (let i = 0; i < n; i++) {
          const axx = -w * w * (s.cx - s.w / 2) - 2 * z * w * s.vx;
          const ayy = -w * w * (s.cy - 100) - 2 * z * w * s.vy;
          s.vx += axx * hh; s.vy += ayy * hh; s.cx += s.vx * hh; s.cy += s.vy * hh;
        }
        if (Math.abs(s.cy - 100) < 0.01 && Math.abs(s.vy) < 0.05 && Math.abs(s.cx - s.w / 2) < 0.05) { s.cx = s.w / 2; s.cy = 100; s.vx = s.vy = 0; }
      }
      s.path.setAttribute('d', `M0,100 Q${s.cx.toFixed(2)},${s.cy.toFixed(2)} ${s.w},100`);
    });
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  window.__dbg = { strings, items, cursor: () => ({ cx, cy, ang }) };
})();
