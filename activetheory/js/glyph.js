import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function glyphGeometry({ ring = true, depth = 0.05 } = {}) {
  const parts = [];
  if (ring) {
    const t = new THREE.TorusGeometry(0.335, 0.026, 20, 160);
    t.scale(1, 1, 1.35);
    parts.push(t);
  }
  const s = new THREE.Shape();
  const w = 0.058, L = -0.118, R = 0.118, B = -0.15, T = 0.17, cy = 0.0;
  const Ro = R, Ri = R - w;
  const a0 = Math.atan2(Math.sqrt(Ro * Ro - Ri * Ri), -Ri);
  s.moveTo(L, B);
  s.lineTo(L + w, B);
  s.lineTo(L + w, cy);
  s.absarc(0, cy, Ri, Math.PI, 0, true);
  s.lineTo(R - w, B);
  s.lineTo(R, B);
  s.lineTo(R, cy);
  s.absarc(0, cy, Ro, 0, a0, false);
  s.lineTo(L + w, T);
  s.lineTo(L, T);
  s.lineTo(L, B);
  const e = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 4, curveSegments: 24 });
  e.translate(0, -0.005, -depth / 2);
  parts.push(e.toNonIndexed());
  const all = parts.map(g => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('uv'); return n; });
  const geo = mergeGeometries(all);
  const p = geo.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = 0.2 + 0.4 * (p.getX(i) + 0.4) / 0.8;
    uv[i * 2 + 1] = (p.getY(i) + 0.4) / 0.8;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return geo;
}
