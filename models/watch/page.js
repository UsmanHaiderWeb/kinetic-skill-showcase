const $ = i => document.getElementById(i), SIZE = 14e6;
if (new URLSearchParams(location.search).has('embed')) document.body.classList.add('embed');
document.querySelectorAll('footer button').forEach(b => { b.disabled = true; });
window.freeArea = () => { const e = document.body.classList.contains('embed'), h = document.querySelector('header').getBoundingClientRect(), f = document.querySelector('footer').getBoundingClientRect(), small = innerWidth <= 700 || innerHeight > innerWidth; return [!e && !small ? h.right + 12 : 14, !e && small ? h.bottom + 8 : 14, innerWidth - 14, e ? innerHeight - 14 : f.top - 14]; };
const progress = () => { let n = 0; for (const r of performance.getEntriesByType('resource')) n += r.encodedBodySize || 0; $('load').textContent = `Loading the watch, ${Math.min(99, Math.round(n / SIZE * 100))}%`; };
const start = () => {
  if (!window.ready || !window.drawn) { progress(); return setTimeout(start, 120); }
  window.onrun = v => { $('run').ariaPressed = v; $('run').textContent = v ? 'Pause the watch' : 'Run the watch'; };
  $('run').onclick = () => { clockNow().going ? pause() : play(); }; $('back').onclick = () => view('back'); $('move').onclick = () => view('move'); $('home').onclick = () => view('t040');
  if (calm()) setRate(.02); view('t040'); document.querySelectorAll('footer button').forEach(b => { b.disabled = false; });
  requestAnimationFrame(() => requestAnimationFrame(() => $('load').classList.add('off')));
};
start();
