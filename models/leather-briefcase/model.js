import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, lathe, tube, curveOf } from './kit.js';
import { leather, stitchTex, logoTex, field } from './leather.js';
export const COLORS = { Tobacco: '#c28038', Chestnut: '#7a3b1c', 'Dark Coffee Brown': '#3b261b', Black: '#1b1a1a' };
const EDGE = { '#c28038': '#b06c30', '#7a3b1c': '#9c5122', '#3b261b': '#8d5426', '#1b1a1a': '#2a2523' };
const V3 = (...a) => new T.Vector3(...a), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const soft = field([[3, 1], [7, .5]], 9), W = (u, v, s) => (soft(u / 420 + s * .37 + 5, v / 420 + s * .71 + 5) - .5) * 2;
const profile = pts => {
  const c = new T.CatmullRomCurve3(pts.map(p => V3(0, p[1], p[0])), false, 'centripetal'), n = 260, P = c.getSpacedPoints(n), len = c.getLength(), at = v => { const t = v / len * n, i = cl(Math.floor(t), 0, n - 1), f = t - i, a = P[i], b = P[i + 1]; return { y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f }; };
  const nor = v => { const a = at(v - 2), b = at(v + 2), l = Math.hypot(b.y - a.y, b.z - a.z); return { y: (b.z - a.z) / l, z: -(b.y - a.y) / l }; };
  return { len, at, nor, F: (dx = () => 0, dh = () => 0) => (u, v, h) => { const p = at(v), q = nor(v), k = h + dh(u, v); return [u + dx(v), p.y + q.y * k, p.z + q.z * k]; }, vAt: (y, from = 0) => { for (let v = from; v < len; v += .5) if (at(v).y <= y && at(v + 1).y < at(v).y) return v; return len; } };
};
export function build() {
  const root = new T.Group(); root.name = 'briefcase';
  const L = leather(), nz = s => new T.Vector2(s, s);
  const lea = (o = {}) => new T.MeshPhysicalMaterial({ color: COLORS.Tobacco, map: L.map, normalMap: L.normalMap, normalScale: nz(.55), roughness: .62, specularIntensity: .55, ...o });
  const M = { leather: lea(), suede: lea({ color: '#a98468', roughness: 1, specularIntensity: .1, normalScale: nz(.9) }), inner: lea({ roughness: .9, specularIntensity: .2 }), edge: new T.MeshPhysicalMaterial({ color: EDGE[COLORS.Tobacco], roughness: .9, specularIntensity: .2, side: T.DoubleSide, normalMap: L.normalMap, normalScale: nz(1) }),
    stitch: new T.MeshPhysicalMaterial({ map: stitchTex(), transparent: true, depthWrite: false, roughness: .85, specularIntensity: .2, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), hole: new T.MeshPhysicalMaterial({ color: '#160c06', roughness: 1, specularIntensity: 0 }), logo: new T.MeshPhysicalMaterial({ color: '#4a2408', map: logoTex(), transparent: true, opacity: .8, depthWrite: false, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    rivet: mat.gloss('#4a4644'), nickel: mat.chrome() };
  Object.assign(M.rivet, { metalness: .75, roughness: .42, clearcoat: 0 }); Object.assign(M.nickel, { color: new T.Color('#e6e5e2'), roughness: .06, envMapIntensity: 1.25 });
  Object.entries(M).forEach(([k, m]) => { m.name = k; });
  let tag = 'front'; const add = (g, m) => { const o = new T.Mesh(g, m); o.userData.part = tag; root.add(o); return o; };
  let seed = 1; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const mesh = (pos, uv, idx) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const ends = (v0, v1, n, r0, r1) => { const a = []; for (let i = 0; i < 9 && r0; i++) a.push(v0 + r0 * (1 - Math.cos(i / 9 * Math.PI / 2))); const s = v0 + (r0 || 0), e = v1 - (r1 || 0); for (let i = 0; i <= n; i++) a.push(s + (e - s) * i / n); for (let i = 1; i <= 9 && r1; i++) a.push(e + r1 * Math.sin(i / 9 * Math.PI / 2)); return a; };
  const S3 = 300;
  const sheet = (F, { w, lo, hi, v0 = 0, v1, r0 = 0, r1 = 0, nu = 10, nv = 30, t = 4, m = M.leather, back = M.inner, edge = M.edge, caps = [1, 1] }) => {
    const hw = v => { const a = r0 && v < v0 + r0 ? r0 - Math.sqrt(Math.max(0, r0 * r0 - (v0 + r0 - v) ** 2)) : 0, b = r1 && v > v1 - r1 ? r1 - Math.sqrt(Math.max(0, r1 * r1 - (v - v1 + r1) ** 2)) : 0; return Math.max(a, b); };
    const LO = v => (lo ? lo(v) : -w / 2) + hw(v), HI = v => (hi ? hi(v) : w / 2) - hw(v), vs = ends(v0, v1, nv, r0, r1), ou = rnd(), ov = rnd();
    const mv = (v0 + v1) / 2, mu = (LO(mv) + HI(mv)) / 2, p = V3(...F(mu, mv, 0)), out = V3(...F(mu, mv, 1)).sub(p), flip = V3(...F(mu + 1, mv, 0)).sub(p).cross(V3(...F(mu, mv + 1, 0)).sub(p)).dot(out) < 0;
    const grid = (h, f) => { const pos = [], uv = [], idx = []; vs.forEach((v, j) => { for (let i = 0; i <= nu; i++) { const u = LO(v) + (HI(v) - LO(v)) * i / nu; pos.push(...F(u, v, h)); uv.push(u / S3 + ou, -v / S3 + ov); if (i < nu && j < vs.length - 1) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(...(f ? [a, b, a + 1, b, b + 1, a + 1] : [a, a + 1, b, b, a + 1, b + 1])); } } }); return mesh(pos, uv, idx); };
    add(grid(t, flip), m); if (back) add(grid(0, !flip), back);
    const loop = []; vs.forEach(v => loop.push([HI(v), v])); const q = Math.max(2, Math.round(nu / 2)); for (let i = 1; i < q; i++) loop.push([HI(v1) + (LO(v1) - HI(v1)) * i / q, v1]); [...vs].reverse().forEach(v => loop.push([LO(v), v])); for (let i = 1; i < q; i++) loop.push([LO(v0) + (HI(v0) - LO(v0)) * i / q, v0]);
    const n = loop.length, nor = loop.map((_, i) => { const a = loop[(i + n - 1) % n], b = loop[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
    const pos = [], uv = [], idx = [], R = [[0, 0], [.5, .22], [.5, .78], [0, 1]]; let s = 0;
    for (let i = 0; i <= n; i++) { const c = loop[i % n], k = nor[i % n]; if (i) s += Math.hypot(c[0] - loop[i - 1][0], c[1] - loop[i - 1][1]); R.forEach(([o, h], j) => { pos.push(...F(c[0] + k[0] * o, c[1] + k[1] * o, h * t)); uv.push(s / 80, h * .06 + ou); if (i < n && j < 3) { const a = i * 4 + j; idx.push(...(flip ? [a, a + 1, a + 4, a + 4, a + 1, a + 5] : [a, a + 4, a + 1, a + 4, a + 5, a + 1])); } }); }
    if (edge) add(mesh(pos, uv, idx), edge);
    const P = { F, t, loop, nor, v0, v1, LO, HI };
    P.inset = (d, keep = () => true) => { const o = []; loop.forEach((c, i) => { const q = [c[0] - nor[i][0] * d, c[1] - nor[i][1] * d]; if (!keep(c[1], c[0])) { o.push(null); return; } if (loop.every((e, j) => Math.hypot(e[0] - q[0], e[1] - q[1]) > d - .12)) o.push(q); }); let k = o.indexOf(null); const z = k < 0 ? [...o, o[0]] : [...o.slice(k), ...o.slice(0, k)], runs = [[]]; z.forEach(q => { if (q) runs.at(-1).push(q); else if (runs.at(-1).length) runs.push([]); }); return runs.filter(r => r.length > 1); };
    P.sew = (d, keep) => { P.inset(d, keep).forEach(r => stitch(F, r, t)); return P; };
    P.holes = (list, r = 2) => { list.forEach(([u, v]) => disc(F, u, v, t + .25, r, M.hole)); return P; };
    P.rivets = (list, r = 5.6) => { list.forEach(([u, v]) => rivet(F, u, v, t, r)); return P; };
    return P;
  };
  const stitch = (F, pts, h, w = 2.7, pitch = 4.3) => {
    const q = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 9)); for (let k = 0; k < n; k++) q.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } q.push(pts.at(-1));
    const L = [0]; for (let i = 1; i < q.length; i++) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); const k = Math.max(1, Math.round(L.at(-1) / pitch)) / L.at(-1), pos = [], uv = [], idx = [];
    q.forEach((c, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / l * w / 2, -(b[0] - a[0]) / l * w / 2]; [-1, 1].forEach((s, j) => { pos.push(...F(c[0] + n[0] * s, c[1] + n[1] * s, h + .3)); uv.push(L[i] * k, j); }); if (i < q.length - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); });
    const g = mesh(pos, uv, idx), o = V3(...F(...q[0], h + 1)).sub(V3(...F(...q[0], h))), N = V3().fromBufferAttribute(g.attributes.normal, 0); if (N.dot(o) < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; g.setIndex(idx); g.computeVertexNormals(); } add(g, M.stitch);
  };
  const frame = (F, u, v, h) => { const p = V3(...F(u, v, h)), n = V3(...F(u, v, h + 1)).sub(p).normalize(), a = V3(...F(u + 1, v, h)).sub(p); a.addScaledVector(n, -a.dot(n)).normalize(); return new T.Matrix4().makeBasis(a, n.clone().cross(a), n).setPosition(p); };
  const disc = (F, u, v, h, r, m) => add(new T.CircleGeometry(r, 14).applyMatrix4(frame(F, u, v, h)), m);
  const rivet = (F, u, v, h, r) => add(lathe([[0, 1.5], [r * .6, 1.4], [r * .88, 1], [r, .35], [r, -.4]], 28).rotateX(Math.PI / 2).applyMatrix4(frame(F, u, v, h)), M.rivet);

  const wrapT = (p, q, r, sq = .8) => { const A = V3(...p), B = V3(...q), ax = B.clone().sub(A), l = ax.length(), Q = new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), ax.normalize()), go = (g, m, k) => { g.scale(1, 1, sq); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * r * k / S3 + .13 * (p[0] + 300) / 60, u.getY(i) * l / S3 + p[1] / 97); g.applyQuaternion(Q); add(g.translate(A.x, A.y, A.z), m); }; go(lathe([[r * .97, .3], [r, 1], [r, l - 1], [r * .97, l - .3]], 28), M.leather, 6.28); for (const [y, d] of [[0, 1], [l, -1]]) go(lathe(d > 0 ? [[0, 2.5], [r * .5, 2.2], [r * .56, 0], [r * .97, .3]] : [[r * .97, l - .3], [r * .56, l], [r * .5, l - 2.2], [0, l - 2.5]], 24), M.edge, 1); };
  const front = profile([[12, 274], [32, 256], [55, 222], [75, 180], [89, 120], [95, 60], [98, 4]]), bul = (u, v, a, len) => a * (1 - (u / 203) ** 2) * Math.sin(cl(v / len) * Math.PI);
  const Fp = front.F(() => 0, (u, v) => bul(u, v, 4, front.len) - 7 * Math.abs(u / 203) ** 4 * Math.sin(cl(v / front.len) * Math.PI) + W(u, v, 1) * 1.6);
  const vp = y => front.vAt(y);
  const fp = sheet(Fp, { w: 406, v1: front.len, r1: 26, nu: 64, nv: 48, t: 4 }), low = v => v > vp(170);
  fp.sew(8).sew(22, low).rivets([[-176, vp(16)], [176, vp(16)]], 6.4);

  tag = 'flap';
  const flapP = [[-99, 4], [-96, 60], [-91, 130], [-85, 200], [-80, 250], [-74, 275], [-60, 290], [-38, 295.5], [-13, 296], [12, 290.5], [36, 277], [56, 254], [71, 226], [82, 195], [90, 157]];
  const flap = profile(flapP), fl = flap.len, crest = flap.vAt(295.6) , vf = y => flap.vAt(y, crest);
  const Ff = flap.F(() => 0, (u, v) => { const k = sm(crest - 30, fl, v), e = Math.abs(u / 202); return (v < crest - 60 ? 3 * Math.sin(cl(v / (crest - 60)) * Math.PI) * (1 - e * e) : 0) + W(u, v, 2) * 2 + k * (3 * (1 - e * e) - 10 * e ** 5 + Math.sin(u / 34) * .7 * k); });
  const body = sheet(Ff, { w: 404, v1: fl, r0: 26, r1: 38, nu: 60, nv: 110, t: 4, back: M.suede });
  const Fi = (u, v, h) => Ff(u, v, -h); sheet(Fi, { w: 300, v0: 300 * 0 + flapStrip(), v1: flapStrip() + 24, nu: 24, nv: 5, t: 3, m: M.suede, back: null }).rivets([[-105, flapStrip() + 12], [0, flapStrip() + 12], [105, flapStrip() + 12]], 4.6); for (const [u, v] of [[-124, 52], [124, 52], [-150, 26], [150, 26]]) rivet(Fi, u, crest + 20 + v, 0, 4.6);
  function flapStrip() { return crest + 118; }
  body.sew(8).sew(20);
  const vb = y => { for (let v = 0; v < crest; v += .5) if (flap.at(v).y >= y) return v; return crest; };
  const Fb = (u, v, h) => Ff(u, v, h + 4);
  tag = 'pocketB'; sheet(Fb, { w: 403, v0: 1, v1: vb(223), r0: 25, nu: 36, nv: 24, t: 3.4 }).sew(8).sew(20).rivets([[-178, 16], [178, 16]], 6);
  tag = 'flap'; body.rivets([[-191, vb(270)], [191, vb(270)]], 6);

  tag = 'divider';
  const divF = (u, v, h) => { const y = 286 - v; return [u, y, 17 - (y - 2) * .08 + h - 3]; };
  sheet(divF, { w: 407, v1: 282, r1: 16, r0: 10, nu: 6, nv: 20, t: 7, m: M.inner });
  tag = 'pockets'; for (const [x, w, dp, b] of [[-62, 104, 96, 26], [66, 92, 84, 20]]) { const Fk = (u, v, h) => { const k = Math.cos(cl(Math.abs(u) / (w / 2)) * Math.PI / 2), y = 268 - v - 12 * k * (1 - sm(0, 40, v)); return [x + u, y, 17 - (y - 2) * .08 + 4.5 + b * k * (1 - .75 * sm(20, dp, v)) + h]; }; sheet(Fk, { w, v1: dp, r1: 24, nu: 24, nv: 14, t: 2.6 }).sew(5, v => v > 14); }
  const zf = y => front.at(front.vAt(y)).z, zd = y => 17 - (y - 2) * .08, zb = y => flap.at(vb(y)).z;
  const gusset = (s, za, zc, top, dep, seedW) => { const lz = y => za(y) - zc(y); return (u, v, h) => { const k = u / 100, y = top - v + (dep < 20 ? 6 / 17 * 0 : 17 * Math.sin(cl(k) * Math.PI) ** .8 * sm(170, 266, v)); const cr = 27 - Math.sqrt(Math.max(0, 27 * 27 - Math.max(0, 31 - y) ** 2)), ed = dep > 20 ? 1 - sm(0, .3, k) : sm(.7, 1, k); return [s * (201 - cr * ed - dep * Math.sin(cl(k) * Math.PI) ** .8 * (.35 + .65 * sm(4, 150, y)) * (1 + .25 * W(k * 100, v, seedW)) + h), y, za(y) - 3 - k * (lz(y) - 6)]; }; };
  for (const s of [-1, 1]) { tag = s > 0 ? 'sideR' : 'sideL';
    const A = gusset(s, y => zf(Math.min(y, 272)) - 7 * Math.sin(cl(front.vAt(Math.min(y, 272)) / front.len) * Math.PI), y => zd(y), 272, 36, 3 + s), B0 = gusset(s, y => zd(y) + 1, y => zb(y) - 4.5, 278, 15, 8 + s);
    const B = (u, v, h) => { const p = B0(u, v, h), k = u / 100, y = 278 - v, d = y - (30 + 34 * k), f = 9 * Math.exp(-((d / 13) ** 2)) * sm(.05, .3, k) * sm(1, .8, k); p[0] += s * f; return p; };
    const g = { lo: () => 0, hi: () => 100, v1: 277, nu: 18, nv: 24, t: 1.2, edge: null };
    sheet(A, { ...g, v1: 266 }); sheet(B, { ...g, v1: 272 }); for (const [G, a, e] of [[A, 6, 185], [A, 94, 262], [B, 6, 130], [B, 94, 130]]) stitch(G, [[a, 6], [a, 60], [a, 120], [a, e]], 1.4);
    const low2 = (u, v, h) => A(u, v, h + 2.2); sheet(low2, { lo: () => 2, hi: () => 97, v0: 184, v1: 266, nu: 16, nv: 8, t: 1.6, edge: M.edge }); stitch(low2, [[6, 188], [50, 188], [94, 188]], 1.7);
    const bot = (u, v, h) => { const z = 94 - v; return [s * (150 + u), 5 + 5 * Math.sin(cl(v / 188) * Math.PI * 2) ** 2 - h, z]; };
    const pk = (u, v, h) => { const y = 146 - v, k = cl(u / 100), q = Math.sin(k * Math.PI) ** .7, o = 1 - sm(70, 138, v); return [s * (203 + (8 + 22 * o) * q + h + 1.5 * W(u, v, 5) + 7 * Math.exp(-(((y - 26 - 40 * k) / 11) ** 2)) * sm(.1, .35, k) * sm(1, .8, k)), y, zd(y) - 9 - u / 100 * (zd(y) - 9 - zb(y) - 4)]; };
    tag = s > 0 ? 'sidePocketR' : 'sidePocketL'; sheet(pk, { lo: () => 0, hi: () => 100, v1: 139, nu: 20, nv: 20, t: 2.4, edge: null, back: M.inner }); add(mesh(...rim(pk, 2.4)), M.edge); stitch(pk, [[3, 6], [25, 6], [50, 6], [75, 6], [97, 6]], 2.4);
  }
  function rim(F, t) { const pos = [], uv = [], idx = []; for (let i = 0; i <= 20; i++) { pos.push(...F(i * 5, 0, 0), ...F(i * 5, -.5, t / 2), ...F(i * 5, 0, t)); uv.push(i / 10, 0, i / 10, .02, i / 10, .04); if (i < 20) for (let j = 0; j < 2; j++) { const a = i * 3 + j; idx.push(a, a + 1, a + 3, a + 3, a + 1, a + 4); } } return [pos, uv, idx]; }
  tag = 'floor'; sheet((u, v, h) => [u, 24 - h - 16 * Math.abs(v / 96 - 1) ** 3, 96 - v], { w: 380, v1: 192, nu: 8, nv: 14, t: 3, m: M.inner });

  tag = 'blocker'; sheet((u, v, h) => [u * 0 + h, 291 - v, -22 + u], { lo: v => -30 - 16 * sm(0, 40, v), hi: v => 30 + 22 * sm(0, 40, v), v1: 60, nu: 4, nv: 6, t: 2, m: M.inner });

  const sx = v => 116 + 10 * sm(crest, fl, v);
  for (const s of [-1, 1]) {
    tag = 'flapStraps'; const lift = v => 4 + 5 * Math.exp(-(((v - crest) / 34) ** 2)), v0 = vb(218), v1 = vf(183), F = (u, v, h) => Ff(u + s * sx(v), v, h + lift(v) + .4 * W(u, v, 11 + s));
    const st = sheet(F, { w: 31, v0, v1, nu: 5, nv: 70, t: 4 }); st.sew(3.4, v => v > v0 + 6 && v < v1 - 1);
    const hs = []; for (let k = 0; k < 6; k++) hs.push([0, vf(205) - 15 - k * 23]); for (let k = 0; k < 3; k++) hs.push([0, vb(270) - k * 21]); st.holes(hs);
    const end = F(0, v1, 0), n = flap.nor(v1), lp = profile([[end[2] + 3, end[1] + .3], [end[2] + 3.4, end[1] - 3.5], [end[2] + 7, end[1] - 6.5], [end[2] + 12, end[1] - 5.5], [end[2] + 15.5, end[1] + 1], [end[2] + 14, end[1] + 10], [end[2] + 9, end[1] + 20], [end[2] + 4, end[1] + 30]]);
    const Fl = (u, v, h) => { const p = lp.at(v), q = lp.nor(v); return [end[0] + u, p.y - q.y * h, p.z - q.z * h]; };
    const lo = sheet(Fl, { w: 31, v1: lp.len, nu: 5, nv: 26, t: 4 }); lo.sew(3.4, v => v > 2 && v < lp.len - 3).holes([[0, lp.len * .58]], 2.1);
    keeper(F, vf(205), 31, 13, 12);
    keeper(F, vb(256), 31, 13, 4.5);
    tag = 'handle'; const tb = V3(...Ff(s * 70, crest - 6, 4)), Ft = (u, v, h) => { const x = 112 - v; return [s * x, tb.y + .8 + h + 2 * sm(76, 66, x), tb.z + u - 3]; };
    sheet(Ft, { lo: v => -11 - 5 * sm(18, 0, v), hi: v => 11 + 5 * sm(18, 0, v), v0: 0, v1: 42, r1: 6, nu: 5, nv: 10, t: 6 }).sew(3, v => v > 14 && v < 36);
    wrapT([s * 70, tb.y + 5, tb.z - 14], [s * 70, tb.y + 5, tb.z + 8], 6.5, 1);
    const rg = add(new T.TorusGeometry(12.5, 1.7, 10, 36), M.nickel); rg.scale.set(.9, 1.35, 1); rg.rotation.set(0, Math.PI / 2 - s * .15, s * -.18, 'YXZ'); rg.position.set(s * 71, tb.y + 20, tb.z - 3);
  }
  function keeper(F, v, w, wd, d) {
    const a = w / 2 + 1.5, sec = [[-a, -1], [-a, d - 2], [-a + 2.5, d + 1], [0, d + 1.6], [a - 2.5, d + 1], [a, d - 2], [a, -1]], c = new T.CatmullRomCurve3(sec.map(p => V3(p[0], p[1], 0)), false, 'catmullrom', .25), len = c.getLength();
    const K = (u, q, h) => { const t = cl(q / len), p = c.getPointAt(t), g = c.getTangentAt(t); return F(p.x - g.y * h, v + u, 4 + p.y + g.x * h); };
    return sheet(K, { w: wd, v1: len, nu: 3, nv: 26, t: 2.6, back: null }).sew(2.7);
  }

  tag = 'strapC';
  const cs = profile([[70, 235], [78, 214], [86, 190], [93, 168], [98, 148], [99.5, 126], [101, 104], [101.5, 84], [102, 60], [103, 36], [106, 14], [111, -3], [117, -13]].map(p => [p[0] + 1.5, p[1]]));
  const cw = curveOf([[0, 7], [5, 15], [10, 25], [14, 30], [20, 30.5], [28, 29.5], [38, 27], [48, 21], [57, 17.6], [70, 17.2], [cs.len, 16.6]], 1), cx = v => -1 * sm(80, 150, v) - 14 * sm(165, cs.len, v) , Fc = cs.F(cx, (u, v) => W(u, v, 21) * .8);
  const cc = sheet(Fc, { lo: v => -cw(v), hi: v => cw(v), v0: 0, v1: cs.len, r1: 9, nu: 8, nv: 70, t: 4.2 }); const cy = y => cs.vAt(y);
  cc.sew(3.6).rivets([[-15, 40], [2, 48], [20, 38]], 5.4).holes([[0, cy(150)], [0, cy(94)], [0, cy(42)], [0, cy(16)], [0, cy(168)]], 2.1);
  tag = 'logo'; const lg = add(new T.PlaneGeometry(40, 20, 6, 6), M.logo); { const p = lg.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...Fc(p.getX(i) + 1, 21 - p.getY(i), 4.5)); lg.geometry.computeVertexNormals(); } lg.name = 'logo';
  tag = 'front'; const under = sheet((u, v, h) => Fp(u + 3, vp(92) + v, h + 4), { w: 32, v1: 52, r1: 14, nu: 4, nv: 8, t: 2 });
  tag = 'keeperC'; keeper((u, v, h) => Fc(u + cx(v), v, h), cy(66), 35, 15, 6);
  const buckle = (m, wt, wb, hh, r = 2.1, pr = 1) => {
    const cs = [[-wb, -2, 4], [-wt, hh, 10], [wt, hh, 10], [wb, -2, 4]], c = []; cs.forEach((p, i) => { const q = cs[(i + 3) % 4], n = cs[(i + 1) % 4], d = k => { const l = Math.hypot(k[0] - p[0], k[1] - p[1]); return [(k[0] - p[0]) / l * p[2], (k[1] - p[1]) / l * p[2]]; }, A = d(q), B = d(n); for (let k = 0; k <= 6; k++) { const t = k / 6, x = (1 - t) ** 2, y = t * t; c.push([p[0] + A[0] * x + B[0] * y, p[1] + A[1] * x + B[1] * y]); } for (let k = 1; k < 5; k++) c.push([p[0] + B[0] + (n[0] + (p[0] - n[0]) / Math.hypot(p[0] - n[0], p[1] - n[1]) * n[2] - p[0] - B[0]) * k / 5, p[1] + B[1] + (n[1] + (p[1] - n[1]) / Math.hypot(p[0] - n[0], p[1] - n[1]) * n[2] - p[1] - B[1]) * k / 5]); });
    const P = c.map(p => V3(p[0], p[1], 1.5 * Math.sin(cl(p[1] / hh) * Math.PI))), N = P.length, pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) { const p = P[i % N], t = P[(i + 1) % N].clone().sub(P[(i + N - 1) % N]).normalize(), o = V3(t.y, -t.x, 0).normalize().negate(), z = V3(0, 0, 1), w = r * (1 + .5 * sm(hh * .55, hh, p.y)); for (let j = 0; j <= 14; j++) { const q = j / 14 * Math.PI * 2, x = Math.cos(q), y = Math.sin(q); pos.push(...p.clone().addScaledVector(o, w * Math.sign(x) * Math.abs(x) ** .75).addScaledVector(z, r * .85 * Math.sign(y) * Math.abs(y) ** .75).toArray()); uv.push(i / N, j / 14); if (i < N && j < 14) { const a = i * 15 + j, b = a + 15; idx.push(a, b, a + 1, b, b + 1, a + 1); } } }
    let g = mesh(pos, uv, idx); { let v = 0; const A = V3(), B = V3(), C = V3(), q = g.attributes.position; for (let i = 0; i < idx.length; i += 3) { A.fromBufferAttribute(q, idx[i]); B.fromBufferAttribute(q, idx[i + 1]); C.fromBufferAttribute(q, idx[i + 2]); v += A.dot(B.cross(C)); } if (v < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; g = mesh(pos, uv, idx); } }
    add(g.applyMatrix4(m), M.nickel); if (pr) add(tube([[0, -2, 3], [0, hh * .35, 6], [0, hh * .75, 5.5], [0, hh + 1.5, 2.6]], 1.7).applyMatrix4(m), M.nickel); };
  const seat = (F, u, v, h, rx = 0, ry = 0, rz = 0) => frame(F, u, v, h).multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)));
  tag = 'buckleC'; buckle(seat(Fc, 2, cy(86), -2, .16, -.12, -.03), 22, 23, 42, 2.4, 0);
  add(tube([[0, 113, 3], [0, 116, 9], [0, 121, 10], [0, 128, 9.5]].map(p => Fc(p[0], cy(p[1]), p[2])), 1.7), M.nickel);
  for (const s of [-1, 1]) {
    tag = 'bucklesS'; const x0 = s * 127 + 2, G = (u, v, h) => Fp(u + x0, v, h);
    buckle(seat(G, 1, vp(62), 7, .02, 0, -.05), 17.5, 20, 46, 2.1);
    const p1 = profile([[front.at(vp(70)).z + 13, 70], [front.at(vp(55)).z + 13, 55], [front.at(vp(40)).z + 12, 40], [front.at(vp(26)).z + 9, 26], [107, 14], [104, 3], [94, -1.5], [70, -2.5], [40, -2.5], [0, -2.5], [-40, -2.5]]), Fs = p1.F(() => x0 + s * 0, (u, v) => W(u, v, 31 + s) * .5);
    const q = sheet(Fs, { w: 30, v1: p1.len, r0: 3, nu: 5, nv: 60, t: 4 }); q.sew(3.4, v => v > 1);
    add(tube([[-13, 69, 9], [-13, 71, 11], [13, 71, 11], [13, 69, 9]].map(p => G(p[0], vp(p[1]), p[2])), 3, { per: 5 }), M.leather);
    sheet((u, v, h) => G(u, vp(70) + v, h + 4), { w: 30, v1: 45, nu: 3, nv: 8, t: 4 });
    const Kf = (u, v, h) => Fs(u - 0 * x0, v, h); keeper(Kf, 13, 31, 13, 4.2); keeper(Kf, 29, 31, 14, 4.6);
    for (const z of [1, -1]) {
      tag = z > 0 ? 'feetF' : 'feetB'; const zz = z > 0 ? 100 : -98, Ft = (u, v, h) => [s * 176 + u, -h - 1, zz + z * (v - 26)];
      sheet(Ft, { w: 24, v1: 34, nu: 3, nv: 5, t: 3 });
      const g = add(new T.TorusGeometry(15, 1.7, 8, 36), M.nickel); g.rotation.x = Math.PI / 2 + z * .06; g.scale.set(1.12, .8, 1); g.position.set(s * 176, -4.5, zz + z * 11);
    }
  }

  tag = 'handle';
  const hy = 330, hz = V3(...Ff(0, crest - 6, 4)).z - 6, hc = x => hy + 1.5 - 2.5 * (x / 72) ** 2;
  const Fh = (u, v, h) => { const a = u / 15, c = Math.cos(a), k = sm(.62, 1, c), e = 69 - 19 * sm(-1, 1, c) , t = v / 60, x = t * e, rr = 14.2 + 1.5 * (1 - t * t) + .7 * W(v * 2, u, 41) + h; return [x, hc(x) + c * rr * (1 - .12 * (c < 0 ? 1 : 0)) + k * 6.5, hz + Math.sin(a) * rr * (1 - .5 * sm(.35, .97, c)) + .8 * W(v * 3, u * 2, 43)]; }, PI15 = Math.PI * 15;
  sheet((u, v, h) => Fh(u, v, h - 3), { lo: () => -PI15, hi: () => PI15, v0: -60, v1: 60, nu: 56, nv: 34, t: 3 });
  for (const q of [-1, 1]) stitch(Fh, [[q * PI15 * .8, -56.5], [q * PI15 * .4, -56.5], [q * 9.5, -56], [q * 7.2, -53], [q * 7.2, 0], [q * 7.2, 53], [q * 9.5, 56], [q * PI15 * .4, 56.5], [q * PI15 * .8, 56.5]], 0);
  for (const s of [-1, 1]) sheet((u, v, h) => [s * (44 + v), hc(64) + 2 + h + 2.5 * sm(24, 0, v), hz + u], { w: 20, v1: 28, nu: 4, nv: 6, t: 7 });
  for (const s of [-1, 1]) wrapT([s * 73, hc(72) + .5, hz - 11], [s * 73, hc(72) + .5, hz + 11], 8, 1);

  tag = 'rearRing'; const rt = profile([[-62, 303], [-74, 300], [-84, 292], [-90, 282], [-87, 274], [-82, 278]].reverse().map(p => p)); 
  const rv = vb(293), Fr = (u, v, h) => Ff(u + 2, rv - 26 + v, h + 4 + 12 * sm(36, 10, v));
  sheet(Fr, { w: 29, v1: 58, r1: 5, nu: 4, nv: 14, t: 5 }).sew(3, v => v > 16).rivets([[0, 47]], 5.5);
  wrapT([-13, ...Ff(0, rv - 20, 15).slice(1)], [17, ...Ff(0, rv - 20, 15).slice(1)], 6.5, 1);
  { const p = Ff(2, rv - 24, 14), g = add(new T.TorusGeometry(24, 2, 10, 44), M.nickel); g.scale.set(1.05, .82, 1); g.scale.y = .72; g.rotation.x = -Math.PI / 2 + .2; g.position.set(p[0], p[1] + 2, p[2] - 12); }

  const dee = (p, q, dir, l, r = 1.9) => { const A = V3(...p), B = V3(...q), D = V3(...dir).normalize(), m = (a, d) => A.clone().lerp(B, a).addScaledVector(D, d * l).toArray(); add(tube([m(0, 0), m(.5, 0), m(1, 0), m(1.08, .12), m(1.08, .45), m(.86, .85), m(.5, 1), m(.14, .85), m(-.08, .45), m(-.08, .12)], r, { close: true, per: 6 }), M.nickel); };
  for (const s of [-1, 1]) {
    tag = s > 0 ? 'ringsR' : 'ringsL'; wrapT([s * 208, 256, -70], [s * 208, 284, -63], 6.5); dee([s * 208, 257, -69], [s * 208, 283, -64], [s * .15, -.15, 1], 27); disc((u, v, h) => [s * (195 + h), 272 - v, -44 - s * u], 0, 0, 1, 6, M.rivet);
    wrapT([s * 206, 264, 34], [s * 206, 276, 16], 5.5); dee([s * 206, 264, 32], [s * 206, 275, 17], [0, -1, -.4], 17, 1.7);
    sheet((u, v, h) => [s * (202 + h + 7 * sm(28, 46, v)), 184 + v, 2 + u * (1 - .3 * sm(20, 46, v)) - v * .12], { w: 40, v1: 48, r0: 12, r1: 3, nu: 4, nv: 12, t: 4.5 }).rivets([[11, 14], [-10, 27]], 5.6);
    wrapT([s * 211, 228, 11], [s * 211, 236, -15], 6.5); dee([s * 211, 229, 10], [s * 211, 235, -14], [s * .45, -1, .1], 27);
  }
  tag = 'strap'; strapRun();
  function strapRun() {
    const ribbon = (pts, w, opt = {}) => { const c = new T.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], p[2])), false, 'centripetal'), len = c.getLength(), n = Math.round(len / 5), P = c.getSpacedPoints(n), up = curveOf(pts.map((p, i) => [i, p[3] || 0]), 1), us = pts.map((_, i) => i / (pts.length - 1)); const A = [];
      for (let i = 0; i <= n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], t = b.clone().sub(a).normalize(); A.push({ p: P[i], t }); }
      const seg = c.getLengths((pts.length - 1) * 20), kAt = i => seg[i * 20] / seg.at(-1), side = pts.map(p => V3(...p[3]).normalize()), sAt = f => { let i = 0; while (i < pts.length - 2 && f > kAt(i + 1)) i++; const g = sm(0, 1, (f - kAt(i)) / (kAt(i + 1) - kAt(i))); return side[i].clone().lerp(side[i + 1], g).normalize(); };
      const F = (u, v, h) => { const f = cl(v / len), i = Math.min(n - 1, Math.floor(f * n)), g = f * n - i, p = A[i].p.clone().lerp(A[i + 1].p, g), t = A[i].t.clone().lerp(A[i + 1].t, g).normalize(), s = sAt(f); s.addScaledVector(t, -s.dot(t)).normalize(); const q = s.clone().cross(t); return p.addScaledVector(s, u).addScaledVector(q, h).toArray(); };
      return { F, len, sheet: sheet(F, { w, v1: len, r0: 3, r1: opt.r1 || 6, nu: 5, nv: n, t: 4 }) }; };
    const hook = (a, b, side) => { a = V3(...a); b = V3(...b); const y = a.clone().sub(b), l = y.length(); y.normalize(); const z = V3(...side).cross(y).normalize(), x = y.clone().cross(z), m = new T.Matrix4().makeBasis(x, y, z).setPosition(b), G = (g, q = M.nickel) => add(g.applyMatrix4(m), q);
      G(tube([[-17, -3, 0], [-17.5, 3, 0], [-10, 8, 0], [0, 9, 0], [10, 8, 0], [17.5, 3, 0], [17, -3, 0], [0, -5, 0]], 3.1, { close: true, per: 8 })); G(lathe([[0, 6], [6.5, 6], [7, 10], [5.2, 13], [4.6, 16], [6.2, 19], [5.6, l * .5], [0, l * .54]], 20).scale(1, 1, .75)); G(tube([[0, l * .3, 0], [1, l * .45, 0], [5.5, l * .6, 0], [7.5, l * .78, 0], [5, l * .97, 0], [-1, l + 3, 0], [-6, l * .97, 0], [-7, l * .86, 0]], 4.3)); G(tube([[-1, l * .42, 0], [-4, l * .62, 0], [-7, l * .86, 0]], 2.4)); G(tube([[-2, l * .5, 0], [-7, l * .52, 0], [-10, l * .56, 0]], 1.8)); };
    hook([222, 219, -2], [226, 164, -3], [.6, 0, -.8]); hook([-223, 212, 6], [-236, 176, 50], [.5, 0, .85]);
    const R = ribbon([[225, 168, 0, [-.65, -.3, .7]], [235, 134, -2, [-.65, -.3, .7]], [250, 100, -5, [-.6, -.4, .66]], [272, 65, -12, [-.55, -.55, .6]], [288, 38, -28, [-.5, -.55, .65]], [298, 23, -56, [-.42, -.75, .5]], [286, 18, -92, [-.1, -1, .15]], [264, 17, -122, [0, -1, 0]], [220, 17, -150, [0, -1, 0]], [150, 18, -162, [0, -1, 0]], [60, 18, -163, [0, -1, 0]], [-60, 18, -163, [0, -1, 0]], [-160, 19, -160, [0, -1, 0]], [-240, 24, -128, [0, -1, 0]], [-280, 21, -72, [.05, -1, 0]], [-306, 36, 0, [.15, -.95, -.1]], [-316, 76, 56, [.3, -.85, -.25]], [-292, 122, 72, [.38, -.82, -.34]], [-262, 154, 66, [.38, -.82, -.34]], [-238, 176, 51, [.4, -.75, -.4]]], 36);
    R.sheet.sew(3.6).rivets([[-8, 20], [8, 20], [-8, R.len - 14], [8, R.len - 14]], 5.4);
    const o0 = 84, ov = (u, v, h) => R.F(u, o0 + v, h + 4.4); sheet(ov, { w: 34, v1: 112, r0: 13, nu: 4, nv: 26, t: 4 }).sew(3.4).holes([[0, 20], [0, 42], [0, 64]], 2.1); keeper(ov, 76, 36, 13, .8);
    buckle(seat(ov, 0, 100, -7, 0, 0, Math.PI), 22, 22.5, 26, 2.3, 0);
    for (const x of [-105, 95]) { const c = -0; tag = 'pads'; const pad = sheet((u, v, h) => [x - 88 + v, 30 + u * .99, -157 + u * .1 + h - 0], { w: 58, v1: 176, r0: 8, r1: 8, nu: 5, nv: 24, t: 5, back: M.leather }); pad.sew(4); stitch((u, v, h) => [x - 88 + v, 30 + u * .99, -157 + u * .1 - h], pad.inset(4)[0], 0); for (const e of [-52, 52]) sheet((u, v, h) => [x + e + u, 30 + (v - 21), -170 - 2 * Math.sin(v / 42 * 3.1) - h], { w: 20, v1: 42, nu: 3, nv: 8, t: 3 }); }
  }
  const T0 = new T.Color();
  return { root, M, flap, fl, crest, cs, cy, cx, vb, zf, logo: v => { M.logo.visible = v; }, paint: c => { M.leather.color.set(c); M.inner.color.set(c).multiplyScalar(.85); M.suede.color.set('#a98468').lerp(T0.set(c), .22); const e = EDGE[c]; if (e) M.edge.color.set(e); else M.edge.color.set(c).lerp(T0.set('#c98a4a'), .25); M.logo.color.set(c).multiplyScalar(.28); } };
}
