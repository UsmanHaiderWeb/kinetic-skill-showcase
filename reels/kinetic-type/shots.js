'use strict';
const W2 = SW / 2, H2 = SH / 2;
const jit = (seed, amp) => { const r = rng(seed + Math.floor(GT * FPS) * 131); return [(r() - .5) * 2 * amp, (r() - .5) * 2 * amp]; };
const beat = (u, t0, frames = 2) => u >= t0 && u < t0 + frames / FPS;

const WH = '#f3eef3', INK = '#0e0b10', RED = '#f2363f', HOT = '#ff2f4a', PAPER = '#d6d3df', NAVY = '#060a3a';
const GLW = ['rgba(255,40,80,.6)', 34];
const scr = fn => { X.save(); X.setTransform(R.res, 0, 0, R.res, 0, 0); fn(); X.restore(); };
const camAt = (z, fx0, fy0, r = 0) => { X.translate(W2, H2); X.scale(z, z); if (r) X.rotate(r * Math.PI / 180); X.translate(-fx0, -fy0); };
const fitS = (str, f, w, tr = 0) => 100 * w / tw(str, f, 100, tr);
const step = (t, fps = 12) => Math.floor(t * fps);
const dpf = (f, t) => (f(t + 1 / 120) - f(t - 1 / 120)) * 2 * .85;
function lettersAt(str, f, s, tr, cx) {
  X.save(); X.font = FS[f](s); X.letterSpacing = '0px';
  const ws = [...str].map(ch => X.measureText(ch).width); X.restore();
  const tot = ws.reduce((a, b) => a + b, 0) + tr * (ws.length - 1);
  let x = cx - tot / 2;
  return ws.map(w => { const c = x + w / 2; x += w + tr; return [c, w]; });
}
function SCENE(t0, t1, beats, fn) {
  beats.forEach(([t, name]) => S(t, name, () => { U = GT - t0; D = t1 - t0; fn(U, D); }, { push: 0, punch: false, nocut: true, sc0: t0, sc1: t1 }));
}
function paperS() { bg(PAPER); glow(W2, H2, 760, 440, '#ffffff', .16); }
function redS() { bg(RED); glow(W2, H2, 760, 460, '#ff9a9a', .2); }
function maroonS(t) {
  bg('#030001');
  glow(W2 - 20, H2 + 30, 780, 430, '#d80a30', .9); glow(W2 - 20, H2 + 50, 460, 230, '#ff1838', .3);
  dots(.9, '#ff8098', 22, 'color-dodge'); bokeh(t, 18, 9, '#ff3a58', .5);
}
function topDash(a = 1) { scr(() => { X.globalAlpha = .35 * a; X.fillStyle = '#dcdce6'; for (let x = 4; x < SW; x += 18) X.fillRect(x, 8, 9, 2); }); }
function laser(x0, y0, x1, y1, a = 1) {
  line(x0, y0, x1, y1, '#ff1f3d', 46, .07 * a); line(x0, y0, x1, y1, '#ff1f3d', 28, .14 * a); line(x0, y0, x1, y1, '#ff2a45', 16, .28 * a);
  line(x0, y0, x1, y1, '#ff4a60', 9, .5 * a); line(x0, y0, x1, y1, '#ff5b6e', 5, .9 * a);
  line(x0, y0, x1, y1, '#fff0f2', 1.8, a);
}
function spray(x, y, t, seed, n = 26, r = 120, a = 1) {
  const Rr = rng(seed + step(t, 30) * 7);
  X.save(); X.globalCompositeOperation = 'lighter'; X.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const ang = Rr() * 6.283, d0 = Rr() * r * .3, d1 = d0 + 8 + Rr() * r;
    X.globalAlpha = a * (.4 + .6 * Rr()); X.strokeStyle = Rr() < .5 ? '#ffd2a8' : '#ff8a9c'; X.lineWidth = .8 + Rr() * 1.4;
    X.beginPath(); X.moveTo(x + Math.cos(ang) * d0, y + Math.sin(ang) * d0); X.lineTo(x + Math.cos(ang) * d1, y + Math.sin(ang) * d1); X.stroke();
  }
  X.restore();
}

function aIntro(t) {
  const dk = clamp((t - .7) / .033);
  scr(() => { bg(`rgb(${lerp(6, 1, dk) | 0},${lerp(11, 2, dk) | 0},${lerp(40, 26, dk) | 0})`); glow(W2, H2, 760, 440, '#0a1248', .3 * (1 - dk * .6)); });
  const p = t < .82 ? (t - .6) / .25 : .88 + (t - .82) * 1.2, Rr = rng(21), cy = H2 + 6, CX = W2 + 16;
  X.save(); X.globalCompositeOperation = 'lighter'; X.lineCap = 'round';
  for (let i = 0; i < 125; i++) {
    const a0 = Rr() * 6.283, r0 = 180 + Rr() * 380, sp = .2 + Rr() * .35, w = 1.6 + Rr() * 2.2, d0 = .05 + Rr() * .42, al = .45 + .5 * Rr(), pk = Rr() < .25, tl0 = .12 + Rr() * .06;
    const q = (p - d0) / (1 - d0);
    if (q <= 0) continue;
    const pos = qq => { qq = Math.max(0, qq); const e = Math.pow(Math.min(qq, 1), 1.8), r = r0 * (1 - .97 * e), a = a0 + sp * Math.sin(Math.PI / 2 * Math.min(e / .75, 1)); return [CX + Math.cos(a) * r * 1.12, cy + Math.sin(a) * r * .8]; }, tl = tl0 * (1 + clamp(q));
    const A = al * clamp(q * 7);
    X.strokeStyle = pk ? '#ffb0d4' : '#d4ccff';
    let [px0, py0] = pos(q - tl);
    for (let k = 1; k <= 10; k++) {
      const [x1, y1] = pos(q - tl + tl * k / 10);
      X.globalAlpha = A * (.35 + .65 * k / 10); X.lineWidth = w * Math.sin(Math.PI * k / 11);
      X.beginPath(); X.moveTo(px0, py0); X.lineTo(x1, y1); X.stroke(); px0 = x1; py0 = y1;
    }
  }
  X.restore();
  if (t > .74) {
    const Rb = rng(57); X.save(); X.filter = `blur(${(5 * R.res).toFixed(1)}px)`;
    for (let i = 0; i < 9; i++) { const bx = 120 + Rb() * 1040, by = 80 + Rb() * 560, br = 7 + Rb() * 8; X.globalAlpha = .4 * clamp((t - .74 - Rb() * .06) / .04); circ(bx, by, br, '#ff6a98'); }
    X.restore();
  }
  const gr = KEY([[.58, 12], [.667, 60], [.733, 115], [.8, 135], [.867, 185], [.92, 210]], t);
  const gi = KEY([[.58, .7], [.667, 1.6], [.733, 2.2], [.867, 2.8]], t);
  glow(CX, cy, gr * 1.2, gr, "#ff1f45", gi);
  circ(CX, cy, KEY([[.58, 2.6], [.667, 4], [.733, 6]], t), '#ff3a50');
  const cr = KEY([[.62, 0], [.667, 2.5], [.733, 5], [.867, 7]], t);
  if (cr > 0) { glow(CX, cy, cr * 3, cr * 3, "#ffffff", .8); circ(CX, cy, cr, '#fff4f6'); }
  const ll = KEY([[.7, 0], [.733, 120], [.8, 170], [.867, 260], [.92, 300]], t);
  if (ll > 0) { line(CX - ll, cy, CX + ll, cy, "#ff5a78", 3, .7, 10); line(CX - ll * .7, cy, CX + ll * .7, cy, '#ffe0e8', 1.2, .9); }
}
const NOG = t => ({ s: fitS('NO', 'heavy', 1232), x: W2 - 19 + KEY([[.933, -60], [1.0, -40], [1.067, -15], [1.1, 0]], t), y: H2 + 7 + KEY([[.933, 35], [.967, 15], [1.0, 0]], t), sy: .815, z: KEY([[.933, 1.5], [.967, 1.4], [1.0, 1.3], [1.033, 1.18], [1.067, 1.08], [1.1, 1.03], [1.167, 1], [1.30, 1.03], [1.333, 1.07], [1.367, 1.1], [1.40, 1.2], [1.43, 1.26]], t) });
function noLetters(t, c, gw, a = 1, dx = 0) {
  const G = NOG(t);
  X.save(); X.translate(W2, H2); X.scale(G.z, G.z); X.translate(-W2, -H2);
  glS('NO', { s: G.s, x: G.x, y: G.y, sy: G.sy, c, glow: gw, a }, dx, 0);
  X.restore();
}
function aNO(t) {
  const G = NOG(t), y = G.y, mg = clamp((t - 1.0) / .05), fl = clamp(1 - Math.abs(t - .985) / .045);
  scr(() => {
    bg('#04030e'); dots(.06 * (1 - mg), '#9aa0ff', 20);
    glow(W2, H2, 720, 430, '#c0104c', 1.25 * mg); glow(W2 + 20, H2, 380, 230, '#ff2a6a', .45 * mg);
    if (fl > 0) { X.globalAlpha = fl; bg('#c4a8d8'); glow(W2, H2, 640, 360, '#ffd8f0', .8); glow(0, 0, 420, 300, '#2a1a50', .5, 'source-over'); glow(SW, SH, 420, 300, '#2a1a50', .5, 'source-over'); glow(W2, H2 + 60, 760, 300, '#ff4c8c', .45); X.globalAlpha = 1; }
  });
  X.save(); X.translate(W2, H2); X.scale(G.z, G.z); X.translate(-W2, -H2);
  const ox = G.x + .27 * G.s * 1.6, wa = .5 * clamp((t - .95) / .06);
  X.save(); X.globalAlpha = wa; X.strokeStyle = '#d6c6f0'; X.lineWidth = 2;
  X.beginPath(); X.ellipse(ox + 120, y - 20, 420, 330, 0, 0, 7); X.stroke(); X.globalAlpha = wa * .6; X.beginPath(); X.ellipse(ox + 150, y - 10, 445, 345, 0, 0, 7); X.stroke(); X.restore();
  for (let k = 0; k < 3; k++) gl('N', { s: G.s * 1.06, x: G.x - .29 * G.s + 40 - k * 9, y: y - 26 - k * 7, sy: G.sy, hollow: true, stroke: 2, sc: '#cbbbe8', a: wa * (1 - k * .25) });
  rings(ox + 40, y, 7, 22, '#ff6a8a', .22 * mg * (1 - clamp((t - 1.12) / .1)), 60);
  X.restore();
  const amp = KEY([[.933, 120], [1.0, 90], [1.067, 50], [1.1, 22], [1.12, 0]], t);
  const col = t < .96 ? '#aeb0ec' : WH, gw = t < .96 ? null : t > 1.31 ? ['rgba(190,200,255,.8)', 30] : ['rgba(255,40,110,.9)', fl > .3 ? 70 : 40];
  const draw = () => noLetters(t, col, gw, 1, t > 1.32 ? (t - 1.32) * 1200 : 0);
  if (amp > 0) {
    const Rr = rng(step(t, 30) * 13 + 5), tr = X.getTransform(), A = layer('noS', SW, SH, () => { X.setTransform(tr); draw(); });
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0); let yy = 0; const H = A.height, k = R.res;
    while (yy < H) { const hh = Math.min((50 + Rr() * 110) * k, H - yy), off = Rr() < .7 ? (Rr() - .5) * 2 * amp * k : 0; X.drawImage(A, 0, yy, A.width, hh, off, yy, A.width, hh); yy += hh; }
    X.restore();
  } else draw();
  if (fl > 0) noLetters(t, '#ffffff', ['rgba(255,200,235,1)', 60], fl * .85, 40);
  const cx = W2 + 10;
  if (t < .97) {
    const ba = 1 - clamp((t - .933) / .035), Rb = rng(41);
    X.save(); X.globalCompositeOperation = 'lighter'; X.strokeStyle = '#ffd6ec'; X.lineCap = 'round';
    for (let i = 0; i < 60; i++) { const a = Rb() * 6.283, r1 = 20 + Rb() * 40, L = 60 + Rb() * 220; X.globalAlpha = ba * (.3 + .5 * Rb()); X.lineWidth = .8 + Rb() * 1.4; X.beginPath(); X.moveTo(cx + Math.cos(a) * r1, y + Math.sin(a) * r1); X.lineTo(cx + Math.cos(a) * (r1 + L), y + Math.sin(a) * (r1 + L)); X.stroke(); }
    X.restore();
    glow(cx, y, 120, 100, '#ff1f45', 1.6 * ba); glow(cx, y, 22, 22, '#ffffff', ba); circ(cx, y, 7, `rgba(255,240,244,${ba})`);
  }
  line(-50, y, SW + 50, y, '#ff3a5c', 3, .75, 12); line(W2 - 420, y, W2 + 420, y, '#ffe4ea', 1.2, .7);
  if (t > 1.0) { const Rs = rng(step(t, 30) + 9); X.save(); X.strokeStyle = '#ffc0d0'; X.lineWidth = 1.2; X.globalAlpha = .6; X.beginPath(); for (let i = 0; i < 18; i++) { const a = Rs() * 6.283, r1 = 30 + Rs() * 40, L = 20 + Rs() * 70; X.moveTo(cx + 15 + Math.cos(a) * r1, y + Math.sin(a) * r1); X.lineTo(cx + 15 + Math.cos(a) * (r1 + L), y + Math.sin(a) * (r1 + L)); } X.stroke(); X.restore(); }
}
const KEY = (K, u) => { if (u <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (u <= K[i][0]) { const f = (u - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * f; } return K[K.length - 1][1]; };
const WAY0 = 1.755, SLOPE = -.125, LX = 640, LY = 360;
const ly = x => LY + (x - LX) * SLOPE;
function aFUCK(t) {
  scr(() => bg(RED));
  const s = fitS('FUCKING', 'cond', 1215), y = H2 + 2, FSY = .73, ch = cap('cond', s) * FSY;
  const px = tt => W2 + 8 + 14 * Math.max(0, tt - 1.46) - KEY([[1.655, 0], [1.667, 6], [1.70, 30], [1.733, 50]], tt);
  const x = px(t);
  const z = KEY([[1.667, 1], [1.70, 1.1], [1.733, 1.16], [1.76, 1.2]], t), M = KEY([[1.67, 0], [1.70, 6]], t);
  const ang = Math.atan(SLOPE), ux = Math.cos(ang), uy = Math.sin(ang);
  const text = () => {
    X.save(); camAt(z, LX, LY);
    const fz = KEY([[1.35, 1.3], [1.367, 1.24], [1.40, 1.1], [1.433, 1.07], [1.467, 1.04], [1.5, 1]], t); X.translate(560 + KEY([[1.367, -75], [1.40, -57], [1.433, -16], [1.467, -5], [1.5, 0]], t), LY); X.scale(fz, fz); X.translate(-560, -LY);
    const ga = .45 * clamp((t - 1.40) / .08) * (1 - clamp((t - 1.672) / .03));
    if (ga > 0) for (const k of [-1, 1]) gl('FUCKING', { f: 'cond', s, x, y: y + k * ch * 1.2, sy: FSY, hollow: true, stroke: 2.6, sc: 'rgba(105,0,16,.8)', a: ga });
    if (t < 1.48) {
      const L = lettersAt('FUCKING', 'cond', s, 0, x);
      [...'FUCKING'].forEach((c, i) => { const lo = tt => 170 * (1 - E.expo((tt - 1.345 - i * .012) / .06)); const d = lo(t); glS(c, { f: 'cond', s, x: L[i][0] + d, y, sy: FSY, c: INK }, dpf(lo, t) * 1.6, 0); });
    } else glS('FUCKING', { f: 'cond', s, x, y, sy: FSY, c: INK }, dpf(px, t) * .5, 0);
    X.restore();
  };
  const tr = KEY([[1.70, 0], [1.733, 1], [1.755, 1.25]], t);
  if (tr > 0) {
    const n = 11;
    for (const sg of [-1, 1]) {
      X.save(); X.beginPath(); X.moveTo(-600, ly(-600)); X.lineTo(SW + 600, ly(SW + 600)); X.lineTo(SW + 600, sg * 3000); X.lineTo(-600, sg * 3000); X.closePath(); X.clip();
      const off = (sg < 0 ? 215 : 140) * tr;
      for (let k = n - 1; k >= 0; k--) {
        const d = off * (1 - .8 * k / (n - 1));
        X.save(); X.translate(LX, LY); X.transform(1, 0, -.42 * Math.min(tr, 1), 1, 0, 0); X.translate(-LX, -LY + sg * d);
        X.globalAlpha = k === 0 ? .5 : .17; text(); X.restore();
      }
      X.restore();
    }
  } else if (M > 2) fx(text, { dx: -M, dy: 0, n: 10 });
  else text();
  if (t <= 1.575) return;
  X.save(); camAt(z, LX, LY);
  const xe = lerp(-30, SW + 60, E.o3((t - 1.575) / .05));
  const w = KEY([[1.575, 2], [1.60, 2.6], [1.633, 4], [1.667, 7], [1.685, 24], [1.70, 48], [1.733, 300], [1.77, 400]], t);
  const x0 = -900, x1 = xe >= SW + 59 ? SW + 900 : Math.max(x0, xe);
  if (w > 12) {
    X.save(); X.globalCompositeOperation = 'lighter'; X.translate(LX, LY); X.rotate(ang);
    const L0 = (x0 - LX) / ux, L1 = (x1 - LX) / ux, gb = X.createLinearGradient(0, -w, 0, w);
    gb.addColorStop(0, 'rgba(170,185,255,0)'); gb.addColorStop(.25, 'rgba(180,190,252,.5)'); gb.addColorStop(.5, 'rgba(215,220,255,.9)'); gb.addColorStop(.75, 'rgba(180,190,252,.5)'); gb.addColorStop(1, 'rgba(170,185,255,0)');
    X.fillStyle = gb; X.fillRect(L0, -w, L1 - L0, 2 * w);
    X.globalCompositeOperation = 'source-over'; X.globalAlpha = clamp(w / 60) * .62; X.fillStyle = 'rgb(206,211,253)'; X.fillRect(L0, -w * .45, L1 - L0, w * .9);
    X.restore();
  }
  line(x0, ly(x0), x1, ly(x1), '#c4d0ff', Math.min(w, 30) + 6, .55, 16);
  line(x0, ly(x0), x1, ly(x1), '#ffffff', Math.max(1.6, Math.min(w * .35, 6)), 1);
  if (t > 1.61 && t < 1.70) {
    X.save(); X.strokeStyle = '#ffffff'; X.lineWidth = 1.6; X.globalAlpha = .85; X.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const cx = ((i * 157 - (t - 1.61) * 2600) % 1400 + 1400) % 1400 - 60; if (cx > x1) continue;
      const cy = ly(cx) - 1;
      X.beginPath(); X.moveTo(cx + 11 * ux - 6 * uy, cy + 11 * uy + 6 * ux); X.lineTo(cx, cy); X.lineTo(cx + 11 * ux + 6 * uy, cy + 11 * uy - 6 * ux); X.stroke();
    }
    X.restore();
  }
  X.restore();
}
const WSX = 1.077, WSY = .918;
function wayL(t) {
  const s1 = fitS('WAY', 'heavy', 1000), s2 = fitS('WAY', 'heavy', 470) * 1.203, q = 1 - Math.pow(1 - clamp((t - 2.315) / .17), 1.15);
  return { s: lerp(s1, s2, q), x: lerp(W2 - 13, 620, q), y: lerp(H2 + 2.5, 576, q), sxm: lerp(1, 1.065, q), dy: lerp(.25, .33, q) };
}
function wayDebris(u, a) {
  const R = rng(91);
  X.save(); X.lineCap = 'round'; X.filter = `blur(${(1.1 * R.res).toFixed(1)}px)`;
  for (let i = 0; i < 110; i++) {
    const ang = R() * 6.283, r0 = 40 + Math.pow(R(), 1.2) * 470, sp = 220 + R() * 460, L = 18 + R() * 26, tw2 = (R() - .5) * .9, red = R() < .5, st = R() * .05;
    const uu = u - .03 - st; if (uu < 0) continue;
    const r = r0 + sp * uu, aa = ang + tw2, cx = W2 - 20 + Math.cos(ang) * r * 1.3, cy = H2 + 10 + Math.sin(ang) * r * .75;
    X.globalAlpha = a * (1 - clamp((uu - .16) / .26)) * clamp(uu / .03) * (red ? .9 : .75);
    X.strokeStyle = red ? '#e2304a' : '#2e2834'; X.lineWidth = red ? 2.4 : 3.4;
    X.beginPath(); X.moveTo(cx - Math.cos(aa) * L / 2, cy - Math.sin(aa) * L / 2); X.lineTo(cx + Math.cos(aa) * L / 2, cy + Math.sin(aa) * L / 2); X.stroke();
  }
  X.restore();
}
function aWAY(t) {
  const u = t - WAY0;
  scr(() => {
    const bq = clamp((t - 2.33) / .25); bg(`rgb(${lerp(201, 203, bq) | 0},${lerp(194, 208, bq) | 0},${lerp(230, 220, bq) | 0})`);
    const rs = clamp(1 - u / .045);
    if (rs > 0) { X.save(); X.globalAlpha = rs * .55; X.filter = `blur(${(13 * R.res).toFixed(1)}px)`; X.fillStyle = '#f0435e'; X.transform(1, 0, -.3, 1, 0, 0); for (let i = 0; i < 17; i++) { X.fillRect(150 + i * 92, 580 + (i % 3) * 14, 52, 210); X.fillRect(40 + i * 92, -40 + (i % 3) * 10, 50, 220); } X.restore(); }
  });
  const q3 = clamp((t - 3.08) / .22), e3 = E.i3(q3);
  const wx = tt => wayL(tt).x + KEY([[0, 10], [.045, -10], [.078, 24], [.112, 6], [.145, -4], [.18, 0]], tt - WAY0), wy = tt => wayL(tt).y + KEY([[0, -4], [.045, -4], [.078, -15], [.112, -9], [.145, -4], [.18, 0]], tt - WAY0);
  const W = wayL(t), x = wx(t), y = wy(t), capW = cap('heavy', W.s) * WSY, r = .202 * capW;
  const dotx = x + 2.06 * capW * W.sxm, doty = y + W.dy * capW;
  const sc = KEY([[0, 1.42], [.045, 1.14], [.078, 1.11], [.112, 1.08], [.145, 1.055], [.178, 1.018], [.25, 1], [.32, 1], [.48, 1.025], [.56, 1.025], [.8, 1], [1.33, 1.02]], u);
  const rot = KEY([[0, -3], [.045, -3.5], [.078, -2.5], [.112, .8], [.145, .4], [.18, 0]], u);
  const sm = KEY([[0, 26], [.045, 18], [.078, 12], [.112, 8], [.145, 4], [.18, 2], [.22, 0]], u);
  const z = sc * KEY([[3.08, 1], [3.133, 1.06], [3.167, 1.15], [3.2, 1.3], [3.233, 1.6], [3.267, 2.6], [3.3, 4]], t);
  X.save(); camAt(z, lerp(W2, dotx, e3), lerp(H2, doty, e3), rot * (1 - e3));
  const ra = 1 - clamp((u - .25) / .25), rr2 = 330 + 1150 * u;
  if (ra > 0) {
    X.save(); X.globalAlpha = .4 * ra; X.strokeStyle = '#f39ab4'; X.lineWidth = 44; X.filter = 'blur(10px)';
    X.beginPath(); X.ellipse(W2 - 20, H2 + 30, rr2, rr2 * .95, 0, 0, 7); X.stroke(); X.restore();
    rings(W2 - 20, H2 + 30, 6, 40, '#b9a8d8', .18 * ra, rr2 * .55);
  }
  wayDebris(u, 1);
  const ik = c => KEY([[.012, [142, 148, 200][c]], [.045, [85, 92, 128][c]], [.078, [14, 11, 16][c]]], u) | 0, ink = `rgb(${ik(0)},${ik(1)},${ik(2)})`;
  glS('WAY', { s: W.s, x, y, sx: WSX * W.sxm, sy: WSY, c: ink }, sm + dpf(wx, t) * .6, dpf(wy, t) * .4, 9);
  if (t > 2.335) {
    const ns = fitS('NO', 'heavy', 440) * 1.349, ny = tt => lerp(-330, 196, E.o3(clamp((tt - 2.345) / .17)));
    glS('NO', { s: ns, x: 621, y: ny(t), sx: 1.237, c: INK }, 0, dpf(ny, t) * 1.5);
  }
  if (t > 2.36) {
    const fs2 = fitS('FUCKING', 'cond', 723), FY = .707, cf = cap('cond', fs2) * FY, FX = 625, FYc = 411, FR = '#de1a35', CS = -.05;
    const eT = tt => E.expo((tt - 2.36) / .3), eB = tt => E.expo((tt - 2.385) / .3);
    const xT = tt => lerp(1400, FX, eT(tt)), yT = tt => lerp(280, FYc, eT(tt)), xB = tt => lerp(-760, FX, eB(tt)), yB = tt => lerp(540, FYc, eB(tt));
    const [j1, j2] = jit(77, 2.2), cy0 = FYc + cf * .08, cutY = (x, oy) => cy0 + oy + (x - FX) * CS;
    const half = (top, oy) => { X.beginPath(); X.moveTo(-3000, cutY(-3000, oy)); X.lineTo(4000, cutY(4000, oy)); X.lineTo(4000, top ? -3000 : 4000); X.lineTo(-3000, top ? -3000 : 4000); X.closePath(); X.clip(); };
    X.save(); half(true, yT(t) - FYc);
    glS('FUCKING', { f: 'cond', s: fs2, x: xT(t) - 4 + j1, y: yT(t) - 3, sy: FY, c: FR, rot: -14 * (1 - eT(t)) }, dpf(xT, t) * 1.8, dpf(yT, t) * 1.8, 11); X.restore();
    if (t > 2.385) { X.save(); half(false, yB(t) - FYc);
    glS('FUCKING', { f: 'cond', s: fs2, x: xB(t) + 4 + j2, y: yB(t) + 5, sy: FY, c: FR, rot: -14 * (1 - eB(t)) }, dpf(xB, t) * 1.8, dpf(yB, t) * 1.8, 11); X.restore(); }
    const sa = clamp((t - 2.44) / .03) * (1 - clamp((t - 2.57) / .05));
    if (sa > 0) { const x0 = FX - 430, x1 = FX + lerp(520, 300, clamp((t - 2.44) / .12)); line(x0, cutY(x0, 0) + 2, x1, cutY(x1, 0) + 2, '#ff9aaa', 5, .5 * sa, 10); line(x0, cutY(x0, 0) + 2, x1, cutY(x1, 0) + 2, '#ffffff', 1.4, .9 * sa); }
  }
  const dr = r * KEY([[.03, 1.4], [.1, 1.2], [.18, 1]], u);
  X.save(); if (u < .15) { X.shadowColor = '#d8142c'; X.shadowBlur = 18 * (1 - u / .15) * R.res; } circ(dotx, doty, dr + KEY([[3.167, 0], [3.2, 30], [3.233, 150], [3.267, 600], [3.3, 1300]], t), '#d8142c'); X.restore();
  X.restore();
  if (q3 > 0) post.zoomblur(.3 * q3, 943, 625);
  const rw = KEY([[3.2, 0], [3.233, .35], [3.267, .8], [3.3, 1]], t);
  if (rw > 0) scr(() => { X.globalAlpha = rw; redS(); });
}
function sceneA(t) {
  if (t < .93) aIntro(t);
  if (t >= .93 && t < 1.35) aNO(t);
  if (t >= 1.35 && t < WAY0) aFUCK(t);
  if (t >= 1.35 && t < 1.43) noLetters(t, '#c8dcff', null, KEY([[1.35, .88], [1.367, .85], [1.40, .3], [1.43, 0]], t), 0);
  if (t >= WAY0) aWAY(t);
}

function okWhite() { const s = fitS('OKAY', 'heavy', 1060) * 1.05; return { s, L: lettersAt('OKAY', 'heavy', s, -2, W2 - 44), y: H2 + 8 }; }
function sceneB(t) {
  if (t < .95) {
    scr(() => { X.globalAlpha = 1 - clamp((t - .885) / .045); redS(); });
    const s = fitS('OKAY,', 'heavy', 1090) * .895, L = lettersAt('OKAY,', 'heavy', s, -2, 581), yb = 370, fade = 1 - clamp((t - .88) / .02), SYO = .875;
    [...'OKAY,'].forEach((ch, i) => {
      const t0 = -.015 + i * .033, q = clamp((t - t0) / .09);
      if (q <= 0) return;
      const e = E.expo(q), Rr = rng(i * 31 + step(t, 12) * 7 + 3), Rg = rng(i * 57 + step(t, 12) * 11 + 9), amp = clamp((t - t0 - .1) * 6);
      const yy = tt => yb + 170 * (1 - E.expo((tt - t0) / .09));
      if (amp > 0 && Rg() < .6) gl(ch, { s: s * (1.05 + Rg() * .25), x: L[i][0] + (Rg() - .5) * 60, y: yb + (Rg() - .3) * 40, sy: SYO, c: '#8a0618', rot: (Rg() - .5) * 16, a: .35 * fade * amp });
      glS(ch, { s, x: L[i][0], y: yy(t) + (Rr() - .5) * 18 * amp, c: INK, rot: (Rr() - .5) * 14 * amp, sx: 1 + (Rr() - .5) * .18 * amp, sy: SYO * (1 + (Rr() - .5) * .18 * amp) * lerp(1.7, 1, e), a: fade * clamp(q * 3) }, 0, dpf(yy, t) * 1.6);
    });
    if (t > .55) glS('HA', { s: 168 * E.back(clamp((t - .55) / .1)), x: 1105, y: 132, c: WH, rot: -8, a: fade }, 30 * (1 - clamp((t - .55) / .08)), 0);
    if (t > .63) glS('HA', { s: 122 * E.back(clamp((t - .63) / .12)), x: 1125, y: 612, c: WH, rot: -5, a: fade }, 30 * (1 - clamp((t - .63) / .1)), 0);
  }
  if (t >= .885) {
    const fadeBg = 1 - clamp((t - 2.45) / .15);
    scr(() => { if (fadeBg < 1) bg('#020001'); X.globalAlpha = clamp((t - .885) / .045) * fadeBg; maroonS(t); });
  }
  if (t >= .8) {
    const W = okWhite(), z = KEY([[2.37, 1], [2.47, 1.08], [2.533, 1.2], [2.6, 1.27], [2.7, 1.45], [2.767, 1.9], [2.8, 2.2], [2.833, 2.8], [2.867, 4.3], [2.9, 12]], t), pan = KEY([[2.37, 0], [2.47, .43], [2.533, .86], [2.6, 1]], t);
    const whip = KEY([[2.37, 0], [2.43, 120], [2.47, 150], [2.5, 90], [2.533, 40], [2.57, 15], [2.6, 0]], t);
    const wy = tt => W.y - 820 * (1 - Math.pow(clamp((tt - .77) / .1), 1.6)), y0 = wy(t), vy = t < .87 ? dpf(wy, t) : t < .93 ? 90 * Math.pow(1 - (t - .87) / .06, 2) : 0;
    const GH = [[1.76, 0], [1.9, 1], [2.0, 2], [2.1, 3], [2.225, 0], [2.3, 1]];
    HALOK = lerp(.35, 1, clamp((t - 2.37) / .2));
    const live = 1 - clamp((t - 2.33) / .1), hp = clamp((t - .925) / .16), hs = t < .925 ? 0 : 1 - E.o3(hp);
    const pose = clamp((t - .95) / .12) * live, jam = clamp((t - 1.85) / .12) * live, js = step(t, 10);
    const POSE = [[-1.5, 2, 0], [2.2, 6, 0], [-1.2, 9, 0], [1.6, -2, 0]];
    X.save(); X.translate(-45 * pan * clamp((3.6 - z) / 1.6), 0); camAt(z, lerp(W2, W.L[0][0], pan), lerp(H2, W.y, pan));
    const sxz = KEY([[2.55, 1], [2.7, 1.13], [2.767, 1.2], [2.833, 1.38], [2.9, 1.45]], t);
    if (sxz > 1) { X.translate(W.L[0][0] - 20, 0); X.scale(sxz, 1); X.translate(-W.L[0][0] + 20, 0); }
    const hz = 1 + .018 * E.io(clamp((t - 1.0) / 1.4)) * live;
    if (hz > 1) { X.translate(W2, W.y); X.scale(hz, hz); X.translate(-W2, -W.y); }
    if (hs > 0) { X.translate(W2, W.y); X.scale(1 + .085 * hs, 1 - .03 * hs); X.translate(-W2, -W.y); }
    if (t < 2.9) {
      const gw = t < 2.37 ? ['rgba(255,36,72,.5)', 14] : ['rgba(255,30,70,.7)', 30];
      const letters = (blur) => [...'OKAY'].forEach((ch, i) => {
        const g = GH.find(([g0, gi]) => gi === i && t >= g0 && t < g0 + .1), gp = g ? (t - g[0]) / .1 : 1;
        const Rj = rng(i * 13 + js * 7 + 5), jr = (Rj() - .5) * 6 * jam, jy = (Rj() - .5) * 16 * jam, jx = (Rj() - .5) * 10 * jam;
        const kick = g ? 1 - E.o3(gp) : 0;
        if (g && !blur) gl(ch, { s: W.s * (1.1 + .06 * gp), x: W.L[i][0] - 26 - 10 * gp, y: y0 - 16 - 6 * gp, c: '#c8bfcb', rot: POSE[i][0] * pose - 3, a: .55 * (1 - gp * gp) });
        const o = { s: W.s * (1 + .06 * kick), x: W.L[i][0] + jx - 14 * kick, y: y0 + POSE[i][1] * pose + jy - 6 * kick, c: '#ffffff', rot: POSE[i][0] * pose + jr - 4 * kick, sy: t < 1 ? lerp(1.5, 1, E.expo((t - .8) / .12)) : 1, glow: whip > 4 || blur ? null : gw };
        if (blur) gl(ch, o); else glS(ch, o, whip, 0);
      });
      if (Math.abs(vy) > 2 || hs > .02) fx(() => { letters(true); }, { dx: 150 * hs, dy: vy * 1.25, n: Math.round(clamp(Math.hypot(150 * hs, vy * 1.25) / 7, 10, 40)) });
      else letters(false);
      const r = .1 * W.s, dx = W.L[3][0] + W.L[3][1] / 2 + r * 1.5;
      circ(dx, y0 + cap('heavy', W.s) / 2 - r + 3 * pose, r, '#ff2a45');
      if (t > 1.83) glS('HA', { s: 150 * E.o3(clamp((t - 1.83) / .27)), x: 1072, y: 131, c: '#de1a35', rot: 10 }, whip, 0);
      if (t > 2.17) glS('HA', { s: 160 * E.o3(clamp((t - 2.17) / .25)), x: 250, y: 608, c: '#de1a35', rot: 15 }, whip, 0);
    }
    X.restore();
    const zq = clamp((t - 2.6) / .3);
    if (zq > .02) post.zoomblur(.35 * zq + .25 * clamp((t - 2.8) / .1), W2, H2);
  }
}

function touchL() { const s = fitS('TOUCH', 'heavy', 1220); return { s, sy: 281 / cap('heavy', s), x: 634.5, y: 335.5 }; }
function glowBgS(a) { X.globalAlpha = a; bg('#1c0003'); glow(W2, H2 + 30, 860, 470, '#b01822', .95); glow(W2, 20, 560, 170, '#ff6a40', .3); glow(W2 + 260, H2, 300, 260, '#a0103a', .35); dots(.05, '#ff8a70', 22); X.globalAlpha = 1; }
const CW = [['CAN', 122.5, 197, 827, 7], ['YOU', 332, 192, 787, 11.5], ['BELIEVE', 489, 104, 794, -3.5], ['THAT', 622, 150, 782, 0]];
function cWord(i) { const [w, y, ch, wd, ox] = CW[i], s = fitS(w, 'heavy', wd); return { w, y, s, ox, sy: ch / cap('heavy', s), ch, L: lettersAt(w, 'heavy', s, 0, 634 + ox) }; }
function cWorld1(t) {
  const Z = KEY([[0, 1.47], [.3, 1.465], [.367, 1.458], [.4, 1.437], [.433, 1.4], [.467, 1.364], [.5, 1.34], [.533, 1.327], [.567, 1.31], [.6, 1.25], [.633, 1.182], [.667, 1.116], [.7, 1.071], [.733, 1.037], [.767, 1.019], [.8, 1.005], [.833, 1]], t);
  const fy = KEY([[.367, 230], [.433, 255], [.5, 276], [.567, 287], [.633, 314], [.7, 341], [.767, 355], [.8, 360]], t), fxx = lerp(637, 640, clamp((t - .4) / .4));
  const oyF = tt => KEY([[.033, 198], [.067, 197], [.1, 185], [.133, 178], [.167, 166], [.2, 110], [.233, 65], [.267, 32], [.3, 16], [.333, 8], [.367, 4], [.4, 0]], tt);
  const top = CW[0][1] - CW[0][2] / 2;
  const vy = dpf(oyF, t) / Z;
  const sp = KEY([[0, 1.1], [.1, 1.06], [.2, 1.02], [.3, 1]], t);
  const flip = (W, t0) => W.L.forEach(([x0], i) => {
    const q = clamp((t - t0 - i * .025) / .12); if (q <= 0) return;
    const x = 634 + W.ox + (x0 - 634 - W.ox) * sp;
    const k = 1 - (1 - q) * (1 - q), yb = W.y + W.ch / 2, ch = W.w[i];
    const ov = W.w === 'CAN' ? KEY([[.1, 1], [.133, 1.08], [.167, 1.17], [.2, 1.13], [.233, 1.06], [.267, 1.01], [.3, 1]], t) : 1;
    if (q >= 1) return glS(ch, { s: W.s, x, y: yb - W.ch * ov / 2, sy: W.sy * ov, c: WH }, 0, vy, 9);
    const lw = W.L[i][1] * 1.4 + 40, lh = W.ch * 2 + 40, rx = -88 * (1 - k), ext = 34 * Math.sin(Math.PI * k);
    const mkL = (id, c) => layer(id, lw, lh, () => gl(ch, { s: W.s, x: lw / 2, y: lh / 2 - W.ch / 2, sy: W.sy, c }));
    const G = mkL('cfg' + W.w + i, '#8e8a98');
    if (ext > 1) for (let j = 6; j >= 1; j--) warp3d(G, { x, y: yb + ext * j / 6, rx, a: .4 }, 6);
    warp3d(mkL('cff' + W.w + i, WH), { x, y: yb, rx, s: 1 + .06 * (1 - k) }, 6);
  });
  const draw = () => {
    flip(cWord(0), .008);
    flip(cWord(1), .105);
    const B = cWord(2);
    B.L.forEach(([x], i) => {
      const t0 = .385 + i * .029; if (t < t0) return;
      const q = clamp((t - t0) / .06), sm = 60 * (1 - E.o3(q));
      glS(B.w[i], { s: B.s, x: x + sm * .5, y: B.y, sy: B.sy, c: WH, a: clamp((t - t0) / .02) }, sm, 0, 8);
    });
    if (t > .63) {
      const T = cWord(3), q = E.o3(clamp((t - .63) / .1)), dy = 110 * (1 - q);
      glS('THAT', { s: T.s, x: 634, y: T.y + dy, sy: T.sy, hollow: true, stroke: 3.5, sc: WH, a: clamp((t - .63) / .03) }, 0, 40 * (1 - q), 8);
    }
  };
  X.restore();
  if (t <= .83) { X.save(); X.translate(0, oyF(t)); camAt(Z, fxx, fy); draw(); X.restore(); return; }
  trail(t, .03, 12, tt => {
    const q = E.io(clamp((tt - .835) / .165)), Sx = lerp(1, 1.734, q), Sy = lerp(1, 1.229, q);
    X.save(); X.translate(lerp(633.5, 837, q), lerp(622, 100.8, q)); X.scale(Sx, Sy); X.translate(-633.5, -622); draw(); X.restore();
  }, .32);
}
function trail(t, span, n, draw, aT = .3) {
  for (let j = n; j >= 1; j--) { X.save(); X.globalAlpha *= aT * (1 - j / (n + 1)); draw(t - span * j / n); X.restore(); }
  draw(t);
}
function wordG(str, wd, ch, cx) { const s = fitS(str, 'heavy', wd); return { s, sy: ch / cap('heavy', s), L: lettersAt(str, 'heavy', s, 0, cx) }; }
const C2Z = [[1.0, 1.13], [1.133, 1.13], [1.3, 1.112], [1.4, 1.1], [1.467, 1.01], [1.5, 1], [1.567, .972], [1.633, .907], [1.667, .86], [1.7, .83], [1.733, .8], [1.767, .78]];
const C2X = [[1.0, 460], [1.15, 460], [1.3, 553.5], [1.4, 594], [1.467, 630], [1.5, 640], [1.567, 651], [1.633, 650]];
const C2Y = [[1.0, 186], [1.15, 186], [1.3, 210], [1.4, 299], [1.467, 350], [1.5, 360], [1.567, 362], [1.633, 387], [1.667, 412], [1.7, 444], [1.733, 476], [1.767, 500]];
function ext3(n, d, f) { for (let k = n; k >= 1; k--) f(k * d * .75, k * d); }
function cWorld2(t) {
  const hq = clamp((t - 1.3) / .15);
  if (hq > 0) {
    const Z = KEY(C2Z, t), cy = KEY(C2Y, t), ny = 360 + (505 - cy) * Z, fade = 1 - clamp((t - 1.8) / .06);
    scr(() => { glow(W2, ny + 40, 900, 330, '#ff1238', .55 * hq * fade); glow(W2, SH + 40, 900, 200, '#ff2a4a', .35 * hq * fade); });
  }
  const draw = tt => {
    const Z = KEY(C2Z, tt), cx = KEY(C2X, tt), cy = KEY(C2Y, tt);
    const oyE = KEY([[1.733, 0], [1.767, -40], [1.8, -200], [1.833, -330], [1.867, -650]], tt), syE = KEY([[1.8, 1], [1.867, 1.3]], tt);
    X.save(); X.translate(0, oyE); X.scale(1, syE); camAt(Z, cx, cy);
    if (tt >= 1.0) {
      const T = wordG('THAT', 1145, 163, 606.5), dep = KEY([[1.0, 7], [1.033, 2.5], [1.067, 1.6], [1.2, 2.5], [1.3, 4], [1.4, 5]], tt);
      ext3(8, dep, (dx, dy) => gl('THAT', { s: T.s, x: 606.5 + dx * .5, y: -43.5 + dy, sy: T.sy, hollow: true, stroke: 2.4, sc: '#8f8c9c', a: .5 }));
      gl('THAT', { s: T.s, x: 606.5, y: -43.5, sy: T.sy, hollow: true, stroke: 3, sc: WH });
    }
    const ID = wordG('I DID', 1189, 285, 646), ed = KEY([[1.15, 6], [1.3, 3], [1.4, 1.6], [1.5, 1.2]], tt);
    const IDL = [['I', 103.5, 1.05], ['D', 500, 1.12], ['I', 780.5, 1.09], ['D', 1061, 1.18]];
    const dyI = KEY([[.933, 139], [.967, 89], [1.0, 72], [1.033, 8], [1.067, 0]], tt) / Z, syI = KEY([[.933, 1.13], [.967, 1.34], [1.0, 1.16], [1.033, 1.03], [1.067, 1]], tt), sxI = KEY([[.933, .75], [.967, .9], [1.0, .97], [1.067, 1]], tt);
    const oI = { s: ID.s, x: IDL[0][1], y: 200 + dyI, sy: ID.sy * syI, sx: sxI * IDL[0][2], a: clamp((tt - .933) / .02) };
    ext3(5, ed, (dx, dy) => gl('I', Object.assign({}, oI, { x: oI.x + dx, y: oI.y + dy, c: '#8e8a98', a: .5 * oI.a })));
    gl('I', Object.assign({}, oI, { c: WH }));
    IDL.slice(1).forEach(([ch, cx, sxl], j) => {
      const q = clamp((tt - 1.15 - j * .025) / .09); if (q <= 0) return;
      const k = 1 - (1 - q) * (1 - q), o = { s: ID.s, sy: ID.sy, sx: sxl };
      if (q >= 1) {
        ext3(5, ed, (dx, dy) => gl(ch, Object.assign({}, o, { x: cx + dx, y: 200 + dy, c: '#8e8a98', a: .5 })));
        return gl(ch, Object.assign({}, o, { x: cx, y: 200, c: WH }));
      }
      const lw = 420, lh = 285 * 2 + 60, rx = 72 * (1 - k), e = 7 * Math.sin(Math.PI * k) + ed;
      const mk = (id, c) => layer(id + j, lw, lh, () => gl(ch, Object.assign({}, o, { x: lw / 2, y: lh / 2 + 142.5, c })));
      const G = mk('didG', '#8e8a98');
      for (let m = 6; m >= 1; m--) warp3d(G, { x: cx + m * e * .4, y: 57.5 + m * e, rx, a: .5 }, 6);
      warp3d(mk('didF', WH), { x: cx, y: 57.5, rx }, 6);
    });
    if (tt >= 1.32) {
      const N = wordG('NOT', 1215, 285, 635.5), nsy = KEY([[1.32, .2], [1.367, .7], [1.4, .95], [1.433, 1.04], [1.467, 1]], tt), sm = KEY([[1.32, 140], [1.4, 90], [1.433, 50], [1.467, 12], [1.5, 0]], tt);
      const g = KEY([[1.32, 160], [1.4, 120], [1.433, 70], [1.467, 20], [1.5, 0]], tt);
      const nd = () => { ext3(4, 1.4, (dx, dy) => gl('NOT', { s: N.s, x: 635.5 + dx, y: 505 + dy, sy: N.sy * nsy, c: '#7a0a18', a: .6 })); glS('NOT', { s: N.s, x: 635.5, y: 505, sy: N.sy * nsy, c: '#ff2a48', glow: ['rgba(255,30,60,.8)', 40] }, sm, 0, 9); };
      if (g > 2) fxSlices(nd, step(tt, 30) * 7 + 3, .5, g); else nd();
    }
    if (tt >= 1.62) {
      const V = wordG('EVEN', 1168, 285, 647), dyE = KEY([[1.62, 300], [1.65, 90], [1.667, 24], [1.7, 12], [1.75, 0]], tt);
      ext3(5, 1.2, (dx, dy) => gl('EVEN', { s: V.s, x: 647 + dx, y: 780 + dyE + dy, sy: V.sy, c: '#8e8a98', a: .5 }));
      glS('EVEN', { s: V.s, x: 647, y: 780 + dyE, sy: V.sy, c: WH }, 0, dpf(tq => KEY([[1.62, 300], [1.65, 90], [1.667, 24], [1.7, 12], [1.75, 0]], tq), tt) * .8, 8);
    }
    X.restore();
  };
  if (t >= 1.733) { X.save(); X.globalAlpha *= 1 - clamp((t - 1.84) / .04); trail(t, .05, 16, draw, .45); X.restore(); } else draw(t);
  const lq = clamp((t - 1.45) / .03) * (1 - clamp((t - 1.6) / .03));
  if (lq > 0) {
    const Z = KEY(C2Z, t), cy = KEY(C2Y, t), ly = 360 + (510 - cy) * Z;
    line(5, ly, 1275, ly, '#ffd0d8', 2, .8 * lq, 6); line(5, ly, 1275, ly, '#ffffff', 1, .9 * lq);
    glow(640, ly, 70, 18, '#ffffff', .9 * lq); glow(640, ly, 160, 30, '#ff3050', .6 * lq);
  }
}
function cTouch(t) {
  const s = fitS('TOUCH', 'heavy', 1220), sy = 281 / cap('heavy', s);
  scr(() => glowBgS(clamp((t - 1.86) / .04)));
  const pos = tt => ({ dy: KEY([[1.82, 420], [1.833, 300], [1.867, 60], [1.9, 0]], tt), sy: KEY([[1.82, 1.6], [1.867, 1.15], [1.9, 1]], tt), sx: KEY([[1.933, 1], [2.0, .985]], tt), dx: KEY([[1.933, 0], [2.0, -12]], tt) });
  const d = tt => { if (tt < 1.82) return; const P = pos(tt); gl('TOUCH', { s, x: 646.5 + P.dx, y: 335.5 + P.dy, sy: sy * P.sy, sx: P.sx, rot: -1, c: WH, glow: ['rgba(255,60,80,.55)', 22] }); };
  if (t < 1.92) trail(t, .035, 12, d, .45); else d(t);
}
function sceneC(t) {
  scr(() => { bg('#060205'); dots(.035, '#ffffff', 26); sparks(t, 14, 12, [0, 0, SW, SH], '#ff7a3a', 10, 1.6, .6); });
  if (t < 1.0) cWorld1(t);
  if (t >= .93 && t < 1.885) cWorld2(t);
  if (t >= 1.82) cTouch(t);
}

const TX = 72, TY = 112, PX = 510, PY = 447, PS = 1.017;
const PTL = [PX - 420, PY - 210], PTR = [PX + 420, PY - 210], PBR = [PX + 420, PY + 210], PBL = [PX - 420, PY + 210];
const tS = () => fitS('AFTER EFFECTS', 'heavy', 1132);
function drawPanel(play) {
  rr(0, 0, 840, 420, 18, '#ebebf0'); rr(1, 1, 838, 418, 17, null, 'rgba(255,255,255,.9)', 2);
  for (const x of [24, 44, 64]) circ(x, 24, 6, '#cfcfd6');
  X.font = '600 21px "JetBrains Mono"'; X.fillStyle = '#2b2b33'; X.textAlign = 'center'; X.fillText('After Effects', 420, 32); X.textAlign = 'left';
  line(228, 66, 816, 66, '#c3c3ca', 1.5);
  for (let x = 228; x <= 816; x += 49) line(x, 58, x, 66, '#b0b0b8', 1.5);
  const px = 228 + 588 * play;
  line(px, 66, px, 404, '#ff5a6c', 2, .5);
  rr(px - 7, 50, 14, 16, 3, '#ff3b50');
  const rows = [['Text', '#a8a8b0', 0, [252, 404, 588]], ['Shape 1', '#ef8445', 1, [294, 529, 758]], ['Shape 2', '#e8364a', 1, [361, 496, 664]], ['Camera', '#a8a8b0', 0, [242, 558, 805]], ['Null 1', '#a8a8b0', 0, [417, 792]]];
  rows.forEach(([n, c, bar, ks], i) => {
    const y = [126, 192, 257, 321, 385][i];
    rect(22, y - 5, 10, 10, c);
    X.font = '500 18px "JetBrains Mono"'; X.fillStyle = '#4f4f58'; X.fillText(n, 42, y + 6);
    rr(228, y - 8, 588, 16, 8, '#dcdce1');
    rr(ks[0], y - 8, ks[ks.length - 1] - ks[0], 16, 8, bar ? c : '#c6c6cc');
    ks.forEach(kx => {
      const hot = Math.abs(kx - px) < 16;
      X.save(); X.translate(kx, y); X.rotate(Math.PI / 4); X.fillStyle = hot ? '#ff2d45' : '#1c1c22';
      if (hot) { X.shadowColor = '#ff2d45'; X.shadowBlur = 10 * R.res; }
      X.fillRect(-7, -7, 14, 14); X.restore();
    });
  });
}
let PSHC = null;
function panelShadow() {
  const k = R.res;
  if (!PSHC || PSHC.k !== k) { PSHC = mk(Math.ceil(1000 * k), Math.ceil(580 * k)); PSHC.k = k; const g = PSHC.getContext('2d'); g.scale(k, k); g.filter = 'blur(20px)'; g.fillStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.roundRect(80, 100, 840, 420, 18); g.fill(); }
  return PSHC;
}
function typeBlocks(xx, yc, s, c, t, kind, cols) {
  const Rr = rng(step(t, 30) * 17 + 3), nb = 2 + Math.floor(Rr() * 2);
  for (let i = 0; i < nb; i++) rect(xx + Rr() * s * .9, yc - c / 2 + Rr() * c * .6, s * (.2 + Rr() * .5), c * (.15 + Rr() * .3), kind === 2 && Rr() < .5 ? cols[2] : Rr() < .5 ? cols[0] : cols[1], .85);
}
const DQ = [[0, 0], [.033, .12], [.067, .25], [.1, .42], [.133, .6], [.167, .75], [.2, .87], [.233, .94], [.267, .98], [.3, 1]];
function dTitle(t) {
  const ts = tS(), tl = touchL(), ty = TY - 12 * E.io(clamp((t - 1.4) / .25));
  if (t < .3) {
    const w0 = tw('TOUCH', 'heavy', tl.s) * .985, l0 = tl.x - w0 / 2;
    trail(t, .06, 8, tt => {
      const q = KEY(DQ, Math.max(0, tt)), s = Math.exp(lerp(Math.log(tl.s), Math.log(ts), q)), sx = lerp(.985, 1, q);
      gl('TOUCH', { s, x: lerp(l0, TX, q) + tw('TOUCH', 'heavy', s) * sx / 2, y: lerp(tl.y, TY, q), sy: lerp(tl.sy, 1, q), sx, rot: -(1 - q), c: WH, glow: tt === t ? [`rgba(255,${Math.round(lerp(60, 40, q))},80,${lerp(.55, .6, q).toFixed(3)})`, lerp(22, 34, q)] : null });
    }, .4);
    return;
  }
  let white = '', red = '', blocks = 0, gch = 0;
  if (t < .4) { white = scramble('TOUCH', 'AFTER', (t - .3) / .1, 5); gch = 1; }
  else if (t < .58) white = 'AFTER';
  else if (t < .8) { const n = Math.floor(clamp((t - .58) / .2) * 8); white = 'AFTER' + ' EFFECTS'.slice(0, n); blocks = n < 8 ? 1 : 0; }
  else if (t < 1.06) white = 'AFTER EFFECTS';
  else if (t < 1.2) { white = scramble('AFTER EFFECTS', 'FOR', (t - 1.06) / .14, 9); gch = 1; }
  else if (t < 1.23) white = 'FOR';
  else if (t < 1.37) { const n = Math.floor(clamp((t - 1.23) / .1) * 5); white = 'FOR' + ' THIS'.slice(0, n); blocks = n < 5 ? 1 : 0; }
  else { white = 'FOR THIS '; const n = Math.floor(clamp((t - 1.37) / .17) * 6); red = 'VIDEO?'.slice(0, n); blocks = n < 6 ? 2 : 0; }
  const draw = () => {
    gl(white, { s: ts, x: TX, y: ty, c: WH, al: 'l', glow: GLW });
    const ww = tw(white, 'heavy', ts);
    if (red) gl(red, { s: ts, x: TX + ww, y: ty, c: HOT, al: 'l', glow: ['rgba(255,30,60,.7)', 30] });
    if (blocks) typeBlocks(TX + ww + (red ? tw(red, 'heavy', ts) : 0) + 8, ty, ts, cap('heavy', ts), t, blocks, ['#a9a6b0', '#6d6a74', '#ff6a7a']);
  };
  if (gch) fxSlices(draw, step(t, 30) + 11, .5, 45); else draw();
}
const PSK = [[.067, 1.5], [.1, 1.45], [.133, 1.42], [.167, 1.38], [.2, 1.33], [.233, 1.23], [.267, 1.15], [.3, 1.09], [.333, 1.04], [.367, 1.02], [.4, 1]];
const PTK = [[.067, 660], [.1, 491], [.133, 387], [.167, 321], [.2, 277], [.233, 262], [.267, 247], [.3, 236], [.4, 233.4]];
const PLK = [[.067, 65], [.3, 60], [.333, 74], [.4, 83]];
function pEnt(t) {
  const s = KEY(PSK, t) * PS;
  return { x: KEY(PLK, t) + 420 * s, y: KEY(PTK, t) + 210 * s, s, rx: KEY([[.067, 12], [.2, 6], [.33, 0]], t), ry: KEY([[.067, 14], [.2, 9], [.33, 2], [.4, 0]], t) };
}
function dWorldC(t) {
  const P = layer('aeP', 840, 420, () => drawPanel(.18 + .55 * Math.max(0, t - .4)));
  const sh = t > .66 && t < .74 ? 12 * Math.sin((t - .66) * 120) * (1 - (t - .66) / .08) : 0;
  if (t >= .067 && t < .4) {
    const Sd = layer('aePs', 840, 420, () => rr(0, 0, 840, 420, 18, '#8d8a96'));
    trail(t, .045, 5, tt => {
      const e = pEnt(Math.max(.067, tt));
      if (tt === t) for (let k = 5; k >= 1; k--) warp3d(Sd, { ...e, z: k * 7 }, 3);
      warp3d(P, e, tt === t ? 6 : 3);
    }, .35);
  }
  X.save(); X.translate(PX + sh, PY); X.scale(PS, PS); X.translate(-PX, -PY);
  if (t >= .4 && t < 1.67) {
    X.drawImage(panelShadow(), PX - 500, PY - 270, 1000, 580); X.drawImage(P, PX - 420, PY - 210, 840, 420);
    if (sh) { X.save(); X.globalAlpha *= .35; X.drawImage(P, PX - 420 - sh * 1.5, PY - 210, 840, 420); X.restore(); }
  } else if (t >= 1.67) {
    const q2 = E.o3(clamp((t - 1.67) / .35)), g = 80 * q2;
    [[PTL, PTR, [0, -1], -1.5], [PTR, PBR, [1, 0], 1.2], [PBR, PBL, [0, 1], -1], [PBL, PTL, [-1, 0], 1.8]].forEach(([a, b, n, r]) => {
      const cx = (a[0] + b[0] + PX) / 3, cy = (a[1] + b[1] + PY) / 3;
      X.save(); X.translate(n[0] * g, n[1] * g); X.translate(cx, cy); X.rotate(r * q2 * Math.PI / 180); X.translate(-cx, -cy);
      X.save(); X.beginPath(); X.moveTo(a[0], a[1]); X.lineTo(b[0], b[1]); X.lineTo(PX, PY); X.closePath(); X.clip();
      X.drawImage(P, PX - 420, PY - 210, 840, 420); X.restore();
      laser(PX, PY, a[0], a[1], .75); laser(PX, PY, b[0], b[1], .75);
      X.restore();
    });
    spray(PX, PY, t, 91, 40, 260 * (.4 + q2), 1 - q2 * .5);
  }
  if (t > 1.37) {
    const ext = 380, d1 = [840, 420], n1 = Math.hypot(...d1), u1 = [d1[0] / n1, d1[1] / n1];
    const a1 = [PTL[0] - u1[0] * ext, PTL[1] - u1[1] * ext], b1 = [PBR[0] + u1[0] * ext, PBR[1] + u1[1] * ext];
    const a2 = [PBL[0] - u1[0] * ext, PBL[1] + u1[1] * ext], b2 = [PTR[0] + u1[0] * ext, PTR[1] - u1[1] * ext];
    const fade = t > 1.67 ? 1 - .5 * clamp((t - 1.67) / .3) : 1;
    const q1 = E.o3(clamp((t - 1.37) / .05)), h1 = [lerp(a1[0], b1[0], q1), lerp(a1[1], b1[1], q1)];
    laser(a1[0], a1[1], h1[0], h1[1], fade);
    if (q1 < 1) spray(h1[0], h1[1], t, 5, 24, 90);
    if (t > 1.43) {
      const q2 = E.o3(clamp((t - 1.43) / .05)), h2 = [lerp(a2[0], b2[0], q2), lerp(a2[1], b2[1], q2)];
      laser(a2[0], a2[1], h2[0], h2[1], fade);
      if (q2 < 1) spray(h2[0], h2[1], t, 6, 24, 90);
    }
    if (t > 1.47 && t < 1.85) {
      const fa = clamp((t - 1.47) / .03) * (1 - clamp((t - 1.7) / .15));
      glow(PX, PY, 190, 46, '#ffd2da', .9 * fa); glow(PX, PY, 70, 70, '#ffffff', fa);
      spray(PX, PY, t, 8, 22, 140, .8 * fa);
    }
  }
  X.restore();
  if (t > .2) {
    const e = t < .4 ? pEnt(t) : { x: PX, y: PY, s: PS }, k = e.s / PS;
    const bx = 961 + 6 * Math.sin(t * 2.2), by = 412 + 5 * Math.cos(t * 1.7);
    X.save(); X.globalAlpha *= clamp((t - .2) / .05); cursor(e.x + (bx - PX) * k + sh, e.y + (by - PY) * k, 3.05 * k); X.restore();
  }
}
const CXK = [[1.37, 0], [1.6, -20], [2.0, -60]], CYK = [[1.37, 0], [1.6, -35], [2.0, -60]];
const CRZ = [[1.37, 0], [1.45, -1.5], [1.6, -5], [1.8, -8], [2.0, -11]], CRY = [[1.37, 0], [1.6, -8], [2.0, -14]], CSK = [[1.37, 1], [1.45, 1.04], [1.6, 1.12], [1.8, 1.2], [2.0, 1.28]];
function dWorld(t) {
  scr(() => {
    bg('#070205'); dots(.05, '#ff6688', 24); glow(380, 110, 620, 220, '#ff1a40', .3);
    if (t < .3) glowBgS(1 - t / .3);
    if (t > 1.37) { X.globalAlpha = .55 * clamp((t - 1.37) / .1); glow(W2, H2, 900, 520, '#5a0a16', 1); }
  });
  if (t < 1.37) dWorldC(t);
  else {
    const L = layer('dWL', SW, SH, () => dWorldC(t)), j = t < 1.5 ? 1 - (t - 1.37) / .13 : 0, Rr = rng(step(t, 30) * 7 + 2);
    warp3d(L, { x: W2 + KEY(CXK, t) + (Rr() - .5) * 14 * j, y: H2 + KEY(CYK, t) + (Rr() - .5) * 14 * j, rz: KEY(CRZ, t), ry: KEY(CRY, t), s: KEY(CSK, t) }, 4);
  }
  dTitle(t);
}
const TD = [.7146, -.6996], TO = [525, 470];
function tearLaser(p, a) { const A = [TO[0] - TD[0] * 1000, TO[1] - TD[1] * 1000], B = [TO[0] + TD[0] * 1000, TO[1] + TD[1] * 1000]; laser(A[0], A[1], lerp(A[0], B[0], p), lerp(A[1], B[1], p), a); }
function sceneD(t) {
  if (t < 2.0) { dWorld(t); if (t >= 1.97) scr(() => tearLaser(E.o3(clamp((t - 1.97) / .03)), 1)); return; }
  const AEL = layer('aeW', SW, SH, () => dWorld(t)), q = clamp((t - 2.0) / .33);
  drawE(t - 2.24);
  const nr = [-TD[1], TD[0]], Pw = tt => Math.pow(clamp((tt - 2.0) / .33), 2.2);
  for (const sg of [-1, 1]) {
    const off = tt => { const p = Pw(tt), a = sg > 0 ? 1 : -.3; return [nr[0] * 1300 * p * sg + TD[0] * 600 * p * a, nr[1] * 1300 * p * sg + TD[1] * 600 * p * a]; };
    const o = off(t), o0 = off(t - 1 / 30), sc = 1 + .15 * E.io(q);
    fx(() => {
      X.translate(o[0], o[1]); X.translate(TO[0], TO[1]); X.scale(sc, sc); X.translate(-TO[0], -TO[1]);
      X.beginPath(); X.moveTo(TO[0] - TD[0] * 3000, TO[1] - TD[1] * 3000); X.lineTo(TO[0] + TD[0] * 3000, TO[1] + TD[1] * 3000);
      X.lineTo(TO[0] + TD[0] * 3000 + nr[0] * 3000 * sg, TO[1] + TD[1] * 3000 + nr[1] * 3000 * sg); X.lineTo(TO[0] - TD[0] * 3000 + nr[0] * 3000 * sg, TO[1] - TD[1] * 3000 + nr[1] * 3000 * sg);
      X.closePath(); X.clip(); X.drawImage(AEL, 0, 0, SW, SH);
    }, { dx: (o[0] - o0[0]) * 1.1, dy: (o[1] - o0[1]) * 1.1, n: 10 });
  }
  scr(() => tearLaser(1, 1 - q * .5));
}

const EZ = [[-.24, 1.12], [.13, 1.12], [.43, 1.09], [.53, 1.1], [.73, 1.03], [.86, 1]];
const EFX = [[-.24, 364], [.13, 364], [.23, 360], [.43, 379], [.53, 441], [.73, 584], [.86, 640]];
const EFY = [[-.24, 140], [-.04, 143], [.03, 151], [.06, 167], [.13, 192], [.23, 242], [.33, 260], [.43, 269], [.53, 284], [.73, 340], [.86, 360]];
const ASKK = [[0, 0], [.07, .67], [.17, .96], [.27, 1.06], [.37, 1.083], [.47, 1.04], [.6, 1]];
const QS = () => 690 / cap('heavy', 1), BQS = () => 335 / cap('heavy', 1);
function drawE(t) {
  const U0 = U; U = t;
  scr(() => { paperS(); dots(.1, '#8f8c99', 26); });
  const sAB = fitS('AND BEFORE', 'heavy', 528), syAB = 59 / cap('heavy', sAB);
  const sY = fitS('YOU', 'heavy', 512), syY = 155 / cap('heavy', sY);
  const sA = fitS('ASK', 'heavy', 507), syA = 152 / cap('heavy', sA);
  const body = tt => {
    X.save(); camAt(KEY(EZ, tt), KEY(EFX, tt), KEY(EFY, tt));
    const n = Math.floor(clamp((t + .1) / .2) * 10);
    if (n > 0) {
      const str = 'AND BEFORE'.slice(0, n);
      gl(str, { s: sAB, sy: syAB, x: 77, y: 163.5, c: INK, al: 'l' });
      if (n < 10) typeBlocks(77 + tw(str, 'heavy', sAB) + 6, 163.5, sAB, 59, t, 1, ['#55525c', '#8f8c99']);
    }
    if (t > .15) { const yx = u => lerp(-700, 80, E.expo(clamp((u - .17) / .18))); glS('YOU', { s: sY, sy: syY, x: yx(t), y: 304.5, c: INK, al: 'l' }, dpf(yx, t) * 1.4, 0); }
    if (t > .36) {
      const L = lettersAt('ASK', 'heavy', sA, 0, 347.5);
      [...'ASK'].forEach((ch, i) => {
        const t0 = .36 + i * .04, ay = u => 496 + 420 * (1 - KEY(ASKK, Math.max(0, u - t0)));
        if (t > t0) glS(ch, { s: sA, sy: syA, x: L[i][0], y: ay(t), c: RED }, 0, dpf(ay, t) * 1.4);
      });
    }
    if (t > .34) {
      const qq = u => E.expo(clamp((u - .3) / .32)), bx = u => lerp(1700, 1116, qq(u)), by = u => lerp(-520, 340, qq(u));
      glS('?', { s: QS(), x: bx(t), y: by(t), c: RED, rot: lerp(55, 10, qq(t)) + 1.5 * Math.sin(t * 1.8) }, dpf(bx, t) * 1.2, dpf(by, t) * 1.2);
    }
    if (t > .87) {
      const sq = u => clamp((u - .87) / .26), sy = u => lerp(-260, 500, sq(u) * sq(u)), tl = t - 1.13;
      const rot = t < 1.13 ? 8 - 14 * (1 - sq(t)) : 8 + 14 * Math.sin(tl * 18) * Math.exp(-tl * 6) + 1.5 * Math.sin(t * 2.6);
      glS('?', { s: BQS(), x: 827, y: sy(t), c: INK, rot }, 0, dpf(sy, t) * 1.2);
    }
    if (t > 2.06) {
      const pq = E.back(clamp((t - 2.06) / .16)), Rr = rng(step(t, 12) * 5 + 1), so = 250 / cap('heavy', 1) * pq;
      gl('?', { s: so, x: 752 + (Rr() - .5) * 4, y: 150 + (Rr() - .5) * 4, rot: lerp(-40, 15, pq), hollow: true, stroke: 6, sc: '#a8a5b0' });
      gl('?', { s: so, x: 748 + (Rr() - .5) * 4, y: 146 + (Rr() - .5) * 4, rot: lerp(-40, 15, pq), hollow: true, stroke: 5, sc: '#1d1a22' });
    }
    X.restore();
  };
  const v = [(KEY(EFX, t) - KEY(EFX, t - 1 / 30)) * -KEY(EZ, t), (KEY(EFY, t) - KEY(EFY, t - 1 / 30)) * -KEY(EZ, t)];
  const bo = clamp((t - 2.4) / .1);
  if (t > 2.36 && t < 2.43) fxSlices(() => body(t), step(t, 30) + 51, .7, 60);
  else if (bo > 0) fx(() => body(t), { dx: 380 * bo, dy: 0, n: 12 });
  else if (Math.hypot(...v) > 3) fx(() => body(t), { dx: v[0] * 1.3, dy: v[1] * 1.3, n: 8 });
  else body(t);
  if (t >= .09 && t < .25) scr(() => tearLaser(1, .5 * (1 - (t - .09) / .16)));
  if (bo > 0) scr(() => { X.globalAlpha = E.i3(bo); redS(); });
  U = U0;
}

function no3d(s) {
  return layer('no3d', 1400, 700, () => {
    for (let i = 18; i > 0; i--) { const c = Math.round(70 + (18 - i) * 4); gl('NO', { s, x: 700 + i * 1.1, y: 330 + i * 2.6, c: `rgb(${c},${c - 4},${c + 6})` }); }
    gl('NO', { s, x: 700, y: 330, c: WH });
  });
}
function fNoRed(t) {
  scr(() => redS());
  const s0 = fitS('NO', 'heavy', 900), q = E.o3(clamp((t - .06) / .26)), s = s0 * lerp(1.12, .82, q), gap = lerp(-4, 150, q);
  const draw = () => {
    const wN = tw('N', 'heavy', s), wO = tw('O', 'heavy', s), r = s * .095, tot = wN + gap + wO + gap * .7 + r * 2.4, y = H2 + 10;
    let x = W2 - tot / 2;
    gl('N', { s, x: x + wN / 2, y, c: INK }); x += wN + gap;
    gl('O', { s, x: x + wO / 2, y, c: INK }); x += wO + gap * .7 + r * 1.2;
    circ(x, y + cap('heavy', s) / 2 - r, r, t < .2 ? INK : '#9b1020');
  };
  if (t < .07) { fxSlices(draw, step(t, 30) + 40, .8, 120); line(0, H2 + 6, SW, H2 - 2, '#ffffff', 3); }
  else draw();
}
function hdr() { const s = fitS('THIS', 'heavy', 279), sy = 75 / cap('heavy', s); return { s, sy, y: 110, x: [82, 383, 714] }; }
function fBg(t) {
  bg('#050104'); X.globalAlpha = clamp((t - .56) / .2); bg('#0b0206'); dots(.06);
  glow(W2, 480, 640, 260, '#ff1f45', .35); bokeh(t, 14, 5, '#ff2a4a', .5, [0, 400, SW, SH]);
}
const DOTX = [[.33, 880], [.363, 833], [.397, 714], [.43, 660], [.463, 646], [.53, 646]], DOTY = [[.33, 236], [.363, 268], [.397, 283], [.43, 342], [.463, 357], [.53, 362]];
function fDot(t) {
  if (t < .33 || t > .56) return;
  X.save(); X.lineCap = 'round';
  for (let j = 10; j >= 1; j--) {
    const a = Math.max(.33, t - j * .012), b = Math.max(.33, t - (j - 1) * .012);
    X.globalAlpha = .7 * (1 - j / 11); X.strokeStyle = '#ff4a5e'; X.lineWidth = 2.5;
    X.beginPath(); X.moveTo(KEY(DOTX, a), KEY(DOTY, a)); X.lineTo(KEY(DOTX, b), KEY(DOTY, b)); X.stroke();
  }
  X.restore();
  const x = KEY(DOTX, t), y = KEY(DOTY, t);
  glow(x, y, 30, 30, '#ff2a4a', 1.2); circ(x, y, 8, '#ff3048');
}
function fThis(t) {
  const H = hdr(), ly = 360, mp = tt => E.io(clamp((tt - 1.27) / .2)), me = mp(t);
  scr(() => fBg(t));
  const sT = fitS('THIS', 'heavy', 1060), syT = 228 / cap('heavy', sT), cT = 228;
  const lw = E.o3(clamp((t - .53) / .12)), la = 1 - me;
  if (la > 0) {
    const hw = 600 * lw;
    glow(W2, ly, 620 * lw + 1, 40, '#ff1f45', .9 * la);
    line(W2 - hw, ly, W2 + hw, ly, '#ff3a55', 5, la, 22); line(W2 - hw, ly, W2 + hw, ly, '#ffe6ea', 1.5, la);
    glow(W2, ly, 220, 12, '#ffffff', .8 * la); glow(W2, ly, 60, 30, '#ff8899', .9 * la); line(W2 - 900 * lw, ly, W2 + 900 * lw, ly, '#ff6a80', 1, .4 * la);
  }
  const wT = tw('THIS', 'heavy', H.s);
  const thX = tt => lerp(650, H.x[0] + wT / 2, mp(tt)), thY = tt => lerp(228, H.y, mp(tt));
  const thS = Math.exp(lerp(Math.log(sT), Math.log(H.s), me)), thSy = lerp(syT, H.sy, me);
  const rise = E.expo(clamp((t - .56) / .3));
  X.save();
  if (rise < 1) { X.beginPath(); X.rect(-500, -500, SW + 1000, ly + 500); X.clip(); }
  if (t > 1.03 && t < 1.12) { const e = 1 - (t - 1.03) / .09; gl('THIS', { s: thS, sy: thSy, x: thX(t) + 14 * e, y: thY(t) - 7 * e, c: '#8d8a96', a: .8 * e }); }
  glS('THIS', { s: thS, sy: thSy, x: thX(t), y: thY(t) + (1 - rise) * 260, c: WH, glow: GLW }, dpf(thX, t) * 1.3, dpf(thY, t) * 1.3);
  X.restore();
  if (t > 1.0) {
    const sI = fitS('ISN’T', 'heavy', 1120), syI = 215 / cap('heavy', sI), wI = tw('ISN’T', 'heavy', H.s);
    const k = E.o3(clamp((t - 1.0) / .13));
    const isX = tt => lerp(662, H.x[1] + wI / 2, mp(tt)), isY = tt => lerp(488, H.y, mp(tt));
    const isS = Math.exp(lerp(Math.log(sI), Math.log(H.s), me)), isSy = lerp(syI, H.sy, me);
    const draw = () => glS('ISN’T', { s: isS, sy: isSy, x: isX(t), y: isY(t), c: HOT, glow: ['rgba(255,30,60,.7)', 36], a: clamp((t - 1.0) * 12) }, dpf(isX, t) * 1.3, dpf(isY, t) * 1.3);
    if (k < 1) fxSlices(draw, step(t, 30) + 70, .85 * (1 - k), 260 * (1 - k)); else draw();
  }
  if (t > 1.46) gl('AN', { s: H.s, sy: H.sy, x: H.x[2], y: H.y, c: WH, al: 'l', a: clamp((t - 1.46) * 14) });
  if (t > 1.42) {
    const q = E.o3(clamp((t - 1.42) / .1));
    const x0 = lerp(140, 300, q), x1 = lerp(420, 660, q);
    glow((x0 + x1) / 2, 396, (x1 - x0) / 2 + 30, 18, '#ff1f45', .8); line(x0, 396, x1, 396, '#ff3a55', 4, 1, 16); line(x0, 396, x1, 396, '#ffe6ea', 1.2);
    glow(x1, 396, 26, 26, '#ff6a7a', 1.1);
  }
}
function sceneF(t) {
  if (t < .30) fNoRed(t);
  else if (t < .56) {
    const s = fitS('NO', 'heavy', 1100), L = no3d(s);
    if (t < .36) { scr(() => redS()); X.drawImage(L, W2 - 700, H2 - 330, 1400, 700); }
    else {
      const q2 = clamp((t - .36) / .17);
      scr(() => { redS(); X.globalAlpha = clamp((t - .36) / .03); bg('#050104'); });
      warp3d(L, { x: W2, y: H2 + 20 + 520 * E.i3(q2), rx: -75 * E.io(q2), s: lerp(1, .75, q2), a: 1 - clamp((q2 - .8) * 5) }, 7);
    }
  }
  if (t >= .53) fThis(t);
  fDot(t);
}

SCENE(0, 3.30, [[0, 'intro swirl'], [.93, 'NO'], [1.33, 'FUCKING'], [1.755, 'WAY.'], [2.37, 'NO FUCKING WAY'], [3.13, 'dot → red']], sceneA);
SCENE(3.30, 6.20, [[3.30, 'OKAY,'], [3.83, 'HA'], [4.10, 'OKAY. drop'], [5.20, 'HA red'], [5.67, 'zoom into O']], sceneB);
SCENE(6.20, 8.23, [[6.20, 'CAN YOU'], [6.67, 'BELIEVE THAT'], [7.03, 'smear'], [7.20, 'THAT I DID'], [7.67, 'NOT EVEN'], [7.97, 'TOUCH']], sceneC);
SCENE(8.23, 10.57, [[8.23, 'TOUCH → panel'], [8.83, 'AFTER EFFECTS'], [9.33, 'FOR THIS'], [9.60, 'VIDEO? laser X'], [9.90, '4 triangles'], [10.20, 'tear']], sceneD);
SCENE(10.57, 12.97, [[10.57, 'AND BEFORE'], [10.64, 'YOU'], [10.83, '? ASK'], [11.34, 'small ?'], [12.54, 'outline ?'], [12.87, 'blur out']], t => drawE(t + .1));
SCENE(12.97, 14.50, [[12.97, 'NO.'], [13.30, '3D NO'], [13.50, 'THIS'], [14.00, 'ISN’T'], [14.30, '→ header']], sceneF);

function cursor(x, y, s = 1) {
  X.save(); X.translate(x, y); X.scale(s, s); X.beginPath();
  [[0, 0], [0, 34], [9, 26], [16, 41], [22, 38], [15, 24], [27, 24]].forEach(([a, b], i) => i ? X.lineTo(a, b) : X.moveTo(a, b));
  X.closePath(); X.fillStyle = '#fff'; X.fill(); X.lineWidth = 2; X.strokeStyle = '#111'; X.stroke(); X.restore();
}
function bez(p, a) {
  const x = (1 - a) ** 2 * p[0][0] + 2 * (1 - a) * a * p[1][0] + a * a * p[2][0];
  const y = (1 - a) ** 2 * p[0][1] + 2 * (1 - a) * a * p[1][1] + a * a * p[2][1] + 80 * Math.sin(a * Math.PI * 2);
  return [x, y];
}
function card(x, y, w, h, title, sub, fill, a = 1, s = 1) {
  X.save(); X.translate(x, y); X.scale(s, s); X.globalAlpha *= a;
  X.shadowColor = fill === COL.red ? 'rgba(255,40,70,.7)' : 'rgba(0,0,0,.6)'; X.shadowBlur = 30;
  rr(-w / 2, -h / 2, w, h, 16, fill); X.shadowBlur = 0;
  rr(-w / 2, -h / 2, w, h, 16, null, 'rgba(255,255,255,.25)', 2);
  rr(-w / 2 + 18, -h / 2 + 16, 34, 34, 8, 'rgba(255,255,255,.92)');
  X.fillStyle = 'rgba(255,255,255,.6)'; X.font = FS.ui4(13); X.fillText(sub, -w / 2 + 18, h / 2 - 42);
  X.fillStyle = '#fff'; X.font = FS.uib(28); X.fillText(title, -w / 2 + 18, h / 2 - 16);
  X.restore();
}
function claudeCard(fill, ink) {
  rr(0, 0, 300, 240, 18, fill); rr(1, 1, 298, 238, 17, null, 'rgba(255,255,255,.2)', 2);
  rr(20, 20, 46, 46, 11, '#f3eff2');
  X.save(); X.translate(43, 43); X.strokeStyle = '#e0503a'; X.lineWidth = 3.2; X.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; X.beginPath(); X.moveTo(Math.cos(a) * 4, Math.sin(a) * 4); X.lineTo(Math.cos(a) * 14, Math.sin(a) * 14); X.stroke(); }
  X.restore();
  X.font = '600 14px "JetBrains Mono"'; X.fillStyle = ink[0]; X.fillText('AI MODEL', 22, 180);
  X.font = FS.uib(46); X.fillStyle = ink[1]; X.fillText('Claude', 20, 222);
}
function mcpCard(ia) {
  rr(0, 0, 320, 280, 20, '#ff3550'); rr(1, 1, 318, 278, 19, null, 'rgba(255,220,225,.35)', 2);
  X.save(); X.globalAlpha *= ia;
  rr(24, 24, 54, 54, 12, '#12060a');
  X.strokeStyle = '#ffffff'; X.lineWidth = 3.5; X.lineCap = 'round';
  X.beginPath(); X.moveTo(45, 38); X.lineTo(45, 47); X.moveTo(57, 38); X.lineTo(57, 47); X.stroke();
  rr(39, 47, 24, 13, 5, null, '#ffffff', 3.5); X.beginPath(); X.moveTo(51, 60); X.lineTo(51, 67); X.stroke();
  X.restore();
  X.font = '600 14px "JetBrains Mono"'; X.fillStyle = 'rgba(70,0,12,.65)'; X.fillText('PROTOCOL', 26, 192);
  X.font = FS.heavy(78); X.fillStyle = '#3a0610'; X.fillText('MCP', 22, 258);
}
const GCX = [[0, 491], [.067, 485], [.133, 407], [.167, 341], [.2, 320], [.233, 310], [.267, 312]], GCY = [[0, 392], [.067, 387], [.133, 395], [.167, 409], [.2, 417], [.233, 424], [.267, 426]];
const GCW = [[0, 200], [.067, 328], [.133, 330], [.2, 300], [.267, 297]], GCH = [[0, 26], [.067, 238], [.267, 238]];
const GMX = [[.133, 990], [.2, 880], [.267, 840]], GMY = [[.133, 320], [.267, 347]], GMS = [[.133, .72], [.267, 1]];
function gWire(u) {
  const wq = E.o3(clamp((u - .13) / .12));
  if (wq <= 0) return;
  const P = [[461, 466], [575, 466], [575, 330], [684, 330]], bz = a => { const b = 1 - a; return [b * b * b * P[0][0] + 3 * b * b * a * P[1][0] + 3 * b * a * a * P[2][0] + a * a * a * P[3][0], b * b * b * P[0][1] + 3 * b * b * a * P[1][1] + 3 * b * a * a * P[2][1] + a * a * a * P[3][1]]; };
  const path = () => { X.beginPath(); for (let i = 0; i <= 40 * wq; i++) { const [x, y] = bz(i / 40); i ? X.lineTo(x, y) : X.moveTo(x, y); } };
  X.save(); X.lineCap = 'round'; X.shadowColor = '#ff2a46'; X.shadowBlur = 16 * R.res;
  path(); X.strokeStyle = '#ff3a55'; X.lineWidth = 4; X.stroke(); X.shadowBlur = 0;
  path(); X.strokeStyle = '#ffd5dc'; X.lineWidth = 1.2; X.stroke(); X.restore();
  for (const p of [P[0], wq >= 1 ? P[3] : null]) if (p) { circ(p[0], p[1], 6, '#2a0a10'); X.save(); X.beginPath(); X.arc(p[0], p[1], 6, 0, 7); X.strokeStyle = '#ffe0e5'; X.lineWidth = 2; X.stroke(); X.restore(); }
  if (wq >= 1) { const [x, y] = bz((u * 1.3) % 1); glow(x, y, 22, 22, '#ffffff', 1.1); }
}
function aeCard(fill, ink, n) {
  rr(0, 0, 300, 300, 18, fill); rr(1, 1, 298, 298, 17, null, 'rgba(255,255,255,.2)', 2);
  rr(22, 22, 52, 52, 12, '#f3eff2');
  X.fillStyle = '#3c3e4e'; [[33, 36, 28], [33, 45, 22], [33, 54, 14]].forEach(([x, y, w]) => X.fillRect(x, y, w, 4));
  circ(278, 22, 4, '#ff3048');
  X.font = '600 14px "JetBrains Mono"'; X.fillStyle = ink[0]; X.fillText('APP', 24, 166);
  X.font = FS.uib(52); X.fillStyle = ink[1];
  if (n > 0) X.fillText('After', 22, 222);
  if (n > 1) X.fillText('Effects', 22, 280);
}
const GZ = u => u < .72 ? lerp(1, .93, E.io(clamp((u - .3) / .17))) : lerp(.93, .82, E.io(clamp((u - .72) / .18)));
const GFX = u => u < .72 ? lerp(640, 760, E.io(clamp((u - .3) / .17))) : lerp(760, 848, E.io(clamp((u - .72) / .18)));
const GFY = u => u < .72 ? lerp(360, 342, E.io(clamp((u - .3) / .17))) : lerp(342, 304, E.io(clamp((u - .72) / .18)));
const gSX = (u, wx) => W2 + (wx - GFX(u)) * GZ(u), gSY = (u, wy) => H2 + (wy - GFY(u)) * GZ(u);
function cubic(P, a) { const b = 1 - a; return [b * b * b * P[0][0] + 3 * b * b * a * P[1][0] + 3 * b * a * a * P[2][0] + a * a * a * P[3][0], b * b * b * P[0][1] + 3 * b * b * a * P[1][1] + 3 * b * a * a * P[2][1] + a * a * a * P[3][1]]; }
function wireP(P, wq, u, nodeEnd) {
  const path = () => { X.beginPath(); for (let i = 0; i <= 40 * wq; i++) { const [x, y] = cubic(P, i / 40); i ? X.lineTo(x, y) : X.moveTo(x, y); } };
  X.save(); X.lineCap = 'round';
  path(); X.strokeStyle = 'rgba(255,40,70,.35)'; X.lineWidth = 12; X.stroke();
  path(); X.strokeStyle = '#ff3a55'; X.lineWidth = 4; X.stroke();
  path(); X.strokeStyle = '#ffd5dc'; X.lineWidth = 1.2; X.stroke(); X.restore();
  for (const p of [P[0], wq >= 1 && nodeEnd ? P[3] : null]) if (p) { circ(p[0], p[1], 6, '#2a0a10'); X.save(); X.beginPath(); X.arc(p[0], p[1], 6, 0, 7); X.strokeStyle = '#ffe0e5'; X.lineWidth = 2; X.stroke(); X.restore(); }
  if (wq >= 1) { const [x, y] = cubic(P, (u * 1.3) % 1); glow(x, y, 22, 22, '#ffffff', 1.1); }
}
const AEX = 1421, AEY = 248, AEW = 317, PILLX = 1275, PILLY = 502;
const MCPC = [633, 395], CUT = [[470, 740], [800, 95]];
function mcpPiece(L, side, p) {
  const [cx, cy] = MCPC, w = 262, h = 230;
  const off = side < 0 ? [-230 * p, 175 * p] : [125 * p, 285 * p], rot = (side < 0 ? -20 : 28) * p;
  const pc = side < 0 ? [570, 395] : [700, 395];
  X.save(); X.translate(pc[0] + off[0], pc[1] + off[1]); X.rotate(rot * Math.PI / 180); X.translate(-pc[0], -pc[1]);
  const [a, b] = CUT, dx = b[0] - a[0], dy = b[1] - a[1], nx = -dy, ny = dx, ox = 0, oy = 0;
  X.beginPath(); X.moveTo(a[0] + ox, a[1] + oy); X.lineTo(b[0] + ox, b[1] + oy);
  X.lineTo(b[0] + side * nx * 3, b[1] + side * ny * 3); X.lineTo(a[0] + side * nx * 3, a[1] + side * ny * 3); X.closePath(); X.clip();
  X.drawImage(L, cx - w / 2, cy - h / 2, w, h);
  X.restore();
}
function isntBig(x, y, sc, rot, a, face) {
  const s = hdr().s * sc, sy = hdr().sy;
  for (let k = 10; k >= 1; k--) gl('ISN’T', { s, sy, x: x + k * .45, y: y + k * 1.7, rot, c: k > 7 ? '#7a0a1c' : '#d61f3a', a });
  gl('ISN’T', { s, sy, x, y, rot, c: face, a, glow: ['rgba(255,40,70,.6)', 22] });
}
S(14.50, 'THIS ISNT AN MCP', (u, d) => {
  const sk = KEY([[1.95, 1], [1.967, .8], [2.0, .45], [2.033, .12], [2.05, .03]], u), fo = clamp((u - 1.93) / .1);
  scr(() => { fBg(u + 1.53); if (fo > 0) { X.globalAlpha = fo; bg('#000'); X.globalAlpha = 1; } });
  X.save();
  if (sk < 1) { X.translate(640, 350); X.scale(sk, sk); X.translate(-640, -350); }
  const H = hdr(), cut = u >= 1.53;
  [['THIS', WH], ['ISN’T', HOT], ['AN', WH]].forEach(([w, c], i) => {
    if (i === 1 && cut) gl(w, { s: H.s, sy: H.sy, x: H.x[i], y: H.y, c: 'rgba(0,0,0,0)', hollow: true, stroke: 2.2, sc: '#ff4a62', al: 'l' });
    else gl(w, { s: H.s, sy: H.sy, x: H.x[i], y: H.y, c, al: 'l', glow: i === 1 ? ['rgba(255,30,60,.7)', 26] : GLW });
  });
  if (u > .133) {
    const mx = H.x[2] + tw('AN', 'heavy', H.s) + 24, mw = tw('MCP', 'heavy', H.s) + 26, ch = 75;
    const bw = mw * E.o3(clamp((u - .133) / .1)), n = Math.min(3, Math.floor((u - .14) / .03) + 1);
    rr(mx - 12, H.y - ch / 2 - 14, bw, ch + 28, 6, '#ff2f4a');
    if (u > .14) gl('MCP'.slice(0, n), { s: H.s, sy: H.sy, x: mx, y: H.y, c: '#2a050c', al: 'l' });
    if (u > 1.55) line(mx - 20, H.y + 4, mx - 20 + (mw + 20) * E.expo((u - 1.55) / .06), H.y - 2, '#fff2f4', 4);
  }
  if (u < .05) { const a = 1 - u / .05; glow(560, 396, 160, 18, '#ff1f45', .8 * a); line(300, 396, 660, 396, '#ff3a55', 4, a, 16); }
  const vx = dpf(tt => gSX(tt, 312), u), vy = dpf(tt => gSY(tt, 426), u);
  const world = () => {
    camAt(GZ(u), GFX(u), GFY(u));
    if (u > .23 && u < .55) { const a = clamp((u - .23) / .03) * (1 - clamp((u - .45) / .1)); line(150, 357, 1400, 357, '#ffb8c4', 1.5, .55 * a); }
    const wq = E.o3(clamp((u - .13) / .12));
    if (wq > 0) wireP([[461, 466], [575, 466], [575, 330], [684, 330]], wq, u, true);
    const wq2 = E.o3(clamp((u - .9) / .1));
    if (wq2 > 0) wireP([[1019, 341], [1130, 341], [1150, 280], [1263, 280]], wq2, u + .4, true);
    const vq = E.o3(clamp((u - 1.02) / .1));
    if (vq > 0) line(1141, 318, 1141, 318 + 178 * vq, '#ffc4cc', 1.6, .8);
    if (u > .133 && !cut) {
      const x = KEY(GMX, u), y = KEY(GMY, u), s = KEY(GMS, u), a = clamp((u - .133) / .08);
      glow(x, y, 330 * s, 280 * s, '#ff1f45', .85 * a);
      const L = layer('gmc', 320, 280, () => mcpCard(clamp((u - .3) / .2)));
      X.save(); X.globalAlpha *= a; X.drawImage(L, x - 160 * s, y - 140 * s, 320 * s, 280 * s); X.restore();
    }
    {
      const x = KEY(GCX, u), y = KEY(GCY, u), w = KEY(GCW, u), h = KEY(GCH, u), rq = clamp((u - .067) / .13);
      const Lg = layer('gcg', 300, 240, () => claudeCard('#3c3e4e', ['rgba(255,255,255,.65)', '#ffffff']));
      const Lr = layer('gcr', 300, 240, () => claudeCard('#ff3048', ['rgba(255,235,238,.7)', '#ffe8ec']));
      const sm = dpf(tt => KEY(GCX, tt), u);
      for (let j = Math.abs(sm) < 2 ? 0 : 3; j >= 0; j--) {
        X.save(); X.globalAlpha *= (j ? .25 : 1);
        const ox = -sm * j * .4;
        if (rq < 1) X.drawImage(Lr, x - w / 2 + ox, y - h / 2, w, h);
        if (rq > 0) { X.globalAlpha *= rq; X.drawImage(Lg, x - w / 2 + ox, y - h / 2, w, h); }
        X.restore();
      }
    }
    if (u > .88) {
      const e = E.expo(clamp((u - .88) / .12)), x = lerp(1640, AEX, e), sc = lerp(.8, 1, e), gq = clamp((u - 1.03) / .13), n = u > 1.2 ? 2 : u > .98 ? 1 : 0;
      const Lr = layer('aer', 300, 300, () => aeCard('#ff3048', ['rgba(255,235,238,.7)', '#ffe8ec'], n));
      const Lg = layer('aeg', 300, 300, () => aeCard('#3c3e4e', ['rgba(255,255,255,.65)', '#ffffff'], n));
      const w = AEW * sc, ax = dpf(tt => lerp(1640, AEX, E.expo(clamp((tt - .88) / .12))), u);
      for (let j = Math.abs(ax) < 3 ? 0 : 4; j >= 0; j--) {
        X.save(); X.globalAlpha *= j ? .22 : 1; const ox = -ax * j * .35;
        if (gq < 1) X.drawImage(Lr, x - w / 2 + ox, AEY - w / 2, w, w);
        if (gq > 0) { X.globalAlpha *= gq; X.drawImage(Lg, x - w / 2 + ox, AEY - w / 2, w, w); }
        X.restore();
      }
      if (u < 1.05) glow(x - w / 2, AEY, 60, 60, '#ff2a4a', .9 * (1 - clamp((u - .95) / .1)));
    }
    if (u > .6) {
      const px = lerp(1560, PILLX, E.expo(clamp((u - .6) / .15))), a = clamp((u - .6) / .05);
      X.save(); X.globalAlpha *= a; rr(px - 164, PILLY - 27, 328, 53, 26, '#23232e'); rr(px - 164, PILLY - 27, 328, 53, 26, null, 'rgba(255,255,255,.18)', 1.5);
      circ(px - 138, PILLY, 7, '#ff3048'); X.font = '600 26px "JetBrains Mono"'; X.fillStyle = '#f1eef3'; X.fillText('controlling', px - 118, PILLY + 9); X.restore();
    }
  };
  if (Math.hypot(vx, vy) > 3) fx(world, { dx: vx * 1.2, dy: vy * 1.2, n: 12 });
  else { X.save(); world(); X.restore(); }
  if (cut) {
    const p = clamp((u - 1.5) / .5), L = layer('gmc', 320, 280, () => mcpCard(1));
    glow(MCPC[0], MCPC[1] + 40, 420, 300, '#ff1f45', .8);
    mcpPiece(L, -1, p); mcpPiece(L, 1, p);
  }
  if (u > 1.465 && u < 1.7) {
    const q = E.expo((u - 1.465) / .035), a = 1 - clamp((u - 1.6) / .1), [A, B] = CUT;
    laser(A[0], A[1], lerp(A[0], B[0], q), lerp(A[1], B[1], q), a);
    if (u > 1.53) laser(A[0] + 50, A[1], B[0] + 50, B[1], a * clamp((u - 1.53) / .02));
  }
  if (u > 1.53) { const a = (1 - clamp((u - 1.9) / .05)) * clamp((u - 1.53) / .02); laser(-20, 400, SW + 20, 400, .55 * a); }
  if (u > 1.52) {
    const H2s = H.x[1] + tw('ISN’T', 'heavy', H.s) / 2, fq = E.io(clamp((u - 1.545) / .135));
    const pos = tt => { const f = E.io(clamp((tt - 1.545) / .135)); return [lerp(H2s, 650, f), lerp(H.y, 400, f), lerp(1, 2.05, f) * (1 - .07 * clamp((tt - 1.67) / .27))]; };
    if (fq < 1) for (let j = 6; j >= 1; j--) { const [x, y, sc] = pos(u - j * .012); gl('ISN’T', { s: H.s * sc, sy: H.sy, x, y, rot: -4 * fq, c: HOT, a: .3 * (1 - j / 7) }); }
    const [x, y, sc] = pos(u);
    if (fq < .95) gl('ISN’T', { s: H.s * sc, sy: H.sy, x, y, rot: -4 * fq, c: HOT, a: 1 - clamp((fq - .75) / .2) });
    if (fq > .75) { const rq = clamp((u - 1.77) / .08); isntBig(x, y, sc, -4, clamp((fq - .75) / .2), rq > 0 ? `rgb(${Math.round(246 + 9 * rq)},${Math.round(240 - 160 * rq)},${Math.round(243 - 150 * rq)})` : '#f6f0f3'); }
  }
  sparks(u, 30, 9, [0, 160, SW, SH], '#ff4a66', 25, 2.5, .8);
  X.restore();
  if (u > 1.94) post.zoomblur(.6 * clamp((u - 1.94) / .04), 640, 350);
}, { punch: false, nocut: true });

S(16.55, 'dot', (u, d) => {
  bg('#050204');
  const wl = KEY([[.08, 0], [.117, 830], [.15, 1000], [.183, 1090], [.2, 1100]], u);
  glow(W2, 355, 60, 60, '#ff2a4a', 1.4); glow(W2, 355, 150, 150, '#ff2a4a', .35); circ(W2, 355, 3, '#ffe8ec');
  if (wl > 1) { glow(W2, 355, wl / 2, 10, '#ff1f45', .9); line(W2 - wl / 2, 355, W2 + wl / 2, 355, '#ff8a9c', 2.4); line(W2 - wl / 2 * .8, 355, W2 + wl / 2 * .8, 355, '#fff2f4', 1); }
}, { punch: false, nocut: true, push: 0 });

S(16.75, 'THIS IS', (u, d) => {
  bg('#050204');
  const sT = fitS('THIS', 'heavy', 1144), syT = 259 / cap('heavy', sT), yT = 374;
  const op = KEY([[0, .05], [.017, .35], [.05, 1.1], [.083, 1]], u), hb = KEY([[0, 200], [.017, 160], [.05, 60], [.083, 0]], u);
  if (u < .06) { const a = 1 - u / .06, wl = 1100; glow(W2, 355, wl / 2, 12, '#ff1f45', .9 * a); line(W2 - wl / 2, 355, W2 + wl / 2, 355, '#ff8a9c', 2.4, a); }
  const red = u > .27;
  if (u < .4) {
    const gq = E.o3(clamp((u - .1) / .1)), oq = E.o3(clamp((u - .17) / .1)), zs = 1 + .03 * (1 - clamp((u - .08) / .2));
    const L = lettersAt('THIS', 'heavy', sT, 0, W2);
    const scene = () => {
      X.save(); X.translate(W2, yT); X.scale(zs, zs); X.translate(-W2, -yT);
      if (gq > 0) {
        X.save(); X.globalAlpha = .4 * gq; X.strokeStyle = '#ffffff'; X.lineWidth = 1.2;
        for (const yy of [yT - 150, yT + 150]) { X.beginPath(); X.moveTo(W2 - 700 * gq, yy); X.lineTo(W2 + 700 * gq, yy); X.stroke(); }
        L.forEach(([c, w]) => { for (const xx of [c - w / 2, c + w / 2]) { X.beginPath(); X.moveTo(xx, yT - 400 * gq); X.lineTo(xx, yT + 400 * gq); X.stroke(); } });
        X.restore();
      }
      if (oq > 0) for (const sg of [-1, 1]) gl('THIS', { s: sT, sy: syT, x: W2, y: yT + sg * lerp(330, 280, oq), c: 'rgba(0,0,0,0)', hollow: true, stroke: 1.6, sc: 'rgba(255,255,255,.85)', a: oq });
      gl('THIS', { s: sT, sy: syT * op, x: W2, y: yT, c: '#fbf7f9', glow: ['rgba(255,40,80,.75)', 26] });
      X.restore();
    };
    if (u > .27 && u < .38) fxSlices(() => fx(scene, { dx: 90 * clamp((u - .27) / .06), n: 10 }), step(u, 30) * 7 + 3, .35, 28);
    else if (hb > 2) fx(scene, { dx: hb, n: 14 });
    else scene();
  }
  if (red) {
    const R0 = rng(41);
    for (let i = 0; i < 10; i++) {
      const t0 = .27 + R0() * .08, sd = R0() < .5 ? -1 : 1, q = E.o3(clamp((u - t0) / .045));
      if (q <= 0) continue;
      rect(sd < 0 ? -SW + SW * q : SW - SW * q, i * 72, SW, 73, '#f0343e');
    }
  }
  if (u > .37) {
    const sI = fitS('IS', 'heavy', 1090), syI = 550 / cap('heavy', sI), sq2 = KEY([[.7, 1], [.75, .94], [.783, .49], [.8, .006]], u), cy = KEY([[.7, 360], [.75, 382], [.783, 398], [.8, 444]], u);
    const ent = E.o3(clamp((u - .37) / .08)), zI = (1 + .08 * (1 - ent)) * (1 + .012 * clamp((u - .45) / .23));
    X.save(); X.translate(W2, cy); X.scale(1, sq2); X.translate(-W2, -360);
    redBg();
    const isD = () => {
      const spread = 30 * (1 - ent);
      for (let j = spread > 1 ? 6 : 0; j >= 0; j--) gl('IS', { s: sI * zI, sy: syI, x: 670, y: 352, rot: -spread * j / 6, c: INK, a: j ? .16 : 1 });
    };
    const xb = clamp((u - .68) / .1);
    if (xb > 0) fx(isD, { dx: 240 * xb, n: 14 }); else isD();
    X.restore();
    if (u > .76) { const a = clamp((u - .76) / .02); glow(W2, 444, 700, 14, '#ff1f45', .9 * a); line(0, 444, SW, 444, '#fff0f2', 2.2, a); }
  }
}, { punch: false, nocut: true, push: 0 });

const NMS = () => fitS(NAME, 'uib', 880), NMY = 362, LNY = 455;
function nameLogo(x, y, sc, a, reveal) {
  const s = NMS() * sc, L = lettersAt(NAME, 'uib', s, 0, x), ch = cap('uib', s);
  [...NAME].forEach((c, i) => {
    if (c === ' ') return;
    const q = reveal == null ? 1 : clamp((reveal - i * .018) / .08);
    if (q <= 0) return;
    const e = E.o3(q), dy = 70 * (1 - e) * sc;
    if (q < 1) for (let k = 5; k >= 1; k--) gl(c, { f: 'uib', s, x: L[i][0], y: y + dy + k * 14 * (1 - e) * sc, c: '#f3eef3', a: a * .2 * (1 - k / 6) });
    gl(c, { f: 'uib', s, x: L[i][0], y: y + dy, sy: 1 + .5 * (1 - e), c: '#fbf8fa', a: a * clamp(q * 3), glow: ['rgba(255,255,255,.35)', 18] });
  });
  return ch;
}
S(17.55, 'name', (u, d) => {
  bg('#050204');
  glow(W2, 400, 620, 200, '#ff1f45', .55 * clamp(u / .25)); glow(W2, 420, 900, 320, '#a00030', .25 * clamp(u / .3));
  const mv = E.io(clamp((u - .5) / .15)), x0 = lerp(0, 200, E.o3(clamp(u / .18))), x1r = lerp(SW, 1100, E.o3(clamp(u / .18)));
  const lx0 = lerp(x0, 200, mv), lx1 = lerp(x1r, 205, E.i3 ? E.i3(clamp((u - .48) / .12)) : clamp((u - .48) / .12));
  const ly = lerp(LNY, 430, clamp((u - .55) / .15));
  if (lx1 - lx0 > 4) { glow((lx0 + lx1) / 2, ly, (lx1 - lx0) / 2, 12, '#ff1f45', .9); line(lx0, ly, lx1, ly, '#ff5068', 3); line(lx0 + 20, ly, lx1 - 20, ly, '#ffe8ec', 1); }
  if (u > .45) { glow(lx0, ly, 40, 40, '#ff2a4a', 1.3 * clamp((u - .45) / .05)); circ(lx0, ly, 3, '#ffe8ec'); }
  const pos = tt => { const m = E.io(clamp((tt - .5) / .15)); return [lerp(656, 647, m), lerp(NMY, 213, m), lerp(1, .43, m)]; };
  if (mv > 0 && mv < 1) for (let j = 6; j >= 1; j--) { const [x, y, sc] = pos(u - j * .015); nameLogo(x, y, sc, .25 * (1 - j / 7)); }
  const [x, y, sc] = pos(u);
  nameLogo(x, y, sc, 1, mv > 0 ? null : u);
}, { punch: false, nocut: true, push: 0 });

function brandCard(u, nameT0, subT0) {
  bg('#0a0208');
  glow(W2, H2 + 20, 660, 290, '#ff1f48', 1.1); glow(W2, H2, 900, 430, '#b0003a', .55); glow(W2, H2, 280, 90, '#ff6a80', .45);
  sparks(u, 80, 4, [0, 0, SW, SH], '#ff6a85', 16, 2.2, .9);
  const lq = E.expo(clamp((u - .02) / .12));
  laser(-20, 440, lerp(-20, SW + 20, lq), lerp(440, 282, lq), .85);
  T(BRAND, { f: 'brandi', s: 205, c: 'rgba(0,0,0,0)', hollow: true, stroke: 3, sc: '#ff5a78', x: W2 + 10, y: H2 + 21, drift: .015, a: .7 });
  T(BRAND, { f: 'brandi', s: 200, c: COL.white, y: H2 + 15, k: 'slam', d: .16, drift: .015, glow: ['rgba(255,40,80,.95)', 34, 1] });
  T(NAME, { f: 'uib', s: NMS() * .43, c: COL.white, x: 647, y: 213, t0: nameT0, k: nameT0 ? 'rise' : 'none', d: .3, drift: .01 });
  T('✳ Claude Motion', { f: 'ui', s: 46, c: COL.white, y: 505, t0: subT0, k: 'rise', d: .2, a: .92, drift: .01 });
}
S(18.20, 'CLAUDE title', (u, d) => {
  brandCard(u, 0, .92); if (u < .1) post.hblur((.1 - u) * 1400);
  if (u > d - .07) { const q = (u - (d - .07)) / .07; post.zoomblur(.9 * q, W2, H2); post.flash('#ffe6ea', .6 * q * q); }
}, { push: .04, punch: false });

function chatCard(x, y, u) {
  X.save(); X.translate(x, y);
  X.shadowColor = 'rgba(0,0,0,.55)'; X.shadowBlur = 40; rr(-200, -120, 400, 240, 16, '#f7f7fa'); X.shadowBlur = 0;
  X.font = FS.ui(17); X.fillStyle = '#2a2a30'; X.textAlign = 'center'; X.fillText('Claude', 0, -88); X.textAlign = 'left';
  X.font = FS.ui4(14); X.fillStyle = '#8a8a92'; X.fillText('What are we making today?', -176, -52);
  rr(-180, -30, 360, 125, 12, '#ffffff', '#e0e0e6', 1.5);
  const msg = 'a 15-second cinematic animation', n = Math.floor(clamp(u / .6) * msg.length), s = msg.slice(0, n);
  X.font = FS.mono(17); X.fillStyle = '#1c1c22'; X.fillText(s.slice(0, 18), -162, 2); X.fillText(s.slice(18), -162, 28);
  circ(158, 72, 14, '#e83048');
  X.restore();
}
const YTL = { w: 1160, x: 70, y1: 282, c1: 160, y2: 457, c2: 154 };
function ytLine(str, w, capH) { const s0 = 100, sy = capH / cap('heavy', s0); const s = fitS(str, 'heavy', w); return { s, sy: capH / cap('heavy', s) }; }
function glitchWord(word, x, y, o, q, seed) {
  if (q <= 0) return;
  const txt = q < 1 ? scramble(' '.repeat(word.length), word, Math.min(1, q * 1.15), seed) : word;
  const draw = () => gl(txt, Object.assign({}, o, { x, y, al: 'l' }));
  if (q < 1) { fxSlices(() => fx(draw, { dx: 70 * (1 - q), n: 8 }), step(GT, 30) * 13 + seed, .5, 40 * (1 - q)); }
  else draw();
}
function paperFace(u) {
  paperBg(); line(-20, 440, SW + 20, 300, COL.red, 4, .9);
  const L1 = ytLine('YOU TELL', YTL.w, YTL.c1), L2 = ytLine('CLAUDE', 1145, YTL.c2);
  const yW = tw('YOU', 'heavy', L1.s), tX = YTL.x + tw('YOU ', 'heavy', L1.s);
  const bigS = fitS('YOU', 'heavy', 1240), bigSy = 290 / cap('heavy', bigS);
  const mq = E.io(clamp((u - .22) / .13)), ent = E.o3(clamp((u - .1) / .1));
  const yo = tt => { const m = E.io(clamp((tt - .22) / .13)), e = E.o3(clamp((tt - .1) / .1)); return [lerp(20, YTL.x, m), lerp(375, YTL.y1, m), lerp(bigS * (1.25 - .25 * e), L1.s, m), lerp(bigSy, L1.sy, m)]; };
  const out = clamp((u - .75) / .07);
  if (u > .1) {
    const [x, y, s, sy] = yo(u), v = dpf(tt => yo(tt)[0], u), wv = Math.abs(v) + 160 * (1 - ent);
    const d1 = () => gl('YOU', { s, sy, x, y, c: INK, al: 'l', a: (u < .2 ? ent : 1) * (1 - out) });
    if (wv > 3) fx(d1, { dx: wv, n: 10 }); else d1();
  }
  if (u > .37) [...'TELL'].forEach((c, i) => { const q = clamp((u - .37 - i * .028) / .06); if (q > 0) glitchWord(c, tX + tw('TELL'.slice(0, i), 'heavy', L1.s), YTL.y1, { s: L1.s, sy: L1.sy, c: INK, a: 1 - out }, q, 30 + i); });
  if (u > .55) {
    const q = clamp((u - .55) / .13), cz = 1 + .06 * E.io(clamp((u - .75) / .1));
    X.save(); X.translate(W2, YTL.y2); X.scale(cz, cz); X.translate(-W2, -YTL.y2);
    glitchWord('CLAUDE', 67, YTL.y2, { s: L2.s, sy: L2.sy, c: INK }, q, 50);
    X.restore();
  }
}
const CHC = { x: 688, y: 152, w: 534, h: 397 };
function chatFace(u) {
  const { w, h } = CHC;
  rr(0, 0, w, h, 18, '#f5f5f8');
  const hq = clamp((u - 1.15) / .1);
  X.save(); X.globalAlpha *= 1 - hq; X.font = '800 22px Inter'; X.fillStyle = '#26262c'; X.letterSpacing = '2px'; X.fillText('CLAUDE', 26, 36); X.restore();
  X.save(); X.globalAlpha *= hq;
  X.save(); X.translate(36, 34); X.strokeStyle = '#e0503a'; X.lineWidth = 3; X.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; X.beginPath(); X.moveTo(Math.cos(a) * 3, Math.sin(a) * 3); X.lineTo(Math.cos(a) * 10, Math.sin(a) * 10); X.stroke(); } X.restore();
  X.font = '700 21px Inter'; X.fillStyle = '#26262c'; X.fillText('Claude', 56, 36);
  circ(60, 52, 3.5, '#3cbf6a'); X.font = '500 13px Inter'; X.fillStyle = '#8a8a94'; X.fillText('Online', 68, 57);
  for (let i = 0; i < 3; i++) circ(w - 40 + i * 9, 32, 2.2, '#9a9aa4');
  X.font = '500 17px Inter'; X.fillStyle = '#8a8a94'; X.fillText('What are we making today?', 28, 104);
  X.restore();
  const send = clamp((u - 1.75) / .13), ib = { x: 20, y: h - 186, w: w - 40, h: 170 };
  rr(ib.x, ib.y, ib.w, ib.h, 14, '#ffffff', '#e2e2e8', 1.5);
  const msg = 'a 15-second cinematic animation…', n = Math.floor(clamp((u - 1.18) / .5) * msg.length), str = msg.slice(0, n);
  const lines = []; { let cur = ''; for (const wd of str.split(' ')) { if ((cur + ' ' + wd).trim().length > 11 && cur) { lines.push(cur); cur = wd; } else cur = (cur ? cur + ' ' : '') + wd; } if (cur) lines.push(cur); }
  if (send < 1) {
    X.save(); X.globalAlpha *= 1 - send; X.font = '500 30px "JetBrains Mono"'; X.fillStyle = '#1c1c22';
    lines.forEach((l, i) => X.fillText(l, ib.x + 22, ib.y + 46 + i * 46 - 60 * send));
    if (n > 0 && n < msg.length && step(u, 4) % 2 === 0) { const l = lines[lines.length - 1] || ''; X.fillRect(ib.x + 26 + X.measureText(l).width, ib.y + 20 + (lines.length - 1) * 46, 3, 34); }
    X.restore();
  }
  if (send > 0) {
    const bq = E.o3(send), bw = 230, bh = 118, bx = w / 2 - bw / 2 + 40, by = lerp(ib.y + 10, 128, bq);
    X.save(); X.globalAlpha *= bq; rr(bx, by, bw, bh, 12, '#1b1b22');
    X.font = '600 21px "JetBrains Mono"'; X.fillStyle = '#f4f4f8'; ['a 15-second', 'cinematic', 'animation…'].forEach((l, i) => X.fillText(l, bx + 18, by + 34 + i * 30)); X.restore();
  }
  circ(ib.x + ib.w - 32, ib.y + ib.h - 32, 17, '#e8324a');
  X.save(); X.strokeStyle = '#fff'; X.lineWidth = 3; X.lineCap = 'round'; const sx = ib.x + ib.w - 32, sy = ib.y + ib.h - 32;
  X.beginPath(); X.moveTo(sx, sy + 7); X.lineTo(sx, sy - 7); X.moveTo(sx - 6, sy - 1); X.lineTo(sx, sy - 7); X.lineTo(sx + 6, sy - 1); X.stroke(); X.restore();
}
const WYL = [{ str: 'WHAT YOU', c: 122, y: 229 }, { str: 'WANT', c: 137, y: 374 }, { str: 'TO SEE', c: 116, y: 522 }];
function wyLine(i) { const L = WYL[i], s = L.c / cap('heavy', 1) , sx = 610 / tw(L.str, 'heavy', s); return { s, sx, y: L.y }; }
function wyWord(i, word, off, q, c, seed) {
  const L = wyLine(i), x = 46 + tw(off, 'heavy', L.s) * L.sx;
  glitchWord(word, x, L.y, { s: L.s, sx: L.sx, c, glow: c === WH ? null : ['rgba(255,40,70,.5)', 18] }, q, seed);
}
S(20.25, 'YOU TELL CLAUDE', (u, d) => {
  const cq = E.io(clamp((u - .86) / .22)), slide = u > 1.88 ? Math.pow(clamp((u - 1.88) / .3), 1.8) : 0, sdx = -1700 * slide;
  if (u < .86) {
    paperFace(u);
    if (u < .06) post.flash('#ffdfe4', .9 * (1 - u / .06));
    if (u > .82) post.hblur(200 * (u - .82) / .04);
    return;
  }
  bg('#0a090c'); dots(.05);
  const rx = lerp(0, CHC.x, cq), ry = lerp(0, CHC.y, cq), rw = lerp(SW, CHC.w, cq), rh = lerp(SH, CHC.h, cq);
  const world = () => {
    X.translate(sdx, 0);
    const words = [[0, 'WHAT', '', .95, WH, 61], [0, 'YOU', 'WHAT ', 1.13, WH, 62], [1, 'WANT', '', 1.22, WH, 63], [2, 'TO', '', 1.37, WH, 64], [2, 'SEE', 'TO ', 1.47, HOT, 65]];
    words.forEach(([i, w, off, t0, c, sd]) => wyWord(i, w, off, clamp((u - t0) / .14), c, sd));
    const PL = layer('ytPaper', SW, SH, () => paperFace(.86));
    const CL = layer('chatF', CHC.w, CHC.h, () => chatFace(u));
    X.save(); X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 40 * cq; rr(rx, ry, rw, rh, 18 * cq, '#f5f5f8'); X.restore();
    X.save(); X.beginPath(); X.roundRect(rx, ry, rw, rh, 18 * cq); X.clip();
    if (cq < 1) { X.globalAlpha = 1 - clamp((cq - .5) / .5); X.drawImage(PL, rx, ry, rw, rh); X.globalAlpha = 1; }
    if (cq > .5) { X.globalAlpha = clamp((cq - .5) / .5); X.drawImage(CL, rx, ry, rw, rh); X.globalAlpha = 1; }
    X.restore();
    if (u > 1.74) { const f = clamp((u - 1.74) / .1); glow(CHC.x + CHC.w - 54, CHC.y + CHC.h - 52, 40 + 120 * f, 40 + 90 * f, '#ff2a4a', 1.2 * f); }
  };
  const vr = dpf(tt => lerp(0, CHC.x, E.io(clamp((tt - .86) / .22))), u), vs = dpf(tt => tt > 1.88 ? -1700 * Math.pow(clamp((tt - 1.88) / .3), 1.8) : 0, u);
  const mv = Math.abs(vr) * .8 + Math.abs(vs) * 1.1;
  if (mv > 3) fx(world, { dx: -mv, n: cq < .7 ? 5 : 12 }); else { X.save(); world(); X.restore(); }
  if (u > 1.9) {
    const dx = lerp(CHC.x + CHC.w - 54, 738, E.o3(clamp((u - 1.9) / .25))), dy = lerp(CHC.y + CHC.h - 52, 300, E.o3(clamp((u - 1.9) / .25)));
    glow(dx, dy, 70, 70, '#ff2a4a', 1.4); circ(dx, dy, 4, '#ffe8ec');
    const lw = clamp((u - 2.05) / .1); if (lw > 0) { glow(dx / 2, dy, dx / 2, 6, '#ff1f45', .8 * lw); line(0, dy, dx, dy, '#ff6a80', 2.4, lw); }
  }
}, { punch: false, push: 0 });

const KS = (K, u) => { if (u <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (u <= K[i][0]) { const f = (u - K[i - 1][0]) / (K[i][0] - K[i - 1][0]), e = f * f * (3 - 2 * f); return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * e; } return K[K.length - 1][1]; };
const PLW = 1174, PLH = 290, SFW = 200, SF0 = PLW + 40;
const PCK = [[.167, 1], [.433, .935], [.5, .896], [.633, .83], [.833, .86], [.9, .8], [1.1, .525]];
const PCXK = [[.167, 67], [.433, 92], [.5, 125], [.633, 70], [.833, -40], [.9, -150], [1.1, 20 - (SF0 + 200) * .525]];
const PCYK = [[.167, 389], [.433, 373], [.5, 368], [.633, 375], [.833, 360], [1.1, 280]];
function pillFill(u) {
  const c = KS([[.2, 0], [.3, 1], [.367, 2], [.433, 3]], u);
  const P = [['#ffffff', '#ffe9ee'], ['#ffe6b0', '#ffb07a'], ['#ff9a6e', '#ff6a5a'], ['#f2474c', '#ef3c48']], i = Math.min(2, Math.floor(c)), f = c - i;
  const mix = (a, b) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); return `rgb(${[16, 8, 0].map(s => Math.round(((A >> s) & 255) * (1 - f) + ((B >> s) & 255) * f)).join(',')})`; };
  return [mix(P[i][0], P[i + 1][0]), mix(P[i][1], P[i + 1][1])];
}
function stripWorld(u, t) {
  const top = -PLH * .35, fh = PLH * .7;
  X.save();
  rect(SF0 - 20, top - 22, 40 * SFW, 22, '#d9d9df'); rect(SF0 - 20, top + fh, 40 * SFW, 22, '#d9d9df');
  for (let x = SF0 - 10; x < SF0 + 40 * SFW; x += 34) { rect(x, top - 15, 16, 8, '#2a2a30'); rect(x, top + fh + 7, 16, 8, '#2a2a30'); }
  for (let i = 0; i < 40; i++) {
    const x = SF0 + i * SFW; rect(x, top, SFW - 16, fh, '#f2f2f5');
    const cx = x + (SFW - 16) / 2, ph = (i * .7 + t * 1.5) % 3;
    X.save(); X.translate(cx, 0); X.rotate((ph < 1 ? 45 : ph < 2 ? 0 : 20) * Math.PI / 180); X.fillStyle = '#e8283c';
    if (ph >= 1 && ph < 2) { X.beginPath(); X.arc(0, 0, 34, 0, 7); X.fill(); } else { X.beginPath(); X.roundRect(-30, -30, 60, 60, ph < 1 ? 4 : 14); X.fill(); }
    X.restore();
  }
  X.restore();
}
function pillWorld(u) {
  const [f0, f1] = pillFill(u), glq = clamp((u - .05) / .1);
  X.save();
  X.shadowColor = 'rgba(255,40,70,.95)'; X.shadowBlur = 70 * glq * R.res;
  rr(0, -PLH / 2, PLW, PLH, PLH / 2, null, '#ff2a40', 24); X.shadowBlur = 0; X.restore();
  const g = X.createLinearGradient(0, -PLH / 2, 0, PLH / 2); g.addColorStop(0, f0); g.addColorStop(1, f1);
  rr(0, -PLH / 2, PLW, PLH, PLH / 2, g);
  rr(-6, -PLH / 2 - 6, PLW + 12, PLH + 12, PLH / 2 + 6, null, '#ff3a50', 10);
  rr(-34, -PLH / 2 - 34, PLW + 68, PLH + 68, PLH / 2 + 34, null, 'rgba(255,80,100,.55)', 3);
  const tq = clamp((u - .07) / .08), s = fitS(BRAND, 'brandi', 900);
  const draw = () => gl(BRAND, { f: 'brandi', s, x: PLW / 2, y: 0, c: '#2a0810', a: tq });
  if (u > .767 && u < .833) fxSlices(draw, step(u, 30) * 5 + 2, .5, 30); else draw();
}
const LN1 = { x: 91, y: 403, cap: 45, w: 504 }, LN2 = { x: 91, y: 468, cap: 47 };
const BIG = { x: 88, y: 602, cap: 168 };
function wordBig(word, t0, t1, slot, c, u, seed) {
  if (u < t0) return;
  const q = clamp((u - t0) / .1), m = E.io(clamp((u - t1) / .07));
  const sB = BIG.cap / cap('heavy', 1), sL = slot.cap / cap('heavy', 1);
  const x = lerp(BIG.x, slot.x, m), y = lerp(BIG.y, slot.y, m), s = lerp(sB, sL, m);
  const v = dpf(tt => lerp(BIG.x, slot.x, E.io(clamp((tt - t1) / .07))), u);
  const o = { s, c, glow: c === WH ? null : ['rgba(255,40,70,.5)', 16] };
  if (Math.abs(v) > 3 && q >= 1) fx(() => gl(word, Object.assign({ x, y, al: 'l' }, o)), { dx: v * 1.3, n: 10 });
  else glitchWord(word, x, y, o, q, seed);
}
function playerUI(u, t) {
  const x0 = 636, y0 = 88, w = 624, h = 414;
  rr(x0, y0, w, h, 14, '#141418', 'rgba(255,255,255,.22)', 2);
  rr(x0 + 7, y0 + 7, w - 14, 345, 8, '#f1f1f3');
  const cx = x0 + w / 2, cy = y0 + 180;
  X.save(); X.beginPath(); X.roundRect(x0 + 7, y0 + 7, w - 14, 345, 8); X.clip();
  if (u < 1.7) { X.fillStyle = '#e8283c'; X.beginPath(); X.moveTo(cx - 26, cy - 34); X.lineTo(cx + 36, cy); X.lineTo(cx - 26, cy + 34); X.closePath(); X.fill(); }
  else {
    const m = clamp((u - 1.7) / .07), sq = KS([[1.9, 0], [2.0, 1], [2.85, 1], [2.95, 0]], u), rot = KS([[2.03, 0], [2.3, 35], [2.5, 20], [2.7, -10], [2.9, 0]], u);
    const sz = lerp(60, 112, m), rad = lerp(sz / 2, 18, sq);
    if (u > 2.08 && u < 2.9) for (let k = 1; k <= 3; k++) { X.save(); X.translate(cx, cy); X.rotate((rot - k * 9) * Math.PI / 180); X.strokeStyle = 'rgba(232,40,60,.4)'; X.lineWidth = 1.3; X.beginPath(); X.roundRect(-sz / 2 - 8 * k, -sz / 2 - 8 * k, sz + 16 * k, sz + 16 * k, rad + 6 * k); X.stroke(); X.restore(); }
    X.save(); X.translate(cx, cy); X.rotate(rot * Math.PI / 180); X.fillStyle = '#e8283c'; X.beginPath(); X.roundRect(-sz / 2, -sz / 2, sz, sz, rad); X.fill(); X.restore();
  }
  X.restore();
  const by = y0 + 379, pr = clamp((u - 1.5) / 6);
  rect(x0 + 20, by - 11, 5, 22, '#f1f1f3'); rect(x0 + 30, by - 11, 5, 22, '#f1f1f3');
  line(x0 + 55, by, x0 + 475, by, '#5a5a62', 3); line(x0 + 55, by, x0 + 55 + 420 * pr, by, '#ff2a40', 3); circ(x0 + 55 + 420 * pr, by, 7, '#f1f1f3');
  const secs = Math.max(0, Math.floor((u - 1.5) * 15));
  X.font = '700 22px "JetBrains Mono"'; X.fillStyle = '#f1f1f3'; X.textAlign = 'right'; X.fillText('00:00:' + String(secs).padStart(2, '0'), x0 + w - 18, by + 8); X.textAlign = 'left';
}
S(22.50, 'CLAUDE pill → ANIMATION', (u, d) => {
  bg('#070507'); dots(.04);
  if (u < .1) { const a = 1 - clamp((u - .05) / .05), x = lerp(738, 600, u / .1); glow(x, lerp(300, 330, u / .1), 70, 70, '#ff2a4a', 1.4 * a); line(0, lerp(300, 330, u / .1), x, lerp(300, 330, u / .1), '#ff6a80', 2.4, a); }
  if (u > .9 && u < 3.05) glow(W2, SH + 40, 760, 220, '#ff1f45', .35 * clamp((u - 1.6) / .3));
  const k = KS(PCK, u), ox = KS(PCXK, u) - .02 * Math.max(0, u - 1.1) * 40 / .525 * .525, oy = KS(PCYK, u);
  const world = () => {
    X.translate(ox, oy); X.scale(k, k);
    const pa = clamp((u - .03) / .05);
    if (pa > 0) { X.save(); X.globalAlpha *= pa; pillWorld(u); X.restore(); }
    if (u > .45) { X.save(); X.globalAlpha *= clamp((u - .45) / .05); stripWorld(u, u); X.restore(); }
  };
  const v = dpf(tt => KS(PCXK, tt), u), vz = dpf(tt => KS(PCK, tt), u) * 900;
  if (Math.abs(v) + Math.abs(vz) > 4) fx(world, { dx: v * 1.2 + vz, n: 12 }); else { X.save(); world(); X.restore(); }
  if (u > .05 && u < .12) post.flash('#ffd0d8', .55 * (1 - (u - .05) / .07));
  if (u > .567 && u < 1.0) {
    const q = clamp((u - .567) / .1), m = E.io(clamp((u - .87) / .17)), s = lerp(BIG.cap, LN1.cap, m) / cap('heavy', 1);
    const x = lerp(70, LN1.x, m), y = lerp(BIG.y, LN1.y, m);
    if (u < 1.0) glitchWord('TURNS', x, y, { s, c: WH }, q, 71);
  }
  if (u >= 1.0) gl('TURNS', { s: LN1.cap / cap('heavy', 1), x: LN1.x, y: LN1.y, c: WH, al: 'l' });
  const sL1 = LN1.cap / cap('heavy', 1), sL2 = LN2.cap / cap('heavy', 1);
  wordBig('THAT', 1.03, 1.17, { x: LN1.x + tw('TURNS ', 'heavy', sL1), y: LN1.y, cap: LN1.cap }, WH, u, 72);
  wordBig('INTO', 1.17, 1.37, { x: LN2.x, y: LN2.y, cap: LN2.cap }, WH, u, 73);
  wordBig('THE', 1.5, 1.7, { x: LN2.x + tw('INTO ', 'heavy', sL2), y: LN2.y, cap: LN2.cap }, HOT, u, 74);
  if (u > 1.77) {
    const sA = fitS('ANIMATION', 'heavy', 1158), syA = 175 / cap('heavy', sA), L = lettersAt('ANIMATION', 'heavy', sA, 0, 671);
    [...'ANIMATION'].forEach((ch, i) => {
      const q = clamp((u - 1.77 - i * .035) / .09);
      if (q <= 0) return;
      const o = { s: sA, sy: syA, c: '#f4f1f4', glow: ['rgba(255,30,60,.55)', 20] };
      if (q < 1) fx(() => gl(q < .5 ? GLY[Math.floor(rng(i * 7 + step(GT, 30))() * GLY.length)] : ch, Object.assign({ x: L[i][0] + 60 * (1 - q), y: 585 }, o)), { dx: 90 * (1 - q), n: 8 });
      else gl(ch, Object.assign({ x: L[i][0], y: 585 }, o));
    });
  }
  if (u > 1.3) {
    const q = clamp((u - 1.3) / .1);
    const pl = () => playerUI(u, u);
    if (q < 1) fxSlices(() => fx(pl, { dx: 120 * (1 - q), n: 8 }), step(GT, 30) * 3 + 9, .5, 50 * (1 - q)); else pl();
  }
  if (u > 3.03) { const q = clamp((u - 3.03) / .2); post.zoomblur(.25 * q, W2, H2); post.vblur(40 + 420 * q); if (q > .5) post.flash('#000000', (q - .5) * 2); }
}, { punch: false, nocut: true, push: 0 });

S(25.75, 'streak 2', (u, d) => {
  bg('#050304');
  const a = 1 - clamp((u - .15) / .1);
  glow(W2, 260, 760, 70, '#b0102a', .7 * a); rect(0, 200, SW, 18, '#5a0a16', .8 * a); rect(0, 290, SW, 10, '#7a0e1e', .6 * a);
  if (u > .1 && u < .2) { const R0 = rng(step(u, 30) + 3); for (let i = 0; i < 6; i++) rect(60 + R0() * 500, 420 + R0() * 120, 20 + R0() * 60, 30 + R0() * 50, '#f0f0f3', .8); }
  post.hblur(60);
}, { nocut: true, punch: false, push: 0 });

function promptBox(u, s) {
  X.save(); X.translate(W2, H2 + 15); X.scale(s, s);
  const w = 960, h = 250;
  X.shadowColor = 'rgba(80,100,255,.45)'; X.shadowBlur = 60;
  const g = X.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#5c6ab4'); g.addColorStop(1, '#3a4384');
  rr(-w / 2, -h / 2, w, h, 30, g); X.shadowBlur = 0;
  rr(-w / 2, -h / 2, w, h, 30, null, 'rgba(190,200,255,.8)', 2.5);
  const gl = X.createLinearGradient(0, -h / 2, 0, 0); gl.addColorStop(0, 'rgba(255,255,255,.18)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
  rr(-w / 2 + 2, -h / 2 + 2, w - 4, h / 2, 28, gl);
  const msg = 'Create a 15-second cinematic animation.';
  const n = Math.floor(clamp(u / 2.6) * msg.length), str = msg.slice(0, n);
  X.font = FS.mono(52); const sp = X.measureText(' ').width;
  let x = -w / 2 + 50, y = -30;
  const words = str.split(' ');
  words.forEach((wd, i) => {
    const ww = X.measureText(wd).width;
    if (x + ww > w / 2 - 140) { x = -w / 2 + 50; y += 80; }
    if (/^(15|cin|ani)/.test(wd) && wd.length > 1) {
      X.save(); X.shadowColor = 'rgba(255,40,70,.8)'; X.shadowBlur = 20; rr(x - 6, y - 40, ww + 12, 56, 6, '#e8283f'); X.restore();
    }
    X.fillStyle = '#f5f6ff'; X.fillText(wd, x, y);
    x += ww + sp;
  });
  if (n < msg.length && Math.floor(u * 4) % 2 === 0) rect(x - sp + 4, y - 40, 5, 54, '#ffffff');
  rr(w / 2 - 110, h / 2 - 90, 70, 60, 12, null, '#dfe4ff', 3);
  line(w / 2 - 58, h / 2 - 74, w / 2 - 58, h / 2 - 50, '#dfe4ff', 3); line(w / 2 - 58, h / 2 - 50, w / 2 - 88, h / 2 - 50, '#dfe4ff', 3);
  X.restore();
}
function aynBg(t) {
  bg('#09070a'); dots(.2, '#ffffff', 22);
  glow(W2, 560, 720, 230, '#c8102e', .45); bokeh(t, 12, 21, '#ff3a55', .55);
}
S(26.00, 'ALL YOU NEED IS TO WRITE', (u, d) => {
  aynBg(u);
  const sH = 120 / cap('heavy', 1);
  const p2 = E.io(clamp((u - .2) / .12)), p3 = E.io(clamp((u - .47) / .14));
  const w1 = tw('ALL YOU', 'heavy', sH), wAll = tw('ALL YOU NEED', 'heavy', sH);
  const sx = lerp(lerp(900 * 1.09 / w1, 1190 / wAll, p2), 1174 / wAll, p3), cp = lerp(lerp(110, 120, p2), 107, p3) / 120;
  const lx = lerp(lerp(64, 49, p2), 46, p3), ly = lerp(lerp(380, 336, p2), 190, p3);
  const ex = clamp((u - 1.27) / .13);
  const scene = () => {
    const o = { s: sH * cp, sx, c: WH };
    glitchWord('ALL YOU', lx, ly, o, clamp(u / .08), 81);
    if (u > .26) glitchWord('NEED', lx + tw('ALL YOU ', 'heavy', sH * cp) * sx, ly, o, clamp((u - .26) / .1), 82);
    const sp = lerp(.85, 1, p3), isx = lerp(708, 824, p3), isy = lerp(442, 305, p3), str = u > .55 ? 'IS TO' : 'IS';
    if (u > .4) gl(str, { f: 'light', s: 88 * sp, tr: 28 * sp, x: isx, y: isy + 0, c: WH, a: clamp((u - .4) / .04) });
    if (u > .63) {
      const sW = fitS('WRITE:', 'heavy', 1075), syW = 275 / cap('heavy', sW), L = lettersAt('WRITE:', 'heavy', sW, 0, 45 + 537);
      const cq = clamp((u - .9) / .3), g = X.createLinearGradient(46, 0, 1196, 0);
      g.addColorStop(0, cq < .2 ? '#ffffff' : `rgb(255,${Math.round(lerp(255, 96, cq))},${Math.round(lerp(255, 66, cq))})`);
      g.addColorStop(1, `rgb(255,${Math.round(lerp(255, 80, cq * cq))},${Math.round(lerp(255, 96, cq * cq))})`);
      [...'WRITE:'].forEach((ch, i) => {
        const q = clamp((u - .63 - i * .028) / .08);
        if (q <= 0) return;
        const o2 = { s: sW, sy: syW, c: g, glow: cq > 0 ? ['rgba(255,50,60,.55)', 22 * cq] : null };
        if (q < 1) fxSlices(() => fx(() => gl(q < .5 ? GLY[Math.floor(rng(i * 11 + step(GT, 30))() * GLY.length)] : ch, Object.assign({ x: L[i][0] + 50 * (1 - q), y: 519 }, o2)), { dx: 80 * (1 - q), n: 8 }), step(GT, 30) + i * 5, .5, 30 * (1 - q));
        else gl(ch, Object.assign({ x: L[i][0], y: 519 }, o2));
      });
      if (u > .63 && u < .8) { const a = 1 - clamp((u - .72) / .08); laser(-20, 528, SW + 20, 522, .8 * a); }
      if (u > .8) { rect(1150, 365, 12, 305, '#f4f1f4'); line(1162, 519, SW, 517, 'rgba(255,220,225,.55)', 1.5); }
    }
  };
  if (ex > 0) fx(scene, { dx: 900 * ex * ex, n: 14, c: 0 }); else scene();
  if (ex > .4) post.slices(step(u, 30) * 3 + 1, 6, 120 * ex);
  if (ex > .2) { const r = rng(step(u, 30) * 7 + 3); for (let k = 0; k < 16; k++) { const y = 380 + r() * 280, h = 8 + r() * 26; rect(0, y, 200 + r() * 1000 * ex, h, `rgba(${200 + r() * 55 | 0},${20 + r() * 40 | 0},${40 + r() * 30 | 0},${.5 + r() * .4})`); } }
}, { punch: false, push: 0 });

const PBK = [[27.40, 640, 300, 1100], [27.533, 113 + 593, 373, 1187], [27.667, 150 + 480, 381, 960], [27.8, 140 + 506, 373, 1013], [28.0, 177 + 575, 389, 1150], [28.2, 213 + 630, 402, 1260], [28.8, 213 + 630, 402, 1260], [28.95, 143 + 650, 373, 1300], [29.13, 640, 366, 1050], [29.2, 143 + 496, 366, 992], [29.67, 92 + 529, 360, 1058], [29.8, 46 + 572, 343, 1144], [29.93, 27 + 583, 343, 1166], [30.067, 15 + 588, 343, 1175], [30.2, 9 + 550, 343, 1100], [30.333, 12 + 458, 360, 915]];
const pbk = (t, j) => KS(PBK.map(r => [r[0], r[j]]), t);
const TYK = [[27.73, 0], [27.8, 2], [27.867, 4], [27.933, 6], [28.0, 8], [28.33, 8], [28.4, 11], [28.53, 13], [28.6, 16], [28.8, 18], [29.1, 18], [29.2, 22], [29.4, 24], [29.53, 26], [29.67, 28], [29.8, 31], [29.93, 34], [30.07, 36], [30.2, 38]];
function promptGlass(t) {
  const w = 960, h = 274;
  X.save(); X.shadowColor = 'rgba(255,60,90,.35)'; X.shadowBlur = 50 * R.res;
  const g = X.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, 'rgba(124,126,178,.86)'); g.addColorStop(.6, 'rgba(92,96,152,.86)'); g.addColorStop(1, 'rgba(66,70,122,.9)');
  rr(-w / 2, -h / 2, w, h, 22, g); X.restore();
  rr(-w / 2, -h / 2, w, h, 22, null, 'rgba(225,228,255,.75)', 2.5);
  const gl2 = X.createLinearGradient(0, -h / 2, 0, 0); gl2.addColorStop(0, 'rgba(255,255,255,.16)'); gl2.addColorStop(1, 'rgba(255,255,255,0)');
  rr(-w / 2 + 2, -h / 2 + 2, w - 4, h / 2, 20, gl2);
  glow(-120, 0, 420, 150, '#e0102a', .26); glow(-w / 2 + 190, -20, 110, 80, '#ff2a40', .32);
  const msg = 'Create a 15-second cinematic animation', n = Math.floor(KEY(TYK, t)), str = msg.slice(0, n);
  X.font = FS.mono(50); const sp = X.measureText(' ').width;
  let x = -w / 2 + 50, y = -h / 2 + 92;
  str.split(' ').forEach(wd => {
    const ww = X.measureText(wd).width;
    if (x + ww > w / 2 - 150) { x = -w / 2 + 50; y += 78; }
    if (/^(15|cin|ani)/.test(wd) && wd.length > 1) rr(x - 6, y - 42, ww + 12, 56, 6, '#ff2f48');
    X.fillStyle = /^(15|cin|ani)/.test(wd) ? '#ffe4e8' : '#f6f6ff'; X.fillText(wd, x, y);
    x += ww + sp;
  });
  if (t > 27.53 && step(t, 4) % 2 === 0) rect(x - sp + 4, y - 42, 5, 56, '#ff3a50');
  const ex = w / 2 - 74, ey = h / 2 - 62;
  const red = clamp((t - 30.3) / .08);
  if (red > 0) glow(ex, ey, 90, 80, '#ff2a4a', .9 * red);
  rr(ex - 32, ey - 28, 64, 56, 12, red > 0 ? `rgba(255,${Math.round(lerp(255, 50, red))},${Math.round(lerp(255, 72, red))},${lerp(.12, .95, red)})` : 'rgba(255,255,255,.12)', '#e4e6ff', 2.5);
  line(ex + 12, ey - 12, ex + 12, ey + 8, '#f4f4ff', 3.5); line(ex + 12, ey + 8, ex - 12, ey + 8, '#f4f4ff', 3.5); line(ex - 12, ey + 8, ex - 4, ey + 1, '#f4f4ff', 3.5); line(ex - 12, ey + 8, ex - 4, ey + 15, '#f4f4ff', 3.5);
  if (t > 29.1 && t < 30.2) { const a = clamp((t - 29.1) / .04) * (1 - clamp((t - 30.1) / .1)); line(-w / 2 - 2000, -h / 2 + 92 + 78 - 14, w / 2 + 2000, -h / 2 + 92 + 78 - 14, 'rgba(255,235,240,.7)', 2, a); }
  return [ex, ey];
}
S(27.40, 'prompt typing', (u, d) => {
  const t = 27.40 + u;
  bg('#0b0910'); dots(.2, '#ffffff', 22);
  glow(200, 140, 240, 200, '#ff1f45', .35); glow(SW - 200, SH - 120, 320, 200, '#ff1f45', .3); bokeh(u, 10, 33, '#ff3a55', .7);
  if (t > 29.1) { const a = clamp((t - 29.1) / .05); for (const ly of [120, 630]) { glow(W2, ly, 700, 8, '#ff1f45', .7 * a); line(0, ly, SW, ly, '#ff4a62', 2, a); } }
  const cx = pbk(t, 1), cy = pbk(t, 2), s = pbk(t, 3) / 960;
  const vx = dpf(tt => pbk(tt, 1), t), vs = dpf(tt => pbk(tt, 3), t);
  const zin = t > 30.33 ? Math.pow(clamp((t - 30.33) / .42), 2.2) : 0;
  const box = () => {
    X.translate(cx, cy); X.scale(s, s);
    if (t < 27.53) { const q = clamp((t - 27.40) / .13); X.globalAlpha *= q; X.transform(1, 0, -.25 * (1 - q), 1, 0, 0); }
    if (zin > 0) { const ex = 480 - 74, ey = 137 - 62; X.translate(ex, ey); X.scale(1 + 5 * zin, 1 + 5 * zin); X.translate(-ex, -ey); }
    promptGlass(t);
  };
  if (Math.abs(vx) + Math.abs(vs) > 6) fx(box, { dx: vx + vs * .5, n: 10 }); else { X.save(); box(); X.restore(); }
  if (t < 27.47) { const r = rng(step(t, 30) * 5 + 9), f = 1 - clamp((t - 27.40) / .07); for (let k = 0; k < 10; k++) rect(0, 520 + r() * 150, 150 + r() * 450 * f, 10 + r() * 22, `rgba(220,${30 + r() * 30 | 0},50,${.75 * f})`); for (let k = 0; k < 9; k++) rect(210 + k * 50, 300 + k * 4, 8, 120 - k * 4, `rgba(240,236,245,${.8 * f})`); }
  if (t < 27.53) { const q = clamp((t - 27.40) / .13); laser(-20, 250, lerp(100, 900, q), lerp(260, 420, q), .8 * (1 - q)); }
  if (t > 30.33) {
    const q = clamp((t - 30.33) / .42), bx = cx + (480 - 74) * s, by = cy + (137 - 62) * s;
    for (let k = 0; k < 6; k++) { X.save(); X.globalAlpha = .55 * (1 - q); X.strokeStyle = '#ffd0d8'; X.lineWidth = 1.5; X.beginPath(); X.arc(bx, by, (40 + k * 16 + q * 260) * (1 + 5 * zin), 0, 7); X.stroke(); X.restore(); }
    if (q > .6) { const a = (q - .6) * 2.5; for (let k = 0; k < 7; k++) line(SW - 60 - k * 22, 0, SW - 60 - k * 22, SH, 'rgba(255,230,235,.6)', 1.5, a * (1 - k / 7)); }
    rays(bx, by, q, 90, 5, 60 + 200 * q, 1400, '#ffe0e4', 1.6, .8 * clamp(q * 3));
    glow(bx, by, 80 + 900 * q * q, 80 + 700 * q * q, '#ff2a4a', 1.2 * q);
    if (q > .8) post.flash('#f0343e', (q - .8) * 5);
  }
}, { push: 0, punch: false });

const KC = (K, t, j) => KS(K.map(r => [r[0], r[j]]), t);
function gW(str, f, w, ch, o = {}) {
  const tr = o.tr || 0, n = [...str].length, s = Math.max(1, (w - tr * (n - 1)) / (tw(str, f, 100) / 100));
  gl(str, Object.assign({}, o, { f, s, sy: ch / cap(f, s) * (o.sy ?? 1) }));
  return s;
}
function lettersW(str, f, w, tr, left) {
  const n = [...str].length, s = Math.max(1, (w - tr * (n - 1)) / (tw(str, f, 100) / 100));
  return [lettersAt(str, f, s, tr, left + w / 2), s];
}
function wK(str, K, t, o = {}) {
  const cx = KC(K, t, 1), cy = KC(K, t, 2), w = KC(K, t, 3), ch = KC(K, t, 4), rot = KC(K, t, 5);
  gW(str, o.f || 'heavy', w, ch, Object.assign({ x: cx, y: cy, rot }, o));
  return [cx, cy, w, ch, rot];
}

const KTX = [[31.55, 62], [31.68, 362], [31.85, 317], [32.0, 139]];
S(30.75, 'KINETIC TYPE', (u, d) => {
  const t = 30.75 + u;
  redBg();
  const gx = KS(KTX, t);
  const ksx = KS([[31.55, 1], [31.68, .76], [31.85, .8], [32.0, .98]], t);
  const ksy = KS([[31.55, 1], [31.68, 1.5], [31.85, 1.7], [32.0, 1.88]], t);
  const ky = KS([[30.8, 381], [31.12, 378], [31.2, 366], [31.3, 320], [31.4, 290], [31.55, 275], [31.68, 275], [31.85, 290], [32.0, 311]], t);
  const ty = KS([[31.27, 519], [31.4, 473], [31.55, 473], [31.68, 503], [31.85, 503], [32.0, 488]], t);
  const [L, s] = lettersW('KINETIC', 'heavy', 1105 * ksx, 22 * ksx, gx), sy = 122 * ksy / cap('heavy', s);
  const A = clamp((31.42 - t) / .25);
  const draw = () => {
    [...'KINETIC'].forEach((ch, i) => {
      const Rr = rng(i * 13 + 5), ph = Rr() * 6.28, r0 = (Rr() - .5) * 2, d0 = (Rr() - .5) * 2;
      const p = E.o3((t - 30.8 - .018 * i) / .16);
      if (p <= 0) return;
      const rot = (1 - p) * r0 * 70 + A * Math.sin(t * 9 + ph) * 10, dy = (1 - p) * d0 * 140 + A * Math.cos(t * 7 + ph) * 18;
      const isx = i === 1 && t > 31.1 && t < 31.36 ? Math.max(.08, Math.abs(Math.cos((t - 31.1) * 12))) : 1;
      const o = { f: 'heavy', s, sx: isx, sy, x: L[i][0] - (1 - p) * 160, y: ky + dy, rot, c: '#0d0306', a: p };
      if (p < 1) fx(() => gl(ch, o), { dx: (1 - p) * 180, n: 8 }); else gl(ch, o);
    });
    if (t > 31.25) {
      const [L2, s2] = lettersW('TYPE.', 'heavy', 790 * ksx, 0, gx), sy2 = 112 * ksy / cap('heavy', s2);
      [...'TYPE.'].forEach((ch, i) => {
        const q = clamp((t - 31.27 - .03 * i - (i === 4 ? .06 : 0)) / .07);
        if (q <= 0) return;
        const o = { f: 'heavy', s: s2, sy: sy2, x: L2[i][0], y: ty + (1 - q) * 40, c: '#0d0306' };
        if (q < 1) fxSlices(() => gl(ch, o), step(t, 30) * 3 + i, .7, 40 * (1 - q)); else gl(ch, o);
      });
    }
  };
  const v = dpf(tt => KS(KTX, tt), t);
  if (Math.abs(v) > 3) fx(draw, { dx: v * 1.6, n: 14 }); else draw();
  if (t > 31.86) post.slices(step(t, 30) * 7 + 2, 8, 60);
}, { push: 0, punch: false });

function shapePts(kind, n) {
  const P = [];
  for (let i = 0; i < n; i++) {
    const f = i / n;
    if (kind === 0) { const a = -Math.PI / 2 + f * 6.2832; P.push([Math.cos(a), Math.sin(a)]); }
    else if (kind === 1) {
      const V = [0, 1, 2].map(k => { const a = -Math.PI / 2 + k * 2.0944; return [Math.cos(a), Math.sin(a)]; });
      const g = f * 3, k = Math.floor(g), r = g - k, A = V[k], B = V[(k + 1) % 3];
      P.push([lerp(A[0], B[0], r), lerp(A[1], B[1], r)]);
    } else {
      const segs = [[[0, -1], [1, -1], 1], [[1, -1], [1, 1], 2], [[1, 1], [-1, 1], 2], [[-1, 1], [-1, -1], 2], [[-1, -1], [0, -1], 1]];
      let g = f * 8;
      for (const [A, B, l] of segs) { if (g <= l) { P.push([lerp(A[0], B[0], g / l), lerp(A[1], B[1], g / l)]); break; } g -= l; }
    }
  }
  return P;
}
const SHP0 = shapePts(0, 96).map(p => [p[0] * 279, p[1] * 279]), SHP1 = shapePts(1, 96).map(p => [p[0] * 315, p[1] * 315]), SHP2 = shapePts(2, 96).map(p => [p[0] * 228, p[1] * 228]);
function polyFill(P, cx, cy, rot, sc, c, a = 1) {
  X.save(); X.globalAlpha *= a; X.translate(cx, cy); X.rotate(rot * Math.PI / 180); X.scale(sc, sc);
  X.beginPath(); P.forEach(([x, y], i) => i ? X.lineTo(x, y) : X.moveTo(x, y)); X.closePath();
  X.fillStyle = c; X.strokeStyle = c; X.lineJoin = 'round'; X.lineWidth = 26; X.fill(); X.stroke(); X.restore();
}
S(32.07, 'MORPHING SHAPES', (u, d) => {
  const t = 32.07 + u;
  bg('#060305');
  const cx = KS([[32.07, 827], [32.22, 827], [32.3, 720], [32.4, 812], [32.5, 836], [32.9, 838]], t), cy = KS([[32.07, 381], [32.3, 407], [32.5, 400], [32.9, 397]], t);
  const m1 = E.io((t - 32.25) / .07), m2 = E.io((t - 32.45) / .08);
  const P = SHP0.map((p, i) => { const a = [lerp(p[0], SHP1[i][0], m1), lerp(p[1], SHP1[i][1], m1)]; return [lerp(a[0], SHP2[i][0], m2), lerp(a[1], SHP2[i][1], m2)]; });
  const rot = KS([[32.32, 0], [32.45, 18], [32.5, 5], [32.57, -5], [32.67, 20], [32.77, 0]], t);
  const sc = .6 + .4 * E.back((t - 32.07) / .12);
  glow(cx, cy, 420, 380, '#ff1838', .55);
  if (t > 32.32 && t < 32.52) for (let k = 3; k >= 1; k--) polyFill(P, cx, cy, rot - k * 7, sc, '#ff2a45', .22);
  X.save(); X.shadowColor = 'rgba(255,40,70,.8)'; X.shadowBlur = 50 * R.res; polyFill(P, cx, cy, rot, sc, '#ff2b46'); X.restore();
  if (t < 32.38) { const a = clamp((t - 32.08) / .04) * (1 - clamp((t - 32.3) / .07)); laser(300, cy, SW + 20, cy, a); glow(cx, cy, 34, 34, '#ffffff', 1.4 * a); }
  const [LM, sM] = lettersW('MORPHING', 'heavy', 1150, 6, 50), syM = 125 / cap('heavy', sM);
  [...'MORPHING'].forEach((ch, i) => {
    const q = clamp((t - 32.03 - .025 * i) / .06);
    if (q <= 0) return;
    const c2 = q < 1 ? GLY[Math.floor(rng(i * 7 + step(t, 30))() * GLY.length)] : ch;
    const o = { f: 'heavy', s: sM, sy: syM, x: LM[i][0], y: 270, c: '#f6f2f4', a: q < 1 ? .8 : 1 };
    if (q < 1) fxSlices(() => gl(c2, o), step(t, 30) + i * 3, .6, 50); else gl(ch, o);
  });
  if (t > 32.4) {
    const q = clamp((t - 32.4) / .1), [LS, sS] = lettersW('SHAPES', 'heavy', 853, 6, 362), syS = 122 / cap('heavy', sS);
    const dr = () => [...'SHAPES'].forEach((ch, i) => gl(ch, { f: 'heavy', s: sS, sy: syS, x: LS[i][0], y: 522, c: '#f6f2f4' }));
    if (q < 1) fxSlices(() => fx(dr, { dx: 200 * (1 - q), n: 8 }), step(t, 30) * 5 + 1, .8, 90 * (1 - q)); else dr();
  }
  if (t > 32.81) {
    const k = clamp((t - 32.81) / .09);
    rect(0, 0, SW, SH, '#e4e4e8', .85 * k);
    fx(() => gW('3D', 'heavy', 650, 244, { x: lerp(-420, -120, k), y: 262, al: 'l', c: '#0c0a0e', a: .6 * k }), { dx: 160, n: 8 });
    post.hblur(70 * k);
  }
}, { push: 0, punch: false });

function cube(cx, cy, size, ang) {
  const ax = .5, ca = Math.cos(ang), sa = Math.sin(ang), cb = Math.cos(ax), sb = Math.sin(ax);
  const V = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    let X1 = x * ca + z * sa, Z1 = -x * sa + z * ca;
    let Y1 = y * cb - Z1 * sb, Z2 = y * sb + Z1 * cb;
    const f = 5 / (5 + Z2); V.push([cx + X1 * size * f, cy + Y1 * size * f, Z2]);
  }
  const F = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
  const shade = ['#c81d2c', '#ff4a55', '#e02c3a', '#a3121f', '#f0363f', '#d22433'];
  F.map((f, i) => [f, i, f.reduce((s, k) => s + V[k][2], 0)]).sort((a, b) => b[2] - a[2]).forEach(([f, i]) => {
    const p = f.map(k => V[k]);
    X.beginPath(); p.forEach(([x, y], j) => j ? X.lineTo(x, y) : X.moveTo(x, y)); X.closePath();
    X.fillStyle = shade[i]; X.fill(); X.strokeStyle = 'rgba(255,255,255,.12)'; X.lineWidth = 1; X.stroke();
  });
}
S(32.90, '3D ELEMENTS', (u, d) => {
  const t = 32.9 + u;
  paperBg();
  const z = KS([[32.95, 1], [34.17, 1.08], [34.27, 1.14], [34.42, 1.9]], t), rt = KS([[34.17, 0], [34.27, -3], [34.42, 9]], t);
  X.save();
  X.translate(520, 360); X.rotate(rt * Math.PI / 180); X.scale(z, z); X.translate(-520, -360);
  X.save(); X.globalAlpha = .2; X.filter = `blur(${16 * R.res}px)`; X.beginPath(); X.ellipse(985, 480, 150, 24, 0, 0, 7); X.fillStyle = '#300'; X.fill(); X.restore();
  const p3 = E.o3((t - 32.9) / .12);
  const d3 = () => gW('3D', 'heavy', 650, 244, { x: 66 - (1 - p3) * 300, y: 262, al: 'l', c: '#0c0a0e' });
  if (p3 < 1) fx(d3, { dx: (1 - p3) * 160, n: 8 }); else d3();
  const pc = E.back((t - 32.95) / .2);
  if (t > 32.95) cube(985, 300, 118 * Math.max(.05, pc), .35 + (t - 32.9) * .9);
  const [LE, sE] = lettersW('ELEMENTS', 'heavy', 1147, 14, 60), syE = 118 / cap('heavy', sE);
  [...'ELEMENTS'].forEach((ch, i) => {
    const t0 = 33.15 + .04 * i;
    if (t <= t0) return;
    const q = E.back((t - t0) / .12);
    gl(ch, { f: 'heavy', s: sE, sy: syE * q, sx: q, x: LE[i][0], y: 596, c: '#0c0a0e', a: clamp(q * 2) });
  });
  X.restore();
  if (t > 34.2) post.zoomblur(clamp((t - 34.2) / .2) * .5, 520, 360);
}, { push: 0, punch: false });

const FLK = [[34.43, 620, 400, 760, 110, -8], [34.57, 600, 380, 940, 130, -6]];
const FLK2 = [[35.15, -120, 300, 360, 76, -2], [35.35, 200, 300, 380, 76, -2], [35.47, 226, 296, 362, 76, -2], [35.56, 250, 296, 362, 76, -2]];
const CMK1 = [[34.58, 640, 403, 1000, 125, 0], [34.67, 623, 403, 1131, 137, 0], [34.8, 596, 410, 1162, 137, -4]];
const CMK2 = [[35.12, 340, 700, 900, 150, -20], [35.27, 442, 534, 769, 122, -18], [35.37, 543, 519, 664, 92, -14], [35.47, 603, 503, 573, 92, -12], [35.56, 630, 500, 573, 92, -12]];
const MVK = [[34.83, 614, 397, 1041, 152, 0], [35.08, 640, 397, 1087, 152, 0], [35.17, 756, 360, 1012, 140, 3], [35.27, 857, 357, 785, 92, 8], [35.37, 973, 336, 528, 76, 8], [35.47, 980, 336, 483, 76, 9], [35.56, 1000, 336, 483, 76, 9]];
const WHX = [[35.55, 0], [35.72, 1500]];
S(34.43, 'FLUID MOVES CAMERA', (u, d) => {
  const t = 34.43 + u;
  bg('#050204'); dots(.16, '#ffffff', 22);
  const gk = clamp((t - 34.43) / .1);
  glow(W2, 420, 600, 230, '#c80f2a', .75 * gk); glow(W2, 420, 320, 120, '#ff2a45', .35 * gk); bokeh(t, 10, 41, '#ff3a50', .5);
  const G = ['rgba(255,70,110,.6)', 16], WC = '#f6f0f4';
  const wx = KS(WHX, t), wr = KS([[35.55, 0], [35.72, -10]], t);
  const scene = () => {
    X.translate(wx, 0); X.translate(W2, H2); X.rotate(wr * Math.PI / 180); X.translate(-W2, -H2);
    if (t < 34.6) fx(() => wK('FLUID', FLK, t, { c: WC, glow: G, sx: .92 }), { dx: 40 + 300 * clamp((t - 34.5) / .1), n: 8 });
    if (t > 34.58 && t < 34.82) {
      const a = clamp((t - 34.58) / .04);
      fx(() => wK('CAMERA', CMK1, t, { c: WC, glow: G, a }), { dx: 20 + 260 * clamp((t - 34.74) / .07), n: 8 });
    }
    if (t > 34.83) {
      const cx = KC(MVK, t, 1), cy = KC(MVK, t, 2), w = KC(MVK, t, 3), ch = KC(MVK, t, 4), rot = KC(MVK, t, 5);
      const s = w / (tw('MOVES', 'heavy', 100) / 100), sy = ch / cap('heavy', s), n = t < 34.93 ? 4 : 5;
      const v = dpf(tt => KC(MVK, tt, 1), t);
      const dm = () => {
        X.save(); X.translate(cx, cy); X.rotate(rot * Math.PI / 180);
        gl('MOVES'.slice(0, n), { f: 'heavy', s, sy, x: -w / 2, y: 0, al: 'l', c: WC, glow: G });
        if (t > 35.03) { glow(w / 2 + s * .13, ch * .38, ch * .25, ch * .25, '#ff2a46', 1); circ(w / 2 + s * .13, ch * .38, ch * .12, '#ff3a50'); }
        X.restore();
      };
      if (Math.abs(v) > 3) fx(dm, { dx: v * 1.4, n: 8 }); else dm();
    }
    if (t > 35.12) {
      const v = dpf(tt => KC(CMK2, tt, 1), t);
      fx(() => wK('CAMERA', CMK2, t, { c: WC, glow: G }), { dx: v * 1.4 + 1, dy: dpf(tt => KC(CMK2, tt, 2), t) * 1.4, n: 8 });
    }
    if (t > 35.15) wK('FLUID', FLK2, t, { c: WC, glow: G });
    if (t > 35.12) {
      const pc = E.io((t - 35.12) / .22), ox = KS([[35.12, -60], [35.47, 0], [35.56, 20]], t);
      X.save(); X.strokeStyle = '#ff2a40'; X.lineWidth = 3; X.shadowColor = '#ff2040'; X.shadowBlur = 14 * R.res; X.setLineDash([1700 * pc, 4000]);
      X.beginPath(); X.moveTo(ox - 20, 470); X.bezierCurveTo(ox + 330, 640, ox + 900, 600, ox + 1300, 445); X.stroke(); X.restore();
    }
  };
  const vw = dpf(tt => KS(WHX, tt), t);
  if (vw > 3) fx(scene, { dx: vw * 1.2, dy: -vw * .2, n: 16 }); else { X.save(); scene(); X.restore(); }
  if (t > 35.62) { const k = clamp((t - 35.62) / .12); glow(700, 430, 200 + 300 * k, 120 + 100 * k, '#ff3040', 1.2 * k); glow(560, 380, 380, 160, '#ffffff', .35 * k); }
}, { push: 0, punch: false });

S(35.77, 'flash', (u, d) => {
  bg('#efc2b2'); glow(W2, H2, 620, 360, '#fff1e8', .55); glow(380, 260, 240, 170, '#d98a76', .25); glow(940, 470, 260, 170, '#d98a76', .2);
  post.hblur(40);
}, { punch: false, nocut: true, push: 0 });

S(35.88, 'NOW WATCH', (u, d) => {
  const t = 35.88 + u;
  bg('#040304');
  const gk = clamp((t - 35.88) / .1);
  const zs = KS([[36.1, 1], [36.6, 1.02], [36.77, 1.05], [36.92, 1.1]], t);
  const nowY = KS([[36.55, 290], [36.7, 282], [36.9, 275]], t);
  X.save(); X.translate(W2, 330); X.scale(zs, zs); X.translate(-W2, -330);
  if (t > 36.0) line(0, nowY, SW, nowY, 'rgba(255,60,80,.45)', 1.5);
  const s = gW('NOW', 'heavy', 1157, 244, { x: W2, y: nowY, c: '#f3f1f3' });
  const ox = lettersAt('NOW', 'heavy', s, 0, W2)[1][0];
  circ(ox, nowY, 60, '#f1e4e8'); circ(ox, nowY, 60, null, 'rgba(255,110,130,.7)', 1.5);
  glow(ox, nowY, 62, 62, '#ff1838', .7); circ(ox, nowY, 37, '#e30f2c'); glow(ox - 9, nowY - 11, 11, 11, '#ffffff', 1.3);
  if (t > 36.58) {
    const q = E.o3((t - 36.58) / .17), w = KS([[36.58, 1000], [36.77, 1072], [36.9, 1177]], t), y = KS([[36.58, 640], [36.77, 555], [36.9, 540]], t), c = KS([[36.77, 137], [36.9, 168]], t);
    const dw = () => gW('WATCH', 'heavy', w, c, { x: W2, y, c: '#f3f1f3', a: clamp(q * 2) });
    if (q < 1) fxSlices(() => fx(dw, { dy: (1 - q) * 160, n: 8 }), step(t, 30) * 3 + 7, .6, 60 * (1 - q)); else dw();
  }
  X.restore();
  if (gk < 1) { rect(0, 0, SW, SH, '#a8a8b0', .7 * (1 - gk)); post.slices(step(t, 30) * 5 + 3, 10, 120 * (1 - gk)); post.hblur(90 * (1 - gk)); }
  if (t > 36.8) {
    const a = Math.sin(clamp((t - 36.8) / .17) * Math.PI);
    X.save(); X.globalAlpha = a; X.strokeStyle = '#ffd6de'; X.lineWidth = 7; X.shadowColor = '#ff3a5c'; X.shadowBlur = 30 * R.res;
    X.beginPath(); X.ellipse(W2, -240, 860, 270, 0, 0, 7); X.stroke(); X.beginPath(); X.ellipse(W2, SH + 240, 860, 270, 0, 0, 7); X.stroke(); X.restore();
  }
  if (t > 36.93) { const k = clamp((t - 36.93) / .07); rect(0, 0, SW, SH, '#ececef', k); post.vblur(140 * k); }
}, { push: 0, punch: false });

const STW = [[38.74, 1250], [38.8, 1480], [39.05, 1460], [39.17, 1172], [39.27, 1117], [39.7, 1126]];
function speedLines(t, y0, y1, c, n, seed) {
  const Rr = rng(seed);
  for (let i = 0; i < n; i++) {
    const y = lerp(y0, y1, Rr()), L = 120 + Rr() * 380, sp = 500 + Rr() * 900, x = ((Rr() * 1700 + t * sp) % 1800) - 300;
    line(x, y, x + L, y, c, 1.5, .7);
  }
}
S(37.00, 'THE LETTERS STRETCH', (u, d) => {
  const t = 37.0 + u;
  if (t < 38.74) {
    bg('#ebebee'); glow(W2, H2, 700, 400, '#ffffff', .25);
  } else redBg();
  if (t < 38.25) {
    const ly = KS([[37.0, 290], [37.1, 300], [37.17, 366], [37.32, 565]], t), lv = dpf(tt => KS([[37.0, 290], [37.1, 300], [37.17, 366], [37.32, 565]], tt), t);
    for (let k = 3; k >= 1; k--) if (Math.abs(lv) > 2) line(0, ly - lv * k * .6, SW, ly - lv * k * .6, '#ff2a40', 1.5, .2);
    line(0, ly, SW, ly, '#ff2a40', 2, 1);
    if (t > 37.17) {
      const q = clamp((t - 37.17) / .1), sq = clamp((t - 37.85) / .12);
      const dt = () => gW('THE', 'heavy', 257, 76, { x: 66, y: 244, al: 'l', c: '#0c0a0e', sy: 1 - .7 * sq, a: 1 - sq });
      if (q < 1) fxSlices(dt, step(t, 30) * 3 + 1, .7, 50 * (1 - q)); else dt();
    }
    const [L, s] = lettersW('LETTERS', 'cond', 1141, 4, 66), sy = 259 / cap('cond', s);
    const [L2, s2] = lettersW('STRETCH', 'cond', 860, 4, W2 - 430), sy2 = 230 / cap('cond', s2);
    [...'LETTERS'].forEach((ch, i) => {
      const t0 = 37.27 + .05 * i, p = clamp((t - t0) / .1);
      if (p <= 0) return;
      const Rr = rng(i * 17 + 3), m = E.io((t - 37.86 - .015 * i) / .24);
      let x = L[i][0], y = p < 1 ? lerp(-250, 418, p * p) : 418 - 14 * Math.exp(-(t - t0 - .1) * 20) * Math.sin((t - t0 - .1) * 40);
      let sx = i === 6 ? Math.cos((1 - clamp((t - t0) / .15)) * Math.PI) : 1, rot = 0, ss = s, sY = sy, g = ch;
      if (m > 0) {
        x = lerp(L[i][0], L2[i][0], m); y = lerp(418, 380, m) - Math.sin(m * Math.PI) * (Rr() - .3) * 260;
        rot = Math.sin(m * Math.PI) * (Rr() - .5) * 110; ss = lerp(s, s2, m); sY = lerp(sy, sy2, m); g = m < .5 ? ch : 'STRETCH'[i]; sx = 1;
      }
      if (t > 38.1) rot += 6 * Math.sin(t * 30 + i) * clamp((38.25 - t) / .15);
      const o = { f: 'cond', s: ss, sx, sy: sY, x, y, rot, c: '#0c0a0e' };
      if (p < 1) fx(() => gl(g, o), { dy: 260 * p, n: 10 });
      else if (m > 0 && m < 1) fx(() => gl(g, o), { dx: 50, dy: 40, n: 8 });
      else gl(g, o);
    });
  } else if (t < 38.62) {
    const w = KS([[38.25, 1350], [38.3, 1450], [38.45, 1460], [38.57, 1132]], t);
    line(0, 565, SW, 565, '#ff2a40', 2); line(0, 515, SW, 515, '#1a1418', 1.5, .8);
    speedLines(t, 525, 560, '#1a1418', 6, 11);
    fx(() => gW('STRETCH', 'heavy', w, 137, { x: W2, y: 442, c: '#0c0a0e' }), { dx: Math.abs(dpf(tt => KS([[38.25, 1350], [38.3, 1450], [38.45, 1460], [38.57, 1132]], tt), t)) * .6 + 1, n: 8 });
  } else if (t < 38.74) {
    line(0, 549, SW, 549, '#ff2a40', 2);
    gW('STRETCH', 'cond', 980, 198, { x: W2, y: 433, c: '#0c0a0e' });
  } else if (t < 40.03) {
    const w = KS(STW, t), cx = KS([[38.74, 640], [39.17, 634], [39.27, 625], [39.47, 631], [39.7, 629]], t), y = KS([[38.74, 442], [39.07, 442], [39.27, 427], [39.67, 412]], t);
    const ex = E.i3((t - 39.85) / .1), zq = E.io((t - 39.95) / .08);
    X.save();
    if (zq > 0) { X.translate(300, 420); X.scale(1 + 2.2 * zq, 1 + 2.2 * zq); X.translate(-300, -420); }
    line(0, y + 72, SW, y + 72, '#2a0408', 2);
    speedLines(t, y + 82, y + 130, '#8a0a16', 7, 23);
    if (t < 38.82) gW('STRETCH', 'heavy', w * .9, 137, { x: cx, y: y - 105, c: '#d01828', a: .5 * (1 - clamp((t - 38.74) / .08)) });
    const vv = dpf(tt => KS(STW, tt), t);
    const ww = w * (1 + .7 * ex), left = cx - w / 2;
    fx(() => gW('STRETCH', 'heavy', ww, 137, { x: left + ww / 2, y, c: '#140205' }), { dx: Math.abs(vv) * .6 + 300 * ex + 1, n: 10, c: ex > 0 ? .2 : .5 });
    X.restore();
    if (zq > 0) post.hblur(160 * zq);
  } else {
    const bw = KS([[40.03, 120], [40.13, 1500]], t);
    const g = X.createLinearGradient(586 - bw / 2 - 60, 0, 586 + bw / 2 + 60, 0);
    g.addColorStop(0, 'rgba(6,4,7,0)'); g.addColorStop(60 / (bw + 120), '#060407'); g.addColorStop(1 - 60 / (bw + 120), '#060407'); g.addColorStop(1, 'rgba(6,4,7,0)');
    X.fillStyle = g; X.fillRect(586 - bw / 2 - 60, 0, bw + 120, SH);
    post.hblur(60);
  }
}, { push: 0, punch: false });

function brackets(x0, y0, x1, y1, L, c, w) {
  X.save(); X.strokeStyle = c; X.lineWidth = w; X.beginPath();
  for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { X.moveTo(x + L * sx, y); X.lineTo(x, y); X.lineTo(x, y + L * sy); }
  X.stroke(); X.restore();
}
const FOK = [[40.13, 483, 320, 600, 102, -3], [40.27, 430, 305, 800, 137, 0], [40.37, 493, 244, 950, 165, 0], [40.47, 640, 90, 1500, 260, 0], [40.56, 700, -200, 2800, 470, 0]];
const THK = [[40.19, 700, 440, 180, 42, 0], [40.27, 739, 464, 330, 76, 0], [40.37, 795, 488, 470, 107, 0], [40.47, 881, 534, 724, 152, 0], [40.57, 860, 660, 1400, 300, 0], [40.66, 820, 900, 2500, 540, 0]];
const CAK = [[40.45, 640, 395, 380, 50, 0], [40.57, 620, 397, 860, 107, 0], [40.67, 631, 403, 912, 122, 0]];
S(40.13, 'FOLLOW THAT CAMERA', (u, d) => {
  const t = 40.13 + u;
  bg('#060407');
  const G = ['rgba(255,70,110,.65)', 18], WC = '#f6f0f4';
  if (t < 40.62) {
    rays(W2, H2, .5 + (t - 40.13) * 2.5, 150, step(t, 30) % 4 + 3, 140, 900, '#eef0ff', 1.3, .75);
    if (t < 40.56) wK('FOLLOW', FOK, t, { c: t < 40.22 ? '#c8c4cc' : WC, a: clamp((t - 40.13) / .05), glow: G });
    if (t > 40.19 && t < 40.66) wK('THAT', THK, t, { c: WC, glow: G });
    if (t > 40.45) wK('CAMERA', CAK, t, { c: WC, glow: G });
    post.zoomblur(.14, W2, H2);
    return;
  }
  bokeh(t, 9, 23, '#ff6040', .45);
  const jx = 5 * Math.sin(t * 2.1), jy = 3 * Math.cos(t * 1.7);
  const crot = KS([[41.38, 0], [41.47, -2], [41.58, -4]], t), cdx = KS([[41.38, 0], [41.47, -58]], t), cdy = KS([[41.38, 0], [41.47, 9]], t);
  X.save(); X.translate(W2 + jx + cdx, H2 + jy + cdy); X.rotate(crot * Math.PI / 180); X.translate(-W2, -H2);
  const fa = clamp((t - 40.62) / .05);
  X.save(); X.globalAlpha = fa; brackets(61, 107, 1192, 700, 34, '#ff3a55', 3); X.restore();
  glow(115, 146, 16, 16, '#ff2a46', 1.4 * fa); circ(115, 146, 7, '#ff3a50');
  X.save(); X.globalAlpha = fa * clamp((41.62 - t) / .06); brackets(121, 320, 1141, 503, 22, '#ffffff', 2.5); X.restore();
  if (t < 40.95) line(0, 403, SW, 403, 'rgba(255,255,255,.6)', 1.2, 1 - clamp((t - 40.67) / .28));
  const [L, s] = lettersW('CAMERA', 'heavy', 912, 6, 175), sy = 122 / cap('heavy', s);
  const persp = clamp((t - 41.47) / .12);
  [...'CAMERA'].forEach((ch, i) => {
    const fq = clamp((t - 41.63 - .03 * i) / .25), Rr = rng(i * 31 + 2);
    const k = 1 - persp * .18 * (5 - i) / 5;
    gl(ch, { f: 'heavy', s, sy: sy * k, x: L[i][0] + fq * (Rr() - .5) * 120, y: 403 + 900 * fq * fq + persp * (5 - i) * 3, rot: fq * (Rr() - .5) * 120, c: WC, glow: G, a: 1 - fq * .6 });
  });
  X.restore();
  if (t > 41.6) {
    const h = E.io((t - 41.6) / .24), P0 = [-40, 60], P1 = [300, 420], P2 = [634, 400];
    const bz = a => [(1 - a) ** 2 * P0[0] + 2 * (1 - a) * a * P1[0] + a * a * P2[0], (1 - a) ** 2 * P0[1] + 2 * (1 - a) * a * P1[1] + a * a * P2[1]];
    const tail = Math.max(0, h - .45);
    X.save(); X.lineCap = 'round';
    for (const [lw, al] of [[18, .08], [9, .2], [4, .6], [1.6, 1]]) {
      X.beginPath(); for (let j = 0; j <= 24; j++) { const p = bz(lerp(tail, h, j / 24)); j ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1]); }
      X.strokeStyle = lw < 2 ? '#ffe0e6' : '#ff2a45'; X.globalAlpha = al; X.lineWidth = lw; X.stroke();
    }
    X.restore();
    const hp = bz(h); glow(hp[0], hp[1], 22, 22, '#ff2a46', 1.6); circ(hp[0], hp[1], 7, '#ff5060');
  }
}, { push: 0, punch: false });

function starP(cx, cy, r1, r2, n, rot, seed, cm) {
  const Rr = rng(seed);
  for (let i = 0; i < 2 * n; i++) {
    const j = .82 + .3 * Rr(), r = (i % 2 ? r2 : r1) * lerp(j, 1, cm), a = rot + Math.PI * i / n;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    i ? X.lineTo(x, y) : X.moveTo(x, y);
  }
  X.closePath();
}
const AYL = [
  ['ARE YOU', 43.9, [[44.0, 8, 397, 1190, 137], [44.17, 9, 397, 1101, 137], [44.4, 9, 397, 1101, 137], [44.5, 100, 320, 990, 110], [44.8, 110, 320, 960, 110], [44.9, 181, 259, 876, 96], [45.25, 181, 259, 876, 96], [45.37, 115, 198, 800, 96], [46.2, 106, 198, 770, 96], [46.55, 118, 229, 649, 92], [47.0, 107, 244, 655, 92]]],
  ['FUCKING', 44.45, [[44.45, 1300, 473, 950, 150], [44.55, 90, 488, 951, 168], [44.8, 90, 488, 951, 168], [44.9, 181, 442, 876, 137], [45.05, 181, 397, 876, 137], [45.25, 181, 397, 876, 137], [45.37, 115, 320, 800, 130], [46.2, 106, 305, 770, 130], [46.55, 118, 351, 535, 107], [47.0, 107, 366, 548, 107]]],
  ['KIDDING', 44.83, [[44.83, 181, 720, 876, 107], [44.9, 181, 610, 876, 107], [45.05, 181, 549, 876, 107], [45.25, 181, 549, 876, 107], [45.37, 115, 452, 800, 110], [46.2, 106, 442, 770, 110], [46.55, 118, 488, 529, 107], [47.0, 107, 488, 518, 107]]],
  ['ME', 45.27, [[45.27, 115, 760, 350, 183], [45.37, 115, 595, 350, 175], [46.2, 106, 595, 330, 175], [46.55, 133, 625, 272, 152], [47.0, 137, 640, 300, 152]]],
];
const AYSK = [[44.0, 881, 540, 360], [44.45, 1020, 450, 390], [45.1, 1040, 380, 390], [45.4, 990, 340, 400], [46.2, 990, 340, 400], [46.5, 900, 390, 260], [46.67, 888, 397, 249], [46.9, 875, 340, 237], [47.1, 878, 345, 240], [47.27, 872, 457, 240], [47.37, 905, 488, 240], [47.47, 860, 549, 240], [47.57, 803, 671, 240], [47.75, 780, 900, 240]];
function areYou(t) {
  paperBg();
  const cm = E.io((t - 46.2) / .35), scx = KC(AYSK, t, 1), scy = KC(AYSK, t, 2);
  const pulse = [44.47, 44.83, 45.27].reduce((a, tb) => a + (t >= tb ? .08 * Math.exp(-(t - tb) * 9) : 0), 0);
  const sA = .4 + .6 * E.o3((t - 43.9) / .1), r1 = KC(AYSK, t, 3) * (1 + pulse) * sA, r2 = r1 * lerp(.58, 1, cm), srot = t * .15;
  const shape = () => { X.beginPath(); starP(scx, scy, r1, r2, 15, srot, 4, cm); };
  if (cm < 1) { X.save(); X.globalAlpha = .9 * (1 - cm); X.strokeStyle = '#ee1c30'; X.lineWidth = 3; X.beginPath(); starP(scx + 26, scy - 18, r1 * 1.05, r1 * .62, 15, srot + .12, 4, cm); X.stroke(); X.restore(); }
  X.save(); shape(); X.fillStyle = '#ee1c30'; X.fill(); X.restore();
  const drawText = inv => AYL.forEach(([str, t0, K], i) => {
    if (t < t0) return;
    const x = KC(K, t, 1), y = KC(K, t, 2), w = KC(K, t, 3), ch = KC(K, t, 4);
    const wt = E.io((t - 46.1 - .05 * i) / .25), sc = E.io((t - 47.15 - .03 * i) / .45);
    const col = inv ? '#ffffff' : sc > 0 ? `rgb(${lerp(12, 120, sc) | 0},${lerp(10, 120, sc) | 0},${lerp(14, 126, sc) | 0})` : '#0c0a0e';
    for (const [f, a, tr] of [['heavy', 1 - wt, 0], ['light', wt, i === 0 ? 34 : 6]]) {
      if (a <= .01) continue;
      const [L, s] = lettersW(str, f, w, tr, x), sy = ch / cap(f, s), wob = wt * (1 - sc);
      [...str].forEach((c, j) => {
        if (c === ' ') return;
        const Rr = rng(i * 50 + j * 3 + 1);
        gl(c, { f, s, sy, x: L[j][0] + sc * (Rr() - .5) * 320, y: y + sc * (80 + Rr() * 320) + wob * 4 * Math.sin(t * 5 + j), rot: wob * 3 * Math.sin(t * 4 + j * 1.7) + sc * (Rr() - .5) * 150, c: col, a: a * (1 - .5 * sc) });
      });
      if (str === 'ME' && t > 45.43) {
        const q = E.o3((t - 45.43) / .08), mr = x + w + lerp(24, 230, wt), qs = 1 + .6 * (1 - q);
        gW(f === 'heavy' ? '?!' : '?', f, (f === 'heavy' ? 200 : 70) * qs, ch * qs, { x: mr, y: y + sc * 260, al: 'l', c: col, a: a * clamp(q * 2) * (1 - .5 * sc), rot: sc * 40 });
      }
    }
  });
  drawText(false);
  X.save(); shape(); X.clip(); drawText(true); X.restore();
}

const AYC = [634, 400], SLD = [.643, -.766], SLN = [.766, .643];
S(41.87, 'and wait for the transition', (u, d) => {
  const t = 41.87 + u, [cx, cy] = AYC;
  bg('#050205');
  const zs = 1 + .03 * clamp((t - 42.0) / 1.6);
  X.save(); X.translate(cx, cy); X.scale(zs, zs); X.translate(-cx, -cy);
  const gr = KS([[41.87, 120], [42.1, 380], [42.4, 640]], t);
  glow(cx, cy, gr, gr * .62, '#c00c28', .9); glow(cx, cy, gr * .5, gr * .35, '#ff1c3c', .5);
  const ra = E.o3((t - 41.93) / .1);
  glow(cx, cy, 150 * ra + 20, 150 * ra + 20, '#ff1c40', .9);
  glow(cx, cy, 16, 16, '#ffffff', 2); circ(cx, cy, 8, '#ffffff');
  if (ra > 0) {
    X.save(); X.strokeStyle = 'rgba(255,255,255,.95)'; X.lineWidth = 3; X.shadowColor = '#fff'; X.shadowBlur = 10 * R.res;
    X.beginPath(); X.arc(cx, cy, 136, -Math.PI / 2, -Math.PI / 2 + ra * 6.2832); X.stroke(); X.restore();
    X.save(); X.globalAlpha = .55 * ra; X.strokeStyle = '#ffd8de'; X.lineWidth = 1.5; X.beginPath();
    for (let i = 0; i < 90; i++) { const a = i / 90 * 6.2832 + t * .25, r2 = i % 5 ? 156 : 163; X.moveTo(cx + Math.cos(a) * 150, cy + Math.sin(a) * 150); X.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); }
    X.stroke(); X.restore();
    const oa = t * 3.2; glow(cx + Math.cos(oa) * 136, cy + Math.sin(oa) * 136, 12, 12, '#ffffff', 1.4 * ra);
    if (t > 42.1) {
      X.save(); X.globalAlpha = .22 * clamp((t - 42.1) / .3); X.strokeStyle = '#ffd0d8'; X.lineWidth = 1.5;
      for (let k = 0; k < 5; k++) { const Rr = rng(k * 9 + 4), r = 210 + Rr() * 230, a0 = Rr() * 6.28 + t * (.6 + Rr() * .8) * (k % 2 ? 1 : -1); X.beginPath(); X.arc(cx, cy, r, a0, a0 + .5 + Rr() * .9); X.stroke(); }
      X.restore();
    }
    if (t > 43.75) for (let k = 0; k < 3; k++) circ(cx, cy, 160 + k * 40 + (t - 43.75) * 900, null, 'rgba(255,255,255,.5)', 2, 1 - clamp((t - 43.75) / .25));
  }
  const n = Math.floor(KEY([[41.88, 0], [41.9, 1], [42.0, 7], [42.07, 8], [42.17, 12], [42.27, 18], [42.37, 21], [42.47, 25], [42.57, 27], [42.67, 28]], t));
  let k = 0, last = null;
  ['and wait', 'for the', 'transition—'].forEach((ln, i) => {
    const seg = ln.slice(0, Math.max(0, n - k)); k += ln.length + 1;
    if (!seg) return;
    const tr = i === 0 ? 4 * clamp((t - 42.9) / .4) : 0, y = 336 + i * 61;
    gl(seg, { f: 'uib', s: 50, x: 815, y, al: 'l', c: '#f6f2f4', tr });
    X.save(); X.font = FS.uib(50); X.letterSpacing = tr + 'px'; last = [815 + X.measureText(seg).width + 6, y]; X.restore();
  });
  if (last && t < 43.55 && step(t, 30) % 8 < 5) rect(last[0], last[1] - 24, 5, 48, '#ff2a46');
  X.restore();
  if (t > 43.47) {
    const Ls = KS([[43.47, 0], [43.6, 1500]], t), x0 = cx - SLD[0] * 620, y0 = cy - SLD[1] * 620;
    line(x0, y0, x0 + SLD[0] * Ls, y0 + SLD[1] * Ls, '#ffffff', 2.2, 1, 10);
    glow(x0 + SLD[0] * Ls, y0 + SLD[1] * Ls, 20, 20, '#ffffff', 1.2);
  }
  if (t > 43.6 && t < 43.74) { const a = t < 43.67 ? (t - 43.6) / .07 : 1 - (t - 43.67) / .07; rect(0, 0, SW, SH, '#dcdcfa', .85 * a); }
  if (t > 43.72) {
    const bw = KS([[43.72, 24], [43.8, 110], [43.88, 360], [43.96, 1000], [44.02, 1700]], t);
    const pt = (a, b) => [cx + SLD[0] * a + SLN[0] * b, cy + SLD[1] * a + SLN[1] * b];
    const Q = [pt(-1600, -bw / 2), pt(1600, -bw / 2), pt(1600, bw / 2), pt(-1600, bw / 2)];
    X.save(); X.beginPath(); Q.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); X.clip(); areYou(t); X.restore();
    X.save(); X.strokeStyle = '#ffffff'; X.lineWidth = 5; X.shadowColor = '#ffffff'; X.shadowBlur = 26 * R.res;
    X.beginPath(); X.moveTo(...Q[0]); X.lineTo(...Q[1]); X.moveTo(...Q[3]); X.lineTo(...Q[2]); X.stroke(); X.restore();
  }
}, { push: 0, punch: false });

S(44.02, 'ARE YOU FUCKING KIDDING ME', (u, d) => {
  const t = 44.02 + u;
  areYou(t);
  if (t > 44.33 && t < 44.4) { post.tint('#ff4050', .85); post.slices(step(t, 30) * 3 + 1, 8, 60); }
  if (t > 44.45 && t < 44.56) post.hblur(140 * (1 - (t - 44.45) / .11));
  if (t > 44.83 && t < 44.9) post.slices(step(t, 30) * 3 + 5, 6, 50);
  if (t > 45.13 && t < 45.33) { const a = Math.sin((t - 45.13) / .2 * Math.PI); post.zoomblur(.35 * a, 640, 400); post.rgb(10 * a); }
  if (t > 47.2) post.zoomblur(clamp((t - 47.2) / .4) * .25, 640, 400);
  if (t > 47.5) {
    const h = KS([[47.52, -150], [47.68, 380], [47.82, 800]], t);
    if (h > 200) rect(0, 0, SW, h - 200, '#020103');
    const g = X.createLinearGradient(0, Math.max(0, h - 200), 0, h + 60); g.addColorStop(0, '#020103'); g.addColorStop(1, 'rgba(2,1,3,0)');
    X.fillStyle = g; X.fillRect(0, Math.max(0, h - 200), SW, 260);
    post.vblur(60 * clamp((t - 47.55) / .1));
  }
}, { push: 0, punch: false });

S(47.85, 'black', () => { bg('#030204'); glow(W2, H2, 700, 380, '#202024', .5); }, { punch: false, nocut: true, push: 0 });

const THCK = [[48.0, 1.232, -17, 60, 0], [48.5, 1.232, -17, 60, 0], [48.67, 1.25, -15, 40, 0], [48.77, 1.216, -10, 32, -2], [48.87, 1.169, -19, 22, -3], [48.97, 1.078, -11, 3, -1.5], [49.07, 1.031, -5, 2, 0], [49.27, 1, 0, 0, 0], [49.87, 1.04, -33, -40, 0], [50.5, 1.05, -40, -55, 0]];
const UWK = [[49.03, 0], [49.07, 2], [49.17, 3], [49.27, 4], [49.37, 6], [49.47, 9], [49.57, 11], [49.67, 13], [49.77, 14]];
S(48.00, 'THINK', (u, d) => {
  const t = 48.0 + u;
  bg('#25272d');
  const g = X.createRadialGradient(W2, H2, 40, W2, H2, 760);
  g.addColorStop(0, 'rgba(120,122,130,.55)'); g.addColorStop(.6, 'rgba(70,72,80,.25)'); g.addColorStop(1, 'rgba(0,0,0,.4)');
  X.fillStyle = g; X.fillRect(0, 0, SW, SH);
  const k = KC(THCK, t, 1), ox = KC(THCK, t, 2), oy = KC(THCK, t, 3), rot = KC(THCK, t, 4);
  const world = () => {
    X.translate(W2, H2); X.rotate(rot * Math.PI / 180); X.translate(-W2, -H2); X.translate(ox, oy); X.scale(k, k);
    X.save(); X.strokeStyle = 'rgba(200,202,215,.2)'; X.lineWidth = 1.5 / k; X.beginPath();
    for (let x = 40; x < 1600; x += 290) { X.moveTo(x, -400); X.lineTo(x, 1200); }
    for (let y = -60; y < 1100; y += 290) { X.moveTo(-400, y); X.lineTo(1800, y); }
    X.stroke(); X.restore();
    for (let i = 0; i < 7; i++) { const Rr = rng(i * 7 + 61); glow(Rr() * 1300, Rr() * 760, 14 + Rr() * 16, 14 + Rr() * 16, '#ffffff', .18); }
    const ly = KS([[48.45, 322], [48.6, 440]], t), la = 1 - clamp((t - 48.75) / .15);
    if (la > 0) line(-100, ly, lerp(-100, 1700, E.o3((t - 48.0) / .2)), ly, '#f2f2f6', 2 / k, .8 * la);
    const p = E.o3((t - 48.17) / .28);
    if (p > 0) {
      X.save(); X.beginPath(); X.rect(-400, -400, 2400, 722); X.clip();
      const dT = () => gW('THINK', 'uib', 980, 183, { x: 61, y: 229 + (1 - p) * 190, al: 'l', c: '#f2f2f6', glow: ['rgba(255,255,255,.25)', 10] });
      if (p < 1) fxSlices(dT, step(t, 30) * 3 + 2, .6, 40 * (1 - p)); else dT();
      X.restore();
    }
    if (t > 48.55) {
      const str = 'ABOUT MAKING THIS', s = 986 / (tw(str, 'uib', 100) / 100), sy = 67 / cap('uib', s), rv = clamp((t - 48.55) / .25);
      X.save(); X.beginPath(); X.rect(-400, 300, 476 + rv * 1100, 200); X.clip();
      const dA = () => gl(str, { f: 'uib', s, sy, x: 76, y: 391, al: 'l', c: '#f2f2f6' });
      if (rv < 1) fx(dA, { dx: 60 * (1 - rv), n: 6 }); else dA();
      X.restore();
      if (t > 48.95) {
        const x0 = 76 + tw('ABOUT MAKING ', 'uib', s) - 8, x1 = 76 + tw(str, 'uib', s) + 8, y0 = 391 - 42, y1 = 391 + 42, a = clamp((t - 48.95) / .06);
        X.save(); X.globalAlpha = a; X.strokeStyle = '#f2f2f6'; X.lineWidth = 2 / k; X.strokeRect(x0, y0, x1 - x0, y1 - y0);
        for (const [hx, hy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { X.fillStyle = '#25272d'; X.fillRect(hx - 5, hy - 5, 10, 10); X.strokeRect(hx - 5, hy - 5, 10, 10); }
        X.restore();
        cursor(x1 - 10, y1 - 14, .8);
      }
    }
    const n = KEY(UWK, t);
    if (n > 0) {
      const str = 'the usual way.', s = 800 / (tw(str, 'serif', 100) / 100), nf = Math.floor(n), fr = n - nf;
      const G = ['rgba(255,255,255,.55)', 16];
      if (nf > 0) gl(str.slice(0, nf), { f: 'serif', s, x: 422, y: 604, al: 'l', c: '#f6f6fa', glow: G });
      if (nf < str.length && fr > 0) {
        const xw = 422 + tw(str.slice(0, nf), 'serif', s);
        fx(() => gl(str[nf], { f: 'serif', s, x: xw, y: 604 + 10 * (1 - fr), al: 'l', c: '#f6f6fa', a: fr, glow: G }), { dx: 30 * (1 - fr), n: 6 });
      }
    }
  };
  const vx = dpf(tt => KC(THCK, tt, 2) + KC(THCK, tt, 1) * 600, t);
  if (Math.abs(vx) > 4) fx(world, { dx: vx * 1.2, n: 10 }); else { X.save(); world(); X.restore(); }
  if (u > d - .25) post.vblur(260 * (u - (d - .25)) / .25);
}, { push: 0, punch: false });

function dkBg(lines) {
  bg('#17181c');
  const g = X.createRadialGradient(W2, 300, 40, W2, 300, 820);
  g.addColorStop(0, 'rgba(110,112,122,.42)'); g.addColorStop(1, 'rgba(0,0,0,.45)');
  X.fillStyle = g; X.fillRect(-200, -200, SW + 400, SH + 400);
  if (lines) { X.save(); X.strokeStyle = 'rgba(205,205,215,.11)'; X.lineWidth = 1; X.beginPath(); for (let y = 40; y < SH; y += 37) { X.moveTo(0, y); X.lineTo(SW, y); } X.stroke(); X.restore(); }
}
const LYB = [['BG Solid', 540, 330, 1245, 50.8], ['Null 1', 476, 314, 924, 50.92], ['Shape Layer 3', 415, 360, 1199, 51.02], ['Title - Text', 354, 451, 1138, 51.12], ['Adjustment', 296, 330, 1147, 51.25], ['Shape Layer 7', 244, 375, 1245, 51.35], ['Camera 1', 177, 284, 955, 51.45]];
function layerBar(name, x0, x1, y) {
  const h = 40;
  X.save(); X.translate(0, y); X.rotate(-.012);
  const g = X.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#dcdce2'); g.addColorStop(1, '#9a9aa4');
  rr(x0, -h / 2, x1 - x0, h, 5, g); rr(x0, -h / 2, x1 - x0, h, 5, null, 'rgba(255,255,255,.55)', 1);
  circ(x0 + 22, 0, 7, null, '#3a3a44', 2);
  X.font = FS.mono(17); X.fillStyle = '#2a2a33'; X.fillText(name, x0 + 40, 6);
  rect(x1 - 24, -5, 10, 10, '#4a4a55');
  X.restore();
}
S(50.50, 'LAYERS', (u, d) => {
  const t = 50.5 + u;
  dkBg(true);
  const z = 1 + .035 * clamp((t - 50.6) / 1.0);
  X.save(); X.translate(W2, 420); X.scale(z, z); X.translate(-W2, -420);
  LYB.forEach(([nm, ly, x0, x1, tl]) => {
    const f = (t - (tl - .22)) / .22;
    if (f <= 0) return;
    if (f < 1) { const y = lerp(-160, ly, f * f); fx(() => layerBar(nm, x0, x1, y), { dy: 70 + 260 * f, n: 10 }); }
    else layerBar(nm, x0, x1, ly - 8 * Math.exp(-(t - tl) * 18) * Math.sin((t - tl) * 40));
  });
  const p = E.o3((t - 50.5) / .14);
  const dL = () => gW('LAYERS.', 'heavy', 1120, 165, { x: 645, y: 625 + (1 - p) * 160, c: '#f4f4f6', glow: ['rgba(255,255,255,.35)', 14] });
  if (p < 1) fxSlices(() => fx(dL, { dy: 120 * (1 - p), n: 8 }), step(t, 30) * 3 + 2, .7, 60 * (1 - p)); else dL();
  X.restore();
  if (t > 51.54) { const k = clamp((t - 51.54) / .06); rect(0, 0, SW, SH, '#e9e9ec', k); post.hblur(80 * k); }
}, { push: 0, punch: false });

const KFP = [[51.6, 58], [51.9, 61], [52.0, 174], [52.1, 258], [52.2, 376], [52.3, 516], [52.4, 713], [52.5, 944], [52.6, 1190], [52.7, 1320]];
const KFD = [0, 1, 2, 3, 4].map(r => { const Rr = rng(r * 19 + 7), L = []; let x = 40 + Rr() * 60; while (x < 1250) { L.push([x, Rr() < .25]); x += 40 + Rr() * 120; } return L; });
const KFY = [412, 488, 564, 640, 701];
function diamond(x, y, s, hollow, c = '#111') {
  X.save(); X.translate(x, y); X.rotate(Math.PI / 4); X.scale(s, s);
  if (hollow) { X.strokeStyle = c; X.lineWidth = 2 / Math.max(.2, s); X.strokeRect(-8, -8, 16, 16); } else { X.fillStyle = c; X.fillRect(-8, -8, 16, 16); }
  X.restore();
}
S(51.60, 'KEYFRAMES', (u, d) => {
  const t = 51.6 + u;
  bg('#e9e9ec'); glow(W2, 300, 700, 360, '#ffffff', .3);
  KFY.forEach((y, i) => { if (i % 2 === 0) rect(0, y - 30, SW, 60, 'rgba(0,0,0,.035)'); line(0, y + 38, SW, y + 38, 'rgba(0,0,0,.08)', 1); });
  line(0, 351, SW, 351, '#9a9aa2', 1.5);
  for (let x = 20, i = 0; x < SW; x += 32, i++) line(x, 351, x, 351 - (i % 4 ? 6 : 12), '#a0a0a8', 1);
  const px = KS(KFP, t);
  KFD.forEach((L, r) => L.forEach(([x, h]) => { if (x < px) diamond(x, KFY[r], 1.45 * E.back((px - x) / 50), h); }));
  rect(px - 4, 351, 8, 369, 'rgba(120,120,130,.25)'); line(px - 3, 351, px - 3, SH, 'rgba(110,110,120,.6)', 1); line(px + 3, 351, px + 3, SH, 'rgba(110,110,120,.6)', 1);
  rr(px - 13, 338, 26, 14, 3, '#b0b0b8');
  const [L, s] = lettersW('KEYFRAMES.', 'heavy', 1159, 4, 67), sy = 137 / cap('heavy', s);
  const T0 = [51.58, 51.58, 51.58, 51.68, 51.72, 51.76, 51.8, 51.84, 51.88, 51.92];
  [...'KEYFRAMES.'].forEach((ch, i) => {
    const q = clamp((t - T0[i]) / .07);
    if (q <= 0) return;
    const o = { f: 'heavy', s, sy, x: L[i][0], y: 205, c: '#0c0a0e' };
    if (q < 1) { rect(L[i][0] - L[i][1] / 2, 205 - 40 + (1 - q) * 20, L[i][1] * (1 - q) + 10, 50, '#3a3a40', .6 * (1 - q)); fxSlices(() => gl(ch, o), step(t, 30) + i * 5, .7, 30); }
    else gl(ch, o);
  });
  if (t > 52.62) { const k = clamp((t - 52.62) / .06); rect(0, 0, SW, SH, '#1a1b1f', .8 * k); post.slices(step(t, 30) * 3 + 9, 8, 60 * k); }
}, { push: 0, punch: false });

S(52.68, 'GRAPH EDITOR', (u, d) => {
  const t = 52.68 + u;
  dkBg(false);
  X.save(); X.strokeStyle = 'rgba(200,200,210,.07)'; X.lineWidth = 1; X.beginPath(); for (let x = 30; x < SW; x += 120) { X.moveTo(x, 0); X.lineTo(x, SH); } for (let y = 40; y < SH; y += 120) { X.moveTo(0, y); X.lineTo(SW, y); } X.stroke(); X.restore();
  if (t < 52.8) KFD.forEach((L, r) => L.forEach(([x, h]) => diamond(x, KFY[r] + 40, 1, h, `rgba(30,30,34,${1 - (t - 52.68) / .12})`)));
  const [L, s] = lettersW('GRAPH', 'heavy', 880, 4, 61), sy = 137 / cap('heavy', s);
  [...'GRAPH'].forEach((ch, i) => {
    const q = clamp((t - 52.68 - .03 * i) / .07);
    if (q <= 0) return;
    const o = { f: 'heavy', s, sy, x: L[i][0], y: 205, c: '#f4f4f6', glow: ['rgba(255,255,255,.35)', 12] };
    if (q < 1) fxSlices(() => fx(() => gl(ch, o), { dx: 80, n: 6 }), step(t, 30) + i * 3, .7, 40); else gl(ch, o);
  });
  const P0 = [61, 564], Ex = KS([[52.72, 200], [52.8, 958], [52.9, 1190], [53.0, 1235]], t), Ey = KS([[52.72, 520], [52.8, 336], [52.9, 183], [53.0, 268]], t);
  const m = E.io((t - 52.9) / .1), hk = E.io((t - 53.05) / .3);
  const C1 = [lerp(lerp(P0[0], Ex, .33), lerp(473, 600, hk), m), lerp(lerp(P0[1], Ey, .33), lerp(570, 470, hk), m)];
  const C2 = [lerp(lerp(P0[0], Ex, .66), lerp(835, 760, hk), m), lerp(lerp(P0[1], Ey, .66), lerp(268, 300, hk), m)];
  const curve = (c1, c2, a, lw) => { X.save(); X.globalAlpha *= a; X.strokeStyle = '#f4f4f8'; X.lineWidth = lw; X.lineCap = 'round'; X.shadowColor = '#ffffff'; X.shadowBlur = 12 * R.res; X.beginPath(); X.moveTo(...P0); X.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], Ex, Ey); X.stroke(); X.restore(); };
  if (t > 53.08 && t < 53.4) for (let k = 1; k <= 6; k++) { const h2 = E.io((t - .03 * k - 53.05) / .3); curve([lerp(473, 600, h2), lerp(570, 470, h2)], [lerp(835, 760, h2), lerp(268, 300, h2)], .12, 2); }
  if (t > 52.71) {
    curve(C1, C2, 1, 6);
    if (m > 0) { X.save(); X.globalAlpha = m; line(P0[0], P0[1], C1[0], C1[1], 'rgba(255,255,255,.75)', 1.5); line(Ex, Ey, C2[0], C2[1], 'rgba(255,255,255,.75)', 1.5); circ(C1[0], C1[1], 7, null, '#ffffff', 2); circ(C2[0], C2[1], 7, null, '#ffffff', 2); X.restore(); }
    diamond(P0[0], P0[1], 1.1, false, '#ffffff'); diamond(Ex, Ey, 1.1, false, '#ffffff');
  }
  if (t > 53.08) {
    const q = E.o3((t - 53.08) / .12);
    fx(() => gW('EDITOR.', 'heavy', 890, 150, { x: 842, y: lerp(820, 690, q), c: '#f4f4f6', glow: ['rgba(255,255,255,.35)', 12] }), { dy: 100 * (1 - q) + 1, n: 8 });
  }
  if (t > 53.38) post.vblur(200 * clamp((t - 53.38) / .07));
}, { push: 0, punch: false });

const STKW = ['LAYERS.', 'KEYFRAMES.', 'GRAPH EDITOR.'];
const STKL = (() => { const L = []; let y = 686, c = 100; for (let k = 0; k < 15; k++) { if (k === 1) { y = 595; c = 92; } else if (k > 1) { const c2 = c * .83; y -= (c + c2) * .5 * 1.08; c = c2; } L.push([STKW[k % 3], y, c]); } return L; })();
S(53.45, 'stack', (u, d) => {
  const t = 53.45 + u;
  bg('#131316'); glow(W2, 420, 700, 380, '#3a3a44', .5);
  for (let i = 0; i < 10; i++) { const Rr = rng(i * 13 + 3); glow(Rr() * SW, Rr() * SH, 3, 3, '#ffffff', .4); }
  const rot = KS([[54.15, 0], [54.45, -3], [54.7, -6]], t), sc = KS([[54.1, 1], [54.45, .92], [54.7, .75]], t), sx = KS([[54.45, 0], [54.7, 260]], t);
  const wt = E.io((t - 54.4) / .2);
  X.save(); X.translate(640 + sx, 500); X.rotate(rot * Math.PI / 180); X.scale(sc, sc); X.translate(-640, -500);
  STKL.forEach(([w, y, c], k) => {
    const t0 = 53.4 + (k < 6 ? .065 * k : .39 + .035 * (k - 6)), p = E.o3((t - t0) / .17);
    if (p <= 0) return;
    const yy = lerp(-200, y, p), a = .62 + .38 * (1 - k / 14), v = (1 - p) * 260, zs = lerp(1.6, 1, p);
    const dr = () => {
      X.save(); X.translate(640, yy); X.scale(zs, zs); X.translate(-640, -yy);
      if (wt < 1) gl(w, { f: 'heavy', s: c / cap('heavy', 1), x: 640, y: yy, c: '#f2f2f6', a: a * (1 - wt) });
      if (wt > 0) gl(w, { f: 'light', s: c / cap('light', 1), x: 640, y: yy, c: '#f2f2f6', a: a * wt });
      X.restore();
    };
    if (v > 4) fx(dr, { dy: v, n: 10 }); else dr();
  });
  X.restore();
  if (t > 54.62) {
    const k = clamp((t - 54.62) / .08);
    rect(0, 0, SW, SH, '#9a9aa0', .85 * k);
    fxSlices(() => gW('TH', 'heavy', 520, 183, { x: 30, y: 275, al: 'l', c: '#0c0a0e', a: k }), step(t, 30) + 4, .6, 50);
  }
}, { push: 0, punch: false });

S(54.70, 'THEN THE', (u, d) => {
  const t = 54.7 + u;
  bg('#e6e6ea'); glow(W2, 300, 700, 380, '#ffffff', .3);
  const z = 1 + .05 * clamp((t - 54.8) / .9);
  X.save(); X.translate(560, 440); X.scale(z, z); X.translate(-560, -440);
  const [L, s] = lettersW('THEN', 'heavy', 1000, 6, 61), sy = 189 / cap('heavy', s);
  [...'THEN'].forEach((ch, i) => {
    const q = clamp((t - 54.66 - (i < 2 ? 0 : .04 * i)) / .08);
    if (q <= 0) return;
    const o = { f: 'heavy', s, sy, x: L[i][0], y: 305, c: '#0c0a0e' };
    if (q < 1) fx(() => gl(ch, o), { dx: 140 * (1 - q), n: 8 }); else gl(ch, o);
  });
  const [L2, s2] = lettersW('THE', 'heavy', 793, 6, 55), sy2 = 183 / cap('heavy', s2);
  [...'THE'].forEach((ch, i) => {
    const q = clamp((t - 54.95 - .03 * i) / .08);
    if (q <= 0) return;
    const o = { f: 'heavy', s: s2, sy: sy2, x: L2[i][0], y: 566, c: '#0c0a0e' };
    if (q < 1) fxSlices(() => gl(ch, o), step(t, 30) + i * 7, .7, 40 * (1 - q)); else gl(ch, o);
  });
  [[900, 55.17], [990, 55.3], [1080, 55.42]].forEach(([x, t0]) => { const q = E.back((t - t0) / .1); if (t > t0) circ(x, 643, 15 * q, '#0c0a0e'); });
  X.restore();
  if (t > 55.6) { const k = clamp((t - 55.6) / .12); post.hblur(120 * k); rect(0, 0, SW, SH, '#17181c', .85 * k); }
}, { push: 0, punch: false });

let CHKP = null;
function checkerPat() {
  if (!CHKP) { const c = mk(28, 28), g = c.getContext('2d'); g.fillStyle = '#dadade'; g.fillRect(0, 0, 28, 28); g.fillStyle = '#8c8c94'; g.fillRect(0, 0, 14, 14); g.fillRect(14, 14, 14, 14); CHKP = X.createPattern(c, 'repeat'); }
  return CHKP;
}
const ETAS = [[55.86, '02:59:10'], [56.0, '03:00:29'], [56.1, '03:09:06'], [56.2, '03:15:55'], [56.3, '03:33:20'], [56.4, '03:50:25'], [56.5, '04:12:37']];
function hourglass(x, y, h, rot) {
  X.save(); X.translate(x, y); X.rotate(rot); X.strokeStyle = '#f0f0f4'; X.fillStyle = '#f0f0f4'; X.lineWidth = 4; X.lineJoin = 'round';
  const w = h * .42;
  X.beginPath(); X.moveTo(-w, -h / 2); X.lineTo(w, -h / 2); X.lineTo(-w * .12, 0); X.lineTo(w, h / 2); X.lineTo(-w, h / 2); X.lineTo(w * .12, 0); X.closePath(); X.stroke();
  X.beginPath(); X.moveTo(-w * .6, h / 2 - 3); X.lineTo(w * .6, h / 2 - 3); X.lineTo(0, h * .12); X.closePath(); X.fill();
  X.restore();
}
S(55.72, 'RENDER', (u, d) => {
  const t = 55.72 + u;
  bg('#141417'); glow(W2, 360, 720, 400, '#45454f', .5);
  const z = KS([[55.8, 1], [56.45, 1.04]], t), rt = KS([[56.5, 0], [56.72, -9]], t), z2 = KS([[56.5, 1], [56.72, 1.3]], t);
  X.save(); X.translate(640, 400); X.rotate(rt * Math.PI / 180); X.scale(z * z2, z * z2); X.translate(-640, -400);
  const p = E.o3((t - 55.72) / .16);
  const dR = () => gW('RENDER.', 'heavy', 1144, 168, { x: 648, y: 265, c: checkerPat(), stroke: 2.5, sc: 'rgba(255,255,255,.92)', glow: ['rgba(255,255,255,.55)', 16] });
  if (p < 1) fx(dR, { dx: 400 * (1 - p), n: 10 }); else dR();
  const lbl = t < 55.82 ? 'RE' : t < 55.92 ? 'RENDERI' : 'RENDERING' + '.'.repeat(1 + Math.floor((t - 55.92) / .12) % 3);
  gl(lbl, { f: 'mono', s: 26, x: 76, y: 421, al: 'l', c: '#f0f0f4' });
  const pct = Math.floor(KEY([[55.9, 0], [56.0, 1], [56.2, 2], [56.4, 3]], t));
  if (t > 55.9) gl(pct + '%', { f: 'mono', s: 22, x: 1220, y: 403, al: 'r', c: '#f0f0f4' });
  rr(76, 450, 1144, 10, 5, null, 'rgba(255,255,255,.7)', 1.5);
  rr(76, 450, 12 + 1144 * pct / 100, 10, 5, '#ffffff');
  if (t > 55.86) {
    gl('ETA', { f: 'mono', s: 18, x: 213, y: 534, al: 'l', c: '#d8d8de' });
    hourglass(122, 610, 74, t > 56.15 && t < 56.32 ? (t - 56.15) / .17 * Math.PI : 0);
    let cur = ETAS[0][1], prevT = 0;
    ETAS.forEach(([tt, s2]) => { if (t >= tt) { cur = s2; prevT = tt; } });
    const gR = rng(step(t, 30) * 7 + 3), gq = t - prevT < .04 ? cur.replace(/\d/g, ch => gR() < .45 ? String(Math.floor(gR() * 10)) : ch) : cur;
    const dE = () => gl(gq, { f: 'mono', s: 146, x: 213, y: 610, al: 'l', c: '#f2f2f6', glow: ['rgba(255,255,255,.45)', 12] });
    if (t - prevT < .05) fxSlices(dE, step(t, 30) * 3 + 1, .5, 20); else dE();
  }
  X.restore();
  if (t > 56.45) {
    const lq = E.o3((t - 56.45) / .07), x0 = 15, y0 = 534, x1 = 1250, y1 = 290;
    const xe = lerp(x0, x1, lq), ye = lerp(y0, y1, lq);
    laser(x0, y0, xe, ye, 1);
    if (t < 56.6) { spray(xe, ye, t, 7, 22, 90, 1); spray(560, 427, t, 9, 18, 80, clamp((t - 56.5) / .03)); }
    const bw = KS([[56.56, 0], [56.72, 300]], t);
    if (bw > 1) {
      const nx = -(y1 - y0), ny = x1 - x0, nl = Math.hypot(nx, ny), ux = nx / nl * bw / 2, uy = ny / nl * bw / 2;
      X.save(); X.globalCompositeOperation = 'lighter'; X.beginPath(); X.moveTo(x0 - 600 + ux, y0 + 240 + uy); X.lineTo(x1 + 600 + ux, y1 - 240 + uy); X.lineTo(x1 + 600 - ux, y1 - 240 - uy); X.lineTo(x0 - 600 - ux, y0 + 240 - uy); X.closePath();
      X.fillStyle = 'rgba(210,16,42,.85)'; X.shadowColor = '#ff2040'; X.shadowBlur = 40 * R.res; X.fill(); X.restore();
      post.hblur(60 * clamp((t - 56.6) / .1));
    }
  }
}, { push: 0, punch: false });

function sunNeon(x, y, r, a = 1) {
  X.save(); X.translate(x, y); X.globalAlpha *= a; X.lineJoin = 'round';
  const petals = () => { X.beginPath(); for (let i = 0; i < 10; i++) { const an = i * Math.PI / 5 - Math.PI / 2, L = r * (i % 2 ? .78 : 1), wv = r * .11, ca = Math.cos(an), sa = Math.sin(an); X.moveTo(ca * r * .16 - sa * wv * .4, sa * r * .16 + ca * wv * .4); X.quadraticCurveTo(ca * L * .6 - sa * wv, sa * L * .6 + ca * wv, ca * L, sa * L); X.quadraticCurveTo(ca * L * .6 + sa * wv, sa * L * .6 - ca * wv, ca * r * .16 + sa * wv * .4, sa * r * .16 - ca * wv * .4); } };
  petals(); X.strokeStyle = 'rgba(255,40,70,.55)'; X.lineWidth = 7; X.shadowColor = '#ff1a40'; X.shadowBlur = 22 * R.res; X.stroke();
  petals(); X.shadowBlur = 6 * R.res; X.strokeStyle = '#ff5a72'; X.lineWidth = 2.6; X.stroke();
  petals(); X.shadowBlur = 0; X.strokeStyle = 'rgba(255,225,230,.9)'; X.lineWidth = 1; X.stroke();
  X.restore();
}
function claudeMark(cx, cy, w, ch, o = {}) {
  const a = o.a ?? 1, tr = ch * .07;
  if (o.orn !== false) { sunNeon(cx - w / 2 - ch * .46, cy + ch * .04, ch * .5, a * (o.oa ?? 1)); sunNeon(cx + w / 2 + ch * .46, cy + ch * .04, ch * .5, a * (o.oa ?? 1)); }
  gW(BRAND, 'brandm', w, ch, { x: cx + ch * .03, y: cy + ch * .05, tr, c: 'rgba(30,0,6,.6)', a });
  gW(BRAND, 'brandm', w, ch, { x: cx, y: cy, tr, c: o.c || '#f7f4f6', glow: ['rgba(255,235,240,.45)', 7], a });
}
function sparkBurst(x, y, t, t0, seed, n = 22, a = 1) {
  const age = t - t0; if (age < 0 || age > .45) return;
  const Rr = rng(seed);
  X.save(); X.globalCompositeOperation = 'lighter'; X.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const an = Rr() * 6.283, sp = 260 + Rr() * 520, life = .2 + Rr() * .25, k = age / life; if (k >= 1) { Rr(); continue; }
    const d = sp * age * (1 - .5 * k), px = x + Math.cos(an) * d, py = y + Math.sin(an) * d + 260 * age * age, ln = 4 + 10 * (1 - k);
    X.globalAlpha = a * (1 - k) * (.5 + .5 * Rr()); X.strokeStyle = i % 3 ? '#ffd9c0' : '#ff8a9c'; X.lineWidth = 1.6;
    X.beginPath(); X.moveTo(px, py); X.lineTo(px - Math.cos(an) * ln, py - Math.sin(an) * ln); X.stroke();
  }
  X.restore();
}
function ovalBg(a = 1) {
  X.save(); X.globalAlpha *= a; X.translate(640, 430); X.scale(1, .56);
  const g = X.createRadialGradient(0, 0, 0, 0, 0, 640);
  g.addColorStop(0, '#c4112b'); g.addColorStop(.5, '#a30c23'); g.addColorStop(.8, '#4a0510'); g.addColorStop(1, 'rgba(10,1,3,0)');
  X.fillStyle = g; X.fillRect(-660, -660, 1320, 1320); X.restore();
}
S(56.72, 'HERE?', (u, d) => {
  const t = 56.72 + u;
  bg('#070205');
  X.save(); X.translate(640, 420); X.rotate(-12 * Math.PI / 180);
  const ba = 1 - clamp((t - 57.5) / .15);
  glow(0, 0, 900, 170, '#c8102a', 1.0 * ba); glow(0, 0, 700, 90, '#ff2a45', .5 * ba);
  line(-900, -24, 900, -24, '#ff6a7a', 2, .8 * ba, 6);
  X.restore();
  const ov = clamp((t - 57.6) / .2);
  if (ov > 0) { ovalBg(ov); dots(.06 * ov, '#ff8a9a', 22); }
  bokeh(t, 8, 71, '#ff6a40', .45, [0, 420, SW, SH]);
  const red = t < 57.46 ? 0 : t < 57.7 ? clamp((t - 57.46) / .03) : 1 - clamp((t - 57.7) / .14);
  if (red > 0) { rect(0, 0, SW, SH, '#cf1630', red); glow(640, 380, 700, 360, '#ff4050', .25 * red); }
  const q = E.io((t - 57.45) / .4);
  const hx = KS([[56.75, 646], [57.2, 640], [57.42, 600]], t), hy = KS([[56.75, 397], [57.2, 427], [57.45, 440]], t), hw = KS([[56.72, 1300], [56.8, 1037], [57.2, 1067]], t);
  const pe = E.o3((t - 56.72) / .08);
  if (t < 57.45) {
    const dH = () => gW('HERE?', 'heavy', hw, 152, { x: hx, y: hy, rot: -10, c: '#f6f2f4', glow: ['rgba(255,60,90,.6)', 18] });
    if (pe < 1) fx(dH, { dx: 260 * (1 - pe) + 1, n: 8 }); else dH();
  } else if (q < 1) {
    const dG = () => {
      gW('HERE?', 'heavy', hw * 1.05, 160, { x: hx + 20, y: lerp(hy, 90, q), rot: -10, c: '#ffd8de', a: .62 * (1 - q) });
      gW('HERE?', 'heavy', hw * 1.05, 160, { x: hx + 20, y: lerp(hy, 820, q), rot: -10, sy: -1, c: '#ffd8de', a: .5 * (1 - q) });
    };
    fx(dG, { dy: 160 * Math.sin(Math.PI * Math.min(q * 1.5, 1)) + 1, n: 10 });
  }
  if (t < 56.86) spray(1000, 380, t, 3, 26, 120, 1 - clamp((t - 56.72) / .14));
  if (t > 57.46) {
    const ci = E.o3((t - 57.46) / .16), z = lerp(1.12, 1, ci) * (1 + .025 * clamp((t - 57.7) / .65)), ex = clamp((t - 58.35) / .12);
    const sil = clamp((t - 57.62) / .12);
    const dC = () => { X.save(); X.translate(640, 440); X.scale(z, z); X.translate(-640, -440); claudeMark(640, 440, 930, 136, { oa: clamp((t - 57.6) / .15), c: sil < 1 ? `rgb(${lerp(205, 247, sil) | 0},${lerp(210, 244, sil) | 0},${lerp(222, 246, sil) | 0})` : undefined }); X.restore(); };
    const la = clamp((t - 57.47) / .04) * (1 - ex) * (t > 58.05 ? 1 - .4 * clamp((t - 58.05) / .2) : 1);
    const y0 = KS([[57.47, 540], [57.95, 448]], t), y1 = KS([[57.47, 350], [57.95, 340], [58.15, 448]], t);
    if (la > 0) laser(0, y0, SW, y1, .42 * la);
    if (ci < 1 || ex > 0) fx(dC, { dx: -520 * ex + 1, n: 10 }); else dC();
    sparkBurst(935, lerp(y0, y1, 935 / SW) - 6, t, 57.6, 11, 24, 1 - ex);
    sparkBurst(330, lerp(y0, y1, 330 / SW) + 60, t, 57.66, 13, 20, 1 - ex);
    sparkBurst(960, 300, t, 57.86, 17, 18, 1 - ex);
    sparkBurst(300, 560, t, 57.93, 19, 16, 1 - ex);
  }
}, { push: 0, punch: false });

const PGY = { P: [[58.5, 442], [59.18, 442], [59.3, 342], [59.6, 351], [60.1, 351], [60.2, 266]], G: [[59.3, 534], [60.1, 534], [60.2, 442]] };
function star4(x, y, r, c) { X.save(); X.translate(x, y); X.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rr2 = i % 2 ? r * .28 : r; X.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } X.closePath(); X.fillStyle = c; X.shadowColor = c; X.shadowBlur = 16 * R.res; X.fill(); X.restore(); }
S(58.47, 'PROMPT GENERATE RENDER', (u, d) => {
  const t = 58.47 + u;
  bg('#060204');
  const bx = KS([[58.5, 360], [59.0, 260], [60.0, 300]], t);
  glow(bx, 430, 440, 340, '#c80f2a', .95); glow(bx, 430, 220, 160, '#ff2a45', .35);
  bokeh(t, 6, 81, '#ff5a40', .5);
  const ex = clamp((t - 60.75) / .13);
  const scene = () => {
    const py = KS(PGY.P, t), gy = KS(PGY.G, t), ph = t < 59.2 ? 0 : t < 60.12 ? 1 : 2;
    const seg = (y0, y1, ts, dot) => { const g = E.o3((t - ts) / .18); if (g <= 0) return; laser(118, y0, 118, lerp(y0, y1, g), .7); if (dot && g > .9) circ(118, y1, 5, null, '#ff6070', 1.5); };
    seg(py - 64, -20, 58.47);
    if (ph === 0) seg(py + 64, py + 190, 58.55, true); else seg(py + 64, gy - 64, 59.27);
    if (t > 59.27) { if (ph === 1) seg(gy + 64, gy + 190, 59.32, true); else seg(gy + 64, 640 - 64, 60.12); }
    if (t > 60.12) seg(640 + 64, 640 + 170, 60.17, true);
    const pc = ph === 0 ? 122 : 140, pw = ph === 0 ? 1007 : 1022, pl = ph === 0 ? 222 : 213;
    const n = Math.min(6, Math.floor(KEY([[58.5, 1], [58.6, 4], [58.68, 6]], t)));
    const s = (pw) / (tw('PROMPT', 'heavy', 100) / 100), sy = pc / cap('heavy', s);
    const oP = { f: 'heavy', s, sy, x: pl, y: py, al: 'l' };
    if (ph === 0) gl('PROMPT'.slice(0, n), Object.assign({ c: '#f6f2f4', glow: ['rgba(255,255,255,.4)', 14] }, oP));
    else gl('PROMPT', Object.assign({ c: '#f6f2f4', hollow: true, stroke: 3, sc: '#f6f2f4' }, oP));
    if (ph === 0 && t > 58.68 && step(t, 30) % 8 < 5) rect(pl + tw('PROMPT', 'heavy', s) + 10, py - pc / 2, 16, pc, '#ff2a40');
    gl('>_', { f: 'mono', s: 70, x: 116, y: py, c: '#f6f2f4' }); circ(110, py, 4, '#ff6070');
    if (t > 59.27) {
      const q = clamp((t - 59.27) / .15), gs = 1022 / (tw('GENERATE', 'heavy', 100) / 100), gsy = 140 / cap('heavy', gs);
      const oG = { f: 'heavy', s: gs, sy: gsy, x: 229, y: gy, al: 'l' };
      const dG = () => ph === 2 ? gl('GENERATE', Object.assign({ hollow: true, stroke: 3, sc: '#e8ff5a' }, oG)) : gl('GENERATE', Object.assign({ c: '#e8ff5a', glow: ['rgba(200,255,80,.85)', 24] }, oG));
      if (q < 1) fxSlices(() => fx(dG, { dx: 160 * (1 - q), n: 8 }), step(t, 30) * 3 + 2, .7, 50 * (1 - q)); else dG();
      star4(122, gy, 34, '#e8ff5a');
      if (ph === 1) circ(122, gy, 62, null, 'rgba(255,90,110,.7)', 1.5);
    }
    if (t > 60.12) {
      const q = clamp((t - 60.12) / .15), rs = 1022 / (tw('RENDER', 'heavy', 100) / 100), rsy = 150 / cap('heavy', rs), solid = t > 60.28;
      const oR = { f: 'heavy', s: rs, sy: rsy, x: 213, y: 640, al: 'l' };
      const dRn = () => solid ? gl('RENDER', Object.assign({ c: '#f6f2f4', glow: ['rgba(255,255,255,.5)', 16] }, oR)) : gl('RENDER', Object.assign({ hollow: true, stroke: 3, sc: '#f6f2f4' }, oR));
      if (q < 1) fxSlices(dRn, step(t, 30) * 5 + 3, .7, 50 * (1 - q)); else dRn();
      X.save(); X.beginPath(); X.moveTo(105, 612); X.lineTo(145, 640); X.lineTo(105, 668); X.closePath(); X.fillStyle = '#ff2a40'; X.shadowColor = '#ff2a40'; X.shadowBlur = 14 * R.res; X.fill(); X.restore();
      circ(122, 640, 62, null, 'rgba(255,90,110,.6)', 1.5, 1 - clamp((t - 60.4) / .2));
    } else if (ph === 0) circ(116, py, 62, null, 'rgba(255,90,110,.7)', 1.5);
  };
  if (ex > 0) fxSlices(() => fx(scene, { dx: -500 * ex, n: 12 }), step(t, 30) * 3 + 5, .6, 80 * ex); else if (t > 59.15 && t < 59.25 || t > 60.08 && t < 60.15) fxSlices(scene, step(t, 30) + 11, .6, 50); else scene();
}, { push: 0, punch: false });

const VWIN = [137, 137, 1189, 710];
function playTri(x, y, h, dir, c) { X.save(); X.translate(x, y); X.scale(dir, 1); X.beginPath(); X.moveTo(-h * .42, -h / 2); X.lineTo(h * .5, 0); X.lineTo(-h * .42, h / 2); X.closePath(); const g = X.createLinearGradient(-h * .4, -h / 2, h * .5, h / 2); g.addColorStop(0, '#ff5a50'); g.addColorStop(1, '#e8102c'); X.fillStyle = c || g; X.shadowColor = '#ff2040'; X.shadowBlur = 16 * R.res; X.fill(); X.restore(); }
S(60.88, 'AND THIS VIDEO', (u, d) => {
  const t = 60.88 + u;
  bg('#030205');
  if (t < 61.0) { for (let i = 0; i < 9; i++) line(0, 300 + i * 22, SW, 300 + i * 22, 'rgba(255,255,255,.5)', 1.5, 1 - (t - 60.88) / .12); glow(640, 420, 200, 60, '#ff2a40', .8); return; }
  const g = E.io((t - 61.0) / .38), cx = 650, cy = 442;
  const x0 = lerp(cx - 60, VWIN[0], g), y0 = lerp(cy - 40, VWIN[1], g), x1 = lerp(cx + 60, VWIN[2], g), y1 = lerp(cy + 40, VWIN[3], g);
  const drift = KS([[61.4, 0], [62.9, 1]], t), wz = 1 + .03 * drift;
  X.save(); X.translate(663, 423); X.scale(wz, wz); X.translate(-663, -423 + 4 * Math.sin(t * 2));
  if (t < 61.4) for (let k = 7; k >= 1; k--) { const f = 1 - k * .08; rr(lerp(cx, x0, f), lerp(cy, y0, f), (x1 - x0) * f, (y1 - y0) * f, 18, null, 'rgba(230,200,220,.35)', 2); }
  X.save(); X.beginPath(); X.roundRect(x0, y0, x1 - x0, y1 - y0, 24);
  const bgG = X.createLinearGradient(x0, y0, x1, y1); bgG.addColorStop(0, '#0b0d28'); bgG.addColorStop(1, '#1d2468'); X.fillStyle = bgG; X.fill(); X.clip();
  for (let i = 0; i < 9; i++) { const Rr = rng(i * 11 + 5); glow(lerp(x0, x1, Rr()), lerp(y0, y1, Rr()), 12, 12, i % 3 ? '#ff3a50' : '#5a7aff', .6); }
  if (t > 61.3) { const n = Math.floor(clamp((t - 61.3) / .4) * 8), s = 381 / (tw('AND THIS', 'uib', 100) / 100); gl('AND THIS'.slice(0, n), { f: 'uib', s, x: 213, y: 268, al: 'l', c: '#f2f2f6' }); }
  if (t > 61.45) {
    const kx = KS([[61.45, 300], [62.6, 991], [63.0, 1000]], t);
    line(213, 665, kx, 665, '#ff2a40', 3); line(kx, 665, 1128, 665, 'rgba(255,255,255,.7)', 1.5); circ(kx, 665, 9, '#ffffff');
    gl('0:52 / 1:02', { f: 'mono', s: 17, x: 1128, y: 632, al: 'r', c: '#e8e8f0' });
  }
  if (t > 61.9) {
    const q = E.o3((t - 61.9) / .25);
    fx(() => gW('VIDEO', 'heavy', 717, 183, { x: 745 + (1 - q) * -120, y: 457, c: '#f6f2f4', glow: ['rgba(255,80,120,.6)', 20], a: clamp(q * 2) }), { dx: 320 * (1 - q) + 1, n: 10 });
    if (q < 1) rect(500, 400, 500 * (1 - q), 110, 'rgba(255,255,255,.5)', 1 - q);
  }
  X.restore();
  rr(x0, y0, x1 - x0, y1 - y0, 24, null, '#f2d6e0', 4);
  X.save(); X.shadowColor = '#ff6a90'; X.shadowBlur = 20 * R.res; rr(x0, y0, x1 - x0, y1 - y0, 24, null, 'rgba(255,190,210,.5)', 2); X.restore();
  const tx = lerp(cx, 260, g), ty = lerp(cy, 472, g), th = lerp(90, 183, g), dir = t > 62.75 ? Math.cos(clamp((t - 62.75) / .07) * Math.PI) : 1;
  playTri(tx, ty, th, Math.abs(dir) < .1 ? .1 * Math.sign(dir || 1) : dir);
  X.restore();
  if (t > 62.95) { post.slices(step(t, 30) * 5 + 1, 8, 70); if (t > 63.0) gl('FRO', { f: 'uib', s: 46, x: 213, y: 230, al: 'l', c: '#f2f2f6' }); }
}, { push: 0, punch: false });

const FCAM = [[63.1, 1, -140, 0], [63.5, 1, -21, 0], [63.8, 1, 0, 0], [64.42, 1, 0, 0], [64.6, 1.06, -220, 0], [64.75, 1.0, -520, 0], [64.9, .93, -660, 3], [65.0, .92, -682, 3], [65.22, .92, -690, 3], [65.45, .7, -150, 90], [65.6, .628, -61, 113], [66.0, .628, -45, 113], [66.12, .7, -500, 100]];
const FWIN = [1322, 162, 2051, 560];
function bulb(x, y, dq, fq) {
  X.save(); X.translate(x, y); X.lineCap = 'round'; X.lineJoin = 'round';
  if (fq > 0) { glow(0, -30, 140 * fq, 140 * fq, '#ff1c40', 1.1 * fq); X.beginPath(); X.arc(0, -40, 52, 0, 7); X.fillStyle = `rgba(255,40,70,${.9 * fq})`; X.fill(); glow(0, -40, 26, 26, '#ffffff', 1.4 * fq); }
  X.strokeStyle = '#f4f4f8'; X.lineWidth = 5; X.setLineDash([700 * dq, 2000]);
  X.beginPath(); X.arc(0, -40, 55, Math.PI * .72, Math.PI * 2.28); X.lineTo(22, 30); X.lineTo(-22, 30); X.closePath(); X.stroke();
  X.setLineDash([]);
  if (dq > .8) { for (const yy of [42, 54, 66]) line(-22, yy, 22, yy, '#f4f4f8', 5, (dq - .8) * 5); }
  if (fq > 0) { X.globalAlpha = fq; for (let i = 0; i < 9; i++) { const a = -Math.PI + i * Math.PI / 8; line(Math.cos(a) * 75, -40 + Math.sin(a) * 75, Math.cos(a) * 100, -40 + Math.sin(a) * 100, '#f4f4f8', 4); } X.strokeStyle = 'rgba(255,120,140,.6)'; X.lineWidth = 2; for (const r of [120, 150]) { X.beginPath(); X.arc(0, -10, r, 0, 7); X.stroke(); } }
  X.restore();
}
function thumb(t, x0, y0, x1, y1) {
  const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  X.save(); X.beginPath(); X.roundRect(x0, y0, w, h, 22); X.clip();
  if (t < 65.05) { const g = X.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#6a1a30'); g.addColorStop(1, '#3a0a18'); X.fillStyle = g; X.fillRect(x0, y0, w, h); X.save(); X.translate(cx, cy); X.beginPath(); X.moveTo(-28, -36); X.lineTo(36, 0); X.lineTo(-28, 36); X.closePath(); X.strokeStyle = '#f4f4f8'; X.lineWidth = 5; X.stroke(); X.restore(); }
  else if (t < 65.65) { const g = X.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#ff4a5a'); g.addColorStop(1, '#d81830'); X.fillStyle = g; X.fillRect(x0, y0, w, h); playTri(cx, cy, 90, 1, '#ffffff'); }
  else if (t < 65.78) { X.fillStyle = '#4a0c18'; X.fillRect(x0, y0, w, h); gW('NO WAY.', 'heavy', w * .8, h * .22, { x: cx, y: cy, c: '#f6f2f4' }); }
  else if (t < 65.9) { X.fillStyle = '#ef3a4c'; X.fillRect(x0, y0, w, h); gW('KINETIC TYPE', 'heavy', w * .75, h * .12, { x: cx, y: cy, c: '#2a0408' }); }
  else if (t < 66.0) { X.fillStyle = '#ececf0'; X.fillRect(x0, y0, w, h); fxSlices(() => gW('KINETIC TYPE', 'heavy', w * .75, h * .12, { x: cx, y: cy, c: '#c8ff60' }), step(t, 30), .6, 20); }
  else { X.fillStyle = '#120a10'; X.fillRect(x0, y0, w, h); gW('GENERATE', 'heavy', w * .82, h * .2, { x: cx, y: cy, c: '#e8ff5a', glow: ['rgba(200,255,80,.8)', 18] }); }
  X.restore();
  rr(x0, y0, w, h, 22, null, '#f2d6e0', 4);
}
S(63.10, 'FROM THE FIRST IDEA', (u, d) => {
  const t = 63.1 + u;
  bg('#040205');
  const k = KC(FCAM, t, 1), ox = KC(FCAM, t, 2), oy = KC(FCAM, t, 3);
  for (let i = 0; i < 14; i++) { const Rr = rng(i * 7 + 21), bx = ((Rr() * 2600 + ox * .6) % 1500 + 1500) % 1500 - 100; glow(bx, Rr() * SH, 9, 9, '#ff2a40', .8); }
  const world = () => {
    X.translate(ox, oy); X.scale(k, k);
    const lw = 2 / k;
    line(244, 564, 2051, 564, '#ff2a40', 2.5 / k, .9);
    if (t < 64.2) line(244, 564, 1400, 564, 'rgba(255,255,255,.7)', lw);
    if (t > 64.95) for (let x = 300; x < 1320; x += 36) line(x, 576, x, 576 + ((x / 36 | 0) % 4 ? 8 : 16) / k, 'rgba(255,255,255,.6)', 1.2 / k);
    const fq = E.o3((t - 64.15) / .15), dq = clamp((t - 63.75) / .2);
    if (t < 64.15) { glow(244, 564, 26, 26, '#ff1c40', 1.6); circ(244, 564, 8, '#ff5060'); }
    if (dq > 0) bulb(259, 549, dq, fq);
    const full = 'FROM THE FIRST', n = Math.floor(KEY([[63.12, 4], [63.75, 4], [63.8, 8], [63.9, 12], [64.0, 14]], t)), fs = 564 / (tw(full, 'uib', 100) / 100);
    gl(full.slice(0, n), { f: 'uib', s: fs, x: 396, y: 290, al: 'l', c: '#f2f2f6' });
    if (n < 14 && step(t, 30) % 8 < 5) rect(396 + tw(full.slice(0, n), 'uib', fs) + 8, 300, 26, 5, '#f2f2f6');
    if (t > 64.18) { const q = E.o3((t - 64.18) / .12); fx(() => gW('IDEA', 'heavy', 777, 183, { x: 412 + 388, y: 427, c: '#f6f2f4', glow: ['rgba(255,70,110,.65)', 20], a: clamp(q * 2) }), { dx: 500 * (1 - q) + 1, n: 10 }); }
    if (t > 64.36 && t < 64.8) gl('TO', { f: 'uib', s: 52, x: lerp(656, 1786, E.io((t - 64.42) / .38)), y: 671, al: 'l', c: '#f2f2f6' });
    if (t > 64.78) gW('TO THE', 'uib', 248, 44, { x: 1786, y: 627, al: 'l', c: '#f2f2f6' });
    if (t > 64.62) thumb(t, ...FWIN);
    if (t > 65.05) {
      const q = E.o3((t - 65.05) / .18), [L, s] = lettersW('FINAL FRAME', 'heavy', 1111, 4, 947), sy = 100 / cap('heavy', s);
      [...'FINAL FRAME'].forEach((ch, i) => { const qi = E.o3((t - 65.05 - .015 * i) / .14); if (qi > 0) gl(ch, { f: 'heavy', s, sy, x: L[i][0], y: 742 + (1 - qi) * 120, c: '#f6f2f4', glow: ['rgba(255,70,110,.5)', 14] }); });
      if (t < 65.45) circ(2000, 520, 60 + (t - 65.05) * 200, null, 'rgba(255,255,255,.4)', 2 / k);
    }
  };
  if (t < 63.95) {
    const rq = E.o3((t - 63.1) / .7), wx = lerp(640, 1200, rq), wy = lerp(150, 175, rq), ww = lerp(1050, 700, rq), wh = lerp(560, 400, rq), fa = 1 - clamp((t - 63.75) / .2);
    for (let i = 4; i >= 0; i--) rr(wx + i * 9 * (1 - rq * .5), wy + i * 3, ww, wh, 22, null, `rgba(242,214,224,${(i ? .18 : .85) * fa})`, i ? 1.5 : 3);
  }
  const v = dpf(tt => KC(FCAM, tt, 2), t);
  if (Math.abs(v) > 4) fx(world, { dx: v * 1.3, n: 12 }); else { X.save(); world(); X.restore(); }
  if (t > 66.0) post.hblur(180 * clamp((t - 66.0) / .12));
}, { push: 0, punch: false });

S(66.12, 'MADE WITH ONE PROMPT', (u, d) => {
  const t = 66.12 + u;
  const red = t > 66.48;
  if (!red) {
    bg('#3a0812'); glow(W2 + 100, 400, 700, 420, '#b0142c', .8);
    if (t < 66.27) { const q = E.i3((t - 66.12) / .15); for (let k = 0; k < 8; k++) { const f = 1 + q * 1.6 + k * .1; rr(640 - 229 * f, 340 - 125 * f, 458 * f, 250 * f, 22 * f, null, 'rgba(255,190,200,.45)', 3); } }
    for (let r = 80; r < 700; r += 70) circ(W2 + 100, 400, r + (t - 66.12) * 120, null, 'rgba(255,120,140,.12)', 2);
    if (t > 66.25) { const n = Math.floor(clamp((t - 66.25) / .15) * 9), str = 'MADE WITH'.slice(0, n); const dM = () => gl(str, { f: 'light', s: 120, x: 101, y: 451, al: 'l', c: '#f6f2f4', tr: 6 }); if (t > 66.38) fx(dM, { dx: 200, n: 8 }); else dM(); }
  } else {
    bg('#ee3a4c'); glow(W2, 300, 720, 400, '#ff8a90', .2);
    const zq = E.o3((t - 66.5) / .22), cz = 1 + .02 * clamp((t - 66.75) / .8), ex = clamp((t - 67.55) / .2);
    const sceneM = () => {
      X.translate(640, 400); X.scale(cz, cz); X.translate(-640, -400);
      gl('MADE WITH', { f: 'ui4', s: 30, x: 76, y: 192, al: 'l', c: '#2a0408', tr: 6 });
      if (t > 66.95) line(400, 192, lerp(400, 1200, E.io((t - 66.95) / .35)), 192, 'rgba(40,4,8,.6)', 1.5);
      const sc1 = lerp(1.6, 1, zq);
      X.save(); X.translate(657, 357); X.scale(sc1, sc1); X.translate(-657, -357);
      gW('ONE', 'heavy', 1150, 259, { x: 657, y: 357, c: '#140205' });
      X.restore();
      if (t > 66.75) { const q = E.o3((t - 66.75) / .1); gW('PROMPT.', 'heavy', 1174, 175, { x: 663, y: 632 + (1 - q) * 150, c: '#140205' }); }
    };
    if (zq < 1 || ex > 0) fx(sceneM, { dx: 400 * ex + 120 * (1 - zq) + 1, dy: 120 * ex, n: 12 }); else { X.save(); sceneM(); X.restore(); }
    if (ex > .4) post.zoomblur(.5 * ex, 640, 400);
    if (t > 67.72) { const hq = E.i3((t - 67.72) / .11), r = 40 + 1100 * hq; const g = X.createRadialGradient(640, 400, r * .6, 640, 400, r); g.addColorStop(0, '#020103'); g.addColorStop(1, 'rgba(2,1,3,0)'); X.fillStyle = g; X.fillRect(-200, -200, SW + 400, SH + 400); }
  }
}, { push: 0, punch: false });

function extrF(x, y, ch, c, layers, a = 1) {
  for (let i = layers; i >= 1; i--) gW('F', 'heavy', ch * .78, ch, { x: x + i * 3, y: y + i * 2, al: 'l', c: `rgb(${60 + i * 8},${60 + i * 8},${66 + i * 8})`, a });
  gW('F', 'heavy', ch * .78, ch, { x, y, al: 'l', c, a });
}
S(67.83, 'ONE PROMPT F', (u, d) => {
  const t = 67.83 + u;
  bg('#030204');
  const q = E.o3((t - 67.83) / .12);
  fx(() => { gW('ONE', 'heavy', 320, 107, { x: 1220 + (1 - q) * 300, y: 366, al: 'r', c: '#f6f2f4' }); gW('PROMPT', 'heavy', 760, 107, { x: 1210 + (1 - q) * 360, y: 518, al: 'r', c: '#f6f2f4' }); circ(1232 + (1 - q) * 360, 560, 11, '#ff2a40'); }, { dx: 300 * (1 - q) + 1, n: 10 });
  if (t > 67.95) {
    const fq = E.o3((t - 67.95) / .15), ch = lerp(428, 305, fq), y = lerp(488, 411, fq);
    glow(232, 410, 320 * fq, 300 * fq, '#ff2a40', .7 * fq);
    extrF(lerp(107, 110, fq), y, ch, '#f6f2f4', 8);
  }
}, { push: 0, punch: false });

const FUK = [[68.17, 113, 330, 404], [68.6, 107, 290, 404], [69.0, 88, 183, 442], [69.2, 91, 137, 450], [69.7, 76, 152, 473]];
S(68.17, 'FUUUU', (u, d) => {
  const t = 68.17 + u;
  bg('#ee3a4c');
  const lt = clamp((t - 69.05) / .25);
  if (lt > 0) { const g = X.createLinearGradient(0, 0, 1100, 0); g.addColorStop(0, `rgba(250,232,228,${lt})`); g.addColorStop(1, 'rgba(250,232,228,0)'); X.fillStyle = g; X.fillRect(-200, -200, SW + 400, SH + 400); }
  const rq = clamp((t - 68.17) / .08);
  if (rq < 1) { rect(0, 0, SW, SH, '#030204', 1 - rq); }
  const fl = KC(FUK, t, 1), ch = KC(FUK, t, 2), fy = KC(FUK, t, 3), s = ch / cap('heavy', 1), fw = tw('F', 'heavy', s), uw = tw('U', 'heavy', s);
  if (lt > 0) for (const dy of [-190, 190]) gl('F', { f: 'heavy', s, x: fl, y: fy + dy * ch / 152, al: 'l', hollow: true, stroke: 1.5, sc: `rgba(120,100,105,${.5 * lt})` });
  if (t < 68.5) for (let r = 0; r < 5; r++) circ(fl + fw + uw * .7, fy, 60 + r * 40 + (t - 68.17) * 300, null, 'rgba(40,4,8,.35)', 1.5);
  gl('F', { f: 'heavy', s, x: fl, y: fy, al: 'l', c: '#140205' });
  const nU = Math.floor(KEY([[68.25, 1], [68.4, 2], [68.5, 3], [68.7, 4], [68.9, 5], [69.1, 6], [69.4, 8]], t)), crisp = t > 69.62;
  for (let i = 0; i < nU; i++) {
    const x = fl + fw + i * uw * 1.02, age = t - (68.25 + i * .12), white = !crisp && i === nU - 1 && age < .2;
    const o = { f: 'heavy', s, x, y: fy, al: 'l', c: white ? '#f6f2f4' : '#140205' };
    if (crisp) gl('U', o); else fx(() => gl('U', o), { dx: 180 + 60 * Math.sin(i), n: 10, c: .2 });
  }
  if (rq < 1) fx(() => { gW('ONE', 'heavy', 320, 107, { x: 1220 + rq * 300, y: 366, al: 'r', c: '#f6f2f4', a: 1 - rq }); gW('PROMPT', 'heavy', 760, 107, { x: 1210 + rq * 360, y: 518, al: 'r', c: '#f6f2f4', a: 1 - rq }); }, { dx: 300, n: 8 });
}, { push: 0, punch: false });

S(69.78, 'black 2', () => bg('#020103'), { punch: false, nocut: true, push: 0 });

S(70.05, 'end card', (u, d) => {
  const t = 70.05 + u;
  bg('#070308');
  const gk = clamp((t - 70.15) / .25), z = 1 + .02 * clamp((t - 70.4) / 2);
  glow(640, 450, 660, 300, '#b30f4c', .95 * gk); glow(640, 450, 380, 160, '#ff2a78', .3 * gk);
  sparks(t, 40, 5, [0, 0, SW, SH], '#ff4060', 20, 3, .8 * gk);
  X.save(); X.translate(663, 457); X.scale(z, z); X.translate(-663, -457);
  if (t < 70.2) {
    const a = clamp((t - 70.08) / .04);
    laser(0, 457, SW, 457, .8 * a);
    const Rr = rng(step(t, 30) * 3 + 1); for (let i = 0; i < 12; i++) rect(200 + Rr() * 900, 445 + Rr() * 20, 10 + Rr() * 40, 6 + Rr() * 10, '#f6f2f4', .7 * a);
  } else {
    laser(0, 457, 229, 457, .8); laser(1113, 457, SW, 457, .8);
    const q = clamp((t - 70.2) / .15);
    const dC = () => claudeMark(663, 457, 820, 118);
    if (q < 1) { fxSlices(dC, step(t, 30) * 7 + 2, .7, 50 * (1 - q)); gW(BRAND, 'brandm', 820, 118, { x: 663 + 10 * (1 - q), y: 450, tr: 8.3, hollow: true, stroke: 2, sc: '#f6f2f4', a: 1 - q }); } else dC();
    if (t > 70.6) { const nq = clamp((t - 70.6) / .14), dN = () => gW(NAME, 'uib', 300, 34, { x: 655, y: 342, c: '#f6f2f4', glow: ['rgba(255,255,255,.35)', 10] }); if (nq < 1) fxSlices(dN, step(t, 30) + 5, .7, 30 * (1 - nq)); else dN(); }
    if (t > 70.75) { const mq = clamp((t - 70.75) / .14), dM = () => gW('✳ Claude Motion', 'uib', 336, 30, { x: 670, y: 564, c: '#f6f2f4', glow: ['rgba(255,255,255,.3)', 8] }); if (mq < 1) fxSlices(dM, step(t, 30) + 9, .7, 30 * (1 - mq)); else dM(); }
  }
  X.restore();
}, { push: 0, punch: false });

S(72.50, 'end', () => bg('#000000'), { punch: false, nocut: true });

const DRK = [[50.5, 68], [52.5, 68], [55, 73], [57, 78], [60, 82], [62, 85], [64, 89], [72.6, 91]];
SHOTS.forEach(sh => { if (sh.t >= 50.49 && !sh.cam) sh.cam = u => ({ y: -KS(DRK, sh.t + u) }); });
