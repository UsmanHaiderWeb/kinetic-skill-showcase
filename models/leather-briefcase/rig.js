import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, D = Math.PI / 180;
export const PARTS = [
  ['back', '', [0, 0, -40]], ['front', 'Front panel', [0, 0, 170]], ['flap', 'Flap', [0, 0, -40]], ['pocketB', 'Back pocket', [0, 0, -130]], ['divider', 'Divider', [0, 0, 60]], ['pockets', 'Inside pockets', [0, 0, 105]],
  ['sideL', 'Side panel', [-95, 0, 20]], ['sideR', 'Side panel', [95, 0, 20]], ['sidePocketL', 'Side pocket', [-150, 0, 0]], ['sidePocketR', 'Side pocket', [150, 0, 0]], ['floor', 'Base', [0, -30, 0]], ['blocker', '', [0, 0, -40]],
  ['flapStraps', 'Flap straps', [0, 0, -40]], ['handle', 'Handle', [0, 30, -75]], ['strapC', 'Centre strap', [0, 0, -40]], ['logo', 'Logo', [0, 0, -40]], ['keeperC', 'Strap keeper', [0, 0, 270]], ['buckleC', 'Centre buckle', [0, 0, 300]],
  ['bucklesS', 'Side buckles', [0, 0, 255]], ['feetF', 'Base rings', [0, -10, 215]], ['feetB', 'Base rings', [0, -10, -60]], ['rearRing', 'Top ring', [0, 20, -80]], ['ringsL', 'D-rings', [-125, 0, 20]], ['ringsR', 'D-rings', [125, 0, 20]], ['strap', 'Shoulder strap', [0, 0, -190]], ['pads', 'Shoulder pads', [0, 0, -240]]];
const ID = Object.fromEntries(PARTS.map((p, i) => [p[0], i]));
export function rig(b) {
  const { root, M, flap, fl, crest, cs, cy, cx } = b, NF = 26, NS = 36, hinge = b.vb(268), HY = flap.at(hinge).y, uA = b.vb(293), vA = cy(164), vB = cy(126), G0 = PARTS.length, S0 = G0 + NF + 1, LL = S0 + NS + 1, NB = LL + 2;
  const samp = (p, a, z, n) => Array.from({ length: n + 1 }, (_, i) => { const v = a + (z - a) * i / n, q = p.at(v), e = p.at(Math.min(p.len, v + 1)), f = p.at(Math.max(0, v - 1)); return { v, z: q.z, y: q.y, a: Math.atan2(e.y - f.y, e.z - f.z) }; });
  const FR = samp(flap, hinge, fl, NF), SR = samp(cs, 48, cs.len, NS), fine = { f: samp(flap, hinge - 6, fl, 220), s: samp(cs, 0, cs.len, 160) };
  for (const R of [FR, SR]) for (let i = 1; i < R.length; i++) { while (R[i].a - R[i - 1].a > 3) R[i].a -= Math.PI * 2; while (R[i].a - R[i - 1].a < -3) R[i].a += Math.PI * 2; }
  const near = (L, y, z) => { let k = 0, m = 1e9; for (let i = 0; i < L.length; i++) { const d = (L[i].y - y) ** 2 + (L[i].z - z) ** 2; if (d < m) { m = d; k = i; } } return L[k].v; };
  const by = new Map(), box = new T.Box3(), p = new T.Vector3();
  root.updateMatrixWorld(true);
  root.traverse(o => {
    if (!o.isMesh) return; const g = o.geometry.clone().applyMatrix4(o.matrixWorld), n = g.attributes.position.count, P = g.attributes.position, part = o.userData.part, id = ID[part], rigid = [M.nickel, M.rivet, M.hole].includes(o.material);
    g.computeBoundingBox(); const c = g.boundingBox.getCenter(new T.Vector3()); if (part !== 'blocker') box.union(g.boundingBox);
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), aC = new Float32Array(n * 3), aW = new Float32Array(n * 3), aP = new Float32Array(n).fill(id), chain = ['flap', 'flapStraps', 'strapC', 'logo', 'blocker', 'handle', 'rearRing'].includes(part);
    for (let i = 0; i < n; i++) {
      p.fromBufferAttribute(P, i); const q = rigid ? c : p; aC.set([q.x, q.y, q.z], i * 3); let a = id, e = id, t = 0, w = 0, d = [0, .25, 1];
      if (part === 'handle' || part === 'rearRing') { const k = ((part === 'handle' ? crest - 4 : uA + 8) - hinge) / (fl - hinge) * NF; a = G0 + Math.floor(k); e = a + 1; t = k % 1; } else if (chain && part !== 'blocker' && !(q.z < -56 && q.y < HY)) {
        const v = near(fine.f, q.y, q.z), f = (v - hinge) / (fl - hinge) * NF; let onStrap = false;
        if (part === 'strapC') { const u = near(fine.s, q.y, q.z); if (u > 48) { onStrap = true; const k = cl((u - 48) / (cs.len - 48) * NS, 0, NS - .001); a = S0 + Math.floor(k); e = a + 1; t = k % 1; w = 9 * sm(cy(52), cs.len, u); } }
        if (!onStrap && f > 0) { const k = Math.min(f, NF - .001); a = G0 + Math.floor(k); e = a + 1; t = k % 1; w = 24 * cl(Math.abs(q.x) / 202) ** 1.7 * sm(crest, fl, v); } else if (!onStrap) { a = e = ID.back; }
      } else if (chain) a = e = part === 'blocker' ? id : ID.back;
      if (part[0] === 's' && part[1] === 'i' && part.length === 5) { const zd = 17 - (q.y - 2) * .08, zf = b.zf(Math.min(q.y, 272)), k = cl((q.z - zd) / (zf - zd)); e = LL + (part === 'sideR'); t = k; }
      if (part.startsWith('rings') && q.z > 13 && c.y > 246) a = e = ID.front;
      if (part === 'strap' && Math.abs(q.x) > 205) { const k = Math.sin(cl((q.y - 18) / 160) * Math.PI); w = 11 * k; d = [Math.sign(q.x) * .55, .1, .8]; }
      si.set([a, e, 0, 0], i * 4); sw.set([1 - t, t, 0, 0], i * 4); aW.set(d.map(x => x * w), i * 3);
    }
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); g.setAttribute('aC', new T.BufferAttribute(aC, 3)); g.setAttribute('aW', new T.BufferAttribute(aW, 3)); g.setAttribute('aP', new T.BufferAttribute(aP, 1)); g.clearGroups();
    if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(g);
  });
  const bones = Array.from({ length: NB }, () => { const x = new T.Bone(); x.matrixAutoUpdate = false; x.matrixWorldAutoUpdate = false; return x; }), I = new T.Matrix4(), sk = new T.Skeleton(bones, bones.map(() => new T.Matrix4())), out = new T.Group();
  by.forEach((l, m) => { const x = new T.SkinnedMesh(mergeGeometries(l), m); x.bindMode = 'detached'; x.bind(sk, I); x.frustumCulled = false; x.castShadow = !m.transparent; x.receiveShadow = true; x.name = m.name; out.add(x); });
  const mat = (m, R, z, y, a, dx, off) => { const k = -(a - R.a), c = Math.cos(k), s = Math.sin(k); m.set(1, 0, 0, dx + off[0], 0, c, -s, y - (c * R.y - s * R.z) + off[1], 0, s, c, z - (s * R.y + c * R.z) + off[2], 0, 0, 0, 1); };
  const arc = (c, L) => { let a = .001, z = Math.PI * .97; if (L <= c * 1.0005) return 0; for (let i = 0; i < 40; i++) { const m = (a + z) / 2; if (Math.sin(m) / m > c / L) a = m; else z = m; } return a; };
  const pose = ({ pull = 0, open = 0, apart = 0, sway = 0 }) => {
    const off = PARTS.map(p => p[2].map(v => v * apart)), OF = off[ID.back];
    PARTS.forEach((p, i) => bones[i].matrixWorld.makeTranslation(...off[i]));
    { const k = sm(.12, .85, open) * 13 * D, c = Math.cos(k), n = Math.sin(k); for (const g of ['front', 'keeperC', 'buckleC', 'bucklesS', 'feetF']) { const o = off[ID[g]], y = 4, z = 98; bones[ID[g]].matrixWorld.set(1, 0, 0, o[0], 0, c, -n, y - (c * y - n * z) + o[1], 0, n, c, z - (n * y + c * z) + o[2], 0, 0, 0, 1); }
      const k2 = k * (1 - apart), c2 = Math.cos(k2), n2 = Math.sin(k2); ['sideL', 'sideR'].forEach((g, i) => { const o = off[ID[g]], y = 4, z = 98; bones[LL + i].matrixWorld.set(1, 0, 0, o[0], 0, c2, -n2, y - (c2 * y - n2 * z) + o[1], 0, n2, c2, z - (n2 * y + c2 * z) + o[2], 0, 0, 0, 1); }); }
    if (open > .02 || pull > .3) bones[ID.blocker].matrixWorld.makeScale(0, 0, 0);
    const F = [], ds = (fl - hinge) / NF, ang = i => { const r = FR[i], u = i / NF, o = cl(open * 1.3 - .3 * u), e = o * o * (3 - 2 * o), goal = (82 + 62 * sm(0, .95, u)) * D; return r.a + (goal - r.a) * e + sway * u * e; };
    let z = FR[0].z, y = FR[0].y, a = ang(0); F.push({ z, y, a }); for (let i = 1; i <= NF; i++) { const n = ang(i), m = (a + n) / 2, h = Math.hypot(FR[i].z - FR[i - 1].z, FR[i].y - FR[i - 1].y); z += Math.cos(m) * h; y += Math.sin(m) * h; a = n; F.push({ z, y, a }); }
    F.forEach((f, i) => mat(bones[G0 + i].matrixWorld, FR[i], f.z, f.y, f.a, 0, OF));
    const on = R => { let k = 0, m = 1e9; FR.forEach((f, i) => { const d = (f.y - R.y) ** 2 + (f.z - R.z) ** 2; if (d < m) { m = d; k = i; } }); const dA = F[k].a - FR[k].a, c = Math.cos(dA), s = Math.sin(dA), oz = R.z - FR[k].z, oy = R.y - FR[k].y; return { z: F[k].z + c * oz - s * oy, y: F[k].y + s * oz + c * oy, a: R.a + dA }; };
    const slide = cl(pull / .62), rel = sm(.6, 1, pull), sEnd = cs.len - vB - 4, s = slide * slide * (3 - 2 * slide) * sEnd, A = cs.at(vA), B = cs.at(vB), chord = Math.hypot(B.y - A.y, B.z - A.z), Ls = vB - vA + s, th = arc(chord, Ls), cd = Math.atan2(B.y - A.y, B.z - A.z);
    const PA = v => { if (v <= vA) { const q = cs.at(v); return { z: q.z, y: q.y }; } if (v - s >= vB) { const q = cs.at(v - s); return { z: q.z, y: q.y }; } const f = (v - vA) / Ls; if (th < .002) return { z: A.z + (B.z - A.z) * f, y: A.y + (B.y - A.y) * f }; const R = Ls / (2 * th), n0 = cd + th, z = A.z + R * (Math.sin(n0) - Math.sin(n0 - 2 * th * f)), y = A.y - R * (Math.cos(n0) - Math.cos(n0 - 2 * th * f)); return { z, y }; };
    let prev = null, px = null; SR.forEach((R, i) => {
      let q = PA(R.v), e = PA(Math.min(cs.len, R.v + .5)), f = PA(R.v - .5), aa = Math.atan2(e.y - f.y, e.z - f.z); const ref = prev ? prev.la : R.a; while (aa - ref > Math.PI) aa -= 2 * Math.PI; while (aa - ref < -Math.PI) aa += 2 * Math.PI;
      const la = aa, stay = R.v <= vA; let w; if (stay) w = on(R); else { const k = (R.v - vA) / (cs.len - vA), base = prev.top, free = base.dA + SR[0].a * 0 + base.a0 - .25 * k * (1 - open) + open * sm(.05, 1, k) * 105 * D + sway * 1.6 * k, an = la + (free - la) * rel, m = (prev.w.a + an) / 2, h = R.v - prev.v, iz = prev.w.z + Math.cos(m) * h, iy = prev.w.y + Math.sin(m) * h; w = { z: q.z + (iz - q.z) * (rel > 0 ? 1 : 0), y: q.y + (iy - q.y) * (rel > 0 ? 1 : 0), a: an }; }
      const top = stay ? { dA: w.a - R.a, a0: R.a } : prev.top, dx = (R.v > vA ? (cx(Math.max(vB, R.v - s)) - cx(R.v)) * (1 - rel) * Math.min(1, slide * 8) : 0);
      const O = off[ID.back]; mat(bones[S0 + i].matrixWorld, R, w.z, w.y, w.a, dx, O); prev = { v: R.v, w, la, top };
    });
  };
  pose({}); return { group: out, pose, box, ID };
}
