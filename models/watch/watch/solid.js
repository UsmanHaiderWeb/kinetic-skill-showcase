import * as T from 'three';
const v3 = p => new T.Vector3(...p);
export class Solid {
  constructor(w = .09) { this.w = w; this.P = []; this.K = new Map(); this.F = []; }
  id(p) { const k = p.map(v => Math.round(v * 2000)).join(); if (!this.K.has(k)) { this.K.set(k, this.P.length); this.P.push(v3(p)); } return this.K.get(k); }
  face(name, loops, normal, o = {}) {
    const n = typeof normal === 'function' ? p => v3(normal(p)).normalize() : (() => { const q = v3(normal).normalize(); return () => q; })();
    let L = loops.map(l => { const a = l.map(p => this.id(p)); return a.filter((v, i) => v !== a[(i + a.length - 1) % a.length]); });
    const N = new T.Vector3(); L[0].forEach(i => N.add(n(this.P[i]))); N.normalize(); const u = new T.Vector3().crossVectors(Math.abs(N.y) > .9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0), N).normalize(), v = new T.Vector3().crossVectors(N, u);
    const flat = l => l.map(i => new T.Vector2(this.P[i].dot(u), this.P[i].dot(v))); L = L.map((l, k) => (T.ShapeUtils.area(flat(l)) > 0) === (k === 0) ? l : l.slice().reverse());
    this.F.push({ name, L, n, u, v, zip: o.zip?.map(c => c.map(p => this.id(p))) }); return this;
  }
  build() {
    const E = new Map(), pos = [], nor = [], fid = [], idx = [], add = (p, n, f) => { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); fid.push(f); return pos.length / 3 - 1; };
    this.F.forEach((f, k) => f.L.forEach(l => l.forEach((a, i) => { const key = a + '_' + l[(i + 1) % l.length]; if (E.has(key)) console.warn('edge used twice', f.name, this.F[E.get(key).k].name, this.P[a].toArray()); E.set(key, { k, a, b: l[(i + 1) % l.length] }); })));
    const twin = (a, b) => E.get(b + '_' + a), C = this.F.map(() => new Map()); this.open = 0;
    this.F.forEach((f, k) => {
      const rings = f.L.map(l => l.map((a, i) => {
        const p = this.P[a], n = f.n(p), pr = l[(i + l.length - 1) % l.length], nx = l[(i + 1) % l.length], d1 = p.clone().sub(this.P[pr]), d2 = this.P[nx].clone().sub(p); for (const d of [d1, d2]) d.addScaledVector(n, -d.dot(n)).normalize();
        const w1 = twin(pr, a) ? this.w : 0, w2 = twin(a, nx) ? this.w : 0, i1 = new T.Vector3().crossVectors(n, d1), i2 = new T.Vector3().crossVectors(n, d2), c = i1.dot(i2), s = 1 - c * c, m = new T.Vector3();
        if (s < 1e-4) m.addScaledVector(i1, Math.max(w1, w2)); else { const x = (w1 - w2 * c) / s, y = (w2 - w1 * c) / s; m.addScaledVector(i1, x).addScaledVector(i2, y); const q = m.length(), lim = 5 * this.w; if (q > lim) m.multiplyScalar(lim / q); }
        const id = add(p.clone().add(m), n, k); C[k].set(a, id); return id;
      }));
      if (f.zip) { const [A, B] = f.zip.map(c => c.map(i => C[k].get(i))), nn = f.n(this.P[f.zip[0][0]]); for (let i = 0; i + 1 < A.length; i++) for (const t of [[A[i], A[i + 1], B[i]], [A[i + 1], B[i + 1], B[i]]]) this.tri(idx, pos, nor, t); }
      else { const V2 = r => r.map(i => new T.Vector2(pos[i * 3] * f.u.x + pos[i * 3 + 1] * f.u.y + pos[i * 3 + 2] * f.u.z, pos[i * 3] * f.v.x + pos[i * 3 + 1] * f.v.y + pos[i * 3 + 2] * f.v.z)), all = rings.flat(); for (const t of T.ShapeUtils.triangulateShape(V2(rings[0]), rings.slice(1).map(V2))) this.tri(idx, pos, nor, t.map(i => all[i])); }
    });
    for (const [key, e] of E) { const o = twin(e.a, e.b); if (!o) { this.open++; continue; } if (e.a > e.b) continue; const a = C[e.k].get(e.a), b = C[e.k].get(e.b), c = C[o.k].get(e.a), d = C[o.k].get(e.b); this.tri(idx, pos, nor, [a, c, b]); this.tri(idx, pos, nor, [b, c, d]); }
    const at = new Map(); this.F.forEach((f, k) => f.L.forEach(l => l.forEach((a, i) => { if (!at.has(a)) at.set(a, []); at.get(a).push({ k, nx: l[(i + 1) % l.length] }); })));
    for (const [a, L] of at) if (L.length > 2) { let cur = L[0], ring = []; for (let i = 0; i < L.length; i++) { ring.push(C[cur.k].get(a)); const t = twin(a, cur.nx); if (!t) break; cur = L.find(o => o.k === t.k); if (!cur) break; } for (let i = 1; i + 1 < ring.length; i++) this.tri(idx, pos, nor, [ring[0], ring[i], ring[i + 1]]); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('fid', new T.Float32BufferAttribute(fid, 1)); g.setIndex(idx); g.userData.names = this.F.map(f => f.name); return g;
  }
  tri(idx, pos, nor, [a, b, c]) {
    const g = i => new T.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]), m = i => new T.Vector3(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]), p = g(a), q = g(b).sub(p).cross(g(c).sub(p)); if (q.lengthSq() < 1e-14) return; const n = m(a).add(m(b)).add(m(c)); q.dot(n) >= 0 ? idx.push(a, b, c) : idx.push(a, c, b);
  }
}
