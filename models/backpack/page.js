const $ = i => document.getElementById(i), COLORS = [['Green', 'Wasatch Green', '#6a6f5a'], ['Black', 'Black', '#2f2f2f']];
if (new URLSearchParams(location.search).has('embed')) document.body.classList.add('embed');
document.querySelectorAll('footer button').forEach(b => { b.disabled = true; });
let ask = 0, open = false;
const door = async v => { const id = ++ask; open = v; $('door').ariaPressed = v; $('door').textContent = v ? 'Close camera door' : 'Open camera door'; if (v) await turnTo('access'); if (id === ask) playDoor(v ? 'open' : 'closed'); };
const start = () => {
  if (!window.ready) return setTimeout(start, 60);
  view('angled'); document.querySelectorAll('footer button').forEach(b => { b.disabled = false; }); requestAnimationFrame(() => requestAnimationFrame(() => $('load').classList.add('off')));
  for (const [k, n, c] of COLORS) { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', c); b.ariaLabel = b.title = n; b.ariaPressed = k === 'Green'; b.onclick = () => { setColor(k); $('name').textContent = n; for (const e of $('colors').children) e.ariaPressed = e === b; }; $('colors').append(b); }
  $('door').onclick = () => door(!open); $('back').onclick = () => turnTo('back'); $('home').onclick = () => { if (open) door(false); turnTo('angled'); };
};
start();
