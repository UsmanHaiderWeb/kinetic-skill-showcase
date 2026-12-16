'use strict';
const SPD = 1.25, ev = x => x / SPD;
const PL = { ink: '#041416', ink2: '#0a2428', ink3: '#0f3036', g: '#42af59', g2: '#7dffa0', cream: '#f2efe6', red: '#ff4d3d', amber: '#fdbc43', mute: '#5f817e' };
clipDef('c1', 'clips/c1.mp4', 4.0, 6.6);
clipDef('c2', 'clips/c2.mp4', ev(11.6), 3.067);
clipDef('c3', 'clips/c3.mp4', ev(25.6), 3.267);
clipDef('c6', 'clips/c6.mp4', 103.6, 3.367);

function clipR(x, y, w, h, fn) { X.save(); X.beginPath(); X.rect(x, y, w, h); X.clip(); fn(); X.restore(); }
function txW(str, f, s, tr = 0) { return tw(str, f, s, tr) - tr; }
function riseL(str, o, t, t0, stag = .03, dur = .5) {
  const ch = cap(o.f, o.s), w = txW(str, o.f, o.s, o.tr || 0), pad = o.pad ?? 30;
  const x0 = o.al === 'l' ? o.x : o.al === 'r' ? o.x - w : o.x - w / 2;
  const L = lettersAt(str, o.f, o.s, o.tr || 0, x0 + w / 2);
  clipR(x0 - 80, o.y - ch / 2 - pad, w + 160, ch + pad * 2, () => {
    [...str].forEach((c, i) => {
      const q = E.expo((t - t0 - stag * i) / dur);
      if (q <= 0 || c === ' ') return;
      const yf = tt => (1 - E.expo((tt - t0 - stag * i) / dur)) * (ch + pad * 2) * (o.dir ?? 1);
      const sp = E.spr(pr(t, t0 + stag * i, t0 + stag * i + dur * 1.25)), rj = (i % 2 ? 1 : -1) * (7 + (i * 37 % 5));
      glS(c, Object.assign({}, o, { al: 'c', x: L[i][0], y: o.y + yf(t), tr: 0, rot: (1 - sp) * rj, sx: 1 + (1 - sp) * .14, sy: 1 + (1 - sp) * .22 }), 0, dpf(yf, t), 8);
    });
  });
  return w;
}
function wseq(WT, t, x, y, o) {
  const f = o.f, s = o.s, sp = tw(' ', f, s), ch = cap(f, s), pad = o.pad ?? 18;
  let xx = x, yy = y;
  for (const w of WT) {
    if (w[0] === '\n') { xx = x; yy += o.lh; continue; }
    const ff = w[3] || f, ww = txW(w[0], ff, s, o.tr || 0);
    if (o.wrap && xx + ww > x + o.wrap) { xx = x; yy += o.lh; }
    const q = E.expo((t - w[1]) / (o.du || .45)), wq = E.spr(pr(t, w[1], w[1] + (o.du || .45) * 1.3));
    if (q > 0) clipR(xx - 40, yy - ch / 2 - pad, ww + 80, ch + pad * 2, () => gl(w[0], { f: ff, s, x: xx, y: yy + (1 - q) * (ch + pad * 2), al: 'l', c: w[2] || o.c, tr: o.tr || 0, a: o.a ?? 1, rot: (1 - wq) * 5, sx: 1 + (1 - wq) * .08 }));
    xx += ww + sp;
  }
  return [xx, yy];
}
function inkBg(t, o = {}) {
  bg(o.c || PL.ink);
  const sc = o.scroll || 0;
  X.save(); X.globalAlpha *= .045 * (o.k ?? 1); X.strokeStyle = PL.cream; X.lineWidth = 1; X.beginPath();
  const ox = ((sc % 80) + 80) % 80;
  for (let x = -ox; x <= SW + 80; x += 80) { X.moveTo(x, -400); X.lineTo(x, SH + 400); }
  for (let y = 0; y <= SH; y += 80) { X.moveTo(-200, y); X.lineTo(SW + 200, y); }
  X.stroke(); X.restore();
  if (o.glow !== false) glow(o.gx ?? SW * .72, o.gy ?? SH * .45, 700, 480, o.gc || '#0f5a52', .35 * (o.k ?? 1));
  X.save(); const g = X.createRadialGradient(SW / 2, SH / 2, SH * .3, SW / 2, SH / 2, SW * .8);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,6,8,.6)'); X.fillStyle = g; X.fillRect(-200, -200, SW + 400, SH + 400); X.restore();
}
const CHAP = [[0, '00', 'INTRO'], [4.0, '01', 'THE SLIP'], [ev(28.867), '02', 'WHERE IT GOES'], [ev(47.8), '03', 'WHAT COUNTS'], [ev(66.3), '04', 'THE LAW'], [ev(82.1), '05', 'THE COST'], [ev(95.7), '06', 'THE RULES'], [ev(133), '07', 'REMEMBER']];
function umark(x, y, r, a = 1) {
  if (r <= 0) return;
  X.save(); X.globalAlpha *= a; circ(x, y, r, PL.g); gl('U', { f: 'fx9', s: r * 1.25, x, y: y + r * .02, c: PL.ink }); X.restore();
}
function hud(t, o = {}) {
  scr(() => {
    const a = (o.a ?? 1) * (1 - pr(t, 113.3, 113.6));
    if (a <= 0) return;
    X.save(); X.globalAlpha *= a;
    const col = o.dark ? 'rgba(4,20,22,.75)' : 'rgba(242,239,230,.55)';
    const ch = CHAP.reduce((c, r) => t >= r[0] ? r : c, CHAP[0]);
    umark(46, 36, 10, o.dark ? .9 : 1);
    gl('Usman Haider', { f: 'fx8', s: 15, x: 62, y: 36, al: 'l', c: o.dark ? PL.ink : PL.cream });
    gl(`${ch[1]} — ${ch[2]}`, { f: 'mono', s: 11, x: SW - 36, y: 36, al: 'r', c: col, tr: 2 });
    const f = Math.floor(t * FPS);
    gl(`TC ${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}:${String(f % FPS).padStart(2, '0')}`, { f: 'mono', s: 10, x: 36, y: SH - 30, al: 'l', c: col, tr: 1.5 });
    gl('SECURITY AWARENESS · THINK BEFORE YOU PASTE', { f: 'mono', s: 10, x: SW - 36, y: SH - 30, al: 'r', c: col, tr: 1.5 });
    rr(36, SH - 14, (SW - 72), 1.5, 0, o.dark ? 'rgba(4,20,22,.2)' : 'rgba(242,239,230,.12)');
    rr(36, SH - 14, (SW - 72) * clamp(t / END), 1.5, 0, o.dark ? PL.ink : PL.g);
    X.restore();
  });
}
function caret(x, y, h, col, t, on = true) { if (on && Math.floor(t * 2.4) % 2 === 0) rr(x, y - h / 2, Math.max(4, h * .07), h, 2, col); }
function keycap(x, y, label, w, q, press) {
  if (q <= 0) return;
  X.save(); X.translate(x, y); X.scale(q, q); X.globalAlpha *= clamp(q * 2);
  const d = 10 * (1 - press);
  rr(-w / 2, -34 + 10, w, 68, 14, '#02090a');
  rr(-w / 2, -34 + 10 - d, w, 68, 14, PL.cream);
  rr(-w / 2 + 6, -34 + 10 - d + 5, w - 12, 50, 10, '#fbfaf5');
  gl(label, { f: 'fx8', s: 24, x: 0, y: 10 - d, c: PL.ink });
  X.restore();
}
let SCANP = null;
function scanPat() {
  if (SCANP) return SCANP;
  const c = document.createElement('canvas'); c.width = 4; c.height = 4;
  const g = c.getContext('2d'); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 0, 4, 1);
  return SCANP = X.createPattern(c, 'repeat');
}
function duo(name, x, y, w, h, o = {}) {
  X.save(); X.beginPath(); if (o.r) X.roundRect(x, y, w, h, o.r); else X.rect(x, y, w, h); X.clip();
  rect(x, y, w, h, o.lo || '#06262a');
  const vo = Object.assign({}, o, { r: 0 });
  vid(name, x, y, w, h, vo);
  X.globalCompositeOperation = 'overlay'; vid(name, x, y, w, h, Object.assign({}, vo, { a: .5 }));
  X.globalCompositeOperation = 'saturation'; X.fillStyle = '#808080'; X.fillRect(x, y, w, h);
  X.globalCompositeOperation = 'screen'; X.fillStyle = '#141414'; X.fillRect(x, y, w, h);
  X.globalCompositeOperation = 'multiply'; X.fillStyle = o.hi || '#bfffd2'; X.fillRect(x, y, w, h);
  X.globalCompositeOperation = 'lighten'; X.fillStyle = o.lo || '#06262a'; X.fillRect(x, y, w, h);
  X.globalCompositeOperation = 'source-over';
  if (o.scan !== false) { X.fillStyle = scanPat(); X.fillRect(x, y, w, h); }
  X.restore();
}
const GCH = 'ABCDEF0123456789#$%&@', GCOL = ['#59e08a', '#fdbc43'];
let GATL = null;
function glyphAtlas() {
  if (GATL) return GATL;
  const S0 = 96, cw = 64, chh = 96, c = document.createElement('canvas'); c.width = cw * GCH.length; c.height = chh * GCOL.length;
  const g = c.getContext('2d'); g.font = FS.mono(S0); g.textAlign = 'center'; g.textBaseline = 'middle';
  GCOL.forEach((col, r) => { g.fillStyle = col; [...GCH].forEach((ch, i) => g.fillText(ch, i * cw + cw / 2, r * chh + chh / 2)); });
  return GATL = { c, cw, chh, S0 };
}
function glyph(ch, col, x, y, s) {
  const A = glyphAtlas(), i = GCH.indexOf(ch), r = col, k = s / A.S0;
  X.drawImage(A.c, i * A.cw, r * A.chh, A.cw, A.chh, x - A.cw * k / 2, y - A.chh * k / 2, A.cw * k, A.chh * k);
}
function smear(fn, dx, dy = 0) { if (Math.hypot(dx, dy) < 2) fn(); else fx(fn, { dx, dy, n: 10 }); }

S(0.00, 'ctrl+v', (u) => {
  const t = u;
  inkBg(t, { k: E.qo(pr(t, 0, .6)) });
  const s1 = 112, x0 = 92;
  const w1 = txW('THINK BEFORE', 'fx9', s1, -3);
  if (t < .2) caret(x0, 300, 120, PL.g, t);
  riseL('THINK BEFORE', { f: 'fx9', s: s1, x: x0, y: 300, al: 'l', c: PL.cream, tr: -3 }, t, .12, .035, .5);
  const kq = E.spr(pr(t, .7, 1.05)), kp = clamp(pr(t, 1.0, 1.08) - pr(t, 1.25, 1.35));
  const kOut = E.i3(pr(t, 1.9, 2.2));
  if (kOut < 1) { X.save(); X.globalAlpha *= 1 - kOut; X.translate(0, kOut * 60); keycap(980, 540, 'Ctrl', 120, kq, kp); keycap(1100, 540, 'V', 84, E.spr(pr(t, .8, 1.15)), kp); X.restore(); }
  const pq = t >= 1.06 ? 1 : 0, fl = 1 - pr(t, 1.06, 1.5);
  const ex = E.i3(pr(t, 3.5, 4.0));
  if (pq) {
    const w2 = txW('YOU PASTE.', 'fx9', s1, -3);
    if (fl > 0) rr(x0 - 10, 425 - 70, (w2 + 20), 140, 6, rgba('#7dffa0', .55 * fl));
    gl('YOU PASTE.', { f: 'fx9', s: s1, x: x0, y: 425, al: 'l', c: PL.g, tr: -3 });
    caret(x0 + w2 + 14, 425, 118, PL.g, t, t < 3.4);
    if (fl > 0) glow(x0 + w2 / 2, 425, w2 * .7, 120, PL.g2, .5 * fl);
  }
  const st = 'SENSITIVE DATA  ×  AI TOOLS', n = Math.floor(clamp((t - 1.55) / .7) * st.length);
  if (n > 0) gl(st.slice(0, n) + (n < st.length ? '_' : ''), { f: 'mono', s: 18, x: x0 + 4, y: 528, al: 'l', c: '#9fc4bf', tr: 3, a: 1 - pr(t, 3.4, 3.6) });
  const lq = E.io(pr(t, 1.5, 2.3));
  if (lq > 0) rr(x0, 495, 420 * lq, 2, 1, PL.g, null, 2, 1 - pr(t, 3.4, 3.6));
  if (ex > 0) {
    const w2 = txW('YOU PASTE', 'fx9', s1, -3), dx = x0 + w2 + 14, dy = 425 + cap('fx9', s1) / 2 - 12;
    X.save(); X.beginPath(); X.arc(dx, dy, ex * 1500 + 10, 0, 7); X.clip();
    duo('c1', -10, -10, SW + 20, SH + 20, { z: 1.3 - .2 * ex });
    X.restore();
  }
  hud(t, { a: E.qo(pr(t, .3, 1)) });
}, { push: 0, punch: false, nocut: true, cam: (u) => ({ z: 1 + .03 * E.io(pr(u, .5, 3.6)) + .5 * E.i3(pr(u, 3.45, 4.0)), x: -120 * E.i3(pr(u, 3.45, 4.0)) }) });

S(4.00, 'the draft', (u) => {
  const t = 4 + u;
  inkBg(t, { scroll: t * 20 });
  const mo = E.io(pr(t, 11.2, 11.73));
  const W0 = { x: -10, y: -10, w: SW + 20, h: SH + 20 }, W1 = { x: 560, y: 110, w: 640, h: 500 }, W2 = { x: 140, y: 318, w: 1000, h: 84 };
  const sh = E.io(pr(t, 4.6, 5.5));
  let r = { x: lerp(W0.x, W1.x, sh), y: lerp(W0.y, W1.y, sh), w: lerp(W0.w, W1.w, sh), h: lerp(W0.h, W1.h, sh) };
  r = { x: lerp(r.x, W2.x, mo), y: lerp(r.y, W2.y, mo), w: lerp(r.w, W2.w, mo), h: lerp(r.h, W2.h, mo) };
  const rad = lerp(0, 22, sh) + 20 * mo;
  const swp = pr(t, ev(11.6) - .1, ev(11.6) + .25);
  const clip = t < ev(11.6) ? 'c1' : 'c2';
  if (sh > 0) shadowed(() => rr(r.x, r.y, r.w, r.h, rad, PL.ink2), 60, 24, .5);
  duo(clip, r.x, r.y, r.w, r.h, { r: rad, z: clip === 'c1' ? 1.05 + .06 * pr(t, 4, 9.3) : 1.1 + .1 * pr(t, 9.3, 11.2), fx: clip === 'c2' ? .62 : .5, fy: .45, a: 1 - pr(t, 11.25, 11.6) });
  if (swp > 0 && swp < 1) { X.save(); X.beginPath(); X.roundRect(r.x, r.y, r.w, r.h, rad); X.clip(); rect(r.x + r.w * (E.io(swp) * 1.4 - .4), r.y, r.w * .4, r.h, PL.g, .9); X.restore(); }
  if (mo > 0) { X.save(); X.globalAlpha *= mo; rr(r.x, r.y, r.w, r.h, rad, PL.ink2, rgba(PL.g, .7), 2); X.restore(); }
  if (sh > 0) {
    rr(r.x, r.y, r.w, r.h, rad, null, rgba(PL.g, .5 * (1 - mo)), 1.5);
    const a = sh * (1 - mo);
    X.save(); X.globalAlpha *= a;
    const L = [['FILE', 'TENDER_BID_DRAFT_v3.docx', 4.9], ['STATUS', 'CONFIDENTIAL', 5.4], ['WORDS', '', 5.9], ['DEADLINE', 'TODAY · 17:00', 6.4]];
    L.forEach(([k, v, t0], i) => {
      const q = E.expo((t - t0) / .5); if (q <= 0) return;
      const y = 196 + i * 82;
      clipR(80, y - 40, 460, 80, () => {
        gl(k, { f: 'mono', s: 12, x: 92, y: y - 14 + (1 - q) * 60, al: 'l', c: PL.mute, tr: 3 });
        const vv = k === 'WORDS' ? Math.floor(2431 * E.qo(pr(t, t0, t0 + 1.6))).toLocaleString('en-US') : v;
        gl(vv, { f: 'fx8', s: 30, x: 92, y: y + 16 + (1 - q) * 60, al: 'l', c: k === 'STATUS' ? PL.amber : PL.cream });
      });
      rr(92, y + 40, 420 * E.io(pr(t, t0 + .1, t0 + .7)), 1, 0, 'rgba(242,239,230,.12)');
    });
    const sel = E.io(pr(t, 9.6, 10.4));
    if (sel > 0) {
      keycap(170, 560, 'Ctrl', 110, E.spr(pr(t, 9.5, 9.85)), clamp(pr(t, 9.8, 9.88) - pr(t, 10.6, 10.7)));
      keycap(280, 560, 'C', 76, E.spr(pr(t, 9.6, 9.95)), clamp(pr(t, 9.8, 9.88) - pr(t, 10.6, 10.7)));
      gl('COPIED · 2,431 WORDS', { f: 'mono', s: 13, x: 340, y: 562, al: 'l', c: PL.g, tr: 2, a: E.qo(pr(t, 9.95, 10.3)) });
    }
    X.restore();
  }
  if (mo > 0) {
    X.save(); X.globalAlpha *= E.qo(pr(t, 11.45, 11.73));
    gl('Ask anything…', { f: 'fx5', s: 30, x: 176, y: 360, al: 'l', c: '#6f8f8c' });
    X.restore();
  }
  hud(t);
}, { push: 0, punch: false, nocut: true, cam: (u) => ({ z: 1 + .02 * pr(u, 1.5, 7.2) }) });

const SENS = [['PRICING', ev(16.5)], ['PARTNER NAMES', ev(17.95)], ['STAFF CVs', ev(19.0)]];
const REDW = [['BUT', ev(23.4)], ['THAT', ev(23.6)], ['PRICING', ev(23.8)], ['\n'], ['COULD', ev(24.4)], ['DECIDE', ev(24.7)], ['\n'], ['THE', ev(25.0)], ['TENDER.', ev(25.12)]];
S(11.733, 'the paste', (u) => {
  const t = 11.733 + u;
  const red = E.i3(pr(t, ev(23.4) - .3, ev(23.4) + .02));
  inkBg(t, { scroll: -t * 30 });
  const B = { x: 140, y: 318, w: 1000, h: 84 };
  const up = E.io(pr(t, 12.5, 12.95));
  const by = lerp(B.y, 586, up);
  X.save();
  const kq = E.spr(pr(t, 11.8, 12.1)), kp = clamp(pr(t, 12.05, 12.12) - pr(t, 12.3, 12.4)), ko = E.i3(pr(t, 12.5, 12.75));
  if (ko < 1) { X.save(); X.globalAlpha *= 1 - ko; keycap(1010, 210, 'Ctrl', 120, kq, kp); keycap(1130, 210, 'V', 84, E.spr(pr(t, 11.9, 12.2)), kp); X.restore(); }
  const pasted = t >= 12.1;
  if (pasted) {
    const f = 1 - pr(t, 12.1, 12.5);
    X.save(); X.beginPath(); X.rect(0, 0, SW, by - 10); X.clip();
    const scrollY = -((t - 12.1) * 260) % 40;
    for (let i = 0; i < 22; i++) {
      const y = 60 + i * 40 + scrollY - up * 40, R2 = rng(i * 7 + 1);
      const w = 300 + R2() * 640;
      rr(140, y, w, 12, 6, 'rgba(242,239,230,.09)');
    }
    X.restore();
    if (f > 0) rect(-10, -10, SW + 20, SH + 20, PL.g2, .25 * f);
  }
  shadowed(() => rr(B.x, by, B.w, B.h, 42, PL.ink2), 50, 20, .55);
  rr(B.x, by, B.w, B.h, 42, null, rgba(PL.g, .7), 2);
  if (!pasted) { gl('Ask anything…', { f: 'fx5', s: 30, x: 176, y: by + 42, al: 'l', c: '#6f8f8c' }); caret(174, by + 42, 40, PL.g, t); }
  else {
    rr(160, by + 16, 52, 52, 12, PL.ink3); ico('file', 186, by + 42, 26, PL.cream, { lw: 2 });
    gl('TENDER_BID_DRAFT_v3.docx', { f: 'fx7', s: 22, x: 226, y: by + 32, al: 'l', c: PL.cream });
    gl('2,431 words · pasted', { f: 'mono', s: 12, x: 226, y: by + 58, al: 'l', c: PL.mute, tr: 1 });
    const sq = E.spr(pr(t, ev(21.3) - .35, ev(21.3)));
    circ(1094, by + 42, 26, PL.g); ico('send', 1092, by + 42, 24, PL.ink, { lw: 2.4, rot: -sq * .5 });
  }
  const tagY = 150;
  SENS.forEach(([w, t0], i) => {
    const q = E.expo((t - t0) / .5);
    if (q <= 0) return;
    const nxt = SENS[i + 1] ? SENS[i + 1][1] : ev(21.3) - .4, mv = E.io(pr(t, nxt - .1, nxt + .3));
    const bigS = fitS(w, 'fx9', 1000, -4) > 170 ? 170 : fitS(w, 'fx9', 1000, -4), smS = 26;
    const s = lerp(bigS, smS, mv), ch = cap('fx9', s);
    const tx = i === 0 ? 140 : 140 + SENS.slice(0, i).reduce((a, sw) => a + txW(sw[0], 'fx9', smS, 0) + 50, 0);
    const x = lerp(140, tx + 12, mv), y = lerp(330, tagY, mv);
    const ww = txW(w, 'fx9', s, lerp(-4, 0, mv));
    const mk2 = E.io(pr(t, t0 + .05, t0 + .4));
    X.save(); X.globalAlpha *= 1 - pr(t, ev(21.3) - .4, ev(21.3));
    rr(x - 12 * (1 - mv) - (mv ? 12 : 0), y - ch / 2 - 16 * (1 - mv) - 8 * mv, (ww + 24 + (mv ? 0 : 0)) * mk2, ch + 32 * (1 - mv) + 16 * mv, 8, PL.amber);
    const mw = (ww + 24) * mk2, mx = x - 12 * (1 - mv) - (mv ? 12 : 0);
    clipR(x - 30, y - ch / 2 - 40, ww + 60, ch + 80, () => gl(w, { f: 'fx9', s, x, y: y + (1 - q) * (ch + 80), al: 'l', c: PL.cream, tr: lerp(-4, 0, mv) }));
    clipR(mx, y - ch / 2 - 40, mw, ch + 80, () => gl(w, { f: 'fx9', s, x, y: y + (1 - q) * (ch + 80), al: 'l', c: PL.ink, tr: lerp(-4, 0, mv) }));
    if (mv < 1) gl(`SENSITIVE · 0${i + 1}`, { f: 'mono', s: 13, x: x + 2, y: y + ch / 2 + 44, al: 'l', c: PL.amber, tr: 3, a: (1 - mv) * clamp(q) });
    X.restore();
  });
  const rq = pr(t, ev(21.3), ev(21.3) + 2);
  if (t > ev(21.3) - .1 && red < 1) {
    const dots = t < ev(21.3) + .35;
    rr(140, 150, 56, 56, 28, PL.g); ico('spark', 168, 178, 30, PL.ink, { fill: PL.ink, lw: 1 });
    if (dots) for (let i = 0; i < 3; i++) circ(232 + i * 22, 178 - Math.max(0, Math.sin(t * 10 - i)) * 6, 6, PL.cream);
    else wseq([['Here’s', ev(21.6)], ['a', ev(21.7)], ['clearer', ev(21.8)], ['version', ev(21.95)], ['of', ev(22.05)], ['your', ev(22.15)], ['bid.', ev(22.3)]], t, 222, 260, { f: 'fx8', s: 64, c: PL.cream, wrap: 900, lh: 82, tr: -1.5 });
    if (!dots) for (let i = 0; i < 3; i++) rr(222, 420 + i * 30, [720, 640, 480][i] * E.qo(pr(t, ev(22.5) + i * .1, ev(23.2) + i * .1)), 12, 6, 'rgba(242,239,230,.12)');
  }
  X.restore();
  if (red > 0) {
    X.save(); X.beginPath(); X.arc(1094, 628, red * 1550 + 1, 0, 7); X.clip();
    bg(PL.red);
    X.save(); X.globalAlpha = .08; X.strokeStyle = PL.ink; X.beginPath(); for (let x = 0; x <= SW; x += 80) { X.moveTo(x, -400); X.lineTo(x, SH + 400); } for (let y = 0; y <= SH; y += 80) { X.moveTo(-200, y); X.lineTo(SW + 200, y); } X.stroke(); X.restore();
    wseq(REDW, t, 92, 200, { f: 'fx9', s: 128, c: PL.ink, lh: 150, tr: -3, du: .35, pad: 26 });
    X.save(); X.translate(1140, 560); X.rotate(Math.sin(t * 30) * .05 * (1 - pr(t, ev(23.4), ev(23.4) + .6)));
    X.beginPath(); X.moveTo(0, -48); X.lineTo(52, 40); X.lineTo(-52, 40); X.closePath(); X.lineJoin = 'round'; X.lineWidth = 10; X.strokeStyle = PL.ink; X.stroke();
    rr(-5, -16, 10, 34, 5, PL.ink); circ(0, 28, 6, PL.ink); X.restore();
    X.restore();
  }
  hud(t, { dark: red > .5 });
}, { push: 0, punch: false, nocut: true, cam: (u) => { const t = 11.733 + u; return { z: 1 + .02 * pr(t, 12, 18.6) + .04 * (1 - E.qo(pr(t, ev(23.4), ev(23.4) + .5))) * (t > ev(23.4) ? 1 : 0) }; } });

S(ev(25.6), 'the doubt', (u) => {
  const t = ev(25.6) + u;
  bg(PL.red);
  if (u < .8) { X.save(); X.globalAlpha *= 1 - pr(u, .3, .8); X.translate(-u * 60, 0); wseq(REDW, 1e9, 92, 200, { f: 'fx9', s: 128, c: PL.ink, lh: 150, tr: -3, du: .35, pad: 26 }); X.translate(1140, 560); X.beginPath(); X.moveTo(0, -48); X.lineTo(52, 40); X.lineTo(-52, 40); X.closePath(); X.lineJoin = 'round'; X.lineWidth = 10; X.strokeStyle = PL.ink; X.stroke(); rr(-5, -16, 10, 34, 5, PL.ink); circ(0, 28, 6, PL.ink); X.restore(); }
  const N = 6, inq = u, out = E.i3(pr(t, ev(28.867) - .35, ev(28.867)));
  const full = layer('doubt', SW, SH, () => duo('c3', 0, 0, SW, SH, { hi: '#ffd2c8', lo: '#3a0a08', z: 1.05 + .05 * pr(t, ev(25.6), ev(28.867)), scan: true, fy: .4 }));
  const k = full.width / SW;
  X.save();
  if (out > 0) { X.beginPath(); X.arc(640, 360, lerp(760, 5, out), 0, 7); X.clip(); }
  for (let i = 0; i < N; i++) {
    const h = SH / N, y = i * h, q = E.spr(pr(inq, i * .05, i * .05 + .55)), hh = Math.min(h + 1, SH - y) * clamp(q, 0, 1.15);
    if (hh <= .5) continue;
    X.drawImage(full, 0, y * k, SW * k, Math.min(h + 1, SH - y) * k, 0, y + h / 2 - hh / 2, SW, hh);
    if (q < .98) { rect(0, y + h / 2 - hh / 2, SW, 2, '#ffd2c8', .7 * (1 - q)); rect(0, y + h / 2 + hh / 2 - 2, SW, 2, '#3a0a08', .8); }
  }
  if (out > 0) circ(640, 360, lerp(760, 5, out), null, '#ffd2c8', 3, out);
  X.restore();
  X.save(); X.globalAlpha *= E.qo(pr(t, ev(25.6) + .3, ev(25.6) + .7)) * (1 - out);
  rr(92, 560, 452, 54, 6, PL.red);
  gl('⚠  CONFIDENTIAL DATA SHARED', { f: 'mono', s: 18, x: 112, y: 587, al: 'l', c: PL.ink, tr: 2 });
  X.restore();
  hud(t);
}, { push: 0, punch: false, nocut: true });

const LEAK = ['PRICING', 'PARTNER NAMES', 'STAFF CVs', 'TENDER BID'];
S(ev(28.867), 'into the machine', (u) => {
  const t = ev(28.867) + u;
  const T0 = ev(28.867), T1 = ev(33.3);
  bg('#020b0c');
  const cx = 640, cy = 360, zin = E.i3(pr(t, T1 - .45, T1));
  const R2 = rng(5), sp = 1 + 3 * zin;
  X.save(); X.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 260; i++) {
    const an = R2() * 6.283, rr0 = .35 + R2() * 1.2, ph = R2(), ch = 'ABCDEF0123456789#$%&@'[Math.floor(R2() * 21)];
    const z = ((ph + (t - T0) * .35 * sp) % 1), k = Math.pow(1 - z, 2.2);
    const x = cx + Math.cos(an) * rr0 * 640 * k, y = cy + Math.sin(an) * rr0 * 400 * k;
    X.globalAlpha = clamp(z * 4) * (1 - z * .3) * .8 * clamp(u * 3);
    glyph(ch, i % 9 === 0 ? 1 : 0, x, y, 10 + 34 * k);
  }
  X.restore();
  for (let i = 0; i < 8; i++) {
    const z = ((i / 8 + (t - T0) * .4 * sp) % 1), k = 1 - z;
    rr(cx - 700 * k * k, cy - 420 * k * k, 1400 * k * k, 840 * k * k, 30 * k, null, rgba('#59e08a', .25 * (1 - k) * clamp(u * 2)), 1.5);
  }
  LEAK.forEach((w, i) => {
    const t0 = T0 + .15 + i * .55, p = pr(t, t0, t0 + 1.6);
    if (p <= 0 || p >= 1) return;
    const e = E.i3(p), sx = [-260, 300, -300, 280][i], sy = [-170, -120, 160, 190][i];
    const s = lerp(110, 4, e), x = cx + sx * (1 - e) * 1.6, y = cy + sy * (1 - e) * 1.6;
    X.save(); X.globalAlpha *= clamp(p * 6) * (1 - pr(p, .8, 1));
    gl(w, { f: 'fx9', s: 110, x, y, sx: s / 110, sy: s / 110, c: i === 3 ? PL.cream : PL.amber, tr: -2 });
    X.restore();
  });
  glow(cx, cy, 120 + 30 * Math.sin(t * 6), 120 + 30 * Math.sin(t * 6), '#7dffa0', .5 * clamp(u));
  circ(cx, cy, 6 + 4 * Math.sin(t * 8), '#eafff0');
  gl('YOUR DATA → THIRD-PARTY SERVERS', { f: 'mono', s: 14, x: cx, y: 620, c: '#59e08a', tr: 4, a: E.qo(pr(t, T0 + .6, T0 + 1.2)) * (1 - zin) });
  if (zin > 0) { post.zoomblur(.25 * zin, cx, cy); const g2 = E.i3(pr(t, T1 - .3, T1)); if (g2 > 0) circ(cx, cy, g2 * 820, PL.g); }
  hud(t);
}, { push: 0, punch: false, nocut: true });

S(ev(33.3), 'whatever', (u) => {
  const t = ev(33.3) + u;
  inkBg(t, { gc: '#0e6a40' });
  const fl = 0;
  const T = ev(33.3), cz = E.io(pr(t, T, T + .55));
  const ex = E.i3(pr(t, ev(38.5) - .3, ev(38.5)));
  X.save(); X.translate(-ex * 300, 0); X.globalAlpha = 1 - ex;
  riseL('AI TOOLS PROCESS', { f: 'fx9', s: 64, x: 92, y: 170, al: 'l', c: PL.cream, tr: -1.5 }, t, T, .02, .45);
  const wS = Math.min(250, fitS('WHATEVER', 'fx9', 1100, -6));
  riseL('WHATEVER', { f: 'fx9', s: wS, x: 86, y: 330, al: 'l', c: PL.g, tr: -6, pad: 40 }, t, T + .12, .035, .55);
  riseL('YOU GIVE THEM.', { f: 'fx9', s: 64, x: 92, y: 488, al: 'l', c: PL.cream, tr: -1.5 }, t, T + .3, .02, .45);
  const sh = pr(t, T + .9, T + 1.8);
  if (sh > 0 && sh < 1) { X.save(); X.globalCompositeOperation = 'lighter'; const gx = lerp(0, 1300, sh); const g = X.createLinearGradient(gx - 160, 0, gx + 160, 0); g.addColorStop(0, 'rgba(125,255,160,0)'); g.addColorStop(.5, 'rgba(125,255,160,.35)'); g.addColorStop(1, 'rgba(125,255,160,0)'); X.fillStyle = g; X.fillRect(0, 240, SW, 180); X.restore(); }
  const WT = [['Depending', ev(33.75)], ['on', ev(34.35)], ['the', ev(34.75)], ['tool', ev(34.95)], ['and', ev(35.35)], ['its', ev(35.55)], ['settings,', ev(35.95)], ['your', ev(36.95)], ['input', ev(37.15)], ['may', ev(37.95)], ['be…', ev(38.15), PL.g]];
  rr(92, 560, 6, 34, 3, PL.g);
  wseq(WT, t, 116, 578, { f: 'mono', s: 22, c: '#bcd6d2', du: .3, pad: 10 });
  X.restore();
  if (cz < 1) { X.save(); X.beginPath(); X.rect(-300, -300, SW + 600, SH + 600); X.arc(640, 330, cz * 900 + .1, 0, 7); X.fillStyle = PL.g; X.fill('evenodd'); X.restore(); }
  if (ex > 0) post.hblur(220 * Math.sin(ex * Math.PI * .7));
  hud(t);
}, { push: 0, punch: false, nocut: true, cam: (u) => ({ z: lerp(1.08, 1, E.expo(u / .6)) + .02 * pr(u, .6, 4.1) }) });

const OUTC = [['01', 'STORED BY THE PROVIDER', 'building', ev(38.5)], ['02', 'KEPT IN YOUR ACCOUNT HISTORY', 'history', ev(40.9)], ['03', 'SEEN BY PEOPLE WHO SHOULDN’T SEE IT', 'eye', ev(43.5)]];
S(ev(38.5), 'may be…', (u) => {
  const t = ev(38.5) + u;
  inkBg(t, { scroll: t * 40 });
  const ex = E.i3(pr(t, ev(47.8) - .35, ev(47.8)));
  X.save(); X.translate(0, 380); X.scale(1 + ex * .15, Math.max(.001, 1 - ex)); X.translate(0, -380);
  gl('YOUR INPUT MAY BE…', { f: 'mono', s: 14, x: 92, y: 120, al: 'l', c: PL.g, tr: 4, a: E.qo(pr(t, ev(38.5), ev(38.5) + .5)) });
  OUTC.forEach(([n, lab, ic, t0], i) => {
    const q = E.expo((t - t0) / .6);
    if (q <= 0) return;
    const nx = OUTC[i + 1] ? OUTC[i + 1][3] : 1e9, m = E.io(pr(t, nx - .05, nx + .45));
    const words2 = lab.split(' '), half = Math.ceil(words2.length / 2);
    const L1 = words2.slice(0, half).join(' '), L2 = words2.slice(half).join(' ');
    const bs = Math.min(104, fitS(L1, 'fx9', 1040, -3), fitS(L2, 'fx9', 1040, -3));
    if (m < 1) {
      X.save(); X.globalAlpha *= 1 - m; X.translate(0, -m * 120);
      gl(n, { f: 'mono', s: 44, x: 92, y: 300, al: 'l', c: PL.red, a: clamp(q * 2) });
      riseL(L1, { f: 'fx9', s: bs, x: 92, y: 400, al: 'l', c: PL.cream, tr: -3 }, t, t0, .018, .5);
      riseL(L2, { f: 'fx9', s: bs, x: 92, y: 400 + bs * .95, al: 'l', c: PL.red, tr: -3 }, t, t0 + .12, .018, .5);
      ico(ic, 1150, 300, 64, PL.red, { lw: 1.6, p: E.io(pr(t, t0 + .1, t0 + .9)) });
      X.restore();
    }
    if (m > 0) {
      const y = 170 + i * 52;
      X.save(); X.globalAlpha *= m * .55; X.translate((1 - m) * 60, 0);
      gl(n, { f: 'mono', s: 16, x: 92, y, al: 'l', c: PL.red });
      gl(lab, { f: 'fx9', s: 26, x: 140, y, al: 'l', c: PL.cream, tr: -.5 });
      rr(140, y + 1, txW(lab, 'fx9', 26, -.5) * m, 2, 1, PL.red);
      X.restore();
    }
  });
  X.restore();
  if (t < ev(38.5) + .5) {
    const k = E.io(pr(t, ev(38.5), ev(38.5) + .45));
    for (let i = 0; i < 3; i++) circ(lerp(806 + i * 14, 100 + i * 14, k), lerp(578, 300, k), lerp(4, 3, k) * (1 - pr(t, ev(38.5) + .35, ev(38.5) + .5)), PL.g);
  }
  if (ex > 0) rr(92, 378, 1096 * ex, 4, 2, PL.g);
  hud(t);
}, { push: 0, punch: false, nocut: true, cam: (u) => ({ z: 1 + .025 * pr(u, 0, 7.4) }) });

const SL = [['Customer & staff personal data', 'users', ev(49.8)], ['ID & account numbers', 'idcard', ev(52.9)], ['Passwords & access codes', 'key', ev(55.8)], ['Pricing & contracts', 'cash', ev(58.2)], ['Financial results', 'chart', ev(60.5)], ['Legal matters', 'scale', ev(62.3)], ['Unreleased plans', 'rocket', ev(64.2)]];
S(ev(47.8), 'what counts', (u) => {
  const t = ev(47.8) + u;
  inkBg(t, { gx: 300 });
  const T = ev(47.8), hd = E.io(pr(t, ev(49.8) - .6, ev(49.8) - .1));
  const ex = E.io(pr(t, ev(66.3) - .4, ev(66.3)));
  const enter = E.expo((t - T) / .5), lk = E.io(pr(t, T, T + .5));
  if (lk < 1) rr(640 - 548 * (1 - lk), 378, 1096 * (1 - lk), 4, 2, PL.g);
  const hs = lerp(96, 30, hd), hx = lerp(640, 92, hd), hy = lerp(330, 92, hd);
  X.save(); X.globalAlpha *= 1 - ex;
  if (hd < 1) {
    smear(() => { riseL('WHAT COUNTS AS', { f: 'fx9', s: hs, x: hx + (hd ? 0 : 0), y: hy - hs * .55, al: hd > .5 ? 'l' : 'c', c: PL.cream, tr: -2 }, t, T, .02, .45); riseL('SENSITIVE?', { f: 'fx9', s: hs * 1.5, x: hx, y: hy + hs * .75, al: hd > .5 ? 'l' : 'c', c: PL.g, tr: -3 }, t, T + .1, .03, .5); }, (1 - enter) * 300);
  } else {
    gl('WHAT COUNTS AS', { f: 'fx9', s: 30, x: 92, y: 76, al: 'l', c: PL.cream, tr: -.5 });
    gl('SENSITIVE?', { f: 'fx9', s: 30, x: 92 + txW('WHAT COUNTS AS ', 'fx9', 30, -.5), y: 76, al: 'l', c: PL.g, tr: -.5 });
  }
  let cur = -1; SL.forEach((r, i) => { if (t >= r[2]) cur = i; });
  if (cur >= 0) {
    const K2 = SL.map((r, i) => [r[2], i]); K2.unshift([SL[0][2] - .01, 0]);
    const pos = KS(SL.map((r, i) => [r[2] + .45, i]).flatMap((k, i) => i ? [[SL[i][2], i - 1], k] : [k]), t);
    SL.forEach(([lab, ic, t0], i) => {
      const q = E.expo((t - t0) / .55); if (q <= 0) return;
      const d = i - pos, ad = Math.abs(d);
      const y = 380 + d * 96, s = lerp(Math.min(66, fitS(lab, 'fx9', 760, -1.5)), 34, clamp(ad)), a = (ad < .5 ? 1 : lerp(.55, .14, clamp((ad - .5) / 3))) * clamp(q * 2);
      if (y < 110 || y > 690) return;
      X.save(); X.globalAlpha *= a; X.translate((1 - q) * 120, 0);
      const on = ad < .5;
      ico(ic, 128, y, lerp(44, 28, clamp(ad)), on ? PL.g : PL.mute, { lw: 2, p: E.io(pr(t, t0, t0 + .7)) });
      clipR(170, y - 80, 800, 160, () => gl(lab, { f: on ? 'fx9' : 'fx8', s, x: 180, y: y + (1 - q) * 70, al: 'l', c: on ? PL.cream : PL.cream, tr: on ? -1.5 : -.5 }));
      if (on) rr(180, y + cap('fx9', s) / 2 + 14, txW(lab, 'fx9', s, -1.5) * E.io(pr(t, t0 + .2, t0 + .8)), 4, 2, PL.g);
      X.restore();
    });
    const nn = String(cur + 1).padStart(2, '0'), fq = E.expo((t - SL[cur][2]) / .4);
    clipR(880, 220, 400, 320, () => {
      gl(nn, { f: 'fx9', s: 200, x: 1210, y: 380 + (1 - fq) * 260, al: 'r', c: rgba(PL.g, .22) });
      if (cur > 0 && fq < 1) gl(String(cur).padStart(2, '0'), { f: 'fx9', s: 200, x: 1210, y: 380 - fq * 260, al: 'r', c: rgba(PL.g, .22) });
    });
    gl('/07', { f: 'mono', s: 22, x: 1210, y: 500, al: 'r', c: PL.mute, tr: 2 });
  }
  X.restore();
  if (ex > 0) { rr(lerp(92, 92, ex), 380 - 2, lerp(900, 700, ex), 4, 2, PL.g, null, 2, ex); }
  hud(t);
}, { push: 0, punch: false, nocut: true });

function seal(t, x, y, r, q) {
  if (q <= 0) return;
  X.save(); X.translate(x, y); X.scale(lerp(2.2, 1, q), lerp(2.2, 1, q)); X.rotate(-.18 + (1 - q) * .5); X.globalAlpha *= clamp(q * 2);
  circ(0, 0, r, null, PL.g, 4); circ(0, 0, r - 14, null, PL.g, 1.5);
  const txt = ' DATA PROTECTION · PRIVACY · LAW ·';
  X.save(); X.rotate(t * .25);
  X.font = FS.mono(15); X.fillStyle = PL.g; X.textAlign = 'center'; X.textBaseline = 'middle';
  [...txt].forEach((c, i) => { X.save(); X.rotate(i / txt.length * 6.2832); X.fillText(c, 0, -r + 28); X.restore(); });
  X.restore();
  gl('BY', { f: 'mono', s: 16, x: 0, y: -34, c: PL.g, tr: 4 });
  gl('LAW', { f: 'fx9', s: 62, x: 0, y: 14, c: PL.g, tr: -2 });
  X.restore();
}
S(ev(66.3), 'the law', (u) => {
  const t = ev(66.3) + u;
  inkBg(t, { gc: '#0e5a4a', gx: 1000, gy: 300 });
  const ex = E.i3(pr(t, ev(82.1) - .35, ev(82.1)));
  X.save(); X.globalAlpha *= 1 - ex;
  const ul = E.io(pr(t, ev(66.3), ev(66.3) + .4));
  rr(lerp(92, 92, ul), 380 - 2, lerp(700, 0, ul), 4, 2, PL.g, null, 2, 1 - ul);
  wseq([['PERSONAL', ev(66.3)], ['DATA', ev(66.95)], ['IS', ev(67.35)]], t, 92, 200, { f: 'fx9', s: 96, c: PL.cream, tr: -2.5, du: .4 });
  wseq([['PROTECTED', ev(67.55), PL.g], ['\n'], ['BY', ev(67.95), PL.g], ['LAW.', ev(68.15), PL.g]], t, 92, 310, { f: 'fx9', s: 96, c: PL.g, tr: -2.5, du: .4, lh: 110 });
  wseq([['Data', ev(68.75)], ['protection', ev(69.35)], ['laws', ev(70.15)], ['apply', ev(70.9)], ['to', ev(71.75)], ['every', ev(73.45), PL.cream], ['leak.', ev(74.15), PL.cream]], t, 96, 500, { f: 'mono', s: 25, c: '#9fc4bf', du: .3, pad: 10 });
  const sq = E.spr(pr(t, ev(73.45), ev(73.45) + .55));
  if (sq > 0 && sq < 1.2 && t < ev(73.45) + .3) { for (let i = 0; i < 16; i++) { const R2 = rng(i + 9), an = R2() * 6.28, d = 150 + R2() * 90 * E.qo(pr(t, ev(73.45) + .1, ev(73.45) + .3)); circ(1110 + Math.cos(an) * d, 330 + Math.sin(an) * d, 2 + R2() * 4, PL.g, null, 2, 1 - pr(t, ev(73.45) + .1, ev(73.45) + .4)); } }
  { X.save(); X.globalAlpha = 1; const zz = 1 + 13 * ex * ex; X.translate(lerp(1110, 640, ex), 330); X.scale(zz, zz); seal(t, 0, 0, 125, sq); X.restore(); }
  const C2 = [['REGULATORY TROUBLE', ev(78.1), -2.5, 560, -1], ['LOST TRUST', ev(79.2), 2, 640, 1]];
  C2.forEach(([w, t0, rot, y, dir]) => {
    const q = E.expo((t - t0) / .4); if (q <= 0) return;
    const s = 46, ww = txW(w, 'fx9', s, -1) + 110;
    const x = dir < 0 ? lerp(-ww - 100, 92, q) : lerp(SW + 100, 1188 - ww, q);
    smear(() => {
      X.save(); X.translate(x + ww / 2, y); X.rotate(rot * Math.PI / 180);
      rr(-ww / 2, -38, ww, 76, 6, PL.red);
      X.save(); X.translate(-ww / 2 + 40, 0); X.beginPath(); X.moveTo(0, -16); X.lineTo(17, 14); X.lineTo(-17, 14); X.closePath(); X.lineJoin = 'round'; X.lineWidth = 4; X.strokeStyle = PL.ink; X.stroke(); rr(-2, -6, 4, 11, 2, PL.ink); circ(0, 9, 2.2, PL.ink); X.restore();
      gl(w, { f: 'fx9', s, x: -ww / 2 + 78, y: 0, al: 'l', c: PL.ink, tr: -1 });
      X.restore();
    }, dir * -(1 - q) * 400);
  });
  X.restore();
  if (ex > 0) post.zoomblur(.18 * ex, 640, 330);
  hud(t);
}, { push: 0, punch: false, nocut: true, cam: (u) => ({ z: 1 + .025 * pr(u, 0, 12.6) }) });

function bigNum(v, x, y, s, col) {
  const int = Math.floor(v), d1 = Math.floor(v * 10 + 1e-6) % 10, d2 = Math.floor(v * 100 + 1e-6) % 10;
  const dw = tw('0', 'fx9', s), ch = cap('fx9', s);
  const parts = [['$'], [int % 10, d1 === 9 && v < 4.98 ? clamp((v * 10 % 1 - .4) / .6) : 0], ['.'], [d1, 0], [d2, 0], ['M']];
  const tot = parts.reduce((a, p) => a + (typeof p[0] === 'number' ? dw : txW(p[0], 'fx9', s, 0)), 0) + s * .04;
  let xx = x - tot / 2;
  parts.forEach(p => {
    if (typeof p[0] !== 'number') { gl(p[0], { f: 'fx9', s, x: xx, y, al: 'l', c: col }); xx += txW(p[0], 'fx9', s, 0) + s * .02; return; }
    const e = E.io(p[1]);
    clipR(xx - 8, y - ch * .62, dw + 16, ch * 1.24, () => { gl(String(p[0]), { f: 'fx9', s, x: xx + dw / 2, y: y - e * ch * 1.25, c: col }); if (e > 0) gl(String((p[0] + 1) % 10), { f: 'fx9', s, x: xx + dw / 2, y: y + (1 - e) * ch * 1.25, c: col }); });
    xx += dw;
  });
}
S(ev(82.1), 'the cost', (u) => {
  const t = ev(82.1) + u;
  inkBg(t, { gc: '#0e6a40', gx: 640, gy: 360 });
  const T = ev(82.1), en = 1 - E.expo((t - T) / .6);
  const R2 = rng(4);
  X.save(); X.globalAlpha *= .5;
  for (let c = 0; c < 26; c++) { const sp = 30 + R2() * 70, off = R2() * 900; for (let k = 0; k < 9; k++) { const y = ((off + k * 90 + (t - T) * sp) % 900) - 90; gl(String(Math.floor(R2() * 10)), { f: 'mono', s: 16, x: 30 + c * 48, y, c: rgba(PL.g, .12 + .1 * (k === 8 ? 1 : 0)) }); } }
  X.restore();
  const bi = E.i3(pr(t, ev(83.6) - .45, ev(83.6) + .05));
  if (bi < 1) {
    X.save(); X.globalAlpha *= 1 - bi; X.translate(640, 330 - bi * 220); X.scale(1 + bi * .35, 1 + bi * .35);
    smear(() => {
      riseL('IBM', { f: 'fx9', s: 250, x: 0, y: 0, al: 'c', c: PL.cream, tr: -4 }, t, T + .05, .07, .55);
      const pq = E.spr(pr(t, ev(83.0), ev(83.0) + .45));
      if (pq > 0) { X.save(); X.translate(0, 150); X.scale(pq, pq); pill(0, 0, 170, 54, PL.amber); gl('2026', { f: 'fx9', s: 32, x: 0, y: 0, c: PL.ink, tr: 1 }); X.restore(); }
    }, 0, -bi * 160);
    X.restore();
  }
  const hx = 1 - E.i3(pr(t, ev(85.8) - .45, ev(85.8)));
  X.save(); X.translate(0, en * 700 - (1 - hx) * 300); X.globalAlpha *= hx;
  const st = 'THE COST OF ONE LEAK', n = Math.floor(clamp((t - T - .1) / .9) * st.length);
  gl(st.slice(0, n) + (n < st.length ? '_' : ''), { f: 'mono', s: 16, x: 92, y: 210, al: 'l', c: PL.amber, tr: 3 });
  riseL('COST OF A', { f: 'fx9', s: 120, x: 92, y: 330, al: 'l', c: PL.cream, tr: -3 }, t, ev(83.6), .03, .5);
  riseL('DATA BREACH', { f: 'fx9', s: 120, x: 92, y: 465, al: 'l', c: PL.g, tr: -3 }, t, ev(83.6) + .2, .03, .5);
  X.restore();
  const np = E.expo((t - ev(85.8) + .15) / .6);
  if (np > 0) {
    const cq = pr(t, ev(85.8), ev(93.0)), v = Math.min(4.99, 4.99 * (E.qo(cq) * .6 + cq * .4));
    const land = t > ev(93.0) ? 1 + .05 * (1 - E.qo(pr(t, ev(93.0), ev(93.0) + .5))) : 1;
    const cxs = E.i3(pr(t, ev(95.7) - .35, ev(95.7)));
    X.save(); X.translate(640, 330 + (1 - np) * 500); X.scale(land * (1 + cxs * .3), land * Math.max(.02, 1 - cxs));
    if (t > ev(92.9)) glow(0, 0, 560, 200, PL.g, .3 * (1 - pr(t, ev(93.0), ev(95)) * .6));
    bigNum(v, 0, 0, 300, PL.g);
    X.restore();
    if (cxs > 0) rr(-470 * 1.0 + 640, 328, 940, 4, 2, PL.g, null, 2, cxs);
    X.save(); X.globalAlpha *= 1 - cxs;
    wseq([['ONE', ev(86.0), PL.cream], ['LEAK', ev(86.25)], ['CAN', ev(86.5)], ['COST', ev(87.3)], ['YOU', ev(87.5)], ['MILLIONS', ev(87.6)]], t, 640 - txW('RECORD GLOBAL AVERAGE COST OF A DATA BREACH', 'fx8', 30, 1) / 2, 520, { f: 'fx8', s: 30, c: '#bcd6d2', tr: 1, du: .35 });
    if (0) gl('', { f: 'mono', s: 11, x: 640, y: 590, c: PL.mute, tr: 2, a: E.qo(pr(t, ev(88.5), ev(89.5))) });
    X.restore();
  }
  const cx2 = E.i3(pr(t, ev(95.7) - .35, ev(95.7)));
  if (cx2 > 0) post.zoomblur(.12 * cx2, 640, 330);
  hud(t);
}, { push: 0, punch: false, nocut: true, cam: (u) => ({ z: 1 + .03 * E.io(pr(u, 3, 10.8)) }) });

const RULES = [[ev(95.7), 1], [ev(102.9), 2], [ev(115.2), 3], [ev(124.9), 4]];
function ruleNo(t) {
  let i = 0; RULES.forEach((r, k) => { if (t >= r[0]) i = k; });
  return [i, E.expo((t - RULES[i][0]) / .55)];
}
function ruleRail(t) {
  const [i, q] = ruleNo(t);
  gl('RULE', { f: 'mono', s: 16, x: 92, y: 168, al: 'l', c: PL.mute, tr: 6 });
  clipR(70, 190, 330, 300, () => {
    const n = '0' + RULES[i][1], p = i ? '0' + RULES[i - 1][1] : null;
    gl(n, { f: 'fx9', s: 260, x: 84, y: 330 + (1 - q) * 300, al: 'l', c: PL.g, tr: -10 });
    if (p && q < 1) gl(p, { f: 'fx9', s: 260, x: 84, y: 330 - q * 300, al: 'l', c: PL.g, tr: -10 });
  });
  gl('/04', { f: 'mono', s: 20, x: 96, y: 500, al: 'l', c: PL.mute, tr: 3 });
  rr(440, 150, 1.5, 420, 0, 'rgba(242,239,230,.12)');
}
function panel(t, t0, t1, fn) {
  if (t < t0 - .05 || t > t1 + .05) return;
  const qi = E.expo((t - t0) / .55), qo = E.i3(pr(t, t1 - .3, t1));
  X.save(); X.translate((1 - qi) * 260 - qo * 260, 0); X.globalAlpha *= clamp(qi * 2) * (1 - qo);
  fn(); X.restore();
}
const RX = 490;
S(ev(95.7), 'the rules', (u) => {
  const t = ev(95.7) + u;
  inkBg(t, { scroll: t * 15 });
  const ent = E.expo(u / .6);
  X.save(); X.translate(0, (1 - ent) * 300); X.globalAlpha *= clamp(ent * 2);
  ruleRail(t);
  X.restore();
  const lm = E.io(pr(t, ev(95.7), ev(95.7) + .5)), la = 1 - pr(t, ev(95.7) + .4, ev(95.7) + .7);
  if (la > 0) { X.save(); X.translate(lerp(640, 440.75, lm), lerp(330, 360, lm)); X.rotate(lm * Math.PI / 2); const Lw = lerp(940, 420, lm); rr(-Lw / 2, -2, Lw, 4, 2, PL.g, null, 2, la); X.restore(); }
  panel(t, ev(95.7), ev(102.9), () => {
    wseq([['USE', ev(95.7)], ['ONLY', ev(96.1)], ['\n'], ['APPROVED', ev(96.35), PL.g], ['\n'], ['AI', ev(96.45)], ['TOOLS', ev(96.6)]], t, RX, 205, { f: 'fx9', s: 96, c: PL.cream, lh: 104, tr: -2.5, du: .4 });
    const ck = E.spr(pr(t, ev(96.6), ev(96.6) + .5));
    if (ck > 0) { const x = RX + txW('APPROVED', 'fx9', 96, -2.5) + 60; X.save(); X.translate(x, 309); X.scale(ck, ck); circ(0, 0, 36, PL.g); X.beginPath(); X.moveTo(-15, 1); X.lineTo(-4, 12); X.lineTo(16, -10); X.lineWidth = 7; X.lineCap = 'round'; X.lineJoin = 'round'; X.strokeStyle = PL.ink; X.setLineDash([60 * E.io(pr(t, ev(96.7), ev(96.7) + .35)), 60]); X.stroke(); X.restore(); }
    wseq([['for', ev(98.85)], ['the', ev(99.05)], ['kind', ev(99.25)], ['of', ev(99.45)], ['data', ev(99.65), PL.g], ['you’re', ev(100.1)], ['working', ev(100.35)], ['with.', ev(100.85)]], t, RX + 4, 540, { f: 'fx6', s: 30, c: '#bcd6d2', du: .35, pad: 12 });
  });
  const FL = [['PARTNER NAMES', ev(104.55)], ['STAFF NAMES', ev(104.95)], ['PRICING FIGURES', ev(105.55)], ['ID NUMBERS', ev(106.75)]];
  panel(t, ev(102.9), ev(110.0), () => {
    wseq([['SHARE', ev(102.95)], ['THE', ev(103.05)], ['\n'], ['MINIMUM.', ev(103.15), PL.g]], t, RX, 205, { f: 'fx9', s: 96, c: PL.cream, lh: 104, tr: -2.5, du: .4 });
    FL.forEach(([w, t0], i) => {
      const q = E.expo((t - t0) / .45); if (q <= 0) return;
      const y = 396 + i * 62, ww = txW(w, 'mono', 30, 2);
      X.save(); X.globalAlpha *= clamp(q * 2); X.translate((1 - q) * 80, 0);
      gl(`0${i + 1}`, { f: 'mono', s: 17, x: RX, y, al: 'l', c: PL.mute, tr: 2 });
      gl(w, { f: 'mono', s: 30, x: RX + 52, y, al: 'l', c: PL.cream, tr: 2 });
      const rd = E.io(pr(t, ev(107.4) + i * .45, ev(107.4) + i * .45 + .4));
      if (rd > 0) { rr(RX + 42, y - 23, (ww + 20) * rd, 46, 4, '#000'); if (rd < 1) { X.save(); X.translate(RX + 42 + (ww + 20) * rd, y); X.rotate(-.5); rr(-6, -30, 12, 30, 4, PL.cream); X.restore(); } }
      else if (t > t0) rr(RX + 42, y - 23, ww + 20, 46, 4, null, rgba(PL.red, .8), 1.5);
      X.restore();
    });
    const rd2 = E.qo(pr(t, ev(109.2), ev(109.7)));
    if (rd2 > 0) gl('REDACTED ✓', { f: 'mono', s: 18, x: RX + 440, y: 396, al: 'l', c: PL.g, tr: 3, a: rd2 });
  });
  panel(t, ev(110.0), ev(115.2), () => {
    gl('BUT…', { f: 'mono', s: 18, x: RX, y: 180, al: 'l', c: PL.amber, tr: 6, a: E.qo(pr(t, ev(110.0), ev(110.4))) });
    wseq([['Removing', ev(110.75)], ['a', ev(110.85)], ['name', ev(110.95)], ['\n'], ['alone', ev(111.2)], ['doesn’t', ev(111.9)], ['always', ev(112.3)], ['\n'], ['make', ev(112.75)], ['data', ev(113.1)]], t, RX, 250, { f: 'fx9', s: 76, c: PL.cream, lh: 90, tr: -2, du: .4 });
    const aq = E.expo((t - ev(113.85)) / .45);
    if (aq > 0) {
      const sc = scramble('ANONYMOUS.', 'anonymous.', clamp((t - ev(113.85)) / .6), 21);
      clipR(RX - 10, 480, 800, 130, () => gl(sc, { f: 'fx9', s: 76, x: RX, y: 520 + (1 - aq) * 110, al: 'l', c: PL.g, tr: -2 }));
      const st = E.io(pr(t, ev(114.3), ev(114.7)));
      if (st > 0) rr(RX - 6, 518, (txW('anonymous.', 'fx9', 76, -2) + 12) * st, 7, 3, PL.red);
    }
  });
  const NP2 = [['PASSWORDS', ev(115.95)], ['PINs', ev(116.7)], ['ACCESS TOKENS', ev(117.3)], ['CUSTOMER RECORDS', ev(118.9)]];
  panel(t, ev(115.2), ev(124.9), () => {
    wseq([['NEVER', ev(115.0)], ['PASTE', ev(115.5)], ['INTO', ev(115.7)], ['AN', ev(115.8)], ['\n'], ['UNAPPROVED', ev(115.95), PL.red], ['TOOL.', ev(116.1)]], t, RX, 205, { f: 'fx9', s: Math.min(72, fitS('NEVER PASTE INTO AN', 'fx9', 690, -2)), c: PL.cream, lh: 80, tr: -2, du: .4 });
    NP2.forEach(([w, t0], i) => {
      const q = E.expo((t - t0) / .45); if (q <= 0) return;
      const x = RX, y = 392 + i * 64, CW = 600;
      X.save(); X.globalAlpha *= clamp(q * 2); X.translate((1 - q) * 120, 0);
      rr(x, y - 27, CW, 54, 10, 'rgba(255,77,61,.08)', rgba(PL.red, .5), 1.5);
      const s = 34;
      gl(w, { f: 'fx9', s, x: x + 22, y, al: 'l', c: PL.cream, tr: -.5 });
      const sk = E.io(pr(t, t0 + .25, t0 + .55));
      if (sk > 0) rr(x + 16, y - 2, (txW(w, 'fx9', s, -.5) + 14) * sk, 5, 2.5, PL.red);
      const xb = E.spr(pr(t, t0 + .35, t0 + .75));
      if (xb > 0) { X.save(); X.translate(x + CW - 34, y); X.scale(xb, xb); X.rotate((1 - xb) * 1.4); circ(0, 0, 17, PL.red); line(-6, -6, 6, 6, PL.ink, 3.5); line(6, -6, -6, 6, PL.ink, 3.5); X.restore(); }
      X.restore();
    });
  });
  panel(t, ev(124.9), 103.6, () => {
    wseq([['SENSITIVE', ev(125.5)], ['DATA', ev(125.75)], ['GONE', ev(125.95)], ['\n'], ['SOMEWHERE', ev(126.1)], ['IT', ev(126.25)], ['\n'], ['SHOULDN’T?', ev(126.45)]], t, RX, 200, { f: 'fx9', s: 66, c: PL.cream, lh: 76, tr: -1.5, du: .4 });
    wseq([['REPORT', ev(126.75), PL.g], ['IT', ev(126.95), PL.g], ['\n'], ['STRAIGHT', ev(127.1), PL.g], ['AWAY.', ev(127.5), PL.g]], t, RX, 440, { f: 'fx9', s: 66, c: PL.g, lh: 76, tr: -1.5, du: .4 });
    const pp = t > ev(127.6) ? 1 : 0;
    if (pp) for (let i = 0; i < 3; i++) { const ph = ((t - ev(127.6) - i * .4) % 1.2 + 1.2) % 1.2 / 1.2; circ(1140, 470, 30 + ph * 90, null, PL.g, 2, (1 - ph) * .6); }
    if (pp) { const q = E.spr(pr(t, ev(127.6), ev(127.6) + .5)); X.save(); X.translate(1140, 470); X.scale(q, q); circ(0, 0, 34, PL.g); ico('mega', 0, 0, 30, PL.ink, { lw: 2.4 }); X.restore(); }
  });
  const fv = E.io(pr(t, 103.3, 103.75));
  if (t > 103.3) {
    const r0 = { x: 1106, y: 436, w: 68, h: 68 }, r1 = { x: -10, y: -10, w: SW + 20, h: SH + 20 };
    const r = { x: lerp(r0.x, r1.x, fv), y: lerp(r0.y, r1.y, fv), w: lerp(r0.w, r1.w, fv), h: lerp(r0.h, r1.h, fv) };
    duo('c6', r.x, r.y, r.w, r.h, { r: lerp(34, 0, fv), z: 1.06 + .04 * pr(t, 103.6, 106.4) });
  }
  const gq = E.i3(pr(t, 106.0, 106.4));
  if (gq > 0) { X.save(); X.beginPath(); X.arc(640, 360, gq * 800 + 1, 0, 7); X.fillStyle = PL.g; X.fill(); X.restore(); }
  hud(t);
}, { push: 0, punch: false, nocut: true, cam: (u) => ({ z: 1 + .015 * Math.sin(u * .4) }) });

S(106.40, 'remember', (u) => {
  const t = 106.4 + u;
  bg(PL.g);
  X.save(); X.globalAlpha = .08; X.strokeStyle = PL.ink; X.lineWidth = 1; X.beginPath(); for (let x = 0; x <= SW; x += 80) { X.moveTo(x, -400); X.lineTo(x, SH + 400); } for (let y = 0; y <= SH; y += 80) { X.moveTo(-200, y); X.lineTo(SW + 200, y); } X.stroke(); X.restore();
  glow(900, 300, 600, 400, '#9dffb4', .25);
  const ex = E.i3(pr(t, 113.2, 113.6));
  const up = E.io(pr(t, 110.9, 111.4));
  X.save(); X.translate(92, 150); X.scale(1 - .42 * up, 1 - .42 * up); X.translate(-92, -150 - up * 60); X.globalAlpha *= 1 - up * .4;
  wseq([['AI', ev(132.95)], ['helps', ev(133.3)], ['you', ev(133.7)], ['work', ev(133.85)], ['faster.', ev(134.2)]], t, 92, 200, { f: 'fx9', s: 88, c: PL.ink, tr: -2.5, du: .4, pad: 24 });
  wseq([['Protecting', ev(135.3)], ['data', ev(135.85)], ['keeps', ev(136.6)], ['the', ev(136.85)], ['whole', ev(137.2)], ['\n'], ['organisation', ev(137.7)], ['safe.', ev(138.3), PL.cream]], t, 92, 318, { f: 'fx8', s: 62, c: '#0b3a2a', tr: -1.5, du: .4, lh: 74, pad: 20 });
  X.restore();
  const s1 = 112, x0 = 92;
  riseL('THINK BEFORE', { f: 'fx9', s: s1, x: x0, y: 440, al: 'l', c: PL.ink, tr: -3 }, t, ev(139.3), .035, .5);
  const kq = E.spr(pr(t, 111.65, 111.95)), kp = clamp(pr(t, 112.05, 112.12) - pr(t, 112.3, 112.4));
  const ko = E.i3(pr(t, 112.6, 112.9));
  if (ko < 1) { X.save(); X.globalAlpha *= 1 - ko; keycap(1000, 600, 'Ctrl', 120, kq, kp); keycap(1120, 600, 'V', 84, E.spr(pr(t, 111.75, 112.05)), kp); X.restore(); }
  if (t >= 112.1) {
    const w2 = txW('YOU PASTE.', 'fx9', s1, -3), fl = 1 - pr(t, 112.1, 112.6);
    if (fl > 0) rr(x0 - 10, 565 - 70, w2 + 20, 140, 6, rgba(PL.cream, .7 * fl));
    gl('YOU PASTE.', { f: 'fx9', s: s1, x: x0, y: 565, al: 'l', c: PL.cream, tr: -3 });
    caret(x0 + w2 + 14, 565, 118, PL.cream, t);
  }
  if (ex > 0) { X.save(); X.beginPath(); X.arc(640, 252, (1 - ex) * 1000 + .1, 0, 7); X.rect(-300, -300, SW + 600, SH + 600); X.fillStyle = PL.ink; X.fill('evenodd'); X.restore(); }
  hud(t, { dark: true });
}, { push: 0, punch: false, nocut: true, cam: (u) => ({ z: 1 + .03 * pr(u, 0, 7.2) }) });

S(113.60, 'usman haider', (u) => {
  const t = 113.6 + u;
  inkBg(t, { gx: 640, gy: 260, gc: '#0f5a52' });
  const pq = E.spr(pr(t, 113.65, 114.3));
  if (pq > 0) {
    for (let i = 0; i < 2; i++) { const ph = pr(t, 113.8 + i * .25, 114.9 + i * .25); if (ph > 0 && ph < 1) circ(640, 252, 60 + ph * 150, null, PL.g, 2, (1 - ph) * .6); }
    X.save(); X.translate(640, 252); X.rotate((1 - pq) * -.6); umark(0, 0, 58 * pq, 1); X.restore();
  }
  riseL('Usman Haider', { f: 'fx8', s: 86, x: 640, y: 378, al: 'c', c: PL.cream, tr: -1 }, t, 113.95, .05, .55);
  wseq([['Motion', 114.6], ['built', 114.7], ['in', 114.8], ['code.', 114.9]], t, 640 - txW('Motion built in code.', 'fx5', 26, 0) / 2, 446, { f: 'fx5', s: 26, c: '#cfe0de', du: .35, pad: 10 });
  const bq = E.io(pr(t, 115.0, 115.6));
  if (bq > 0) {
    X.save(); X.beginPath(); X.roundRect(640 - 210, 520 - 25, 420, 50, 25); X.setLineDash([920 * bq, 920]); X.lineWidth = 2.2; X.strokeStyle = PL.g; X.stroke(); X.restore();
    gl('THINK BEFORE YOU PASTE', { f: 'mono', s: 15, x: 640, y: 520, c: PL.g, tr: lerp(12, 5, bq), a: E.qo(pr(t, 115.15, 115.6)) });
  }
  const fo = pr(t, 116.4, 117.1);
  if (fo > 0) rect(-10, -10, SW + 20, SH + 20, '#000', E.io(fo));
}, { push: 0, punch: false, nocut: true, cam: (u) => ({ z: 1.04 - .04 * E.qo(pr(u, 0, 2)) + .015 * pr(u, 2, 3.5) }) });

const GLITCH = [[18.70, .35, 1], [20.48, .3, .8], [21.45, .14, .55], [22.35, .18, .7], [23.24, .12, .5], [23.79, .12, .5], [24.34, .12, .55], [24.89, .14, .6], [ev(43.5), .3, .8], [ev(78.1), .2, .7], [ev(79.2), .2, .7], [ev(113.85), .4, .5], [ev(115.95), .2, .5]];
const IMPACT = [[1.06, .6], [ev(16.5), .5], [ev(17.95), .4], [ev(19.0), .4], [18.74, 1], [20.5, .4], [ev(33.3) + .3, .8], [ev(38.5) + .2, .4], [ev(40.9) + .2, .4], [ev(43.5) + .2, .6], [ev(47.8) + .2, .5], [ev(67.55), .4], [ev(73.45), 1], [ev(78.1) + .1, .7], [ev(79.2) + .1, .7], [ev(82.1) + .2, .6], [ev(93.0), .9], [ev(95.7) + .3, .4], [ev(102.9) + .2, .4], [ev(115.2) + .1, .4], [ev(124.9) + .2, .4], [ev(127.6), .5], [112.1, .7]];
function glitchAt(t) {
  for (const [t0, d, a] of GLITCH) {
    const p = pr(t, t0, t0 + d); if (p <= 0 || p >= 1) continue;
    const f = Math.floor(t * FPS), amp = a * (1 - p * .6);
    if (f % 3 === 2) continue;
    post.slices(f * 7 + 3, 4 + (f % 4), 70 * amp); post.rgb(7 * amp);
  }
}
function shakeAt(t) {
  let x = 0, y = 0, z = 0;
  for (const [t0, a] of IMPACT) {
    const p = pr(t, t0, t0 + .45); if (p <= 0 || p >= 1) continue;
    const d = Math.pow(1 - p, 2.2) * a;
    x += Math.sin(t * 93 + t0) * 11 * d; y += Math.cos(t * 71 + t0 * 2) * 8 * d; z += .035 * d;
  }
  return { x, y, z };
}
SHOTS.forEach(sh => {
  const f = sh.fn, cm = sh.cam;
  sh.fn = (u, d) => { f(u, d); glitchAt(sh.t + u); };
  sh.cam = (u, d) => { const c = cm ? cm(u, d) : {}, k = shakeAt(sh.t + u); return { z: (c.z ?? 1) * (1 + k.z), x: (c.x || 0) + k.x, y: (c.y || 0) + k.y, r: c.r || 0 }; };
});
const SFX = [];
[[1.0, 1], [1.04, .8], [9.8, 1], [9.84, .8], [12.05, 1], [12.09, .8], [112.05, 1], [112.09, .8]].forEach(([t, g]) => SFX.push([t, 'key', g]));
for (let t = 1.55; t < 2.25; t += .055) SFX.push([t, 'type', .35]);
for (let t = ev(82.1) + .1; t < ev(82.1) + 1.0; t += .045) SFX.push([t, 'type', .3]);
[3.45, 4.6, 11.2, 20.45, 22.74, ev(33.3) - .1, 30.5, 37.9, 39.3, 52.65, 65.33, 76.2, ev(102.9) - .1, ev(110) - .1, ev(115.2) - .1, ev(124.9) - .1, 103.3, 106.0, 113.2].forEach(t => SFX.push([t, 'whoosh', .7]));
SFX.push([24.4, 'riser', .6, 2.2]);
IMPACT.forEach(([t, a]) => SFX.push([t, 'impact', a]));
GLITCH.forEach(([t, d, a]) => SFX.push([t, 'glitch', a * .6, d]));
SL.forEach(r => SFX.push([r[2], 'tick', .6]));
SFX.push([ev(85.8), 'roll', .45, ev(93.0) - ev(85.8)]);
[[ev(21.3) - .05, .6], [ev(96.6), .7], [ev(116.7) + .35, .4], [ev(117.3) + .35, .4], [ev(118.9) + .35, .4], [ev(115.95) + .35, .4]].forEach(([t, g]) => SFX.push([t, 'pop', g]));
SFX.push([113.7, 'chime', .6]);
SFX.sort((a, b) => a[0] - b[0]);

const REEL_END = 43.0;
const WARP = [
  [[0, .2], [3.54, 4.0]], [[3.54, 4.0], [5.25, 6.5]], [[5.25, 13.3], [7.66, 16.6]], [[7.66, 8.0], [8.72, 9.5]],
  [[8.72, 11.2], [10.48, 13.0]], [[10.48, 16.8], [13.05, 18.95]], [[13.05, 20.5], [15.08, 23.4]],
  [[15.08, 23.4], [16.0, 26.7], [17.22, 28.4]], [[17.22, 30.6], [18.49, 33.6], [19.69, 35.6], [21.86, 38.3]],
  [[21.86, 40.0], [22.7, 42.3]], [[22.7, 44.8], [23.45, 46.6]], [[23.45, 47.0], [24.15, 48.4]], [[24.15, 51.9], [25.0, 53.0]],
  [[25.0, 38.6], [26.42, 40.0]], [[26.42, 62.3], [28.5, 65.6]], [[28.5, 68.8], [30.01, 74.6]], [[30.01, 76.4], [31.02, 77.2]],
  [[31.02, 77.2], [32.34, 79.0]], [[32.34, 85.4], [33.34, 87.6]], [[33.34, 92.4], [36.11, 96.2]], [[36.11, 100.3], [37.25, 101.4]],
  [[37.25, 101.4], [38.61, 103.55]], [[38.61, 111.7], [39.84, 113.55]], [[39.84, 113.6], [REEL_END, 116.76]],
];
function warpSeg(t) { for (const s of WARP) if (t < s[s.length - 1][0]) return s; return WARP[WARP.length - 1]; }
function warpT(t) {
  const s = warpSeg(t);
  if (t <= s[0][0]) return s[0][1];
  for (let i = 1; i < s.length; i++) if (t <= s[i][0]) return s[i - 1][1] + (s[i][1] - s[i - 1][1]) * (t - s[i - 1][0]) / (s[i][0] - s[i - 1][0]);
  return s[s.length - 1][1];
}
function warpRate(t) { const d = 1 / 120; return Math.max(.1, (warpT(t + d) - warpT(t - d)) / (2 * d)); }
const JUMPS = WARP.slice(1).filter((s, i) => Math.abs(s[0][1] - WARP[i][WARP[i].length - 1][1]) > .05).map(s => s[0][0]);
const NGL = JUMPS.map(t => [t - .03, .14, .65]);
const NHIT = [[3.54, .7], [12.26, .6], [15.04, .8], [27.04, .9], [30.04, .8], [37.25, .6], [39.04, .7]];
let NEWT = 0;
const _renderScreen = renderScreen, _syncClips = syncClips, _glitchAt = glitchAt, _shakeAt = shakeAt;
renderScreen = (t, N, sh) => { NEWT = t; return _renderScreen(warpT(t), N, sh); };
syncClips = (t, t1 = t) => _syncClips(warpT(t), warpT(t1));
glitchAt = t => {
  _glitchAt(t);
  for (const [t0, d, a] of NGL) {
    const p = pr(NEWT, t0, t0 + d); if (p <= 0 || p >= 1) continue;
    const f = Math.floor(NEWT * FPS), amp = a * (1 - p * .5);
    post.slices(f * 11 + 5, 5 + (f % 3), 80 * amp); post.rgb(8 * amp);
  }
};
shakeAt = t => {
  const k = _shakeAt(t);
  for (const [t0, a] of NHIT) {
    const p = pr(NEWT, t0, t0 + .45); if (p <= 0 || p >= 1) continue;
    const d = Math.pow(1 - p, 2.2) * a;
    k.x += Math.sin(NEWT * 93 + t0) * 11 * d; k.y += Math.cos(NEWT * 71 + t0 * 2) * 8 * d; k.z += .035 * d;
  }
  return k;
};
{
  const old = SFX.splice(0, SFX.length), out = [];
  for (const c of old) {
    for (const s of WARP) {
      for (let i = 1; i < s.length; i++) {
        const [n0, o0] = s[i - 1], [n1, o1] = s[i];
        if (c[0] >= o0 && c[0] < o1) out.push([n0 + (c[0] - o0) * (n1 - n0) / (o1 - o0), c[1], c[2] * .7, c[3] ? c[3] * (n1 - n0) / (o1 - o0) : c[3]]);
      }
    }
  }
  JUMPS.forEach(t => out.push([t - .08, 'whoosh', .45]));
  [[12.26, .6], [37.25, .55]].forEach(([t, a]) => out.push([t, 'impact', a]));
  out.sort((a, b) => a[0] - b[0]).forEach(c => SFX.push(c));
}
