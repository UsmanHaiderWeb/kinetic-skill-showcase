(() => {
  const isStatic = /[?&]static\b/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  if (isStatic) root.classList.add('is-static');

  const tabGroups = document.querySelectorAll('.sdks, .cb-tabs, .ctabs, .seg, .files');
  tabGroups.forEach(group => {
    group.addEventListener('click', e => {
      const b = e.target.closest('button, i, li');
      if (!b || !group.contains(b) || b.parentElement !== group) return;
      [...group.children].forEach(x => x.classList.toggle('on', x === b));
    });
  });

  const copyUrl = document.querySelector('.urlbox');
  if (copyUrl) copyUrl.addEventListener('click', () => {
    const t = copyUrl.textContent.trim();
    if (navigator.clipboard) navigator.clipboard.writeText(t).catch(() => {});
  });

  const targets = document.querySelectorAll('.tile, .h2, .sub, .sdks, .codebox, .fcard, .win, .ed, .ft, .quote blockquote, .ctabs, .dash, .vc, .final h2');
  if (!isStatic && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => {
      es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach((t, i) => {
      if (t.getBoundingClientRect().top < innerHeight) return;
      t.classList.add('reveal');
      if (t.classList.contains('ft') || t.classList.contains('fcard') || t.classList.contains('vc')) t.style.transitionDelay = ((i % 3) * 70) + 'ms';
      io.observe(t);
    });
  }

  const nav = document.querySelector('.nav');
  if (nav && !isStatic) {
    const onScroll = () => nav.classList.toggle('stuck', scrollY > 40);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
})();
