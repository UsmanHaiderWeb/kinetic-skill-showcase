(() => {
  const STATIC = document.documentElement.classList.contains('static');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  gsap.registerPlugin(ScrollTrigger);
  const CREAM = '#fffce1', GREY = '#7c7c6f', GREEN = '#0ae448';

  const header = $('#header');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  $$('.button--stroke').forEach(btn => {
    const fl = $('.button__flair', btn);
    if (!fl) return;
    const pt = e => { const r = btn.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    btn.addEventListener('mouseenter', e => { const p = pt(e); gsap.killTweensOf(fl); gsap.set(fl, { x: p.x, y: p.y, scale: 0 }); gsap.to(fl, { scale: 1, duration: 0.6, ease: 'expo.out' }); });
    btn.addEventListener('mouseleave', e => { const p = pt(e); gsap.killTweensOf(fl); gsap.set(fl, { x: p.x, y: p.y }); gsap.to(fl, { scale: 0, duration: 0.3, ease: 'power2.out' }); });
  });

  const heading = $('#home-hero-heading');
  const hero = {
    chs: $$('.ch', heading),
    a2: $('.home-hero__animate .La2 .ch'),
    star: $('.home-hero__flair--star'),
    windmill: $('.home-hero__flair--windmill svg'),
    bolt: $('.home-hero__flair--bolt'),
    tt: $('.home-hero__anything .tt'),
    worm: $('.home-hero__flair--worm img'),
    bang: $('.home-hero__anything .Li .ch'),
    g: $('.home-hero__anything .Lg .ch'),
    subtitle: $('.home-hero__subtitle .subtitle'),
    button: $('.home-hero__button')
  };
  gsap.to(hero.worm, { rotation: 14, scaleY: 0.86, duration: 0.55, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.timeline({ repeat: -1, repeatDelay: 1.6, delay: 2.4 }).to(hero.windmill, { rotation: '+=90', duration: 0.7, ease: 'back.out(2)' });

  if (STATIC) {
    gsap.set(hero.bang, { yPercent: 100 });
  } else {
    const swap = $$('.ch', heading).filter(c => c.querySelector('.g2'));
    const nc = $$('.ch.nc', heading);
    const plain = hero.chs.filter(c => !swap.includes(c) && c !== hero.tt && !nc.includes(c));
    const animSwap = swap.filter(c => c !== hero.bang);
    gsap.set(plain, { yPercent: 115 });
    gsap.set(nc, { autoAlpha: 0, yPercent: 35 });
    gsap.to(nc, { autoAlpha: 1, yPercent: 0, duration: 0.6, ease: 'power3.out', stagger: 0.35, delay: 0.55 });
    gsap.set(animSwap, { yPercent: 215 });
    gsap.set(hero.tt, { yPercent: 115 });
    gsap.set(hero.star, { visibility: 'visible', yPercent: 130, rotation: -90 });
    gsap.set(hero.bolt, { visibility: 'visible', scale: 0, transformOrigin: '50% 100%' });
    gsap.set(hero.g, { rotation: -28, skewX: -18, xPercent: 30 });
    gsap.set([hero.subtitle, hero.button], { visibility: 'visible', autoAlpha: 0 });
    gsap.set(hero.windmill.parentNode, { scale: 0 });
    const boltPath = $('#bolt-path');
    const boltRect = $('#bolt-rect');
    const tl = gsap.timeline({ delay: 0.25 });
    tl.to(plain.filter(c => c !== hero.a2), { yPercent: 0, duration: 0.8, ease: 'power3.out', stagger: { each: 0.07, from: 'random' } }, 0);
    tl.to(animSwap, { yPercent: 100, duration: 0.7, ease: 'power3.out', stagger: { each: 0.12, from: 'random' } }, 0.1);
    tl.to(hero.star, { yPercent: 0, rotation: 0, duration: 0.7, ease: 'back.out(1.6)' }, 0.05);
    tl.to(hero.star.querySelector('svg'), { rotation: 360, duration: 1.6, ease: 'power1.inOut' }, 0.3);
    tl.to(hero.windmill.parentNode, { scale: 1, duration: 0.6, ease: 'back.out(2)' }, 0.2);
    tl.to(hero.bolt, { scale: 1, duration: 0.5, ease: 'back.out(2)' }, 0.5);
    if (boltPath) {
      const len = boltPath.getTotalLength();
      tl.fromTo(boltPath, { strokeDasharray: len + ' ' + len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut' }, 0.5);
    }
    if (boltRect) tl.fromTo(boltRect, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.6, ease: 'power2.inOut' }, 1.0);
    tl.to(hero.g, { rotation: 0, skewX: 0, xPercent: 0, duration: 0.9, ease: 'elastic.out(1,0.6)' }, 1.0);
    tl.to(animSwap, { yPercent: 0, duration: 0.6, ease: 'power3.inOut', stagger: 0.15 }, 1.3);
    tl.to(hero.star, { yPercent: 130, duration: 0.5, ease: 'power3.in' }, 1.6);
    tl.to(hero.a2, { yPercent: 0, duration: 0.6, ease: 'power3.out' }, 1.9);
    tl.to(hero.bolt, { scale: 0, duration: 0.45, ease: 'back.in(2)' }, 2.5);
    tl.to(hero.tt, { yPercent: 0, duration: 0.6, ease: 'power3.out' }, 2.75);
    tl.to(hero.subtitle, { autoAlpha: 1, duration: 0.6, ease: 'power2.out' }, 2.3);
    tl.fromTo(hero.subtitle.querySelectorAll('.subtitle__brace'), { scaleY: 0 }, { scaleY: 1, duration: 0.6, ease: 'power3.out' }, 2.3);
    tl.to(hero.button, { autoAlpha: 1, duration: 0.6, ease: 'power2.out' }, 2.6);
    tl.fromTo(hero.button, { y: 20 }, { y: 0, duration: 0.7, ease: 'power3.out' }, 2.6);
    tl.to(hero.bang, { yPercent: 100, duration: 0.55, ease: 'back.out(1.8)' }, 4.1);
  }

  const cta = $('.cta-btn');
  if (cta) {
    const words = $$('.cta-btn__word', cta);
    const fls = $$('.cta-btn__flair', cta);
    const icons = $$('.button__icon svg', cta);
    let busy = false;
    cta.addEventListener('mouseenter', () => {
      if (busy) return;
      busy = true;
      const tl = gsap.timeline({ onComplete: () => { busy = false; } });
      tl.to(words[0], { x: -14, duration: 0.35, ease: 'power3.out' }, 0)
        .to(words[1], { x: 14, duration: 0.35, ease: 'power3.out' }, 0)
        .to(icons, { yPercent: '+=140', duration: 0.4, ease: 'power3.inOut' }, 0)
        .set(icons, { yPercent: 0 }, 0.45);
      const pts = [[-36, -96, -140], [10, -118, 160], [44, -84, 220], [-6, -70, -200]];
      fls.forEach((f, i) => {
        const [x, y, r] = pts[i % pts.length];
        tl.fromTo(f, { opacity: 1, x: 0, y: 10, scale: 0, rotation: 0 }, { x, y, scale: 1, rotation: r * 0.5, duration: 0.55, ease: 'power3.out' }, 0.28 + i * 0.05)
          .to(f, { y: y + 70, x: x * 1.3, rotation: r, opacity: 0, scale: 0.5, duration: 0.8, ease: 'power1.in' }, 0.85 + i * 0.06);
      });
      tl.to(words, { x: 0, duration: 0.5, ease: 'power3.inOut' }, 0.5);
    });
  }

  const scramble = (word) => {
    const chars = $$('.c', word);
    const orig = chars.map(c => c.textContent);
    const set = 'abcdefghijklmnopqrstuvwxyz!<>-_/[]{}=+*^?#';
    const dur = 600, t0 = performance.now();
    word.style.color = GREEN;
    const tick = now => {
      const k = (now - t0) / dur;
      chars.forEach((c, i) => {
        const at = (i + 1) / chars.length * 0.8;
        if (k >= at) { c.textContent = orig[i]; c.style.transform = ''; }
        else { c.textContent = set[(Math.random() * set.length) | 0]; c.style.transform = 'translateY(' + ((Math.random() - 0.5) * 18).toFixed(1) + 'px)'; }
      });
      if (k < 1) requestAnimationFrame(tick);
      else gsap.to(word, { color: CREAM, duration: 0.4, delay: 0.1, clearProps: 'color' });
    };
    requestAnimationFrame(tick);
  };
  if (!STATIC) {
    $$('.home-intro__highlight-word').forEach(w => ScrollTrigger.create({ trigger: w, start: 'top 90%', once: true, onEnter: () => scramble(w) }));
    const fw = $('.home-intro__flair-wrapper');
    if (fw) {
      const strokes = $$('.home-intro__line-flower path', fw);
      strokes.forEach(p => { const l = p.getTotalLength ? p.getTotalLength() : 0; if (l) gsap.set(p, { strokeDasharray: l, strokeDashoffset: l }); });
      const others = $$('.home-intro__flair-one, .home-intro__flair-two, .home-intro__flair-three', fw);
      gsap.set(others, { scale: 0 });
      ScrollTrigger.create({ trigger: fw, start: 'top 85%', once: true, onEnter: () => {
        gsap.to(strokes, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut', stagger: 0.05 });
        gsap.to(others, { scale: 1, rotation: 180, duration: 0.8, ease: 'back.out(2)', stagger: 0.12, delay: 0.5 });
        gsap.to(strokes, { strokeDashoffset: (i, p) => -p.getTotalLength(), duration: 1, ease: 'power2.inOut', delay: 1.8 });
        gsap.to(others, { scale: 0, duration: 0.5, ease: 'back.in(2)', stagger: 0.08, delay: 2 });
      } });
    }
  }

  if (!STATIC) {
    const pink = $('.home-animate__intro-heading--pink');
    const orange = $('.home-animate__intro-heading--orange');
    const itext = $('.home-animate__intro-text p.body-m');
    const shapes = $$('.home-animate__intro-flair > *');
    gsap.set(pink, { scale: 0, rotation: -6, transformOrigin: '0% 100%' });
    gsap.set(orange, { rotationX: -100, transformOrigin: '50% 0%', autoAlpha: 0 });
    gsap.set(itext, { clipPath: 'inset(0% 0% 100% 0%)' });
    gsap.set(shapes, { scale: 0 });
    ScrollTrigger.create({ trigger: pink, start: 'top 95%', once: true, onEnter: () => gsap.to(pink, { scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(1.7)' }) });
    ScrollTrigger.create({ trigger: orange, start: 'top 82%', once: true, onEnter: () => gsap.to(orange, { rotationX: 0, autoAlpha: 1, duration: 0.8, ease: 'back.out(1.4)' }) });
    ScrollTrigger.create({ trigger: itext, start: 'top 98%', once: true, onEnter: () => gsap.to(itext, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'steps(3)' }) });
    ScrollTrigger.create({ trigger: '.home-animate__intro-flair', start: 'top 70%', once: true, onEnter: () => gsap.to(shapes, { scale: 1, duration: 0.8, ease: 'back.out(1.8)', stagger: 0.08 }) });
  }

  $$('.subtitle').filter(sb => !sb.closest('.home-hero')).forEach(sb => {
    if (STATIC) return;
    const br = $$('.subtitle__brace', sb), lab = $('.subtitle__label', sb);
    gsap.set(sb, { visibility: 'visible' });
    gsap.set(lab, { autoAlpha: 0, y: 8 });
    gsap.set(br[0], { x: () => sb.offsetWidth / 2 - 14 });
    gsap.set(br[1], { x: () => -(sb.offsetWidth / 2 - 14), rotation: 180 });
    ScrollTrigger.create({ trigger: sb, start: 'top 99%', once: true, onEnter: () => {
      gsap.to(br, { x: 0, duration: 0.8, ease: 'power3.inOut' });
      gsap.to(lab, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out', delay: 0.45 });
    } });
  });

  const mm = gsap.matchMedia();
  mm.add('(min-width: 77.5rem)', () => {
    const wrap = $('.home-animate__wrapper');
    const hz = gsap.to(wrap, {
      x: () => -(wrap.scrollWidth - innerWidth), ease: 'none',
      scrollTrigger: { trigger: wrap, start: 'top top', end: '+=3000', pin: true, scrub: true, invalidateOnRefresh: true }
    });
    const ca = (targets, from, to, start = 'left 92%', end = 'left 62%', extra = {}) => {
      if (!targets || (targets.length === 0)) return;
      gsap.fromTo(targets, from, Object.assign({ ease: 'power2.out', scrollTrigger: Object.assign({ trigger: extra.trigger || (targets.length ? targets[0] : targets), containerAnimation: hz, start, end, scrub: true }) }, to));
    };
    const words = sel => $$(sel).filter(e => e.textContent.trim());
    words('.home-animate__text-group--add > span:not(.home-animate__personality-wrap):not(.home-animate__huge), .home-animate__text-group--eases > span:not(.home-animate__custom):not(.home-animate__curve-wrap):not(.home-animate__text-group)').forEach(w =>
      ca(w, { yPercent: 55, color: GREY, autoAlpha: 0 }, { yPercent: 0, color: CREAM, autoAlpha: 1 }, 'left 73%', 'left 55%'));
    const pers = $$('.home-animate__personality > .c');
    pers.forEach(c => ca(c, { yPercent: 70, color: GREY, autoAlpha: 0 }, { yPercent: 0, color: CREAM, autoAlpha: 1 }, 'left 74%', 'left 58%'));
    const huge = $('.home-animate__huge > span');
    if (huge) { gsap.set(huge, { display: 'inline-block', transformOrigin: '0% 80%' }); ca(huge, { scale: 1.6, color: GREY, autoAlpha: 0 }, { scale: 1, color: CREAM, autoAlpha: 1 }, 'left 66%', 'left 42%', { trigger: $('.home-animate__huge') }); }
    ca($('.home-animate__icon--hand svg'), { rotation: -35, transformOrigin: '50% 100%', scale: 0.4 }, { rotation: 15, scale: 1 }, 'left 82%', 'left 45%');
    ca($('.home-animate__icon--circle svg'), { rotation: -160, scale: 0.3 }, { rotation: 40, scale: 1 }, 'left 72%', 'left 40%');
    ca($('.home-animate__text--purple-gradient'), { yPercent: -120, rotation: -25, autoAlpha: 0 }, { yPercent: 0, rotation: 0, autoAlpha: 1 }, 'left 100%', 'left 80%');
    ca($('.home-animate__text--orange-gradient'), { yPercent: 120, rotation: 30, autoAlpha: 0 }, { yPercent: 0, rotation: 0, autoAlpha: 1 }, 'left 100%', 'left 78%');
    const sup = $('.home-animate__text-group--super .home-animate__text--green');
    ca(sup, { rotation: -32, autoAlpha: 0.4 }, { rotation: 0, autoAlpha: 1, ease: 'back.out(2)' }, 'left 76%', 'left 56%');
    const pp = $$('.home-animate__plug-and-play-wrap span span span');
    ca(pp, { scale: 0, display: 'inline-block' }, { scale: 1, stagger: 0.25, ease: 'back.out(2)' }, 'left 72%', 'left 52%', { trigger: $('.home-animate__plug-and-play-wrap') });
    ca($('.home-animate__icon--asterisk svg'), { rotation: -180 }, { rotation: 180, ease: 'none' }, 'left 105%', 'left 20%', { trigger: $('.home-animate__text-group--super') });
    ca($('.home-animate__icon--asterisk'), { scale: 0 }, { scale: 1, ease: 'back.out(2)' }, 'left 135%', 'left 110%', { trigger: $('.home-animate__text-group--super') });
    const curvePaths = $$('#home-animate__icon--curve path');
    curvePaths.forEach(p => { const l = p.getTotalLength(); gsap.set(p, { strokeDasharray: l + ' ' + l }); ca(p, { strokeDashoffset: l }, { strokeDashoffset: 0 }, 'left 100%', 'left 55%', { trigger: $('.home-animate__icon--curve') }); });
    ca($$('.home-animate__icon--curve .curve-toggle'), { autoAlpha: 0, scaleX: 0.2 }, { autoAlpha: 1, scaleX: 1, stagger: 0.3 }, 'left 100%', 'left 55%', { trigger: $('.home-animate__icon--curve') });
    ca($$('.home-animate__custom > .c'), { rotationX: -95, color: GREY }, { rotationX: 0, color: CREAM, stagger: 0.07 }, 'left 96%', 'left 62%', { trigger: $('.home-animate__custom') });
    ca($$('.home-animate__curves > .c'), { rotationX: -95, color: GREY }, { rotationX: 0, color: CREAM, stagger: 0.07 }, 'left 96%', 'left 62%', { trigger: $('.home-animate__curves') });
    const curveIcon = $('.home-animate__curve-wrap .home-animate__icon');
    if (curveIcon) ca(curveIcon, { autoAlpha: 0, yPercent: 30 }, { autoAlpha: 1, yPercent: 0 }, 'left 100%', 'left 70%');
    const ch = '.home-animate__text-group--choreograph ';
    ca($(ch + '.home-animate__text--pink'), { xPercent: 40, rotation: 8, autoAlpha: 0 }, { xPercent: 0, rotation: 0, autoAlpha: 1, ease: 'back.out(1.5)' }, 'left 104%', 'left 82%');
    ca($(ch + '.home-animate__icon--key'), { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, ease: 'back.out(2)' }, 'left 80%', 'left 62%');
    ca($(ch + '.home-animate__text--orange'), { xPercent: 30 }, { xPercent: 0, ease: 'back.out(1.5)' }, 'left 115%', 'left 90%');
    ca($(ch + '.home-animate__text--green'), { yPercent: -160, rotation: -10, autoAlpha: 0 }, { yPercent: 0, rotation: 0, autoAlpha: 1, ease: 'back.out(1.6)' }, 'left 100%', 'left 74%');
    words('.home-animate__text-group--snap > span:not(.home-animate__diamond):not(.home-animate__snap)').forEach(w => ca(w, { yPercent: 55, color: GREY, autoAlpha: 0 }, { yPercent: 0, color: CREAM, autoAlpha: 1 }, 'left 73%', 'left 55%'));
    ca($('.home-animate__diamond svg'), { rotation: -225, scale: 0 }, { rotation: 0, scale: 1, ease: 'back.out(1.6)' }, 'left 80%', 'left 62%');
    const snaps = $$('.home-animate__snap span');
    if (snaps.length === 2) {
      gsap.set(snaps[1], { autoAlpha: 0 });
      ca(snaps[0], { rotation: -70, autoAlpha: 0 }, { rotation: 0, autoAlpha: 1, ease: 'back.out(2.5)' }, 'left 78%', 'left 60%', { trigger: $('.home-animate__snap') });
    }
    return () => {};
  });

  const squares = $$('.home-tools-ui-square');
  squares.forEach((s, i) => gsap.set(s, { opacity: i % 2 ? 0 : 1 }));
  const sPath = $('#home-tools-scroll-path'), sMask = $('#home-tools-scroll-mask'), sBall = $('#home-tools-scroll-ball');
  if (sMask) gsap.set(sMask, { strokeDasharray: 'none', stroke: 'none' });
  if (sBall) gsap.set(sBall, { attr: { transform: 'translate(0 0)' } });
  if (!STATIC) {
    const st = (trigger, start, end) => ({ trigger, start, end, scrub: true });
    if (sPath && sMask && sBall) {
      const L = sPath.getTotalLength(), p0 = sPath.getPointAtLength(0);
      gsap.set(sMask, { stroke: 'var(--color-just-black)', strokeDasharray: L + ' ' + (L + 10) });
      const o = { p: 0 };
      const draw = () => { const pt = sPath.getPointAtLength(o.p * L); sBall.setAttribute('transform', 'translate(' + (pt.x - p0.x).toFixed(2) + ' ' + (pt.y - p0.y).toFixed(2) + ')'); sMask.style.strokeDashoffset = (-o.p * L).toFixed(2); };
      draw();
      gsap.to(o, { p: 1, ease: 'none', onUpdate: draw, scrollTrigger: st('#home-tools-scroll', 'top 100%', 'top 62%') });
    }
    const sq = $('#home-tools-svg-square-large'), cs = $('.home-tools-svg-circle-small');
    if (sq) gsap.fromTo(sq, { scale: 0, transformOrigin: '100% 0%' }, { scale: 1, ease: 'power1.inOut', scrollTrigger: st('#home-tools-svg', 'top 100%', 'top 55%') });
    if (cs) gsap.fromTo(cs, { scale: 0.3, transformOrigin: '50% 50%' }, { scale: 1, ease: 'power1.out', scrollTrigger: st('#home-tools-svg', 'top 100%', 'top 55%') });
    const tsq = $('#home-tools-text-square-wrapper'), tci = $('#home-tools-text-circle-wrapper');
    if (tsq && tci) {
      const tl = gsap.timeline({ scrollTrigger: st('#home-tools-text', 'top 100%', 'top 50%') });
      tl.fromTo(tsq, { xPercent: 0, yPercent: 0, rotation: 0 }, { xPercent: 100, yPercent: 100, rotation: 90, ease: 'power2.inOut' }, 0)
        .fromTo(tci, { xPercent: 0, yPercent: 0 }, { xPercent: -100, yPercent: -100, ease: 'power2.inOut' }, 0)
        .fromTo('#home-tools-text-te', { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1 }, 0.2)
        .fromTo('#home-tools-text-xt', { yPercent: -60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1 }, 0.3);
    }
    if (squares.length === 9) {
      const tl = gsap.timeline({ scrollTrigger: st('#home-tools-ui', 'top 100%', 'top 50%') });
      squares.forEach((s, i) => {
        if (i % 2) return;
        const r = (i / 3) | 0, c = i % 3;
        tl.fromTo(s, { xPercent: (1 - c) * 100, yPercent: (1 - r) * 100 }, { xPercent: 0, yPercent: 0, ease: 'power2.inOut' }, 0);
      });
    }
  }

  const bItems = $$('.brands__item');
  if (!STATIC && bItems.length) {
    let cur = 0;
    const words = j => bItems.map(it => it.querySelector('.bw' + j));
    gsap.set(words(1).concat(words(2)), { yPercent: 110, visibility: 'visible' });
    const step = () => {
      const nx = (cur + 1) % 3;
      gsap.to(words(cur), { yPercent: -110, duration: 0.6, ease: 'power3.inOut', stagger: 0.07 });
      gsap.fromTo(words(nx), { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: 'power3.inOut', stagger: 0.07, delay: 0.1 });
      cur = nx;
    };
    ScrollTrigger.create({ trigger: '.brands', start: 'top 85%', once: true, onEnter: () => setInterval(step, 3000) });
  }

  const sItems = $$('.showcase__item');
  if (sItems.length) {
    const wrapEl = $('.showcase__wrap');
    const titles = $$('.showcase__titles p'), toolsP = $$('.showcase__tools p');
    const N = sItems.length;
    let idx = 0, pos = 0;
    const W = () => sItems[0].offsetWidth;
    const place = () => sItems.forEach((it, i) => {
      let d = ((i - pos) % N + N) % N;
      if (d > N / 2) d -= N;
      gsap.set(it, { x: (d + 1 - i) * W() });
    });
    const setActive = () => {
      const a = ((idx % N) + N) % N;
      sItems.forEach((it, i) => it.classList.toggle('showcase__item--active', i === a));
      titles.forEach((t, i) => t.classList.toggle('active', i === a));
      toolsP.forEach((t, i) => t.classList.toggle('active', i === a));
      sItems.forEach((it, i) => { const v = it.querySelector('video'); if (v) { if (i === a) v.play().catch(() => {}); else v.pause(); } });
    };
    const go = d => { idx += d; setActive(); gsap.to({ p: pos }, { p: idx, duration: 0.9, ease: 'power3.inOut', onUpdate() { pos = this.targets()[0].p; place(); } }); };
    place(); setActive();
    addEventListener('resize', place);
    const prev = $('.showcase__controls .prev'), next = $('.showcase__controls .next');
    prev && prev.addEventListener('click', () => go(-1));
    next && next.addEventListener('click', () => go(1));
    let sx = null;
    wrapEl.addEventListener('pointerdown', e => { sx = e.clientX; wrapEl.classList.add('is-moving'); });
    addEventListener('pointerup', e => { if (sx === null) return; const dx = e.clientX - sx; sx = null; wrapEl.classList.remove('is-moving'); if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); });
  }

  addEventListener('load', () => ScrollTrigger.refresh());
  window.__dbg = { ready: true };
})();
