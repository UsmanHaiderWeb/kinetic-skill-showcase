import * as T from 'three';
import { field } from './leather.js';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const tex = (c, srgb) => { const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
export const paint = (w, h, f) => { const c = cv(w, h), g = c.getContext('2d'), d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = f(x / w, y / h, x, y), i = 4 * (y * w + x); if (q.length) { d.data[i] = q[0] * 255; d.data[i + 1] = q[1] * 255; d.data[i + 2] = q[2] * 255; } else d.data[i] = d.data[i + 1] = d.data[i + 2] = q * 255; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; };
export const normalOf = (w, h, H, k) => tex(paint(w, h, (u, v, x, y) => { const a = (H[y * w + (x + w - 1) % w] - H[y * w + (x + 1) % w]) * k, b = (H[((y + 1) % h) * w + x] - H[((y + h - 1) % h) * w + x]) * k, l = Math.hypot(a, b, 1); return [.5 + a / l / 2, .5 + b / l / 2, .5 + .5 / l]; }));
const cells = (nx, ny, seed, jit = .9) => { const r = rng(seed), P = Array.from({ length: nx * ny }, () => [r() * jit + (1 - jit) / 2, r() * jit + (1 - jit) / 2, r()]); return (u, v) => { const X = u * nx, Y = v * ny, i = Math.floor(X), j = Math.floor(Y); let a = 9, b = 9, id = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const c = P[((j + q + ny) % ny) * nx + (i + p + nx) % nx], d = Math.hypot(i + p + c[0] - X, j + q + c[1] - Y); if (d < a) { b = a; a = d; id = c[2]; } else if (d < b) b = d; } return [b - a, id, a]; }; };
const st = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const foam = () => {
  const n = 1024, S = 80, C = cells(32, 32, 7), F = field([[90, 1], [200, 1]], 3), B = field([[3, 1], [7, .6]], 9), H = new Float32Array(n * n), r = rng(21), dots = [];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const cx = (i + .5 + (j % 2) * .5) * 20, cy = (j + .5) * 20; for (let k = 0; k < 13; k++) { const a = k * 2.4, q = .62 * Math.sqrt(k); if (r() < .85) dots.push([(cx + Math.cos(a) * q + 80) % 80, cy + Math.sin(a) * q, .18 + r() * .1]); } }
  const D = new Float32Array(n * n); for (const [x, y, q] of dots) for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const X = Math.round(x / S * n) + a, Y = Math.round(y / S * n) + b, e = 1 - st(q * .6, q * 1.4, Math.hypot(a, b) * S / n), i = ((Y + n) % n) * n + (X + n) % n; D[i] = Math.max(D[i], e); }
  const map = paint(n, n, (u, v, x, y) => { const [d, id] = C(u, v), i = y * n + x, e = 1 - st(.03, .2, d); H[i] = st(0, .28, d) * .8 + F(u, v) * .16 + D[i] * .8; const q = .37 + .07 * id + .09 * e + (F(u, v) - .5) * .12 + (B(u, v) - .5) * .12; return Math.min(1, q + D[i] * .75); });
  return { map: tex(map, true), normalMap: normalOf(n, n, H, 1.6) };
};
export const strap = () => {
  const w = 1280, h = 320, LX = 64, LY = 16, G = field([[60, 1], [130, .8]], 13), B = field([[2, 1], [5, .7]], 31), C = cells(80, 20, 5), H = new Float32Array(w * h), pitch = 3.2;
  const map = paint(w, h, (u, v, x, y) => {
    const X = u * LX, Y = v * LY, e = Math.min(Y, LY - Y), a = ((X % pitch) + pitch) % pitch - pitch / 2, sl = e - 2.05 - a * .1, dx = Math.max(0, Math.abs(a) - .82), s = 1 - st(.2, .36, Math.hypot(dx, sl)), gr = 1 - st(.1, .75, Math.abs(e - 2.05)), hole = 1 - st(.25, .5, Math.hypot(Math.abs(a) - 1.6, e - 2.05)), [d] = C(u, v), pore = 1 - st(0, .16, d);
    H[y * w + x] = .6 + .05 * G(u, v) - .11 * pore - .28 * gr + .42 * s - .3 * hole; const q = 1 + (B(u, v) - .5) * .16 + (G(u, v) - .5) * .09 - .07 * pore - .1 * gr - .35 * hole, t = [.84 * q, .84 * q, .84 * q], c = [.5, .4, .36]; const edge = st(0, .5, e); return t.map((z, i) => Math.min(1, Math.max(0, (z * (1 - s * .8) + c[i] * s * .8) * (.8 + .2 * edge)))); });
  return { map: tex(map, true), normalMap: normalOf(w, h, H, 2.4), rep: [1 / LX, 1] };
};
export const web = () => {
  const w = 256, h = 512, LX = 8.8, LY = 16, R = field([[40, 1], [90, 1]], 3), H = new Float32Array(w * h);
  const map = paint(w, h, (u, v, x, y) => { const p = u * LX / 1.1 * Math.PI * 2, q = .5 + .5 * Math.cos(p), th = .5 + .5 * Math.cos(v * LY / .55 * Math.PI * 2 + Math.floor(u * 8) * Math.PI), e = Math.min(v, 1 - v) * LY; H[y * w + x] = q ** .6 + .12 * th; const c = (.55 + .42 * q ** .7) * (.94 + .06 * th) * (.93 + .14 * R(u, v)) * (.86 + .14 * st(0, .8, e)); return c; });
  return { map: tex(map, true), normalMap: normalOf(w, h, H, 3), rep: [1 / LX, 1] };
};
export const cloth = () => { const n = 256, H = new Float32Array(n * n), R = field([[64, 1]], 5); const map = paint(n, n, (u, v, x, y) => { const a = Math.cos(u * 32 * Math.PI * 2), b = Math.cos(v * 32 * Math.PI * 2 + Math.PI * (Math.floor(u * 32) % 2)); const q = .5 + .25 * a + .25 * b; H[y * n + x] = q; return .6 + .3 * q + .1 * R(u, v); }); return { map: tex(map, true), normalMap: normalOf(n, n, H, 1.2) }; };
export const pebble = () => { const n = 512, C = cells(64, 64, 3), F = field([[128, 1], [256, 1]], 8), H = new Float32Array(n * n); paint(n, n, (u, v, x, y) => { H[y * n + x] = st(0, .5, C(u, v)[0]) * .5 + F(u, v) * .5; return 0; }); return normalOf(n, n, H, 1); };
export const emboss = () => { const n = 768, c = cv(n, n), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); g.filter = 'blur(2px)'; g.strokeStyle = '#000'; g.lineWidth = 30; g.beginPath(); g.arc(n / 2, n / 2, n * .455, 0, 7); g.stroke(); g.lineWidth = 11; g.font = '600 268px "Century Gothic", "Trebuchet MS", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#777'; g.fillText('thsd', n / 2, n / 2 + 8, n * .74); g.strokeText('thsd', n / 2, n / 2 + 8, n * .74); const d = g.getImageData(0, 0, n, n).data, H = Float32Array.from({ length: n * n }, (_, i) => d[i * 4] / 255); return normalOf(n, n, H, 5); };
