(function () {
  const isStatic = document.documentElement.classList.contains('static');
  gsap.registerPlugin(ScrollTrigger);
  let lenis = null;
  if (!isStatic && window.Lenis && !/nolenis/.test(location.search)) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  window.__lenis = lenis;

  const overlay = document.querySelector('.home-loader__overlay');
  const pct = document.querySelector('.home-loader__indicator span');
  const persist = document.querySelector('.js-loader-persisting');
  const skip = document.querySelector('.home-loader__skip');
  const t0 = performance.now();
  let shown = 0, done = false;
  function tick() {
    const p = Math.min(1, window.__hqProgress || 0);
    shown += (p - shown) * 0.12;
    if (pct) pct.textContent = Math.round(shown * 100) + '%';
    if (!done && document.documentElement.classList.contains('gl-ready') && performance.now() - t0 > 2200) {
      done = true;
      if (pct) pct.textContent = '100%';
      if (overlay) { overlay.classList.add('is-off'); setTimeout(() => { overlay.style.display = 'none'; }, 750); }
      setTimeout(() => {
        window.__hqIntro = true;
        if (persist) persist.classList.add('is-on');
        if (skip) skip.classList.remove('home-loader__skip--hidden');
      }, 400);
      return;
    }
    requestAnimationFrame(tick);
  }
  if (isStatic) { window.__hqIntro = true; if (persist) persist.classList.add('is-on'); }
  else requestAnimationFrame(tick);

  const cta = document.querySelector('.js-section-4');
  if (skip) skip.querySelector('button').addEventListener('click', () => {
    const y = cta.getBoundingClientRect().top + scrollY;
    if (lenis) lenis.scrollTo(y, { duration: 2.5 }); else scrollTo({ top: y, behavior: 'smooth' });
  });
  if (cta && skip) ScrollTrigger.create({ trigger: cta, start: 'top 80%', end: 'max', onToggle: s => { skip.style.opacity = s.isActive ? '0' : ''; skip.style.pointerEvents = s.isActive ? 'none' : ''; } });

  const s0 = document.querySelector('.js-section-0');
  if (!isStatic && s0 && persist) {
    const flick = on => gsap.timeline()
      .call(() => persist.classList.toggle('is-gone', on), null, 0.2)
      .call(() => persist.classList.toggle('is-gone', !on), null, 0.24)
      .call(() => persist.classList.toggle('is-gone', on), null, 0.28);
    let gone = false;
    ScrollTrigger.create({ trigger: s0, start: 'bottom 99%', end: 'bottom 98%',
      onEnter: () => { gone = true; flick(true); },
      onEnterBack: () => { gone = false; flick(false); },
      onLeave: () => { if (!gone) { gone = true; flick(true); } } });
  }

  if (!isStatic) {
    let cur = -1;
    const hides = [];
    document.querySelectorAll('.main-sections.js-section').forEach((sec, k) => {
      const inner = sec.querySelector('.js-section-inner');
      if (!inner) return;
      const q = c => sec.querySelector(c);
      const title = q('.main-sections__title'), sub = q('.main-sections__subtitle'), subT = q('.main-sections__subtitle-text'),
        desc = q('.main-sections__description'), cnt = q('.main-sections__count'), cntT = q('.main-sections__count-text');
      const parts = [title, sub, subT, desc, cnt, cntT].filter(Boolean);
      gsap.set(inner, { autoAlpha: 0 });
      const show = () => {
        if (cur >= 0 && cur !== k && hides[cur]) hides[cur](true);
        cur = k;
        gsap.killTweensOf(parts); gsap.killTweensOf(inner);
        gsap.set(inner, { autoAlpha: 1 });
        const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
        if (title) tl.fromTo(title, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7 }, 0);
        if (subT) tl.fromTo(subT, { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0);
        if (sub) tl.fromTo(sub, { opacity: 0, x: 50 }, { opacity: 1, x: 0, duration: 1 }, 0);
        if (desc) tl.fromTo(desc, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.7 }, 0.1);
        if (cntT) tl.fromTo(cntT, { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0);
        if (cnt) tl.fromTo(cnt, { opacity: 0, x: '25%' }, { opacity: 1, x: '0%', duration: 0.6, ease: 'power2.inOut' }, 0);
      };
      const hide = instant => {
        if (cur === k) cur = -1;
        gsap.killTweensOf(parts); gsap.killTweensOf(inner);
        if (instant) gsap.set(inner, { autoAlpha: 0 }); else gsap.to(inner, { autoAlpha: 0, duration: 0.4 });
      };
      hides[k] = hide;
      ScrollTrigger.create({ trigger: sec, start: 'top-=8% top', end: 'top+=108% top',
        onEnter: show, onEnterBack: show, onLeave: () => hide(), onLeaveBack: () => hide() });
    });
  }

  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');
  if (toggle && nav) toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('hide') === false;
    toggle.classList.toggle('closed', !open);
    toggle.querySelector('.button-icon').classList.toggle('closed', !open);
  });

  const dim = document.createElement('div');
  dim.className = 'hq-dim';
  document.querySelector('#gl').after(dim);
  function dimUpdate() {
    const s4 = cta.getBoundingClientRect().top + scrollY;
    const a = s4 - innerHeight * 0.75, b = s4 - innerHeight * 0.3;
    const k = Math.min(1, Math.max(0, (scrollY - a) / (b - a)));
    dim.style.opacity = (k * k * (3 - 2 * k)).toFixed(3);
    requestAnimationFrame(dimUpdate);
  }
  if (cta) requestAnimationFrame(dimUpdate);
  addEventListener('load', () => ScrollTrigger.refresh());
})();
