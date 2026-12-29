import { nor, drop, PTS as P } from './body.mjs';
const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], un = v => { const l = Math.hypot(...v); return v.map(q => q / l); };
export const frame = p => { const c = drop(...p), n = nor(...c), u = un(cr([0, 1, 0], n)), v = cr(n, u); return { c, n, u, v }; };
export const VENTS = [[24.6, P.Af[2] + .5, P.Ar[2] + 2.3], [50.6, P.Mf[2] + 2.2, P.Mr[2] + 2.2], [24.6, P.Bf[2] + 3.2, P.Br[2] + 3.2]].map(([x, a, b]) => ({ x, a: a - 3.9, b: b + 3.9, w: 3.9 }));
export const LOCK = (() => { const F = frame([-91.7, 54, -81.8]); return frame(F.c.map((c, k) => c - 3.8 * F.u[k] - 6.8 * F.v[k])); })(), RIV = [frame([103.3, 44.9, 50.9]), frame([-103.3, 46, 52.5])];
export const local = (F, x, y, z) => { const d = [x - F.c[0], y - F.c[1], z - F.c[2]]; return [d[0] * F.u[0] + d[1] * F.u[1] + d[2] * F.u[2], d[0] * F.v[0] + d[1] * F.v[1] + d[2] * F.v[2], d[0] * F.n[0] + d[1] * F.n[1] + d[2] * F.n[2]]; };
export const WORD = frame([68.2, 46.3, 106.0]);
const st = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const tab = (u, v) => .2 + 2.6 * (1 - st(-19, -9.5, u)) * (1 - st(3, 10.5, Math.abs(v - .3)));
