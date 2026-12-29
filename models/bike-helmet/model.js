import * as T from 'three';
import { packed, boxUV } from './geo.js';
import { ribbon } from './ribbon.js';
import { patch } from './decal.mjs';
import { lathe, tube } from './kit.js';
import { at, rim, nor, rimPt, body, drop } from './body.mjs';
import { body as skin } from './body.mjs';
import { RIV, LOCK, WORD, tab, local } from './dims.mjs';
import { materials } from './mats.js';
export const COLORS = { 'Terra Cotta': { shell: '#b33b18', disc: '#a93517', spec: '#fff0cc' }, 'Speedway Creme': { shell: '#e2d8c2' }, 'Willowbrook Mint': { shell: '#93bfae' }, 'Coastal Blue': { shell: '#8fb4c6' }, 'Thousand Navy': { shell: '#1c2a40' }, 'Carbon Black': { shell: '#1b1b1d' } };
const V = (...a) => new T.Vector3(...a);
export const sweep = (P, N, prof, close = true, uvs = [1, 1]) => {
  const n = P.length, k = prof.length, pos = [], uv = [], idx = []; let s = 0;
  for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], t = V(...(close || i ? a : P[0])), u = V(...(close || i < n - 1 ? b : P[n - 1])); const d = u.sub(t).normalize(), nn = V(...N[i]); nn.addScaledVector(d, -nn.dot(d)).normalize(); const bi = d.clone().cross(nn); if (i) s += V(...P[i]).distanceTo(V(...P[i - 1])); prof.forEach(([x, y], j) => { pos.push(P[i][0] + nn.x * x + bi.x * y, P[i][1] + nn.y * x + bi.y * y, P[i][2] + nn.z * x + bi.z * y); uv.push(s * uvs[0], j / (k - 1) * uvs[1]); }); }
  const m = close ? n : n - 1; for (let i = 0; i < m; i++) for (let j = 0; j < k - 1; j++) { const a = i * k + j, b = ((i + 1) % n) * k + j; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const q = g.attributes.normal, w = V(); for (let i = 0; i < n; i++) { const a = i * k, b = a + k - 1; if (Math.hypot(prof[0][0] - prof[k - 1][0], prof[0][1] - prof[k - 1][1]) < 1e-6) { w.set(q.getX(a) + q.getX(b), q.getY(a) + q.getY(b), q.getZ(a) + q.getZ(b)).normalize(); q.setXYZ(a, w.x, w.y, w.z); q.setXYZ(b, w.x, w.y, w.z); } } return g;
};
export const TRIM = { hi: 3.7, wd: 3.4, sink: 3.6, out: -1, e: 2.6 };
export const trimGeo = () => {
  const n = 720, P = [], N = [], c = []; for (let i = 0; i < n; i++) { const a = i / n * 360, p = at(a, rim(a)); c.push(p); }
  for (let i = 0; i < n; i++) { const t = V(...c[(i + 1) % n]).sub(V(...c[(i + n - 1) % n])).normalize(), o = V(...nor(...c[i])); o.addScaledVector(t, -o.dot(t)).normalize(); const d = t.clone().cross(o); if (d.y > 0) d.negate(); P.push([0, 1, 2].map(k => c[i][k] + d.getComponent(k) * TRIM.sink + o.getComponent(k) * TRIM.out)); N.push(o.toArray()); }
  const prof = [...Array(29)].map((_, i) => { const a = i / 28 * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), e = 2 / TRIM.e; return [Math.sign(x) * Math.abs(x) ** e * TRIM.wd, Math.sign(y) * Math.abs(y) ** e * TRIM.hi]; }); prof[28] = prof[0];
  return sweep(P, N, prof);
};
const patchGeo = (F, w, h, nu, nv, out) => { const P = patch(F, w, h, nu, nv, out), uv = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) uv.push(i / nu, 1 - j / nv); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P.flat(), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
const mir = L => [...L.slice(1).reverse().map(([x, ...r]) => [-x, ...r]), ...L];
const F4 = F => new T.Matrix4().makeBasis(V(...F.x), V(...F.y), V(...F.z)).setPosition(...F.c);
export async function build() {
  const M = materials(), [G, S] = await Promise.all([packed('.'), fetch('straps.json').then(r => r.json())]), root = new T.Group(), hel = new T.Group(), soft = new T.Group(); root.add(hel, soft);
  const add = (g, m, p = hel) => { const o = new T.Mesh(g, m); p.add(o); return o; };
  for (const g of [G.shell, G.seat]) { const p = g.attributes.position, q = g.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (x > -50 || z > -30) continue; const [u, v] = local(LOCK, x, y, z), L = Math.hypot(u, v) - 19.8; if (L < 1.6 || L > 5 || Math.abs(skin(x, y, z)) > .5) continue; const w = nor(x, y, z); q.setXYZ(i, ...w); } } add(G.shell, M.paint); add(G.disc, M.disc); add(G.seat, M.paint); add(boxUV(G.liner, 80), M.foam); add(trimGeo(), M.trim); add(boxUV(G.pads, 28), M.cloth); add(boxUV(G.hook, 28), M.cloth);
  const riv = lathe([[0, 2.4], [1.6, 2.2], [3, 1.65], [4, .9], [4.5, .2], [4.6, -.6], [0, -.6]], 48).rotateX(Math.PI / 2); for (const F of RIV) add(riv.clone().applyMatrix4(new T.Matrix4().makeBasis(V(...F.u), V(...F.v), V(...F.n)).setPosition(...F.c)), M.steel);
  const mk = add(patchGeo(LOCK, 42, 42, 84, 84, (u, v) => tab(u, v) + .12), M.mark), wd = add(patchGeo(WORD, 84, 34, 60, 24, .12), M.word); mk.userData.decal = wd.userData.decal = true;
  const cra = new T.Group(), dial = new T.Group(); hel.add(cra, dial);
  const arm = mir([[0, 26, -129], [30, 26, -122], [54, 27, -106], [70, 31, -84], [80, 38, -60], [86, 47, -22], [87, 50, 28]]).map(([x, y, z]) => ({ p: [x, y, z], w: [0, 1, 0], W: 8 })); add(ribbon(arm, { H: 2, step: 3, r: .9, puff: 0 }), M.plastic, cra);
  const back = new T.CatmullRomCurve3(mir([[0, 0, -130.6], [30, 0, -123.8], [54, 0, -107.8], [66, 0, -93], [71, 0, -85]]).map(p => V(...p))), lobe = [], pad = []; for (let i = 0; i <= 80; i++) { const t = i / 80, p = back.getPointAt(t), s = Math.min(t, 1 - t) * back.getLength(), e = s < 13 ? Math.sqrt(1 - (1 - s / 13) ** 2) : 1; lobe.push({ p: [p.x, 15 + 2.5 * Math.max(0, 1 - s / 70) + 5.5 * T.MathUtils.smoothstep(s, 22, 52), p.z], w: [0, 1, 0], W: Math.max(1.4, 28 * e) - 11 * T.MathUtils.smoothstep(s, 22, 52) }); if (s > 34) pad.push({ s, p: [p.x * .965, 25, p.z * .965], w: [0, 1, 0], W: 9 }); }
  add(ribbon(lobe, { H: 2.2, step: 3, r: .8, puff: 0 }), M.plastic, cra); const h = pad.length >> 1, near = pad.findIndex(q => q.s > 84); for (const L of [pad.slice(0, near), pad.slice(-near)]) add(ribbon(L, { H: 3.6, step: 3, r: .9, puff: 0 }), M.plastic, cra);
  add(ribbon(pad.slice(near - 2, 2 - near), { H: 1.6, step: 3, r: .7, puff: 0 }), M.plastic, cra); add(lathe([[0, 1.3], [1.6, 1.1], [2, .4], [2, -1], [0, -1]], 24).rotateX(Math.PI / 2).translate(2, 24, -124.4), M.steel, dial);
  const wheel = lathe([[0, 4.6], [8, 4.6], [11.6, 4.4], [13.6, 2.6], [14, 1], [14, -3], [13.4, -4.2], [0, -4.2]], 96), wp = wheel.attributes.position; for (let i = 0; i < wp.count; i++) { const x = wp.getX(i), z = wp.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x); if (r > 11) { const k = 1 - .028 * Math.max(0, Math.cos(a * 16)) ** 6; wp.setX(i, x * k); wp.setZ(i, z * k); } } wheel.computeVertexNormals(); add(wheel.rotateX(-Math.PI / 2).translate(2, 20, -137.6), M.plastic, dial); add(lathe([[0, 5], [10.5, 5], [12, -5], [0, -5]], 48).rotateX(-Math.PI / 2).translate(2, 19, -131), M.plastic, dial);
  const arch = mir([[0, 60, -101], [18, 59, -103], [32, 54, -109], [45, 41, -111], [53, 27, -106]]).map(([x, y, z]) => ({ p: [x, y, z], w: [0, 1, -.3] })); add(ribbon(arch, { W: 5, H: 2, step: 2, r: .9, puff: 0 }), M.plastic);
  add(ribbon([[-14, 0], [14, 0]].map(([x]) => ({ p: [x, 58, -118.5], w: [0, .5, 1] })), { W: 5, H: 2, r: .8, puff: 0 }), M.plastic);
  const pipe = mir([[0, 45, 104], [20, 46.5, 102], [41, 50, 94], [56, 52.8, 81], [66, 55, 68], [80, 58, 45], [88, 60, 24], [90, 68, 13]]); add(tube(pipe, 1.1, { seg: 10, per: 12 }), M.cloth);
  const B = { female: boxUV(G.female, 20), male: boxUV(G.male, 20) }, poses = { none: new T.Group() }, emb = new T.PlaneGeometry(16, 16).rotateZ(Math.PI).translate(0, -3.2, 4.815);
  for (const [n, q] of Object.entries(S)) { const g = new T.Group(); for (const s of q.s) add(ribbon(s.k, s.m === 'web' ? { H: 1.4, W: 15.6, r: .65, puff: .04, step: 1.4 } : { H: 2.5, W: 16, puff: .3, step: 1.4, r: .9 }), M[s.m], g); for (const b of q.b) { const f = F4(b.F); add(B[b.g], M.plastic, g).applyMatrix4(f); if (b.g === 'female') { const e = add(emb, M.emb, g); e.applyMatrix4(f); } } g.visible = false; soft.add(g); poses[n] = g; }
  const UP = { worn: 0, inside: 0 };
  return { root, hel, soft, M, poses, parts: G, set(o) { if (o.pose) { for (const k in poses) poses[k].visible = k === o.pose; const up = !(o.pose in UP) && o.pose !== 'none'; const R = up ? .135 : o.pose === 'inside' ? .1 : 0, sx = up ? .93 : 1, sz = up ? .93 : 1, b0 = V(0, 50, 28), sh = up ? V(0, 0, 0) : V(0, 0, -2); cra.rotation.x = dial.rotation.x = R; cra.scale.set(sx, 1, sz); const put = (g, c, to) => g.position.copy(to).sub(c.clone().multiply(g.scale).applyEuler(g.rotation)).add(sh); put(cra, b0, b0); const e = V(0, 24, -130); put(dial, e, e.clone().multiply(cra.scale).applyEuler(cra.rotation).add(cra.position).sub(sh)); } } };
}
