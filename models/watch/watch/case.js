import { Solid } from './solid.js'; import { S } from './sizes.js';
const rad = Math.PI / 180, lerp = (a, b, t) => a + (b - a) * t, sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const shape = () => {
  const ca = Math.cos(S.ang * rad), sa = Math.sin(S.ang * rad), R = S.R, yt = R * sa, wallX = y => { y = Math.abs(y); return y < yt ? Math.sqrt(R * R - y * y) : (R - y * sa) / ca; };
  const E = [wallX(S.Ey), S.Ey, S.Ez], B = [wallX(S.by), S.by, 0];
  const Ax0 = 9.64, rA = S.capR, coneZ = (x, y) => -(Math.hypot(x, y - S.capY) - S.capR) * S.slope;
  const A = [Ax0, S.capY + Math.sqrt(rA * rA - Ax0 * Ax0), 0]; let N = cross(sub(E, B), sub(A, B)); if (N[2] < 0) N = N.map(v => -v); const facZ = (x, y) => -(N[0] * (x - B[0]) + N[1] * (y - B[1])) / N[2];
  const solve = (f, a, b) => { for (let i = 0; i < 60; i++) { const m = (a + b) / 2; (f(a) > 0) === (f(m) > 0) ? a = m : b = m; } return (a + b) / 2; };
  const Kx = solve(x => coneZ(x, S.notchY) - facZ(x, S.notchY), 5, 10.5), K = [Kx, S.notchY, coneZ(Kx, S.notchY)], D = [S.D[0], S.D[1], facZ(S.D[0], S.D[1])];
  const arcEnd = S.archY + S.archR * Math.sin(S.archA * rad), zArc = S.sideZ - S.archR * (1 - Math.cos(S.archA * rad)), bot = y => { y = Math.abs(y); if (y < S.archY) return S.sideZ; if (y < arcEnd) return S.sideZ - S.archR + Math.sqrt(S.archR ** 2 - (y - S.archY) ** 2); return lerp(zArc, S.Gz, (y - arcEnd) / (S.Gy - arcEnd)); };
  return { wallX, E, B, A, N, facZ, coneZ, K, D, bot, arcEnd, zArc, yt, ca, sa };
};
export const buildCase = w => {
  const G = shape(), { wallX, E, B, A, N, facZ, coneZ, K, D, bot, arcEnd, yt, ca, sa } = G, s = new Solid(w), m = (p, x, y) => [p[0] * x, p[1] * y, p[2]], xi = S.lugIn;
  const F = [wallX(S.Fy), S.Fy, S.Fz], GG = [wallX(S.Gy), S.Gy, S.Gz], Gi = [xi, S.Gy, S.Gz], Fi = [xi, S.Fy, S.Fz], ty = S.Fy + (S.Ey - S.Fy) * .9, Di = [xi, ty, lerp(S.Fz, S.Ez, .9)], Hy = Math.sqrt((S.hole) ** 2 - xi * xi), Hi = [xi, Hy, bot(Hy)];
  const zc = K[2] - S.roof, Kc = [K[0], K[1], zc], cMid = y => zc + S.roofSlope * (S.notchY - y), yM = Math.sqrt(S.hole ** 2 - K[0] ** 2), M = [K[0], yM, cMid(yM)], cn = (() => { const n = cross(sub(D, Kc), sub(M, Kc)); return n[2] > 0 ? n.map(v => -v) : n; })(), cSide = (x, y) => Kc[2] - (cn[0] * (x - Kc[0]) + cn[1] * (y - Kc[1])) / cn[2], Hc = [xi, Hy, cSide(xi, Hy)];
  const phK = Math.atan2(K[0], K[1] - S.capY), phA = Math.atan2(A[0], A[1] - S.capY), on = (r, p) => [Math.sin(p) * r, S.capY + Math.cos(p) * r], ph = [], nK = 24, nA = 6; for (let i = -nK; i <= nK; i++) ph.push(phK * i / nK); for (let i = 1; i <= nA; i++) { ph.push(phK + (phA - phK) * i / nA); ph.unshift(-(phK + (phA - phK) * i / nA)); }
  const top = ph.map(p => [...on(S.capR, p), 0]), low = ph.map(p => { const a = Math.abs(p); if (a <= phK + 1e-9) { const r = (S.notchY - S.capY) / Math.cos(p), q = on(r, p); return [q[0], S.notchY, coneZ(...q)]; } if (a > phA - 1e-9) return [...on(S.capR, p), 0]; let lo = S.capR, hi = S.capR + 6; for (let i = 0; i < 60; i++) { const r = (lo + hi) / 2, q = on(r, a); coneZ(...q) > facZ(...q) ? hi = r : lo = r; } const q = on((lo + hi) / 2, a); return [q[0] * Math.sign(p), q[1], coneZ(...q)]; });
  const ys = []; const put = (a, b, n) => { for (let i = 0; i < n; i++) ys.push(lerp(a, b, i / n)); }; put(0, yt, 24); put(yt, S.archY, 6); put(S.archY, S.by, 6); put(S.by, Hy, 4); put(Hy, arcEnd, 2); put(arcEnd, S.Gy, 2); put(S.Gy, S.Fy, 4); put(S.Fy, S.Ey, 3); ys.push(S.Ey); const Y = [...ys.slice(1).reverse().map(v => -v), ...ys];
  const topZ = y => { const a = Math.abs(y); return a <= S.by + 1e-9 ? 0 : lerp(0, S.Ez, (a - S.by) / (S.Ey - S.by)); }, lowZ = y => { const a = Math.abs(y); return a <= S.Gy + 1e-9 ? bot(a) : a <= S.Fy + 1e-9 ? lerp(S.Gz, S.Fz, (a - S.Gy) / (S.Fy - S.Gy)) : lerp(S.Fz, S.Ez, (a - S.Fy) / (S.Ey - S.Fy)); }, wn = (x, y) => { const a = Math.abs(y); return a < yt ? [x, y, 0] : [ca * Math.sign(x), sa * Math.sign(y), 0]; };
  const slopeN = y => { const h = 1e-3, a = Math.abs(y), k = (bot(a + h) - bot(Math.max(0, a - h))) / (a < h ? a + h : 2 * h); return [0, k * Math.sign(y || 1), -1]; }, rh = S.hole, holeN = p => [-p.x, -p.y, 0];
  const sideTop = x => Y.filter(y => Math.abs(y) <= S.by + 1e-9).map(y => [x * wallX(y), y, 0]), bev = [];
  const loop = [...sideTop(1), ...[...top].reverse().map(p => p), ...sideTop(-1).reverse(), ...top.map(p => m(p, 1, -1))];
  const hx = (x0, x1, n) => Array.from({ length: n + 1 }, (_, i) => lerp(x0, x1, i / n)), hAng = []; for (const y of ys.filter(y => y < Hy - 1e-9)) hAng.push(Math.asin(y / rh)); for (const [a, b, n] of [[Math.atan2(Hy, xi), Math.atan2(yM, K[0]), 4], [Math.atan2(yM, K[0]), Math.PI / 2, 16]]) for (let i = 0; i < n; i++) hAng.push(lerp(a, b, i / n)); const q1 = [...hAng, Math.PI / 2], full = [...q1.slice(0, -1), ...q1.slice(1).reverse().map(a => Math.PI - a), ...q1.slice(0, -1).map(a => Math.PI + a), ...q1.slice(1).reverse().map(a => 2 * Math.PI - a)], hc = z => full.map(a => [rh * Math.cos(a), rh * Math.sin(a), z]);
  s.face('top', [loop, hc(0)], [0, 0, 1]);
  { const zb = a => { const y = Math.abs(rh * Math.sin(a)); return y < Hy - 1e-9 ? bot(y) : y < yM - 1e-9 ? cSide(Math.abs(rh * Math.cos(a)), y) : cMid(y); }, aH = Math.atan2(Hy, xi);
    for (const [x, y] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const T1 = [], B1 = []; for (const a of q1) { const p = [rh * Math.cos(a) * x, rh * Math.sin(a) * y]; T1.push([...p, 0]); if (Math.abs(a - aH) < 1e-9) { T1.push([...p, 0]); B1.push([...p, bot(Hy)]); } B1.push([...p, zb(a)]); } s.face('hole', [[...T1, ...B1.slice().reverse()]], holeN, { zip: [T1, B1] }); } }
  for (const y of [1, -1]) {
    const t = top.map(p => m(p, 1, y)), l = low.map(p => m(p, 1, y)); s.face('cap' + y, [[...t, ...l.slice(1, -1).reverse()]], p => { const r = Math.hypot(p.x, p.y - S.capY * y); return [p.x / r * S.slope, (p.y - S.capY * y) / r * S.slope, 1]; }, { zip: [t, l] });
    const kI = low.findIndex(p => Math.abs(p[0] + K[0]) < 1e-3), kJ = low.length - 1 - kI, mid = l.slice(kI, kJ + 1); s.face('notch' + y, [[...mid, m(Kc, 1, y), m(Kc, -1, y)]], [0, y, 0]);
    const arc = q1.filter(a => a >= Math.atan2(yM, K[0]) - 1e-9), hr = arc.map(a => [rh * Math.cos(a), rh * Math.sin(a) * y, cMid(rh * Math.sin(a))]); s.face('roof' + y, [[m(Kc, -1, y), m(Kc, 1, y), ...hr, ...hr.slice(0, -1).reverse().map(p => m(p, -1, 1))]], [0, -S.roofSlope * y, -1]);
    for (const x of [1, -1]) {
      const side = low.slice(kJ).map(p => m(p, x, y)); s.face(`facet${x}${y}`, [[...side, m(B, x, y), ...Y.filter(v => v > S.by + 1e-9).map(v => [x * wallX(v), v * y, topZ(v)]), m(D, x, y)]], [N[0] * x, N[1] * y, N[2]]);
      const sl = cross(sub(D, K), [0, 0, 1]); s.face('slant', [[m(K, x, y), m(D, x, y), m(Kc, x, y)]], sl[1] > 0 ? [sl[0] * x, sl[1] * y, 0] : [-sl[0] * x, -sl[1] * y, 0]);
      const ha = q1.filter(a => a >= Math.atan2(Hy, xi) - 1e-9 && a <= Math.atan2(yM, K[0]) + 1e-9).map(a => [rh * Math.cos(a), rh * Math.sin(a)]).map(p => [p[0] * x, p[1] * y, cSide(p[0], p[1])]); s.face('roofside', [[m(Kc, x, y), m(D, x, y), ...ha]], [cn[0] * x, cn[1] * y, cn[2]]);
      const yb = Y.filter(v => v >= Hy - 1e-9 && v <= S.Gy + 1e-9), inn = yb.map(v => [xi * x, v * y, bot(v)]); s.face('lugin', [[m(D, x, y), m(Hc, x, y), ...inn, m(Fi, x, y), m(Di, x, y)]], [-x, 0, 0]);
      const p1 = [0, (S.Fz - S.Ez) * -1, -(S.Ey - S.Fy)]; s.face(`end${x}${y}`, [[m(E, x, y), ...Y.filter(v => v > S.Fy + 1e-9 && v < S.Ey - 1e-9).reverse().map(v => [x * wallX(v), v * y, lowZ(v)]), m(F, x, y), m(Fi, x, y), m(Di, x, y)]], [0, p1[1] * y, p1[2]]);
      let tn = cross(sub(E, D), sub(Di, D)); if (tn[2] > 0) tn = tn.map(v => -v); s.face('tip', [[m(D, x, y), m(E, x, y), m(Di, x, y)]], [tn[0] * x, tn[1] * y, tn[2]]);
      s.face(`under${x}${y}`, [[m(GG, x, y), ...Y.filter(v => v > S.Gy + 1e-9 && v < S.Fy - 1e-9).map(v => [x * wallX(v), v * y, lowZ(v)]), m(F, x, y), m(Fi, x, y), m(Gi, x, y)]], [0, y * (S.Fz - S.Gz) / (S.Fy - S.Gy), -1]);
    }
  }
  for (const x of [1, -1]) {
    const T1 = Y.map(y => [x * wallX(y), y, topZ(y)]), L1 = Y.map(y => [x * wallX(y), y, lowZ(y)]); s.face('wall' + x, [[...T1, ...L1.slice(1, -1).reverse()]], p => wn(p.x, p.y), { zip: [T1, L1] });
    const yb = Y.filter(v => Math.abs(v) <= S.Gy + 1e-9), O = yb.map(y => [x * wallX(y), y, bot(y)]), I = yb.map(y => Math.abs(y) >= Hy - 1e-9 ? [x * xi, y, bot(y)] : [x * Math.sqrt(rh * rh - y * y), y, bot(y)]); s.face('belly' + x, [[...O, ...I.slice().reverse()]], p => slopeN(p.y), { zip: [O, I] });
  }
  const g = s.build(); g.userData.open = s.open; return g;
};
