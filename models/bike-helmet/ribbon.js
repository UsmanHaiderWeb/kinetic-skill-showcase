import * as T from 'three';
const V = (...a) => new T.Vector3(...a);
export const ribbon = (K, { W = 20, H = 2.6, step = 1.3, r = 1, puff = .25, slope = 0 } = {}) => {
  const c = new T.CatmullRomCurve3(K.map(k => V(...k.p)), false, 'centripetal'), m = K.length - 1, ws = K.map(k => V(...k.w).normalize()), hs = K.map(k => k.W ?? W); for (let i = 1; i <= m; i++) if (ws[i].dot(ws[i - 1]) < 0) ws[i].negate();
  const S = []; for (let i = 0; i < m; i++) { const n = Math.max(3, Math.ceil(ws.length && V(...K[i].p).distanceTo(V(...K[i + 1].p)) / step)); for (let j = 0; j < n; j++) S.push(i + j / n); } S.push(m);
  const prof = [], q = (x, y) => prof.push([x, y]), nx = 12, na = 4; for (const s of [1, -1]) { for (let i = 0; i <= nx; i++) q(s * (i / nx * 2 - 1), s); for (let i = 1; i <= na; i++) prof.push([s, s, i / (na + 1)]); } 
  const pos = [], uv = [], ix = [], P = V(), t = V(), w = V(), n = V(); let L = 0, prev = null; const k = prof.length + 1;
  for (const s of S) {
    c.getPoint(s / m, P); c.getTangent(Math.min(1, Math.max(0, s / m)), t); const i = Math.min(m - 1, Math.floor(s)), f = s - i, e = f * f * (3 - 2 * f), hw = (hs[i] * (1 - e) + hs[i + 1] * e) / 2; w.copy(ws[i]).lerp(ws[i + 1], e); w.addScaledVector(t, -w.dot(t)).normalize(); n.copy(t).cross(w).normalize(); if (prev) L += P.distanceTo(prev); prev = P.clone();
    for (let j = 0; j < k; j++) { const o = prof[j % prof.length]; let x, y; if (o.length === 3) { const a = (o[2] - .5) * Math.PI; x = o[0] * (hw - r + r * Math.cos(a)); y = -o[1] * Math.sin(a) * (H / 2); } else { x = o[0] * (hw - r); y = o[1] * (H / 2 + puff * (1 - Math.abs(o[0]) ** 6)); } pos.push(P.x + w.x * x + n.x * y, P.y + w.y * x + n.y * y, P.z + w.z * x + n.z * y); uv.push(L, x / hw / 2 + .5); }
  }
  for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < k - 1; j++) { const a = i * k + j, b = a + k; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g0 = new T.BufferGeometry(); g0.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g0.setIndex(ix); g0.computeVertexNormals(); const N = Array.from(g0.attributes.normal.array); for (let i = 0; i < S.length; i++) { const a = i * k * 3, b = a + (k - 1) * 3, z = V(N[a] + N[b], N[a + 1] + N[b + 1], N[a + 2] + N[b + 2]).normalize(); z.toArray(N, a); z.toArray(N, b); }
  for (const [i, s] of [[0, -1], [S.length - 1, 1]]) { const b = pos.length / 3, a = i * k; c.getTangent(i ? 1 : 0, t); const p0 = c.getPoint(i ? 1 : 0); pos.push(...p0); uv.push(i ? L : 0, .5); N.push(t.x * s, t.y * s, t.z * s); for (let j = 0; j < k; j++) { pos.push(...pos.slice((a + j) * 3, (a + j) * 3 + 3)); uv.push(uv[(a + j) * 2], .01); N.push(t.x * s, t.y * s, t.z * s); } for (let j = 0; j < k - 1; j++) s > 0 ? ix.push(b, b + 2 + j, b + 1 + j) : ix.push(b, b + 1 + j, b + 2 + j); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.userData.length = L; return g;
};
