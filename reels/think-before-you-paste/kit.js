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

const C = { bg: '#092f34', bg2: '#06252a', deep: '#041b1f', mid: '#0f404a', ring: '#145560', green: '#42af59', lime: '#62d17c', cream: '#f3f1eb', paper: '#fbfaf6', amber: '#fdbc43', red: '#ef5350', wine: '#3a2427', teal: '#1e8b90', ink: '#0b2328', mute: '#8fb0b0', line: '#d9d5cc' };
E.spr = x => { x = clamp(x); return x >= 1 ? 1 : 1 - Math.exp(-6.2 * x) * Math.cos(10.5 * x); };
E.qo = x => 1 - Math.pow(1 - clamp(x), 4);
const pr = (t, a, b) => clamp((t - a) / (b - a));
function tealBg(t, o = {}) {
  bg(o.c || C.bg);
  const k = o.k ?? 1;
  glow(SW * .74 + Math.sin(t * .23) * 70, SH * .4 + Math.cos(t * .19) * 50, 640, 470, '#11606a', .30 * k);
  glow(SW * .18 + Math.cos(t * .17) * 60, SH * .86 + Math.sin(t * .21) * 30, 560, 300, '#1b7a52', .16 * k);
  dots(.028 * k, '#bfeeea', 28);
  X.save(); const g = X.createRadialGradient(SW / 2, SH / 2, SH * .35, SW / 2, SH / 2, SW * .78);
  g.addColorStop(0, 'rgba(2,14,16,0)'); g.addColorStop(1, 'rgba(2,14,16,.55)'); X.fillStyle = g; X.fillRect(-200, -200, SW + 400, SH + 400); X.restore();
  if (o.motes !== false) motes(t, 26, o.seed || 3, .35 * k);
}
function motes(t, n, seed, a = .4) {
  const Rr = rng(seed);
  X.save(); X.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const x0 = Rr() * SW, y0 = Rr() * SH, sp = 6 + Rr() * 14, r = 1 + Rr() * 2.2, ph = Rr() * 6.28;
    const x = (x0 + Math.sin(t * .3 + ph) * 30 + SW) % SW, y = ((y0 - t * sp) % SH + SH) % SH;
    X.globalAlpha = a * (.35 + .65 * (.5 + .5 * Math.sin(t * 1.3 + ph)));
    X.drawImage(sprite('#8fe8d8'), x - r * 3, y - r * 3, r * 6, r * 6);
  }
  X.restore();
}
function shadowed(fn, blur, oy, a = .35, col = '0,10,12') {
  X.save(); const z = Math.hypot(X.getTransform().a, X.getTransform().b);
  X.shadowColor = `rgba(${col},${a})`; X.shadowBlur = blur * z; X.shadowOffsetY = oy * z; fn(); X.restore();
}
function card(x, y, w, h, r, fill, o = {}) {
  if (o.sh !== false) shadowed(() => { X.beginPath(); X.roundRect(x, y, w, h, r); X.fillStyle = fill; X.fill(); }, o.blur ?? 40, o.oy ?? 18, o.sa ?? .38);
  X.save(); X.beginPath(); X.roundRect(x, y, w, h, r); X.fillStyle = fill; X.fill();
  if (o.stroke) { X.lineWidth = o.lw || 1.5; X.strokeStyle = o.stroke; X.stroke(); }
  X.restore();
}
function parrot(x, y, r, o = {}) {
  const k = r / 295;
  X.save(); X.translate(x, y); if (o.rot) X.rotate(o.rot); X.scale(k, k); X.globalAlpha *= o.a ?? 1;
  X.beginPath(); X.arc(0, 0, 295, 0, 7); X.fillStyle = '#278a8f'; X.fill(); X.clip();
  X.fillStyle = '#56b867'; X.beginPath(); X.ellipse(45, -40, 212, 216, 0, 0, 7); X.fill(); X.fillRect(-125, -40, 330, 360);
  X.fillStyle = '#0e7491'; X.beginPath(); X.ellipse(150, 178, 140, 128, -.25, 0, 7); X.fill();
  X.fillStyle = '#17262a'; X.beginPath(); X.ellipse(-128, 12, 58, 48, .3, 0, 7); X.fill();
  X.fillStyle = '#febb49'; X.beginPath(); X.moveTo(-88, -165); X.bezierCurveTo(-175, -160, -240, -95, -242, -20); X.bezierCurveTo(-243, 15, -228, 38, -208, 52); X.bezierCurveTo(-205, 10, -180, -25, -135, -42); X.lineTo(-82, -62); X.closePath(); X.fill();
  X.strokeStyle = '#17262a'; X.lineWidth = 16; X.lineCap = 'round'; X.beginPath(); X.moveTo(-96, -160); X.quadraticCurveTo(-60, -150, -70, -90); X.stroke();
  const bl = o.blink ?? 1;
  X.fillStyle = '#f4f4ee'; X.beginPath(); X.ellipse(18, -95, 88, 88 * bl, 0, 0, 7); X.fill();
  if (bl > .2) { X.fillStyle = '#1f2d33'; X.beginPath(); X.ellipse(12 + (o.look || 0) * 14, -100, 40, 40 * bl, 0, 0, 7); X.fill(); X.fillStyle = '#ffffff'; X.beginPath(); X.arc(0 + (o.look || 0) * 14, -114, 10, 0, 7); X.fill(); }
  X.restore();
}
function brandMark(x, y, s, o = {}) {
  parrot(x, y, s * .72, o);
  gl('nimdio', { f: 'fx8', s: s * 1.02, x: x + s * 1.18, y: y + s * .02, al: 'l', c: o.c || C.cream, a: o.a ?? 1 });
}
const ICO = {
  clip: ['R 8 2 8 4 1', 'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2', 'M12 11h4', 'M12 16h4', 'M8 11h.01', 'M8 16h.01'],
  building: ['M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z', 'M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2', 'M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2', 'M10 6h4', 'M10 10h4', 'M10 14h4', 'M10 18h4'],
  history: ['M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8', 'M3 3v5h5', 'M12 7v5l4 2'],
  eye: ['M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0', 'O 12 12 3'],
  shield: ['M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z'],
  shieldok: ['M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z', 'm9 12 2 2 4-4'],
  scale: ['m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z', 'm2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z', 'M7 21h10', 'M12 3v18', 'M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2'],
  users: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'O 9 7 4', 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  idcard: ['R 2 5 20 14 2', 'M16 10h2', 'M16 14h2', 'M6.17 15a3 3 0 0 1 5.66 0', 'O 9 11 2'],
  key: ['M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z', 'O 16.5 7.5 .5'],
  lock: ['R 3 11 18 11 2', 'M7 11V7a5 5 0 0 1 10 0v4'],
  file: ['M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z', 'M14 2v4a2 2 0 0 0 2 2h4', 'M10 9H8', 'M16 13H8', 'M16 17H8'],
  chart: ['M3 3v16a2 2 0 0 0 2 2h16', 'M18 17V9', 'M13 17V5', 'M8 17v-3'],
  gavel: ['m14.5 12.5-8 8a2.119 2.119 0 1 1-3-3l8-8', 'm16 16 6-6', 'm8 8 6-6', 'm9 7 8 8', 'm21 11-8-8'],
  rocket: ['M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z', 'm12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z', 'M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0', 'M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5'],
  check: ['M20 6 9 17l-5-5'],
  x: ['M18 6 6 18', 'm6 6 12 12'],
  alert: ['m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3', 'M12 9v4', 'M12 17h.01'],
  mega: ['m3 11 18-5v12L3 14v-3z', 'M11.6 16.8a3 3 0 1 1-5.8-1.6'],
  phone: ['M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z'],
  spark: ['M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z'],
  cash: ['R 2 6 20 12 2', 'O 12 12 2', 'M6 12h.01', 'M18 12h.01'],
  card: ['R 2 5 20 14 2', 'M2 10h20'],
  user: ['M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2', 'O 12 7 4'],
  send: ['m22 2-7 20-4-9-9-4Z', 'M22 2 11 13'],
  bot: ['M12 8V4H8', 'R 4 8 16 12 2', 'M2 14h2', 'M20 14h2', 'M15 13v2', 'M9 13v2'],
  db: ['E 12 5 9 3', 'M3 5V19A9 3 0 0 0 21 19V5', 'M3 12A9 3 0 0 0 21 12'],
  headset: ['M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z', 'M21 16v2a4 4 0 0 1-4 4h-5'],
  dollar: ['M12 2v20', 'M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6'],
  eyeoff: ['M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49', 'M14.084 14.158a3 3 0 0 1-4.242-4.242', 'M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143', 'm2 2 20 20'],
  paste: ['M15 2H9a1 1 0 0 0-1 1v2c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V3c0-.6-.4-1-1-1Z', 'M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2M16 4h2a2 2 0 0 1 2 2v2M11 14h10', 'm17 10 4 4-4 4'],
  zap: ['M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z'],
  trend: ['M16 7h6v6', 'm22 7-8.5 8.5-5-5L2 17'],
};
const ICP = {};
function icoPaths(n) {
  if (ICP[n]) return ICP[n];
  return ICP[n] = ICO[n].map(d => {
    const a = d.split(' ');
    if (a[0] === 'R') { const [x, y, w, h, r] = a.slice(1).map(Number), p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }
    if (a[0] === 'O') { const [x, y, r] = a.slice(1).map(Number), p = new Path2D(); p.arc(x, y, r, 0, 7); return p; }
    if (a[0] === 'E') { const [x, y, rx, ry] = a.slice(1).map(Number), p = new Path2D(); p.ellipse(x, y, rx, ry, 0, 0, 7); return p; }
    return new Path2D(d);
  });
}
function ico(n, x, y, size, col, o = {}) {
  const k = size / 24;
  X.save(); X.translate(x, y); if (o.rot) X.rotate(o.rot); X.scale(k, k); X.translate(-12, -12);
  X.globalAlpha *= o.a ?? 1; X.strokeStyle = col; X.lineWidth = o.lw || 2; X.lineCap = 'round'; X.lineJoin = 'round';
  if (o.glow) { X.shadowColor = o.glow; X.shadowBlur = (o.gb || 12) * R.res * Math.hypot(X.getTransform().a, X.getTransform().b) / k / R.res; }
  const p = o.p ?? 1;
  if (p < 1) { X.setLineDash([80 * p + .01, 80]); }
  for (const P2 of icoPaths(n)) { if (o.fill) { X.fillStyle = o.fill; X.fill(P2); } X.stroke(P2); }
  X.restore();
}
function words(segs, x, y, o) {
  const f = o.f || 'fx8', s = o.s, ch = cap(f, s), st = o.st ?? .07, du = o.du ?? .55, t = o.t - (o.t0 || 0);
  X.save(); X.font = FS[f](s); X.letterSpacing = (o.tr || 0) + 'px';
  const toks = [];
  for (const sg of (typeof segs === 'string' ? [[segs, o.c || C.cream]] : segs)) {
    const [txt, col] = typeof sg === 'string' ? [sg, o.c || C.cream] : sg;
    for (const w of txt.split(' ')) if (w) toks.push([w, col]);
  }
  const sp = X.measureText(' ').width, ws = toks.map(tk => X.measureText(tk[0]).width);
  const tot = ws.reduce((a, b) => a + b, 0) + sp * (toks.length - 1);
  let cx = o.al === 'c' ? x - tot / 2 : o.al === 'r' ? x - tot : x;
  X.textBaseline = 'alphabetic'; X.textAlign = 'left';
  toks.forEach(([w, col], i) => {
    const q = o.out != null ? o.out : 0;
    const p = E.qo((t - i * st) / du), pe = E.i3(clamp((q * (toks.length * .5 + 1) - i * .5)));
    if (p > 0 && pe < 1) {
      X.save();
      if (o.mask !== false) { X.beginPath(); X.rect(cx - s * .1, y - ch * 1.5, ws[i] + s * .2, ch * 2.35); X.clip(); }
      X.globalAlpha *= (o.a ?? 1) * clamp(p * 1.6) * (1 - pe);
      X.fillStyle = col;
      X.fillText(w, cx, y + ch / 2 + (1 - p) * ch * 1.7 * (o.rise ?? 1) - pe * ch * 1.7);
      if (o.shine != null && col === (o.shineC || C.green)) {
        const sx = lerp(-200, tot + 200, o.shine);
        X.save(); X.globalCompositeOperation = 'source-atop'; const g = X.createLinearGradient(x + sx - 120, 0, x + sx + 120, 0);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(230,255,220,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        X.fillStyle = g; X.fillText(w, cx, y + ch / 2 + (1 - p) * ch * 1.7 * (o.rise ?? 1)); X.restore();
      }
      X.restore();
    }
    cx += ws[i] + sp;
  });
  X.restore();
  return tot;
}
function typed(str, n, x, y, o) {
  const f = o.f || 'fx5', s = o.s, ch = cap(f, s), sub = str.slice(0, Math.floor(n));
  X.save(); X.font = FS[f](s); X.letterSpacing = (o.tr || 0) + 'px'; X.textAlign = 'left'; X.globalAlpha *= o.a ?? 1;
  X.fillStyle = o.c || C.cream; X.fillText(sub, x, y + ch / 2);
  const w = X.measureText(sub).width;
  if (o.caret !== false && (n < str.length || Math.floor(GT * 2.2) % 2 === 0)) { X.fillStyle = o.cc || C.green; X.fillRect(x + w + 3, y - ch * .75, 2.5, ch * 1.6); }
  X.restore();
  return w;
}
function pill(x, y, w, h, fill, o = {}) { card(x - w / 2, y - h / 2, w, h, h / 2, fill, o); }
