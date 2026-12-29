import * as T from 'three';
const make = (P, N, I, U) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setIndex(new T.BufferAttribute(I, 1)); if (U) g.setAttribute('uv', new T.BufferAttribute(U, 2)); return g; };
export const raw = async n => { const b = await (await fetch(`geo/${n}.bin`)).arrayBuffer(), [v, i] = new Uint32Array(b, 0, 2), e = 8 + v * 24 + i * 4; return make(new Float32Array(b, 8, v * 3), new Float32Array(b, 8 + v * 12, v * 3), new Uint32Array(b, 8 + v * 24, i), b.byteLength > e ? new Float32Array(b, e, v * 2) : null); };
const flatN = (P, N, I, min) => {
  const v = P.length / 3, A = new Float32Array(v), S = new Float32Array(v * 3), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  for (let t = 0; t < I.length; t += 3) { a.fromArray(P, I[t] * 3); b.fromArray(P, I[t + 1] * 3).sub(a); c.fromArray(P, I[t + 2] * 3).sub(a); b.cross(c); const s = b.length() / 2; if (s < min) continue; for (let k = 0; k < 3; k++) { const j = I[t + k]; A[j] += s; S[j * 3] += b.x; S[j * 3 + 1] += b.y; S[j * 3 + 2] += b.z; } }
  for (let j = 0; j < v; j++) if (A[j]) { a.fromArray(S, j * 3).normalize(); b.fromArray(N, j * 3); if (a.dot(b) > .94) a.toArray(N, j * 3); }
};
export const packed = async (dir = '.', { flat = 0 } = {}) => {
  const { MeshoptDecoder: M } = await import('three/addons/libs/meshopt_decoder.module.js'), [H, B] = await Promise.all([fetch(dir + '/parts.json').then(r => r.json()), fetch(dir + '/parts.bin').then(r => r.arrayBuffer())]); await M.ready;
  return Object.fromEntries(Object.entries(H).map(([n, { v, i, mn, sz, p, x, u }]) => {
    const cut = q => new Uint8Array(B, q[0], q[1]), a = new Uint8Array(v * 12), ix = new Uint8Array(i * 4), P = new Float32Array(v * 3), N = new Float32Array(v * 3), t = new T.Vector3(); M.decodeVertexBuffer(a, v, 12, cut(p)); M.decodeIndexBuffer(ix, i, 4, cut(x)); const d = new DataView(a.buffer);
    for (let j = 0; j < v; j++) { for (let k = 0; k < 3; k++) P[j * 3 + k] = mn[k] + d.getUint16(j * 12 + k * 2, true) / 65535 * sz; const X = d.getInt16(j * 12 + 6, true) / 2047, Y = d.getInt16(j * 12 + 8, true) / 2047, Z = 1 - Math.abs(X) - Math.abs(Y), f = Math.max(-Z, 0); t.set(X + (X >= 0 ? -f : f), Y + (Y >= 0 ? -f : f), Z).normalize().toArray(N, j * 3); }
    if (flat) flatN(P, N, new Uint32Array(ix.buffer), flat); let U = null; if (u) { const w = new Uint8Array(v * 8); M.decodeVertexBuffer(w, v, 8, cut(u)); U = new Float32Array(w.buffer); } return [n, make(P, N, new Uint32Array(ix.buffer), U)];
  }));
};
export const boxUV = (g, s) => {
  const P = g.attributes.position, N = g.attributes.normal, I = g.index.array, p = [], n = [], uv = [], idx = [], seen = new Map();
  for (let t = 0; t < I.length; t += 3) { const m = [0, 0, 0]; for (let k = 0; k < 3; k++) { m[0] += N.getX(I[t + k]); m[1] += N.getY(I[t + k]); m[2] += N.getZ(I[t + k]); } const a = m.map(Math.abs), ax = a[0] >= a[1] * .8 && a[0] >= a[2] * .8 ? 0 : a[1] > a[2] ? 1 : 2; for (let k = 0; k < 3; k++) { const v = I[t + k], key = v * 3 + ax; let q = seen.get(key); if (q === undefined) { q = p.length / 3; seen.set(key, q); const x = P.getX(v), y = P.getY(v), z = P.getZ(v); p.push(x, y, z); n.push(N.getX(v), N.getY(v), N.getZ(v)); uv.push(...(ax === 0 ? [z / s, y / s] : ax === 1 ? [x / s, z / s] : [x / s, y / s])); } idx.push(q); } }
  return make(new Float32Array(p), new Float32Array(n), new Uint32Array(idx), new Float32Array(uv));
};
