const Q = new URLSearchParams(location.search);
const STATIC = Q.has('static');
const INK = '#0E0E0E', CREAM = '#FFF4E0', YOLK = '#FFD400', FLAME = '#FF4D2E', GRAPE = '#7B2FF7', MINT = '#2BD46A';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

let ringId = 0;
const SVG = {
  bolt: (f, s = INK) => `<svg viewBox="0 0 90 120" aria-hidden="true"><path d="M60 4 L8 66 H40 L24 116 L84 46 H50 L72 4 Z" fill="${f}" stroke="${s}" stroke-width="6" stroke-linejoin="round"/></svg>`,
  sparkle: (f, s = INK) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0 C54 36 64 46 100 50 C64 54 54 64 50 100 C46 64 36 54 0 50 C36 46 46 36 50 0 Z" fill="${f}" stroke="${s}" stroke-width="5" stroke-linejoin="round"/></svg>`,
  star: (n, inner, f, s) => {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? 100 * +inner : 100, a = Math.PI * i / n - Math.PI / 2;
      pts.push(`${(100 + r * Math.cos(a)).toFixed(2)},${(100 + r * Math.sin(a)).toFixed(2)}`);
    }
    return `<svg viewBox="-6 -6 212 212" aria-hidden="true"><polygon points="${pts.join(' ')}" fill="${f}" stroke="${s || 'none'}" stroke-width="${s ? 5 : 0}" stroke-linejoin="round"/></svg>`;
  },
  splat: f => `<svg viewBox="0 0 300 260" aria-hidden="true"><path d="M150 30 C190 26 196 70 226 66 C262 60 288 92 270 124 C256 148 284 168 262 196 C240 222 206 200 186 222 C166 244 128 248 110 222 C92 198 56 222 36 196 C16 170 44 148 30 122 C14 92 40 60 76 70 C104 78 112 34 150 30 Z" fill="${f}"/><circle cx="286" cy="54" r="10" fill="${f}"/><circle cx="22" cy="58" r="14" fill="${f}"/><circle cx="60" cy="244" r="8" fill="${f}"/><circle cx="252" cy="244" r="12" fill="${f}"/></svg>`,
  squiggle: f => `<svg viewBox="0 0 220 40" fill="none" aria-hidden="true"><path d="M6 20 q13 -26 26 0 t26 0 t26 0 t26 0 t26 0 t26 0 t26 0 t26 0" stroke="${f}" stroke-width="8" stroke-linecap="round"/></svg>`,
  wave: f => {
    let d = 'M0 40';
    for (let x = 0; x < 1440; x += 120) d += ` Q${x + 30} 0 ${x + 60} 40 T${x + 120} 40`;
    return `<svg class="wave" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true"><path d="${d} V80 H0 Z" fill="${f}"/></svg>`;
  },
  zig: f => {
    let d = 'M0 40';
    for (let x = 24; x <= 1440; x += 24) d += ` L${x} ${(x / 24) % 2 ? 0 : 40}`;
    return `<svg class="zig" viewBox="0 0 1440 48" preserveAspectRatio="none" aria-hidden="true"><path d="${d} V48 H0 Z" fill="${f}"/></svg>`;
  },
  ring: (bg, fg, text) => {
    const id = 'ring' + ringId++;
    return `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" fill="${bg}" stroke="${INK}" stroke-width="5"/><defs><path id="${id}" d="M100 100 m-72 0 a72 72 0 1 1 144 0 a72 72 0 1 1 -144 0"/></defs><text font-family="Anton, Impact, sans-serif" font-size="21" letter-spacing="3.5" fill="${fg}"><textPath href="#${id}">${text}</textPath></text></svg>`;
  },
  water: () => `<svg viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5 C8 8 5 11.5 5 15 a7 7 0 0 0 14 0 C19 11.5 16 8 12 2.5 Z"/></svg>`,
};
const svg = spec => { const [k, ...a] = spec.split(':'); return SVG[k](...a); };
const fillSvgs = root => $$('[data-svg]', root).forEach(el => {
  const spec = el.dataset.svg;
  if (spec.startsWith('ring')) {
    const [, bg, fg, ...t] = spec.split(':');
    el.innerHTML = SVG.ring(bg, fg, t.join(':'));
  } else el.innerHTML = svg(spec);
  el.removeAttribute('data-svg');
});

const ARROW = `<svg viewBox="0 0 90 120" aria-hidden="true"><path d="M60 4 L8 66 H40 L24 116 L84 46 H50 L72 4 Z" fill="${FLAME}" stroke="${YOLK}" stroke-width="6" stroke-linejoin="round"/></svg>`;

const CARDS = [
  { bg: FLAME, fg: CREAM, big: ['The', 'Wehshi'], burst: YOLK, splat: YOLK, flip: false, img: ['wehshi', 1.2], info: CREAM, rot: -2, num: '01', numBg: YOLK, numFg: INK, name: 'THE WEHSHI', desc: 'Crispy & crunchy chicken burger to help you channel your wehshi side. First name on the UH Popular list.', tags: ['Crispy & crunchy', 'Popular'], price: 'from Rs 890' },
  { bg: GRAPE, fg: YOLK, big: ['Al', 'Mashhoor'], burst: FLAME, splat: FLAME, flip: true, img: ['tortilla-wrap', 1.2], info: YOLK, rot: 2, num: '02', numBg: FLAME, numFg: CREAM, name: 'TORTILLA WRAP', desc: 'The Al Mashhoor wrap that put UH on the map. 4 chicken tenderloin strips, wrapped to perfection. Want it SMOL? Same wrap, 2 strips.', tags: ['Al Mashhoor', '4 strips'], price: 'from Rs 1,100' },
  { bg: YOLK, fg: INK, big: ['Gochu', 'Wings'], burst: GRAPE, splat: GRAPE, flip: false, img: ['gochu-wings', 1.15], info: CREAM, rot: -2, num: '03', numBg: GRAPE, numFg: CREAM, name: 'GOCHU WINGS', desc: 'SWEET MEETS HEAT! Crispy wings coated in a sweet and spicy gochujang glaze, piled into the UH wings bucket.', tags: ['Sweet heat', 'Popular'], price: 'Rs 810' },
  { bg: INK, fg: CREAM, big: ['Six', 'Dips'], burst: FLAME, splat: FLAME, flip: true, trio: ['atomic-dip', 'chipotle-dip', 'jalapeno-dip'], info: YOLK, rot: 2, num: '04', numBg: FLAME, numFg: CREAM, name: 'The Dips', desc: 'It all starts with our homemade creamy sauces. Chipotle, Atomic, Garlic, Greek, Mushroom and Jalapeño. Pick one. Pick six.', tags: ['Homemade', '6 sauces'], price: 'Rs 200 each' },
];

const SAUCES = [
  { id: 'chipotle', name: 'CHIPOTLE DIP', dot: '#2A1208', desc: 'Do you like red chillies? Do we have a thing for you. Wink.', kick: 'Smoky heat', pair: ['CHICKEN FILLET', 'chicken-fillet'], chips: ['Red chillies', 'Smoky', 'Homemade'] },
  { id: 'atomic', name: 'ATOMIC DIP', dot: FLAME, desc: 'Wehshi combination of green & red chillies.', kick: 'Wehshi heat', pair: ['WEHSHI', 'wehshi'], chips: ['Green chillies', 'Red chillies', 'Homemade'] },
  { id: 'garlic', name: 'GARLIC DIP', dot: YOLK, desc: 'Creamy sauce with a mild garlic punch that hits right home!', kick: 'Mild', pair: ['TORTILLA WRAP', 'tortilla-wrap'], chips: ['Garlic', 'Creamy', 'Homemade'] },
  { id: 'greek', name: 'GREEK DIP', dot: GRAPE, desc: 'Want something sweet and creamy?', kick: 'Cool', pair: ['FRIES', 'fries'], chips: ['Sweet', 'Creamy', 'Homemade'] },
  { id: 'mushroom', name: 'MUSHROOM DIP', dot: CREAM, desc: 'Cream-based sauce, made using fresh mushrooms.', kick: 'Creamy', pair: ['SMOL WRAP', 'smol-wrap'], chips: ['Mushrooms', 'Cream', 'Homemade'] },
  { id: 'jalapeno', name: 'JALAPEÑO DIP', img: 'jalapeno', dot: MINT, desc: 'Love a spicy kick? This Jalapeño sauce will tingle you in all the right places.', kick: 'Spicy kick', pair: ['CRISPY WINGS', 'crispy-wings'], chips: ['Jalapeño', 'Tangy', 'Homemade'] },
];

const item = (name, img, desc, price, o = {}) => ({ name, img, desc, price, ...o });
const MENU = [
  { id: 'burgers', title: 'Burgers', bg: FLAME, fg: CREAM, nav: [FLAME, CREAM], ghost: 'right', star: YOLK, starPos: 'left:55%;top:32px', blurb: 'Crispy, tender and juicy to the core, our classic UH Chicken Burgers.', badge: [YOLK, INK], items: [
    item('WEHSHI', 'wehshi', 'Crispy & crunchy chicken burger to help you channel your wehshi side.', '890', { from: 1, pop: 1, tags: ['Crispy'] }),
    item('CHICKEN FILLET', 'chicken-fillet', 'Fried, breaded chicken burger. Juicy to the core, unlike anything else.', '890', { from: 1, pop: 1 }),
  ] },
  { id: 'wraps', title: 'Wraps', bg: GRAPE, fg: YOLK, nav: [GRAPE, YOLK], ghost: 'left', right: 1, star: FLAME, starPos: 'right:5%;top:40px', blurb: 'The original Al Mashhoor wrap that put us on the map!', badge: [FLAME, CREAM], items: [
    item('TORTILLA WRAP', 'tortilla-wrap', 'The Al Mashhoor wrap. 4 chicken tenderloin strips, wrapped to perfection.', '1,100', { from: 1, pop: 1, tags: ['Al Mashhoor'], span: 4, wide: 1 }),
    item('SMOL WRAP', 'smol-wrap', 'Al Mashhoor wrap (but small), with 2 chicken tenderloin strips wrapped to perfection.', '790', { from: 1, pop: 1, tags: ['SMOL'], span: 2 }),
    item('SMOL NUGG WRAP', 'smol-nugg-wrap', 'Nuggets in a wrap. Exactly 4 whole-muscle chicken nuggets.', '790', { from: 1, tags: ['SMOL'] }),
    item('LARGE NUGG WRAP', 'large-nugg-wrap', 'Six crispy chicken nuggets, fries and lettuce wrapped in a tortilla.', '1,100', { from: 1 }),
  ] },
  { id: 'wings', title: 'Wings', bg: YOLK, fg: INK, nav: [YOLK, INK], ghost: 'right', star: GRAPE, starPos: 'left:55%;top:32px', blurb: 'Crispy, juicy and packed with flavor, our delicious Chicken Wings!', badge: [GRAPE, CREAM], items: [
    item('CRISPY WINGS', 'crispy-wings', "Coated in a secret batter, transforming ordinary wings into golden masterpieces. But here's the real showstopper: the CRUNCH.", '780', { pop: 1, tags: ['Crunch'], span: 4, wide: 1 }),
    item('Rami Wings', 'rami-wings', 'Incredibly spicy and flavorful, so delicious you will burn your fingers eating them. A must-try for those who love bold, fiery tastes.', '810', { tags: ['Spicy'], span: 2 }),
    item('GOCHU WINGS', 'gochu-wings', 'SWEET MEETS HEAT! Crispy wings coated in a sweet and spicy gochujang glaze.', '810', { pop: 1, tags: ['Sweet heat'] }),
    item('TANJI WINGS', 'tanji-wings', 'Crispy wings baptized in Dynamite Sauce! Built to awaken the worst in you. Hunger without restraint, pleasure without pause.', '810', { tags: ['Dynamite Sauce'] }),
  ] },
  { id: 'sauces', title: 'Sauces', bg: INK, fg: CREAM, nav: [INK, CREAM], ghost: 'left', right: 1, star: FLAME, starPos: 'right:5%;top:40px', blurb: 'It all starts with our homemade creamy sauces.', items: [
    item('CHIPOTLE DIP', 'chipotle-dip', 'Do you like red chillies? Do we have a thing for you. Wink.', '200', { tags: ['Red chillies'], span: 2 }),
    item('ATOMIC DIP', 'atomic-dip', 'Wehshi combination of green & red chillies.', '200', { tags: ['Spicy'], span: 2 }),
    item('GARLIC DIP', 'garlic-dip', 'Creamy sauce with a mild garlic punch that hits right home!', '200', { tags: ['Mild'], span: 2 }),
    item('GREEK DIP', 'greek-dip', 'Want something sweet and creamy?', '200', { tags: ['Sweet & creamy'], span: 2 }),
    item('MUSHROOM DIP', 'mushroom-dip', 'Cream-based sauce, made using fresh mushrooms.', '200', { tags: ['Creamy'], span: 2 }),
    item('JALAPENO DIP', 'jalapeno-dip', 'Love a spicy kick? This Jalapeño sauce will tingle you in all the right places.', '200', { tags: ['Spicy kick'], span: 2 }),
  ] },
  { id: 'drinks', title: 'Drinks', bg: MINT, fg: INK, nav: [MINT, INK], ghost: 'right', star: YOLK, starPos: 'left:55%;top:32px', blurb: 'A little something to wash it all down!', drinks: 1 },
  { id: 'sides', title: 'Sides', bg: '#FF6B4A', fg: INK, nav: ['#FF6B4A', INK], ghost: 'left', right: 1, star: YOLK, starPos: 'right:5%;top:40px', blurb: 'Crispy and perfectly seasoned, the perfect side for every meal!', items: [
    item('FRIES', 'fries', 'Crinkle cut, yummy chunky fries. Fluffy in the middle and crispy on the outside.', '200', { span: 6, wide: 1 }),
  ] },
];
const COLD = [['COKE', 'coke', 'Coke, 500ml.', 'Rs 200'], ['SPRITE', 'sprite', 'Sprite, 500ml.', 'Rs 200'], ['WATER', null, 'Water, 500ml.', 'Rs 60']];
const LEMONS = [
  ['THIRST AID', 'thirst-aid', '#ECF27A', INK, '#FFFBD1', ['Classic lemonade'], 'Sweet and tangy.', '200'],
  ['THIRST AID MINT', 'thirst-aid-mint', '#6FD94C', INK, '#D8F9C4', ['Mint'], 'Refreshing, sweet and tangy.', '200'],
  ['SUNSET', 'sunset', '#FF6B6E', INK, '#FFD3CF', ['Strawberry'], 'Sweet strawberries mixed with classic lemonade.', '400'],
  ['WILDBERRY', 'wildberry', '#A3173A', CREAM, '#E25577', ['Berries'], 'Punch of berries with classic lemonade.', '400'],
  ['PULPULADE', 'pulpulade', '#7A4FA8', CREAM, '#B58EE0', ['Blackberry', 'Peach'], 'Punch of blackberry and peach with classic lemonade.', '400'],
  ['SLURP', 'slurp', '#22C9D6', INK, '#C9F6FA', ['Lychee', 'Pineapple'], 'Punch of lychee and pineapple, with classic lemonade.', '400'],
];

const orderBtn = (label = 'Order') => `<a class="btn chunk btn-order" href="#order">${label}${ARROW}</a>`;

function renderCards() {
  $('#cards').innerHTML = CARDS.map((c, i) => `
  <section class="card-sec${c.flip ? ' flip' : ''}" style="background:${c.bg};color:${c.fg};z-index:${i + 1}">
    <div class="card-big"><div class="big-move"><div class="display">${c.big[0]}</div><div class="display outline">${c.big[1]}</div></div></div>
    <div class="card-burst" style="${c.flip ? 'left' : 'right'}:6%" data-svg="star:12:.78:${c.burst}:${INK}"></div>
    <div class="card-splat" style="${c.flip ? 'right' : 'left'}:-6%" data-svg="splat:${c.splat}"></div>
    <div class="card-grid">
      <div class="card-plate"><div class="plate-move"><div class="bob" style="--bd:${5 + i * .4}s;--by:-12px;--br:${i % 2 ? 2 : -1.5}deg;--bdl:-${i}s">
        ${c.trio ? `<div class="trio">${c.trio.map(t => `<div class="plate"><img src="img/${t}.webp" alt=""></div>`).join('')}</div>`
          : `<div class="plate"><img src="img/${c.img[0]}.webp" alt="" style="scale:${c.img[1]}"></div>`}
      </div></div></div>
      <div class="card-info">
        <div class="info sticker-lg" style="background:${c.info};rotate:${c.rot}deg">
          <span class="info-num sticker display" style="background:${c.numBg};color:${c.numFg}">${c.num}</span>
          <h3 class="display"><span class="mask rise"><span>${c.name}</span></span></h3>
          <p>${c.desc}</p>
          <ul class="tags">${c.tags.map(t => `<li>${t}</li>`).join('')}</ul>
          <div class="info-foot"><span class="display">${c.price}</span>${orderBtn()}</div>
        </div>
      </div>
    </div>
  </section>`).join('');
}

function renderLab() {
  $('#lab-tabs').innerHTML = SAUCES.map((s, i) => `<button class="sticker${i === 1 ? ' on' : ''}" data-i="${i}"><i style="background:${s.dot}">${SVG.bolt(YOLK, INK)}</i>${s.name.replace(' DIP', '')}</button>`).join('');
  const panel = $('#sauce-panel');
  const show = i => {
    const s = SAUCES[i];
    panel.firstElementChild.innerHTML = `
      <p class="lab-count">Sauce ${String(i + 1).padStart(2, '0')} / 06</p>
      <h3 class="display">${s.name}</h3>
      <p class="lab-desc">${s.desc}</p>
      <div class="lab-meta">
        <div><p>Kick</p><span class="kick">${SVG.bolt(YOLK, INK)}${s.kick}</span></div>
        <div><p>Try it with</p><span class="pair sticker">${s.pair[0]}</span></div>
      </div>
      <ul class="lab-chips">${s.chips.map(c => `<li>${c}</li>`).join('')}</ul>
      <div class="lab-buy"><span class="display">Rs 200</span>${orderBtn('Order ' + s.name)}</div>`;
    $('#lab-img').src = `img/${s.id === 'jalapeno' ? 'jalapeno' : s.id}-dip.webp`;
    $('#lab-pair-img').src = `img/${s.pair[1]}.webp`;
    $$('.lab-bg div').forEach(d => d.textContent = `${s.id} ${s.id} ${s.id}`);
    $$('#lab-tabs button').forEach((b, j) => b.classList.toggle('on', j === i));
  };
  show(1);
  $('#lab-tabs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    panel.classList.add('swap');
    setTimeout(() => { show(+b.dataset.i); panel.classList.remove('swap'); }, 220);
  });
}

function itemCard(it, sec, k) {
  const priceHtml = `<span class="price display">${it.from ? '<small>from</small>' : ''}<sup>Rs</sup>${it.price}</span>`;
  return `<li class="rv${it.span ? ' s' + it.span : ''}" style="--rr:${k % 2 ? 1.2 : -1.2}deg;--rd:${(k % 3) * .08}s">
    <article class="item sticker-lg${it.wide ? ' wide' : ''}">
      <div class="item-pic"><div><div class="item-img"><img src="img/${it.img}.webp" alt="${it.name}" loading="lazy"></div></div>
        ${it.pop ? `<span class="badge sticker display" style="background:${sec.badge[0]};color:${sec.badge[1]}">Popu&shy;lar</span>` : ''}</div>
      <div class="item-body">
        <h4 class="display">${it.name}</h4>
        ${it.tags ? `<ul class="mini">${it.tags.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}
        <p>${it.desc}</p>
        <div class="price-row">${priceHtml}${orderBtn()}</div>
      </div>
    </article></li>`;
}

function drinksHtml() {
  return `<div class="drinks">
    <div class="drinks-cup"><div class="bob" style="--bd:5s;--by:-10px;--br:2deg"><div class="cup"><img src="img/jj-cup.webp" alt="Cold-drink cup"></div></div>
      <span class="lbl sticker display">The UH cup</span><i class="spk" data-svg="sparkle:${YOLK}"></i></div>
    <div><h4 class="display">Cold drinks</h4><p>Ice cold, 500ml.</p>
      <ul class="rows">${COLD.map(([n, img, sub, pr], k) => `<li class="sticker rv" style="--rd:${k * .08}s">
        ${img ? `<div class="thumb"><img src="img/${img}.webp" alt="${n}"></div>` : `<div class="thumb water"><span style="width:44%">${SVG.bolt(INK, INK)}</span></div>`}
        <div class="nm"><p class="display">${n}</p><p>${sub}</p></div>
        <div class="buy"><b>${pr}</b><a class="btn chunk btn-order" href="#order">Order${ARROW}</a></div></li>`).join('')}</ul></div>
  </div>
  <header class="lemon-head"><h4 class="display"><span>Lemonades</span></h4><p>UH's own lemonade range, poured over ice. Placeholder availability for this study build.</p></header>
  <ul class="lemons">${LEMONS.map(([n, img, bg, fg, ring, tags, desc, pr], k) => `<li class="rv" style="--rd:${(k % 3) * .08}s">
    <article class="lemon" style="background:${bg};color:${fg}">
      <div class="lemon-pic"><div class="dots"></div><i style="background:${ring}"></i><div><img src="img/${img}.webp" alt="${n}" loading="lazy"></div></div>
      <div class="lemon-body"><h5 class="display">${n}</h5><ul class="mini">${tags.map(t => `<li>${t}</li>`).join('')}</ul><p>${desc}</p>
        <div class="price-row"><span class="price display"><sup>Rs</sup>${pr}</span>${orderBtn()}</div></div>
    </article></li>`).join('')}</ul>`;
}

function renderMenu() {
  $('#cats').innerHTML = MENU.map(s => `<a class="display" href="#menu-${s.id}" data-id="${s.id}">${s.title}<small>${s.drinks ? 9 : s.items.length}</small></a>`).join('');
  $('#mlist').innerHTML = MENU.map(s => `
  <section class="msec${s.right ? ' right' : ''}" id="menu-${s.id}" style="background:${s.bg};color:${s.fg}">
    <div class="msec-ghost display outline" style="${s.ghost === 'right' ? 'right' : 'left'}:-4vw">${s.title}</div>
    <div class="msec-star" style="${s.starPos}" data-svg="star:12:.78:${s.star}:${INK}"></div>
    <div class="wrap">
      <header class="msec-head"><h3 class="display">${s.title}</h3><p>${s.blurb}</p></header>
      ${s.drinks ? drinksHtml() : `<ul class="cards">${s.items.map((it, k) => itemCard(it, s, k)).join('')}</ul>`}
    </div>
  </section>`).join('');
}

function renderTapes() {
  $$('[data-tape]').forEach(t => {
    const words = t.dataset.tape.split('|'), c = t.dataset.ic;
    const set = words.map((w, i) => `<span class="display">${w}${i % 2 ? `<i>${SVG.sparkle(c, c).replace('<svg', '<svg class="sp"')}</i>` : `<i>${SVG.bolt(c, c)}</i>`}</span>`).join('');
    t.innerHTML = `<div>${set}</div><div aria-hidden="true">${set}</div>`;
  });
}

renderCards();
renderLab();
renderMenu();
renderTapes();
fillSvgs(document);
$$('.track span i svg').forEach(s => { if (!s.classList.contains('sp')) { s.style.width = '36px'; s.style.height = '48px'; } });

const root = document.documentElement;
function playIntro() {
  if (STATIC) { root.classList.remove('intro'); root.classList.add('static'); return; }
  const plan = [
    ['.site-head nav', .25], ['.pill', .05],
    ['.hero h1 .mask:nth-child(1)>span', 0], ['.hero h1 .mask:nth-child(2)>span', .09], ['.hero h1 .mask:nth-child(3)>span', .18],
    ['.orb-main>div', .35], ['.hero-lede', .55], ['.hero-ctas', .7],
    ['.orb-fries>div', .85], ['.orb-cup>div', .95], ['.orb-wrap>div', 1.05], ['.orb-dip>div', 1.15], ['.hero-badge', 1.45],
  ];
  plan.forEach(([s, d]) => $$(s).forEach(el => el.style.transitionDelay = d + 's'));
  $$('.sparks>*').forEach((el, i) => el.style.transitionDelay = (1 + i * .07) + 's');
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('intro')));
  setTimeout(() => plan.concat([['.sparks>*']]).forEach(([s]) => $$(s).forEach(el => el.style.transitionDelay = '')), 2600);
}
document.fonts.ready.then(() => setTimeout(playIntro, STATIC ? 0 : 150));

const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: "0px 0px -4% 0px", threshold: 0 });
$$('.rv,.pop,.rise').forEach(el => io.observe(el));

const hero = $('.hero'), heroCopy = $('.hero-copy'), heroPlate = $('.orb-main'), burst = $('.burst-spin'), burstBox = $('.hero-burst');
const cards = $$('.card-sec').map(s => ({ s, big: $('.big-move', s), plate: $('.plate-move', s) }));
const vibe = $('#vibe'), vLines = $$('.vibe-lines>div'), coke = $('.vibe-coke'), fillet = $('.vibe-fillet');
const V_FROM = [8, -24, 4], V_TO = [-22, 4, -16];
const msecs = $$('.msec'), catLinks = $$('#cats a');
let activeCat = null;
const T0 = performance.now();

function frame(now) {
  const y = scrollY, vh = innerHeight;
  const hp = clamp(y / hero.offsetHeight);
  burst.style.transform = `rotate(${((now - T0) / 1000 * 6 + 20) % 360}deg)`;
  burstBox.style.transform = `scale(${1 + .35 * hp})`;
  heroCopy.style.transform = `translateY(${120 * hp}px)`;
  heroPlate.style.transform = `translateY(${-220 * hp}px) rotate(${-14 * hp}deg)`;

  for (const c of cards) {
    const top = c.s.getBoundingClientRect().top;
    const e = 1 - clamp(top / vh);
    c.big.style.transform = `translate(${(1 - e) * 40}px, ${(1 - e) * -40}px)`;
    c.plate.style.transform = `scale(${.55 + .45 * e}) rotate(${(1 - e) * -12}deg)`;
  }

  const r = vibe.getBoundingClientRect();
  const v = clamp((vh - r.top) / (r.height + vh));
  vLines.forEach((l, i) => l.style.transform = `translateX(${V_FROM[i] + (V_TO[i] - V_FROM[i]) * v}%)`);
  coke.style.transform = `translateY(${120 - 320 * v}px) rotate(${-14 + 24 * v}deg)`;
  fillet.style.transform = `translateY(${180 - 220 * v}px) rotate(${10 - 30 * v}deg)`;

  let cur = msecs[0].id.slice(5);
  for (const m of msecs) if (m.getBoundingClientRect().top < 200) cur = m.id.slice(5);
  if (cur !== activeCat) {
    activeCat = cur;
    catLinks.forEach(a => {
      const s = MENU.find(m => m.id === a.dataset.id), on = a.dataset.id === cur;
      a.classList.toggle('on', on);
      a.style.background = on ? s.nav[0] : '';
      a.style.color = on ? s.nav[1] : '';
    });
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__ready = true;
