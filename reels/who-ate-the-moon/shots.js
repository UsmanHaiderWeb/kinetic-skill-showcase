'use strict';
const W = (k, re, n) => WF(k, re, n);
const FRZ = LE(3) + .12, T_CARD = FRZ + .55;
const MX0 = 1000, BOX = 850, HOPX = 1440, ROCX = 1600, ROCY = GY - 252, GPX = 520;
function seg(t, pts) { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], E.io(pr(t, pts[i - 1][0], pts[i][0]))); return pts[pts.length - 1][1]; }
function UM(t) {
  if (t < LS(4) - .2) return seg(t, [[0, -3.95], [LE(3), -2.85]]);
  if (t < LS(18) - .4) return 9;
  return seg(t, [[LS(18) - .4, -3.75], [LE(18), -3.25], [LE(19), -2.6], [LS(26), -2.05], [LE(26), -1.55], [LS(59), 1.25], [LE(59) - .3, 4.3], [LE(59) + .5, 9]]);
}
const CL = t => t < LS(41) ? 0 : t < LS(44) ? 1 : t < LS(60) ? 2 : 3;
function hud(t, o = {}) {
  const u = UM(t);
  const mb = (t < FRZ) || (t > LS(18) - .2 && t < LE(60) + .6);
  if (mb && o.badge !== false) moonBadge(t, u, Math.min(1, t < FRZ ? pr(t, .6, 1) : pr(t, LS(18) - .2, LS(18) + .2)));
  if (t > LS(41) && t < LE(66) && o.clues !== false) clueBar(t, CL(t), Math.min(1, pr(t, LS(41) + .8, LS(41) + 1.1)), { k: [pr(t, LS(41) + .9, LS(41) + 1.3), pr(t, LS(44) + .9, LS(44) + 1.3), pr(t, LS(60) + .5, LS(60) + .9)] });
  caps(t);
}
function fe(t, K, o, fn) { return fest(t, K, Object.assign({ u: UM(t) }, o), fn); }
function rocHold(x, y, s, t, o = {}) { rocco(x, y, s, t, o); if (o.pearl) pearl(x + (o.dir ?? 1) * -40 * s, y - 250 * s + Math.sin(t * 3) * 4, 26 * s, t, {}); }
function hop(x, y, s, t, o = {}) { bunny(x, y, s, t, Object.assign({ c: '#c9b6d8', spk: 'R', flower: 1 }, o)); }
function grandpa(x, y, s, t, o = {}) { shell(x, y, s, t, o); }
function mMomo(x, y, s, t, o = {}) { momo(x, y, s, t, Object.assign({ holding: o.mag ? (hx, hy) => magnifier(hx + 8, hy - 34, .55, o.mag) : null }, o)); }
function cheeseFace(x, y, r, o = {}) {
  const bite = o.bite ?? 1, smooth = o.smooth || 0;
  X.save(); X.translate(x, y);
  X.save();
  if (bite > 0) { X.beginPath(); X.rect(-4000, -4000, 8000, 8000); BITE.forEach(([a, b], i) => { const q = smooth ? 1 / Math.hypot(a, b) : 1; i ? X.lineTo(r * .95 + a * q * r * .55 * bite, -r * .2 + b * q * r * .55 * bite) : X.moveTo(r * .95 + a * q * r * .55 * bite, -r * .2 + b * q * r * .55 * bite); }); X.closePath(); X.clip('evenodd'); }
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
function popLabel(t, t0, s, x, y, sz, c, o = {}) { const k = pop(t, t0, .35); if (k > 0) label(s, x, y, sz * k, c, Math.min(1, k) * (o.out ? 1 - pr(t, o.out, o.out + .25) : 1), o); }
function insetCard(t, i, st, k) { X.save(); X.translate(170, 260); X.scale(.5, .5); suspectCard(i, 0, 0, t, st, k); X.restore(); }

SS(0, 'cold open: festival under the moon', () => {
  const t = GT, bi = W(0, /bite/);
  fe(t, [[0, 1.0, 960, 540], [bi - .6, 1.15, 1250, 380], [LE(0) + .1, 1.9, MOON.x - 150, 230]], { crit: true }, P => {
    hop(HOPX, GY + 10, .55, t, { look: [.2, -1], talk: 0 });
    mMomo(MX0, GY, .6, t, { look: [.4, -1], mood: 'happy', crumbs: 1, talk: 0 });
    bo(BOX, GY + 18, .55, t, { look: [.4, -1], talk: 0 });
    crowd(t, { look: -1 });
    rocHold(ROCX, ROCY, .5, t, { dir: -1, look: [.2, -1], talk: 0, noShadow: true });
  });
  popLabel(t, bi, 'CHOMP?!', 1250, 380, 90, '#ffd23a', { rot: -6 });
  hud(t);
});
SS(LS(1) - .15, 'rocco: somebody is eating the moon', () => {
  const t = GT;
  fe(t, [[LS(1) - .15, 3.0, ROCX - 60, ROCY - 70], [LE(1) + .1, 3.3, ROCX - 60, ROCY - 80]], {}, P => {
    stall(t, P);
    rocHold(ROCX, ROCY, .5, t, { dir: -1, mood: 'shock', wingUp: true, look: [-.6, -1], noShadow: true });
  });
  X.save(); X.globalAlpha *= .9; drawMoon(300, 210, 90, UM(t)); X.restore();
  hud(t);
});
SS(LS(2) - .1, 'everyone turns to look at momo', () => {
  const t = GT, tu = W(2, /turned/), mo = W(2, /momo/);
  const sw = E.io(pr(t, tu - .1, tu + .35));
  fe(t, [[LS(2) - .1, 1.2, 960, 560], [tu, 1.25, 1000, 600], [mo - .1, 2.4, MX0 + 20, 760], [LE(2) + .2, 3.0, MX0 + 20, 740]], {}, P => {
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
  fe(tf, [[LS(3) - .1, 3.6, MX0 + 20, 735], [FRZ, 4.2, MX0 + 30, 735]], {}, P => {
    mMomo(MX0, GY, .6, tf, { look: [-.2, 0], mood: 'shock', crumbs: 1, arms: 'out', knot: pr(tf, W(3, /wasn/), FRZ) });
  });
  if (t > FRZ) {
    post.tint('#cfc6e6', .55);
    popLabel(t, FRZ, '?!', 1500, 300, 170, '#ffd23a', { rot: 8 });
    scratchLines(t, 1);
  }
  hud(t);
}, { sc1: FRZ });
SS(T_CARD, 'title card: who ate the moon', () => {
  const t = GT, u = t - T_CARD;
  bg('#101640');
  const r = rng(4); X.save(); X.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { X.globalAlpha = .3 + .6 * r(); X.fillRect(r() * SW, r() * SH, 3, 3); } X.restore();
  const km = pop(t, T_CARD, .5);
  X.save(); X.translate(1330, 520); X.scale(km, km); drawMoon(0, 0, 230, -2.7 + Math.sin(u * 2) * .05); X.restore();
  const kg = pop(t, T_CARD + .35, .4); magnifier(1450 + Math.sin(u * 3) * 20, 600, 2.2 * kg, Math.min(1, kg), { rot: -.5 });
  const k1 = pop(t, T_CARD + .1, .4), k2 = pop(t, T_CARD + .35, .45);
  label('WHO ATE', 620, 420, 170 * k1, '#ffffff', Math.min(1, k1), { rot: -3 });
  label('THE MOON?', 640, 620, 190 * k2, '#ffd23a', Math.min(1, k2), { rot: 2 });
  X.save(); X.globalAlpha *= pr(u, .8, 1.1); gl('a Momo mystery', { f: 'fr6', s: 44, x: 640, y: 790, c: '#cfd6ff' }); X.restore();
});
SS(LS(4) - .2, 'one hour earlier', () => {
  const t = GT;
  oneHour(t, LS(4) - .2);
  caps(t);
});
SS(W(4, /whole/) - .1, 'the whole valley at the festival', () => {
  const t = GT, t0 = W(4, /whole/) - .1;
  fe(t, [[t0, 1.35, 900, 600], [LE(4) + .2, 1.05, 960, 560]], {}, P => {
    grandpa(GPX - 140, GY + 30, .55, t, { look: [.6, 0], talk: 0 });
    hop(HOPX, GY + 10, .55, t, { dir: -1, talk: 0 });
    bo(BOX, GY + 18, .55, t, { dir: 1, talk: 0 });
    mMomo(MX0, GY, .6, t, { arms: 'wave', mood: 'happyEyes', talk: 0 });
    crowd(t, { hop: .6 });
    pip(940, 560 + Math.sin(t * 2) * 20, .6, t, { fly: 1 });
    rocHold(ROCX, ROCY, .5, t, { dir: -1, noShadow: true, talk: 0 });
  });
  hud(t);
});
SS(LS(5) - .1, 'lanterns, music, the roundest moon', () => {
  const t = GT, la = W(5, /lanterns/), mu = W(5, /music/), mo = W(5, /moon/);
  fe(t, [[LS(5) - .1, 2.6, 700, 560], [mu - .2, 2.4, 1000, 580], [mu + .3, 2.2, 1050, 700], [mo - .45, 1.6, 1200, 420], [mo + .1, 2.4, MOON.x - 210, 250], [LE(5) + .2, 2.6, MOON.x - 210, 240]], {}, P => {
    bo(BOX, GY + 18, .55, t, { dir: 1, talk: 0, walk: 0 });
    mMomo(MX0, GY - Math.abs(Math.sin(t * 6)) * 16, .6, t, { arms: 'up', mood: 'happyEyes', talk: 0 });
    crowd(t, { hop: 1 });
  });
  popLabel(t, la, 'LANTERNS!', 960, 200, 90, '#ffd23a', { rot: -4, out: mu - .1 });
  popLabel(t, mu, 'MUSIC!', 960, 200, 90, '#9dff8a', { rot: 4, out: mo - .2 });
  if (t > mu) for (let i = 0; i < 5; i++) { const p = ((t - mu) * .9 + i * .21) % 1, x = 760 + i * 120, y = 640 - p * 300; X.save(); X.globalAlpha *= Math.sin(p * Math.PI) * (1 - pr(t, mo - .3, mo)); X.translate(x, y); X.rotate(Math.sin(t * 4 + i) * .3); circ(0, 0, 12, '#ffffff'); line(10, 0, 10, -44, '#ffffff', 5); line(10, -44, 30, -34, '#ffffff', 5); X.restore(); }
  popLabel(t, mo, 'FULL MOON', 960, 900, 96, '#ffffff', { rot: -2 });
  hud(t);
});
SS(LS(6) - .15, 'bo: full moon, perfectly round', () => {
  const t = GT, rd = W(6, /round/);
  fe(t, [[LS(6) - .15, 2.4, 930, 700], [LE(6) + .2, 2.5, 935, 690]], {}, P => {
    bo(BOX, GY + 18, .62, t, { dir: 1, look: [.5, -.6] });
    mMomo(MX0, GY, .6, t, { dir: -1, look: [-.5, 0], talk: 0, arms: 'hip' });
  });
  const rk = E.io(pr(t, rd - .1, rd + .5));
  X.save(); X.globalAlpha *= .9; drawMoon(1500, 260, 110, 9); if (rk > 0) { X.beginPath(); X.arc(1500, 260, 132, -Math.PI / 2, -Math.PI / 2 + TAU * rk); X.strokeStyle = '#ffd23a'; X.lineWidth = 9; X.lineCap = 'round'; X.stroke(); } X.restore();
  hud(t);
});
SS(LS(7) - .1, 'momo: just like the giant moon cheese', () => {
  const t = GT, ch = W(7, /cheese/);
  fe(t, [[LS(7) - .1, 2.4, 1080, 700], [ch - .3, 2.9, CX - 40, 720], [LE(7) + .25, 3.2, CX - 20, 715]], {}, P => {
    mMomo(MX0, GY, .6, t, { look: [.7, -.4], mood: t > ch ? 'happyEyes' : 'happy', tilt: Math.sin(t * 3) * .05 });
  });
  if (t > ch) { sparkles(960, 420, t, ch, 260, 8); for (let i = 0; i < 3; i++) { const p = ((t - ch) * .8 + i * .33) % 1; X.save(); X.globalAlpha *= Math.sin(p * Math.PI); X.translate(700 + i * 60, 360 - p * 140); X.scale(.7, .7); X.fillStyle = '#ff6b8a'; X.beginPath(); X.moveTo(0, 12); X.bezierCurveTo(-30, -10, -16, -34, 0, -18); X.bezierCurveTo(16, -34, 30, -10, 0, 12); X.fill(); X.restore(); } }
  popLabel(t, ch - .05, 'MOON CHEESE', 1180, 190, 90, '#ffd23a', { rot: -3 });
  hud(t);
});
SS(LS(8) - .15, 'mrs hop: paws off', () => {
  const t = GT, t0 = LS(8) - .15, pa = W(8, /paws/);
  const pk = E.back(pr(t, t0, t0 + .45));
  fe(t, [[t0, 2.6, MX0 + 140, 720], [LE(8) + .2, 2.8, MX0 + 150, 715]], {}, P => {
    mMomo(MX0, GY, .6, t, { look: [.6, -.3], mood: t > pa ? 'shock' : 'happy', arms: t > pa ? 'up' : 'down', talk: 0 });
    hop(lerp(1500, MX0 + 230, pk), GY + 10, .62, t, { dir: -1, look: [.6, 0], mood: 'sad' });
  });
  popLabel(t, pa, 'PAWS OFF!', 1250, 220, 96, '#ff6b5c', { rot: 5 });
  hud(t);
});
SS(LS(9) - .1, 'momo: i would never', () => {
  const t = GT, ne = W(9, /never/);
  fe(t, [[LS(9) - .1, 3.2, MX0 + 30, 740], [LE(9) + .2, 3.4, MX0 + 30, 735]], {}, P => {
    mMomo(MX0, GY, .6, t, { dir: -1, look: [-.4, -.2], mood: 'happyEyes', arms: 'hug' });
    if (t > ne - .2) { const k = E.back(pr(t, ne - .2, ne + .2)); X.save(); X.globalAlpha *= Math.min(1, k); X.beginPath(); X.ellipse(MX0 - 4, GY - 228 + Math.sin(t * 4) * 3, 46 * k, 12 * k, 0, 0, TAU); X.lineWidth = 7; X.strokeStyle = '#ffe27a'; X.shadowColor = '#ffd23a'; X.shadowBlur = 16 * R.res; X.stroke(); X.restore(); }
  });
  hud(t);
});
SS(LS(10) - .1, 'when nobody was looking', () => {
  const t = GT, t0 = LS(10) - .1, lk = W(10, /looking/);
  const sneak = E.io(pr(t, lk - .1, LE(10) + .3));
  fe(t, [[t0, 1.6, 900, 640], [LE(10) + .3, 2.1, 1060, 700]], { screen: { spot: 1, bunny: 1 } }, P => {
    hop(HOPX + 160, GY + 10, .55, t, { dir: -1, look: [.4, 0], talk: 0 });
    bo(BOX - 260, GY + 18, .55, t, { dir: -1, talk: 0 });
    crowd(t, { face: 680 });
    const lx = t < lk ? (Math.sin((t - t0) * 7) > 0 ? -1 : 1) : 1;
    mMomo(lerp(MX0 - 60, CX - 150, sneak), GY - Math.abs(Math.sin(t * 9)) * 8 * sneak, .6, t, { dir: t < lk ? lx : 1, look: [.8, 0], talk: 0, arms: 'hug', mood: 'grin' });
  });
  hud(t);
});
SS(LS(11) - .15, 'chomp', () => {
  const t = GT, cp = W(11, /chomp/);
  const b = E.back(pr(t, cp - .02, cp + .12));
  fe(t, [[LS(11) - .15, 4.4, CX - 30, GY - 170], [cp, 5.4, CX + 20, GY - 170], [LE(11) + .2, 5.2, CX + 10, GY - 172]], { cheese: { bite: clamp(b) } }, P => {
    mMomo(CX - 70 + (t > cp ? -10 : 18 * pr(t, LS(11) - .15, cp)), GY - 70, .6, t, { look: [.9, .3], mood: t > cp ? 'happyEyes' : 'grin', crumbs: t > cp ? 1 : 0, talk: t > cp - .1 && t < cp + .2 ? 1 : 0 });
  });
  if (t > cp) for (let i = 0; i < 10; i++) { const r = rng(i + 70), p = pr(t, cp, cp + .7); X.save(); X.globalAlpha *= 1 - p; circ(1050 + (r() - .3) * 420 * p, 520 - 160 * p + 400 * p * p * r(), 8 + r() * 8, '#ffd23a', '#b8781a', 2); X.restore(); }
  if (t > cp) post.flash('#ffffff', .4 * (1 - pr(t, cp, cp + .15)));
  popLabel(t, cp - .03, 'CHOMP!', 1300, 260, 160, '#ffd23a', { rot: -8 });
  hud(t);
});
SS(LS(12) - .1, 'nobody will notice one tiny bite', () => {
  const t = GT, ti = W(12, /tiny/);
  fe(t, [[LS(12) - .1, 2.6, CX - 80, 720], [LE(12) + .2, 2.7, CX - 70, 715]], { cheese: { bite: 1 } }, P => {
    mMomo(CX - 200, GY, .6, t, { dir: -1, look: [-.3, -.2], mood: 'happyEyes', crumbs: 1, arms: 'hug', talk: talk('M', t) * .6 });
  });
  const ck = pr(t, ti, ti + .3);
  if (ck > 0) { X.save(); X.globalAlpha *= ck; X.beginPath(); X.arc(1190, 520, 70, 0, TAU); X.lineWidth = 7; X.strokeStyle = '#ffd23a'; X.setLineDash([16, 12]); X.lineDashOffset = -t * 40; X.stroke(); X.restore(); }
  hud(t);
});
SS(LS(13) - .15, 'grandpa shell\'s shadow show', () => {
  const t = GT, t0 = LS(13) - .15;
  fe(t, [[t0, 1.3, 1000, 600], [LE(13) + .2, 2.0, 640, 640]], { screen: { spot: 1 } }, P => {
    grandpa(GPX, GY - 74, .5, t, { look: [.6, 0], talk: 0 });
    crowd(t, { face: 680 });
    bunny(760, GY + 40, .45, t, { c: '#f4e8da', dir: -1, look: [.2, -.6] }); hedgehog(620, GY + 50, .45, t, { dir: 1 });
  });
  hud(t);
});
SS(LS(14) - .1, 'grandpa: watch closely', () => {
  const t = GT, li = W(14, /light/), sh = W(14, /shadow/);
  fe(t, [[LS(14) - .1, 2.4, 640, 700], [li, 2.6, 660, 690], [LE(14) + .2, 2.7, 670, 690]], { screen: { spot: 1, bunny: pr(t, li - .3, li) } }, P => {
    grandpa(GPX, GY - 74, .5, t, { look: [.4, -.2] });
    bunny(760, GY + 40, .45, t, { c: '#f4e8da', dir: -1, look: [.2, -.6] }); hedgehog(620, GY + 50, .45, t, { dir: 1 });
  });
  popLabel(t, sh, 'SHADOW', 680, 300, 80, '#ffd23a', { rot: -3 });
  hud(t);
});
SS(LS(15) - .1, 'a bunny, a bird, a round bite of light', () => {
  const t = GT, bu = W(15, /bunny/), bi = W(15, /bird/), sh = W(15, /shell/), rb = W(15, /bite/);
  bg('#2a1d18');
  const sp = pr(t, sh - .2, LE(15) + .2);
  X.save(); X.translate(960, 560); X.scale(3.4, 3.4); X.translate(-680, -680 + 0);
  screenShow(680, 680, t, { spot: 1, bunny: t < bi ? 1 : 0, bird: t >= bi && t < sh - .25 ? 1 : 0, shell: t >= sh - .25 ? lerp(0, .78, E.o3(sp)) : null });
  X.restore();
  if (t > rb) { const k = E.io(pr(t, rb, rb + .5)); X.save(); X.beginPath(); X.arc(960, 540, 260, Math.PI * .5, Math.PI * .5 + Math.PI * k, false); X.strokeStyle = '#ffd23a'; X.lineWidth = 10; X.lineCap = 'round'; X.shadowColor = '#ffd23a'; X.shadowBlur = 20 * R.res; X.stroke(); X.restore(); }
  popLabel(t, bu, 'BUNNY!', 400, 230, 90, '#ffffff', { rot: -6, out: bi - .1 });
  popLabel(t, bi, 'BIRD!', 1500, 230, 90, '#ffffff', { rot: 6, out: sh - .2 });
  popLabel(t, rb - .05, 'A ROUND BITE!', 960, 160, 100, '#ffd23a', { rot: -2 });
  hud(t);
});
SS(LS(16) - .15, 'rocco: shadows are boring, my pearl', () => {
  const t = GT, pe = W(16, /pearl/), me = W(16, /me/);
  fe(t, [[LS(16) - .15, 2.4, ROCX - 120, ROCY - 40], [pe - .2, 2.9, ROCX - 60, ROCY - 70], [LE(16) + .2, 3.0, ROCX - 60, ROCY - 70]], {}, P => {
    rocHold(ROCX, ROCY, .5, t, { dir: -1, mood: 'smug', wingUp: t > pe - .2, pearl: t > pe - .2, laugh: t > me - .1 && t < me + .5, noShadow: true });
  });
  if (t > pe) sparkles(ROCX * 0 + 960 + 120, 320, t, pe, 140, 6);
  hud(t);
});
SS(LS(17) - .15, 'pip looks up and gasps', () => {
  const t = GT, ga = W(17, /gasped/);
  fe(t, [[LS(17) - .15, 3.0, 980, 520], [LE(17) + .2, 3.3, 980, 510]], {}, P => {
    pip(980, 560, .8, t, { look: t > ga - .4 ? [.3, -1] : [.5, 0], talk: 0, mood: t > ga ? 'shock' : 'happy' });
    line(830, 556, 1130, 552, '#2a1e16', 4);
  });
  if (t > ga) { const k = pop(t, ga, .3); label('!', 1060, 380, 140 * k, '#ffd23a', Math.min(1, k)); }
  hud(t);
});
SS(LS(18) - .1, 'pip: something is eating the moon', () => {
  const t = GT;
  fe(t, [[LS(18) - .1, 1.6, 1200, 360], [LE(18) + .2, 2.6, MOON.x - 210, 250]], {}, P => {
    pip(1000, 560, .7, t, { look: [.3, -1], mood: 'shock' });
    crowd(t, { look: -1 });
  });
  hud(t);
});
SS(LS(19) - .1, 'a dark bite getting bigger', () => {
  const t = GT, bg2 = W(19, /bigger/, 1);
  const P = pal('fest', 'eclipse', redK(UM(t)) * .9);
  X.save(); camMove(t, [[LS(19) - .1, 1, 960, 540], [LE(19) + .2, 1.18, 960, 540]]);
  sky(P, t, { stars: 1, cloudA: .5 });
  drawMoon(960, 540, 300, UM(t));
  X.restore();
  if (t > bg2) post.zoomblur(.08 * (1 - pr(t, bg2, bg2 + .4)));
  popLabel(t, bg2, 'BIGGER!', 960, 960, 110, '#ff6b5c', { rot: -3 });
  hud(t);
});
SS(LS(20) - .15, 'rocco: a bite in the cheese and the moon', () => {
  const t = GT, ch = W(20, /cheese/), mo = W(20, /moon/), did = W(20, /did/), ate = W(20, /ate/);
  if (t < did - .15) {
    bg('#1a1430');
    const k1 = pop(t, ch - .15, .35), k2 = pop(t, mo - .15, .35);
    if (k1 > 0) { X.save(); X.translate(560, 520); X.scale(k1, k1); circ(0, 0, 250, '#2a2250'); cheeseFace(0, 0, 210, { bite: 1 }); X.restore(); }
    if (k2 > 0) { X.save(); X.translate(1360, 520); X.scale(k2, k2); circ(0, 0, 250, '#2a2250'); drawMoon(0, 0, 210, -2.5, { halo: .5 }); X.restore(); }
    const ek = pop(t, mo + .15, .3); if (ek > 0) label('=', 960, 540, 160 * ek, '#ffffff', Math.min(1, ek));
  } else {
    fe(t, [[did - .15, 1.9, 1260, 620], [ate, 2.3, 1100, 650], [LE(20) + .2, 2.4, 1090, 650]], {}, P => {
      mMomo(MX0, GY, .6, t, { look: [.6, -.3], mood: 'shock', crumbs: 1, talk: 0 });
      hop(HOPX, GY + 10, .55, t, { dir: -1, look: [.6, 0], talk: 0 });
      rocHold(ROCX - 140, GY - 10, .55, t, { dir: -1, mood: 'smug', wingUp: true, laugh: t > ate });
    });
    popLabel(t, ate - .05, 'MOMO ATE THE MOON!', 960, 180, 100, '#ff6b5c', { rot: -2 });
  }
  hud(t);
});
SS(LS(21) - .1, 'momo: what? no!', () => {
  const t = GT;
  fe(t, [[LS(21) - .1, 3.6, MX0 + 20, 740], [LE(21) + .2, 3.9, MX0 + 20, 738]], {}, P => {
    mMomo(MX0, GY, .6, t, { look: [.4, -.1], mood: 'shock', crumbs: 1, arms: 'out' });
  });
  hud(t);
});
SS(LS(22) - .1, 'mrs hop: did you eat the moon cheese', () => {
  const t = GT;
  fe(t, [[LS(22) - .1, 2.8, HOPX - 120, 720], [LE(22) + .2, 3.2, HOPX - 100, 730]], {}, P => {
    hop(HOPX - 60, GY + 10, .66, t, { dir: -1, look: [.7, .1], mood: 'sad' });
    mMomo(MX0 + 120, GY, .6, t, { look: [.6, -.2], mood: 'shock', crumbs: 1, talk: 0 });
  });
  hud(t);
});
SS(LS(23) - .1, 'momo: um... nope?', () => {
  const t = GT, no = W(23, /nope/);
  fe(t, [[LS(23) - .1, 3.8, MX0 + 20, 740], [LE(23) + .3, 4.1, MX0 + 20, 740]], {}, P => {
    mMomo(MX0, GY, .6, t, { look: [.2, -.6], mood: t > no ? 'happyEyes' : 'happy', crumbs: 1, arms: 'hug', knot: pr(t, no, no + .4) * .6 });
  });
  hud(t);
});
SS(LS(24) - .1, 'when momo fibs his tail ties in a knot', () => {
  const t = GT, kn = W(24, /knot/);
  fe(t, [[LS(24) - .1, 4.6, MX0 - 50, 790], [kn, 5.6, MX0 - 55, 800], [LE(24) + .2, 5.7, MX0 - 55, 800]], {}, P => {
    mMomo(MX0, GY, .6, t, { look: [.2, -.6], mood: 'happyEyes', crumbs: 1, arms: 'hug', knot: .6 + .4 * E.back(pr(t, kn - .1, kn + .3)), talk: 0 });
  });
  popLabel(t, kn - .05, 'BOING!', 1360, 260, 110, '#ffd23a', { rot: 10 });
  const fk = pop(t, LS(24) + .2, .35); if (fk > 0) { X.save(); X.translate(380, 200); X.scale(fk, fk); rr(-210, -60, 420, 120, 30, '#ffffff', '#2a1a2e', 6); gl('FIB ALERT!', { f: 'fr7', s: 56, x: 0, y: 0, c: '#e2483a' }); X.restore(); }
  hud(t);
});
SS(LS(25) - .15, 'rocco: no moon, no festival', () => {
  const t = GT, fe2 = W(25, /festival/);
  fe(t, [[LS(25) - .15, 1.7, 1250, 620], [LE(25) + .2, 1.9, 1230, 630]], {}, P => {
    mMomo(MX0, GY, .6, t, { look: [.6, -.3], mood: 'sad', crumbs: 1, knot: 1, talk: 0 });
    hop(HOPX, GY + 10, .55, t, { dir: -1, mood: 'sad', talk: 0 });
    crowd(t, { face: MX0 });
    rocHold(ROCX - 140, GY - 10, .55, t, { dir: -1, mood: 'smug', wingUp: t > fe2, hop: t > fe2 });
  });
  popLabel(t, fe2 - .05, 'NO FESTIVAL?!', 960, 180, 100, '#ff6b5c', { rot: 3 });
  hud(t);
});
SS(LS(26) - .1, 'and then the moon went dark', () => {
  const t = GT, da = W(26, /dark/);
  fe(t, [[LS(26) - .1, 1.35, 1150, 430], [LE(26) + .8, 1.15, 1050, 480]], {}, P => {
    mMomo(MX0, GY, .6, t, { look: [.4, -1], mood: 'shock', crumbs: 1, talk: 0 });
    hop(HOPX, GY + 10, .55, t, { look: [.2, -1], mood: 'sad', talk: 0 });
    bo(BOX, GY + 18, .55, t, { look: [.4, -1], talk: 0 });
    crowd(t, { look: -1 });
  });
  if (t > da) post.tint('#3a1020', .18 * pr(t, da, da + .6));
  hud(t);
});
SS(LS(27) - .15, 'momo: i am going to prove it', () => {
  const t = GT, pv = W(27, /prove/);
  fe(t, [[LS(27) - .15, 3.4, MX0 + 20, 760], [pv, 2.6, MX0 + 40, 720], [LE(27) + .2, 2.5, MX0 + 40, 715]], {}, P => {
    mMomo(MX0, GY, .66, t, { look: [.5, -.4], mood: 'determined', arms: t > pv - .1 ? 'fist' : 'hip', crumbs: 1, wind: .25 });
  });
  popLabel(t, pv, 'PROVE IT!', 1380, 260, 110, '#ffd23a', { rot: -5 });
  hud(t);
});
SS(LS(28) - .1, 'bo: we need a detective', () => {
  const t = GT, de = W(28, /detective/);
  fe(t, [[LS(28) - .1, 2.6, 930, 720], [LE(28) + .2, 2.7, 930, 715]], {}, P => {
    bo(BOX, GY + 18, .66, t, { look: [.6, -.4], walk: .3 });
    mMomo(MX0 + 40, GY, .6, t, { dir: -1, look: [-.5, 0], mood: 'determined', talk: 0 });
    if (t > de - .2) { X.save(); X.translate(BOX + 40, GY - 150 - Math.sin(t * 5) * 6); X.scale(.9, .9); detHat(E.back(pr(t, de - .2, de + .2))); X.restore(); }
  });
  hud(t);
});
SS(LS(29) - .1, 'detective momo on the case', () => {
  const t = GT, t0 = LS(29) - .1, de = W(29, /detective/), ca = W(29, /case/);
  bg('#1c2350');
  X.save(); X.translate(960, 600); X.rotate(t * .3); X.globalAlpha *= .18; X.fillStyle = '#ffd23a'; for (let i = 0; i < 14; i++) { X.rotate(TAU / 14); X.beginPath(); X.moveTo(0, 0); X.lineTo(-100, 1400); X.lineTo(100, 1400); X.fill(); } X.restore();
  glow(960, 760, 500, 260, '#ffe2a8', .35);
  const spin = E.io(pr(t, t0, de));
  X.save(); X.translate(960, 900); X.scale(Math.cos(spin * TAU * 2) >= 0 ? 1 : -1, 1);
  momo(0, 0, 1.25, t, { hat: pr(t, de - .3, de + .1), mag: 1, mood: t > de ? 'determined' : 'happy', arms: t > de ? 'point' : 'down', look: [.6, -.2], talk: 0, holding: t > de ? (hx, hy) => magnifier(hx + 8, hy - 34, .55, pr(t, de, de + .3)) : null });
  X.restore();
  popLabel(t, de, 'DETECTIVE', 960, 200, 130, '#ffd23a', { rot: -3 });
  popLabel(t, W(29, /momo/), 'MOMO', 960, 360, 150, '#ffffff', { rot: 2 });
  if (t > ca) sparkles(960, 560, t, ca, 380, 10);
  caps(t);
});
SS(LS(30) - .15, 'the suspect board', () => {
  const t = GT, t0 = LS(30) - .15;
  cork();
  X.save(); X.strokeStyle = '#d0322a'; X.lineWidth = 4; X.globalAlpha *= pr(t, t0 + 1.2, t0 + 1.6); X.beginPath(); X.moveTo(330, 330); X.lineTo(760, 300); X.lineTo(1170, 330); X.lineTo(1590, 300); X.stroke(); X.restore();
  for (let i = 0; i < 4; i++) suspectCard(i, 330 + i * 420, 560, t, { q: i === 3 ? pr(t, t0 + 1.2, t0 + 1.5) : 0 }, pr(t, t0 + .15 + i * .2, t0 + .5 + i * .2));
  popLabel(t, t0 + .05, 'SUSPECTS', 960, 120, 110, '#ffffff', { rot: -2 });
  hud(t, { clues: false });
});
function boardZoom(t, t0, i, fn) {
  cork();
  const z = E.io(pr(t, t0, t0 + .5));
  X.save(); X.translate(960, 540); X.scale(lerp(1, 1.9, z), lerp(1, 1.9, z)); X.translate(-lerp(960, 330 + i * 420, z), -lerp(540, 560, z));
  for (let j = 0; j < 4; j++) suspectCard(j, 330 + j * 420, 560, t, { x: j < i ? 1 : 0, q: j === 3 ? 1 : 0 }, 1);
  X.restore();
  if (fn) fn();
}
SS(LS(31) - .1, 'suspect one: bo', () => {
  const t = GT;
  boardZoom(t, LS(31) - .1, 0);
  hud(t, { clues: false });
});
SS(LS(32) - .1, 'bo: mud balls yes, moons no', () => {
  const t = GT, mu = W(32, /mud/), hi = W(32, /high/);
  const roll = E.o3(pr(t, LS(32) - .1, mu + .6));
  fe(t, [[LS(32) - .1, 3.0, 1060, 830], [LE(32) + .2, 3.2, 1080, 825]], {}, P => {
    const bx = lerp(900, 1060, roll); circ(bx + 80, GY - 30, 40, '#7a5432', '#3a2414', 3); circ(bx + 66, GY - 44, 11, '#9a7450'); circ(bx + 92, GY - 20, 6, '#5a3a22');
    bo(bx, GY + 18, .66, t, { look: t > hi - .5 ? [.3, -1] : [.6, 0], walk: roll < 1 ? 1 : 0 });
  });
  const mk3 = pop(t, W(32, /moon/) - .1, .35); if (mk3 > 0) { X.save(); X.translate(1660, 330); X.scale(mk3, mk3); circ(0, 0, 130, '#141a3a'); X.save(); X.beginPath(); X.arc(0, 0, 130, 0, TAU); X.clip(); rr(-140, 70, 280, 80, 0, '#2f5a34'); X.restore(); circ(0, 0, 130, null, '#ffffff', 6); drawMoon(0, -72, 26, UM(t)); for (let i = 0; i < 5; i++) line(26, 58 - i * 24, 26, 46 - i * 24, '#ffd23a', 5); line(16, -30, 26, -42, '#ffd23a', 5); line(36, -30, 26, -42, '#ffd23a', 5); bo(-34, 72, .16, t, { look: [.3, -1] }); X.restore(); label('WAY TOO HIGH!', 1660, 510, 64 * mk3, '#ffd23a', Math.min(1, mk3), { rot: 3 }); }
  insetCard(t, 0, { x: pr(t, LE(32) - .2, LE(32) + .1) }, 1);
  hud(t, { clues: false });
});
SS(LS(33) - .1, 'suspect two: pip', () => {
  const t = GT;
  boardZoom(t, LS(33) - .1, 1);
  hud(t, { clues: false });
});
SS(LS(34) - .1, 'pip: i get dizzy on a branch', () => {
  const t = GT, di = W(34, /dizzy/);
  fe(t, [[LS(34) - .1, 3.8, 560, 410], [LE(34) + .2, 4.0, 560, 412]], {}, P => {
    const w = t > di - .2 ? Math.sin(t * 9) * .25 : 0;
    X.save(); X.translate(560, 452); X.rotate(w); pip(0, 0, .7, t, { look: t > di ? [Math.sin(t * 8), -.3] : [.5, -.2] }); X.restore();
    if (t > di) for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; sparkle(560 + Math.cos(a) * 60, 360 + Math.sin(a) * 14, .6, 1, '#ffe27a'); }
  });
  insetCard(t, 1, { x: pr(t, LE(34) - .2, LE(34) + .1) }, 1);
  hud(t, { clues: false });
});
SS(LS(35) - .1, 'momo: suspect three, rocco', () => {
  const t = GT, sh = W(35, /shiny/);
  fe(t, [[LS(35) - .1, 2.6, 1290, 720], [LE(35) + .2, 2.8, 1300, 720]], {}, P => {
    mMomo(1080, GY, .6, t, { look: [.7, -.3], mood: 'determined', hat: 1, mag: 1, arms: 'point' });
    rocHold(ROCX - 100, GY - 10, .55, t, { dir: -1, mood: t > sh ? 'shock' : 'smug', pearl: true, wingUp: true, talk: 0 });
  });
  insetCard(t, 2, {}, pop(t, LS(35), .3));
  hud(t, { clues: false });
});
SS(LS(36) - .1, 'rocco: go ahead, check my nest', () => {
  const t = GT, ne = W(36, /nest/);
  fe(t, [[LS(36) - .1, 2.8, ROCX - 140, 690], [ne, 1.5, 1650, 500], [LE(36) + .2, 1.4, 1700, 470]], {}, P => {
    rocHold(ROCX - 100, GY - 10, .55, t, { dir: -1, mood: 'shock', wingUp: true, pearl: true, hop: t < ne });
  });
  insetCard(t, 2, {}, 1);
  hud(t, { clues: false });
});
SS(LS(37) - .15, 'rocco\'s nest: caps, buttons and a spoon', () => {
  const t = GT, bc = W(37, /bottle/), bu = W(37, /buttons/), sp = W(37, /spoon/);
  const P = PAL.fest;
  X.save(); camMove(t, [[LS(37) - .15, 1.0, 960, 560], [LE(37) + .2, 1.12, 960, 600]]);
  sky(P, t, { stars: 1, cloudA: .4 }); X.save(); plx(.6); drawMoon(1560, 200, 80, UM(t)); X.restore();
  const its = [bc, bc + .15, sp, bu, bu + .15, bc + .3];
  mMomo(560, 860, .85, t, { look: [.8, .5], mood: 'determined', hat: 1, mag: 1, arms: 'point', noShadow: true });
  bo(1390, 820, .8, t, { dir: -1, look: [-.6, .5], talk: 0 });
  nestTop(960, 900, 2.2, t, { pop: i => pr(t, its[i] - .1, its[i] + .25), glint: true });
  X.restore();
  lightPass([{ x: 960, y: 700, r: 700, c: '#ffd9a0', a: .5 }], festAmb(UM(t)), { horizon: 640 });
  popLabel(t, sp, '...A SPOON?', 1300, 260, 96, '#ffffff', { rot: 6 });
  insetCard(t, 2, { x: pr(t, LE(37) - .2, LE(37) + .1) }, 1);
  hud(t, { clues: false });
});
SS(LS(38) - .1, 'rocco: which leaves suspect four, momo', () => {
  const t = GT, mo = W(38, /momo/);
  cork();
  const z = E.io(pr(t, mo - .4, mo + .4));
  X.save(); X.translate(960, 540); X.scale(lerp(1, 2.1, z), lerp(1, 2.1, z)); X.translate(-lerp(960, 1590, z), -lerp(540, 560, z));
  for (let j = 0; j < 4; j++) suspectCard(j, 330 + j * 420, 560, t, { x: j < 3 ? 1 : 0, q: j === 3 ? 1 : 0, mood: j === 3 && t > mo ? 'shock' : null }, 1);
  X.restore();
  if (t > mo) post.flash('#ff2a2a', .25 * (1 - pr(t, mo, mo + .3)));
  hud(t, { clues: false });
});
function compare(t, o = {}) {
  bg('#191433');
  X.save(); X.globalAlpha *= .2; for (let i = 0; i < 40; i++) { const r = rng(i + 3); circ(r() * SW, r() * SH, 2, '#ffffff'); } X.restore();
  for (const [cx, k] of [[520, 0], [1400, 1]]) { circ(cx, 560, 330, '#241d48'); circ(cx, 560, 330, null, '#3a3070', 6); }
  cheeseFace(520, 560, 280, { bite: 1 });
  drawMoon(1400, 560, 280, -2.55, { halo: .4 });
  if (o.bumpy > 0) { X.save(); X.globalAlpha *= o.bumpy; X.strokeStyle = '#ff5a4a'; X.lineWidth = 10; X.lineCap = 'round'; X.lineJoin = 'round'; X.beginPath(); for (let i = 0; i <= 24; i++) { const [a, b] = BITE[(i + 30) % 48]; const x = 520 + 280 * .95 + a * 280 * .55, y = 560 - 280 * .2 + b * 280 * .55; if (Math.hypot(x - 520, y - 560) > 282) continue; X.lineTo(x, y); } X.stroke(); X.restore(); }
  if (o.smooth > 0) { const R2 = UMB * 280, ux = 1400 - 2.55 * 280, uy = 560 - 2.55 * 280 * .12; X.save(); X.beginPath(); X.arc(1400, 560, 282, 0, TAU); X.clip(); X.beginPath(); X.arc(ux, uy, R2, -.6, .6 * (2 * o.smooth - 1)); X.strokeStyle = '#ffd23a'; X.lineWidth = 10; X.shadowColor = '#ffd23a'; X.shadowBlur = 16 * R.res; X.stroke(); X.restore(); }
}
SS(LS(39) - .15, 'spot the difference', () => {
  const t = GT, sp = W(39, /spot/), e = LS(40) - .1;
  compare(t, {});
  popLabel(t, sp - .05, 'SPOT THE DIFFERENCE!', 960, 110, 96, '#ffd23a', { rot: -1 });
  if (t > LE(39)) {
    const n = Math.max(1, Math.ceil((e - t) / ((e - LE(39)) / 3)));
    const fr = ((e - t) / ((e - LE(39)) / 3)) % 1;
    X.save(); X.translate(960, 560); X.scale(1 + .15 * fr, 1 + .15 * fr);
    circ(0, 0, 90, '#ffffff', '#2a1a2e', 8);
    X.beginPath(); X.arc(0, 0, 90, -Math.PI / 2, -Math.PI / 2 + TAU * fr); X.strokeStyle = '#ffd23a'; X.lineWidth = 14; X.stroke();
    gl(String(n), { f: 'fr7', s: 110, x: 0, y: 4, c: '#2a1a2e' });
    X.restore();
    magnifier(lerp(520, 1400, (Math.sin((t - LE(39)) * 2.2) + 1) / 2), 520, 2.4, 1, { rot: -.4 });
  }
  hud(t, { clues: false });
});
SS(LS(40) - .1, 'teeth are bumpy, the moon is smooth', () => {
  const t = GT, bu = W(40, /bumpy/), sm = W(40, /smooth/), cu = W(40, /curved/);
  compare(t, { bumpy: pr(t, bu - .1, bu + .3), smooth: pr(t, sm - .1, cu + .3) });
  popLabel(t, bu - .05, 'BUMPY', 300, 190, 100, '#ff6b5c', { rot: -3 });
  popLabel(t, sm - .05, 'SMOOTH', 1600, 200, 100, '#ffd23a', { rot: 3 });
  hud(t, { clues: false });
});
function cluePop(t, t0, n) {
  bg('#ffcf4a');
  X.save(); X.translate(960, 540); X.rotate(t * .25); X.globalAlpha *= .2; X.fillStyle = '#ffffff'; for (let i = 0; i < 16; i++) { X.rotate(TAU / 16); X.beginPath(); X.moveTo(0, 0); X.lineTo(-90, 1400); X.lineTo(90, 1400); X.fill(); } X.restore();
  const k = pop(t, t0, .4);
  magnifier(960, 470, 3.2 * k, Math.min(1, k), { rot: -.3 + Math.sin(t * 3) * .08 });
  label('CLUE #' + n, 960, 860, 150 * pop(t, t0 + .15, .4), '#2a1a2e', Math.min(1, pop(t, t0 + .15, .4)), { sc: '#ffffff', stroke: 16, rot: -2 });
}
SS(LS(41) - .1, 'clue number one', () => { const t = GT; cluePop(t, LS(41) - .1, 1); hud(t); });
SS(LS(42) - .1, 'momo: pip, fly up high', () => {
  const t = GT, hi = W(42, /high/);
  const up = E.i3(pr(t, hi, LE(42) + .3));
  fe(t, [[LS(42) - .1, 2.4, 960, 700], [LE(42) + .3, 2.0, 1000, 560]], {}, P => {
    mMomo(MX0 - 60, GY, .6, t, { look: [.5, -1], mood: 'determined', hat: 1, mag: 1, arms: 'point' });
    pip(1080, lerp(GY - 6, GY - 520, up), .7, t, { fly: t > hi ? 1 : 0, look: [.3, -1], talk: 0 });
  });
  hud(t);
});
SS(LS(43) - .1, 'pip: the moon is still there, red', () => {
  const t = GT, st = W(43, /still/), re = W(43, /red/);
  const P = pal('fest', 'eclipse', 1);
  X.save(); camMove(t, [[LS(43) - .1, 1, 960, 540], [re, 1.12, 1100, 500], [LE(43) + .2, 1.16, 1120, 500]]);
  sky(P, t, { stars: 1, cloudA: .5 });
  drawMoon(1250, 440, 260, UM(t));
  if (t > re) { X.save(); X.beginPath(); X.arc(1250, 440, 290, 0, TAU * E.io(pr(t, re, re + .5))); X.strokeStyle = '#ff8a5a'; X.lineWidth = 9; X.setLineDash([22, 14]); X.stroke(); X.restore(); }
  pip(620 + Math.sin(t * 1.3) * 40, 640 + Math.sin(t * 2) * 30, 1.2, t, { fly: 1, look: [.8, -.3] });
  X.restore();
  popLabel(t, st, 'STILL THERE!', 640, 220, 100, '#ffffff', { rot: -4 });
  popLabel(t, re, 'RED!', 1250, 860, 140, '#ff6b5c', { rot: 4 });
  hud(t);
});
SS(LS(44) - .1, 'clue number two', () => { const t = GT; cluePop(t, LS(44) - .1, 2); hud(t); });
SS(LS(45) - .1, 'smooth, curved, round, like a shadow', () => {
  const t = GT, s1 = W(45, /smooth/), c1 = W(45, /curved/), r1 = W(45, /round/), sh = W(45, /shadow/);
  fe(t, [[LS(45) - .1, 3.6, MX0 + 20, 750], [LE(45) + .2, 3.0, MX0 + 20, 700]], {}, P => {
    mMomo(MX0, GY, .6, t, { look: [-.2, -1], mood: t > sh ? 'happyEyes' : 'determined', hat: 1, mag: 1, arms: t > sh ? 'up' : 'hold', tilt: t < sh ? Math.sin(t * 2) * .08 : 0 });
    bulb(MX0 + 30, GY - 300, .6, pr(t, sh - .05, sh + .25) * 2, t);
  });
  popLabel(t, s1, 'SMOOTH', 420, 280, 80, '#ffffff', { rot: -6 });
  popLabel(t, c1, 'CURVED', 1500, 300, 80, '#ffffff', { rot: 6 });
  popLabel(t, r1, 'ROUND', 520, 700, 80, '#ffffff', { rot: 4 });
  popLabel(t, sh, 'SHADOW!', 1420, 720, 110, '#ffd23a', { rot: -4 });
  hud(t);
});
SS(LS(46) - .1, 'flashback: grandpa\'s shadow show', () => {
  const t = GT, t0 = LS(46) - .1;
  bg('#2a1d18');
  X.save(); X.translate(960, 560); X.scale(3.4, 3.4); X.translate(-680, -680);
  screenShow(680, 680, t, { spot: 1, shell: lerp(0, .78, E.o3(pr(t, t0, LE(46) + .2))) });
  X.restore();
  post.tint('#ffd9a0', .25);
  X.save(); X.globalAlpha *= .5; X.lineWidth = 40; X.strokeStyle = '#fff6d8'; X.strokeRect(20, 20, SW - 40, SH - 40); X.restore();
  hud(t);
});
SS(LS(47) - .1, 'momo: grandpa, can i borrow your lantern', () => {
  const t = GT, run = E.io(pr(t, LS(47) - .1, LS(47) + .8));
  fe(t, [[LS(47) - .1, 1.8, 860, 680], [LE(47) + .2, 2.2, 640, 700]], { screen: { spot: 1 } }, P => {
    grandpa(GPX, GY - 74, .5, t, { look: [.6, 0], talk: 0 });
    mMomo(lerp(MX0, 740, run), GY - 74 * pr(run, .6, 1) - Math.abs(Math.sin(t * 12)) * 10 * (1 - run), .6, t, { dir: -1, look: [-.6, 0], mood: 'happy', hat: 1, mag: 1 });
  });
  hud(t);
});
SS(LS(48) - .15, 'rocco: too late, you ate the cheese', () => {
  const t = GT, ch = W(48, /cheese/);
  fe(t, [[LS(48) - .15, 1.9, 760, 640], [LE(48) + .2, 2.1, 770, 640]], { screen: { spot: 1 } }, P => {
    grandpa(GPX, GY - 74, .5, t, { look: [.6, 0], talk: 0 });
    mMomo(740, GY - 74, .6, t, { dir: 1, look: [.6, 0], mood: 'shock', hat: 1, mag: 1, talk: 0 });
    rocHold(980, GY - 10, .55, t, { dir: -1, mood: 'smug', wingUp: t > ch });
    crowd(t, { face: 740 });
  });
  hud(t);
});
SS(LS(49) - .1, 'momo\'s tail started to knot, then he stopped', () => {
  const t = GT, kn = W(49, /knot/), st = W(49, /stopped/);
  fe(t, [[LS(49) - .1, 4.6, 700, 740], [st - .2, 4.4, 730, 700], [LE(49) + .2, 4.0, 740, 690]], { screen: { spot: 1 } }, P => {
    mMomo(740, GY - 74, .6, t, { dir: 1, look: t > st - .2 ? [-.9, .6] : [.6, 0], mood: t > st ? 'determined' : 'sad', hat: 1, talk: 0, knot: t < st ? pr(t, kn - .4, kn + .1) * .7 : .7 });
  });
  hud(t);
});
SS(LS(50) - .1, 'momo: i did take a bite. i am sorry', () => {
  const t = GT, so = W(50, /sorry/);
  fe(t, [[LS(50) - .1, 2.4, 900, 700], [LE(50) + .2, 2.6, 900, 690]], { screen: { spot: 1 } }, P => {
    mMomo(780, GY - 74, .6, t, { dir: 1, look: [.6, .2], mood: 'sad', hat: 1, knot: .7 * (1 - E.back(pr(t, so, so + .4))) });
    hop(1040, GY + 10, .62, t, { dir: -1, look: [.6, -.2], mood: t > so + .3 ? 'happy' : 'sad', talk: 0 });
  });
  if (t > so) sparkles(780 - 60, 640, t, so, 120, 6);
  popLabel(t, so + .1, 'TAIL UNTIED!', 520, 300, 80, '#9dff8a', { rot: -4 });
  hud(t);
});
SS(LS(51) - .1, 'momo: i did not eat the moon. watch!', () => {
  const t = GT, wa = W(51, /watch/);
  fe(t, [[LS(51) - .1, 2.6, 760, 680], [wa, 2.0, 700, 650], [LE(51) + .2, 1.9, 700, 650]], { screen: { spot: 1 } }, P => {
    grandpa(GPX, GY - 74, .5, t, { look: [.6, 0], talk: 0 });
    mMomo(760, GY - 74, .6, t, { dir: 1, look: [.4, -.2], mood: 'determined', hat: 1, mag: 1, arms: t > wa ? 'up' : 'fist' });
    crowd(t, { face: 700 });
  });
  hud(t);
});
function demo(t, o = {}) {
  const cy0 = 560, lx = 340, cx = 960, px = 1560, pr2 = 70, cr = 120;
  const slide = o.slide ?? 1, cy = lerp(cy0 + 330, cy0, slide);
  bg('#1a1530');
  rr(-100, 760, SW + 200, 400, 0, '#4a3020'); rr(-100, 750, SW + 200, 20, 0, '#6a4424');
  if (o.lamp ?? 1) {
    X.save(); X.globalCompositeOperation = 'lighter'; const g = X.createLinearGradient(lx, 0, SW, 0); g.addColorStop(0, 'rgba(255,220,150,.32)'); g.addColorStop(1, 'rgba(255,220,150,.05)');
    X.fillStyle = g; X.beginPath(); X.moveTo(lx, cy0 - 20); X.lineTo(SW + 100, cy0 - 360); X.lineTo(SW + 100, cy0 + 360); X.lineTo(lx, cy0 + 20); X.fill(); X.restore();
  }
  if (o.shadowCone && slide > .2) {
    const d = Math.hypot(cx - lx, cy - cy0), a = Math.atan2(cy - cy0, cx - lx), s = Math.asin(Math.min(.99, cr / d));
    X.save(); X.globalAlpha *= .55 * pr(slide, .2, .6); X.fillStyle = '#0a0612'; X.beginPath();
    const L = 1600; X.moveTo(cx + Math.cos(a - s + Math.PI / 2) * cr, cy + Math.sin(a - s + Math.PI / 2) * cr);
    X.lineTo(lx + Math.cos(a - s) * L, cy0 + Math.sin(a - s) * L); X.lineTo(lx + Math.cos(a + s) * L, cy0 + Math.sin(a + s) * L);
    X.lineTo(cx + Math.cos(a + s - Math.PI / 2) * cr, cy + Math.sin(a + s - Math.PI / 2) * cr); X.closePath(); X.fill(); X.restore();
  }
  X.save(); X.translate(lx, cy0); rr(-40, 40, 80, 200, 8, '#5a3a22'); line(0, -90, 0, -60, '#2a1e16', 4); rr(-50, -62, 100, 112, 18, '#3a3a44', '#22222a', 3); rr(-38, -50, 76, 88, 12, '#ffe08a'); rr(-56, -70, 112, 14, 5, '#22222a'); X.restore();
  glow(lx, cy0 - 6, 260, 260, '#ffc45a', .7);
  X.save(); X.translate(px, cy0 + pr2 + 10); rr(-10, 0, 20, 200, 6, '#8a5a30'); rr(-50, -8, 100, 16, 6, '#6a4424'); X.restore();
  const k2 = (px - lx) / (cx - lx), uy = (cy - cy0) * k2, hw = cr * k2;
  pearl(px, cy0, pr2, t, { vert: 1, u: o.shadowCone ? clamp(uy * 2.1 / hw, -9, 9) : 9 });
  if (o.cheese ?? 1) { X.save(); X.translate(cx, cy); X.rotate(.2); cheeseFace(0, 0, cr, { bite: 1 }); X.restore(); }
  if (o.momo) momo(cx - 300, 760, .7, t, Object.assign({ hat: 1, noShadow: true, look: [.6, -.4], mood: 'determined', arms: 'hold' }, o.momo));
  return { lx, cx, cy, px, cy0 };
}
SS(LS(52) - .1, 'lantern is the sun, cheese is the earth, pearl is the moon', () => {
  const t = GT, su = W(52, /sun/), ea = W(52, /earth/), mo = W(52, /moon/);
  demo(t, { slide: 0, momo: { arms: t > mo ? 'point' : t > ea ? 'hold' : 'out' } });
  popLabel(t, su - .05, 'SUN', 340, 330, 100, '#ffd23a', { rot: -4 });
  popLabel(t, ea - .05, 'EARTH', 1060, 700, 100, '#7fd6ff', { rot: 3 });
  popLabel(t, mo - .05, 'MOON', 1560, 380, 100, '#ffffff', { rot: -3 });
  hud(t);
});
SS(LS(53) - .1, 'rocco: my pearl? fine, be careful', () => {
  const t = GT, fi = W(53, /fine/);
  fe(t, [[LS(53) - .1, 2.6, 960, 690], [LE(53) + .2, 2.8, 960, 690]], { screen: { spot: 1 } }, P => {
    mMomo(800, GY - 74, .6, t, { dir: 1, look: [.6, 0], mood: 'happy', hat: 1, talk: 0, arms: 'out' });
    rocHold(1060, GY - 10, .55, t, { dir: -1, mood: t > fi ? 'sad' : 'shock', pearl: t < fi + .4, droop: t > fi });
    if (t > fi + .1) pearl(lerp(1030, 880, E.io(pr(t, fi + .1, fi + .6))), lerp(GY - 140, GY - 160, E.io(pr(t, fi + .1, fi + .6))), 14, t, {});
  });
  hud(t);
});
SS(LS(54) - .1, 'momo slides the cheese between light and pearl', () => {
  const t = GT;
  demo(t, { slide: .45 * E.io(pr(t, LS(54), LE(54) + .4)), shadowCone: true, momo: { arms: 'hold' } });
  hud(t);
});
SS(LS(55) - .1, 'the shadow takes a bite out of the pearl', () => {
  const t = GT, bi = W(55, /bite/);
  X.save(); X.translate(960, 540); X.scale(lerp(1, 2.2, E.io(pr(t, LS(55) - .1, bi))), lerp(1, 2.2, E.io(pr(t, LS(55) - .1, bi)))); X.translate(-lerp(960, 1480, E.io(pr(t, LS(55) - .1, bi))), -lerp(540, 600, E.io(pr(t, LS(55) - .1, bi))));
  demo(t, { slide: lerp(.45, .6, E.io(pr(t, LS(55), bi + .2))), shadowCone: true });
  X.restore();
  popLabel(t, bi - .05, 'A BITE!', 960, 180, 120, '#ffd23a', { rot: -3 });
  hud(t);
});
SS(LS(56) - .1, 'mrs hop: just like the moon!', () => {
  const t = GT;
  fe(t, [[LS(56) - .1, 1.8, 1000, 680], [LE(56) + .2, 2.0, 1000, 680]], { screen: { spot: 1 } }, P => {
    hop(1080, GY + 10, .62, t, { dir: -1, look: [.5, -.2], mood: 'shock' });
    bo(BOX + 60, GY + 18, .55, t, { dir: -1, look: [.5, 0], talk: 0 });
    crowd(t, { face: 700, hop: .5 });
    rocHold(1250, GY - 10, .55, t, { dir: -1, mood: 'shock', talk: 0 });
  });
  hud(t);
});
SS(LS(57) - .1, 'momo: it is called an eclipse', () => {
  const t = GT, no = W(57, /nobody/), sh = W(57, /shadow/), ec = W(57, /eclipse/);
  bg('#0a0c22');
  const r = rng(5); X.save(); X.fillStyle = '#fff'; for (let i = 0; i < 120; i++) { X.globalAlpha = .3 + .6 * r(); X.fillRect(r() * SW, r() * SH, 2.5, 2.5); } X.restore();
  glow(150, 540, 420, 420, '#ffcf5a', .8); circ(150, 540, 150, '#ffe27a'); circ(150, 540, 120, '#fff3b8');
  earthG(900, 540, 130);
  const mk2 = E.io(pr(t, LS(57), sh + .3)), mx = lerp(1450, 1600, mk2), my = lerp(260, 540, mk2);
  X.save(); X.globalAlpha *= .8 * pr(t, LS(57) - .1, LS(57) + .5); X.fillStyle = '#05040e'; X.beginPath(); X.moveTo(900, 410); X.lineTo(1900, 470); X.lineTo(1900, 610); X.lineTo(900, 670); X.closePath(); X.fill(); X.restore();
  drawMoon(mx, my, 70, my > 500 ? 0 : (my - 540) / 70 * .9, { halo: .6 });
  popLabel(t, LS(57) - .05, 'SUN', 150, 800, 70, '#ffd23a');
  popLabel(t, LS(57) + .1, 'EARTH', 900, 760, 70, '#7fd6ff');
  popLabel(t, sh - .05, "EARTH'S SHADOW", 1500, 360, 64, '#cfc6ff', { rot: -2 });
  popLabel(t, ec - .05, 'ECLIPSE!', 960, 160, 160, '#ff8a5a', { rot: -3 });
  hud(t);
});
SS(LS(58) - .1, 'grandpa: shadows always move on. look up', () => {
  const t = GT, lu = W(58, /look/);
  fe(t, [[LS(58) - .1, 2.6, 640, 690], [lu, 1.4, 900, 500], [LE(58) + .2, 1.3, 1000, 470]], { screen: { spot: 1 } }, P => {
    grandpa(GPX, GY - 74, .5, t, { look: t > lu - .3 ? [.4, -1] : [.6, 0] });
    mMomo(760, GY - 74, .6, t, { dir: 1, look: [.3, -1], mood: 'happy', hat: 1, talk: 0 });
    crowd(t, { look: t > lu ? -1 : 0 });
  });
  hud(t);
});
SS(LS(59) - .1, 'the moon comes back, big and bright', () => {
  const t = GT, br = W(59, /bright/);
  fe(t, [[LS(59) - .1, 1.6, 1250, 380], [br - .3, 1.05, 960, 520], [LE(59) + .2, 1.0, 960, 540]], { screen: { spot: 1 } }, P => {
    mMomo(MX0, GY, .6, t, { look: [.4, -1], mood: t > br ? 'happyEyes' : 'happy', hat: 1, arms: t > br ? 'up' : 'down', talk: 0 });
    hop(HOPX, GY + 10, .55, t, { look: [.2, -1], hop: t > br ? 1 : 0, talk: 0 });
    bo(BOX, GY + 18, .55, t, { look: [.4, -1], talk: 0 });
    crowd(t, { look: -1, hop: t > br ? 1 : 0 });
    grandpa(GPX, GY - 74, .5, t, { look: [.4, -1], talk: 0 });
  });
  if (t > br) { sparkles(960, 360, t, br, 420, 10); post.flash('#fff6d8', .25 * (1 - pr(t, br, br + .4))); }
  hud(t);
});
SS(LS(60) - .1, 'clue three: case closed', () => {
  const t = GT, cc = W(60, /case/);
  cork();
  for (let j = 0; j < 4; j++) suspectCard(j, 330 + j * 420, 560, t, { x: j < 3 ? 1 : 0, q: j === 3 ? 1 - pr(t, LS(60), LS(60) + .3) : 0, ok: j === 3 ? pr(t, cc - .1, cc + .3) : 0, mood: j === 3 ? 'happyEyes' : null }, 1);
  const k = pop(t, cc, .35);
  if (k > 0) { X.save(); X.translate(960, 230); X.rotate(-.06); X.scale(k, k); rr(-420, -80, 840, 160, 20, 'rgba(255,255,255,.9)', '#e2483a', 12); gl('CASE CLOSED!', { f: 'fr7', s: 100, x: 0, y: 4, c: '#e2483a' }); X.restore(); }
  hud(t);
});
SS(LS(61) - .15, 'mrs hop: let us share the moon cheese', () => {
  const t = GT, to = W(61, /together/);
  fe(t, [[LS(61) - .15, 1.8, 1180, 640], [LE(61) + .2, 1.6, 1160, 620]], { u: 9 }, P => {
    hop(HOPX, GY + 10, .6, t, { dir: -1, look: [.6, -.2], hop: t > to ? .6 : 0 });
    mMomo(MX0, GY, .6, t, { look: [.6, -.2], mood: 'happyEyes', hat: 1, talk: 0, arms: t > to ? 'up' : 'down' });
    bo(BOX, GY + 18, .55, t, { look: [.6, -.2], talk: 0 });
    pip(CX + 60, GY - 250 + Math.sin(t * 3) * 10, .55, t, { fly: 1, talk: 0 });
    grandpa(MX0 - 300, GY + 20, .5, t, { look: [.6, 0], talk: 0 });
  });
  popLabel(t, to, 'TOGETHER!', 960, 200, 110, '#ffd23a', { rot: -3 });
  hud(t);
});
SS(LS(62) - .1, 'rocco: sorry i blamed you', () => {
  const t = GT;
  fe(t, [[LS(62) - .1, 3.2, 1560, 720], [LE(62) + .2, 3.4, 1560, 720]], { u: 9 }, P => {
    rocHold(1600, GY, .6, t, { dir: -1, mood: 'sad', droop: true, look: [.4, .4] });
  });
  hud(t);
});
SS(LS(63) - .1, 'momo: want the first slice?', () => {
  const t = GT, sl = W(63, /slice/);
  fe(t, [[LS(63) - .1, 2.2, 1350, 700], [LE(63) + .2, 2.3, 1350, 700]], { u: 9, cheese: { bite: 1 } }, P => {
    mMomo(1260, GY, .6, t, { look: [.6, -.1], mood: 'happyEyes', hat: 1, arms: t > sl - .2 ? 'hold' : 'down' });
    rocHold(1500, GY, .6, t, { dir: -1, mood: t > sl ? 'happy' : 'sad', look: [.5, 0], talk: 0 });
  });
  hud(t);
});
SS(LS(64) - .1, 'rocco takes a very big bite', () => {
  const t = GT, bi = W(64, /bite/);
  const lean = E.io(pr(t, LS(64), bi)) * (1 - E.io(pr(t, bi + .2, bi + .6)));
  fe(t, [[LS(64) - .1, 2.4, CX + 60, 700], [bi, 3.0, CX + 40, 690], [LE(64) + .2, 2.8, CX + 40, 690]], { u: 9, cheese: { bite: 1, big: E.back(pr(t, bi, bi + .15)) } }, P => {
    rocHold(CX + 170 - lean * 60, GY - 104 + lean * 20, .55, t, { dir: -1, mood: t > bi ? 'happy' : 'smug', tilt: -lean * .4, talk: t > bi && t < bi + .3 ? 1 : 0, noShadow: true });
    mMomo(MX0, GY, .6, t, { look: [.6, -.3], mood: t > bi ? 'shock' : 'happy', hat: 1, talk: 0 });
  });
  if (t > bi) post.flash('#ffffff', .4 * (1 - pr(t, bi, bi + .15)));
  popLabel(t, bi - .03, 'CHOMP!!!', 1300, 240, 170, '#ffd23a', { rot: 8 });
  hud(t);
});
SS(LS(65) - .1, 'momo: now you ate the moon', () => {
  const t = GT, mo = W(65, /moon/);
  const P = PAL.fest;
  X.save(); camMove(t, [[LS(65) - .1, 1.0, 960, 540], [LE(65) + .3, 1.08, 960, 520]]);
  sky(P, t, { stars: 1, cloudA: .4 });
  drawMoon(960, 380, 200, 9);
  const up = E.io(pr(t, LS(65), mo));
  X.save(); X.translate(960, lerp(980, 380, up)); X.rotate(-.12 * (1 - up)); cheeseFace(0, 0, 205, { bite: 1.6 }); X.restore();
  rocco(1600, 1130, 1.5, t, { dir: -1, mood: 'happy', laugh: t > mo, look: [-.6, -.8], noShadow: true });
  momo(330, 1130, 1.5, t, { hat: 1, mood: t > mo ? 'happyEyes' : 'happy', look: [.6, -.8], arms: 'point', noShadow: true });
  X.restore();
  if (t > mo) sparkles(960, 380, t, mo, 300, 8);
  hud(t);
});
SS(LS(66) - .1, 'the end', () => {
  const t = GT, t0 = LS(66) - .1;
  bg('#101640');
  const r = rng(4); X.save(); X.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { X.globalAlpha = .3 + .6 * r(); X.fillRect(r() * SW, r() * SH, 3, 3); } X.restore();
  const k = pop(t, t0, .5);
  X.save(); X.translate(960, 420); X.scale(k, k); drawMoon(0, 0, 200, 9); X.restore();
  label('THE END', 960, 780, 180 * pop(t, t0 + .25, .45), '#ffd23a', Math.min(1, pop(t, t0 + .25, .45)), { rot: -2 });
  X.save(); X.globalAlpha *= pr(t, t0 + .8, t0 + 1.2); gl('a Momo mystery', { f: 'fr6', s: 44, x: 960, y: 900, c: '#cfd6ff' }); X.restore();
  const km = pop(t, t0 + .5, .5); if (km > 0) { X.save(); X.translate(380, 980); X.scale(km, km); momo(0, 0, .8, t, { hat: 1, arms: 'wave', mood: 'happyEyes', noShadow: true }); X.restore(); }
  const kr = pop(t, t0 + .7, .5); if (kr > 0) { X.save(); X.translate(1540, 980); X.scale(kr, kr); rocco(0, 0, .75, t, { dir: -1, mood: 'happy', wingUp: true, noShadow: true }); X.restore(); }
});

(function sfx() {
  const at = (t, k, g = .6, d = 0) => { if (t < 900) cue(t, k, g, d); };
  at(W(0, /bite/), 'pop', .5);
  at(LS(1) - .1, 'whoosh', .4);
  at(W(2, /turned/), 'whoosh', .6, .5);
  at(FRZ, 'scratch', .9);
  at(T_CARD, 'impact', .5);
  at(T_CARD + .1, 'pop', .4); at(T_CARD + .35, 'pop', .4);
  at(LS(4) - .2, 'roll', .5, 1.0);
  at(W(5, /lanterns/), 'pop', .4); at(W(5, /music/), 'pop', .4); at(W(5, /moon/), 'chime', .5);
  at(W(7, /cheese/), 'chime', .4);
  at(W(8, /paws/), 'pop', .5);
  at(W(9, /never/), 'chime', .35);
  at(W(11, /chomp/), 'chomp', 1);
  at(W(15, /bunny/), 'pop', .4); at(W(15, /bird/), 'pop', .4); at(W(15, /shell/), 'whoosh', .4);
  at(W(16, /pearl/), 'chime', .4);
  at(W(17, /gasped/), 'pop', .5);
  at(LS(19), 'riser', .4, 2.4);
  at(W(20, /ate/), 'impact', .5);
  at(W(24, /knot/), 'boing', .8);
  at(W(26, /dark/), 'impact', .6);
  at(W(27, /prove/), 'whoosh', .4);
  at(LS(29) - .1, 'riser', .4, .9); at(W(29, /detective/), 'chime', .6);
  for (let i = 0; i < 4; i++) at(LS(30) + .05 + i * .2, 'pop', .4);
  at(LE(32) - .15, 'knock', .7); at(LE(34) - .15, 'knock', .7); at(LE(37) - .15, 'knock', .7);
  at(W(37, /spoon/), 'pop', .4);
  at(W(38, /momo/), 'impact', .5);
  at(W(40, /bumpy/), 'pop', .5); at(W(40, /smooth/), 'chime', .4);
  at(LS(41) - .1, 'chime', .6); at(LS(44) - .1, 'chime', .6);
  at(W(42, /high/), 'whoosh', .5);
  at(W(43, /red/), 'impact', .35);
  at(W(45, /shadow/), 'chime', .5);
  at(LS(47), 'whoosh', .35);
  at(W(49, /stopped/), 'pop', .3);
  at(W(50, /sorry/) + .1, 'chime', .45);
  at(W(52, /sun/), 'pop', .4); at(W(52, /earth/), 'pop', .4); at(W(52, /moon/), 'pop', .4);
  at(LS(54), 'whoosh', .35, 1.2);
  at(W(55, /bite/), 'impact', .4);
  at(W(57, /eclipse/), 'chime', .6);
  at(W(59, /bright/), 'chime', .6);
  at(W(60, /case/), 'knock', .9);
  at(W(64, /bite/), 'chomp', 1);
  at(W(65, /moon/), 'pop', .5);
})();
