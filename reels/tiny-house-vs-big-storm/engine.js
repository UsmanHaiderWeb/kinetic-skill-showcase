'use strict';
const SW = 1920, SH = 1080, FPS = 30, END = (typeof VO_END === 'number' && VO_END) || 8;
const COL = {
  red: '#f2363f', hot: '#ff3d55', coral: '#ff6670', ink: '#0d0a0d', paper: '#e8e7ee', white: '#f8f7fb',
  maroon: '#120308', navy: '#0a0d34', slate: '#272a35', lime: '#d8ff3e',
};
const FS = {
  heavy: s => `${s}px "Archivo Black"`,
  cond: s => `${s}px Anton`,
  brandi: s => `italic 900 ${s}px Montserrat`,
  brandm: s => `italic 700 ${s}px Montserrat`,
  black: s => `900 ${s}px Montserrat`,
  light: s => `300 ${s}px Montserrat`,
  ui: s => `600 ${s}px Inter`,
  uib: s => `800 ${s}px Inter`,
  ui4: s => `400 ${s}px Inter`,
  serif: s => `italic 500 ${s}px "Playfair Display"`,
  mono: s => `700 ${s}px "JetBrains Mono"`,
};
const NAME = 'Your Name';
const BRAND = 'BRAND';

const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, k) => a + (b - a) * k;
const E = {
  lin: x => clamp(x),
  o3: x => 1 - Math.pow(1 - clamp(x), 3),
  expo: x => { x = clamp(x); return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x); },
  io: x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; },
  i3: x => Math.pow(clamp(x), 3),
  back: x => { x = clamp(x); const c = 1.8; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
  el: x => { x = clamp(x); if (x === 0 || x === 1) return x; return Math.pow(2, -10 * x) * Math.sin((x * 10 - .75) * (2 * Math.PI / 3)) + 1; },
};
function rng(seed) {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
}
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

let X = null, U = 0, D = 1, P = [], GT = 0;

function anim(k, u, d) {
  const p = d > 0 ? clamp(u / d) : 1, e = E.expo(p), o = E.o3(p);
  switch (k) {
    case 'slam': return [0, 0, 1 + .9 * (1 - e), clamp(p * 5)];
    case 'pop': return [0, 0, .2 + .8 * E.back(p), clamp(p * 5)];
    case 'shrink': return [0, 0, .55 + .45 * e, clamp(p * 4)];
    case 'grow': return [0, 0, 1.3 - .3 * e, clamp(p * 3)];
    case 'left': return [-SW * (1 - e), 0, 1, 1];
    case 'right': return [SW * (1 - e), 0, 1, 1];
    case 'up': return [0, SH * .8 * (1 - e), 1, 1];
    case 'down': return [0, -SH * .8 * (1 - e), 1, 1];
    case 'rise': return [0, 70 * (1 - o), 1, clamp(p * 2.5)];
    case 'drop': return [0, -110 * (1 - E.back(p)), 1, clamp(p * 3)];
    case 'fade': return [0, 0, 1, p];
    default: return [0, 0, 1, 1];
  }
}
function exitA(k, u, d) {
  const p = d > 0 ? clamp(u / d) : 1, e = E.i3(p);
  switch (k) {
    case 'left': return [-SW * 1.3 * e, 0, 1, 1];
    case 'right': return [SW * 1.3 * e, 0, 1, 1];
    case 'up': return [0, -SH * 1.1 * e, 1, 1];
    case 'down': return [0, SH * 1.1 * e, 1, 1];
    case 'zoom': return [0, 0, 1 + 4 * e, 1 - p];
    case 'shrink': return [0, 0, 1 - .9 * e, 1 - p];
    default: return [0, 0, 1, 1 - p];
  }
}

function T(str, o = {}) {
  const t0 = o.t0 || 0, u = U - t0;
  if (u < 0 || !str) return 0;
  let [dx, dy, s, a] = anim(o.k || 'none', u, o.d ?? .22);
  if (o.t1 != null && U >= o.t1) {
    const r = exitA(o.ok || 'fade', U - o.t1, o.od ?? .2);
    dx += r[0]; dy += r[1]; s *= r[2]; a *= r[3];
  }
  const dr = 1 + (o.drift ?? .025) * u;
  const base = X.getTransform();
  X.save();
  X.font = FS[o.f || 'heavy'](o.s || 100);
  X.letterSpacing = (o.tr || 0) + 'px';
  const m = X.measureText(str), w = m.width;
  const oy = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  const al = o.al || 'c', ox = al === 'l' ? 0 : al === 'r' ? -w : -w / 2;
  X.translate((o.x ?? SW / 2) + dx + (o.jx || 0), (o.y ?? SH / 2) + dy + (o.jy || 0));
  if (o.rot) X.rotate(o.rot * Math.PI / 180);
  X.scale(s * dr * (o.sx || 1), s * dr * (o.sy || 1));
  X.globalAlpha *= a * (o.a ?? 1);
  X.textBaseline = 'alphabetic';
  const paint = (fill) => {
    if (o.letters) {
      let x = ox;
      for (let i = 0; i < str.length; i++) {
        const ch = str[i];
        const cw = X.measureText(ch).width;
        const L = o.letters(i, ch) || {};
        X.save();
        X.translate(x + cw / 2 + (L.dx || 0), oy - (m.actualBoundingBoxAscent) / 2 + (L.dy || 0));
        if (L.rot) X.rotate(L.rot * Math.PI / 180);
        if (L.s != null) X.scale(L.s, L.s);
        X.globalAlpha *= (L.a ?? 1);
        fill(ch, -cw / 2, m.actualBoundingBoxAscent / 2);
        X.restore();
        x += cw + (o.tr || 0);
      }
    } else fill(str, ox, oy);
  };
  if (o.glow) {
    X.save(); X.shadowColor = o.glow[0]; X.shadowBlur = o.glow[1]; X.fillStyle = o.glow[0];
    paint((t, x, y) => X.fillText(t, x, y));
    if (o.glow[2]) paint((t, x, y) => X.fillText(t, x, y));
    X.restore();
  }
  if (o.stroke) {
    X.lineWidth = o.stroke; X.strokeStyle = o.sc || o.c || COL.white; X.lineJoin = 'round';
    paint((t, x, y) => X.strokeText(t, x, y));
  }
  if (!o.hollow) { X.fillStyle = o.c || COL.white; paint((t, x, y) => X.fillText(t, x, y)); }
  if (o.clip) {
    const cur = X.getTransform();
    X.save(); X.setTransform(base); X.beginPath(); o.clip(); X.clip(); X.setTransform(cur);
    X.fillStyle = o.cc || COL.white; paint((t, x, y) => X.fillText(t, x, y));
    X.restore();
  }
  X.restore();
  return w * s * (o.sx || 1);
}

function tw(str, f, s, tr = 0) { X.save(); X.font = FS[f](s); X.letterSpacing = tr + 'px'; const w = X.measureText(str).width; X.restore(); return w; }
function bg(c) { X.fillStyle = c; X.fillRect(-200, -200, SW + 400, SH + 400); }
function glow(x, y, rx, ry, c, a = 1, mode = 'lighter') {
  X.save(); X.globalCompositeOperation = mode; X.globalAlpha *= a; X.translate(x, y); X.scale(Math.max(rx, 1), Math.max(ry, 1));
  const g = X.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, rgba(c, 1)); g.addColorStop(.35, rgba(c, .45)); g.addColorStop(.7, rgba(c, .12)); g.addColorStop(1, rgba(c, 0));
  X.fillStyle = g; X.fillRect(-1, -1, 2, 2); X.restore();
}
function rect(x, y, w, h, c, a = 1) { if (x <= 0 && y <= 0 && x + w >= SW && y + h >= SH) { x -= 200; y -= 200; w += 400; h += 400; } X.save(); X.globalAlpha *= a; X.fillStyle = c; X.fillRect(x, y, w, h); X.restore(); }
function rr(x, y, w, h, r, fill, stroke, lw = 2, a = 1) {
  X.save(); X.globalAlpha *= a; X.beginPath(); X.roundRect(x, y, w, h, r);
  if (fill) { X.fillStyle = fill; X.fill(); }
  if (stroke) { X.lineWidth = lw; X.strokeStyle = stroke; X.stroke(); }
  X.restore();
}
function circ(x, y, r, fill, stroke, lw = 2, a = 1) {
  X.save(); X.globalAlpha *= a; X.beginPath(); X.arc(x, y, Math.max(r, .1), 0, Math.PI * 2);
  if (fill) { X.fillStyle = fill; X.fill(); }
  if (stroke) { X.lineWidth = lw; X.strokeStyle = stroke; X.stroke(); }
  X.restore();
}
function line(x0, y0, x1, y1, c, w = 2, a = 1, blur = 0) {
  X.save(); X.globalAlpha *= a; X.strokeStyle = c; X.lineWidth = w; X.lineCap = 'round';
  if (blur) { X.shadowColor = c; X.shadowBlur = blur; }
  X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1, y1); X.stroke(); X.restore();
}
function starPath(cx, cy, r1, r2, n, rot, seed) {
  const R = rng(seed || 7);
  for (let i = 0; i < 2 * n; i++) {
    const r = (i % 2 ? r2 : r1) * (.82 + .3 * R());
    const a = rot + Math.PI * i / n;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    i ? X.lineTo(x, y) : X.moveTo(x, y);
  }
  X.closePath();
}

const DOTP = {};
function dots(a = .08, c = '#ffffff', step = 26, mode = 'lighter') {
  const key = c + step;
  if (!DOTP[key]) { const d = mk(step, step), g = d.getContext('2d'); g.fillStyle = c; g.beginPath(); g.arc(step / 2, step / 2, 1.3, 0, 7); g.fill(); DOTP[key] = d; }
  X.save(); X.globalAlpha *= a; X.globalCompositeOperation = mode;
  X.fillStyle = X.createPattern(DOTP[key], 'repeat'); X.fillRect(-200, -200, SW + 400, SH + 400); X.restore();
}
const SPR = {};
function sprite(c) {
  if (!SPR[c]) {
    const s2 = mk(64, 64), g = s2.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, rgba(c, 1)); gr.addColorStop(.5, rgba(c, .5)); gr.addColorStop(1, rgba(c, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); SPR[c] = s2;
  }
  return SPR[c];
}
function bokeh(u, n, seed, c = '#ff2a4a', a = .5, area = [0, 0, SW, SH]) {
  const Rr = rng(seed);
  X.save(); X.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const x = area[0] + Rr() * (area[2] - area[0]) + Math.sin(u * .6 + i) * 12;
    const y = area[1] + Rr() * (area[3] - area[1]) - u * 10 * Rr();
    const r = 4 + Rr() * Rr() * 36;
    X.globalAlpha = a * (.3 + .7 * Rr());
    X.drawImage(sprite(c), x - r, y - r, 2 * r, 2 * r);
  }
  X.restore();
}
function nz(seed, t) { return Math.sin(t * 1.7 + seed * 12.99) * .5 + Math.sin(t * 2.9 + seed * 78.23) * .3 + Math.sin(t * 4.3 + seed * 37.72) * .2; }
E.bounce = x => { x = clamp(x); const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; };
const GLY = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&@$*+=/<>';
function scramble(a, b, p, seed = 1) {
  const n = Math.max(a.length, b.length); let out = '';
  for (let i = 0; i < n; i++) {
    const q = p * (n + 3) - i;
    if (q >= 3) out += b[i] || ' ';
    else if (q > 0) out += GLY[Math.floor(rng(seed + i * 7 + Math.floor(GT * FPS) * 13)() * GLY.length)];
    else out += a[i] || ' ';
  }
  return out.replace(/\s+$/, '');
}
const LAYERS = {};
function layer(id, w, h, fn) {
  const k = R.res, pw = Math.ceil(w * k), ph = Math.ceil(h * k);
  let c = LAYERS[id];
  if (!c || c.width !== pw || c.height !== ph) c = LAYERS[id] = mk(pw, ph);
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, pw, ph); g.setTransform(k, 0, 0, k, 0, 0);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
  const prev = X; X = g; g.save(); fn(); g.restore(); X = prev;
  c.lw = w; c.lh = h;
  return c;
}
const PERSP = 1500;
function p3(x, y, o) {
  const rx = (o.rx || 0) * Math.PI / 180, ry = (o.ry || 0) * Math.PI / 180, rz = (o.rz || 0) * Math.PI / 180, s = o.s ?? 1;
  x *= s; y *= s; let z = 0, t;
  t = x * Math.cos(rz) - y * Math.sin(rz); y = x * Math.sin(rz) + y * Math.cos(rz); x = t;
  t = y * Math.cos(rx) - z * Math.sin(rx); z = y * Math.sin(rx) + z * Math.cos(rx); y = t;
  t = x * Math.cos(ry) + z * Math.sin(ry); z = -x * Math.sin(ry) + z * Math.cos(ry); x = t;
  z += o.z || 0;
  const f = PERSP / (PERSP + z);
  return [o.x + x * f, o.y + y * f];
}
function triImg(img, s0, s1, s2, d0, d1, d2) {
  const [x0, y0] = s0, [x1, y1] = s1, [x2, y2] = s2, [u0, v0] = d0, [u1, v1] = d1, [u2, v2] = d2;
  const cx = (u0 + u1 + u2) / 3, cy = (v0 + v1 + v2) / 3;
  const ex = p => [p[0] + (p[0] - cx) * .03 + Math.sign(p[0] - cx) * .7, p[1] + (p[1] - cy) * .03 + Math.sign(p[1] - cy) * .7];
  const a = ex(d0), b = ex(d1), c = ex(d2);
  const den = x0 * (y2 - y1) - x1 * y2 + x2 * y1 + (x1 - x2) * y0;
  if (Math.abs(den) < 1e-9) return;
  X.save(); X.beginPath(); X.moveTo(a[0], a[1]); X.lineTo(b[0], b[1]); X.lineTo(c[0], c[1]); X.closePath(); X.clip();
  const m11 = -(y0 * (u2 - u1) - y1 * u2 + y2 * u1 + (y1 - y2) * u0) / den;
  const m12 = (y1 * v2 + y0 * (v1 - v2) - y2 * v1 + (y2 - y1) * v0) / den;
  const m21 = (x0 * (u2 - u1) - x1 * u2 + x2 * u1 + (x1 - x2) * u0) / den;
  const m22 = -(x1 * v2 + x0 * (v1 - v2) - x2 * v1 + (x2 - x1) * v0) / den;
  const dx = (x0 * (y2 * u1 - y1 * u2) + y0 * (x1 * u2 - x2 * u1) + (x2 * y1 - x1 * y2) * u0) / den;
  const dy = (x0 * (y2 * v1 - y1 * v2) + y0 * (x1 * v2 - x2 * v1) + (x2 * y1 - x1 * y2) * v0) / den;
  X.transform(m11, m12, m21, m22, dx, dy);
  X.drawImage(img, 0, 0);
  X.restore();
}
function warp3d(img, o, n = 8) {
  const w = img.lw, h = img.lh, k = img.width / w, G = [];
  for (let j = 0; j <= n; j++) { G.push([]); for (let i = 0; i <= n; i++) G[j].push(p3(-w / 2 + w * i / n, -h / 2 + h * j / n, o)); }
  X.save(); X.globalAlpha *= o.a ?? 1;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const sx0 = w * i / n * k, sx1 = w * (i + 1) / n * k, sy0 = h * j / n * k, sy1 = h * (j + 1) / n * k;
    triImg(img, [sx0, sy0], [sx1, sy0], [sx1, sy1], G[j][i], G[j][i + 1], G[j + 1][i + 1]);
    triImg(img, [sx0, sy0], [sx1, sy1], [sx0, sy1], G[j][i], G[j + 1][i + 1], G[j + 1][i]);
  }
  X.restore();
}
const CAPS = {};
function cap(f, s) {
  if (!(f in CAPS)) { X.save(); X.font = FS[f](100); CAPS[f] = X.measureText('H').actualBoundingBoxAscent / 100; X.restore(); }
  return CAPS[f] * s;
}
function gl(str, o) {
  const f = o.f || 'heavy', s = o.s, ch = cap(f, s);
  X.save(); X.font = FS[f](s); X.letterSpacing = (o.tr || 0) + 'px';
  X.textAlign = o.al === 'l' ? 'left' : o.al === 'r' ? 'right' : 'center'; X.textBaseline = 'alphabetic';
  X.translate(o.x ?? SW / 2, o.y ?? SH / 2);
  if (o.rot) X.rotate(o.rot * Math.PI / 180);
  if (o.sx != null || o.sy != null) X.scale(o.sx ?? 1, o.sy ?? 1);
  X.globalAlpha *= o.a ?? 1;
  if (o.glow) { X.shadowColor = o.glow[0]; X.shadowBlur = o.glow[1] * R.res; }
  if (o.stroke) { X.lineWidth = o.stroke; X.strokeStyle = o.sc || o.c || '#fff'; X.lineJoin = 'round'; X.strokeText(str, 0, ch / 2); }
  if (!o.hollow) { X.fillStyle = o.c || '#f3eef3'; X.fillText(str, 0, ch / 2); }
  X.restore();
}
function glS(str, o, dx = 0, dy = 0, n = 7) {
  if (Math.hypot(dx, dy) < 2) return gl(str, o);
  const al = 1 - Math.pow(.12, 1 / n);
  for (let j = 0; j < n; j++) { const f = j / (n - 1) - .5; gl(str, Object.assign({}, o, { x: (o.x ?? SW / 2) + f * dx, y: (o.y ?? SH / 2) + f * dy, a: (o.a ?? 1) * al })); }
}
let FXD = 0;
function fx(fn, o = {}) {
  const tr = X.getTransform(), id = FXD++, k = R.res;
  const A = layer('fa' + id, SW, SH, () => { X.setTransform(tr); fn(); });
  let src = A;
  const n = o.n || 10, dx = o.dx || 0, dy = o.dy || 0;
  if (Math.hypot(dx, dy) >= 2) {
    src = layer('fb' + id, SW, SH, () => {
      X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'lighter'; X.globalAlpha = 1 / n;
      for (let i = 0; i < n; i++) { const f = i / (n - 1) - (o.c ?? .5); X.drawImage(A, f * dx * k, f * dy * k); }
    });
  }
  FXD--;
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha *= o.a ?? 1;
  if (o.op) X.globalCompositeOperation = o.op;
  X.drawImage(src, 0, 0);
  X.restore();
}
function fxSlices(fn, seed, prob, amp, a = 1) {
  const tr = X.getTransform(), id = FXD++, k = R.res;
  const A = layer('fs' + id, SW, SH, () => { X.setTransform(tr); fn(); });
  FXD--;
  const Rr = rng(seed), W = A.width, H = A.height;
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha *= a;
  let y = 0;
  while (y < H) {
    const hh = Math.min((3 + Rr() * 38) * k, H - y), off = Rr() < prob ? (Rr() - .5) * 2 * amp * k : 0;
    X.drawImage(A, 0, y, W, hh, off, y, W, hh); y += hh;
  }
  X.restore();
}
function grid(step = 128, c = 'rgba(255,255,255,0.06)') {
  X.save(); X.strokeStyle = c; X.lineWidth = 1; X.beginPath();
  for (let x = 0; x <= SW; x += step) { X.moveTo(x, 0); X.lineTo(x, SH); }
  for (let y = 0; y <= SH; y += step) { X.moveTo(0, y); X.lineTo(SW, y); }
  X.stroke(); X.restore();
}
function rings(cx, cy, n, gap, c, a, grow = 0) {
  X.save(); X.globalAlpha *= a; X.strokeStyle = c; X.lineWidth = 2;
  for (let i = 1; i <= n; i++) { X.beginPath(); X.arc(cx, cy, i * gap + grow, 0, 7); X.stroke(); }
  X.restore();
}
function debris(cx, cy, t, n, seed, c, a = .6) {
  const R = rng(seed);
  X.save(); X.strokeStyle = c; X.globalAlpha *= a; X.lineWidth = 2; X.lineCap = 'round'; X.beginPath();
  for (let i = 0; i < n; i++) {
    const ang = R() * Math.PI * 2, r = 120 + R() * 560 + t * (60 + R() * 120), l = 6 + R() * 14;
    X.moveTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
    X.lineTo(cx + Math.cos(ang) * (r + l), cy + Math.sin(ang) * (r + l));
  }
  X.stroke(); X.restore();
}
let SPARK = null;
function sparks(t, n, seed, area = [0, 0, SW, SH], c = '#ff5a70', speed = 30, size = 3, a = 1) {
  if (!SPARK) {
    SPARK = mk(64, 64); const g = SPARK.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  }
  const R = rng(seed);
  X.save(); X.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const x = area[0] + R() * (area[2] - area[0]);
    let y = area[1] + R() * (area[3] - area[1]) - t * speed * (.4 + R() * .6);
    const ph = R() * 6.28, s = size * (.6 + .5 * Math.sin(t * 5 + ph)) * (.5 + R());
    X.globalAlpha = a * (.5 + .5 * R());
    X.drawImage(SPARK, x - s * 4, y - s * 4, s * 8, s * 8);
    X.globalAlpha = a; X.fillStyle = c;
  }
  X.globalCompositeOperation = 'source-atop';
  X.restore();
}
function rays(cx, cy, u, n, seed, r0, r1, c, w = 2, a = 1) {
  const R = rng(seed);
  X.save(); X.globalAlpha *= a; X.strokeStyle = c; X.lineWidth = w; X.lineCap = 'round'; X.beginPath();
  for (let i = 0; i < n; i++) {
    const ang = R() * Math.PI * 2, L = .3 + .7 * R();
    const ra = r0 + r1 * L * clamp(u - .25), rb = r0 + r1 * L * clamp(u * 1.4);
    X.moveTo(cx + Math.cos(ang) * ra, cy + Math.sin(ang) * ra);
    X.lineTo(cx + Math.cos(ang) * rb, cy + Math.sin(ang) * rb);
  }
  X.stroke(); X.restore();
}

function maroonBg(gx = SW / 2, gy = SH / 2 + 40, k = 1) {
  bg('#0c0206');
  glow(gx, gy, 760, 420, '#ff1f45', .42 * k);
  glow(gx, gy, 420, 220, '#ff2f50', .38 * k);
}
function paperBg() {
  bg(COL.paper);
  const g = X.createRadialGradient(SW / 2, SH / 2, 80, SW / 2, SH / 2, 820);
  g.addColorStop(0, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(40,30,60,.10)');
  X.fillStyle = g; X.fillRect(0, 0, SW, SH);
}
function redBg() { bg('#f0343e'); glow(SW / 2, SH / 2, 760, 460, '#ff9a9a', .22); }
function slateBg() {
  bg('#262934'); grid(128, 'rgba(255,255,255,0.05)');
  const g = X.createRadialGradient(SW / 2, SH / 2, 100, SW / 2, SH / 2, 800);
  g.addColorStop(0, 'rgba(90,95,120,.25)'); g.addColorStop(1, 'rgba(0,0,0,.35)');
  X.fillStyle = g; X.fillRect(0, 0, SW, SH);
  X.save(); X.fillStyle = 'rgba(220,220,230,.35)';
  for (let x = 0; x < SW; x += 18) X.fillRect(x, 8, 9, 2);
  X.restore();
}
function navyBg() { bg('#080b2c'); glow(SW / 2, SH / 2, 800, 450, '#1c2380', .35); dots(.07); }

const post = {
  rgb: px => P.push(['rgb', px]),
  slices: (seed, n = 6, amp = 80) => P.push(['slices', seed, n, amp]),
  invert: () => P.push(['invert']),
  tint: (c, a = 1) => P.push(['tint', c, a]),
  flash: (c, a = 1) => P.push(['flash', c, a]),
  zoomblur: (amt, cx = SW / 2, cy = SH / 2) => P.push(['zoomblur', amt, cx, cy]),
  hblur: px => P.push(['dblur', px, 0]),
  vblur: px => P.push(['dblur', 0, px]),
};

const SHOTS = [];
const HITS = [], GLITCHES = [], SFX = [];
function cue(t, type, gain = 1, dur = 0) { SFX.push([t, type, gain, dur]); }
function hit(t, a = .7, o = {}) { HITS.push([t, a, o.len ?? .45]); if (o.sfx !== false) cue(t, 'impact', a); }
function glitch(t, d = .25, a = .7, o = {}) { GLITCHES.push([t, d, a]); if (o.sfx !== false) cue(t, 'glitch', a * .6, d); }
function shakeAt(t) {
  let x = 0, y = 0, z = 0;
  for (const [t0, a, len] of HITS) {
    const p = (t - t0) / len; if (p <= 0 || p >= 1) continue;
    const k = Math.pow(1 - p, 2.2) * a;
    x += Math.sin(t * 93 + t0) * 11 * k; y += Math.cos(t * 71 + t0 * 2) * 8 * k; z += .035 * k;
  }
  return { x, y, z };
}
function glitchAt(t) {
  for (const [t0, d, a] of GLITCHES) {
    const p = (t - t0) / d; if (p <= 0 || p >= 1) continue;
    const f = Math.floor(t * FPS), amp = a * (1 - p * .6);
    if (f % 3 === 2) continue;
    post.slices(f * 7 + 3, 4 + (f % 4), 70 * amp); post.rgb(7 * amp);
  }
}
function S(t, name, fn, opt = {}) { SHOTS.push(Object.assign({ t, name, fn }, opt)); }

const R = { res: 1, live: false };
let LUMV = .3, LUMF = -99;
let HALOK = 1;
const GR = { bloom: .55, con: 1.07, sat: 1.12, vig: 1, halo: 1 };
let SCN, SCX, ACC, ACX, OUT, OUX, T1, T1X, T2, T2X, T3, T3X, BL, BLX, HB, HBX, LUM, LUMX, VIG, NOISE = [];

function setupScreen(res) {
  R.res = res;
  const w = Math.round(SW * res), h = Math.round(SH * res);
  [SCN, ACC, OUT, T1, T2, T3] = [mk(w, h), mk(w, h), mk(w, h), mk(w, h), mk(w, h), mk(w, h)];
  SCX = SCN.getContext('2d'); ACX = ACC.getContext('2d'); OUX = OUT.getContext('2d');
  T1X = T1.getContext('2d'); T2X = T2.getContext('2d'); T3X = T3.getContext('2d');
  BL = mk(Math.round(w / 4), Math.round(h / 4)); BLX = BL.getContext('2d');
  HB = mk(Math.round(w / 2), Math.round(h / 2)); HBX = HB.getContext('2d');
  LUM = mk(8, 5); LUMX = LUM.getContext('2d', { willReadFrequently: true });
  VIG = mk(w, h); const v = VIG.getContext('2d');
  const g = v.createRadialGradient(w / 2, h / 2, h * .25, w / 2, h / 2, w * .72);
  g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d4d4da');
  v.fillStyle = g; v.fillRect(0, 0, w, h);
  NOISE = [];
  for (let k = 0; k < 6; k++) {
    const n = mk(320, 180), nx = n.getContext('2d'), id = nx.createImageData(320, 180), Rn = rng(k + 11);
    for (let i = 0; i < id.data.length; i += 4) { const v2 = 128 + (Rn() - .5) * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v2; id.data[i + 3] = 255; }
    nx.putImageData(id, 0, 0); NOISE.push(n);
  }
}

function shotIndex(t) {
  let i = 0;
  for (let j = 0; j < SHOTS.length; j++) if (SHOTS[j].t <= t + 1e-6) i = j;
  return i;
}
function shotEnd(i) { return SHOTS[i + 1] ? SHOTS[i + 1].t : END; }

function applyPost(cv, cx, ops) {
  const w = cv.width, h = cv.height, k = R.res;
  for (const op of ops) {
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.filter = 'none';
    if (op[0] === 'invert') { cx.globalCompositeOperation = 'difference'; cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); }
    else if (op[0] === 'tint') { cx.globalCompositeOperation = 'multiply'; cx.globalAlpha = op[2]; cx.fillStyle = op[1]; cx.fillRect(0, 0, w, h); }
    else if (op[0] === 'flash') { cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = op[2]; cx.fillStyle = op[1]; cx.fillRect(0, 0, w, h); }
    else if (op[0] === 'rgb') {
      const px = op[1] * k;
      for (const [tc, tx, col] of [[T1, T1X, '#ff0000'], [T2, T2X, '#00ff00'], [T3, T3X, '#0000ff']]) {
        tx.setTransform(1, 0, 0, 1, 0, 0); tx.globalCompositeOperation = 'copy'; tx.drawImage(cv, 0, 0);
        tx.globalCompositeOperation = 'multiply'; tx.fillStyle = col; tx.fillRect(0, 0, w, h);
      }
      cx.globalCompositeOperation = 'copy'; cx.fillStyle = '#000'; cx.fillRect(0, 0, w, h);
      cx.globalCompositeOperation = 'lighter';
      cx.drawImage(T1, -px, 0); cx.drawImage(T2, 0, 0); cx.drawImage(T3, px, 0);
    } else if (op[0] === 'slices') {
      T1X.setTransform(1, 0, 0, 1, 0, 0); T1X.globalCompositeOperation = 'copy'; T1X.drawImage(cv, 0, 0);
      const Rr = rng(op[1]); cx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < op[2]; i++) {
        const y = Rr() * h, hh = (6 + Rr() * 60) * k, dx = (Rr() - .5) * 2 * op[3] * k;
        cx.drawImage(T1, 0, y, w, hh, dx, y, w, hh);
      }
    } else if (op[0] === 'zoomblur') {
      T1X.setTransform(1, 0, 0, 1, 0, 0); T1X.globalCompositeOperation = 'copy'; T1X.drawImage(cv, 0, 0);
      const n = 8, cxp = op[2] * k, cyp = op[3] * k;
      cx.globalCompositeOperation = 'copy'; cx.fillStyle = '#000'; cx.fillRect(0, 0, w, h);
      cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = 1 / n;
      for (let i = 0; i < n; i++) { const z = 1 + op[1] * i / n; cx.drawImage(T1, cxp - cxp * z, cyp - cyp * z, w * z, h * z); }
    } else if (op[0] === 'dblur') {
      T1X.setTransform(1, 0, 0, 1, 0, 0); T1X.globalCompositeOperation = 'copy'; T1X.drawImage(cv, 0, 0);
      const n = 10, bx = op[1] * k, by = op[2] * k;
      cx.globalCompositeOperation = 'copy'; cx.fillStyle = '#000'; cx.fillRect(0, 0, w, h);
      cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = 1 / n;
      for (let i = 0; i < n; i++) { const f = i / (n - 1) - .5; cx.drawImage(T1, f * bx, f * by); }
    }
  }
  cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
}

function drawShotAt(cv, cx, i, u) {
  const sh = SHOTS[i], d = shotEnd(i) - sh.t;
  X = cx; U = u; D = d; P = []; GT = sh.t + u;
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; cx.filter = 'none';
  cx.fillStyle = '#000'; cx.fillRect(0, 0, cv.width, cv.height);
  const k = R.res;
  let z = 1 + (sh.push ?? .035) * u / d, cxo = 0, cyo = 0, rot = 0;
  if (sh.punch !== false && i > 0) z += .06 * (1 - E.expo(u / .3));
  if (sh.cam) { const c = sh.cam(u, d); z *= c.z ?? 1; cxo = c.x || 0; cyo = c.y || 0; rot = c.r || 0; }
  const sk = shakeAt(sh.t + u); z *= 1 + sk.z; cxo += sk.x; cyo += sk.y;
  cx.setTransform(k, 0, 0, k, 0, 0);
  cx.translate(SW / 2 + cxo, SH / 2 + cyo); cx.scale(z, z); if (rot) cx.rotate(rot * Math.PI / 180); cx.translate(-SW / 2, -SH / 2);
  sh.fn(u, d);
  glitchAt(sh.t + u);
  const f = Math.round(u * FPS);
  if (i > 0 && !sh.nocut && f < 2) P.unshift(['rgb', f === 0 ? 7 : 3]);
  applyPost(cv, cx, P);
}

function renderScreen(t, N = 1, shutter = .55) {
  const i = shotIndex(t), sh = SHOTS[i], s0 = sh.sc0 ?? sh.t, s1 = sh.sc1 ?? shotEnd(i);
  HALOK = GR.halo;
  if (N <= 1) {
    drawShotAt(SCN, SCX, i, t - sh.t);
    grade(SCN, t);
    return OUT;
  }
  ACX.setTransform(1, 0, 0, 1, 0, 0); ACX.globalCompositeOperation = 'copy'; ACX.fillStyle = '#000'; ACX.fillRect(0, 0, ACC.width, ACC.height);
  for (let n = 0; n < N; n++) {
    let tt = t + ((n + .5) / N - .5) * shutter / FPS;
    tt = clamp(tt, s0, s1 - 1e-4);
    const j = shotIndex(tt);
    drawShotAt(SCN, SCX, j, tt - SHOTS[j].t);
    ACX.globalCompositeOperation = n === 0 ? 'copy' : 'lighter';
    ACX.globalAlpha = n === 0 ? 1 / N : 1 / N;
    if (n === 0) { ACX.globalCompositeOperation = 'source-over'; ACX.fillStyle = '#000'; ACX.globalAlpha = 1; ACX.fillRect(0, 0, ACC.width, ACC.height); ACX.globalAlpha = 1 / N; ACX.globalCompositeOperation = 'lighter'; }
    ACX.drawImage(SCN, 0, 0);
  }
  ACX.globalAlpha = 1; ACX.globalCompositeOperation = 'source-over';
  grade(ACC, t);
  return OUT;
}

function grade(src, t) {
  const w = OUT.width, h = OUT.height, o = OUX;
  o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'copy';
  if (R.live) o.drawImage(src, 0, 0); else { o.filter = `contrast(${GR.con}) saturate(${GR.sat})`; o.drawImage(src, 0, 0); o.filter = 'none'; }
  HBX.globalCompositeOperation = 'copy'; HBX.filter = 'none'; HBX.drawImage(src, 0, 0, BL.width, BL.height);
  const fr = Math.floor(t * FPS);
  if (!R.live || Math.abs(fr - LUMF) >= 8) {
    LUMF = fr; LUMX.drawImage(HB, 0, 0, BL.width, BL.height, 0, 0, 8, 5);
    const ld = LUMX.getImageData(0, 0, 8, 5).data; let l = 0;
    for (let i = 0; i < ld.length; i += 4) l += ld[i] * .3 + ld[i + 1] * .59 + ld[i + 2] * .11;
    LUMV = l / ((ld.length / 4) * 255);
  }
  const lum = LUMV;
  const halo = clamp((.42 - lum) * 2.6) * HALOK;
  BLX.globalCompositeOperation = 'copy'; BLX.filter = 'brightness(0.78) contrast(1.9) saturate(1.35) blur(6px)';
  BLX.drawImage(HB, 0, 0, BL.width, BL.height, 0, 0, BL.width, BL.height); BLX.filter = 'none';
  if (halo > 0) { BLX.globalCompositeOperation = 'multiply'; BLX.globalAlpha = halo; BLX.fillStyle = '#ff5068'; BLX.fillRect(0, 0, BL.width, BL.height); BLX.globalAlpha = 1; }
  o.globalCompositeOperation = 'screen'; o.globalAlpha = GR.bloom * clamp(1.3 - lum * 1.25, .22, 1); o.drawImage(BL, 0, 0, w, h);
  if (halo > 0) {
    HBX.globalCompositeOperation = 'copy'; HBX.filter = 'brightness(0.82) contrast(2.6) blur(2.5px)';
    HBX.drawImage(src, 0, 0, HB.width, HB.height); HBX.filter = 'none';
    HBX.globalCompositeOperation = 'multiply'; HBX.fillStyle = '#ff2a48'; HBX.fillRect(0, 0, HB.width, HB.height);
    o.globalCompositeOperation = 'screen'; o.globalAlpha = .9 * halo; o.drawImage(HB, 0, 0, w, h);
    o.globalCompositeOperation = 'multiply'; o.globalAlpha = .35 * halo; o.fillStyle = '#fff1f3'; o.fillRect(0, 0, w, h);
  }
  o.globalCompositeOperation = 'multiply'; o.globalAlpha = GR.vig; o.drawImage(VIG, 0, 0);
  o.globalCompositeOperation = 'overlay'; o.globalAlpha = .045;
  o.drawImage(NOISE[Math.floor(t * FPS) % NOISE.length], 0, 0, w, h);
  o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1;
}

const CLIPS = {};
function clipDef(name, src, t0, dur, o = {}) {
  const v = document.createElement('video');
  v.muted = true; v.preload = 'auto'; v.playsInline = true; v.src = src;
  CLIPS[name] = { v, t0, dur, rate: o.rate || 1, off: o.off || 0 };
}
function clipT(c, t) { return clamp((t - c.t0) * c.rate + c.off, 0, c.dur - 1 / FPS); }
function clipOn(c, t, pad = .4) { return t >= c.t0 - pad && t <= c.t0 + (c.dur - c.off) / c.rate + pad; }
function seekClip(c, tt) {
  const v = c.v, want = tt + .5 / FPS;
  if (Math.abs(v.currentTime - want) < 1e-3 && v.readyState >= 2) return Promise.resolve();
  return new Promise(res => { const done = () => { v.removeEventListener('seeked', done); res(); }; v.addEventListener('seeked', done); v.currentTime = want; });
}
async function syncClips(t, t1 = t) {
  await Promise.all(Object.values(CLIPS).filter(c => clipOn(c, t) || clipOn(c, t1)).map(c => seekClip(c, clipT(c, t))));
}
async function blobURL(src) {
  if (!/^https?:/.test(location.protocol)) return src;
  try { const r = await fetch(src); if (!r.ok) return src; return URL.createObjectURL(await r.blob()); } catch (e) { return src; }
}
async function loadClips() {
  await Promise.all(Object.values(CLIPS).map(async c => { const u = await blobURL(c.v.getAttribute('src')); if (u !== c.v.getAttribute('src')) c.v.src = u; }));
  await Promise.all(Object.values(CLIPS).map(c => new Promise(r => {
    if (c.v.readyState >= 2) return r();
    c.v.addEventListener('loadeddata', r, { once: true });
    c.v.addEventListener('error', () => { console.error('clip failed ' + c.v.src); r(); }, { once: true });
  })));
}
function vid(name, x, y, w, h, o = {}) {
  const c = CLIPS[name]; if (!c || c.v.readyState < 2) { rect(x, y, w, h, '#0b2a2e'); return; }
  const v = c.v, vw = v.videoWidth, vh = v.videoHeight, z = o.z || 1;
  const sc = Math.max(w / vw, h / vh) * z, dw = vw * sc, dh = vh * sc;
  const fx0 = o.fx ?? .5, fy0 = o.fy ?? .5;
  const dx = x + w / 2 - dw * fx0, dy = y + h / 2 - dh * fy0;
  X.save(); X.beginPath(); if (o.r) X.roundRect(x, y, w, h, o.r); else X.rect(x, y, w, h); X.clip();
  X.globalAlpha *= o.a ?? 1; if (o.filter) X.filter = o.filter;
  X.drawImage(v, clamp(dx, x + w - dw, x), clamp(dy, y + h - dh, y), dw, dh);
  X.restore();
}

async function loadFonts() {
  for (const [fam, b64, w, s] of window.FONT_LIST) {
    const ff = new FontFace(fam, `url(data:font/ttf;base64,${b64})`, { weight: w, style: s });
    await ff.load(); document.fonts.add(ff);
  }
  const probe = mk(10, 10).getContext('2d');
  for (const f of Object.values(FS)) { probe.font = f(40); probe.fillText('A', 0, 0); }
  await document.fonts.ready;
  window.IMG = {};
  for (const [k, src] of Object.entries(window.IMG_LIST || {})) { const im = new Image(); im.src = src; await im.decode(); IMG[k] = im; }
}
