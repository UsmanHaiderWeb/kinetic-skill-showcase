'use strict';
const W2 = SW / 2, H2 = SH / 2;
const jit = (seed, amp) => { const r = rng(seed + Math.floor(GT * FPS) * 131); return [(r() - .5) * 2 * amp, (r() - .5) * 2 * amp]; };
const beat = (u, t0, frames = 2) => u >= t0 && u < t0 + frames / FPS;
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
const KEY = (K, u) => { if (u <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (u <= K[i][0]) { const f = (u - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * f; } return K[K.length - 1][1]; };
const KS = (K, u) => { if (u <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (u <= K[i][0]) { const f = (u - K[i - 1][0]) / (K[i][0] - K[i - 1][0]), e = f * f * (3 - 2 * f); return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * e; } return K[K.length - 1][1]; };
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
function cursor(x, y, s = 1) {
  X.save(); X.translate(x, y); X.scale(s, s); X.beginPath();
  [[0, 0], [0, 34], [9, 26], [16, 41], [22, 38], [15, 24], [27, 24]].forEach(([a, b], i) => i ? X.lineTo(a, b) : X.moveTo(a, b));
  X.closePath(); X.fillStyle = '#fff'; X.fill(); X.lineWidth = 2; X.strokeStyle = '#111'; X.stroke(); X.restore();
}
function sunNeon(x, y, r, a = 1) {
  X.save(); X.translate(x, y); X.globalAlpha *= a; X.lineJoin = 'round';
  const petals = () => { X.beginPath(); for (let i = 0; i < 10; i++) { const an = i * Math.PI / 5 - Math.PI / 2, L = r * (i % 2 ? .78 : 1), wv = r * .11, ca = Math.cos(an), sa = Math.sin(an); X.moveTo(ca * r * .16 - sa * wv * .4, sa * r * .16 + ca * wv * .4); X.quadraticCurveTo(ca * L * .6 - sa * wv, sa * L * .6 + ca * wv, ca * L, sa * L); X.quadraticCurveTo(ca * L * .6 + sa * wv, sa * L * .6 - ca * wv, ca * r * .16 + sa * wv * .4, sa * r * .16 - ca * wv * .4); } };
  petals(); X.strokeStyle = 'rgba(255,40,70,.55)'; X.lineWidth = 7; X.shadowColor = '#ff1a40'; X.shadowBlur = 22 * R.res; X.stroke();
  petals(); X.shadowBlur = 6 * R.res; X.strokeStyle = '#ff5a72'; X.lineWidth = 2.6; X.stroke();
  petals(); X.shadowBlur = 0; X.strokeStyle = 'rgba(255,225,230,.9)'; X.lineWidth = 1; X.stroke();
  X.restore();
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
