'use strict';
const PAL = { ink: '#0b0b0d', ink2: '#16161b', bone: '#f1eee6', lime: '#c9ff2f', dim: '#2b2b33' };
const SS = (t, name, fn, o = {}) => S(t, name, fn, Object.assign({ push: 0, punch: false, nocut: true }, o));

function clipR(x, y, w, h, fn) { X.save(); X.beginPath(); X.rect(x, y, w, h); X.clip(); fn(); X.restore(); }
function txW(str, f, s, tr = 0) { return tw(str, f, s, tr) - tr; }
function riseT(str, o, q, pad = 24) {
  if (q <= 0) return;
  const ch = cap(o.f, o.s) * (o.sy ?? 1), w = txW(str, o.f, o.s, o.tr || 0);
  const x0 = o.al === 'l' ? o.x : o.al === 'r' ? o.x - w : o.x - w / 2;
  const off = (1 - q) * (ch + pad * 2);
  clipR(x0 - 60, o.y - ch / 2 - pad, w + 120, ch + pad * 2, () => gl(str, Object.assign({}, o, { y: o.y + off })));
}
function riseL(str, o, t, t0, stag = .035, dur = .45, ease = E.expo) {
  const ch = cap(o.f, o.s) * (o.sy ?? 1), w = txW(str, o.f, o.s, o.tr || 0), pad = 24;
  const x0 = o.al === 'l' ? o.x : o.al === 'r' ? o.x - w : o.x - w / 2;
  const L = lettersAt(str, o.f, o.s, o.tr || 0, x0 + w / 2);
  clipR(x0 - 60, o.y - ch / 2 - pad, w + 120, ch + pad * 2, () => {
    [...str].forEach((c, i) => {
      const q = ease((t - t0 - stag * i) / dur);
      if (q <= 0 || c === ' ') return;
      const yf = tt => (1 - ease((tt - t0 - stag * i) / dur)) * (ch + pad * 2);
      glS(c, Object.assign({}, o, { al: 'c', x: L[i][0], y: o.y + yf(t) }), 0, dpf(yf, t), 8);
    });
  });
}
function typed(str, p, blink = true) {
  const n = Math.floor(clamp(p) * str.length + 1e-6);
  return str.slice(0, n) + (blink && p < 1.15 && Math.floor(GT * 4) % 2 === 0 ? '_' : '');
}
function inkBg(a = 1, scroll = 0) {
  bg(PAL.ink);
  X.save(); X.globalAlpha *= .05 * a; X.strokeStyle = PAL.bone; X.lineWidth = 1; X.beginPath();
  for (let x = 0; x <= SW; x += 90) { X.moveTo(x, -400); X.lineTo(x, SH + 400); }
  const o = ((scroll % 90) + 90) % 90;
  for (let y = -360 - o; y <= SH + 400; y += 90) { X.moveTo(-200, y); X.lineTo(SW + 200, y); }
  X.stroke(); X.restore();
}
function limeBg() {
  bg(PAL.lime);
  X.save(); X.globalAlpha *= .07; X.strokeStyle = PAL.ink; X.lineWidth = 1; X.beginPath();
  for (let x = 0; x <= SW; x += 90) { X.moveTo(x, -400); X.lineTo(x, SH + 400); }
  for (let y = -360; y <= SH + 400; y += 90) { X.moveTo(-200, y); X.lineTo(SW + 200, y); }
  X.stroke(); X.restore();
}
function hud(t, c, a = 1) {
  scr(() => {
    X.save(); X.globalAlpha *= a;
    const f = Math.floor(t * FPS), ss = String(Math.floor(t)).padStart(2, '0'), ff = String(f % FPS).padStart(2, '0');
    gl('USMAN HAIDER', { f: 'mono', s: 22, x: 60, y: 72, al: 'l', c, tr: 2 });
    gl('REEL / 2026', { f: 'mono', s: 22, x: SW - 60, y: 72, al: 'r', c, tr: 2 });
    gl(`00:${ss}:${ff}`, { f: 'mono', s: 22, x: 60, y: SH - 70, al: 'l', c, tr: 2 });
    const b = Math.floor(t * 2), ph = t * 2 - b;
    for (let i = 0; i < 4; i++) {
      const on = b % 4 === i, x = SW - 60 - (3 - i) * 26 - 14;
      rect(x, SH - 80, 14, 14, c, on ? 1 - .55 * ph : .25);
    }
    X.restore();
  });
}
function hudSplit(t, pathFn, cIn, cOut, a = 1) {
  const pIn = new Path2D(); pathFn(pIn);
  const pOut = new Path2D(); pOut.rect(-400, -400, SW + 800, SH + 800); pathFn(pOut);
  scr(() => { X.save(); X.clip(pOut, 'evenodd'); hud(t, cOut, a); X.restore(); X.save(); X.clip(pIn); hud(t, cIn, a); X.restore(); });
}
function zblur(fn, amt, cx, cy, n = 9) {
  if (amt < .004) { fn(); return; }
  const tr = X.getTransform();
  const A = layer('zbA', SW, SH, () => { X.setTransform(tr); fn(); });
  const px = tr.a * cx + tr.c * cy + tr.e, py = tr.b * cx + tr.d * cy + tr.f;
  const B = layer('zbB', SW, SH, () => {
    X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'lighter'; X.globalAlpha = 1 / n;
    for (let i = 0; i < n; i++) { const z = 1 + amt * i / (n - 1); X.drawImage(A, px - px * z, py - py * z, A.width * z, A.height * z); }
  });
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(B, 0, 0); X.restore();
}
function pill(str, cx, cy, q, fill, col, h = 76) {
  if (q <= 0) return;
  const s = 30, w = txW(str, 'mono', s, 2) + 64;
  X.save(); X.translate(cx, cy); X.scale(q, q);
  rr(-w / 2, -h / 2, w, h, h / 2, fill);
  gl(str, { f: 'mono', s, x: 0, y: 0, c: col, tr: 2 });
  X.restore();
}

const HSK = [[1.46, 0], [1.66, -46], [2.14, SH + 34], [2.42, SH]];
const hookScroll = t => KS(HSK, t);
function hookA(t) {
  const w1 = 960, [L, s] = lettersW('WEBSITES', 'cond', w1, 4, 60), sy = 1.18, ch = cap('cond', s) * sy, y1 = 900;
  clipR(-100, y1 - ch / 2 - 30, SW + 200, ch + 60, () => {
    [...'WEBSITES'].forEach((c, i) => {
      const t0 = .04 + .055 * i, yf = tt => -(1 - E.expo((tt - t0) / .42)) * (ch + 80);
      if (t < t0) return;
      glS(c, { f: 'cond', s, sy, x: L[i][0], y: y1 + yf(t), c: PAL.bone }, 0, dpf(yf, t), 8);
    });
  });
  const s2 = fitS("SHOULDN'T", 'heavy', 960), y2 = y1 + ch / 2 + 60 + cap('heavy', s2) / 2;
  riseL("SHOULDN'T", { f: 'heavy', s: s2, x: 60, y: y2, al: 'l', c: PAL.lime }, t, .5, .03, .4);
  const lq = E.expo((t - 1.0) / .45);
  if (lq > 0) rect(60, y1 + ch / 2 + 22, 960 * lq, 6, PAL.bone);
  const mq = clamp((t - 1.12) / .5);
  if (mq > 0) gl(typed('// A SHORT REEL ABOUT MOVING THINGS', mq), { f: 'mono', s: 26, x: 60, y: y2 + 150, al: 'l', c: PAL.bone, a: .75, tr: 1 });
  const aq = E.o3((t - 1.0) / .3);
  if (aq > 0) gl('01', { f: 'mono', s: 26, x: 60, y: y1 - ch / 2 - 70, al: 'l', c: PAL.lime, a: aq });
}
function hookB(t) {
  const sA = fitS('SIT', 'cond', 560), syA = 1.25, chA = cap('cond', sA) * syA, yA = 640 + chA / 2;
  const sB = fitS('STILL.', 'heavy', 960), chB = cap('heavy', sB), yB = yA + chA / 2 + 70 + chB / 2;
  const ex = clamp((t - 3.22) / .5);
  const kA = E.i3(ex);
  gl('SIT', { f: 'cond', s: sA, sy: syA, x: 60, y: yA - 1500 * kA, al: 'l', c: PAL.bone, a: 1 - kA * .3 });
  const shake = t > 2.5 && t < 3.22 ? clamp((t - 2.5) / .7) : 0;
  const L = lettersAt('STILL.', 'heavy', sB, 0, 60 + txW('STILL.', 'heavy', sB) / 2);
  [...'STILL.'].forEach((c, i) => {
    const Rr = rng(40 + i), ang = -Math.PI / 2 + (Rr() - .5) * 2.2, sp = 1700 + Rr() * 1300, spin = (Rr() - .5) * 140;
    const kk = tt => E.i3(clamp((tt - 3.22 - .03 * i) / .45));
    let x = L[i][0], y = yB, rot = 0;
    if (shake > 0) { const j = jit(7 + i, 7 * shake); x += j[0]; y += j[1]; }
    const k = kk(t);
    x += Math.cos(ang) * sp * k; y += Math.sin(ang) * sp * k; rot = spin * k;
    const vx = dpf(tt => Math.cos(ang) * sp * kk(tt), t), vy = dpf(tt => Math.sin(ang) * sp * kk(tt), t);
    glS(c, { f: 'heavy', s: sB, x, y, rot, c: i === 5 ? PAL.lime : PAL.bone }, vx, vy, 9);
  });
  if (t > 2.5 && t < 3.22) {
    const q = clamp((t - 2.5) / .25);
    gl(typed('[ IDLE ]', q, false), { f: 'mono', s: 28, x: 60, y: yB + chB / 2 + 90, al: 'l', c: PAL.lime, tr: 3, a: Math.floor(GT * 6) % 2 ? 1 : .5 });
  }
}
function hookWorld(t) {
  const sc = hookScroll(t), v = dpf(hookScroll, t);
  inkBg(1, -sc);
  const draw = () => { X.save(); X.translate(0, -sc); hookA(t); X.translate(0, SH); hookB(t); X.restore(); };
  if (Math.abs(v) > 2) fx(draw, { dy: -v, n: 14 }); else draw();
}

SS(0.00, 'hook: websites shouldn\'t', (u) => {
  const t = u;
  hookWorld(t);
  hud(t, PAL.bone, .7);
});

SS(2.00, 'still: sit still', (u) => {
  const t = 2 + u;
  hookWorld(t);
  if (t > 3.5) {
    const k = E.io((t - 3.5) / .5), Y = lerp(SH + 260, -150, k);
    X.save(); X.fillStyle = PAL.lime; X.beginPath();
    X.moveTo(-200, Y + 130); X.lineTo(SW + 200, Y - 130); X.lineTo(SW + 200, SH + 400); X.lineTo(-200, SH + 400); X.closePath(); X.fill(); X.restore();
    hudSplit(t, pth => { pth.moveTo(-200, Y + 130); pth.lineTo(SW + 200, Y - 130); pth.lineTo(SW + 200, SH + 400); pth.lineTo(-200, SH + 400); pth.closePath(); }, PAL.ink, PAL.bone, .7);
  } else hud(t, PAL.bone, .7);
});

function nameBlock(t, o = {}) {
  const sU = fitS('USMAN', 'cond', 960), sy = 1.12, chU = cap('cond', sU) * sy;
  const sH = fitS('HAIDER', 'cond', 960), chH = cap('cond', sH) * sy;
  const yU = 560 + chU / 2, yH = yU + chU / 2 + 34 + chH / 2;
  gl(typed("HI, I'M", clamp((t - 4.08) / .3)), { f: 'mono', s: 34, x: 60, y: 470, al: 'l', c: PAL.ink, tr: 3 });
  riseL('USMAN', { f: 'cond', s: sU, sy, x: 60, y: yU, al: 'l', c: PAL.ink }, t, 4.32, .04, .5);
  riseL('HAIDER', { f: 'cond', s: sH, sy, x: 60, y: yH, al: 'l', c: PAL.ink }, t, 4.82, .04, .5);
  const lq = E.expo((t - 5.5) / .5), yL = yH + chH / 2 + 50;
  if (lq > 0) rect(60, yL, 960 * lq, 6, PAL.ink);
  if (t > 5.62) gl(typed('WEB & MOTION DEVELOPER', (t - 5.62) / .45), { f: 'mono', s: 38, x: 60, y: yL + 70, al: 'l', c: PAL.ink, tr: 2 });
  const tags = [['MOTION WEBSITES', 6.0], ['3D / WEBGL', 6.5], ['KINETIC VIDEO', 7.0]];
  tags.forEach(([s, t0], i) => {
    const q = E.back((t - t0) / .35);
    const w = txW(s, 'mono', 30, 2) + 64;
    pill(s, 60 + w / 2, yL + 190 + i * 100, q, PAL.ink, PAL.lime);
  });
  return { yU, yH, chU, chH };
}
function marquee(t, y, h, str, fill, col, speed, s = 34, q = 1) {
  if (q <= 0) return;
  X.save(); X.beginPath(); X.rect(-400, y - h * q / 2, SW + 800, h * q); X.clip();
  rect(-200, y - h / 2, SW + 400, h, fill);
  const unit = str + '   ✦   ', uw = tw(unit, 'mono', s, 2);
  let x = -((t * speed) % uw) - uw;
  while (x < SW + uw) { gl(unit, { f: 'mono', s, x, y, al: 'l', c: col, tr: 2 }); x += uw; }
  X.restore();
}
const IRIS = { x: 540, y: 960 };
SS(4.00, 'name: Usman Haider', (u) => {
  const t = 4 + u;
  const p = clamp((t - 7.42) / .58), zi = 1 + 1.1 * E.i3(p), r = 1240 * E.i3(p);
  const lift = 150 * (1 - E.expo((t - 4) / .8));
  zblur(() => {
    limeBg();
    X.save();
    X.translate(IRIS.x, IRIS.y); X.scale(zi, zi); X.translate(-IRIS.x, -IRIS.y);
    X.save(); X.translate(0, lift); nameBlock(t); X.restore();
    marquee(t, 300, 96, 'MOTION WEBSITES   ✦   3D / WEBGL   ✦   KINETIC VIDEO', PAL.ink, PAL.lime, 140, 34, E.expo((t - 4.02) / .45));
    X.restore();
    if (p > 0) circ(IRIS.x, IRIS.y, r, PAL.ink);
  }, .22 * E.i3(p), IRIS.x, IRIS.y);
  if (p > 0) {
    hudSplit(t, pth => pth.arc(IRIS.x, IRIS.y, r, 0, Math.PI * 2), PAL.bone, PAL.ink, .75);
  } else hud(t, PAL.ink, .75);
});

const BRW = { x: 60, y: 640, w: 960, h: 830, bar: 58 };
const PSK = [[8.85, 0], [9.25, 760], [9.85, 760], [10.25, 1520], [10.85, 1520], [11.3, 2280]];
function orb(t, cx, cy, r, a = 1, o = {}) {
  const ay = t * .9 + (o.spin || 0), ax = .38 + .12 * Math.sin(t * .8), wob = o.wob || 0, lw = o.lw || 2.2;
  const cA = Math.cos(ay), sA = Math.sin(ay), cX = Math.cos(ax), sX = Math.sin(ax);
  const P3 = (th, ph) => {
    let rr0 = 1 + wob * .16 * Math.sin(3 * th + t * 2.4) * Math.cos(2 * ph + t * 1.7);
    let x = Math.cos(th) * Math.cos(ph) * rr0, y = Math.sin(th) * rr0, z = Math.cos(th) * Math.sin(ph) * rr0;
    let x2 = x * cA + z * sA, z2 = -x * sA + z * cA;
    let y2 = y * cX - z2 * sX, z3 = y * sX + z2 * cX;
    const f = 3.2 / (3.2 + z3);
    return [cx + x2 * r * f, cy + y2 * r * f, z3];
  };
  const back = new Path2D(), front = new Path2D();
  const seg = (A, B) => { const pth = (A[2] + B[2]) > 0 ? back : front; pth.moveTo(A[0], A[1]); pth.lineTo(B[0], B[1]); };
  const NM = 18, NS = 28;
  for (let j = 0; j < NM; j++) {
    const ph = j / NM * Math.PI * 2; let prev = null;
    for (let i = 0; i <= NS; i++) { const p = P3(-Math.PI / 2 + Math.PI * i / NS, ph); if (prev) seg(prev, p); prev = p; }
  }
  for (let k = 1; k < 10; k++) {
    const th = -Math.PI / 2 + Math.PI * k / 10; let prev = null;
    for (let i = 0; i <= 40; i++) { const p = P3(th, i / 40 * Math.PI * 2); if (prev) seg(prev, p); prev = p; }
  }
  const ga = X.globalAlpha * a;
  X.save(); X.lineCap = 'round'; X.strokeStyle = PAL.lime;
  X.globalAlpha = ga * .22; X.lineWidth = lw * .7; X.stroke(back);
  X.globalCompositeOperation = 'lighter';
  X.globalAlpha = ga * .18; X.lineWidth = lw * 4; X.stroke(front);
  X.globalAlpha = ga; X.lineWidth = lw; X.stroke(front);
  X.restore();
  const oa = t * 1.6, orx = r * 1.42, ory = r * .34;
  X.save(); X.globalAlpha *= a * .55; X.strokeStyle = PAL.bone; X.lineWidth = 1.5;
  X.beginPath(); X.ellipse(cx, cy, orx, ory, -.32, 0, Math.PI * 2); X.stroke(); X.restore();
  const ox = Math.cos(oa) * orx, oy = Math.sin(oa) * ory, rc = Math.cos(-.32), rs = Math.sin(-.32);
  circ(cx + ox * rc - oy * rs, cy + ox * rs + oy * rc, 9 * (r / 380), PAL.bone, null, 0, a);
}
const ORB = { cx: 540, cy: 902, r: 380 };
function webPage(t, R0, ps) {
  const { x, y, w, h } = R0, top = y - ps;
  rect(x, top, w, 2280, PAL.ink2);
  const hq = E.expo((t - 8.2) / .5);
  gl('UH/', { f: 'mono', s: 26, x: x + 40, y: top + 52, al: 'l', c: PAL.bone });
  for (let i = 0; i < 3; i++) rect(x + w - 80, top + 40 + i * 10, 40, 3, PAL.bone);
  const hs = fitS('HELLO.', 'heavy', 760);
  riseT('HELLO.', { f: 'heavy', s: hs, x: x + 40, y: top + 300, al: 'l', c: PAL.bone }, hq);
  circ(x + w - 210, top + 560 + ps * .45, 150 * clamp((t - 8.35) / .4 + .001), PAL.lime);
  gl('MOTION THAT FOLLOWS YOUR SCROLL', { f: 'mono', s: 24, x: x + 40, y: top + 450, al: 'l', c: PAL.bone, a: .7 * hq });
  const s1 = top + 760;
  [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([cx0, cy0], i) => {
    const vis = clamp(((y + h) - (s1 + 80 + cy0 * 330)) / 420);
    const k = E.o3(vis), dir = cx0 ? 1 : -1;
    const bx = x + 40 + cx0 * (w / 2 - 20) + dir * 300 * (1 - k), by = s1 + 60 + cy0 * 330;
    X.save(); X.globalAlpha *= k;
    rr(bx, by, w / 2 - 60, 290, 22, PAL.dim);
    rr(bx + 26, by + 26, 70, 70, 14, i === 1 ? PAL.lime : PAL.bone, null, 0, i === 1 ? 1 : .85);
    rect(bx + 26, by + 200, (w / 2 - 120) * (.5 + .4 * ((i * 37) % 10) / 10), 14, PAL.bone, .5);
    rect(bx + 26, by + 232, (w / 2 - 120) * .45, 14, PAL.bone, .3);
    X.restore();
  });
  const s2 = top + 1520, ms = fitS('SCROLL ✦ SCROLL ✦', 'cond', 1400);
  clipR(x, s2, w, 760, () => {
    const off = (ps - 760) * .9;
    gl('SCROLL ✦ SCROLL ✦ SCROLL', { f: 'cond', s: ms, sy: 1, x: x + 40 - off, y: s2 + 260, al: 'l', c: PAL.bone });
    gl('PIN ✦ PARALLAX ✦ PIN ✦ PARALLAX', { f: 'cond', s: ms * .55, x: x - 900 + off * 1.2, y: s2 + 520, al: 'l', c: PAL.lime });
  });
  return top + 2280;
}
SS(8.00, 'web: motion websites', (u) => {
  const t = 8 + u;
  const zq = E.expo(u / .7), z = lerp(.22, 1, zq);
  const ex = E.io(clamp((t - 11.38) / .62));
  const R0 = { x: lerp(BRW.x, 0, ex), y: lerp(BRW.y + BRW.bar, 0, ex), w: lerp(BRW.w, SW, ex), h: lerp(BRW.h - BRW.bar, SH, ex) };
  const rad = 26 * (1 - ex);
  zblur(() => {
  inkBg();
  X.save(); X.translate(W2, H2); X.scale(z, z); X.translate(-W2, -H2);
  const dTop = R0.y - (BRW.y + BRW.bar), dBot = (R0.y + R0.h) - (BRW.y + BRW.h);
  const sM = fitS('MOTION', 'cond', 960), chM = cap('cond', sM);
  const yM = BRW.y - 60 - chM / 2 + dTop;
  gl('01', { f: 'mono', s: 26, x: 60, y: yM - chM / 2 - 56, al: 'l', c: PAL.lime });
  gl('/ MOTION WEBSITES', { f: 'mono', s: 26, x: 110, y: yM - chM / 2 - 56, al: 'l', c: PAL.bone, a: .7 });
  riseL('MOTION', { f: 'cond', s: sM, x: 60, y: yM, al: 'l', c: PAL.bone }, t, 8.15, .035, .45);
  const sW = fitS('WEBSITES', 'cond', 960), chW = cap('cond', sW), yW = BRW.y + BRW.h + 60 + chW / 2 + dBot;
  riseL('WEBSITES', { f: 'cond', s: sW, x: 60, y: yW, al: 'l', c: PAL.lime, hollow: true, stroke: 3, sc: PAL.lime }, t, 8.5, .035, .45);
  const ps = KS(PSK, t), pv = dpf(tt => KS(PSK, tt), t);
  rr(R0.x - 1, R0.y - BRW.bar - 1, R0.w + 2, R0.h + BRW.bar + 2, rad, PAL.dim);
  rr(R0.x, R0.y - BRW.bar, R0.w, R0.h + BRW.bar, rad, '#1d1d23');
  for (let i = 0; i < 3; i++) circ(R0.x + 30 + i * 26, R0.y - BRW.bar / 2, 7, i === 0 ? PAL.lime : PAL.dim);
  rr(R0.x + 130, R0.y - BRW.bar / 2 - 15, R0.w - 260, 30, 15, PAL.ink2);
  X.save(); X.beginPath(); X.roundRect(R0.x, R0.y, R0.w, R0.h, [0, 0, rad, rad]); X.clip();
  const drawPage = () => {
    const s3 = webPage(t, { x: BRW.x, y: R0.y, w: BRW.w, h: R0.h }, ps);
    rect(R0.x - 400, s3, R0.w + 800, SH * 2, PAL.ink);
    const k = R0.w / SW;
    orb(t, R0.x + R0.w / 2, s3 + R0.h * (ORB.cy / SH), ORB.r * k, clamp((t - 10.9) / .3));
  };
  if (Math.abs(pv) > 2) fx(drawPage, { dy: -pv, n: 12 }); else drawPage();
  X.restore();
  if (t < 11.38) {
    const cxp = BRW.x + BRW.w - 150 + 20 * Math.sin(t * 2), cyp = BRW.y + 520 + 30 * Math.sin(t * 1.3);
    cursor(cxp, cyp, 1.3);
  }
  X.restore();
  }, .2 * (1 - zq), W2, H2);
  hud(t, PAL.bone, .7);
});

const FLY = t => t < 16 ? 1 + 6 * E.i3(clamp((t - 15.45) / .55)) : 7 + 32.7 * (t - 16);
function orbFull(t) {
  const beatK = Math.max(0, ...[12.5, 13, 13.5, 14, 14.5, 15, 15.5].map(b => t >= b ? Math.exp(-(t - b) * 9) : 0));
  const wob = clamp((t - 13.4) / .8) * (1 - clamp((t - 15.3) / .3));
  const z = FLY(t);
  orb(t, ORB.cx, ORB.cy, ORB.r * (1 + .05 * beatK) * z, 1, { wob, lw: 2.2 * Math.sqrt(z), spin: 2.2 * E.i3(clamp((t - 15.2) / .8)) });
  return beatK;
}
SS(12.00, '3d: webgl worlds', (u) => {
  const t = 12 + u;
  const z = FLY(t), pz = clamp((z - 1) / 6);
  zblur(() => {
  inkBg(1 - pz);
  const s3 = fitS('3D', 'cond', 1000), q3 = E.expo((t - 12.15) / .7);
  X.save(); X.translate(ORB.cx, ORB.cy); X.scale(z, z); X.translate(-ORB.cx, -ORB.cy);
  gl('3D', { f: 'cond', s: s3 * lerp(1.25, 1, q3), sy: 1.05, x: 540, y: 905, c: PAL.bone, hollow: true, stroke: 2.5, sc: PAL.bone, a: .28 * q3 });
  X.restore();
  [12.5, 13, 13.5, 14, 14.5, 15].forEach(b => {
    const k = (t - b) / .9; if (k < 0 || k > 1) return;
    circ(ORB.cx, ORB.cy, ORB.r * (1.02 + .55 * E.o3(k)), null, PAL.lime, 2, (1 - k) * .5);
  });
  orbFull(t);
  X.save(); X.translate(ORB.cx, ORB.cy); X.scale(z, z); X.translate(-ORB.cx, -ORB.cy);
  gl('02', { f: 'mono', s: 26, x: 60, y: 260, al: 'l', c: PAL.lime, a: E.o3((t - 12.1) / .3) });
  gl(typed('/ 3D & WEBGL', (t - 12.15) / .35, false), { f: 'mono', s: 26, x: 110, y: 260, al: 'l', c: PAL.bone, a: .7 });
  const sW = fitS('WEBGL', 'cond', 960), chW = cap('cond', sW) * .9;
  riseL('WEBGL', { f: 'cond', s: sW, sy: .9, x: 60, y: 1390 + chW / 2, al: 'l', c: PAL.bone }, t, 12.5, .04, .5);
  if (t > 13.0) gl(typed('WORLDS THAT RUN IN THE BROWSER', (t - 13.0) / .6), { f: 'mono', s: 30, x: 60, y: 1390 + chW + 80, al: 'l', c: PAL.lime, tr: 1 });
  X.restore();
  }, .35 * pz, ORB.cx, ORB.cy);
  hud(t, PAL.bone, .7);
});

const KW = [
  [16.0, 'TYPE', PAL.ink, PAL.bone],
  [16.5, 'THAT', PAL.lime, PAL.ink],
  [17.0, 'HITS', PAL.ink, PAL.lime],
  [17.5, 'ON THE', PAL.bone, PAL.ink],
  [18.0, 'BEAT.', PAL.lime, PAL.ink, 'x'],
];
function kWord(t, w, under) {
  const [t0, str, b, c] = w, u = t - t0;
  const s = fitS(str, 'cond', 980), maxCh = 1500, sy = Math.min(maxCh / cap('cond', s), str.length > 4 ? 2.2 : 2.6);
  const q = E.expo(u / .22), sc = lerp(1.45, 1, q);
  const exitK = E.i3(clamp((u - .4) / .1));
  if (b === PAL.ink) inkBg(); else bg(b);
  if (under) under();
  const txt = () => {
    X.save(); X.translate(W2 + (w[4] ? 1300 * exitK : 0), H2); X.scale(sc, sc * (w[4] ? 1 : 1 + .35 * exitK)); X.translate(-W2, -H2);
    gl(str, { f: 'cond', s, sy, x: W2, y: H2 + 20, c });
    X.restore();
  };
  if (u < .12) zblur(txt, .18 * (1 - u / .12), W2, H2);
  else if (exitK > 0) fx(txt, w[4] ? { dx: 260 * exitK, n: 12 } : { dy: 160 * exitK, n: 10 });
  else txt();
  return c;
}
function slideOut(t) { return E.i3(clamp((t - 19.6) / .4)); }
const LM = { x: 60 };
function letsMake(t) {
  const sL = fitS("LET'S", 'heavy', 560), chL = cap('heavy', sL);
  const sM2 = fitS('MAKE', 'heavy', 700), chM = cap('heavy', sM2);
  const yL = 520 + chL / 2, yM = yL + chL / 2 + 40 + chM / 2;
  [["LET'S", sL, yL, 19.72], ['MAKE', sM2, yM, 19.84]].forEach(([s0, ss, yy, t0]) => {
    const xf = tt => LM.x + 1300 * (1 - E.expo((tt - t0) / .55));
    if (t < t0) return;
    glS(s0, { f: 'heavy', s: ss, x: xf(t), y: yy, al: 'l', c: PAL.bone }, dpf(xf, t), 0, 10);
  });
  return yM + chM / 2;
}
SS(16.00, 'kinetic: type that hits on the beat', (u) => {
  const t = 16 + u;
  let hc = PAL.bone;
  if (t < 18.5) {
    const w = [...KW].reverse().find(k => t >= k[0]);
    hc = kWord(t, w, t < 16.25 ? () => { X.save(); X.globalAlpha *= 1 - E.o3(clamp((t - 16) / .25)); orbFull(t); X.restore(); } : null);
  } else {
    inkBg();
    const ok = slideOut(t), ovx = dpf(slideOut, t);
    gl('03', { f: 'mono', s: 26, x: 60, y: 420, al: 'l', c: PAL.lime, a: E.o3((t - 18.55) / .3) * (1 - ok) });
    gl(typed('/ KINETIC VIDEO', (t - 18.6) / .35, false), { f: 'mono', s: 26, x: 110, y: 420, al: 'l', c: PAL.bone, a: .7 * (1 - ok) });
    const sK = fitS('KINETIC', 'cond', 960), chK = cap('cond', sK) * 1.1, yK = 500 + chK / 2;
    const sV = fitS('VIDEOS', 'cond', 960), chV = cap('cond', sV) * 1.1, yV = yK + chK / 2 + 40 + chV / 2;
    const kx = tt => -820 * (1 - E.expo((tt - 18.5) / .45)) - 1400 * slideOut(tt);
    const vx = tt => 1150 * (1 - E.expo((tt - 18.75) / .45)) + 1400 * slideOut(tt);
    glS('KINETIC', { f: 'cond', s: sK, sy: 1.1, x: 60 + kx(t), y: yK, al: 'l', c: PAL.bone }, dpf(kx, t), 0, 10);
    if (t >= 18.75) glS('VIDEOS', { f: 'cond', s: sV, sy: 1.1, x: 60 + vx(t), y: yV, al: 'l', c: PAL.lime }, dpf(vx, t), 0, 10);
    if (t > 19.0) gl(typed('TYPE  ·  TIMING  ·  TRANSITIONS', (t - 19.0) / .45), { f: 'mono', s: 30, x: 60 - 1400 * ok, y: yV + chV / 2 + 90, al: 'l', c: PAL.bone, a: .8, tr: 1 });
    letsMake(t);
    hc = PAL.bone;
  }
  hud(t, hc, .7);
}, { cam: u => { const t = 16 + u; if (t >= 18 && t < 18.3) { const j = jit(9, 18 * (1 - (t - 18) / .3)); return { x: j[0], y: j[1] }; } return {}; } });

function dotOf(str, f, s, x, y) {
  X.save(); X.font = FS[f](s); X.letterSpacing = '0px';
  const md = X.measureText('.'), wAll = X.measureText(str).width;
  X.restore();
  const o = x + wAll - md.width, base = y + cap(f, s) / 2;
  const l = o - md.actualBoundingBoxLeft, r = o + md.actualBoundingBoxRight, tp = base - md.actualBoundingBoxAscent, bt = base + md.actualBoundingBoxDescent;
  return { x: (l + r) / 2, y: (tp + bt) / 2, l, r, tp, bt };
}
const ZD = t => clamp((t - 21.45) / .55);
SS(20.00, "tagline: let's make it move", (u) => {
  const t = 20 + u;
  const p = ZD(t), zk = E.i3(p), z = Math.pow(70, zk), kk = E.io(p);
  const sMv = fitS('MOVE.', 'heavy', 960), chMv = cap('heavy', sMv);
  const yB = letsMakeBottom(), sI = fitS('IT', 'heavy', 260), chI = cap('heavy', sI);
  const yI = yB + 40 + chI / 2, yMv = yI + chI / 2 + 40 + chMv / 2;
  const d = dotOf('MOVE.', 'heavy', sMv, 60, yMv);
  const mq = E.expo((t - 21.0) / .3);
  const zbA = p > 0 ? .3 * zk * (1 - p * p) : (mq > 0 && mq < 1 && t < 21.12 ? .12 * (1 - mq) : 0);
  const zc = p > 0 ? [W2, H2] : [d.x, d.y];
  zblur(() => {
  inkBg();
  X.save();
  X.translate(lerp(d.x, W2, kk), lerp(d.y, H2, kk)); X.scale(z, z); X.translate(-d.x, -d.y);
  letsMake(t);
  riseT('IT', { f: 'heavy', s: sI, x: 60, y: yI, al: 'l', c: PAL.bone }, E.expo((t - 20.5) / .4));
  if (mq > 0) {
    X.save(); X.translate(d.x, d.y); X.scale(lerp(1.5, 1, mq), lerp(1.5, 1, mq)); X.translate(-d.x, -d.y);
    gl('MOVE.', { f: 'heavy', s: sMv, x: 60, y: yMv, al: 'l', c: PAL.lime, a: clamp(mq * 3) });
    X.restore();
  }
  X.restore();
  }, zbA, zc[0], zc[1]);
  const sx = lerp(d.x, W2, kk), sy2 = lerp(d.y, H2, kk);
  hudSplit(t, pth => pth.rect(sx + (d.l - d.x) * z, sy2 + (d.tp - d.y) * z, (d.r - d.l) * z, (d.bt - d.tp) * z), PAL.ink, PAL.bone, .7);
}, { cam: u => { const t = 20 + u; if (t >= 21 && t < 21.25) { const j = jit(3, 14 * (1 - (t - 21) / .25)); return { x: j[0], y: j[1] }; } return {}; } });
function letsMakeBottom() {
  const sL = fitS("LET'S", 'heavy', 560), chL = cap('heavy', sL), sM2 = fitS('MAKE', 'heavy', 700), chM = cap('heavy', sM2);
  return 520 + chL + 40 + chM;
}

SS(22.00, 'end: Usman Haider', (u) => {
  const t = 22 + u;
  limeBg();
  const zq = E.expo(u / .8), z = lerp(1.35, 1, zq);
  X.save(); X.translate(W2, H2); X.scale(z, z); X.translate(-W2, -H2);
  const nm = 'USMAN HAIDER', sN = fitS(nm, 'cond', 1640, 0), chN = cap('cond', sN);
  const nq = E.expo((t - 22.05) / .7);
  X.save(); X.translate(60 + chN / 2, SH / 2); X.rotate(-Math.PI / 2);
  clipR(-1000, -chN / 2 - 30, 2000, chN + 60, () => gl(nm, { f: 'cond', s: sN, x: 0 - (1 - nq) * 1900, y: 0, c: PAL.ink }));
  X.restore();
  const x0 = 60 + chN + 56, cw = SW - 60 - x0;
  let y = 250;
  [['WEB &', 22.4], ['MOTION', 22.5], ['DEVELOPER', 22.6]].forEach(([s0, t0]) => {
    const ss = fitS(s0, 'cond', cw), ch = cap('cond', ss);
    riseT(s0, { f: 'cond', s: ss, x: x0, y: y + ch / 2, al: 'l', c: PAL.ink }, E.expo((t - t0) / .5), 16);
    y += ch + 26;
  });
  y += 40;
  [['01', 'MOTION WEBSITES', 23.0], ['02', '3D & WEBGL', 23.5], ['03', 'KINETIC VIDEO', 24.0]].forEach(([n, s0, t0]) => {
    const q = E.expo((t - t0) / .5);
    if (q > 0) rect(x0, y, cw * q, 4, PAL.ink);
    riseT(n, { f: 'mono', s: 36, x: x0, y: y + 70, al: 'l', c: PAL.ink }, q, 14);
    riseT(s0, { f: 'mono', s: 36, x: x0 + 80, y: y + 70, al: 'l', c: PAL.ink, tr: 1 }, E.expo((t - t0 - .06) / .5), 14);
    y += 150;
  });
  rect(x0, y, cw * E.expo((t - 24.3) / .5), 4, PAL.ink);
  const pq = E.back((t - 24.5) / .4);
  if (pq > 0) {
    const ph = 104, py = y + 190;
    X.save(); X.translate(x0, py); X.scale(pq, pq);
    rr(0, -ph / 2, cw, ph, ph / 2, PAL.ink);
    circ(44, 0, 10, PAL.lime, null, 0, .4 + .6 * (Math.floor(GT * 2) % 2));
    gl('OPEN FOR PROJECTS', { f: 'mono', s: 32, x: 80, y: 0, al: 'l', c: PAL.lime, tr: 2 });
    gl('→', { f: 'mono', s: 34, x: cw - 40 + 8 * Math.sin(GT * 6), y: 0, al: 'r', c: PAL.lime });
    X.restore();
  }
  X.restore();
  hud(t, PAL.ink, .75);
  const fo = clamp((t - 25.4) / .6);
  if (fo > 0) rect(0, 0, SW, SH, PAL.ink, E.io(fo));
});
