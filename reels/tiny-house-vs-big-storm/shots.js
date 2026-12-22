'use strict';
const W = (k, re, n) => WF(k, re, n);
const FRZ = W(1, /house/) + .25;
const T_CARD = LE(8) + .25;
const D1 = LE(10) + .3, D2 = LE(16) + .3, D3 = LE(29) + .3;
const NIGHT = LE(34) + .3;
const ST = t => t < W(7, /three/) || t > LE(50) ? null : t < D2 ? ['STORM IN 3 DAYS', 0] : t < LS(23) ? ['STORM IN 2 DAYS', 0] : t < LS(35) ? ['STORM TOMORROW!', .6] : t < LS(48) - .3 ? ['THE STORM IS HERE!', 1] : ['STORM OVER!', 0];
function hud(t, o = {}) {
  const b = ST(t);
  if (b && o.badge !== false) badge(t, b[0], Math.min(1, pop(t, W(7, /three/), .4) * 1.2), { hot: b[1] });
  if (o.tr) tracker(t, o.tr, o.trA ?? 1, o.trO || {});
  caps(t);
}
const BRP = { trunk: '#7a5236', leaf: '#356b45', leaf2: '#4a8a58' };
function fallBranch(fall, shake = 0) {
  X.save();
  const px = lerp(520, HX - 20, fall), py = lerp(370, GY - 400, fall);
  X.translate(px + shake * 4, py); X.rotate(lerp(0, .5, fall) + shake * .05);
  X.strokeStyle = BRP.trunk; X.lineCap = 'round'; X.lineWidth = 34; X.beginPath(); X.moveTo(-220, 50); X.quadraticCurveTo(40, -40, 260, -10); X.stroke();
  X.lineWidth = 16; X.beginPath(); X.moveTo(120, -10); X.quadraticCurveTo(180, -70, 220, -100); X.stroke();
  leafBall(240, -40, 95, BRP, 31); leafBall(180, -110, 70, BRP, 32);
  X.restore();
}
function cozy(t, P) {
  X.save(); X.translate(HX + 120, GY); rr(-4, -70, 8, 70, 3, '#7a5232'); rr(-22, -96, 44, 30, [14, 14, 4, 4], '#e2483a', HO, 3); rr(18, -94, 4, 18, 2, '#ffd23a'); X.restore();
  X.save(); X.translate(HX - 104, GY + 4); X.beginPath(); X.moveTo(-18, 0); X.lineTo(-14, -26); X.lineTo(14, -26); X.lineTo(18, 0); X.closePath(); X.fillStyle = '#c96a3a'; X.fill(); X.lineWidth = 3; X.strokeStyle = HO; X.stroke();
  for (let i = 0; i < 3; i++) { const a = -1.9 + i * .6 + Math.sin(t * 2 + i) * .05; line(0, -26, Math.cos(a) * 30, -26 + Math.sin(a) * 30, P.leaf, 4); circ(Math.cos(a) * 32, -26 + Math.sin(a) * 32, 8, ['#ff9fb8', '#ffd23a', '#ff8a5c'][i]); }
  X.restore();
  X.save(); X.lineCap = 'round'; line(HX - 300, GY - 120, HX - 300, GY, '#7a5232', 5); line(HX - 160, GY - 120, HX - 160, GY, '#7a5232', 5);
  X.strokeStyle = '#ffffff'; X.lineWidth = 2; X.beginPath(); X.moveTo(HX - 300, GY - 116); X.quadraticCurveTo(HX - 230, GY - 100, HX - 160, GY - 116); X.stroke();
  [['#8fb8ff', -270], ['#ffd23a', -230], ['#ff6b5c', -195]].forEach(([c, dx], i) => { X.save(); X.translate(HX + dx, GY - 110 + i * 2); X.rotate(Math.sin(t * 2 + i) * .08); rr(-12, 0, 24, 26, 4, c, HO, 2); X.restore(); });
  X.restore();
  rr(HX - 64, GY + 2, 60, 10, 4, '#c9a25a', HO, 2);
}
function rewindBars(t, a) {
  X.save(); X.globalAlpha *= a;
  for (let i = 0; i < 7; i++) { const y = ((t * 900 + i * 210) % 1300) - 100; rect(0, y, SW, 10 + (i % 3) * 8, 'rgba(255,255,255,.18)'); }
  X.restore();
}

SS(0, 'cold open: the branch', () => {
  const t = GT, tf = Math.min(t, FRZ), cd = W(0, /crashing/), gi = W(0, /giant/);
  const fall = E.i3(pr(tf, cd - .05, FRZ + .25)) * .7;
  const crk = pr(tf, gi, gi + .4) * Math.sin(tf * 50) * (1 - pr(tf, gi + .4, gi + .6));
  scene(tf, [[0, 1.0, 960, 560], [gi, 1.15, 820, 470], [cd + .3, 1.3, 900, 500], [FRZ, 1.65, HX - 60, 560]], { P: PAL.night, wind: 1, storm: 1, stormX: -500, noBranch: tf > gi, tower: false }, P => {
    stoneHouse(HX, GY, 1, tf, { lit: 1, wet: 1 });
    if (tf > gi) fallBranch(fall, crk);
  });
  windFX(tf, 1, true); rainFX(tf, 1, .45);
  const fl = Math.max(0, 1 - Math.abs(tf - gi) * 3);
  if (fl > 0) { X.save(); X.globalAlpha *= fl; bolt(800, -40, 460, 1); X.restore(); post.flash('#ffffff', fl * .5); }
  if (t > FRZ) {
    post.tint('#d9d2c2', .6);
    const k = pop(t, FRZ, .3);
    label('?!', HX + 200, 300, 160 * k, '#ffd23a', Math.min(1, k), { rot: 8 });
  }
  caps(t);
}, { sc1: FRZ });

SS(LS(2) - .15, 'rewind: three days earlier', () => {
  const t = GT, t0 = LS(2) - .15, th = W(2, /three/) - .25;
  if (t < th) {
    const rt = Math.max(0, FRZ - (t - t0) * 3.2);
    const fall = E.i3(pr(rt, W(0, /crashing/) - .05, FRZ + .25)) * .7;
    scene(rt, [[0, 1.0, 960, 560], [W(0, /giant/), 1.15, 820, 470], [FRZ, 1.65, HX - 60, 560]], { P: PAL.night, wind: 1, storm: 1, stormX: -500, noBranch: rt > W(0, /giant/), tower: false }, P => {
      stoneHouse(HX, GY, 1, rt, { lit: 1, wet: 1 });
      if (rt > W(0, /giant/)) fallBranch(fall);
    });
    rainFX(300 - t * 2, 1, -.45);
    post.tint('#c6d0e6', .45);
    rewindBars(t, 1);
    const k = pop(t, t0, .3);
    X.save(); X.translate(160, 140); X.scale(k, k); X.fillStyle = '#ffffff';
    for (const dx of [0, 54]) { X.beginPath(); X.moveTo(dx + 50, -36); X.lineTo(dx, 0); X.lineTo(dx + 50, 36); X.fill(); }
    X.restore();
    label('REWIND', 430, 140, 70 * k, '#ffffff', Math.min(1, k));
    caps(t);
    return;
  }
  bg('#7fc8f8');
  X.save(); X.translate(960, 560); X.rotate(-t * .5); X.globalAlpha *= .2; X.fillStyle = '#ffffff'; for (let i = 0; i < 16; i++) { X.rotate(TAU / 16); X.beginPath(); X.moveTo(0, 0); X.lineTo(-90, 1400); X.lineTo(90, 1400); X.fill(); } X.restore();
  const k1 = pop(t, th, .45), k2 = pop(t, th + .3, .45);
  X.save(); X.translate(960, 400); X.scale(k1, k1); X.rotate(-.05);
  rr(-150, -130, 300, 260, 34, '#ffffff', '#2a1a2e', 8); rr(-150, -130, 300, 70, [34, 34, 0, 0], '#e2483a');
  circ(-80, -130, 14, '#2a1a2e'); circ(80, -130, 14, '#2a1a2e');
  gl('3', { f: 'fr7', s: 150, x: 0, y: 30, c: '#2a1a2e' }); gl('DAYS', { f: 'fr7', s: 40, x: 0, y: -96, c: '#ffffff' });
  X.restore();
  label('EARLIER...', 960, 720, 130 * k2, '#ffffff', Math.min(1, k2), { rot: 2 });
  caps(t);
});

SS(LS(3) - .15, 'this is momo', () => {
  const t = GT, ti = W(3, /tiny/), bi = W(3, /big/);
  scene(t, [[LS(3) - .15, 4.4, MX + 20, 770], [ti, 4.0, MX + 20, 770], [bi, 3.3, MX + 50, 740], [LE(3) + .3, 3.1, MX + 60, 735]], {}, P => {
    acorn(HX, GY, 1, t, {});
    momo(MX, GY, .62, t, { arms: t < ti ? 'wave' : t > bi ? 'up' : 'hip', mood: t < ti ? 'happyEyes' : 'happy', look: [.3, -.2], talk: 0 });
    bulb(MX + 20, GY - 250, .55, pr(t, bi - .05, bi + .25) * 2, t);
  });
  const nk = pop(t, W(3, /momo/) - .05, .4);
  label('MOMO', 960, 150, 120 * nk, '#ffd23a', Math.min(1, nk) * (1 - pr(t, bi - .2, bi)), { rot: -3 });
  const tk = pop(t, ti - .05, .35);
  if (t < bi) label('TINY MOUSE', 1420, 520, 64 * tk, '#ffffff', Math.min(1, tk), { rot: 4 });
  hud(t);
});

SS(LS(4) - .15, 'my acorn: the coziest', () => {
  const t = GT, co = W(4, /coziest/);
  scene(t, [[LS(4) - .15, 2.3, 940, 760], [LE(4) + .2, 2.1, 960, 750]], {}, P => {
    cozy(t, P);
    acorn(HX, GY, 1, t, { lit: pr(t, co - .3, co) * .6 });
    momo(MX + 60, GY, .62, t, { arms: t > W(4, /acorn/) - .2 ? 'out' : 'point', mood: t > co ? 'happyEyes' : 'happy', look: [.7, -.1] });
    if (t > co) for (let i = 0; i < 4; i++) { const p = (t - co + i * .3) % 1.2 / 1.2; X.save(); X.globalAlpha *= Math.sin(p * Math.PI); X.translate(HX - 60 + i * 40, GY - 200 - p * 120); X.scale(.6, .6); X.fillStyle = '#ff6b8a'; X.beginPath(); X.moveTo(0, 12); X.bezierCurveTo(-30, -10, -16, -34, 0, -18); X.bezierCurveTo(16, -34, 30, -10, 0, 12); X.fill(); X.restore(); }
  });
  hud(t);
});

SS(LS(5) - .35, 'rocco swoops in', () => {
  const t = GT, t0 = LS(5) - .35, ha = W(5, /ha/), ti = W(5, /tiniest/), tw2 = W(5, /tower/);
  const land = E.o3(pr(t, t0, t0 + .9));
  scene(t, [[t0, 2.0, HX - 60, 700], [ti, 2.2, HX - 40, 720], [tw2 - .2, 2.2, HX - 40, 720], [LE(5) + .1, 1.7, HX + 220, 640]], {}, P => {
    cozy(t, P);
    const wob = t > t0 + .8 ? Math.sin((t - t0) * 18) * .08 * (1 - pr(t, t0 + .8, t0 + 1.6)) : 0;
    acorn(HX, GY, 1, t, { rot: wob });
    momo(MX + 60, GY, .62, t, { look: [1, -.6], mood: t > ti ? 'shock' : 'happy', arms: t > ti ? 'hug' : 'down', talk: 0 });
    rocco(lerp(1800, HX + 10, land), lerp(200, GY - 150, land), .55, t, { dir: -1, fly: 1 - pr(t, t0 + .8, t0 + 1), mood: t > tw2 - .3 ? 'smug' : 'smug', laugh: t > ha - .05 && t < ti, wingUp: t > tw2 - .3, look: [.8, .3], noShadow: true });
  });
  const hk = pop(t, ha - .05, .3); if (hk > 0) label('HA!', HX + 220, 380, 90 * hk, '#ffffff', Math.min(1, hk) * (1 - pr(t, ti, ti + .3)), { rot: 10 });
  hud(t);
});

SS(LS(6) - .15, 'tallest house in the valley', () => {
  const t = GT, t0 = LS(6) - .15, ta = W(6, /tallest/);
  const [tx, ty] = towerTop(1650, nearHillY(1650) + 26, .6);
  scene(t, [[t0, 2.2, 1650, 620], [ta - .3, 1.6, 1650, 330], [ta + .5, 1.5, 1600, 360], [LE(6) + .25, 1.0, 1150, 540]], {}, P => {
    cozy(t, P);
    acorn(HX, GY, 1, t, {});
    momo(MX + 60, GY, .62, t, { look: [1, -1], mood: 'shock', arms: 'down', talk: 0 });
    rocco(tx + 8, ty + 4, .42, t, { dir: -1, mood: 'smug', wingUp: Math.sin(t * 3) > 0, look: [.6, .6], noShadow: true });
  });
  const k = pop(t, W(6, /rocco/) - .05, .4); label('ROCCO', 1240, 180, 96 * k, '#8fa4ff', Math.min(1, k) * (1 - pr(t, ta, ta + .2)), { rot: -4 });
  const k2 = pop(t, ta - .05, .4); label('TALLEST!', 960, 170, 110 * k2, '#ffd23a', Math.min(1, k2), { rot: 3 });
  hud(t);
});

SS(LS(7) - .25, 'grandpa shell: round and low', () => {
  const t = GT, t0 = LS(7) - .25, sm = W(7, /storm/), th = W(7, /three/), rd = W(7, /round/), lo = W(7, /low/);
  const g = pr(t, sm - .4, sm + .6);
  const wx = lerp(250, 520, E.o3(pr(t, t0, t0 + 1.3)));
  scene(t, [[t0, 2.1, 620, 740], [rd - .2, 2.4, 560, 760], [LE(7) + .3, 2.3, 580, 760]], { P: pal('day', 'grey', g * .3), storm: .5 * g, stormX: 120 }, P => {
    acorn(HX, GY, 1, t, {});
    const duck = Math.sin(clamp(pr(t, lo - .05, lo + .6)) * Math.PI);
    X.save(); X.translate(wx, GY + 10); X.scale(1, 1 - duck * .14); shell(0, 0, .78, t, { walk: t < t0 + 1.3 ? 1 : 0, look: [.6, -.1] }); X.restore();
    const rk = E.io(pr(t, rd - .1, rd + .5)) * (1 - pr(t, LE(7) + .1, LE(7) + .4));
    if (rk > 0) { X.save(); X.globalAlpha *= rk; X.beginPath(); X.ellipse(wx, GY + 10 - 31, 82, 74, 0, Math.PI, Math.PI + Math.PI * rk); X.strokeStyle = '#ffd23a'; X.lineWidth = 8; X.shadowColor = '#ffd23a'; X.shadowBlur = 18 * R.res; X.stroke(); X.restore(); }
    momo(MX + 20, GY, .62, t, { dir: -1, look: t > rd ? [-.4, 1] : t > sm && t < th + .4 ? [-.9, -1] : [.6, 0], mood: t > sm && t < rd ? 'shock' : 'happy', arms: 'down', talk: 0 });
  });
  const rk2 = pop(t, rd - .05, .35); if (rk2 > 0) label('ROUND', 420, 560, 64 * rk2, '#ffd23a', Math.min(1, rk2), { rot: -5 });
  const lk = pop(t, lo - .05, .35); if (lk > 0) label('LOW', 700, 560, 64 * lk, '#ffd23a', Math.min(1, lk), { rot: 5 });
  hud(t);
});

SS(LS(8) - .1, 'boring! tall! easy peasy', () => {
  const t = GT, bo2 = W(8, /boring/), ta = W(8, /tall/), ez = W(8, /easy/);
  scene(t, [[LS(8) - .1, 3.6, MX + 30, 760], [ta - .1, 3.4, MX + 40, 750], [ta + .3, 2.2, MX + 260, 640], [LE(8) + .2, 2.1, MX + 270, 630]], {}, P => {
    acorn(HX, GY, 1, t, {});
    momo(MX, GY, .62, t, { arms: t > ta - .1 ? 'up' : 'hip', armK: pr(t, ta - .15, ta + .1), armFrom: 'hip', mood: t > ez ? 'happyEyes' : t > bo2 ? 'happy' : 'happy', look: t > bo2 && t < ta ? [-.2, -1] : [.5, -.4], tilt: t > bo2 && t < ta ? -.15 : 0 });
    sparkles(MX + 20, GY - 150, t, ez, 120, 7);
  });
  const bk = pop(t, ta - .05, .5);
  bubble(1340, 380, 560, 560, bk, () => {
    X.save(); X.translate(0, 210); X.scale(.38, .38);
    X.save(); X.globalAlpha *= .35; roccoTower(260, 0, 1, t, {}); X.restore();

    X.save(); X.translate(-120, 0);
    for (let i = 0; i < 14; i++) { const w = 220 - i * 9, y = -i * 92; rr(-w / 2 + Math.sin(i) * 8, y - 92, w, 88, 16, i % 2 ? '#c9d4e4' : '#93a3bd', '#2a1a2e', 4); circ(Math.sin(i) * 8, y - 48, 14, '#ffe27a'); }
    line(0, -1288, 0, -1420, '#2a1a2e', 8); X.fillStyle = '#e2483a'; X.beginPath(); X.moveTo(0, -1420); X.lineTo(110, -1390); X.lineTo(0, -1360); X.fill();
    X.restore(); X.restore();
    sparkle(-160, -150, .8, .5 + .5 * Math.sin(t * 6)); sparkle(170, -120, .6, .5 + .5 * Math.sin(t * 5 + 1));
  });
  const ek = pop(t, ez - .05, .4); if (ek > 0) label('EASY PEASY!', 960, 200, 100 * ek, '#ffd23a', Math.min(1, ek), { rot: -4 });
  hud(t);
});

SS(T_CARD, 'title card', () => {
  const t = GT, u = t - T_CARD;
  bg('#ffcf4a');
  X.save(); X.translate(960, 560); X.rotate(t * .12); X.fillStyle = '#ffe17a'; for (let i = 0; i < 18; i++) { X.rotate(TAU / 18); X.beginPath(); X.moveTo(0, 0); X.lineTo(-110, 1500); X.lineTo(110, 1500); X.fill(); } X.restore();
  const k1 = pop(t, T_CARD + .05, .45), k2 = pop(t, T_CARD + .35, .45), k3 = pop(t, T_CARD + .65, .5);
  label('TINY HOUSE', 960, 300, 150 * k1, '#ffffff', Math.min(1, k1), { rot: -3 });
  if (k2 > 0) { X.save(); X.translate(960, 500); X.scale(k2, k2); circ(0, 0, 80, '#e2483a', '#2a1a2e', 8); gl('VS', { f: 'fr7', s: 80, x: 0, y: 4, c: '#ffffff' }); X.restore(); }
  label('BIG STORM', 960, 700, 170 * k3, '#3b4a78', Math.min(1, k3), { rot: 2, sc: '#ffffff' });
  const ka = pop(t, T_CARD + .2, .5); if (ka > 0) { X.save(); X.translate(470, 560 + Math.sin(t * 3) * 10); X.scale(ka * 1.3, ka * 1.3); acorn(0, 70, 1, t, {}); X.restore(); }
  const ks = pop(t, T_CARD + .5, .5); if (ks > 0) { X.save(); X.globalAlpha *= Math.min(1, ks); storm(t, 1480, 520, .55 * ks, 1, { bolt: .6 + .4 * Math.sin(t * 20) }); X.restore(); }
  X.save(); X.globalAlpha *= pr(u, 1, 1.4); gl('a Momo story', { f: 'fr6', s: 40, x: 960, y: 870, c: '#2a1a2e' }); X.restore();
});

SS(LS(9) - .3, 'need a hand?', () => {
  const t = GT, t0 = LS(9) - .3, w = E.o3(pr(t, t0, t0 + 1));
  scene(t, [[t0, 2.0, 1040, 740], [LE(9) + .2, 2.15, 1060, 745]], {}, P => {
    acorn(560, GY, .8, t, {});
    for (let i = 0; i < 5; i++) { X.save(); X.translate(HX - 100 + (i % 3) * 60, GY - 4 - Math.floor(i / 3) * 26); X.rotate((i % 2 ? .3 : -.2)); ICON.grass(0, -20, 1.1); X.restore(); }
    momo(HX - 220, GY, .62, t, { look: [1, 0], mood: 'happy', arms: 'hold', talk: 0, holding: (hx, hy) => { X.save(); X.translate(hx, hy - 20); ICON.grass(0, 0, 1); X.restore(); } });
    bo(lerp(1600, 1260, w), GY, .8, t, { dir: -1, walk: t < t0 + 1 ? 1 : 0, look: [.7, 0] });
    pip(lerp(1700, 1380, w), lerp(500, GY - 230, w), .8, t, { dir: -1, fly: 1, look: [.7, .2] });
  });
  hud(t);
});

SS(LS(10) - .1, 'all by myself', () => {
  const t = GT, no = W(10, /nope/), my = W(10, /myself/);
  const leave = E.i3(pr(t, LE(10) + .1, LE(10) + .9));
  scene(t, [[LS(10) - .1, 2.4, HX - 120, 760], [no + .3, 2.2, HX - 40, 750], [LE(10) + .6, 2.0, HX + 20, 740]], {}, P => {
    acorn(560, GY, .8, t, {});
    for (let i = 0; i < 5; i++) { X.save(); X.translate(HX - 100 + (i % 3) * 60, GY - 4 - Math.floor(i / 3) * 26); X.rotate((i % 2 ? .3 : -.2)); ICON.grass(0, -20, 1.1); X.restore(); }
    momo(HX - 220, GY, .62, t, { dir: t > no ? -1 : 1, look: t > no ? [.3, -.6] : [1, 0], mood: t > my - .2 ? 'happyEyes' : 'determined', arms: t > no ? 'hip' : 'down', tilt: t > no ? -.12 : 0 });
    const sh = Math.max(0, Math.sin(clamp(pr(t, my + .1, my + .8)) * Math.PI));
    bo(1260 + leave * 600, GY, .8, t, { dir: leave > 0 ? 1 : -1, walk: leave > 0 ? 1 : 0, look: t > no ? [-.2, -.2] : [.6, 0], mood: t > no ? 'sad' : 'happy' });
    pip(1380 + leave * 600, GY - 230 - sh * 20, .8, t, { dir: leave > 0 ? 1 : -1, fly: 1, look: [-.4, .2] });
  });
  const k = pop(t, my - .1, .4); if (k > 0) label('BY MYSELF!', 760, 300, 90 * k, '#ffffff', Math.min(1, k) * (1 - pr(t, LE(10) + .4, LE(10) + .7)), { rot: -5 });
  hud(t);
});

SS(D1, 'day 1 card', () => { const t = GT; dayCard(t, D1 + .1, 1, 'grass'); hud(t); });

const G_TW = W(11, /twist/), G_TI = W(11, /tie/), G_ST = W(11, /stack/), G_H1 = W(11, /higher/, 0), G_H2 = W(11, /higher/, 1);
SS(LS(11) - .1, 'grass: gather', () => {
  const t = GT, t0 = LS(11) - .1, gr = W(11, /grass/);
  scene(t, [[t0, 1.7, 940, 720], [G_TW - .1, 1.6, 960, 710]], {}, P => {
    acorn(560, GY, .8, t, {});
    const n = Math.floor(clamp((t - t0) / ((G_TW - t0) / 5), 0, 5));
    for (let i = 0; i < n; i++) { X.save(); X.translate(HX - 120 + (i % 3) * 120, GY - 10 - Math.floor(i / 3) * 50); X.rotate((i % 2 ? .3 : -.2)); ICON.grass(0, -20, 1.4); X.restore(); }
    const cyc = ((t - t0) / ((G_TW - t0) / 5)) % 1, mx = lerp(700, HX - 180, E.io(clamp(cyc * 1.6)));
    momo(mx, GY, .6, t, { arms: 'up', mood: 'happyEyes', bounce: 2, holding: (hx, hy) => { if (cyc < .62) { X.save(); X.translate(0, hy - 30); X.rotate(Math.sin(t * 8) * .1); ICON.grass(0, 0, 1.3); X.restore(); } } });
  });
  const k = pop(t, gr - .05, .35); if (k > 0) label('GRASS!', 960, 260, 110 * k, '#8fdc5a', Math.min(1, k), { rot: -4 });
  hud(t, { tr: ['v', '?', '?', '?'], trA: pop(t, t0, .4), trO: { hi: 1 } });
});

SS(G_TW - .12, 'grass: twist (insert)', () => {
  const t = GT;
  scene(t, [[G_TW - .12, 5.0, MX + 40, 790], [G_TI - .1, 5.3, MX + 40, 792]], { fg: false }, P => {
    momo(MX, GY, .62, t, { arms: 'hold', mood: 'determined', look: [.7, .6], talk: 0, bounce: 0, holding: (hx, hy) => { X.save(); X.translate(hx - 6, hy - 8); X.rotate(t * 7); ICON.grass(0, -14, 1.05); X.restore(); } });
  });
  for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; X.save(); X.strokeStyle = '#ffffff'; X.lineWidth = 8; X.lineCap = 'round'; X.globalAlpha *= .7; X.beginPath(); X.arc(1060, 560, 190 + i * 30, a, a + .9); X.stroke(); X.restore(); }
  label('TWIST!', 1450, 300, 100 * pop(t, G_TW - .05, .3), '#8fdc5a', 1, { rot: 6 });
  caps(t);
});

SS(G_TI - .1, 'grass: tie (insert)', () => {
  const t = GT, k = E.o3(pr(t, G_TI, G_TI + .45));
  bg('#bfe6a0'); X.save(); X.translate(960, 560); X.rotate(t * .1); X.globalAlpha *= .25; X.fillStyle = '#ffffff'; for (let i = 0; i < 14; i++) { X.rotate(TAU / 14); X.beginPath(); X.moveTo(0, 0); X.lineTo(-90, 1400); X.lineTo(90, 1400); X.fill(); } X.restore();
  X.save(); X.translate(960, 600); X.scale(3.2, 3.2); ICON.grass(0, 0, 2.2);
  X.strokeStyle = '#e2483a'; X.lineWidth = 5; X.lineCap = 'round';
  X.beginPath(); X.ellipse(0, -10, 34, 9, 0, 0, Math.PI * 2 * k); X.stroke();
  if (k > .9) { X.beginPath(); X.moveTo(0, -2); X.quadraticCurveTo(-26, 16, -34, 6); X.moveTo(0, -2); X.quadraticCurveTo(26, 16, 34, 6); X.stroke(); }
  X.restore();
  for (const s of [-1, 1]) { X.save(); X.translate(960 + s * (260 - k * 40), 590); X.scale(s, 1); circ(0, 0, 46, '#f0b0ad', HO, 4); X.restore(); }
  label('TIE!', 1450, 300, 100 * pop(t, G_TI - .05, .3), '#ff6b5c', 1, { rot: -6 });
  caps(t);
});

SS(G_ST - .1, 'grass: stack higher', () => {
  const t = GT;
  const build = KS([[G_ST - .1, .15], [G_ST + .4, .45], [G_H1 + .3, .75], [G_H2 + .35, 1]], t);
  scene(t, [[G_ST - .1, 1.6, 1000, 700], [G_H1, 1.45, 1020, 600], [G_H2 + .2, 1.3, 1030, 520], [LE(11) + .2, 1.3, 1030, 520]], {}, P => {
    X.save(); X.translate(HX, GY); X.scale(1, 1.55); grassHouse(0, 0, 1, t, { build }); X.restore();
    const side = Math.floor((t - G_ST) * 1.8) % 2;
    momo(side ? HX + 230 : HX - 230, GY, .6, t, { dir: side ? -1 : 1, arms: 'hammer', mood: 'happyEyes', bounce: 2 });
    sparkles(HX, GY - 380 * build, t, G_H1, 120, 6, '#d9ffb0'); sparkles(HX, GY - 420 * build, t, G_H2, 140, 7, '#d9ffb0');
  });
  label('STACK!', 640, 360, 80 * pop(t, G_ST - .05, .3), '#ffd23a', 1 - pr(t, G_H1 - .2, G_H1), { rot: -6 });
  for (const [w, x, y] of [[G_H1, 1440, 300], [G_H2, 1480, 180]]) { const k = pop(t, w - .05, .3); if (k > 0) label('HIGHER!', x, y, 80 * k, '#ffffff', Math.min(1, k), { rot: 5 }); }
  hud(t, { tr: ['v', '?', '?', '?'], trO: { hi: 1 } });
});

SS(LS(12) - .15, 'ta-da: almost as tall', () => {
  const t = GT, al = W(12, /almost/), ro = W(12, /rocco/);
  const [tx, ty] = towerTop(1650, nearHillY(1650) + 26, .6);
  scene(t, [[LS(12) - .15, 1.25, 1150, 560], [LE(12) + .5, 1.12, 1180, 520]], {}, P => {
    X.save(); X.translate(HX, GY); X.scale(1, 1.55); grassHouse(0, 0, 1, t, {}); X.restore();
    momo(HX - 260, GY, .62, t, { arms: 'out', mood: 'happyEyes', bounce: 2 });
    rocco(tx + 8, ty + 4, .42, t, { dir: -1, mood: 'smug', look: [.6, .8], noShadow: true, laugh: t > ro + .2 });
    const mk = E.o3(pr(t, al - .1, al + .5));
    if (mk > 0) { X.save(); X.globalAlpha *= mk; X.setLineDash([18, 14]); line(HX + 40, GY - 440, lerp(HX + 40, tx - 40, mk), GY - 440, '#ffffff', 6); line(tx - 40, GY - 440, tx - 40, lerp(GY - 440, ty, mk), '#ffffff', 6); X.restore(); }
  });
  sparkles(HX, 300, t, LS(12), 220, 8, '#fffbd0');
  const k = pop(t, W(12, /ta/) - .05, .4); if (k > 0) label('TA-DA!', 700, 200, 110 * k, '#ffd23a', Math.min(1, k) * (1 - pr(t, al, al + .2)), { rot: -5 });
  const k2 = pop(t, ro + .1, .4); if (k2 > 0) label('ALMOST...?', 1300, 470, 70 * k2, '#ffffff', Math.min(1, k2), { rot: 4 });
  hud(t, { tr: ['v', '?', '?', '?'], trO: { hi: 1 } });
});

const BLOW = LS(14) - .25;
SS(LS(13) - .15, 'a tiny breeze (insert)', () => {
  const t = GT, bz = W(13, /breeze/);
  scene(t, [[LS(13) - .15, 3.2, HX, 470], [LE(13) + .3, 3.5, HX, 455]], { wind: .15 * pr(t, bz, bz + .5) }, P => {
    X.save(); X.translate(HX, GY); X.scale(1, 1.55); grassHouse(0, 0, 1, t, { wobble: pr(t, bz, BLOW) }); X.restore();
    const lf = pr(t, LS(13), LE(13) + .5); if (lf > 0 && lf < 1) { X.save(); X.translate(lerp(HX - 300, HX + 300, lf), 440 + Math.sin(lf * 14) * 30); X.rotate(lf * 12); X.beginPath(); X.ellipse(0, 0, 16, 8, 0, 0, TAU); X.fillStyle = '#e0a33c'; X.fill(); X.restore(); }
  });
  windFX(t, .25 * pr(t, bz, bz + .4), false);
  caps(t);
});

SS(BLOW - .05, 'no no no: blown away', () => {
  const t = GT, B0 = BLOW + .15;
  const blow = E.i3(pr(t, B0, B0 + 1.2)) * .4 + E.o3(pr(t, B0 + .3, B0 + 1.5)) * .6, wind = pr(t, B0 - .2, B0 + .3) * (1 - pr(t, B0 + 1.6, B0 + 2.2));
  scene(t, [[BLOW - .05, 1.45, 1000, 620], [B0 + .8, 1.35, 1080, 660]], { wind }, P => {
    X.save(); X.translate(HX, GY); X.scale(1, 1.55); grassHouse(0, 0, 1, t, { blow, wobble: 1 }); X.restore();
    const ch = E.io(pr(t, B0 + .2, LE(14)));
    momo(lerp(HX - 260, HX + 120, ch), GY, .62, t, { look: [1, -.4], mood: 'shock', arms: 'up', wind: wind * 1.4, bounce: 3 });
  });
  windFX(t, wind);
  hud(t, { tr: ['v', '?', '?', '?'], trO: { hi: 1 } });
});

SS(LS(15) - .15, 'rocco: blown away by a sneeze', () => {
  const t = GT, ha = W(15, /ha/), sn = W(15, /sneeze/);
  scene(t, [[LS(15) - .15, 2.6, 1430, 690], [LE(15) + .3, 2.8, 1440, 700]], { wind: .1 }, P => {
    rocco(1440, 732, .55, t, { dir: -1, laugh: t > ha - .05, mood: 'smug', look: [.7, .4], noShadow: true, wingUp: t > sn });
    for (let i = 0; i < 6; i++) { const r = rng(i + 70), p = (t * .3 + r()) % 1; X.save(); X.translate(1200 + r() * 500 + p * 100, 500 + p * 400); X.rotate(p * 8 + i); X.globalAlpha *= Math.sin(p * Math.PI); X.beginPath(); X.ellipse(0, 0, 5, 24, 0, 0, TAU); X.fillStyle = '#8fcf5a'; X.fill(); X.restore(); }
  });
  const k = pop(t, ha - .05, .3); if (k > 0) label('HA!', 760, 300, 120 * k, '#ffffff', Math.min(1, k), { rot: -8 });
  const k2 = pop(t, sn, .3); if (k2 > 0) label('ACHOO!', 1450, 260, 90 * k2, '#8fdc5a', Math.min(1, k2), { rot: 6 });
  hud(t, { tr: ['v', 'x', '?', '?'], trO: { hi: 1, xk: [0, pr(t, LS(15), LS(15) + .4)] } });
});

SS(LS(16) - .1, 'easy peasy... again', () => {
  const t = GT, ag = W(16, /again/), ez = W(16, /easy/);
  scene(t, [[LS(16) - .1, 3.8, MX + 30, 770], [LE(16) + .2, 3.5, MX + 30, 765]], {}, P => {
    momo(MX, GY, .62, t, { mood: t < ag - .2 ? 'happy' : 'determined', arms: t > ag - .1 ? 'fist' : 'hold', look: [.5, -.2], bounce: t > ag ? 2 : .5, holding: (hx, hy) => { if (t < ag - .1) { X.save(); X.translate(hx, hy - 10); X.rotate(-.3 + Math.sin(t * 3) * .1); X.beginPath(); X.ellipse(0, -20, 4, 24, 0, 0, TAU); X.fillStyle = '#8fcf5a'; X.fill(); X.restore(); } } });
    if (t > ag) sparkles(MX + 20, GY - 150, t, ag, 110, 6);
  });
  const k = pop(t, ez - .05, .35); if (k > 0) label('EASY PEASY!', 1360, 260, 80 * k, '#ffd23a', Math.min(1, k) * .85, { rot: 4 });
  hud(t, { tr: ['v', 'x', '?', '?'], trO: { hi: 1 } });
});

SS(D2, 'day 2 card', () => { const t = GT; dayCard(t, D2 + .1, 2, 'sticks'); hud(t); });

SS(LS(17) - .1, 'sticks: bang bang bang', () => {
  const t = GT, st = W(17, /sticks/), b = [0, 1, 2].map(i => W(17, /bang/, i)), ta = W(17, /taller/);
  const build = KS([[LS(17) - .1, 0], [b[0] + .15, .34], [b[1] + .15, .67], [b[2] + .2, 1]], t);
  scene(t, [[LS(17) - .1, 1.5, 1000, 690], [b[2], 1.4, 1030, 640], [ta + .2, 1.25, 1060, 560], [LE(17) + .3, 1.22, 1060, 550]], {}, P => {
    X.save(); X.translate(HX, GY); X.scale(1.12, 1.22); stickHouse(0, 0, 1, t, { build }); X.restore();
    momo(HX - 280, GY, .62, t, { arms: 'hammer', mood: 'happyEyes' });
  });
  const sk = pop(t, st - .05, .35); if (sk > 0) label('STICKS!', 960, 220, 110 * sk, '#e0a35a', Math.min(1, sk) * (1 - pr(t, b[0] - .1, b[0])), { rot: -4 });
  b.forEach((w, i) => { const e = pr(t, w, w + .35); if (e > 0 && e < 1) label('BANG!', 700 + i * 260, 320 - e * 30 - i * 30, 60 + i * 10, '#ffffff', 1 - e, { rot: i * 12 - 12 }); });
  const tk = pop(t, ta - .05, .35); if (tk > 0) label('EVEN TALLER!', 1300, 200, 80 * tk, '#ffd23a', Math.min(1, tk), { rot: 4 });
  hud(t, { tr: ['v', 'x', '?', '?'], trO: { hi: 2 } });
});

SS(LS(18) - .1, 'nothing can knock this down', () => {
  const t = GT, kn = W(18, /knock/);
  const pk = Math.sin(clamp(pr(t, kn, kn + .5)) * Math.PI);
  scene(t, [[LS(18) - .1, 2.1, HX - 120, 720], [LE(18) + .5, 2.2, HX - 100, 715]], { P: pal('day', 'grey', pr(t, LE(18), LE(18) + .8) * .6) }, P => {
    X.save(); X.translate(HX, GY); X.scale(1.12, 1.22); stickHouse(0, 0, 1, t, {}); X.restore();
    X.save(); X.translate(HX - 250 - pk * 14, GY - 150); X.rotate(-pk * .2); rr(-16, -10, 40, 20, 9, '#9a6a3c', HO, 3); circ(-16, 0, 10, '#c08a52', HO, 2); X.restore();
    momo(HX - 300, GY, .62, t, { arms: t > kn - .1 && t < kn + .3 ? 'point' : 'hip', mood: 'happyEyes', look: [.6, -.3] });
  });
  if (pk > 0) label('wobble', HX - 200, 470, 44, '#ffffff', pk, { rot: -10 });
  hud(t, { tr: ['v', 'x', '?', '?'], trO: { hi: 2 } });
});

SS(LS(19) - .1, 'drip drip rain', () => {
  const t = GT, d1 = W(19, /drip/, 0), d2 = W(19, /drip/, 1), d3 = W(19, /drip/, 2);
  const rain = E.io(pr(t, d3 - .2, LE(19) + .4)) * .85;
  scene(t, [[LS(19) - .1, 1.9, HX - 160, 700], [d2 + .3, 2.6, HX - 210, 730], [d3, 2.6, HX - 210, 730], [LE(19), 1.6, HX - 60, 680]], { P: pal('grey', 'rain', pr(t, LS(19), d3)), cloudA: 1 }, P => {
    X.save(); X.translate(HX, GY); X.scale(1.12, 1.22); stickHouse(0, 0, 1, t, { soak: pr(t, d3, LE(19) + 1) * .4 }); X.restore();
    momo(HX - 240, GY, .62, t, { look: [.3, -1], mood: t > d1 + .1 ? 'shock' : 'happy', arms: 'down', wet: pr(t, d3, LE(19) + 1) });
    for (const d of [d1, d2]) { const p = pr(t, d - .45, d); if (p > 0 && p < 1) { X.save(); X.fillStyle = '#9fd0ff'; X.beginPath(); X.ellipse(HX - 202, lerp(300, GY - 150, E.i3(p)), 7, 11, 0, 0, TAU); X.fill(); X.restore(); } const q = pr(t, d, d + .3); if (q > 0 && q < 1) for (const s of [-1, 1]) circ(HX - 202 + s * q * 30, GY - 150 - Math.sin(q * Math.PI) * 20, 4, '#9fd0ff', null, 0, 1 - q); }
  });
  rainFX(t, rain);
  [[d1, -1], [d2, 1]].forEach(([d, s], i) => { const k = pop(t, d - .05, .3); if (k > 0) label('DRIP', 960 + s * 360, 300 + i * 40, 70 * k, '#9fd0ff', Math.min(1, k) * (1 - pr(t, d3, d3 + .3))); });
  hud(t, { tr: ['v', 'x', '?', '?'], trO: { hi: 2 } });
});

SS(LS(20) - .1, 'soggy splat', () => {
  const t = GT, sg = W(20, /soggy/), sp = W(20, /splat/);
  const soak = .4 + .6 * E.io(pr(t, sg - .3, sg + .8)), splat = E.i3(pr(t, sp - .15, sp + .05));
  scene(t, [[LS(20) - .1, 1.5, 1020, 660], [sp - .3, 1.75, HX, 690], [sp + .5, 1.6, HX - 40, 700]], { P: PAL.rain, cloudA: 1, mud: pr(t, sp, sp + .3) }, P => {
    X.save(); X.translate(HX, GY); X.scale(1.12, 1.22); stickHouse(0, 0, 1, t, { soak, splat }); X.restore();
    const sq = pr(t, sp, sp + .7);
    if (sq > 0 && sq < 1) for (let i = 0; i < 16; i++) { const r = rng(i + 90), a = Math.PI + r() * Math.PI, d = sq * (120 + r() * 220); circ(HX + Math.cos(a) * d * 1.6, GY - 20 + Math.sin(a) * d * .9 + sq * sq * 260, 8 + r() * 10, '#6e4f33', null, 0, 1 - sq); }
    momo(HX - 270, GY, .62, t, { look: [.8, .2], mood: t > sp ? 'shock' : 'sad', arms: t > sp ? 'out' : 'hug', wet: 1 });
  });
  rainFX(t, .85);
  const k = pop(t, sp, .35); if (k > 0) label('SPLAT!', 960, 330, 130 * k, '#c48a5a', Math.min(1, k) * (1 - pr(t, sp + 1.1, sp + 1.4)), { rot: -6, sc: '#ffffff' });
  hud(t, { tr: ['v', 'x', '?', '?'], trO: { hi: 2 } });
});

function leafBrella(x, y, s, t) { X.save(); X.translate(x, y); X.scale(s, s); X.rotate(-.15 + Math.sin(t * 2) * .04); line(0, 0, 0, 150, '#5a7a2a', 6); X.beginPath(); X.moveTo(-120, 10); X.quadraticCurveTo(0, -90, 120, 10); X.quadraticCurveTo(0, -20, -120, 10); X.fillStyle = '#4c9a47'; X.fill(); X.lineWidth = 3; X.strokeStyle = '#2f6a2c'; X.stroke(); line(0, -36, 0, 6, '#2f6a2c', 3); X.restore(); }
SS(LS(21) - .1, 'rocco: splat ha ha', () => {
  const t = GT, ha = W(21, /ha/);
  scene(t, [[LS(21) - .1, 2.7, 1440, 670], [LE(21) + .3, 2.9, 1440, 680]], { P: PAL.rain, cloudA: 1 }, P => {
    rocco(1440, 724, .55, t, { dir: -1, laugh: t > ha - .05, mood: 'smug', look: [.8, .5], noShadow: true });
    leafBrella(1430, 560, .9, t);
  });
  rainFX(t, .8);
  for (let i = 0; i < 3; i++) { const k = pop(t, ha + i * .25, .3); if (k > 0) label('HA', 760 + i * 120, 320 - i * 50, 80 * k, '#ffffff', Math.min(1, k), { rot: -10 + i * 10 }); }
  hud(t, { tr: ['v', 'x', 'x', '?'], trO: { hi: 2, xk: [0, 1, pr(t, LS(21), LS(21) + .4)] } });
});

SS(LS(22) - .1, 'easy... peasy?', () => {
  const t = GT, pe = W(22, /peasy/);
  scene(t, [[LS(22) - .1, 4.4, HX - 250, 775], [LE(22) + .6, 4.8, HX - 252, 778]], { P: PAL.rain, cloudA: 1, mud: 1 }, P => {
    X.save(); X.translate(HX, GY); X.scale(1.12, 1.22); stickHouse(0, 0, 1, t, { soak: 1, splat: 1 }); X.restore();
    momo(HX - 270, GY, .62, t, { mood: 'sad', arms: 'hug', wet: 1, droop: pr(t, LS(22), pe + .3), look: [.2, .6], bounce: 0 });
    const tk = pr(t, pe + .2, pe + 1.2); if (tk > 0) { X.save(); X.fillStyle = '#9fd0ff'; X.beginPath(); X.ellipse(HX - 270 + 10, GY - 92 + tk * 40, 3.5, 5, 0, 0, TAU); X.fill(); X.restore(); }
  });
  rainFX(t, .7);
  const k = pop(t, pe, .3); if (k > 0) label('...?', 1300, 300, 110 * k, '#a9b8d8', Math.min(1, k));
  hud(t, { tr: ['v', 'x', 'x', '?'], trO: { hi: 3 } });
});

SS(LS(23) - .1, 'all alone', () => {
  const t = GT, al = W(23, /alone/);
  scene(t, [[LS(23) - .1, 2.2, HX - 180, 740], [al, 1.15, 900, 600], [LE(23) + 1, 1.05, 900, 580]], { P: PAL.rain, cloudA: 1, mud: 1 }, P => {
    X.save(); X.translate(HX, GY); X.scale(1.12, 1.22); stickHouse(0, 0, 1, t, { soak: 1, splat: 1 }); X.restore();
    momo(HX - 170, GY + 6, .62, t, { look: [0, .5], mood: 'sad', arms: 'hug', wet: 1, droop: 1, sit: 1, bounce: 0 });
  });
  rainFX(t, .55);
  post.tint('#b8c2d8', .35);
  hud(t, { tr: ['v', 'x', 'x', '?'], trO: { hi: 3 } });
});

function shellRain(x, y, t, k) {
  if (k <= 0) return;
  X.save(); X.globalAlpha *= k;
  for (let i = 0; i < 10; i++) { const r = rng(i + 900), a = Math.PI + .25 + r() * (Math.PI - .5), p = (t * 2.2 + r()) % 1, hx = x + Math.cos(a) * 78, hy = y - 31 + Math.sin(a) * 70; circ(hx + Math.cos(a) * p * 30, hy - Math.sin(p * Math.PI) * 18, 3, '#cfe6ff', null, 0, 1 - p); }
  X.strokeStyle = 'rgba(207,230,255,.75)'; X.lineWidth = 4; X.lineCap = 'round';
  for (const s of [-1, 1]) { const p = (t * 1.3 + (s > 0 ? .5 : 0)) % 1; const a0 = Math.PI * 1.5 + s * .2, a1 = a0 + s * (1.2 * p + .1); X.beginPath(); X.ellipse(x, y - 31, 84, 76, 0, Math.min(a0, a1), Math.max(a0, a1)); X.stroke(); }
  X.restore();
}
SS(LS(24) - .2, 'grandpa: snug and dry', () => {
  const t = GT, sn = W(24, /snug/), sx = 540;
  scene(t, [[LS(24) - .2, 2.4, 900, 740], [W(24, /grandpa/), 2.3, 700, 760], [sn, 3.0, sx, 800], [LE(24) + .3, 3.1, sx + 10, 800]], { P: PAL.rain, cloudA: 1, mud: 1 }, P => {
    X.save(); X.translate(HX, GY); X.scale(1.12, 1.22); stickHouse(0, 0, 1, t, { soak: 1, splat: 1 }); X.restore();
    shell(sx, GY + 10, .78, t, { tuck: 1 });
    shellRain(sx, GY + 10, t, 1);
    const z = (t * .8) % 1; X.save(); X.globalAlpha *= Math.sin(z * Math.PI); gl('z', { f: 'fr7', s: 30 + z * 20, x: sx + 60 + z * 40, y: GY - 120 - z * 60, c: '#ffffff' }); X.restore();
    momo(HX - 170, GY + 6, .62, t, { look: [-1, 0], mood: t > W(24, /grandpa/) ? 'shock' : 'sad', arms: 'hug', wet: 1, sit: 1, bounce: 0, dir: -1 });
  });
  rainFX(t, .65);
  const k = pop(t, W(24, /dry/) - .05, .35); if (k > 0) label('DRY!', 760, 330, 90 * k, '#9fd0ff', Math.min(1, k), { rot: 5 });
  hud(t, { tr: ['v', 'x', 'x', '?'], trO: { hi: 3 } });
});

SS(LS(25) - .1, 'round and low: wind slides over', () => {
  const t = GT, sx = 540, rd = W(25, /round/), sl = W(25, /slides/), ov = W(25, /over/);
  const out = 1 - E.o3(pr(t, LS(25) - .1, LS(25) + .5));
  scene(t, [[LS(25) - .1, 2.6, sx + 120, 790], [sl - .3, 2.3, sx + 180, 770], [LE(25) + .3, 2.2, sx + 200, 760]], { P: pal('rain', 'grey', pr(t, LS(25), LE(25)) * .6), cloudA: 1, mud: 1, wind: .3 }, P => {
    shell(sx, GY + 10, .78, t, { tuck: out, look: [.7, -.2], blink: t > ov ? 1 : undefined });
    shellRain(sx, GY + 10, t, .6);
    momo(sx + 300, GY, .62, t, { dir: -1, look: [1, -.2], mood: 'shock', arms: 'down', wet: 1, talk: 0 });
    const wk = pr(t, sl - .4, LE(25) + .2);
    for (let i = 0; i < 4; i++) {
      const p = clamp(wk * 1.5 - i * .15); if (p <= 0 || p >= 1) continue;
      X.save(); X.strokeStyle = '#ffffff'; X.lineWidth = 7; X.lineCap = 'round'; X.globalAlpha *= .85 * Math.sin(p * Math.PI);
      const rr2 = 100 + i * 16, a0 = Math.PI + .1, a = a0 + (Math.PI - .2) * p;
      X.beginPath(); X.ellipse(sx, GY - 21, rr2 * 1.05, rr2 * .95, 0, Math.max(a0, a - .9), a); X.stroke();
      X.restore();
    }
  });
  const k = pop(t, sl - .05, .35); if (k > 0) label('WHOOSH!', 520, 560, 70 * k, '#ffffff', Math.min(1, k) * (1 - pr(t, LE(25) + .1, LE(25) + .3)), { rot: -6 });
  const rk = pop(t, rd - .05, .3); if (rk > 0) label('ROUND + LOW', 960, 200, 84 * rk, '#ffd23a', Math.min(1, rk) * (1 - pr(t, sl - .2, sl)));
  hud(t, { tr: ['v', 'x', 'x', '?'], trO: { hi: 3 } });
});

SS(LS(26) - .1, 'lightbulb: but not alone', () => {
  const t = GT, bu = W(26, /but/), al = W(26, /alone/);
  scene(t, [[LS(26) - .1, 3.4, MX + 330, 735], [bu, 3.3, MX + 330, 740], [LE(26) + .3, 3.1, MX + 360, 740]], { P: pal('grey', 'day', .3), mud: 1 }, P => {
    momo(MX + 300, GY, .62, t, { dir: 1, look: t > bu ? [1, .1] : [.3, -.8], mood: t < bu ? 'happyEyes' : 'sad', arms: t < bu ? 'up' : 'hug', wet: .5, bounce: t < bu ? 2 : 0, droop: pr(t, bu, al) * .6 });
    bulb(MX + 320, GY - 225, .55, (pr(t, LS(26) - .1, LS(26) + .15) * 2) * (1 - pr(t, bu, bu + .3)), t);
  });
  hud(t, { tr: ['v', 'x', 'x', '?'], trO: { hi: 3 } });
});

function shelter(x, t, P) { X.save(); X.translate(x, GY); rr(-26, -170, 52, 170, 18, tone('#efe2c6', P), HO, 3); X.beginPath(); X.ellipse(0, -170, 190, 92, 0, Math.PI, TAU); X.closePath(); X.fillStyle = tone('#d8463a', P); X.fill(); X.lineWidth = 4; X.strokeStyle = HO; X.stroke(); for (const [dx, dy, r] of [[-90, -200, 18], [10, -236, 22], [100, -196, 15], [-30, -186, 10]]) circ(dx, dy, r, tone('#fff4e6', P)); X.restore(); }
SS(LS(27) - .2, 'bo? pip? will you help me?', () => {
  const t = GT, t0 = LS(27) - .2, w = E.io(pr(t, t0, LS(27) + .8));
  scene(t, [[t0, 2.0, 1180, 740], [LE(27) + .2, 2.3, 1240, 755]], { P: pal('rain', 'grey', .6), cloudA: 1, mud: .6 }, P => {
    shelter(1420, t, P);
    bo(1400, GY, .8, t, { dir: -1, look: [.6, 0] });
    pip(1480, GY - 120, .8, t, { dir: -1, look: [.6, .1] });
    momo(lerp(900, 1180, w), GY, .62, t, { look: [1, .3], mood: 'sad', arms: 'hug', wet: .7, droop: .6, bounce: t < LS(27) + .8 ? 1.5 : .3 });
  });
  rainFX(t, .35);
  hud(t, { tr: ['v', 'x', 'x', '?'], trO: { hi: 3 } });
});

SS(LS(28) - .1, 'thought you would never ask', () => {
  const t = GT, ca = W(28, /carry/);
  const clr = E.io(pr(t, LS(28), LE(29)));
  scene(t, [[LS(28) - .1, 2.2, 1260, 740], [LE(28) + .2, 2.0, 1240, 730]], { P: pal('grey', 'day', clr * .8), mud: .6 }, P => {
    shelter(1420, t, P);
    if (clr > 0) { X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha *= clr * .22; X.fillStyle = '#fff2b0'; X.beginPath(); X.moveTo(1400, -100); X.lineTo(1600, -100); X.lineTo(1350, 1000); X.lineTo(950, 1000); X.fill(); X.restore(); }
    const jump = Math.abs(Math.sin(clamp(pr(t, LS(28), LS(28) + .5)) * Math.PI)) * 40;
    bo(1360, GY - jump, .85, t, { dir: -1, carry: t > ca - .2, look: [.6, -.2], mood: 'happy' });
    pip(1480, GY - 140, .8, t, { dir: -1, look: [.6, .1] });
    momo(1180, GY, .62, t, { look: [1, -.2], mood: 'happyEyes', arms: 'up', wet: .4, bounce: 2 });
  });
  rainFX(t, .3 * (1 - clr));
  const k = pop(t, ca - .05, .35); if (k > 0) label('STONES!', 1500, 300, 80 * k, '#b9c6d6', Math.min(1, k), { rot: 5 });
  hud(t, { tr: ['v', 'x', 'x', '?'], trO: { hi: 3 } });
});

SS(LS(29) - .1, 'pip: clay from the river', () => {
  const t = GT, cl = W(29, /clay/), rv = W(29, /river/);
  const f = pr(t, LS(29), LE(29) + .5);
  scene(t, [[LS(29) - .1, 1.9, 1250, 720], [rv, 1.5, 1400, 680], [LE(29) + .3, 1.5, 1400, 680]], { P: pal('grey', 'day', .85), mud: .4 }, P => {
    shelter(1420, t, P);
    bo(1360, GY, .85, t, { dir: -1, carry: true, look: [.6, -.4], mood: 'happy' });
    momo(1180, GY, .62, t, { look: [1, -.6], mood: 'happyEyes', arms: 'down', wet: .2 });
    const a = f * TAU;
    pip(1460 + Math.sin(a) * 260, GY - 260 - Math.sin(a * 2) * 60, .8, t, { dir: Math.cos(a) > 0 ? 1 : -1, fly: 1, carry: f > .45 });
  });
  const k = pop(t, cl - .05, .35); if (k > 0) label('CLAY!', 1000, 280, 90 * k, '#e3a070', Math.min(1, k), { rot: -5 });
  hud(t, { tr: ['v', 'x', 'x', '?'], trO: { hi: 3 } });
});

SS(D3, 'day 3 card', () => { const t = GT; dayCard(t, D3 + .1, 3, 'stone'); hud(t); });

SS(W(30, /stones/) - .2, 'stones clay bark', () => {
  const t = GT, s1 = W(30, /stones/), c1 = W(30, /clay/), g1 = W(30, /glue/), b1 = W(30, /bark/);
  scene(t, [[s1 - .2, 1.45, 1000, 680], [LE(30), 1.35, 1020, 660]], {}, P => {
    stoneHouse(HX, GY, 1, t, { build: KS([[s1, 0], [c1, .12], [g1 + .5, .22], [LE(30), .3]], t), roof: 0, clay: pr(t, c1, g1 + .5) });
    momo(760, GY, .62, t, { arms: 'up', mood: 'happyEyes' }); bo(1420, GY, .8, t, { dir: -1, carry: true }); pip(1540, GY - 160, .8, t, { dir: -1, fly: 1, carry: true });
  });
  [[s1, 'STONES', 'stone', 560], [c1, 'CLAY', null, 960], [b1, 'BARK', null, 1360]].forEach(([w, txt, ic, x]) => {
    const k = pop(t, w - .05, .4); if (k <= 0) return;
    X.save(); X.translate(x, 300); X.scale(k, k); circ(0, 0, 76, '#ffffff', '#2a1a2e', 6);
    if (ic) ICON.stone(0, 6, 1.3); else if (txt === 'CLAY') { circ(0, 6, 40, '#a86a42'); circ(-12, -6, 12, '#c58a5e'); } else { X.save(); X.rotate(-.3); rr(-50, -22, 100, 44, 18, '#7a4a2a'); line(-40, -8, 40, -8, '#4a2c16', 3); line(-40, 8, 40, 8, '#4a2c16', 3); X.restore(); }
    X.restore();
    label(txt, x, 420, 48 * Math.min(1.1, k), '#ffffff', Math.min(1, k));
  });
  hud(t, { tr: ['v', 'x', 'x', '?'], trO: { hi: 3 } });
});

SS(LS(31) - .1, 'lifted patted stacked', () => {
  const t = GT, li = W(31, /lifted/), pa = W(31, /patted/), st = W(31, /stacked/);
  const build = KS([[LS(31) - .1, .3], [li + .4, .45], [pa + .4, .62], [st + .3, .88], [LE(31) + .4, .9]], t);
  scene(t, [[LS(31) - .1, 1.4, 1020, 640], [LE(31), 1.3, 1040, 620]], { P: pal('day', 'sunset', pr(t, LS(31), LE(31) + .6) * .4) }, P => {
    stoneHouse(HX, GY, 1, t, { build, roof: 0 });
    const bw = Math.sin(t * 2.6);
    bo(lerp(1360, 1300, (bw + 1) / 2), GY, .8, t, { dir: -1, carry: true, walk: 1 });
    pip(HX + 120 + Math.sin(t * 3) * 70, GY - 330 + Math.cos(t * 6) * 16, .8, t, { dir: Math.cos(t * 3) > 0 ? 1 : -1, fly: 1, carry: Math.sin(t * 3) > 0 });
    momo(HX - 270, GY, .62, t, { arms: 'hammer', mood: 'happyEyes', bounce: 2 });
  });
  for (const [w, x, txt] of [[li, 1440, 'LIFT!'], [pa, HX - 40, 'PAT!'], [st, HX - 300, 'STACK!']]) { const k = pop(t, w - .05, .35); if (k > 0) label(txt, x, 470, 58 * k, txt === 'STACK!' ? '#ffd23a' : '#ffffff', Math.min(1, k) * (1 - pr(t, w + .9, w + 1.2)), { rot: -6 }); }
  hud(t, { tr: ['v', 'x', 'x', '?'], trO: { hi: 3 } });
});

SS(LS(32) - .25, 'rocco: so short!', () => {
  const t = GT, t0 = LS(32) - .25, sh = W(32, /short/);
  const land = E.o3(pr(t, t0, t0 + .7));
  scene(t, [[t0, 1.9, HX + 40, 620], [LE(32) + .2, 2.1, HX + 40, 640]], { P: pal('day', 'sunset', .45) }, P => {
    stoneHouse(HX, GY, 1, t, { build: .9, roof: 0 });
    rocco(lerp(1800, HX + 120, land), lerp(150, GY - 238, land), .5, t, { dir: -1, fly: 1 - pr(t, t0 + .6, t0 + .8), mood: 'smug', laugh: t > sh, look: [.3, .8], noShadow: true });
    momo(HX - 270, GY, .62, t, { look: [1, -.8], mood: 'happy', arms: 'down', talk: 0 });
    bo(1420, GY, .8, t, { dir: -1, look: [-.5, -.6] });
  });
  const k = pop(t, sh - .05, .35); if (k > 0) label('SO SHORT!', 1440, 260, 90 * k, '#ffffff', Math.min(1, k), { rot: 6 });
  hud(t, { tr: ['v', 'x', 'x', '?'], trO: { hi: 3 } });
});

SS(LS(33) - .1, 'short and strong', () => {
  const t = GT, sg = W(33, /strong/);
  scene(t, [[LS(33) - .1, 3.6, HX - 250, 770], [LE(33) + .3, 3.4, HX - 240, 765]], { P: pal('day', 'sunset', .5) }, P => {
    stoneHouse(HX, GY, 1, t, { build: .9, roof: 0 });
    momo(HX - 270, GY, .62, t, { look: [1, -.4], mood: t > sg ? 'determined' : 'happy', arms: t > sg ? 'hip' : 'down', tilt: .06 });
  });
  const k = pop(t, sg - .05, .35); if (k > 0) label('STRONG.', 1380, 300, 100 * k, '#ffd23a', Math.min(1, k), { rot: -3 });
  hud(t, { tr: ['v', 'x', 'x', '?'], trO: { hi: 3 } });
});

SS(LS(34) - .1, 'done at sunset', () => {
  const t = GT, dn = W(34, /done/);
  scene(t, [[LS(34) - .1, 1.35, 1030, 620], [dn + .2, 1.15, 1000, 590], [LE(34) + .3, 1.1, 990, 580]], { P: pal('day', 'sunset', .6 + .4 * pr(t, LS(34), dn)), sy: lerp(260, 420, pr(t, LS(34), LE(34) + 1)) }, P => {
    stoneHouse(HX, GY, 1, t, { build: KS([[LS(34), .92], [dn - .2, 1]], t), roof: E.o3(pr(t, dn - .3, dn + .2)), lit: pr(t, dn + .2, dn + .7) });
    momo(HX - 300, GY, .62, t, { arms: t > dn ? 'up' : 'down', mood: 'happyEyes', bounce: t > dn ? 2.5 : 1 });
    bo(HX + 330, GY, .8, t, { dir: -1, mood: 'happy' });
    pip(HX + 430, GY - 90, .8, t, { dir: -1, fly: t > dn ? 1 : 0 });
    sparkles(HX, GY - 300, t, dn + .1, 300, 9, '#fff3c0');
  });
  hud(t, { tr: ['v', 'x', 'x', 'v'], trO: { hi: 3, vk: [0, 0, 0, pr(t, dn + .2, dn + .6)] } });
});

const TWX = 1650, TWY = nearHillY(1650) + 26;
SS(NIGHT, 'night: the storm came', () => {
  const t = GT, sc = W(35, /storm/), hw = W(35, /howled/);
  const nk = E.io(pr(t, NIGHT, sc + .3)), wind = pr(t, sc, hw + .4);
  scene(t, [[NIGHT, 1.1, 960, 580], [LE(35) + .2, 1.0, 1000, 540]], { P: pal('sunset', 'night', nk), sun: 1 - nk, sy: 420 + nk * 200, storm: pr(t, sc - .4, LE(35)), stormX: lerp(300, -500, pr(t, sc - .4, LE(35) + 1)), wind: wind * 1.2, towerO: { sway: wind * .5 } }, P => {
    stoneHouse(HX, GY, 1, t, { lit: 1, wet: pr(t, hw, hw + 1), faces: (x, y) => { circ(x - 12, y + 10, 10, '#2a1a2e', null, 0, .6); circ(x + 10, y + 12, 8, '#2a1a2e', null, 0, .6); } });
  });
  windFX(t, wind, true); rainFX(t, wind * .8, .45);
  const fl = Math.max(0, 1 - Math.abs(t - hw) * 4); if (fl > 0) post.flash('#dfe8ff', fl * .25);
  hud(t, { tr: ['v', 'x', 'x', 'v'], trA: 1 - pr(t, NIGHT, NIGHT + .5) });
});

SS(LS(36) - .1, 'rocco tower: swayed wobbled whoosh', () => {
  const t = GT, sw = W(36, /swayed/), wb = W(36, /wobbled/), wh = W(36, /whoosh/);
  const sway = .4 + .9 * pr(t, sw - .2, sw + .4) + 1.2 * pr(t, wb - .2, wb + .4), col = E.i3(pr(t, wh - .1, wh + .9));
  const [tx, ty] = towerTop(TWX, TWY, .6);
  scene(t, [[LS(36) - .1, 1.5, TWX - 60, 420], [wh - .2, 1.35, TWX - 40, 430], [wh + .6, 1.2, TWX + 200, 440]], { P: PAL.night, wind: 1.2, storm: 1, stormX: -500, towerO: { sway, collapse: col } }, P => {
    const off = Math.sin(t * 2.4 + 9 * .3) * sway * 120 * .81 * .6;
    rocco(tx + 8 + off + col * 900, ty + 4 - col * 200 + col * col * 500, .42, t, { dir: -1, mood: t > wb ? 'shock' : 'sad', fly: col > 0 ? 1 : 0, wet: 1, look: [.2, .6], noShadow: true, tilt: col * 3 });
  });
  windFX(t, 1, true); rainFX(t, 1, .45);
  const k = pop(t, wh, .3); if (k > 0) label('WHOOSH!', 1100, 260, 130 * k, '#cfe3ff', Math.min(1, k) * (1 - pr(t, wh + 1, wh + 1.3)), { rot: -6 });
  hud(t);
});

SS(LS(37) - .1, 'rocco: my tower!', () => {
  const t = GT;
  scene(t, [[LS(37) - .1, 3.2, 1300, 520], [LE(37) + .4, 3.4, 1320, 520]], { P: PAL.night, wind: 1, storm: 1, stormX: -500, towerO: { collapse: 1 } }, P => {
    rocco(1300 + Math.sin(t * 3) * 30, 600 + Math.sin(t * 2.2) * 20, .55, t, { dir: -1, mood: 'sad', fly: 1, wet: 1, look: [.9, .4], noShadow: true, tilt: Math.sin(t * 4) * .2 });
  });
  windFX(t, 1, true); rainFX(t, 1, .45);
  hud(t);
});

const FALL0 = W(38, /crashing/) - .2, FALL1 = LS(39) + .05;
SS(LS(38) - .1, 'crack! the branch (again)', () => {
  const t = GT, cr = W(38, /crack/);
  const fall = t < FALL0 ? 0 : E.i3(pr(t, FALL0, FALL1)) * .55 + pr(t, FALL0, FALL1) * .45;
  const crk = pr(t, cr, cr + .4) * Math.sin(t * 50) * (1 - pr(t, cr + .4, cr + .6));
  scene(t, [[LS(38) - .1, 1.15, 900, 520], [cr, 1.3, 700, 420], [FALL0, 1.25, 820, 460], [FALL1, 1.5, HX - 40, 560]], { P: PAL.night, wind: 1, storm: 1, stormX: -500, noBranch: t > cr, towerO: { collapse: 1, stub: true } }, P => {
    stoneHouse(HX, GY, 1, t, { lit: 1, wet: 1 });
    if (t > cr) fallBranch(fall, crk);
  });
  windFX(t, 1, true); rainFX(t, 1, .45);
  const fl = Math.max(0, 1 - Math.abs(t - cr) * 3);
  if (fl > 0) { X.save(); X.globalAlpha *= fl; bolt(800, -40, 460, 1); X.restore(); post.flash('#ffffff', fl * .5); }
  const ck = pop(t, cr - .02, .3); if (ck > 0) label('CRACK!', 560, 200, 120 * ck, '#fff3a0', Math.min(1, ck) * (1 - pr(t, cr + .8, cr + 1.1)), { rot: -8 });
  hud(t);
}, { sc0: LS(38) - .1, sc1: FALL1 });

SS(FALL1, 'bonk!', () => {
  const t = GT, bk = FALL1 + .02, rf = W(39, /roof/);
  const b = pr(t, bk, bk + 1.4);
  scene(t, [[FALL1, 1.5, HX - 40, 560], [bk + .6, 1.3, HX - 100, 540], [LE(39), 1.15, 980, 560]], { P: PAL.night, wind: .8, storm: 1, stormX: -500, noBranch: true, towerO: { collapse: 1, stub: true } }, P => {
    stoneHouse(HX, GY, 1, t, { lit: 1, wet: 1 });
    if (b < 1) { X.save(); X.translate(lerp(HX - 20, -300, E.o3(b)) - (HX - 20 - 520) * 0, 0); X.restore(); const px = lerp(HX - 20, -300, E.o3(b)), py = GY - 400 - Math.sin(b * Math.PI) * 360 + b * b * 400; X.save(); X.translate(px, py); X.rotate(.5 - b * 6); X.strokeStyle = BRP.trunk; X.lineCap = 'round'; X.lineWidth = 34; X.beginPath(); X.moveTo(-220, 50); X.quadraticCurveTo(40, -40, 260, -10); X.stroke(); X.lineWidth = 16; X.beginPath(); X.moveTo(120, -10); X.quadraticCurveTo(180, -70, 220, -100); X.stroke(); leafBall(240, -40, 95, BRP, 31); leafBall(180, -110, 70, BRP, 32); X.restore(); }
    const rg = E.o3(pr(t, rf - .1, rf + .3)) * (1 - pr(t, LE(39) + .3, LE(39) + .8));
    if (rg > 0) { X.save(); X.globalAlpha *= rg; X.beginPath(); X.ellipse(HX, GY - 230, 312, 132, 0, Math.PI, TAU); X.strokeStyle = '#ffd23a'; X.lineWidth = 12; X.shadowColor = '#ffd23a'; X.shadowBlur = 24 * R.res; X.stroke(); X.restore(); }
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .5, k = pr(t, bk, bk + .6); if (k > 0 && k < 1) sparkle(HX + Math.cos(a) * 200 * (.6 + k), GY - 330 + Math.sin(a) * 120 * (.6 + k), 1, 1 - k, '#fff3a0'); }
  });
  rainFX(t, .8, .4);
  const k = pop(t, bk, .3); if (k > 0) label('BONK!', 960, 260, 160 * k, '#ffd23a', Math.min(1, k) * (1 - pr(t, bk + 1.3, bk + 1.7)), { rot: 6 });
  hud(t);
});

function insideCast(t, o = {}) {
  const sv = o.shiver ? Math.sin(t * 40) * 2 : 0;
  shell(960 - 360 + sv, GY + 6, .55, t, { look: [.6, 0], mood: o.mood });
  bo(960 + 330 + sv, GY, .7, t, { dir: -1, look: o.look || [-.6, -.3], mood: o.mood });
  pip(960 + 160 + sv, GY - 330, .7, t, { dir: -1, look: o.look || [-.6, -.2] });
}
const CRK = [1338, 688], DOOR = [771, GY];
SS(LS(40) - .1, 'the wind found a crack', () => {
  const t = GT, cr = W(40, /crack/);
  const draft = pr(t, LS(40), cr);
  X.save(); camMove(t, [[LS(40) - .1, 1.3, 960, 620], [cr, 1.9, 1240, 640], [LE(40) + .2, 2.0, 1250, 650]]);
  interior(t, { draft, crack: 1, door: 1 });
  insideCast(t, { shiver: draft > .5, look: [.8, -.4] });
  momo(1180, GY, .55, t, { mood: t > cr ? 'shock' : 'happy', look: [.8, -.8], arms: 'hug' });
  X.restore();
  const k = pop(t, cr - .05, .3); if (k > 0) label('CRACK!', 1500, 260, 100 * k, '#cfe3ff', Math.min(1, k), { rot: 6 });
  hud(t);
});

SS(LS(41) - .1, 'quick! my old grass', () => {
  const t = GT, gr = W(41, /grass/);
  const plug = E.back(pr(t, gr + .1, gr + .6)), draft = 1 - pr(t, gr + .2, gr + .6);
  X.save(); camMove(t, [[LS(41) - .1, 2.2, 1220, 690], [LE(41) + .3, 2.5, 1270, 690]]);
  interior(t, { draft, crack: 1, plug, door: 1 });
  const reach = E.io(pr(t, LS(41), gr + .2));
  momo(lerp(1060, 1250, reach), GY, .55, t, { mood: 'determined', look: [.8, -.8], arms: 'up', bounce: 2, holding: (hx, hy) => { if (plug < .3) { X.save(); X.translate(hx, hy - 20); ICON.grass(0, 0, 1.2); X.restore(); } } });
  X.save(); X.translate(1030, GY); for (let i = 0; i < 3 - Math.floor(reach * 3); i++) { X.save(); X.translate(i * 30 - 30, -6); X.rotate(i * .3 - .3); ICON.grass(0, -10, .9); X.restore(); } X.restore();
  X.restore();
  const k = pop(t, gr + .3, .3); if (k > 0) label('PLUGGED!', 1500, 300, 84 * k, '#8fdc5a', Math.min(1, k), { rot: -5 });
  hud(t, { tr: ['v', 'x', 'x', 'v'], trO: { hi: 1 } });
});

SS(LS(42) - .1, 'and my old sticks!', () => {
  const t = GT, sk = W(42, /sticks/);
  const bar = pr(t, sk + .05, sk + .6), rattle = 1 - bar;
  X.save(); camMove(t, [[LS(42) - .1, 2.2, 820, 690], [LE(42) + .3, 2.4, 790, 700]]);
  interior(t, { crack: 1, plug: 1, door: 1, rattle, bar });
  momo(880, GY, .55, t, { dir: -1, mood: 'determined', look: [1, -.4], arms: bar > 0 ? 'out' : 'up', bounce: 2, holding: (hx, hy) => { if (bar <= 0) { X.save(); X.translate(hx, hy - 10); ICON.sticks(0, 0, 1); X.restore(); } } });
  bo(1000, GY, .7, t, { dir: -1, carry: false, look: [.8, -.2], mood: 'happy' });
  X.restore();
  const k = pop(t, sk + .4, .3); if (k > 0) label('LOCKED!', 500, 300, 84 * k, '#e0a35a', Math.min(1, k), { rot: 5 });
  hud(t, { tr: ['v', 'x', 'x', 'v'], trO: { hi: 2 } });
});

SS(LS(43) - .1, 'every house that fell', () => {
  const t = GT, fe = W(43, /fell/), sd = W(43, /stood/);
  X.save(); camMove(t, [[LS(43) - .1, 1.6, 1000, 640], [LE(43) + .5, 1.3, 960, 610]]);
  interior(t, { crack: 1, plug: 1, door: 1, bar: 1 });
  insideCast(t, { mood: 'happy' });
  momo(1060, GY, .55, t, { mood: 'happyEyes', arms: 'up', bounce: 2 });
  sparkles(CRK[0], CRK[1], t, fe - .2, 90, 6, '#d9ffb0'); sparkles(DOOR[0] - 60, DOOR[1] - 120, t, fe, 110, 6, '#ffe0a0');
  X.restore();
  const tk = pr(t, fe - .1, sd + .4);
  hud(t, { tr: ['v', tk > .3 ? 'v' : 'x', tk > .7 ? 'v' : 'x', 'v'], trO: { hi: tk > .7 ? 2 : 1, vk: [0, pr(tk, .3, .55), pr(tk, .7, .95), 1] } });
});

SS(LS(44) - .1, 'knock knock: someone outside', () => {
  const t = GT, k1 = W(44, /knock/, 0), k2 = W(44, /knock/, 1);
  const rattle = [k1, k2].reduce((a, k) => a + Math.max(0, 1 - Math.abs(t - k - .05) * 8), 0);
  X.save(); camMove(t, [[LS(44) - .1, 1.8, 880, 660], [LE(44) + .3, 2.0, 840, 670]]);
  interior(t, { crack: 1, plug: 1, door: 1, bar: 1, rattle });
  insideCast(t, { look: [-1, -.2] });
  momo(980, GY, .55, t, { dir: -1, mood: 'shock', look: [1, -.3], arms: 'down' });
  X.restore();
  for (const k of [k1, k2]) { const e = pr(t, k, k + .35); if (e > 0 && e < 1) label('KNOCK', 600, 360 - e * 30, 60, '#ffffff', 1 - e, { rot: -10 }); }
  hud(t);
});

SS(LS(45) - .15, 'rocco at the door', () => {
  const t = GT, me = W(45, /me/);
  scene(t, [[LS(45) - .15, 2.6, HX - 180, 740], [LE(45) + .5, 2.9, HX - 170, 745]], { P: PAL.night, wind: .5, noBranch: true, towerO: { collapse: 1, stub: true } }, P => {
    stoneHouse(HX, GY, 1, t, { lit: 1, wet: 1 });
    bunny(HX - 420, GY, .42, t, { wet: 1, look: [.6, -.3], c: '#f2e2cc', mood: 'sad', droop: true });
    hedgehog(HX - 500, GY, .5, t, {});
    rocco(HX - 230 + Math.sin(t * 40) * 1.5, GY, .55, t, { mood: 'sad', wet: 1, droop: true, look: [.8, -.2] });
  });
  rainFX(t, .7, .3);
  hud(t);
});

SS(LS(46) - .1, 'come in, rocco!', () => {
  const t = GT, ci = W(46, /come/), ev = W(46, /everyone/);
  const op = E.o3(pr(t, ci - .3, ci + .2));
  scene(t, [[LS(46) - .1, 2.4, HX - 140, 740], [LE(46) + .2, 2.1, HX - 180, 730]], { P: PAL.night, wind: .4, noBranch: true, towerO: { collapse: 1, stub: true } }, P => {
    stoneHouse(HX, GY, 1, t, { lit: 1, wet: 1 });
    if (op > 0) { X.save(); X.beginPath(); X.ellipse(HX - 10, GY - 2, 50, 78, 0, Math.PI, TAU); X.lineTo(HX + 40, GY); X.lineTo(HX - 60, GY); X.fillStyle = '#ffcf7a'; X.globalAlpha *= op; X.fill(); X.restore(); glow(HX - 10, GY - 60, 260, 180, '#ffc45a', .6 * op); }
    if (op > .3) momo(HX - 10, GY, .5, t, { dir: -1, arms: 'out', mood: 'happyEyes', look: [1, 0] });
    bunny(HX - 420, GY, .42, t, { wet: 1, look: [.6, -.3], c: '#f2e2cc', hop: t > ev ? 1 : 0 });
    hedgehog(HX - 500, GY, .5, t, { hop: t > ev ? 1 : 0 });
    rocco(HX - 230, GY, .55, t, { mood: t > ev ? 'happy' : 'sad', wet: 1, droop: t < ev, look: [.8, -.2], hop: t > ev + .2 });
  });
  rainFX(t, .5, .3);
  const k = pop(t, ev - .05, .35); if (k > 0) label('ROOM FOR EVERYONE!', 960, 230, 80 * k, '#ffd23a', Math.min(1, k), { rot: -3 });
  hud(t);
});

SS(LS(47) - .1, 'warm dry and safe', () => {
  const t = GT, wa = W(47, /warm/), dr = W(47, /dry/), sf = W(47, /safe/);
  X.save(); camMove(t, [[LS(47) - .1, 1.25, 960, 620], [LE(47) + .6, 1.35, 960, 640]]);
  interior(t, { crack: 1, plug: 1, door: 1, bar: 1 });
  insideCast(t, { mood: 'happy' });
  momo(960 - 210, GY, .55, t, { mood: "happyEyes", look: [.6, 0] });
  rocco(960 - 40, GY, .45, t, { dir: 1, mood: 'happy', look: [-.6, -.2], blink: pr(t, sf, sf + .5) > 0 ? 1 : undefined });
  bunny(960 + 90, GY, .4, t, { c: "#f2e2cc", look: [-.6, -.3] }); hedgehog(960 + 470, GY, .5, t, { dir: -1 });
  X.restore();
  for (const [w, txt, x, c] of [[wa, 'WARM', 520, '#ffb45a'], [dr, 'DRY', 960, '#9fd0ff'], [sf, 'SAFE', 1400, '#8fdc5a']]) { const k = pop(t, w - .05, .35); if (k > 0) label(txt, x, 150, 72 * k, c, Math.min(1, k)); }
  X.save(); X.globalAlpha *= .5; rainFX(t, .4, .3); X.restore();
  hud(t);
});

SS(LS(48) - .3, 'morning: tower gone, house strong', () => {
  const t = GT, go = W(48, /gone/), sg = W(48, /strong/);
  const dk = E.io(pr(t, LS(48) - .3, W(48, /morning/) + .6));
  scene(t, [[LS(48) - .3, 1.0, 1100, 520], [go, 1.5, TWX - 40, 600], [go + .6, 1.5, TWX - 40, 600], [sg - .4, 1.25, HX - 40, 600], [LE(48) + .3, 1.25, HX - 60, 610]], { P: pal('night', 'dawn', dk), sun: dk, sy: lerp(700, 230, dk), sx: 1500, noBranch: true, mud: .8, towerO: { collapse: 1, stub: true } }, P => {
    stoneHouse(HX, GY, 1, t, { lit: 1 - dk * .7 });
    X.save(); X.translate(560, GY + 20); X.rotate(.1); X.strokeStyle = PAL.dawn.trunk; X.lineCap = 'round'; X.lineWidth = 30; X.beginPath(); X.moveTo(-200, 0); X.quadraticCurveTo(0, -40, 220, -10); X.stroke(); leafBall(220, -40, 70, PAL.dawn, 31); X.restore();
    for (let i = 0; i < 10; i++) { const r = rng(i + 400); X.save(); X.translate(TWX - 260 + r() * 520, nearHillY(TWX) + 20 + r() * 80); X.rotate(r() * 3); rr(-34, -6, 68, 12, 5, '#8a5e34'); X.restore(); }
    const out = E.o3(pr(t, sg - .4, sg + .8));
    if (out > 0) { momo(HX - 140 - out * 200, GY, .62, t, { mood: 'happyEyes', arms: 'up' }); bunny(HX + 100 + out * 220, GY, .62, t, { dir: -1, hop: 1 }); }
  });
  const gk = pop(t, go - .05, .4); if (gk > 0) label('GONE!', TWX - 300, 260, 90 * gk, '#ffffff', Math.min(1, gk) * (1 - pr(t, sg - .6, sg - .3)), { rot: -4 });
  const sk = pop(t, sg - .05, .4); if (sk > 0) label('STILL STANDING!', 960, 220, 90 * sk, '#ffd23a', Math.min(1, sk), { rot: 3 });
  hud(t);
});

SS(LS(49) - .15, 'rocco: will you help me build one?', () => {
  const t = GT;
  scene(t, [[LS(49) - .15, 2.6, HX - 330, 740], [LE(49) + .3, 2.8, HX - 330, 745]], { P: PAL.dawn, noBranch: true, towerO: { collapse: 1, stub: true } }, P => {
    stoneHouse(HX + 140, GY, .9, t, { lit: .3 });
    momo(HX - 430, GY, .62, t, { look: [1, 0], mood: 'happy', arms: 'down', talk: 0 });
    rocco(HX - 230, GY, .55, t, { dir: -1, mood: 'sad', look: [.6, .2], blink: 0 });
  });
  hud(t);
});

SS(LS(50) - .1, 'easy peasy: together', () => {
  const t = GT, ez = W(50, /easy/), tg = W(50, /together/);
  scene(t, [[LS(50) - .1, 3.0, HX - 360, 760], [tg - .3, 1.5, 960, 640], [LE(50) + .3, 1.4, 980, 630]], { P: PAL.dawn, noBranch: true, towerO: { collapse: 1, stub: true } }, P => {
    stoneHouse(HX + 140, GY, .9, t, { lit: .3 });
    shell(520, GY + 10, .7, t, { look: [.6, -.2] });
    momo(HX - 430, GY, .62, t, { mood: 'happyEyes', arms: t > tg ? 'up' : 'out', look: [.5, -.1], bounce: 2 });
    rocco(HX - 230, GY, .55, t, { dir: -1, mood: 'happy', look: [.6, -.1], hop: t > tg });
    bo(1240, GY, .78, t, { dir: -1, mood: 'happy' }); pip(1120, GY - 260, .78, t, { dir: -1, fly: 1 });
    bunny(1380, GY, .4, t, { dir: -1, c: '#f2e2cc', hop: t > tg ? 1 : 0 }); hedgehog(1480, GY, .45, t, { dir: -1, hop: t > tg ? 1 : 0 });
    if (t > tg) for (let i = 0; i < 9; i++) { const r = rng(i + 500), p = clamp((t - tg - r() * .5) / 2); if (p <= 0) continue; X.save(); X.globalAlpha *= Math.sin(p * Math.PI); X.translate(600 + r() * 900, GY - 200 - p * 300); X.scale(.6 + r() * .4, .6 + r() * .4); X.fillStyle = '#ff6b8a'; X.beginPath(); X.moveTo(0, 12); X.bezierCurveTo(-30, -10, -16, -34, 0, -18); X.bezierCurveTo(16, -34, 30, -10, 0, 12); X.fill(); X.restore(); }
  });
  const ek = pop(t, ez - .05, .4); if (ek > 0) label('EASY PEASY!', 960, 200, 110 * ek, '#ffd23a', Math.min(1, ek) * (1 - pr(t, tg - .4, tg - .1)), { rot: -4 });
  const tk = pop(t, tg - .05, .4); if (tk > 0) label('TOGETHER!', 960, 200, 120 * tk, '#ff8a5c', Math.min(1, tk), { rot: 3 });
  hud(t);
});

SS(LS(51) - .1, 'the end', () => {
  const t = GT, en = LS(51) - .1;
  scene(t, [[en, 1.4, 980, 640], [END, 1.0, 960, 540]], { P: PAL.dawn, noBranch: true, towerO: { collapse: 1, stub: true } }, P => {
    stoneHouse(HX + 140, GY, .9, t, { lit: .3 });
    momo(HX - 430, GY, .62, t, { mood: 'happyEyes', arms: 'wave' });
    rocco(HX - 230, GY, .55, t, { dir: -1, mood: 'happy', wingUp: true });
    bo(1240, GY, .78, t, { dir: -1 }); pip(1120, GY - 260, .78, t, { dir: -1, fly: 1 });
    shell(520, GY + 10, .7, t, {});
  });
  const k = E.o3(pr(t, en + .3, en + .9));
  if (k > 0) {
    X.save(); X.globalAlpha *= k; rect(0, 0, SW, SH, 'rgba(255,207,74,.88)'); X.restore();
    label('The End', 960, 400, 190 * E.back(pr(t, en + .3, en + .8)), '#ffffff', k, { rot: -3 });
    tracker(t, ['v', 'v', 'v', 'v'], k, { x: 960 - 202, y: 560 });
    X.save(); X.globalAlpha *= pr(t, en + .9, en + 1.3); gl('Tiny House vs Big Storm', { f: 'fr6', s: 44, x: 960, y: 760, c: '#2a1a2e' }); X.restore();
  }
  if (k < 1) hud(t);
});

(function sfx() {
  cue(.2, 'thunder', .5); cue(W(0, /giant/), 'crack', .8); cue(W(0, /giant/) + .02, 'thunder', .7); cue(W(0, /crashing/), 'whoosh', .5, 1.2);
  cue(FRZ, 'glitch', .6, .3); cue(LS(2) - .1, 'whoosh', .6, 1.2); cue(W(2, /three/) - .25, 'pop', .6); cue(W(2, /three/) + .05, 'chime', .4);
  cue(W(3, /momo/) - .05, 'chime', .45); cue(W(3, /tiny/), 'pop', .4); cue(W(3, /big/), 'chime', .45);
  cue(W(4, /coziest/), 'chime', .35);
  cue(LS(5) - .35, 'whoosh', .45, .9); cue(LS(5) + .5, 'impact', .3); cue(W(5, /ha/), 'pop', .4); cue(W(5, /tower/), 'whoosh', .35);
  cue(W(6, /tallest/), 'chime', .4);
  cue(W(7, /three/), 'pop', .45); cue(W(7, /storm/), 'thunder', .35); cue(W(7, /round/), 'pop', .4); cue(W(7, /low/), 'pop', .4);
  cue(W(8, /tall/), 'pop', .5); cue(W(8, /easy/), 'chime', .45);
  cue(T_CARD + .05, 'pop', .5); cue(T_CARD + .35, 'impact', .35); cue(T_CARD + .65, 'thunder', .35);
  cue(LS(9) - .3, 'rustle', .3); cue(W(10, /myself/), 'pop', .4); cue(LE(10) + .2, 'whoosh', .2);
  for (const d of [D1, D2, D3]) { cue(d + .05, 'whoosh', .45); cue(d + .1, 'impact', .35); cue(d + .45, 'pop', .45); cue(d + .7, 'pop', .35); }
  cue(W(11, /grass/), 'pop', .4); for (let i = 0; i < 4; i++) cue(LS(11) + .3 + i * .5, 'rustle', .4);
  cue(G_TW, 'rustle', .6); cue(G_TI, 'pop', .5); cue(G_ST, 'rustle', .6); cue(G_H1, 'chime', .3); cue(G_H2, 'chime', .4);
  cue(W(12, /ta/), 'chime', .5); cue(W(12, /almost/), 'pop', .3);
  cue(W(13, /breeze/), 'whoosh', .2); cue(BLOW + .15, 'whoosh', .7, 1.4); cue(BLOW + .35, 'rustle', .6);
  cue(W(15, /ha/), 'pop', .4); cue(W(15, /sneeze/), 'whoosh', .3); cue(LS(15) + .2, 'buzz', .4);
  cue(W(16, /again/), 'chime', .35);
  cue(W(17, /sticks/), 'pop', .45); for (let i = 0; i < 3; i++) cue(W(17, /bang/, i), 'knock', .7); cue(W(17, /taller/), 'chime', .35);
  cue(W(18, /knock/), 'knock', .6);
  cue(W(19, /drip/, 0), 'drip', .7); cue(W(19, /drip/, 1), 'drip', .7);
  cue(W(20, /splat/), 'splat', .8); hit(W(20, /splat/) + .02, .5, { sfx: false });
  cue(W(21, /ha/), 'pop', .35); cue(LS(21) + .2, 'buzz', .45);
  cue(W(24, /grandpa/), 'rustle', .4); cue(W(25, /slides/), 'whoosh', .5, 1);
  cue(LS(26) - .05, 'chime', .6);
  cue(W(28, /never/), 'pop', .4); cue(W(28, /carry/), 'impact', .25); cue(W(29, /clay/), 'pop', .4); cue(W(29, /river/), 'whoosh', .3);
  cue(W(30, /stones/), 'pop', .45); cue(W(30, /clay/), 'pop', .45); cue(W(30, /bark/), 'pop', .45);
  cue(W(31, /lifted/), 'knock', .45); cue(W(31, /patted/), 'splat', .3); cue(W(31, /stacked/), 'knock', .5);
  cue(LS(32) - .25, 'whoosh', .4); cue(W(32, /short/), 'pop', .4); cue(W(33, /strong/), 'chime', .4);
  cue(W(34, /done/) - .2, 'impact', .4); cue(W(34, /done/) + .1, 'chime', .5);
  cue(W(35, /storm/), 'thunder', .6); cue(W(35, /howled/), 'whoosh', .5, 1.6);
  cue(W(36, /swayed/), 'whoosh', .4, .8); cue(W(36, /wobbled/), 'rustle', .5); cue(W(36, /whoosh/), 'whoosh', .8, 1.4); cue(W(36, /whoosh/) + .3, 'crack', .4);
  cue(W(38, /crack/) - .02, 'crack', .9); cue(W(38, /crack/), 'thunder', .8); hit(W(38, /crack/), .6, { sfx: false }); cue(FALL0, 'whoosh', .4, 1.6);
  cue(FALL1 + .02, 'bonk', .9); hit(FALL1 + .02, .9, { sfx: false });
  cue(W(40, /crack/), 'whoosh', .5, 1);
  cue(W(41, /grass/) + .2, 'rustle', .7); cue(W(41, /grass/) + .35, 'pop', .5);
  cue(W(42, /sticks/) + .2, 'knock', .7); cue(W(42, /sticks/) + .45, 'knock', .7);
  cue(W(43, /fell/), 'chime', .45); cue(W(43, /stood/), 'chime', .55);
  cue(W(44, /knock/, 0), 'knock', .8); cue(W(44, /knock/, 1), 'knock', .8);
  cue(W(46, /come/) - .2, 'chime', .35); cue(W(46, /everyone/), 'pop', .45);
  for (const re of [/warm/, /dry/, /safe/]) cue(W(47, re), 'pop', .4);
  cue(W(48, /gone/), 'pop', .35); cue(W(48, /strong/), 'chime', .45);
  cue(W(50, /easy/), 'chime', .45); cue(W(50, /together/), 'chime', .55);
  cue(LS(51) + .2, 'pop', .5); cue(LS(51) + .4, 'chime', .5);
})();
