const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ico = (id, cls = 'ico', st = '') => `<svg class="${cls}" ${st}><use href="#i-${id}"/></svg>`;

const STRIPES = {
  loop: { bars: [[-90, -300, 560, 70], [-10, -320, 620, 70], [70, -280, 560, 70]], lines: [] },
  hero: { bars: [[-205, -360, 690, 86], [-110, -455, 870, 88], [-15, -430, 905, 88], [80, -385, 860, 88], [175, -300, 720, 86]], lines: [[-330, -900, 1500], [-420, -760, 1300], [-520, -600, 1100], [310, -800, 1400], [400, -700, 1250], [490, -560, 1000]] },
  screen: { bars: [[-160, -420, 820, 92], [-60, -460, 900, 92], [40, -420, 860, 92], [140, -360, 760, 92]], lines: [] },
  snip: { bars: [[-150, -240, 620, 70], [-70, -300, 700, 70], [10, -280, 680, 70], [90, -220, 600, 70], [170, -160, 520, 70]], lines: [] },
  foot: { cls: 'fb', bars: [[95, -260, 620, 110, .8], [-28, -181, 520, 70, .8], [-114, -68, 430, 44, .8], [-189, 33, 360, 24, .6], [-228, 147, 300, 8, .5]], lines: [] },
};
$$('[data-stripes]').forEach(el => {
  const cfg = STRIPES[el.dataset.stripes];
  let h = '<div class="rot">';
  cfg.bars.forEach(([v, u, len, th, bl = 0, x = '']) => h += `<i class="b ${cfg.cls || ''} ${x}" style="left:${1000 + u}px;top:${1000 + v - th / 2}px;width:${len}px;height:${th}px;--th:${th}px${bl ? `;filter:blur(${bl}px)` : ''}"></i>`);
  cfg.lines.forEach(([v, u, len]) => h += `<i class="l" style="left:${1000 + u}px;top:${1000 + v}px;width:${len}px"></i>`);
  el.innerHTML = h + '</div>';
});

const keyHTML = (k) => {
  const st = `left:${k[0]}px;top:${k[1]}px;width:${k[2]}px;height:${k[3]}px`;
  const [, , , , cls = '', body = ''] = k;
  return `<div class="key ${cls}" style="${st}">${body}</div>`;
};
const FKEYS = [
  [15, 0, 60, 40, 'flat', 'esc'], [210, 4, 40, 40, 'flat', 'F1'], [330, 4, 40, 40, 'flat', 'F2'],
  [0, 58, 110, 107, '', '<small>±</small>§'], [122, 58, 110, 107, '', '<small>!</small>1'], [243, 58, 110, 107, '', '<small>@</small>2'], [365, 58, 110, 107, '', '<small>#</small>3'], [487, 58, 110, 107, '', '<small>$</small>4'],
  [0, 180, 166, 108, 'tab', ico('tab', 'ico', 'style="width:28px;height:28px"')],
  [179, 180, 177, 108, 'feat', `${ico('clock')}<span><b>Fast.</b> Opens in milliseconds.</span>`],
  [369, 180, 191, 108, 'feat', `${ico('grid')}<span><b>Ergonomic.</b> Keyboard first.</span>`],
  [573, 180, 110, 108, '', 'E'],
  [0, 302, 205, 108, 'feat', `${ico('user')}<span><b>Personal.</b> Your tools, your way.</span>`],
  [219, 302, 177, 108, 'feat', `${ico('bug')}<span><b>Reliable.</b> 99.9% crash-free.</span>`],
  [409, 302, 110, 108, '', 'S'], [531, 302, 110, 108, '', 'D'],
  [0, 424, 134, 101, 'tab', ico('shift', 'ico', 'style="width:24px;height:24px"')], [148, 424, 110, 101, '', '<small>~</small>`'], [270, 424, 110, 101, '', 'Z'], [392, 424, 110, 101, '', 'X'],
  [62, 556, 40, 40, 'flat', 'fn'], [196, 556, 40, 40, 'flat', '⌃'], [316, 556, 40, 40, 'flat', '⌥'],
];
$('#keys').innerHTML = FKEYS.map(keyHTML).join('');

const KB = [];
const row = (y, h, x0, items) => { let x = x0; items.forEach(([w, cls, body]) => { KB.push([x, y, w, h, cls, body]); x += w + 12; }); };
const sym = (a, b) => `<small>${a}</small>${b}`;
row(0, 100, -20, [[110, '', sym('~', '`')], [110, '', sym('!', '1')], [110, '', sym('@', '2')], [110, '', sym('#', '3')], [110, '', sym('$', '4')], [110, '', sym('%', '5')], [110, '', sym('^', '6')], [110, '', sym('&', '7')], [110, '', sym('*', '8')], [110, '', sym('(', '9')], [110, '', sym(')', '0')], [110, '', sym('_', '-')], [110, '', sym('+', '=')]]);
row(115, 110, -10, [[148, 'lab', 'Tab'], ...'QWERTYUIOP'.split('').map(c => [110, '', c]), [110, '', sym('{', '[')]]);
row(237, 110, -10, [[174, 'lab', 'Caps Lock'], ...'ASDFGHJKL'.split('').map(c => [110, '', c]), [110, '', sym(':', ';')], [110, '', sym('"', "'")]]);
row(359, 110, -10, [[239, 'lab', 'Shift'], ...'ZXCVBNM'.split('').map(c => [110, c === 'C' || c === 'V' ? 'hot' : '', c]), [110, '', sym('<', ',')], [110, '', sym('>', '.')], [110, '', sym('?', '/')], [200, 'lab', 'Shift']]);
row(481, 110, -10, [[100, 'lab', 'Ctrl'], [110, 'fn', `<span style="align-self:flex-end">fn</span><svg style="width:26px;height:26px;opacity:.7"><use href="#mark"/></svg>`], [110, 'lab', ico('grid', 'ico', 'style="width:24px;height:24px"')], [139, 'lab', 'Alt'], [599, '', ''], [138, 'lab', 'Alt'], [108, 'lab', 'Ctrl'], [110, '', '◀']]);
$('#keys2').innerHTML = KB.map(k => keyHTML([k[0] + 50, k[1], k[2], k[3], k[4], k[5]])).join('');

const VIS = {
  tasks: `<svg viewBox="0 0 359 360" width="359" height="360"><defs><radialGradient id="tg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7a7cff" stop-opacity=".35"/><stop offset="1" stop-color="#7a7cff" stop-opacity="0"/></radialGradient><linearGradient id="ta" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#8b8dff" stop-opacity=".25"/></linearGradient></defs><ellipse cx="270" cy="300" rx="140" ry="70" fill="url(#tg)"/><path d="M58 120A150 150 0 1 1 330 250" fill="none" stroke="url(#ta)" stroke-width="2"/><g fill="none" stroke="#c9cbff" stroke-opacity=".55" stroke-width="2"><path d="M38 132l120 120M24 154l116 116M14 182l100 100" stroke-linecap="round"/></g><g fill="#fff" opacity=".5">${[[12,22],[40,60],[95,20],[160,44],[250,30],[300,80],[130,100],[220,110]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.2"/>`).join('')}</g><g transform="translate(0,300)"><circle cx="54" cy="0" r="20" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="3.5 5.2"/><circle cx="136" cy="0" r="20" fill="none" stroke="#fff" stroke-width="5"/><circle cx="220" cy="0" r="20" fill="none" stroke="#ffd35c" stroke-width="4.5"/><path d="M220 -11a11 11 0 0 1 0 22z" fill="#ffd35c"/><circle cx="300" cy="0" r="23" fill="#6b7dff"/><path d="M291 0l6 6 11-12" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`,
  langs: `<div class="langs">${[['Fresh bread', 'Pain frais'], ['Pan fresco', 'Frisches Brot'], ['Pane fresco', 'Vers brood'], ['Pão fresco', 'Świeży chleb'], ['Taze ekmek', 'Färskt bröd'], ['Roti segar', 'Friskt brød'], ['Свежий хлеб', 'Pâine proaspătă']].map(([a, b]) => `<div>${a}<span>${b}</span></div>`).join('')}</div>`,
  music: `<div class="cover"></div><div class="ctrls">${ico('prev')}<span class="play">${ico('pf')}</span>${ico('next')}</div>`,
  windows: `<svg viewBox="0 0 359 360" width="359" height="360"><g fill="none" stroke="#c7b4ff" stroke-opacity=".6" stroke-width="1.5"><rect x="40" y="30" width="135" height="250" rx="10" fill="#b18cff" fill-opacity=".18"/><rect x="187" y="30" width="135" height="119" rx="10"/><rect x="187" y="161" width="135" height="119" rx="10" fill="#b18cff" fill-opacity=".1"/></g><g fill="#fff" opacity=".7"><rect x="54" y="44" width="40" height="5" rx="2.5"/><rect x="201" y="44" width="30" height="5" rx="2.5"/><rect x="201" y="175" width="50" height="5" rx="2.5"/></g></svg>`,
  cal: `<svg viewBox="0 0 359 360" width="359" height="360"><g font-family="Inter" font-size="13" fill="#ffd9c7">${Array.from({ length: 5 }, (_, r) => Array.from({ length: 7 }, (_, c) => { const d = r * 7 + c - 1; return d > 0 && d < 31 ? `<text x="${48 + c * 43}" y="${40 + r * 46}" text-anchor="middle" opacity="${d === 12 ? 1 : .55}">${d}</text>` : ''; }).join('')).join('')}</g><circle cx="177" cy="81" r="17" fill="none" stroke="#ff9d6b" stroke-width="2"/><rect x="30" y="260" width="299" height="44" rx="10" fill="#ff9d6b" fill-opacity=".18" stroke="#ff9d6b" stroke-opacity=".5"/><text x="48" y="287" font-family="Inter" font-size="14" font-weight="600" fill="#fff">Focus block · 9:00 – 11:00</text></svg>`,
  code: `<div class="langs mono" style="font-size:15px;line-height:30px;color:#bfe9ee">${['<span style="color:#ff8f8f;margin:0">export default</span> <span style="margin:0;color:#fff">function</span> Command() {', '&nbsp;&nbsp;const { data } = useFetch(url);', '&nbsp;&nbsp;return (', '&nbsp;&nbsp;&nbsp;&nbsp;&lt;List isLoading={!data}&gt;', '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{data?.map(Item)}', '&nbsp;&nbsp;&nbsp;&nbsp;&lt;/List&gt;', '&nbsp;&nbsp;);', '}'].map(l => `<div style="color:#bfe9ee">${l}</div>`).join('')}</div>`,
  swatch: `<svg viewBox="0 0 359 360" width="359" height="360">${['#ff6363', '#ffb35c', '#ffe45c', '#59d499', '#56c2ff', '#8b6cff'].map((c, i) => `<rect x="${40 + (i % 3) * 96}" y="${30 + Math.floor(i / 3) * 128}" width="84" height="84" rx="16" fill="${c}"/><text x="${40 + (i % 3) * 96}" y="${134 + Math.floor(i / 3) * 128}" font-family="Mono" font-size="11" fill="#fff" opacity=".7">${c.toUpperCase()}</text>`).join('')}</svg>`,
};
const SETS = {
  prod: [['c1', 'task', 'Tasks', 'Create, find and update your tasks without leaving the keyboard.', 'tasks'], ['c2', 'globe', 'Translate', 'Turn any phrase into a dozen languages in one step.', 'langs'], ['c3', 'music', 'Music', 'Search tracks, browse your library and control playback.', 'music'], ['c4', 'win', 'Window Layouts', 'Snap windows into tidy layouts with a single shortcut.', 'windows'], ['c5', 'cal', 'Calendar', 'See what’s next and block focus time in seconds.', 'cal']],
  eng: [['c6', 'code', 'Snippets for Code', 'Search your code snippets and paste them anywhere.', 'code'], ['c4', 'git', 'Pull Requests', 'Review, approve and track pull requests from one list.', 'windows'], ['c1', 'task', 'Issues', 'Triage and assign issues without opening a browser.', 'tasks'], ['c2', 'globe', 'Docs Search', 'Search any framework’s docs right from the launcher.', 'langs'], ['c5', 'clock', 'Uptime', 'Check status pages and response times at a glance.', 'cal']],
  design: [['c5', 'pal', 'Color Picker', 'Pick any colour on screen and copy it in any format.', 'swatch'], ['c4', 'grid', 'Icon Search', 'Find the right icon and drop it straight into your file.', 'windows'], ['c2', 'pen', 'Font Finder', 'Preview typefaces with your own text before you choose.', 'langs'], ['c1', 'task', 'Design Review', 'Collect feedback items and close them as you go.', 'tasks'], ['c3', 'music', 'Focus Sounds', 'Play background sound while you push pixels.', 'music']],
  write: [['c2', 'globe', 'Translate', 'Turn any phrase into a dozen languages in one step.', 'langs'], ['c6', 'note', 'Notes', 'Capture ideas fast and find them again later.', 'code'], ['c1', 'task', 'Writing Goals', 'Track your daily word count and keep the streak going.', 'tasks'], ['c5', 'pen', 'Spell Check', 'Fix spelling and grammar in any text field.', 'swatch'], ['c3', 'music', 'Music', 'Search tracks, browse your library and control playback.', 'music']],
};
const track = $('#track');
const renderSet = (k) => {
  track.innerHTML = SETS[k].map(([c, i, n, d, v]) => `<article class="ext ${c}"><div class="h"><span class="logo">${ico(i)}</span>${n}<a class="go" href="#" aria-label="Open ${n}">${ico('chev')}</a></div><p>${d}</p><div class="vis">${VIS[v]}</div></article>`).join('');
  track.scrollTo({ left: 0 });
  syncArrows();
};
const syncArrows = () => {
  const edge = (window.innerWidth + Math.min(1204, window.innerWidth - 48)) / 2;
  $$('.ext', track).forEach(c => c.style.opacity = c.getBoundingClientRect().left > edge - 20 ? .35 : 1);
  $('#prev').disabled = track.scrollLeft < 4;
  $('#next').disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
};
$('#prev').onclick = () => track.scrollBy({ left: -416, behavior: 'smooth' });
$('#next').onclick = () => track.scrollBy({ left: 416, behavior: 'smooth' });
track.addEventListener('scroll', syncArrows, { passive: true });
window.addEventListener('resize', syncArrows);
$$('#tabs button').forEach(b => b.onclick = () => { $$('#tabs button').forEach(x => x.classList.toggle('on', x === b)); renderSet(b.dataset.k); });
renderSet('prod');

const swEl = $('#clipSw'), hexEl = $('#clipHex'), typeEl = $('#clipType');
$$('#clip .row').forEach(r => r.addEventListener('mouseenter', () => {
  $$('#clip .row').forEach(x => x.classList.toggle('on', x === r));
  swEl.style.background = r.dataset.c;
  hexEl.textContent = r.dataset.k === 'Color' ? r.dataset.c : r.textContent.trim();
  typeEl.textContent = r.dataset.k;
}));
$$('#dock button').forEach(b => b.addEventListener('click', () => {
  $$('#dock button').forEach(x => x.classList.toggle('on', x === b));
  const tip = $('#dockTip');
  tip.textContent = b.dataset.t;
  tip.style.left = (b.offsetLeft + b.offsetWidth / 2 - tip.offsetWidth / 2) + 'px';
}));

[['#8b6cff', 'Tasks', -128, -128], ['#4a8dff', 'Calendar', 70, -140], ['#59d499', 'Sheets', 120, -40], ['#ffb35c', 'Mail', -170, -20], ['#ff6363', 'Notes', -110, 92], ['#56c2ff', 'Files', 70, 96], ['#e8e8e8', 'Code', -30, -175]].forEach(([c, n, x, y], i) => {
  $('#orbit').insertAdjacentHTML('beforeend', `<span class="chip" style="--c:${c};left:calc(50% + ${x}px);top:calc(50% + ${y}px);animation-delay:${-i * .8}s"><i></i>@${n.toLowerCase()}</span>`);
});

const PROMPTS = ['Block my calendar for tomorrow', 'Summarise my unread mail', 'Find the Motion Lab brief', 'Turn this into a checklist'];
let pi = 0;
const qai = $('#qaiText');
const typeNext = () => {
  const s = PROMPTS[pi = (pi + 1) % PROMPTS.length];
  let n = qai.textContent.length;
  const del = setInterval(() => {
    qai.textContent = qai.textContent.slice(0, --n);
    if (n <= 0) {
      clearInterval(del);
      let m = 0;
      const add = setInterval(() => { qai.textContent = s.slice(0, ++m); if (m >= s.length) { clearInterval(add); setTimeout(typeNext, 2600); } }, 45);
    }
  }, 18);
};
setTimeout(typeNext, 3000);

const PEOPLE = [
  { n: 'Ayesha Khan', h: '@ayeshak', r: 'Product Designer', c: '#c2577a', f: ['AI Chat', '#ff6363', 'Answers from anywhere on my machine.'], t: ['Notes Search', '#e8e8e8', 'I tweaked the notes plugin so I can paste neat doc links straight into chat.'], q: ['Kinetic is quietly turning my laptop into ', 'an assistant that knows what I need next', ', and I’m here for it.'] },
  { n: 'Bilal Ahmed', h: '@bilal', r: 'Founder, Tidepool', c: '#3f7fd8', f: ['Clipboard History', '#ffb35c', 'I haven’t lost a copied link in a year.'], t: ['Window Layouts', '#8b6cff', 'One shortcut and my whole workspace snaps into place.'], q: ['I tried to go back for a week. ', 'I lasted about four hours', ' before I reinstalled it.'] },
  { n: 'Sara Malik', h: '@saramk', r: 'Video Creator', c: '#2f9e6b', f: ['Snippets', '#56c2ff', 'Every caption template is two keystrokes away.'], t: ['Music', '#59d499', 'I skip tracks mid-edit without leaving the timeline.'], q: ['It feels less like an app and more like ', 'a part of my keyboard', ' that I can’t work without.'] },
];
let who = 0;
const peopleEl = $('#people'), quoteEl = $('#quote');
peopleEl.innerHTML = PEOPLE.map((p, i) => `<button class="person" data-i="${i}"><span class="av" style="--c:${p.c}">${p.n.split(' ').map(w => w[0]).join('')}</span><span><b>${p.n}<em>${p.h}</em></b><span>${p.r}</span></span></button>`).join('');
const showPerson = (i) => {
  who = i;
  $$('.person', peopleEl).forEach((b, j) => { b.classList.toggle('on', j === i); b.style.order = (j - i + 1 + PEOPLE.length) % PEOPLE.length; });
  quoteEl.classList.add('out');
  setTimeout(() => {
    const p = PEOPLE[i];
    quoteEl.innerHTML = `<div class="meta"><div class="lab mono">Favourite feature:</div><div><span class="tagx" style="--c:${p.f[1]}"><i></i>${p.f[0]}</span><p>${p.f[2]}</p></div><div class="lab mono">Top plugin:</div><div><span class="tagx" style="--c:${p.t[1]}"><i></i>${p.t[0]}</span><p>${p.t[2]}</p></div></div><blockquote>${p.q[0]}<b>${p.q[1]}</b>${p.q[2]}</blockquote>`;
    quoteEl.classList.remove('out');
  }, quoteEl.innerHTML ? 320 : 0);
};
$$('.person', peopleEl).forEach(b => b.onclick = () => { showPerson(+b.dataset.i); clearInterval(peopleTimer); });
const peopleTimer = setInterval(() => showPerson((who + 1) % PEOPLE.length), 7000);
showPerson(0);

const LINES = ['It can take notes.', 'Track your flights.', 'Convert anything.', 'Search files.', 'Run scripts.', 'Arrange your windows.', 'Plan your day.', 'Translate any language.', 'Block distractions.', 'Read text from screenshots.', 'Insert emoji.', 'And a whole lot more.'];
const cyc = $('#cycle');
cyc.insertAdjacentHTML('beforeend', LINES.map((l, i) => `<span${i === 0 ? ' class="on"' : ''}>${l}</span>`).join(' '));
let ci = 0;
setInterval(() => { const s = $$('span:not(.q)', cyc); s[ci].classList.remove('on'); ci = (ci + 1) % s.length; s[ci].classList.add('on'); }, 2200);

const VIDS = [['10 tricks to speed up your day', 'linear-gradient(135deg,#3a2430,#7d5a6a 60%,#2a1a22)', 'arr'], ['Plugin picks for UI developers', 'linear-gradient(135deg,#2a2440,#55508a 55%,#1c1a2c)', 'grid'], ['Introducing Focus mode', 'linear-gradient(135deg,#0e1f1a,#1f4d3d 55%,#0b1512)', 'clock'], ['Mastering Quicklinks', 'linear-gradient(135deg,#1b1020,#4a2036 55%,#160b14)', 'link'], ['Notes, finally on Windows', 'linear-gradient(135deg,#221417,#4a2a2e 55%,#170d0f)', 'note']];
$('#vids').innerHTML = VIDS.map(([t, g, i]) => `<a class="vid" href="#"><div class="th" style="--g:${g}">${ico(i, '')}</div><h5>${t}</h5></a>`).join('');
$$('#vids svg').forEach(s => { s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); });

const C30 = Math.cos(Math.PI / 6), S30 = .5;
const P = (x, y, z) => [(x - y) * C30, (x + y) * S30 - z];
const poly = (pts, cls) => `<polygon class="${cls}" points="${pts.map(p => P(...p).map(n => n.toFixed(1)).join(',')).join(' ')}"/>`;
const box = (x, y, z, w, d, h, cls = 'w', topCls = cls) =>
  poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], cls) +
  poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], cls) +
  poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], topCls);
const label = (x, y, z, dx, dy, t) => { const [a, b] = P(x, y, z); return `<path class="ln" d="M${a} ${b}V${b + dy}"/><text x="${a + dx}" y="${b + dy + (dy < 0 ? -6 : 14)}">${t}</text>`; };
const ISO = {
  layers: () => box(0, 0, 0, 300, 220, 14) + box(10, 10, 46, 280, 200, 6, 'bl') + box(20, 60, 52, 260, 34, 4, 'hi') + [0, 1, 2, 3].map(i => box(30, 110 + i * 22, 52, 120, 8, 2, 'bl')).join('') + box(0, 0, 92, 300, 220, 4, 'wf') + box(0, 186, 96, 300, 34, 3, 'wf') + label(0, 0, 96, -30, -40, 'ACTION BAR') + label(150, 0, 96, -20, -60, 'SEARCH BAR') + label(280, 76, 56, -30, -70, 'SELECTED ITEM') + label(200, 220, 0, -30, 40, 'LIST CONTENT'),
  computer: () => box(0, 0, 0, 170, 160, 26) + box(8, 8, 26, 154, 150, 176) + poly([[22, 158, 70], [140, 158, 70], [140, 158, 180], [22, 158, 180]], 'bl') + poly([[60, 158, 110], [90, 158, 110], [90, 158, 140], [60, 158, 140]], 'hi') + box(40, 60, 202, 90, 40, 14) + poly([[20, 158, 40], [70, 158, 40], [70, 158, 46], [20, 158, 46]], 'w'),
  ui: () => box(0, 0, 0, 90, 90, 16, 'bl') + box(22, 22, 16, 46, 46, 8, 'hi') + box(130, -20, 0, 100, 100, 14, 'w') + box(140, -10, 14, 80, 80, 1, 'w') + box(90, 120, 0, 110, 110, 18, 'bl') + box(110, 150, 18, 70, 24, 6, 'hi') + box(-30, 140, 0, 100, 100, 12, 'w'),
  toggle: () => box(0, 0, 0, 230, 110, 18, 'w') + box(20, 20, 18, 80, 70, 10, 'w') + box(60, -150, 30, 230, 110, 18, 'bl') + box(190, -130, 48, 80, 70, 12, 'hi'),
  battery: () => box(0, 0, 0, 260, 200, 40) + [0, 1, 2, 3].map(i => box(40 + i * 44, 20, 40, 30, 170, 30, i === 2 ? 'bl' : 'w', i === 2 ? 'hi' : 'w')).join('') + box(0, 0, 40, 260, 26, 40) + [0, 1, 2, 3].map(i => box(60 + i * 44, 4, 80, 6, 6, 1, 'hi')).join(''),
  disk: () => [0, 1, 2, 3, 4, 5].map(i => box(0, 0, i * 10, 240, 240, 6, i === 5 ? 'bl' : 'w')).join('') + box(150, 20, 56, 70, 120, 3, 'hi') + box(165, 50, 59, 40, 60, 2, 'bl') + box(20, 20, 56, 110, 200, 2, 'bl'),
};
$$('svg[data-iso]').forEach(s => {
  s.innerHTML = ISO[s.dataset.iso]();
  requestAnimationFrame(() => {
    const b = s.getBBox(), pad = 30;
    s.setAttribute('viewBox', `${b.x - pad} ${b.y - pad} ${b.width + pad * 2} ${b.height + pad * 2}`);
    const host = s.parentElement, sc = Math.min(.8, (host.clientWidth - 60) / (b.width + 60), (host.clientHeight - 60) / (b.height + 60));
    s.setAttribute('width', (b.width + pad * 2) * sc);
    s.setAttribute('height', (b.height + pad * 2) * sc);
  });
});

const lines = $('#dev .lines');
const HL = [0, 49, 321, 535, 584, 1041, 1397, 1446, 1876, 2333, 2398];
lines.innerHTML = HL.map(y => `<i class="h" style="top:${y}px"></i>`).join('') + [0, 356, 712, 1068].map(x => `<i class="v" style="left:${x}px"></i>`).join('');

const COLS = {
  Product: ['Store', 'Pro', 'Teams', 'Pricing', 'Changelog', 'Browser Extension', 'Developers', 'Mobile', 'Windows', 'Kinetic 2.0', ['API Docs'], ['Manual'], ['Troubleshooting'], 'Guides', 'Compare', 'FAQ'],
  Features: ['Kinetic AI', 'Kinetic Notes', 'Focus Mode', 'Clipboard History', 'Window Layouts', 'Snippets', 'File Search', 'Quicklinks', 'Calculator', 'Calendar', 'System', 'Emoji Picker', ['Kinetic MCP']],
  Plugins: ['Design Tools', 'Developer Tools', 'Pomodoro Timer', 'Productivity', 'Project Management', 'Time Management', 'Transcription', 'Translation', 'Remote Work', 'AI'],
  Company: ['Manifesto', 'Customers', 'Careers', 'Terms of Service', 'Privacy Policy', 'Acceptable Use Policy', 'DPA', ['Trust Center'], 'Press Kit', 'Contact'],
  Community: ['Community Stories', 'Ambassadors', 'Community Chat', ['Updates'], ['Source Code'], ['Showcase']],
  'By Usman Haider': ['Motion Lab', ['Kinetic Video Skill'], ['Snippet Gallery'], ['Quicklink Gallery'], ['Prompts'], ['Wallpapers'], ['Icon Maker'], ['Merch'], 'Journal'],
};
$('#cols').innerHTML = Object.entries(COLS).map(([h, ls]) => `<div><h6>${h}</h6>${ls.map(l => Array.isArray(l) ? `<a href="#">${l[0]}${ico('out')}</a>` : `<a href="#">${l}</a>`).join('')}</div>`).join('');

const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach(el => io.observe(el));
if (new URLSearchParams(location.search).has('static')) $$('.rv').forEach(el => el.classList.add('in'));
