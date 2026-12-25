import * as T from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { lathe, tube, canvasTex } from './kit.js';
import { packed } from './geo.js';
export const COLORS = { Red: '#b0190b', Yellow: '#d99a06', Blue: '#0b3f8f', Green: '#1f7a3a', Black: '#141518', Silver: '#a9adb1' };
const D = Math.PI / 180, V2 = (x, y) => new T.Vector2(x, y), V3 = (x, y, z) => new T.Vector3(x, y, z), pol = (r, a) => [r * Math.cos(a * D), r * Math.sin(a * D)];
const P = o => new T.MeshPhysicalMaterial(o), rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
export const HOLES = [[69.0, 11.84, 1.25], [69.96, 2.29, 1.3], [76.0, 9.84, 1.55], [81.4, 3.48, 1.55], [84.27, 29.35, 1.23], [88.1, 1.69, 1.53], [94.77, 35.38, 1.82], [95.35, 24.04, 1.2]];
const SLOT = [[62.8, 2.75], [66.5, .9], [70, -1.1], [75, -4.9], [80, -9.6], [84.5, -15.1], [88, -21.2], [90.7, -28]];
const brush = seed => canvasTex(2048, 2048, (g, w) => {
  const r = rng(seed), s = w / 200; g.fillStyle = '#d2d3d4'; g.fillRect(0, 0, w, w); g.translate(w / 2, w / 2);
  const arc = (a, dir, rho, u, v) => { g.save(); g.rotate(a); g.beginPath(); const o = dir > 0 ? -Math.PI / 2 : Math.PI / 2; g.arc(0, dir * rho, rho, dir > 0 ? o + u : o - v, dir > 0 ? o + v : o - u); g.stroke(); g.restore(); };
  for (const dir of [1, -1]) for (const [n, w0, w1, a0, a1] of [[420, .2, .6, .1, .34], [1900, .07, .2, .08, .3]]) { let a = 0; for (let i = 0; i < n; i++) { a += 6.283 / n * (.25 + r() * 1.5); const rho = (dir > 0 ? 78 : 92) * s, t0 = r() < .5 ? .5 : .5 + r() * .3, t1 = r() < .5 ? 1.05 : t0 + .15 + r() * .4, A = t => 2 * Math.asin(Math.min(1, 100 * t * s / (2 * rho))); g.lineWidth = (w0 + r() * r() * (w1 - w0)) * s; const v = r() < .82 ? '62,56,50' : '255,255,255'; g.strokeStyle = `rgba(${v},${a0 + r() * (a1 - a0)})`; arc(a, dir, rho, A(t0), A(t1)); } }
}, { color: true });
const circ = (r, x = 0, y = 0, cw = true) => new T.Path().absarc(x, y, r, 0, Math.PI * 2, cw);
const ringShape = (R, r) => { const s = new T.Shape(); s.absarc(0, 0, R, 0, Math.PI * 2); if (r) s.holes.push(circ(r)); return s; };
const hexPath = (r, a = 0) => { const p = new T.Path(); for (let i = 0; i < 6; i++) { const [x, y] = pol(r, a + 60 * -i); i ? p.lineTo(x, y) : p.moveTo(x, y); } p.closePath(); return p; };
const ext = (s, z0, z1, o = {}) => { const b = o.b || 0, g = new T.ExtrudeGeometry(s, { depth: z1 - z0 - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: o.bs || 2, curveSegments: o.c || 24 }); g.translate(0, 0, z0 + b); return g; };
const slotPath = w => { const c = new T.CatmullRomCurve3(SLOT.map(p => V3(p[0], p[1], 0))), L = [], R = []; for (let i = 0; i <= 14; i++) { const p = c.getPoint(i / 14), t = c.getTangent(i / 14); L.push([p.x - t.y * w, p.y + t.x * w]); R.unshift([p.x + t.y * w, p.y - t.x * w]); } return [...L, ...R]; };
const lz = (pts, seg = 32, flip = pts[0][1] > pts.at(-1)[1]) => toCreasedNormals(new T.LatheGeometry((flip ? [...pts].reverse() : pts).map(p => V2(...p)), seg).rotateX(Math.PI / 2), .5);
export async function build() {
  const root = new T.Group(); root.name = 'brake'; const G = await packed('.');
  const tex = [brush(11), brush(29)]; for (const t of tex) { t.repeat.set(1 / 200, 1 / 200); t.offset.set(.5, .5); t.wrapS = t.wrapT = T.RepeatWrapping; }
  const face = t => P({ color: new T.Color(.3, .3, .3), map: t, metalness: 1, roughness: .24 });
  const PT = (55 - 24.2) / 47, stripe = canvasTex(4, 64, (g, w, h) => { for (let y = 0; y < h; y++) { const c = .5 + .5 * Math.cos(y / h * 2 * Math.PI), k = Math.round(255 * (.42 + .58 * Math.pow(c, .6))); g.fillStyle = `rgb(${k},${Math.round(k * (.92 + .08 * c))},${Math.round(k * (.8 + .2 * c))})`; g.fillRect(0, y, w, 1); } }, { color: true }); stripe.wrapS = stripe.wrapT = T.RepeatWrapping;
  const M = {
    paint: P({ color: COLORS.Red, roughness: .55, specularIntensity: .25, clearcoat: 1, clearcoatRoughness: .06 }), hat: P({ color: '#3f464e', metalness: .85, roughness: .4 }), rotor: face(tex[0]), rotorBack: face(tex[1]),
    edge: P({ color: '#141719', metalness: .5, roughness: .5 }), rim: P({ color: '#34332e', metalness: .6, roughness: .55 }), gold: P({ color: '#f5d9a4', metalness: 1, roughness: .2 }), thread: P({ color: '#f5d9a4', map: stripe, metalness: 1, roughness: .3 }), screw: P({ color: '#b4bac2', metalness: 1, roughness: .3 }), plate: P({ color: '#878e97', metalness: 1, roughness: .35 }), flange: P({ color: '#e2e6e9', metalness: 1, roughness: .2 }), vane: P({ color: '#27373d', metalness: .3, roughness: .5 }), brass: P({ color: '#efd2a0', metalness: 1, roughness: .22 }), shank: P({ color: '#5a4a35', metalness: 1, roughness: .28 }),
    spring: P({ color: '#d9b36c', metalness: 1, roughness: .22, side: T.DoubleSide }), chrome: P({ color: '#d9d6cf', metalness: 1, roughness: .13 }), steel: P({ color: '#c3cad2', metalness: 1, roughness: .25 }), darkSteel: P({ color: '#5b6066', metalness: 1, roughness: .32 }), pipe: P({ color: '#a9b0b6', metalness: 1, roughness: .28 }), black: P({ color: '#101214', roughness: .6 }), pad: P({ color: '#3a2f2b', roughness: .95 })
  };
  Object.entries(M).forEach(([k, m]) => { m.name = k; });
  const add = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); root.add(o); return o; };
  const along = (o, d) => { o.quaternion.setFromUnitVectors(V3(0, 0, 1), V3(...d).normalize()); return o; };
  add(G.caliper, M.paint); add(G.hat, M.hat); add(lz([[19.65, 21], [19.65, -4.7], [19.95, -5], [20.55, -5], [20.7, -4.65], [21.2, -4.65], [21.35, -5], [23.9, -5], [23.9, 4], [24.6, 4.5], [24.6, 5.6], [25.4, 5.9], [25.4, 7], [26.2, 7.4], [26.9, 8.8]], 96, false), M.chrome); add(lz([[21.2, 8], [21.15, 20.7], [20.9, 21.2], [20.6, 21.3], [19.95, 21.3], [19.65, 21]], 96), M.chrome);
  { const st = new T.Shape(), Q = []; for (let k = 0; k < 5; k++) { const c = -90 + 72 * k; Q.push(pol(35.1, c)); for (let i = 0; i <= 14; i++) Q.push(pol(45.5, c + 11.8 + i / 14 * 48.4)); } Q.forEach((p, i) => i ? st.lineTo(...p) : st.moveTo(...p)); st.closePath(); st.holes.push(circ(22)); add(ext(st, 8.7, 14.2, { b: .35, c: 60 }), M.flange); }

  const holes = f => { for (let k = 0; k < 10; k++) for (const [r, a, q] of HOLES) f(...pol(r, a + 36 * k), q); };
  const plate = slots => { const s = ringShape(100, slots ? 60 : 56.4); holes((x, y, q) => s.holes.push(circ(q, x, y))); if (slots) for (let k = 0; k < 10; k++) { const c = Math.cos(36 * k * D), n = Math.sin(36 * k * D); s.holes.push(new T.Path(slotPath(.66).map(p => V2(p[0] * c - p[1] * n, p[0] * n + p[1] * c)))); } return s; };
  const flat = (s, z, back) => { const g = new T.ShapeGeometry(s, 72); if (back) { const i = g.index.array; for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]]; g.attributes.normal.array.forEach((v, k, a) => { a[k] = -v; }); } g.translate(0, 0, z); return g; };
  const small = s => { s.holes.forEach(h => h.curves.forEach(c => { c.__n = 1; })); return s; };
  const wall = (pts, z0, z1, closed = true) => { const p = [], n = [], ix = [], m = pts.length; for (let i = 0; i < m; i++) { const a = pts[i], b = pts[(i + 1) % m], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, o = p.length / 3; p.push(a[0], a[1], z0, b[0], b[1], z0, b[0], b[1], z1, a[0], a[1], z1); for (let k = 0; k < 4; k++) n.push(dy / l, -dx / l, 0); ix.push(o, o + 1, o + 2, o, o + 2, o + 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); return g; };
  const inner = (x, y, q) => Array.from({ length: 16 }, (_, i) => { const a = -i / 16 * 2 * Math.PI; return [x + q * Math.cos(a), y + q * Math.sin(a)]; });
  add(flat(plate(true), 0), M.rotor); add(flat(plate(false), -16.3, true), M.rotorBack);
  add(flat(plate(false), -4.4, true), M.edge); add(flat(plate(false), -11.9), M.edge);
  holes((x, y, q) => { add(wall(inner(x, y, q), -4.4, 0), M.edge); add(wall(inner(x, y, q), -16.3, -11.9), M.edge); });
  const sl = slotPath(.66); for (let k = 0; k < 10; k++) { const m = add(wall(sl, -4.4, 0), M.edge); m.rotation.z = 36 * k * D; }
  for (const [a, b] of [[-4.4, 0], [-16.3, -11.9]]) add(lz([[100, a], [100.25, a + .3], [100.25, b - .3], [100, b]], 160), M.rim);
  const NV = 40, vs = new T.Shape([V2(58, -1.5), V2(95.5, -2.2), V2(95.5, 2.2), V2(58, 1.5)]); for (let k = 0; k < NV; k++) add(ext(vs, -11.9, -4.4), M.vane).rotation.z = k / NV * Math.PI * 2;
  add(lz([[56.4, -4.4], [56.4, -16.3]], 96, false), M.edge); add(lz([[57.5, -11.9], [57.5, -4.4]], 96), M.edge);
  const lug = new T.Shape(); { const n = 12, c = 50.2, q = 6.7, r = 49; const pts = []; for (let k = 0; k < n; k++) { const a = 30 * k + 15; for (let i = 0; i <= 14; i++) { const t = -90 + i / 14 * 180, [x, y] = [c + q * Math.cos(t * D), q * Math.sin(t * D)], R = Math.hypot(x, y); if (R < r) continue; const ca = Math.cos(a * D), sa = Math.sin(a * D); pts.push(V2(x * ca - y * sa, x * sa + y * ca)); } for (const e of [11, 15, 19]) pts.push(V2(...pol(r, a + e))); } lug.absarc(0, 0, 60, 0, Math.PI * 2); const h = new T.Path(pts.reverse()); lug.holes.push(h); }
  add(ext(lug, -4.4, -.02, { b: .15, bs: 1, c: 72 }), M.edge);

  const sock = (R, h, hx, dp, b = .25) => { const s = ringShape(R); s.holes.push(hexPath(hx, 30)); return [ext(s, -dp, 0, { b, c: 14 }), ext(ringShape(R), -h, -dp + .02, { c: 14 })]; };
  const bolt = (x, y, z, R, h, hx, dp, m, back) => { for (const g of sock(R, h, hx, dp)) { const o = add(g, m, x, y, z); if (back) o.rotation.y = Math.PI; } };
  for (let k = 0; k < 12; k++) {
    const [x, y] = pol(54.44, 30 * k); bolt(x, y, 7.45, 2.2, 4.6, 1.42, 2.2, M.screw);
    const s = new T.Shape([V2(-2.6, -3.5), V2(2.6, -3.5), V2(2.6, 3.5), V2(-2.6, 3.5)]), p = add(ext(s, 1.8, 2.9, { b: .2, bs: 1 }), M.plate, ...pol(53.9, 30 * k)); p.rotation.z = 30 * k * D;
    const n = add(lz([[1.45, -7.5], [1.8, -7.4], [2.1, -7], [2.2, -5.9], [2.6, -5.6], [3.2, -5.4], [3.35, -5], [3.2, -4.4]], 20), M.brass, x, y); n.name = 'nut';
    add(lz([[0, -9.2], [1.25, -9.2], [1.45, -9], [1.45, -7]], 16), M.steel, x, y);
  }
  const th = [[4.1, 55.2]], n0 = 24.2, n1 = 55, N = 47; for (let i = N; i >= 0; i--) { const z = n0 + (n1 - n0) * i / N; th.push([4.6, z + .13], [4.6, z - .13]); if (i) th.push([4.5, z - (n1 - n0) / N * .5]); } th.push([4.1, 23.8]);
  const flatN = pts => { const q = []; for (let i = 0; i < pts.length - 1; i++) q.push([pts[i], pts[i + 1]]); return q; };
  const headS = new T.Shape(); { const a = Math.acos(4.55 / 7) / D; headS.absarc(0, 0, 7, a * D, (360 - a) * D); headS.closePath(); }
  for (let k = 0; k < 5; k++) {
    const a = 90 + 72 * k, [x, y] = pol(39.65, a), g = new T.LatheGeometry([...th].reverse().map(p => V2(...p)), 36).rotateX(Math.PI / 2); { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const l = Math.hypot(p.getX(i), p.getY(i)); n.setXYZ(i, p.getX(i) / l, p.getY(i) / l, 0); u.setXY(i, 0, (p.getZ(i) - n0) / PT); } } add(g, M.thread, x, y); add(lz([[0, 59.2], [3.7, 59.2], [4.1, 58.8], [4.1, 55.6], [3.9, 55.4], [3.9, 55]], 36), M.gold, x, y);
    add(lz([[4.2, 8], [4.2, 23.9]], 28), M.shank, x, y);
    for (const [z0, z1] of [[4.1, 6.35], [6.45, 8.75]]) add(ext(headS, z0, z1, { b: .14, c: 30 }), M.gold, x, y).rotation.z = a * D; add(ext(headS, 6.3, 6.5, { b: 0, c: 30 }), M.shank, x, y).rotation.z = a * D;
  }
  const tw = new T.Shape(); { const n = 50, p0 = 270 - 1.75; for (let k = 0; k < n; k++) for (const [d, r] of [[-1.8, 24.7], [1.8, 24.7], [1.9, 26.6], [5.3, 26.6]]) { const [x, y] = pol(r, p0 + k * 7.2 + d); k || d > -1.7 ? tw.lineTo(x, y) : tw.moveTo(x, y); } tw.closePath(); tw.holes.push(circ(23.9)); }
  add(ext(tw, -4.4, -2, { b: .1, bs: 1, c: 48 }), M.steel);

  for (const s of [1, -1]) for (const bk of [0, 1]) {
    const Z = z => bk ? -16.3 - z : z;
    bolt(s * 67.9, 61.75, Z(25.75), 3.05, 4, 1.75, 2.2, M.steel, bk); bolt(s * 79.4, 76.1, Z(5.6), 2.1, 4, 1.2, 1.6, M.darkSteel, bk);
    add(ext(ringShape(3.6), 21.5, 22, { c: 20 }), M.black, s * 67.9, 61.75).position.z = bk ? -60 : 0;
    if (bk) bolt(s * 25.1, 112.5, Z(14.5), 2.7, 2, 1.5, 1.2, M.steel, 1); else { add(lz([[2.7, 12], [2.7, 14.4], [2.5, 14.65], [1.95, 14.65], [1.85, 14.5], [1.75, 14.65], [0, 14.65]], 28), M.steel, s * 25.1, 112.5); }
    const o = add(ext(ringShape(3.05), 13.5, 14.06, { c: 24 }), M.black, s * 25.1, 112.5); if (bk) o.position.z = -44.0 + .1;
    const h = add(lz([[2.55, 10], [2.55, 11.9], [2.35, 12.15], [1.85, 12.15], [1.75, 12], [1.65, 12.15], [0, 12.15]], 24), M.steel, s * 48.1, 103); if (bk) { h.rotation.y = Math.PI; h.position.z = -16.3; }
    const c = add(lz([[1.45, 8], [1.45, 11], [.1, 13.6], [0, 13.6]], 16), M.steel, s * 59.8, 96.5); if (bk) { c.rotation.y = Math.PI; c.position.z = -16.3; }
    add(ext(ringShape(3.1), 4.7, 5, { c: 16 }), M.black, s * 79.4, 76.1).position.z = bk ? -26 : 0;
  }
  for (const s of [1, -1]) {
    add(lz([[1.3, -27], [1.3, 10.6]], 16), M.steel, s * 48.1, 103); add(lz([[1.2, -26], [1.2, 9]], 14), M.steel, s * 59.8, 96.5);
    for (const [x, y, z0, z1] of [[52, 104, -11, -1.5], [61, 98.6, -12, -.5]]) { const g = new T.CylinderGeometry(1.7, 1.7, z1 - z0, 20, 1, true, 0, 5).rotateX(Math.PI / 2).rotateZ(s > 0 ? .17 : 1.1); add(g, M.spring, s * x, y, (z0 + z1) / 2); }
  }
  const nut = (r, z0, z1, m) => { const g = new T.Shape(); for (let i = 0; i < 6; i++) { const [x, y] = pol(r, 60 * i); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); return [ext(g, z0, z1, { b: .25, bs: 1 }), m]; };
  for (const bk of [0, 1]) for (const s of [1, -1]) {
    const o = new T.Group(); o.position.set(s * 86, 62.6, bk ? -16.3 - 13.3 : 13.3); root.add(o); along(o, [s * .935, .32, bk ? .06 : -.06]);
    const put = (g, m) => { const q = new T.Mesh(g, m); o.add(q); };
    if (s > 0) { put(lz([[4.5, -.6], [4.5, .2], [3.4, .3], [3, 1.2]], 28), M.black); put(...nut(3, .9, 4.2, M.brass)); put(lz([[2.9, 4], [3.45, 4.1], [3.45, 5], [3.15, 5.25], [3, 5.4], [1.75, 8.6], [1.4, 9], [0, 9.05]], 24), M.black); }
    else { put(lz([[3.7, -.6], [3.7, .3], [3.4, .8], [2.6, 1.3]], 28), M.brass); put(...nut(2.95, 1.1, 4, M.brass)); }
  }
  add(tube([[-88.5, 63.5, 13.2], [-91.8, 64.6, 13.2], [-94.2, 65.3, 12.9], [-95.5, 65.6, 11.4], [-95.8, 65.7, 8.5], [-96, 65.7, -3], [-96, 65.7, -14], [-95.9, 65.6, -25], [-95.5, 65.6, -27.9], [-94.2, 65.3, -29.3], [-91.8, 64.6, -29.6], [-88.5, 63.5, -29.5]], 1.25, { seg: 14, per: 8 }), M.pipe);
  add(lz([[1.2, -15], [1.8, -14.7], [1.85, -14.3], [1.85, -2.8], [1.7, -2.4], [1.2, -2.3]], 20), M.pipe, -96, 65.7, 0);
  const ps = new T.Shape(); ps.absarc(0, 0, 99, 62 * D, 118 * D); { const m = 24, a = Math.asin(44 / 83.6); for (let i = 0; i <= m; i++) { const t = a * (2 * i / m - 1); ps.lineTo(83.6 * Math.sin(t), 83.6 * Math.cos(t) - 20); } } ps.closePath();
  for (const [a, b, m] of [[2.6, 4.7, M.black], [.15, 2.6, M.pad], [-21, -18.9, M.black], [-18.9, -16.45, M.pad]]) add(ext(ps, a, b, { b: .3, c: 40 }), m);
  for (const s of [1, -1]) { const b = new T.Shape([V2(46, 28), V2(61, 28), V2(61, 38), V2(46, 38)]); b.holes.push(circ(3, 53.5, 33)); const g = ext(b, 50.2, 54, { b: .4 }).rotateX(-Math.PI / 2); add(s > 0 ? g : g.clone().translate(-107, 0, 0), M.black); }
  return { root, M, paint: c => M.paint.color.set(c) };
}
