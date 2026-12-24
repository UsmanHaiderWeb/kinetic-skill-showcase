import * as T from 'three';
import { mat, lathe, canvasTex, brushed } from './kit.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import * as art from './art.js';
export const COLORS = { Yellow: '#ffa800', Red: '#c4161c', Blue: '#0b5fa5', Green: '#3f7d2c', Grey: '#8d9196' };
export const PIVOT = [52.45, 5.3];
const [{ names: DEC, head: HD }, BIN] = await Promise.all([fetch('parts.json').then(r => r.json()), fetch('parts.bin').then(r => r.arrayBuffer())]); await MeshoptDecoder.ready;
const load = n => { const { v, i, mn, sz, p, x, u } = HD[n], cut = q => new Uint8Array(BIN, q[0], q[1]), g = new T.BufferGeometry(), a = new Uint8Array(v * 12), ix = new Uint8Array(i * 4), P = new Float32Array(v * 3), N = new Float32Array(v * 3), t = new T.Vector3(); MeshoptDecoder.decodeVertexBuffer(a, v, 12, cut(p)); MeshoptDecoder.decodeIndexBuffer(ix, i, 4, cut(x)); const d = new DataView(a.buffer); for (let j = 0; j < v; j++) { for (let k = 0; k < 3; k++) P[j * 3 + k] = mn[k] + d.getUint16(j * 12 + k * 2, true) / 65535 * sz; let X = d.getInt16(j * 12 + 6, true) / 2047, Y = d.getInt16(j * 12 + 8, true) / 2047; const Z = 1 - Math.abs(X) - Math.abs(Y), f = Math.max(-Z, 0); t.set(X + (X >= 0 ? -f : f), Y + (Y >= 0 ? -f : f), Z).normalize().toArray(N, j * 3); } g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setIndex(new T.BufferAttribute(new Uint32Array(ix.buffer), 1)); if (u) { const w = new Uint8Array(v * 8); MeshoptDecoder.decodeVertexBuffer(w, v, 8, cut(u)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(w.buffer), 2)); } return g; };
const NAMES = { yellow: 'yellow', black: 'rubber', core: 'dark', corevent: 'dark', grey: 'grey', cap: 'cap', fins: 'dark', pad: 'cap', trigger: 'satin', button: 'satin', lamp: 'yellow', hook: 'zinc', jaws: 'jaw', ventR: 'yellow', ventL: 'yellow', gear: 'satin', modeSwitch: 'satin', logoR: 'brand', logoL: 'brand', hookScrew: 'screw', screw0R: 'screw', screw0L: 'screw', screw1R: 'screw', screw1L: 'screw' };
const G = Object.fromEntries(Object.keys(NAMES).map(n => [n, load(n)]));
const D = Object.fromEntries(DEC.map(n => [n, load('d_' + n)]));
const boxUV = (g, s) => {
  const P = g.attributes.position, N = g.attributes.normal, I = g.index.array, p = [], n = [], uv = [], idx = [], seen = new Map();
  for (let t = 0; t < I.length; t += 3) { const s3 = [0, 0, 0]; for (let k = 0; k < 3; k++) { s3[0] += N.getX(I[t + k]); s3[1] += N.getY(I[t + k]); s3[2] += N.getZ(I[t + k]); } const a = s3.map(Math.abs), ax = a[0] >= a[1] * .8 && a[0] >= a[2] * .8 ? 0 : a[1] > a[2] ? 1 : 2; for (let k = 0; k < 3; k++) { const v = I[t + k], key = v * 3 + ax; let q = seen.get(key); if (q === undefined) { q = p.length / 3; seen.set(key, q); const x = P.getX(v), y = P.getY(v), z = P.getZ(v); p.push(x, y, z); n.push(N.getX(v), N.getY(v), N.getZ(v)); uv.push(...(ax === 0 ? [z / s, y / s] : ax === 1 ? [x / s, z / s] : [x / s, y / s])); } idx.push(q); } }
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); o.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); o.setIndex(idx); return o;
};
export const normalTex = (w, h, f, k, repeat) => canvasTex(w, h, g => { const a = new Float32Array(w * h), d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) a[y * w + x] = f(x, y); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const l = a[y * w + (x + w - 1) % w], r = a[y * w + (x + 1) % w], u = a[((y + h - 1) % h) * w + x], b = a[((y + 1) % h) * w + x], nx = (l - r) * k, ny = (b - u) * k, m = Math.hypot(nx, ny, 1), i = 4 * (y * w + x); d.data[i] = 127.5 + 127.5 * nx / m; d.data[i + 1] = 127.5 + 127.5 * ny / m; d.data[i + 2] = 127.5 + 127.5 / m; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }, { color: false, repeat });
const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const blobs = (n, seed, cells) => { const r = rng(seed), A = new Float32Array(n * n), c = n / cells; for (let i = 0; i < cells * cells * 1.4; i++) { const cx = r() * n, cy = r() * n, R = c * (.45 + r() * .5), h = .4 + r() * .6; for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) { const q = Math.hypot(x - cx, y - cy) / R; if (q < 1) { const k = ((y + n) % n) * n + (x + n) % n; A[k] = Math.max(A[k], h * (1 - q * q)); } } } return (x, y) => A[y * n + x]; };
export function build() {
  const root = new T.Group(); root.name = 'drill';
  const brand = new T.Group(); brand.name = 'branding';
  const grain = blobs(512, 11, 84), P = o => new T.MeshPhysicalMaterial(o);
  const M = {
    yellow: P({ color: COLORS.Yellow, roughness: .46, clearcoat: .15, clearcoatRoughness: .5 }),
    rubber: P({ specularIntensity: .9, color: '#0e0f10', roughness: .47, normalMap: normalTex(512, 512, grain, 1.1), normalScale: new T.Vector2(1.3, 1.3) }),
    cap: P({ specularIntensity: .8, color: '#101113', roughness: .55 }), satin: P({ specularIntensity: .75, color: '#0a0b0c', roughness: .34 }), dark: P({ color: '#0b0b0c', roughness: .8, side: T.DoubleSide }), brand: P({ color: '#1d1e21', roughness: .55 }), screw: P({ color: '#26272a', roughness: .3, metalness: .75 }),
    collar: P({ color: '#a9adb1', roughness: .42, clearcoat: .3, clearcoatRoughness: .4, map: art.collar(true) }), grey: P({ color: '#a9adb1', map: art.flakeTex(), roughness: .42, clearcoat: .3, clearcoatRoughness: .4 }),
    collar2: P({ color: '#a9adb1', roughness: .42 }),
    zinc: P({ color: '#e8f1f6', metalness: .68, roughness: .22, envMapIntensity: 1.35 }), strap: P({ color: '#dfeaf1', metalness: 1, roughness: .2, envMapIntensity: 1.5 }), jaw: P({ color: '#b4b2ae', metalness: 1, roughness: .46 }),
    chrome: P({ color: '#d8d2c9', metalness: 1, roughness: .2, envMapIntensity: 1.2 }), clutch: P({ specularIntensity: .8, color: '#0c0d0e', roughness: .38 }), gloss: P({ color: '#0b0c0d', roughness: .36, envMapIntensity: .8 }),
  };
  M.rubber.normalMap.wrapS = M.rubber.normalMap.wrapT = T.RepeatWrapping;
  const knurl = normalTex(64, 64, (x, y) => { const u = Math.abs((x + y) % 32 - 16) / 16, v = Math.abs((x - y + 64) % 32 - 16) / 16; return Math.min(u, v, .8) * 6; }, 1.3, [76, 15]);
  knurl.wrapS = knurl.wrapT = T.RepeatWrapping; M.knurl = P({ color: '#101113', roughness: .34, normalMap: knurl });
  Object.entries(M).forEach(([k, m]) => { m.name = k; });
  const lamp = new T.Group(); lamp.name = 'lamp'; lamp.position.set(0, ...PIVOT); root.add(lamp); const head = new T.Group(); head.position.set(0, 1.85, .3); lamp.add(head);
  for (const [n, m] of Object.entries(NAMES)) { const o = new T.Mesh(m === 'rubber' ? boxUV(G[n], 18) : m === 'grey' ? boxUV(G[n], 52) : G[n], M[m]); o.name = n; (n === 'lamp' ? head : m === 'brand' ? brand : root).add(o); }
  { const g = G.hook, P0 = g.attributes.position, I = g.index.array, a = [], b = []; for (let t = 0; t < I.length; t += 3) (P0.getX(I[t]) + P0.getX(I[t + 1]) + P0.getX(I[t + 2]) > 152.4 ? a : b).push(I[t], I[t + 1], I[t + 2]); const h = g.clone(); g.setIndex(a); h.setIndex(b); const o = new T.Mesh(h, M.strap); o.name = 'hookStrap'; root.add(o); }
  M.grey.map.wrapS = M.grey.map.wrapT = T.RepeatWrapping;
  const spin = new T.Group(); spin.position.y = 191; spin.rotation.x = Math.PI / 2; spin.name = 'chuck'; root.add(spin);
  const L = (p, m, s = 96) => { const o = new T.Mesh(lathe(p, s), M[m]); spin.add(o); return o; };
  const crease = (p, r = .25) => { const o = [p[0]]; for (let i = 1; i < p.length - 1; i++) { const [a, b, c] = [p[i - 1], p[i], p[i + 1]], q = (e) => { const l = Math.hypot(e[0] - b[0], e[1] - b[1]), k = Math.min(r, l * .4) / l; return [b[0] + (e[0] - b[0]) * k, b[1] + (e[1] - b[1]) * k]; }; o.push(q(a), q(c)); } o.push(p.at(-1)); return o; };
  L(crease([[6.6, 66], [6.6, 73.2], [6.9, 73.6], [7.9, 73.3], [8.8, 72.6], [9.4, 71.4], [9.6, 70], [9.6, 69.2], [13.4, 69.2], [14.4, 68.8], [17.6, 60.2], [17.6, 59.6], [16.6, 59.4], [16.6, 55]], .2), 'chrome', 128);
  L(crease([[16.6, 59], [17.4, 59], [18, 57.9], [19.2, 56], [20.2, 53.8], [20.85, 51.8], [21.15, 49.5], [21.15, 48]], .5), 'gloss', 128);
  L([[21.15, 49.5], [21.15, 14]], 'knurl', 160);
  L([[21, 14], [24.4, 14]], 'dark'); L([[0, 67], [7.4, 67]], 'dark');
  const nT = 960, nZ = 30, pos = [], ix = [], rad = Math.PI / 180;
  for (let j = 0; j <= nZ; j++) for (let i = 0; i <= nT; i++) {
    const th = i / nT * 360, k = ((th - 7 + 22.5 + 360) % 45) - 22.5, a = Math.abs(k), seg = T.MathUtils.smoothstep(a, 7.6, 9), zEnd = 6.7 - 1.9 * T.MathUtils.smoothstep(a, 8, 9.5), front = [[24.3, 14], [24.3, 21.6], [24.7, 21.9], [25.5, 21.8], [26, 21.1], [26.2, 20.3], [26.4, 18.6]];
    let r, z; if (j < 7) [r, z] = front[j]; else { const t = Math.min(1, (j - 7) / (nZ - 9)); z = 17.9 + (zEnd - 17.9) * t; const lip = T.MathUtils.smoothstep(17.9 - z, 0, 1.2); r = 26.4 + lip * (seg * 1.2 + (1 - seg) * .75) + (17.9 - z) * .02; const rib = Math.cos(th * 180 * rad); r += seg * lip * .2 * rib * (z - zEnd > 1.2 ? 1 : 0); if (z < 17 && z > 8.2) r += (1 - T.MathUtils.smoothstep(a, 2.6, 3.8)) * .85 * T.MathUtils.smoothstep(17 - z, 0, .8) * T.MathUtils.smoothstep(z - 8.2, 0, .8) - (a > 4 && a < 7 ? .25 : 0); if (j === nZ - 1) r -= .5; if (j === nZ) r = 26.4; }
    if (j > 3 && j < 7) r += .1 * Math.cos(th * 180 * rad);
    pos.push(r * Math.sin(th * rad + Math.PI / 2), r * Math.sin(th * rad), z);
  }
  for (let v = 0; v < pos.length; v += 3) { const i = (v / 3) % (nT + 1), th = i / nT * Math.PI * 2, r = Math.hypot(pos[v], pos[v + 1]); pos[v] = r * Math.cos(th); pos[v + 1] = r * Math.sin(th); }
  for (let j = 0; j < nZ; j++) for (let i = 0; i < nT; i++) { const a = j * (nT + 1) + i, b = a + nT + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); cg.setIndex(ix); cg.computeVertexNormals(); { const N = cg.attributes.normal; for (let j = 0; j <= nZ; j++) { const a = j * (nT + 1), b = a + nT, v = new T.Vector3().fromBufferAttribute(N, a).add(new T.Vector3().fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, ...v); N.setXYZ(b, ...v); } }
  const cl = new T.Mesh(cg, M.clutch); cl.position.y = 191; root.add(cl);
  const nub = new T.SphereGeometry(1, 12, 8); for (let i = 0; i < 8; i++) { const th = (7 + 45 * i) * rad, o = new T.Mesh(nub, M.collar2); o.position.set(26.5 * Math.cos(th), 191 + 26.5 * Math.sin(th), 3.6); o.scale.set(.9, .9, .9); o.name = 'nub'; root.add(o); }
  L([[27.05, -6.4], [27.05, 8]], 'collar', 128);
  const ink = (n, map, o = {}, to = brand) => { const m = P({ map, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false, ...o }); m.name = 'ink-' + n; const q = new T.Mesh(D[n] || o.geo, m); q.name = n; delete m.geo; to.add(q); return q; };
  const xr = art.xr(), hk = art.emboss('rgba(60,72,80,.75)', 'rgba(255,255,255,.95)', 9), em = art.emboss('rgba(0,0,0,.8)', 'rgba(110,114,118,.55)', 8);
  const mXR = ink('xrR', xr, { roughness: .4 }).material, mEm = ink('embR', em).material; for (const [n, m] of [['xrL', mXR], ['embL', mEm]]) { const q = new T.Mesh(D[n], m); q.name = n; brand.add(q); }
  ink('hookR', hk, { metalness: .4, roughness: .35 }); ink('brushR', art.brush(false)); ink('brushL', art.brush(true));
  ink('gridR', art.gridLines(false), { roughness: .8 }, root); ink('gridL', art.gridLines(true), { roughness: .8 }, root);
  const flat = (w, h, map, p, r, o, to) => { const m = P({ map, roughness: .4, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o }), q = new T.Mesh(new T.PlaneGeometry(w, h), m); m.name = 'art-' + p.join('_'); q.position.set(...p); q.rotation.set(...r); to.add(q); return q; };
  flat(28.6, 10.4, art.lens(), [0, -3.3, 11.92], [0, 0, 0], { roughness: .12, clearcoat: 1, transparent: false, polygonOffset: false }, head); flat(24.6, 6.4, art.modes(), [-1.2, 5.06, 5], [-Math.PI / 2, 0, 0], {}, head);
  flat(3.4, 3.4, art.tiny(), [.6, 222.95, -56.2], [-Math.PI / 2, 0, Math.PI / 2], {}, root);
  root.add(brand);
  return { root, M, brand, lamp, tilt: a => { lamp.rotation.x = -a * Math.PI / 180; }, brandOn: v => { brand.visible = v; }, paint: c => M.yellow.color.set(c) };
}
