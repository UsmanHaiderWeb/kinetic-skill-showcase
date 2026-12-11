(() => {
  const isStatic = /[?&]static\b/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  if (isStatic) root.classList.add('is-static');

  const wall = document.querySelector('.codewall');
  if (wall) {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz0123456789';
    let seed = 7, out = '';
    for (let i = 0; i < 520; i++) { seed = (seed * 9301 + 49297) % 233280; out += abc[Math.floor(seed / 233280 * abc.length)]; }
    wall.textContent = out;
  }

  document.querySelectorAll('.show-tabs, .subtabs').forEach(group => {
    group.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      group.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    });
  });

  document.querySelectorAll('.qa details').forEach(d => {
    d.addEventListener('toggle', () => {
      if (d.open) document.querySelectorAll('.qa details').forEach(o => { if (o !== d) o.open = false; });
    });
  });

  const trust = document.querySelector('.trust-r');
  if (trust && !isStatic) {
    trust.querySelectorAll('.tcol').forEach(c => { c.innerHTML += c.innerHTML; });
    trust.classList.add('marq');
  }
  const chips = document.querySelector('.chips');
  if (chips && !isStatic) chips.classList.add('slide');

  const targets = document.querySelectorAll('.center-head, .left-head, .fc, .mc, .agents h2, .feats .ft, .dgrid, .faq, .trust-l');
  if (!isStatic && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => {
      es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach((t, i) => {
      const r = t.getBoundingClientRect();
      if (r.top < innerHeight) return;
      t.classList.add('reveal');
      t.style.transitionDelay = (t.classList.contains('fc') || t.classList.contains('mc') || t.classList.contains('ft')) ? ((i % 3) * 70) + 'ms' : '0ms';
      io.observe(t);
    });
  }
})();
