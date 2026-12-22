'use strict';
const W = (k, re, n) => WF(k, re, n);
const FRZ = LE(3) + .12;
const MX0 = 1000, BOX = 850, HOPX = 1440, ROCX = 1600, ROCY = GY - 252;
const GF = z => GY - 340 / z;
const CARD = LE(13) + .3;
function seg(t, pts) { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], E.io(pr(t, pts[i - 1][0], pts[i][0]))); return pts[pts.length - 1][1]; }
function UM(t) {
  return seg(t, [[0, -3.5], [LE(0), -3.0], [LE(3), -2.85], [LS(4), -2.7], [LE(7), -2.05], [LE(8), -1.55], [LS(13), -1.55], [W(13, /bite/), -.2], [W(13, /bright/), 2.6], [LE(13), 4.3]]);
}
function moonBadge(t, u, a = 1) {
  if (a <= 0) return;
  const red = redK(u);
  const txt = Math.abs(u) > UMB + 1.05 ? (u > 0 ? 'MOON IS BACK!' : 'FULL MOON') : Math.abs(u) < 1.7 ? 'MOON: GONE?!' : 'MOON: BITTEN!';
  const hot = Math.abs(u) < UMB + 1.05 && u < 1.7 ? 1 : 0;
  const w = tw(txt, 'fr7', 34) + 130;
  X.save(); X.globalAlpha *= a; X.translate((SW - w) / 2 + (hot ? Math.sin(t * 26) * 2 : 0), 200);
  rr(0, 0, w, 84, 42, mixC('#1e2550', '#7a2236', red * .8), '#ffffff', 5);
  drawMoon(56, 42, 26, u, { halo: .4 });
  gl(txt, { f: 'fr7', s: 34, x: 100 + (w - 130) / 2, y: 42, c: '#ffffff' });
  X.restore();
}
function caption(k, t, a = 1) {
  const L = VO[k]; if (!L || a <= 0) return;
  const f = 'fr6', s = 58, sp = tw(' ', f, s), maxW = 820, cx = SW / 2;
  const ws = L.words.map(w => ({ w, str: w.w, wd: tw(w.w, f, s) }));
  const lines = [[]]; let cur = 0;
  for (const q of ws) { if (cur + q.wd > maxW && lines[lines.length - 1].length) { lines.push([]); cur = 0; } lines[lines.length - 1].push(q); cur += q.wd + sp; }
  const y0 = 1400 - (lines.length - 1) * s * 1.18;
  X.save(); X.globalAlpha *= a;
  if (SPKNAME[L.spk]) { const [nm, c] = SPKNAME[L.spk], w = tw(nm, 'fr7', 30) + 40; rr(cx - w / 2, y0 - 84, w, 46, 23, c); gl(nm, { f: 'fr7', s: 30, x: cx, y: y0 - 61, c: '#ffffff' }); }
  lines.forEach((ln, li) => {
    const tot = ln.reduce((q, w) => q + w.wd, 0) + sp * (ln.length - 1);
    let x = cx - tot / 2; const yy = y0 + li * s * 1.18;
    for (const q of ln) {
      const ts = q.w.start - .08, e = E.back(pr(t, ts, ts + .28));
      if (t >= ts) {
        const key = q.str.toLowerCase().replace(/[^a-z]/g, ''), c = KEYC[key] || '#fffaf0';
        gl(q.str, { f, s, x: x + q.wd / 2, y: yy + (1 - Math.min(1, e)) * 14, c, a: Math.min(1, pr(t, ts, ts + .12) * 1.2), sx: .8 + .2 * e, sy: .8 + .2 * e, stroke: 10, sc: '#231a2a' });
      }
      x += q.wd + sp;
    }
  });
  X.restore();
}
function hud(t, o = {}) {
  if (o.badge !== false && t < CARD) moonBadge(t, UM(t), Math.min(1, pr(t, .5, .9)));
  caps(t);
}
function fe(t, K, o, fn) { return fest(t, K, Object.assign({ u: UM(t) }, o), fn); }
function rocHold(x, y, s, t, o = {}) { rocco(x, y, s, t, o); if (o.pearl) pearl(x + (o.dir ?? 1) * -40 * s, y - 250 * s + Math.sin(t * 3) * 4, 26 * s, t, {}); }
function hop(x, y, s, t, o = {}) { bunny(x, y, s, t, Object.assign({ c: '#c9b6d8', spk: 'R', flower: 1 }, o)); }
function mMomo(x, y, s, t, o = {}) { momo(x, y, s, t, Object.assign({ holding: o.mag ? (hx, hy) => magnifier(hx + 8, hy - 34, .55, o.mag) : null }, o)); }
function cheeseFace(x, y, r, o = {}) {
  const bite = o.bite ?? 1;
  X.save(); X.translate(x, y);
  X.save();
  if (bite > 0) { X.beginPath(); X.rect(-4000, -4000, 8000, 8000); BITE.forEach(([a, b], i) => { i ? X.lineTo(r * .95 + a * r * .55 * bite, -r * .2 + b * r * .55 * bite) : X.moveTo(r * .95 + a * r * .55 * bite, -r * .2 + b * r * .55 * bite); }); X.closePath(); X.clip('evenodd'); }
  X.beginPath(); X.arc(0, 0, r, 0, TAU); const g = X.createRadialGradient(-r * .3, -r * .3, r * .1, 0, 0, r); g.addColorStop(0, '#ffe27a'); g.addColorStop(1, '#e8a830'); X.fillStyle = g; X.fill(); X.lineWidth = r * .05; X.strokeStyle = '#a8681a'; X.stroke();
  for (const [hx, hy, hr] of [[-.4, -.3, .14], [.1, .35, .1], [-.2, .4, .08], [.3, -.45, .09], [-.55, .15, .07], [.05, -.05, .06]]) circ(hx * r, hy * r, hr * r, '#c98a26');
  X.restore();
  X.restore();
}
function earthG(x, y, r) {
  X.save(); X.translate(x, y);
  X.beginPath(); X.arc(0, 0, r, 0, TAU); const g = X.createRadialGradient(-r * .3, -r * .3, r * .1, 0, 0, r); g.addColorStop(0, '#6ac0ff'); g.addColorStop(1, '#1f5fb8'); X.fillStyle = g; X.fill();
  X.save(); X.clip(); X.fillStyle = '#5ac86a'; for (const [a, b, c, d] of [[-.3, -.2, .35, .25], [.35, .25, .3, .35], [-.1, .5, .25, .15], [.2, -.55, .2, .12]]) { X.beginPath(); X.ellipse(a * r, b * r, c * r, d * r, .4, 0, TAU); X.fill(); } X.restore();
  X.lineWidth = 5; X.strokeStyle = '#0f2a5a'; X.stroke();
  X.restore();
}
function popLabel(t, t0, s, x, y, sz, c, o = {}) { const k = pop(t, t0, .35); if (k > 0) label(s, x, y, sz * k, c, Math.min(1, k) * (o.out ? 1 - pr(t, o.out, o.out + .2) : 1), o); }
function stars(seed, n) { const r = rng(seed); X.save(); X.fillStyle = '#fff'; for (let i = 0; i < n; i++) { X.globalAlpha = .3 + .6 * r(); X.fillRect(r() * SW, r() * SH, 3, 3); } X.restore(); }
const CA = { x: 540, y: 540, r: 210 }, CB = { x: 540, y: 1060, r: 210 };
function vcompare(t, o = {}) {
  bg('#191433'); stars(3, 50);
  for (const c of [CA, CB]) { circ(c.x, c.y, c.r + 40, '#241d48'); circ(c.x, c.y, c.r + 40, null, '#3a3070', 6); }
  cheeseFace(CA.x, CA.y, CA.r, { bite: 1 });
  drawMoon(CB.x, CB.y, CB.r, -2.55, { halo: .4 });
  if (o.bumpy > 0) { const r = CA.r; X.save(); X.globalAlpha *= o.bumpy; X.strokeStyle = '#ff5a4a'; X.lineWidth = 10; X.lineCap = 'round'; X.lineJoin = 'round'; X.beginPath(); for (let i = 0; i <= 24; i++) { const [a, b] = BITE[(i + 30) % 48]; const x = CA.x + r * .95 + a * r * .55, y = CA.y - r * .2 + b * r * .55; if (Math.hypot(x - CA.x, y - CA.y) > r + 2) continue; X.lineTo(x, y); } X.stroke(); X.restore(); }
  if (o.smooth > 0) { const r = CB.r, R2 = UMB * r, ux = CB.x - 2.55 * r, uy = CB.y - 2.55 * r * .12; X.save(); X.beginPath(); X.arc(CB.x, CB.y, r + 2, 0, TAU); X.clip(); X.beginPath(); X.arc(ux, uy, R2, -.6, .6 * (2 * o.smooth - 1)); X.strokeStyle = '#ffd23a'; X.lineWidth = 10; X.shadowColor = '#ffd23a'; X.shadowBlur = 16 * R.res; X.stroke(); X.restore(); }
}

SS(0, 'hook: something bites the moon', () => {
  const t = GT, bi = W(0, /bite/);
  fe(t, [[0, 4.2, MOON.x, MOON.y + 40], [bi + .2, 3.4, MOON.x, MOON.y + 60], [LE(0) + .05, 1.5, 1250, GF(1.5)]], { crit: true }, P => {
    hop(HOPX, GY + 10, .55, t, { look: [.2, -1], talk: 0 });
    mMomo(MX0, GY, .6, t, { look: [.4, -1], mood: 'happy', crumbs: 1, talk: 0 });
    bo(BOX, GY + 18, .55, t, { look: [.4, -1], talk: 0 });
    crowd(t, { look: -1 });
    rocHold(ROCX, ROCY, .5, t, { dir: -1, look: [.2, -1], talk: 0, noShadow: true });
  });
  popLabel(t, bi, 'CHOMP?!', 540, 1080, 120, '#ffd23a', { rot: -6, out: LE(0) - .3 });
  hud(t);
});
SS(LS(1) - .15, 'rocco: somebody is eating the moon', () => {
  const t = GT;
  fe(t, [[LS(1) - .15, 3.2, ROCX - 30, ROCY - 40], [LE(1) + .1, 3.5, ROCX - 30, ROCY - 50]], {}, P => {
    stall(t, P);
    rocHold(ROCX, ROCY, .5, t, { dir: -1, mood: 'shock', wingUp: true, look: [-.6, -1], noShadow: true });
  });
  drawMoon(220, 480, 90, UM(t));
  hud(t);
});
SS(LS(2) - .1, 'everyone turns to look at momo', () => {
  const t = GT, tu = W(2, /turned/), mo = W(2, /momo/);
  const sw = E.io(pr(t, tu - .1, tu + .35));
  fe(t, [[LS(2) - .1, 1.5, 1220, GF(1.5)], [tu, 1.55, 1150, GF(1.55)], [mo - .1, 2.8, MX0 + 20, GF(2.8)], [LE(2) + .2, 3.2, MX0 + 20, GF(3.2)]], {}, P => {
    hop(HOPX, GY + 10, .55, t, { dir: -1, look: [lerp(.2, .8, sw), lerp(-1, 0, sw)], talk: 0 });
    bo(BOX, GY + 18, .55, t, { dir: 1, look: [.6, lerp(-1, 0, sw)], talk: 0 });
    crowd(t, { look: lerp(-1, 0, sw), face: sw > .5 ? MX0 : null });
    mMomo(MX0, GY, .6, t, { look: [.2, -1], mood: t > mo ? 'shock' : 'happy', crumbs: 1, talk: 0 });
  });
  if (sw > 0 && sw < 1) post.hblur(40 * Math.sin(sw * Math.PI));
  hud(t);
});
SS(LS(3) - .1, 'momo: it was not me', () => {
  const t = GT, tf = Math.min(t, FRZ);
  fe(tf, [[LS(3) - .1, 3.8, MX0 + 20, GF(3.8)], [FRZ, 4.4, MX0 + 30, GF(4.4)]], {}, P => {
    mMomo(MX0, GY, .6, tf, { look: [-.2, 0], mood: 'shock', crumbs: 1, arms: 'out', knot: pr(tf, W(3, /wasn/), FRZ) });
  });
  if (t > FRZ) {
    post.tint('#cfc6e6', .55);
    popLabel(t, FRZ, '?!', 820, 520, 200, '#ffd23a', { rot: 8 });
    scratchLines(t, 1);
  }
  hud(t);
});
SS(LS(4) - .15, 'rocco: a bite in the cheese and the moon', () => {
  const t = GT, ch = W(4, /cheese/), mo = W(4, /moon/), did = W(4, /did/), ate = W(4, /ate/);
  if (t < did - .15) {
    bg('#1a1430'); stars(7, 40);
    const k1 = pop(t, ch - .15, .35), k2 = pop(t, mo - .15, .35);
    if (k1 > 0) { X.save(); X.translate(540, 520); X.scale(k1, k1); circ(0, 0, 220, '#2a2250'); cheeseFace(0, 0, 185, { bite: 1 }); X.restore(); }
    if (k2 > 0) { X.save(); X.translate(540, 1060); X.scale(k2, k2); circ(0, 0, 220, '#2a2250'); drawMoon(0, 0, 185, -2.5, { halo: .5 }); X.restore(); }
    const ek = pop(t, mo + .15, .3); if (ek > 0) label('=', 540, 790, 150 * ek, '#ffffff', Math.min(1, ek));
  } else {
    fe(t, [[did - .15, 2.3, 1265, GF(2.3)], [ate, 2.45, 1255, GF(2.45)], [LE(4) + .2, 2.5, 1255, GF(2.5)]], {}, P => {
      mMomo(1110, GY, .6, t, { look: [.6, -.3], mood: 'shock', crumbs: 1, talk: 0 });
      rocHold(1400, GY - 10, .55, t, { dir: -1, mood: 'smug', wingUp: true, laugh: t > ate });
    });
    popLabel(t, ate - .05, 'MOMO ATE', 540, 400, 110, '#ff6b5c', { rot: -3 });
    popLabel(t, ate + .1, 'THE MOON!', 540, 520, 110, '#ff6b5c', { rot: 2 });
  }
  hud(t);
});
SS(LS(5) - .1, 'mrs hop: did you eat the moon cheese', () => {
  const t = GT;
  fe(t, [[LS(5) - .1, 2.5, HOPX - 130, GF(2.5)], [LE(5) + .2, 2.8, HOPX - 120, GF(2.8)]], {}, P => {
    hop(HOPX - 30, GY + 10, .66, t, { dir: -1, look: [.7, .1], mood: 'sad' });
    mMomo(MX0 + 200, GY, .6, t, { look: [.6, -.2], mood: 'shock', crumbs: 1, talk: 0 });
  });
  hud(t);
});
SS(LS(6) - .1, 'momo: um... nope?', () => {
  const t = GT, no = W(6, /nope/);
  fe(t, [[LS(6) - .1, 3.9, MX0 + 20, GF(3.9)], [LE(6) + .3, 4.2, MX0 + 20, GF(4.2)]], {}, P => {
    mMomo(MX0, GY, .6, t, { look: [.2, -.6], mood: t > no ? 'happyEyes' : 'happy', crumbs: 1, arms: 'hug', knot: pr(t, no, no + .4) * .6 });
  });
  hud(t);
});
SS(LS(7) - .1, 'when momo fibs his tail ties in a knot', () => {
  const t = GT, kn = W(7, /knot/);
  fe(t, [[LS(7) - .1, 4.6, MX0 - 50, 800], [kn, 5.6, MX0 - 55, 815], [LE(7) + .2, 5.7, MX0 - 55, 815]], {}, P => {
    mMomo(MX0, GY, .6, t, { look: [.2, -.6], mood: 'happyEyes', crumbs: 1, arms: 'hug', knot: .6 + .4 * E.back(pr(t, kn - .1, kn + .3)), talk: 0 });
  });
  popLabel(t, kn - .05, 'BOING!', 760, 640, 120, '#ffd23a', { rot: 10 });
  const fk = pop(t, LS(7) + .2, .35); if (fk > 0) { X.save(); X.translate(540, 400); X.scale(fk, fk); rr(-230, -64, 460, 128, 32, '#ffffff', '#2a1a2e', 6); gl('FIB ALERT!', { f: 'fr7', s: 62, x: 0, y: 0, c: '#e2483a' }); X.restore(); }
  hud(t);
});
SS(LS(8) - .15, 'momo: i am going to prove it', () => {
  const t = GT, pv = W(8, /prove/);
  fe(t, [[LS(8) - .15, 3.4, MX0 + 20, GF(3.4)], [pv, 2.6, MX0 + 40, GF(2.6)], [LE(8) + .2, 2.5, MX0 + 40, GF(2.5)]], {}, P => {
    mMomo(MX0, GY, .66, t, { look: [.5, -.4], mood: 'determined', arms: t > pv - .1 ? 'fist' : 'hip', crumbs: 1, wind: .25 });
  });
  popLabel(t, pv, 'PROVE IT!', 540, 420, 130, '#ffd23a', { rot: -5 });
  hud(t);
});
SS(LS(9) - .15, 'spot the difference', () => {
  const t = GT, sp = W(9, /spot/), e = LS(10) - .1;
  vcompare(t, {});
  popLabel(t, sp - .05, 'SPOT THE', 540, 230, 96, '#ffd23a', { rot: -2 });
  popLabel(t, sp + .1, 'DIFFERENCE!', 540, 330, 96, '#ffd23a', { rot: 1 });
  if (t > LE(9)) {
    const n = Math.max(1, Math.ceil((e - t) / ((e - LE(9)) / 3)));
    const fr = ((e - t) / ((e - LE(9)) / 3)) % 1;
    X.save(); X.translate(540, 800); X.scale(1 + .15 * fr, 1 + .15 * fr);
    circ(0, 0, 90, '#ffffff', '#2a1a2e', 8);
    X.beginPath(); X.arc(0, 0, 90, -Math.PI / 2, -Math.PI / 2 + TAU * fr); X.strokeStyle = '#ffd23a'; X.lineWidth = 14; X.stroke();
    gl(String(n), { f: 'fr7', s: 110, x: 0, y: 4, c: '#2a1a2e' });
    X.restore();
    magnifier(380, lerp(CA.y, CB.y, (Math.sin((t - LE(9)) * 2.2) + 1) / 2), 2.2, 1, { rot: -.4 });
  }
  hud(t, { badge: false });
});
SS(LS(10) - .1, 'teeth are bumpy, the moon is smooth', () => {
  const t = GT, bu = W(10, /bumpy/), sm = W(10, /smooth/), cu = W(10, /curved/);
  vcompare(t, { bumpy: pr(t, bu - .1, bu + .3), smooth: pr(t, sm - .1, cu + .3) });
  popLabel(t, bu - .05, 'BUMPY', 540, 260, 100, '#ff6b5c', { rot: -3 });
  popLabel(t, sm - .05, 'SMOOTH', 540, 800, 100, '#ffd23a', { rot: 3 });
  hud(t, { badge: false });
});
SS(LS(11) - .1, 'smooth, curved, round, like a shadow', () => {
  const t = GT, s1 = W(11, /smooth/), c1 = W(11, /curved/), r1 = W(11, /round/), sh = W(11, /shadow/);
  fe(t, [[LS(11) - .1, 3.3, MX0 + 20, 745], [LE(11) + .2, 2.9, MX0 + 20, 735]], {}, P => {
    mMomo(MX0, GY, .6, t, { look: [-.2, -1], mood: t > sh ? 'happyEyes' : 'determined', hat: 1, mag: 1, arms: t > sh ? 'up' : 'hold', tilt: t < sh ? Math.sin(t * 2) * .08 : 0 });
    bulb(MX0 + 30, GY - 300, .6, pr(t, sh - .05, sh + .25) * 2, t);
  });
  popLabel(t, s1, 'SMOOTH', 540, 380, 100, '#ffffff', { rot: -4, out: c1 - .05 });
  popLabel(t, c1, 'CURVED', 540, 380, 100, '#ffffff', { rot: 4, out: r1 - .05 });
  popLabel(t, r1, 'ROUND', 540, 380, 100, '#ffffff', { rot: -3, out: sh - .05 });
  popLabel(t, sh, 'SHADOW!', 540, 380, 140, '#ffd23a', { rot: -4 });
  hud(t);
});
SS(LS(12) - .1, 'momo: it is called an eclipse', () => {
  const t = GT, sh = W(12, /shadow/), ec = W(12, /eclipse/);
  bg('#0a0c22'); stars(5, 110);
  glow(540, 300, 380, 380, '#ffcf5a', .8); circ(540, 300, 120, '#ffe27a'); circ(540, 300, 96, '#fff3b8');
  X.save(); X.globalAlpha *= .8 * pr(t, LS(12) - .1, LS(12) + .5); X.fillStyle = '#05040e'; X.beginPath(); X.moveTo(430, 740); X.lineTo(470, 1300); X.lineTo(610, 1300); X.lineTo(650, 740); X.closePath(); X.fill(); X.restore();
  earthG(540, 740, 115);
  const mk2 = E.io(pr(t, LS(12), sh + .3)), mx = lerp(860, 540, mk2), my = lerp(1100, 1130, mk2);
  drawMoon(mx, my, 62, mx < 560 ? 0 : -(mx - 540) / 62 * .9, { halo: .6 });
  popLabel(t, LS(12) - .05, 'SUN', 820, 300, 70, '#ffd23a');
  popLabel(t, LS(12) + .1, 'EARTH', 820, 740, 70, '#7fd6ff');
  popLabel(t, sh - .05, "EARTH'S SHADOW", 540, 960, 56, '#cfc6ff', { rot: -2 });
  popLabel(t, ec - .05, 'ECLIPSE!', 540, 520, 150, '#ff8a5a', { rot: -3 });
  hud(t, { badge: false });
});
SS(LS(13) - .1, 'the moon comes back, big and bright', () => {
  const t = GT, br = W(13, /bright/);
  fe(t, [[LS(13) - .1, 3.0, MOON.x, MOON.y + 90], [W(13, /back/) - .2, 2.6, MOON.x - 60, MOON.y + 150], [br - .2, 1.5, 1250, GF(1.5)], [LE(13) + .3, 1.45, 1250, GF(1.45)]], { screen: { spot: 1 } }, P => {
    mMomo(MX0, GY, .6, t, { look: [.4, -1], mood: t > br ? 'happyEyes' : 'happy', hat: 1, arms: t > br ? 'up' : 'down', talk: 0 });
    hop(HOPX, GY + 10, .55, t, { look: [.2, -1], hop: t > br ? 1 : 0, talk: 0 });
    bo(BOX, GY + 18, .55, t, { look: [.4, -1], talk: 0 });
    crowd(t, { look: -1, hop: t > br ? 1 : 0 });
    rocHold(ROCX, ROCY, .5, t, { dir: -1, look: [.2, -1], mood: 'happy', talk: 0, noShadow: true });
  });
  if (t > br) { sparkles(540, 480, t, br, 320, 10); post.flash('#fff6d8', .25 * (1 - pr(t, br, br + .4))); }
  hud(t);
});
SS(CARD, 'end card: who ate the moon', () => {
  const t = GT, u = t - CARD;
  bg('#101640'); stars(4, 120);
  const k1 = pop(t, CARD, .4), k2 = pop(t, CARD + .2, .45);
  label('WHO ATE', 540, 330, 150 * k1, '#ffffff', Math.min(1, k1), { rot: -3 });
  label('THE MOON?', 540, 480, 165 * k2, '#ffd23a', Math.min(1, k2), { rot: 2 });
  const km = pop(t, CARD + .1, .5);
  X.save(); X.translate(540, 860); X.scale(km, km); drawMoon(0, 0, 230, -2.7 + Math.sin(u * 2) * .05); X.restore();
  const kg = pop(t, CARD + .45, .4); magnifier(650 + Math.sin(u * 3) * 20, 930, 2.2 * kg, Math.min(1, kg), { rot: -.5 });
  const kb = pop(t, CARD + .9, .4);
  if (kb > 0) { X.save(); X.translate(540, 1300); X.scale(kb, kb); rr(-330, -52, 660, 104, 52, '#e8473a', '#ffffff', 5); gl('FULL STORY ON THE CHANNEL', { f: 'fr7', s: 40, x: 0, y: 2, c: '#ffffff' }); X.restore(); }
  const km2 = pop(t, CARD + .6, .5); if (km2 > 0) { X.save(); X.translate(165, 1170); X.scale(km2, km2); momo(0, 0, 1.0, t, { hat: 1, arms: 'wave', mood: 'happyEyes', noShadow: true }); X.restore(); }
});

(function sfx() {
  const at = (t, k, g = .6, d = 0) => { if (t < 900) cue(t, k, g, d); };
  at(W(0, /bite/), 'chomp', .8);
  at(LS(1) - .1, 'whoosh', .4);
  at(W(2, /turned/), 'whoosh', .6, .5);
  at(FRZ, 'scratch', .9);
  at(W(4, /cheese/) - .15, 'pop', .4); at(W(4, /moon/) - .15, 'pop', .4);
  at(W(4, /ate/), 'impact', .5);
  at(W(7, /knot/), 'boing', .8);
  at(W(8, /prove/), 'whoosh', .4);
  at(W(9, /spot/), 'chime', .5);
  for (let i = 0; i < 3; i++) at(LE(9) + .05 + i * (LS(10) - .1 - LE(9)) / 3, 'tick', .7);
  at(W(10, /bumpy/), 'pop', .5); at(W(10, /smooth/), 'chime', .4);
  at(W(11, /smooth/), 'pop', .35); at(W(11, /curved/), 'pop', .35); at(W(11, /round/), 'pop', .35);
  at(W(11, /shadow/), 'chime', .6);
  at(W(12, /eclipse/), 'chime', .6);
  at(W(13, /bright/), 'chime', .6);
  at(CARD, 'impact', .5); at(CARD + .2, 'pop', .4); at(CARD + .9, 'pop', .4);
})();
