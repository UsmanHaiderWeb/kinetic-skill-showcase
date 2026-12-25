import * as T from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
export const lerp = (a, b, t) => a + (b - a) * t;
export const curveOf = (rows, col) => {
  const n = rows.length, x = rows.map(r => r[0]), y = rows.map(r => r[col]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return v => { let i = 0; while (i < n - 2 && v > x[i + 1]) i++; const h = x[i + 1] - x[i], t = Math.min(1, Math.max(0, (v - x[i]) / h)), a = t * t, b = a * t; return (2 * b - 3 * a + 1) * y[i] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * y[i + 1] + (b - a) * h * m[i + 1]; };
};
export const superellipse = (rx, rz, e = 2, seg = 64) => Array.from({ length: seg }, (_, i) => { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [rx * Math.sign(c) * Math.abs(c) ** (2 / e), rz * Math.sign(s) * Math.abs(s) ** (2 / e)]; });
export const loft = (rings, { capStart = true, capEnd = true, closed = true } = {}) => {
  const n = rings[0].length, pos = [], uv = [], idx = [], w = closed ? n : n - 1;
  rings.forEach((r, j) => { for (let i = 0; i <= w; i++) { pos.push(...r[i % n]); uv.push(i / w, j / (rings.length - 1)); } });
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < w; i++) { const a = j * (w + 1) + i, b = a + w + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const cap = (r, flip) => { const o = pos.length / 3, c = [0, 1, 2].map(k => r.reduce((s, p) => s + p[k], 0) / n); pos.push(...c); uv.push(.5, .5); r.forEach(p => { pos.push(...p); uv.push(.5, .5); }); for (let i = 0; i < n; i++) { const a = o + 1 + i, b = o + 1 + (i + 1) % n; idx.push(...(flip ? [o, b, a] : [o, a, b])); } };
  if (closed && capStart) cap(rings[0], true);
  if (closed && capEnd) cap(rings.at(-1), false);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeBoundingBox(); let v = 0; const p = i => new T.Vector3().fromArray(pos, i * 3), c = g.boundingBox.getCenter(new T.Vector3());
  for (let i = 0; i < idx.length; i += 3) { const a = p(idx[i]).sub(c), b = p(idx[i + 1]).sub(c), d = p(idx[i + 2]).sub(c); v += a.dot(b.cross(d)); }
  if (v < 0) for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
  g.setIndex(idx); g.computeVertexNormals();
  if (closed) { const N = g.attributes.normal; for (let j = 0; j < rings.length; j++) { const a = j * (w + 1), b = a + w, s = new T.Vector3().fromBufferAttribute(N, a).add(new T.Vector3().fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, ...s); N.setXYZ(b, ...s); } }
  return g;
};
export const tube = (pts, r, { seg = 12, per = 10, close = false } = {}) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), close, 'centripetal'), pts.length * per, r, seg, close);
export const lathe = (pts, seg = 48) => new T.LatheGeometry((pts[0][1] > pts.at(-1)[1] ? [...pts].reverse() : pts).map(p => new T.Vector2(...p)), seg);
export const canvasTex = (w, h, draw, { color = true, repeat } = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...repeat); } return t; };
const noise = (w, h, f) => canvasTex(w, h, g => { const d = g.createImageData(w, h); let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; f(d.data, rnd, w, h); g.putImageData(d, 0, 0); }, { color: false, repeat: [1, 1] });
export const brushed = (along = 'x', amt = 40) => noise(256, 256, (d, rnd, w, h) => { for (let a = 0; a < 256; a++) { const v = 200 - rnd() * amt; for (let b = 0; b < 256; b++) { const i = 4 * (along === 'x' ? a * w + b : b * w + a), q = v - rnd() * 8; d[i] = d[i + 1] = d[i + 2] = q; d[i + 3] = 255; } } });
export const grain = (amt = 60) => noise(256, 256, (d, rnd) => { for (let i = 0; i < d.length; i += 4) { d[i] = d[i + 1] = d[i + 2] = 255 - rnd() * amt; d[i + 3] = 255; } });
const P = o => new T.MeshPhysicalMaterial(o);
export const mat = {
  gloss: c => P({ color: c, roughness: .32, clearcoat: 1, clearcoatRoughness: .04 }),
  satin: c => P({ color: c, roughness: .5, clearcoat: .25, clearcoatRoughness: .45 }),
  plastic: c => P({ color: c, roughness: .55 }),
  rubber: c => P({ color: c, roughness: .85, bumpMap: grain(), bumpScale: .4 }),
  chrome: () => P({ color: '#e8eaec', metalness: 1, roughness: .05 }),
  steel: (along = 'x') => P({ color: '#c9cbcc', metalness: 1, roughness: .55, roughnessMap: brushed(along), bumpMap: brushed(along), bumpScale: .12 }),
  brass: () => P({ color: '#c9a254', metalness: 1, roughness: .3 }),
  smoked: (c = '#50524c', o = .55) => P({ color: c, roughness: .08, transparent: true, opacity: o, clearcoat: 1, side: T.DoubleSide, depthWrite: false }),
};
export const studio = (r, boxes, ambient = .55) => {
  const s = new T.Scene(); s.background = new T.Color(...[ambient].flat().length > 1 ? ambient : [ambient, ambient, ambient]);
  (boxes || [[0, 9, 0, 9, 7, 5], [-9, 4, 5, 3, 9, 6], [9, 4, 4, 2, 9, 4], [0, 3, 12, 8, 2, 1.6], [-7, 3, -8, 3, 7, 3], [7, 3, -8, 3, 7, 3], [4.5, 2, 9, .7, 9, .02], [-4.5, 2, 9, .7, 9, .02]]).forEach(([x, y, z, w, h, i, c = '#fff']) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: (Array.isArray(c) ? new T.Color(...c) : new T.Color(c)).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); });
  return new T.PMREMGenerator(r).fromScene(s, .01).texture;
};
export const mergeStatic = root => {
  root.updateMatrixWorld(true); const by = new Map(), out = new T.Group(); out.name = root.name || 'model';
  root.traverse(o => { if (!o.isMesh || o.userData.stage || !(o.visible || o.userData.glbOnly)) return; let g = o.geometry.clone().applyMatrix4(o.matrixWorld); if (o.matrixWorld.determinant() < 0) { if (!g.index) g = mergeVertices(g); const a = g.index.array; for (let i = 0; i < a.length; i += 3) [a[i], a[i + 1]] = [a[i + 1], a[i]]; } for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); g.clearGroups(); g.morphAttributes = {}; g = mergeVertices(g, 1e-4); if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(g); });
  by.forEach((l, m) => { const x = new T.Mesh(mergeGeometries(l), m); x.name = m.name || 'part'; out.add(x); });
  return out;
};
export const wideMap = ({ w, h, v }, K) => {
  const d = new Float32Array(w * K * h * K * 4), at = (x, y) => v[Math.max(0, Math.min(h - 1, y)) * w + (x + w) % w];
  for (let y = 0; y < h * K; y++) for (let x = 0; x < w * K; x++) { const fx = (x + .5) / K - .5, fy = (y + .5) / K - .5, X = Math.floor(fx), Y = Math.floor(fy), a = fx - X, b = fy - Y, i = (y * w * K + x) * 4; d[i] = d[i + 1] = d[i + 2] = (at(X, Y) * (1 - a) + at(X + 1, Y) * a) * (1 - b) + (at(X, Y + 1) * (1 - a) + at(X + 1, Y + 1) * a) * b; d[i + 3] = 1; }
  return d;
};
