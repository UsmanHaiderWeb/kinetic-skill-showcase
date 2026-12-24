import * as T from 'three';
const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const lattice = (n, seed) => { const r = rng(seed), a = Float32Array.from({ length: n * n }, r); return (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), g = (i, j) => a[((j % n + n) % n) * n + (i % n + n) % n]; return (g(X, Y) * (1 - s) + g(X + 1, Y) * s) * (1 - t) + (g(X, Y + 1) * (1 - s) + g(X + 1, Y + 1) * s) * t; }; };
export const field = (oct, seed) => { const L = oct.map(([n], i) => lattice(n, seed + i * 97)), S = oct.reduce((s, o) => s + o[1], 0); return (u, v) => { let q = 0; oct.forEach(([n, w], i) => { q += w * L[i](u * n, v * n); }); return q / S; }; };
const tex = (c, srgb) => { const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const wrap = (g, N, f) => { for (const x of [-N, 0, N]) for (const y of [-N, 0, N]) { g.save(); g.translate(x, y); f(); g.restore(); } };
export function leather(N = 1024) {
  const blot = field([[3, 1], [6, .7], [13, .5], [29, .5], [61, .35]], 11), fine = field([[64, 1], [128, 1], [256, .8]], 5), warm = field([[4, 1], [9, .6]], 77), r = rng(3);
  const c = cv(N, N), g = c.getContext('2d'), d = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N, i = 4 * (y * N + x), b = Math.min(1, Math.max(0, (blot(u, v) - .5) * 1.9 + .5)), w = warm(u, v) - .5, q = .74 + .25 * b + (fine(u, v) - .5) * .07; d.data[i] = 255 * Math.min(1, q + .012); d.data[i + 1] = 255 * Math.min(1, q - (1 - b) * .05 + w * .03); d.data[i + 2] = 255 * Math.min(1, q - (1 - b) * .08 + w * .05); d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0);
  const scr = Array.from({ length: 190 }, () => ({ x: r() * N, y: r() * N, a: r() * 6.3, l: 8 + r() ** 3 * 150, b: (r() - .5) * .7, o: .14 + r() ** 2 * .5, w: .7 + r() * 1.1, k: r() < .72 }));
  const lines = (g, f) => wrap(g, N, () => scr.forEach(s => { f(g, s); g.beginPath(); g.moveTo(s.x, s.y); g.quadraticCurveTo(s.x + Math.cos(s.a) * s.l * .5, s.y + Math.sin(s.a) * s.l * .5, s.x + Math.cos(s.a + s.b) * s.l, s.y + Math.sin(s.a + s.b) * s.l); g.stroke(); }));
  g.lineCap = 'round'; lines(g, (g, s) => { g.lineWidth = s.w; g.strokeStyle = s.k ? `rgba(255,244,222,${s.o})` : `rgba(90,45,15,${s.o * .8})`; });
  const H = cv(N, N), hg = H.getContext('2d'), hd = hg.createImageData(N, N), wr = field([[5, 1], [11, .5]], 31), pore = field([[180, 1], [90, .8], [40, .5]], 41);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N, i = 4 * (y * N + x), q = 128 + (pore(u, v) - .5) * 70 + (wr(u, v) - .5) * 90; hd.data[i] = hd.data[i + 1] = hd.data[i + 2] = q; hd.data[i + 3] = 255; }
  hg.putImageData(hd, 0, 0); hg.lineCap = 'round'; lines(hg, (g, s) => { g.lineWidth = s.w * 1.3; g.strokeStyle = `rgba(60,60,60,${s.o})`; });
  const h = hg.getImageData(0, 0, N, N).data, n = cv(N, N), ng = n.getContext('2d'), nd = ng.createImageData(N, N), at = (x, y) => h[4 * (((y + N) % N) * N + (x + N) % N)] / 255;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = 4 * (y * N + x), dx = (at(x - 1, y) - at(x + 1, y)) * 2.2, dy = (at(x, y + 1) - at(x, y - 1)) * 2.2, l = Math.hypot(dx, dy, 1); nd.data[i] = 127.5 + 127.5 * dx / l; nd.data[i + 1] = 127.5 + 127.5 * dy / l; nd.data[i + 2] = 127.5 + 127.5 / l; nd.data[i + 3] = 255; }
  ng.putImageData(nd, 0, 0);
  return { map: tex(c, true), normalMap: tex(n) };
}
export function stitchTex() {
  const c = cv(128, 64), g = c.getContext('2d');
  const s = g.createLinearGradient(0, 8, 0, 56); s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(.5, 'rgba(70,45,30,.5)'); s.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = 'rgba(40,24,14,.28)'; g.fillRect(0, 25, 128, 14);
  for (const x of [0, 128]) { g.fillStyle = 'rgba(30,16,8,.8)'; g.beginPath(); g.ellipse(x, 32, 13, 11, 0, 0, 7); g.fill(); }
  g.lineCap = 'round'; g.strokeStyle = '#452b17'; g.lineWidth = 17; g.beginPath(); g.moveTo(16, 35); g.lineTo(112, 29); g.stroke();
  g.strokeStyle = '#94693f'; g.lineWidth = 10; g.beginPath(); g.moveTo(17, 34); g.lineTo(111, 28); g.stroke();
  return tex(c, true);
}
export function logoTex(alphaOnly) {
  const c = cv(1024, 512), g = c.getContext('2d'); g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.scale(1, 1);
  const word = (t, x, y, S, s, sp) => { for (const w of t.split(' ')) { g.font = `600 ${S}px Garamond, "Palatino Linotype", Georgia, serif`; g.fillText(w[0], x, y + (S - s) * .3); x += g.measureText(w[0]).width + 2; g.font = `600 ${s}px Garamond, "Palatino Linotype", Georgia, serif`; for (const k of w.slice(1).toUpperCase()) { g.fillText(k, x, y); x += g.measureText(k).width + sp; } x += s * .3; } return x; };
  word('Saddleback', 60, 220, 190, 118, 1); word('Leather Co.', 60, 380, 190, 118, 1);
  return tex(c, true);
}
