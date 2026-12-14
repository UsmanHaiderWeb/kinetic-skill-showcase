import * as THREE from '../vendor/three.module.js';

const canvas = document.getElementById('c');
const bgc = document.getElementById('bg'), bgx = bgc.getContext('2d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 220);
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));

const hemi = new THREE.HemisphereLight(0x9fb2ff, 0x40304a, 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffb070, 2.5);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -7.5, right: 7.5, top: 7.5, bottom: -7.5, near: 0.5, far: 45 });
sun.shadow.bias = -0.0015; sun.shadow.normalBias = 0.025;
scene.add(sun, sun.target);
scene.fog = new THREE.Fog(0xf3a77a, 18, 66);

const grad = new THREE.DataTexture(new Uint8Array([105, 255]), 2, 1, THREE.RedFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const RIM = { uRimDir: { value: new THREE.Vector3(0, 0, -1) }, uRimCol: { value: new THREE.Color(0xffc48a) }, uRimK: { value: 1 } };
const toon = (c, rim = true) => {
  const m = new THREE.MeshToonMaterial({ color: c, gradientMap: grad });
  if (rim) m.onBeforeCompile = s => {
    Object.assign(s.uniforms, RIM);
    s.fragmentShader = 'uniform vec3 uRimDir; uniform vec3 uRimCol; uniform float uRimK;\n' + s.fragmentShader.replace('#include <opaque_fragment>',
      'float rFr = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);\nfloat rL = clamp(dot(normal, uRimDir), 0.0, 1.0);\noutgoingLight += uRimCol * uRimK * smoothstep(0.52, 0.6, rFr) * smoothstep(0.02, 0.3, rL);\n#include <opaque_fragment>');
  };
  return m;
};
const outlineMat = w => { const m = new THREE.MeshBasicMaterial({ color: 0x1b1730, side: THREE.BackSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${w.toFixed(4)};`); }; return m; };
const OUT = outlineMat(0.012), OUT_S = outlineMat(0.007);

const C = { skin: 0xffdcc2, hair: 0x2b2d5c, jacket: 0x3d7bfd, shirt: 0xf6f4ee, shorts: 0x283149, shoe: 0xe63946, sole: 0xffffff, scarf: 0xffc93c, sock: 0xffffff };
const M = { skin: toon(C.skin), hair: toon(C.hair), jacket: toon(C.jacket), shirt: toon(C.shirt), shorts: toon(C.shorts), shoe: toon(C.shoe), sole: toon(C.sole), scarf: toon(C.scarf), sock: toon(C.sock) };

function part(geo, mat, parent, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], out = OUT, shadow = true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p); m.rotation.set(...r); m.scale.set(...s);
  m.castShadow = shadow;
  if (out) m.add(new THREE.Mesh(geo, out));
  parent.add(m);
  return m;
}
const joint = (parent, p = [0, 0, 0]) => { const j = new THREE.Group(); j.position.set(...p); parent.add(j); return j; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const WB = 40;
const rng = (s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(11);
const streamZ = x => 9 + Math.sin(x * 0.16) * 1.8 + Math.sin(x * 0.07 + 1) * 0.8;
const PLAT = { x: 0, z: -13, r0: 5.5, r1: 7.5, h: 2.4 };
const STAIR = { x: 0, w: 2.0, z0: -3.0, n: 16, d: 0.32, h: 0.15 };
STAIR.z1 = STAIR.z0 - STAIR.n * STAIR.d;
const ROAD = { r: 24, hw: 2.1 };
const LAKE = { x: 41, z: 2, r: 12 };
const FORD = { x0: -27, x1: -17 };
const fordK = x => sstep(FORD.x0 - 2, FORD.x0 + 1, x) * (1 - sstep(FORD.x1 - 1, FORD.x1 + 2, x));
const SX = 5.2, SZ0 = streamZ(SX);
const STONES = [-2, -1, 0, 1, 2].map(i => ({ x: SX + (i % 2) * 0.08, z: SZ0 + i * 0.68, r: 0.37, top: 0.1 }));
const LOGX = -7, LOGZ = streamZ(LOGX);
const LOG = { x: LOGX, hw: 0.17, z0: LOGZ - 2.8, z1: LOGZ + 2.8, top: 0.2 };
const crossAt = (sgn) => { let x = sgn * 18; for (let i = 0; i < 60; i++) { const z = streamZ(x), r = Math.hypot(x, z); x += (ROAD.r - r) * 0.8 * Math.sign(x); } return { x, z: streamZ(x) }; };
const BR = crossAt(1); BR.th = Math.atan2(BR.z, BR.x); BR.tx = -Math.sin(BR.th); BR.tz = Math.cos(BR.th); BR.L = 9; BR.hw = 2.0; BR.top = 0.5;
const RAMPA = -2.25, RAMP = { x: ROAD.r * Math.cos(RAMPA), z: ROAD.r * Math.sin(RAMPA), L: 4.6, hw: 1.25, h: 1.25 };
RAMP.tx = Math.sin(RAMPA); RAMP.tz = -Math.cos(RAMPA);
const PATHS = [
  [[0, 1.5], [0, -3.2]],
  [[0, 1], [-3.2, 2.2], [-7, 3.2], [LOGX, LOG.z0 + 0.2]],
  [[0, 1], [3, 4], [SX, SZ0 - 2.1]],
  [[0.5, 0.5], [8, -1], [16, -1.5], [ROAD.r - 1.6, -1]],
  [[LOGX, LOG.z1 - 0.2], [-6, 15.5], [0, 17.5], [SX, SZ0 + 2.1]],
  [[0, -8.3], [0, -11], [-2.5, -14], [-1, -16.5]],
  [[ROAD.r + 1.6, -2], [29.5, -3.5]]
];
function segD(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz;
  const t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / L);
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
}
function pathD(x, z) { let d = Infinity; for (const P of PATHS) for (let i = 0; i < P.length - 1; i++) d = Math.min(d, segD(x, z, P[i], P[i + 1])); return d; }
const roadD = (x, z) => Math.abs(Math.hypot(x, z) - ROAD.r);
function terrain(x, z) {
  const rr = Math.hypot(x, z), pr = Math.hypot(x - PLAT.x, z - PLAT.z), ld = Math.hypot(x - LAKE.x, z - LAKE.z);
  const sd = Math.abs(z - streamZ(x)), rd = Math.abs(rr - ROAD.r);
  const n = (Math.sin(x * 0.21 + 1.3) * Math.cos(z * 0.19 - 0.4) + 1) * 0.42 + (Math.sin(x * 0.47 + z * 0.36) + 1) * 0.1;
  const lz = 1 - sstep(LAKE.r + 2, LAKE.r + 9, ld);
  const flat = sstep(10, 16, rr) * sstep(ROAD.hw + 0.8, ROAD.hw + 6, rd) * sstep(PLAT.r1, PLAT.r1 + 3, pr) * sstep(2.4, 6, sd) * (1 - lz);
  let h = Math.max(PLAT.h * (1 - sstep(PLAT.r0, PLAT.r1, pr)), n * flat) + Math.max(0, rr - 36) * 0.55 * (1 - lz);
  h = lerp(h, 0.04 + Math.max(0, ld - LAKE.r) * 0.02, lz);
  h = lerp(0.04, h, sstep(ROAD.hw - 0.2, ROAD.hw + 1.4, rd));
  h = lerp(h, -1.6, sstep(LAKE.r + 1, LAKE.r - 3, ld));
  h = lerp(lerp(-1.0, -0.2, fordK(x)), h, sstep(1.3, 2.4, sd));
  return h;
}
function solidTop(x, z) {
  let h = -Infinity;
  if (Math.abs(x - STAIR.x) < STAIR.w / 2 && z < STAIR.z0 && z > STAIR.z1) h = Math.ceil((STAIR.z0 - z) / STAIR.d) * STAIR.h;
  for (const s of STONES) if (Math.hypot(x - s.x, z - s.z) < s.r) h = Math.max(h, s.top);
  if (Math.abs(x - LOG.x) < LOG.hw && z > LOG.z0 && z < LOG.z1) h = Math.max(h, LOG.top);
  const bx = x - BR.x, bz = z - BR.z, bu = bx * BR.tx + bz * BR.tz, bw = bx * BR.tz - bz * BR.tx;
  if (Math.abs(bw) < BR.hw && Math.abs(bu) < BR.L / 2) h = Math.max(h, BR.top * clamp((BR.L / 2 - Math.abs(bu)) / 1.6) + 0.02);
  const rx = x - RAMP.x, rz = z - RAMP.z, ru = rx * RAMP.tx + rz * RAMP.tz, rw = rx * RAMP.tz - rz * RAMP.tx;
  if (Math.abs(rw) < RAMP.hw && ru > 0 && ru < RAMP.L) h = Math.max(h, 0.04 + RAMP.h * ru / RAMP.L);
  return h;
}
const groundY = (x, z) => Math.max(terrain(x, z), solidTop(x, z));
const isWater = (x, z) => terrain(x, z) < -0.06 && solidTop(x, z) === -Infinity;
const isDeep = (x, z) => terrain(x, z) < -0.34 && solidTop(x, z) === -Infinity;

const TS = 112, TN = 250;
{
  const g = new THREE.PlaneGeometry(TS, TS, TN, TN); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  const cA = new THREE.Color(0x6fae5e), cB = new THREE.Color(0x4f8d4a), cP = new THREE.Color(0xdcbc8e), cS = new THREE.Color(0xcdb68a), cR = new THREE.Color(0x8c7f78), cRd = new THREE.Color(0x5e5a6e), cRe = new THREE.Color(0x8a8597), cSa = new THREE.Color(0xf0d9a6), cW = new THREE.Color(0xb7a882), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), t = terrain(x, z);
    p.setY(i, t);
    c.lerpColors(cA, cB, 0.5 + 0.5 * Math.sin(x * 0.65 + Math.cos(z * 0.55) * 2.2) * Math.cos(z * 0.45 - x * 0.2));
    const sd = Math.abs(z - streamZ(x));
    c.lerp(cS, 1 - sstep(2.2, 2.7, sd));
    const ld = Math.hypot(x - LAKE.x, z - LAKE.z);
    c.lerp(cSa, 1 - sstep(LAKE.r + 4, LAKE.r + 7, ld));
    const pr = Math.hypot(x - PLAT.x, z - PLAT.z);
    c.lerp(cR, sstep(PLAT.r0 - 0.15, PLAT.r0 + 0.15, pr) * (1 - sstep(PLAT.r1 - 0.15, PLAT.r1 + 0.15, pr)) * sstep(0.3, 1.2, t));
    c.lerp(cP, 1 - sstep(0.62, 0.8, pathD(x, z)));
    const rd = roadD(x, z);
    c.lerp(cRe, 1 - sstep(ROAD.hw + 0.1, ROAD.hw + 0.35, rd));
    c.lerp(cRd, 1 - sstep(ROAD.hw - 0.25, ROAD.hw - 0.05, rd));
    if (t < -0.12) c.lerp(cW, sstep(-0.12, -0.5, t));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = toon(0xffffff, false); m.vertexColors = true;
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; scene.add(mesh);
}
const waterU = { uT: { value: 0 }, uSh: { value: new THREE.Color(0x5cc6c8) }, uDp: { value: new THREE.Color(0x1d5aa6) } };
{
  const g = new THREE.PlaneGeometry(TS, TS, 190, 190); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, dep = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) dep[i] = -0.08 - terrain(p.getX(i), p.getZ(i));
  g.setAttribute('dep', new THREE.BufferAttribute(dep, 1));
  const m = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: grad, transparent: true, depthWrite: false });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, waterU);
    s.vertexShader = 'attribute float dep; varying float vDep; varying vec3 vWP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvDep = dep; vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = 'uniform float uT; uniform vec3 uSh; uniform vec3 uDp; varying float vDep; varying vec3 vWP;\n' + s.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\nif (vDep < -0.02) discard;\nfloat dk = smoothstep(0.0, 0.6, vDep);\ndiffuseColor.rgb = mix(uSh, uDp, dk);\ndiffuseColor.a = mix(0.45, 0.9, smoothstep(0.0, 0.3, vDep));')
      .replace('#include <opaque_fragment>', [
        'float st = smoothstep(0.88, 1.0, sin(vWP.x * 1.6 - uT * 1.5 + sin(vWP.z * 2.2 + vWP.x * 0.5) * 1.8));',
        'outgoingLight *= 1.0 + st * 0.6 * (0.4 + dk);',
        'float fw = 0.07 + 0.035 * sin(vWP.x * 4.0 + vWP.z * 3.0 + uT * 1.6) + 0.02 * sin(vWP.x * 11.0 - uT * 2.3);',
        'float fo = 1.0 - smoothstep(fw * 0.45, fw, vDep);',
        'float lum = clamp(dot(outgoingLight, vec3(0.5)) + 0.2, 0.12, 1.0);',
        'outgoingLight = mix(outgoingLight, vec3(0.92, 0.97, 1.0) * lum, fo * 0.85);',
        'diffuseColor.a = max(diffuseColor.a, fo * 0.92);',
        '#include <opaque_fragment>'].join('\n'));
  };
  m.customProgramCacheKey = () => 'water6';
  const w = new THREE.Mesh(g, m); w.position.y = -0.08; w.renderOrder = 2; scene.add(w);
}
const stoneM = toon(0xa79d9b, false), woodM = toon(0x9a6a43, false), woodD = toon(0x6e4a31, false);
for (let k = 1; k <= STAIR.n; k++) {
  const top = k * STAIR.h, hh = top + 0.7;
  const m = part(new THREE.BoxGeometry(STAIR.w, hh, STAIR.d), stoneM, scene, { p: [STAIR.x, top - hh / 2, STAIR.z0 - STAIR.d * (k - 0.5)], out: OUT_S });
  m.receiveShadow = true;
}
for (const s of STONES) { const m = part(new THREE.CylinderGeometry(s.r, s.r * 1.12, 1.0, 14), stoneM, scene, { p: [s.x, s.top - 0.5, s.z], out: OUT_S }); m.receiveShadow = true; }
{
  const m = part(new THREE.CylinderGeometry(0.17, 0.17, LOG.z1 - LOG.z0, 16), toon(0x7d5638, false), scene, { p: [LOG.x, LOG.top - 0.17, (LOG.z0 + LOG.z1) / 2], r: [Math.PI / 2, 0, 0], out: OUT_S });
  m.receiveShadow = true;
  for (const z of [LOG.z0, LOG.z1]) part(new THREE.CircleGeometry(0.165, 16), toon(0xc9a072, false), scene, { p: [LOG.x, LOG.top - 0.17, z + (z === LOG.z0 ? -0.001 : 0.001)], r: [0, z === LOG.z0 ? Math.PI : 0, 0], out: null, shadow: false });
}
{
  const g = new THREE.Group(); g.position.set(BR.x, 0, BR.z); g.rotation.y = Math.atan2(BR.tx, BR.tz); scene.add(g);
  const flatL = BR.L - 3.2;
  const deck = part(new THREE.BoxGeometry(BR.hw * 2, 0.16, flatL), woodM, g, { p: [0, BR.top - 0.06, 0], out: OUT_S }); deck.receiveShadow = true;
  for (const s of [-1, 1]) {
    const ang = Math.atan2(BR.top, 1.6), len = Math.hypot(1.6, BR.top);
    const r = part(new THREE.BoxGeometry(BR.hw * 2, 0.14, len), woodM, g, { p: [0, BR.top / 2 - 0.05, s * (flatL / 2 + 0.8)], r: [s * ang, 0, 0], out: OUT_S }); r.receiveShadow = true;
    for (let i = -3; i <= 3; i++) part(new THREE.CylinderGeometry(0.06, 0.07, 0.95, 8), woodD, g, { p: [s * (BR.hw - 0.08), BR.top + 0.42, i * flatL / 6.2], out: OUT_S });
    part(new THREE.BoxGeometry(0.1, 0.1, flatL + 0.2), woodD, g, { p: [s * (BR.hw - 0.08), BR.top + 0.9, 0], out: OUT_S });
    part(new THREE.BoxGeometry(0.4, 1.4, 0.4), woodD, g, { p: [s * (BR.hw - 0.6), -0.3, 0], out: OUT_S });
  }
}
{
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(RAMP.L, 0); sh.lineTo(RAMP.L, RAMP.h); sh.lineTo(RAMP.L - 0.25, RAMP.h); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: RAMP.hw * 2, bevelEnabled: false }); geo.translate(0, 0, -RAMP.hw);
  const g = new THREE.Group(); g.position.set(RAMP.x, 0.04, RAMP.z); g.rotation.y = Math.atan2(RAMP.tx, RAMP.tz) - Math.PI / 2; scene.add(g);
  const m = part(geo, toon(0xe8833a, false), g, { out: OUT_S }); m.receiveShadow = true;
  for (let i = 0; i < 5; i++) part(new THREE.BoxGeometry(0.32, 0.02, RAMP.hw * 1.6), toon(0xfff1d6, false), g, { p: [0.5 + i * 0.85, (0.5 + i * 0.85) / RAMP.L * RAMP.h + 0.012, 0], r: [0, 0, Math.atan2(RAMP.h, RAMP.L)], out: null, shadow: false });
}

const COLL = [], occl = [];
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,230,170,1)'); r.addColorStop(0.25, 'rgba(255,190,110,0.55)'); r.addColorStop(1, 'rgba(255,160,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.6, 'rgba(255,255,255,0.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
for (const s of [-1, 1]) for (let i = -3; i <= 3; i += 2) COLL.push({ x: BR.x + BR.tz * s * (BR.hw - 0.08) + BR.tx * i * (BR.L - 3.2) / 6.2, z: BR.z - BR.tx * s * (BR.hw - 0.08) + BR.tz * i * (BR.L - 3.2) / 6.2, r: 0.12, rail: true });

const BENCH = { x: -3.7, z: 3.7 };
BENCH.y = groundY(BENCH.x, BENCH.z); BENCH.yaw = Math.atan2(-1 - BENCH.x, 0.2 - BENCH.z);
const bench = new THREE.Group(); bench.position.set(BENCH.x, BENCH.y, BENCH.z); bench.rotation.y = BENCH.yaw; scene.add(bench);
{
  const iron = toon(0x2d2a3a, false);
  part(new THREE.BoxGeometry(1.2, 0.07, 0.4), woodM, bench, { p: [0, 0.42, 0], out: OUT_S });
  part(new THREE.BoxGeometry(1.2, 0.26, 0.05), woodM, bench, { p: [0, 0.67, -0.2], r: [-0.12, 0, 0], out: OUT_S });
  for (const sx of [-0.5, 0.5]) part(new THREE.BoxGeometry(0.06, 0.42, 0.36), iron, bench, { p: [sx, 0.21, 0], out: OUT_S });
}
bench.updateMatrixWorld(true);
for (const ex of [-0.4, 0, 0.4]) { const q = bench.localToWorld(V(ex, 0, 0)); COLL.push({ x: q.x, z: q.z, r: 0.3 }); }
const LSC = 1.6;
const benchLantern = bench.localToWorld(V(0.3, 0.455 + 0.35 * LSC, 0.03));

const lantern = new THREE.Group(); scene.add(lantern);
const paperM = new THREE.MeshBasicMaterial({ color: 0xffd28a });
const capM = toon(0x6b2a2a, false);
part(new THREE.CylinderGeometry(0.005, 0.005, 0.12, 4), capM, lantern, { p: [0, -0.06, 0], out: null, shadow: false });
part(new THREE.CylinderGeometry(0.045, 0.06, 0.03, 12), capM, lantern, { p: [0, -0.115, 0], out: OUT_S, shadow: false });
part(new THREE.SphereGeometry(0.1, 18, 14), paperM, lantern, { p: [0, -0.22, 0], s: [1, 1.15, 1], out: OUT_S, shadow: false });
for (const y of [-0.18, -0.26]) part(new THREE.TorusGeometry(0.1, 0.005, 6, 24), capM, lantern, { p: [0, y, 0], r: [Math.PI / 2, 0, 0], s: [y === -0.18 ? 0.93 : 0.9, y === -0.18 ? 0.93 : 0.9, 1], out: null, shadow: false });
part(new THREE.CylinderGeometry(0.06, 0.045, 0.03, 12), capM, lantern, { p: [0, -0.33, 0], out: OUT_S, shadow: false });
const lanternLight = new THREE.PointLight(0xffb060, 1, 5.5, 1.5); lanternLight.position.set(0, -0.22, 0); lantern.add(lanternLight);
const lanternGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
lanternGlow.position.set(0, -0.22, 0); lanternGlow.scale.setScalar(0.9); lantern.add(lanternGlow);
lantern.scale.setScalar(LSC); lantern.position.copy(benchLantern);

const ball = { pos: V(3.4, 0, -2.2), vel: V(), r: 0.2, wt: 0, home: V(3.4, 0, -2.2) };
ball.pos.y = groundY(ball.pos.x, ball.pos.z) + ball.r;
const ballMesh = new THREE.Group(); scene.add(ballMesh);
part(new THREE.SphereGeometry(ball.r, 24, 16), toon(0xff5d5d, false), ballMesh, { out: OUT_S });
part(new THREE.TorusGeometry(ball.r * 1.003, 0.035, 8, 32), toon(0xfff7ec, false), ballMesh, { out: null });
part(new THREE.TorusGeometry(ball.r * 1.003, 0.035, 8, 32), toon(0xfff7ec, false), ballMesh, { r: [Math.PI / 2, 0, 0], out: null });
ballMesh.position.copy(ball.pos);

const walkD = (x, z) => Math.min(pathD(x, z), Math.max(0, roadD(x, z) - ROAD.hw));
const LAMPP = [[1.5, -1.9], [-1.8, 3.3], [2.4, 2.9], [-6.2, 5.0], [1.3, -9.8], [-1.2, -15.6], [-5.6, 14.6], [2.2, 18.6], [9, 0.3], [17, -0.3]];
for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.35; if (Math.abs(wrapA(a - RAMPA)) < 0.3 || Math.abs(wrapA(a - BR.th)) < 0.3) continue; LAMPP.push([Math.cos(a) * (ROAD.r + ROAD.hw + 0.7), Math.sin(a) * (ROAD.r + ROAD.hw + 0.7)]); }
const lamps = [];
const postM = toon(0x2d2a3a, false);
LAMPP.forEach(([x, z], i) => {
  const y = groundY(x, z);
  let gx = walkD(x + 0.05, z) - walkD(x - 0.05, z), gz = walkD(x, z + 0.05) - walkD(x, z - 0.05);
  const gl = Math.hypot(gx, gz) || 1; gx /= -gl; gz /= -gl;
  const g = new THREE.Group(); g.position.set(x, y - 0.03, z); scene.add(g);
  const LH = 4.5;
  part(new THREE.CylinderGeometry(0.06, 0.1, LH + 0.15, 10), postM, g, { p: [0, (LH + 0.15) / 2, 0], out: OUT_S });
  part(new THREE.CylinderGeometry(0.16, 0.2, 0.3, 10), postM, g, { p: [0, 0.15, 0], out: OUT_S });
  const hx = gx * 0.7, hz = gz * 0.7;
  const arm = part(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 8), postM, g, { p: [hx / 2, LH + 0.1, hz / 2], out: OUT_S });
  arm.quaternion.setFromUnitVectors(V(0, 1, 0), V(hx, 0, hz).normalize());
  const bM = new THREE.MeshBasicMaterial({ color: 0x4a4038 });
  part(new THREE.SphereGeometry(0.13, 14, 10), bM, g, { p: [hx, LH - 0.02, hz], out: OUT_S, shadow: false });
  part(new THREE.ConeGeometry(0.22, 0.18, 12, 1, true), postM, g, { p: [hx, LH + 0.1, hz], out: null, shadow: false });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
  glow.position.set(hx, LH - 0.02, hz); glow.scale.setScalar(2.0); g.add(glow);
  const light = new THREE.PointLight(0xffb35c, 0, 8.5, 1.5); light.position.set(hx, LH - 0.12, hz); g.add(light);
  lamps.push({ i, light, glow, bM, base: V(x, y, z), pos: V(x + hx, y + 1.8, z + hz), on: false, t: 0 });
  occl.push({ g, r: 0.4 }); COLL.push({ x, z, r: 0.14 });
});

const SPARKS = [[-3.2, -13.4, 0.8], [SX, SZ0, 0.8], [LOGX, LOGZ + 0.8, 1.0], [13, 13, 0.8], [31, -5, 0.8], [BR.x, BR.z, 1.3], [-ROAD.r * 0.93, streamZ(-ROAD.r * 0.93), 0.9], [-11, -5, 1.9], [4, 15.5, 1.9], [RAMP.x + RAMP.tx * (RAMP.L + 3.0), RAMP.z + RAMP.tz * (RAMP.L + 3.0), 2.6]].map(([x, z, h]) => ({ x, z, y: groundY(x, z) + h, got: false }));
SPARKS[9].kart = true;
const SWAY = [];
const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(0.5, 'rgba(0,0,0,0.6)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const blobGeo = new THREE.PlaneGeometry(1, 1); blobGeo.rotateX(-Math.PI / 2);
const blobMat = op => new THREE.MeshBasicMaterial({ map: blobTex, color: 0x0d0a1a, transparent: true, depthWrite: false, opacity: op, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
const blob = (x, z, r, op = 0.3) => {
  const m = new THREE.Mesh(blobGeo, blobMat(op));
  m.scale.set(r * 2, 1, r * 2); m.position.set(x, groundY(x, z) + 0.02, z); m.renderOrder = 1; scene.add(m); return m;
};
const BLOBS = [];
const FOLC = [0x2f7a4a, 0x3a8c55, 0x4a9a52, 0x3f8f4f, 0x5aa65a, 0x6cb35e].map(c => new THREE.Color(c));
const FOL = FOLC.map(c => toon(c, false));

const KART0 = { x: 5.6, z: 1.6, yaw: 1.35 };
const CRATES0 = { x: 7.5, z: -6.5 };
const SIGNS = [
  { x: 2.6, z: -1.2, t: "Kai's park", b: 'Walk with WASD, jump with Space, press E to use things. The kart is parked just ahead: press F to hop in.' },
  { x: 2.2, z: -11.6, t: 'The lookout', b: 'Highest point in the park. From here you can see the road loop, the stream and the beach to the east.' },
  { x: 28.6, z: -5.6, t: 'The beach', b: 'The stream ends in this lake. Wade in the shallows, or swim out — Kai floats just fine.' },
  { x: RAMP.x - RAMP.tz * 3.2 - RAMP.tx * 1.5, z: RAMP.z + RAMP.tx * 3.2 - RAMP.tz * 1.5, t: 'The ramp', b: 'Take the kart, hold Shift for boost, and hit it straight. One spark only shows up in the air.' },
  { x: -3.6, z: 17.2, t: 'About V6', b: 'Everything here is code: no models, no textures, no sound files. Kai, the kart, the trees and the sounds are all built in the browser.' }
];
function freeAt(x, z, r) {
  if (Math.hypot(x, z) > WB - 0.5) return false;
  if (pathD(x, z) < r + 1.0 || roadD(x, z) < ROAD.hw + r + 1.2 || Math.abs(z - streamZ(x)) < 2.7 + r) return false;
  if (Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + 4.5 + r) return false;
  const pr = Math.hypot(x - PLAT.x, z - PLAT.z); if (pr > PLAT.r0 - 1.2 - r && pr < PLAT.r1 + 1 + r) return false;
  if (Math.abs(x - STAIR.x) < STAIR.w / 2 + r + 0.8 && z < STAIR.z0 + r + 1 && z > STAIR.z1 - r - 0.6) return false;
  if (Math.hypot(x - BENCH.x, z - BENCH.z) < 2 + r || Math.hypot(x - ball.home.x, z - ball.home.z) < 2.5 + r) return false;
  if (Math.hypot(x - KART0.x, z - KART0.z) < 3.5 + r || Math.hypot(x - CRATES0.x, z - CRATES0.z) < 3.5 + r) return false;
  if (Math.hypot(x - RAMP.x, z - RAMP.z) < 9 + r || Math.hypot(x - BR.x, z - BR.z) < 6 + r) return false;
  if (LAMPP.some(([lx, lz]) => Math.hypot(x - lx, z - lz) < 1.2 + r)) return false;
  if (SIGNS.some(s => Math.hypot(x - s.x, z - s.z) < 1.5 + r)) return false;
  if (SPARKS.some(s => Math.hypot(x - s.x, z - s.z) < 1.4 + r)) return false;
  if (COLL.some(c => Math.hypot(x - c.x, z - c.z) < c.r + r + 0.6)) return false;
  return true;
}

const TREEU = { uT: { value: 0 }, uCam: { value: V(0, 0, 0) }, uKai: { value: V(0, 0, 0) } };
const BAYER = 'float bayer4(vec2 p) { vec2 q = mod(floor(p), 4.0); int i = int(q.x) + int(q.y) * 4; float m[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.); return (m[i] + 0.5) / 16.0; }\n';
function instPatch(m, { sway = 0, fade = true, outline = 0, key = '' }) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, TREEU);
    s.vertexShader = 'uniform float uT; uniform vec3 uCam; uniform vec3 uKai; attribute vec4 tb; varying float vFade;\n' + s.vertexShader
      .replace('#include <begin_vertex>', outline ? `vec3 transformed = position + normal * ${outline.toFixed(4)};` : '#include <begin_vertex>')
      .replace('#include <project_vertex>', [
        'vec4 wp = modelMatrix * instanceMatrix * vec4(transformed, 1.0);',
        sway ? `float hf = max(0.0, wp.y - tb.y) * ${sway.toFixed(4)}; wp.x += (sin(uT * 1.3 + tb.x * 0.7) + 0.4 * sin(uT * 2.9 + tb.z)) * hf; wp.z += sin(uT * 1.07 + tb.z * 0.6) * hf * 0.6;` : '',
        fade ? 'vec2 cd = uKai.xz - uCam.xz; vec2 pc = tb.xz - uCam.xz; float L2 = max(dot(cd, cd), 1e-4); float tt = dot(pc, cd) / L2; vec2 ex = pc - cd * clamp(tt, 0.0, 1.0); float occ = (tt < 0.97 ? 1.0 : 0.0) * (1.0 - smoothstep(tb.w * 1.15, tb.w * 1.15 + 1.0, length(ex))); float nc = 1.0 - smoothstep(tb.w + 2.0, tb.w + 4.6, length(pc)); vFade = 1.0 - max(occ, nc) * 0.86;' : 'vFade = 1.0;',
        'vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;'].join('\n'));
    s.fragmentShader = 'varying float vFade;\n' + BAYER + s.fragmentShader.replace('void main() {', 'void main() {\nif (vFade < 0.995 && vFade < bayer4(gl_FragCoord.xy)) discard;');
  };
  m.customProgramCacheKey = () => 'inst' + key + sway + (fade ? 1 : 0) + outline;
  return m;
}
const _im = new THREE.Matrix4(), _iq = new THREE.Quaternion(), _ip = V(0, 0, 0), _is = V(1, 1, 1), _iy = V(0, 1, 0);
function instGroup(geo, list, { sway = 0, fade = true, outW = 0.012, shadow = true, key = '' } = {}) {
  if (!list.length) return null;
  const g = geo.clone(), tb = new Float32Array(list.length * 4);
  list.forEach((it, i) => tb.set(it.tb, i * 4));
  g.setAttribute('tb', new THREE.InstancedBufferAttribute(tb, 4));
  const im = new THREE.InstancedMesh(g, instPatch(toon(0xffffff, false), { sway, fade, key }), list.length);
  list.forEach((it, i) => { im.setMatrixAt(i, it.m); im.setColorAt(i, it.c); });
  im.castShadow = shadow; im.receiveShadow = true; scene.add(im);
  if (outW) {
    const om = new THREE.InstancedMesh(g, instPatch(new THREE.MeshBasicMaterial({ color: 0x1b1730, side: THREE.BackSide }), { sway, fade, outline: outW, key: key + 'o' }), list.length);
    list.forEach((it, i) => om.setMatrixAt(i, it.m)); scene.add(om);
  }
  return im;
}
const TL = { pTrunk: [], c1: [], c2: [], c3: [], bTrunk: [], blob: [], bush: [], rock: [] };
const instAt = (x, y, z, yaw, s, ox, oy, oz, sx, sy, sz) => { _iq.setFromAxisAngle(_iy, yaw); _ip.set(ox, oy, oz).applyQuaternion(_iq).add(V(x, y, z)); _is.set(sx, sy, sz); return new THREE.Matrix4().compose(_ip, _iq, _is); };
function treeAt(x, z, s, coll = true, kind = rng() < 0.45 ? 0 : 1) {
  const y = groundY(x, z) - 0.05, yaw = rng() * TAU, tb = [x, y, z, 0.55 * s], tint = 0.9 + rng() * 0.2;
  const col = (i) => FOLC[i % FOLC.length].clone().multiplyScalar(tint);
  const wood = new THREE.Color(0x6b4630);
  if (kind === 0) {
    TL.pTrunk.push({ m: instAt(x, y, z, yaw, s, 0, 0.3 * s, 0, s, s, s), tb, c: wood });
    TL.c1.push({ m: instAt(x, y, z, yaw, s, 0, 0.9 * s, 0, s, s, s), tb, c: col(0) });
    TL.c2.push({ m: instAt(x, y, z, yaw, s, 0, 1.32 * s, 0, s, s, s), tb, c: col(1) });
    TL.c3.push({ m: instAt(x, y, z, yaw, s, 0, 1.68 * s, 0, s, s, s), tb, c: col(2) });
  } else {
    TL.bTrunk.push({ m: instAt(x, y, z, yaw, s, 0, 0.47 * s, 0, s, s, s), tb, c: wood });
    const c0 = 1 + Math.floor(rng() * 4);
    [[0, 0.3, 0, 0.5], [0.33, 0.12, 0.08, 0.38], [-0.3, 0.16, -0.08, 0.4], [0.04, 0.6, -0.04, 0.36], [-0.05, 0.1, 0.31, 0.34], [0.1, 0.2, -0.31, 0.33]]
      .forEach(([bx, by, bz, br], i) => TL.blob.push({ m: instAt(x, y, z, yaw, s, bx * s, (0.95 + by) * s, bz * s, br * s, br * s, br * s), tb, c: col(c0 + i) }));
  }
  if (coll) { COLL.push({ x, z, r: 0.09 * s + 0.08, tree: true }); BLOBS.push([x, z, 0.75 * s, 0.24]); }
}
{
  treeAt(3.5, -14.5, 4.6, true, 1);
  let n = 1, tries = 0;
  while (n < 62 && tries++ < 9000) {
    const a = rng() * TAU, r = 7 + rng() * 32;
    const x = Math.cos(a) * r, z = Math.sin(a) * r, s = 3.4 + rng() * 2.2;
    if (!freeAt(x, z, 0.12 * s + 0.6)) continue;
    n++; treeAt(x, z, s);
  }
  for (let i = 0; i < 64; i++) {
    const a = i / 64 * TAU + rng() * 0.08, r = 41 + rng() * 9;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + 3) continue;
    treeAt(x, z, 4.4 + rng() * 2.4, false);
  }
}
{
  let n = 0, tries = 0;
  while (n < 46 && tries++ < 6000) {
    const a = rng() * TAU, r = 4 + rng() * 34, x = Math.cos(a) * r, z = Math.sin(a) * r;
    const s = 0.9 + rng() * 0.7;
    if (!freeAt(x, z, 0.4 * s)) continue;
    n++;
    const y = groundY(x, z) - 0.04, yaw = rng() * TAU, c0 = Math.floor(rng() * 5), tb = [x, y, z, 0.5 * s];
    [[0, 0.2, 0, 0.3], [0.22, 0.13, 0.05, 0.22], [-0.2, 0.14, -0.05, 0.24], [0.02, 0.15, 0.2, 0.2]].forEach(([bx, by, bz, br], i) => TL.bush.push({ m: instAt(x, y, z, yaw, 1, bx * s, by * s, bz * s, br * s, br * s, br * s), tb, c: FOLC[(c0 + i) % FOLC.length] }));
    COLL.push({ x, z, r: 0.28 * s }); BLOBS.push([x, z, 0.45 * s, 0.25]);
  }
}
{
  let n = 0, tries = 0;
  while (n < 44 && tries++ < 6000) {
    const bank = n < 16, a = rng() * TAU, r = 3 + rng() * 34;
    let x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (bank) { x = (rng() - 0.5) * 70; z = streamZ(x) + (rng() < 0.5 ? -1 : 1) * (2.4 + rng() * 0.4); if (Math.abs(x - SX) < 1.6 || Math.abs(x - LOGX) < 1.4 || Math.hypot(x, z) > WB - 0.5 || roadD(x, z) < ROAD.hw + 1.5 || pathD(x, z) < 1) continue; }
    else if (!freeAt(x, z, 0.25)) continue;
    n++;
    const s = bank ? 0.14 + rng() * 0.2 : 0.12 + rng() * 0.36, c = new THREE.Color(rng() < 0.5 ? 0x9a918e : 0x7f7774);
    _iq.setFromEuler(new THREE.Euler(rng() * 0.3, rng() * TAU, 0));
    TL.rock.push({ m: new THREE.Matrix4().compose(V(x, terrain(x, z) + s * 0.3, z), _iq.clone(), V(s * (1 + rng() * 0.5), s * (0.55 + rng() * 0.3), s * (1 + rng() * 0.4))), tb: [x, 0, z, 0], c });
    if (s > 0.26) COLL.push({ x, z, r: s * 0.9 });
  }
}
{
  const gTr = new THREE.CylinderGeometry(0.06, 0.09, 0.6, 8), gTr2 = new THREE.CylinderGeometry(0.055, 0.1, 0.95, 8);
  instGroup(gTr, TL.pTrunk, { outW: 0.01, key: 'pt' });
  instGroup(new THREE.ConeGeometry(0.6, 0.95, 11), TL.c1, { sway: 0.012, outW: 0.006, key: 'c1' });
  instGroup(new THREE.ConeGeometry(0.47, 0.8, 11), TL.c2, { sway: 0.012, outW: 0.006, key: 'c2' });
  instGroup(new THREE.ConeGeometry(0.32, 0.6, 10), TL.c3, { sway: 0.012, outW: 0.006, key: 'c3' });
  instGroup(gTr2, TL.bTrunk, { outW: 0.01, key: 'bt' });
  instGroup(new THREE.IcosahedronGeometry(1, 1), TL.blob, { sway: 0.012, outW: 0.012, key: 'bl' });
  instGroup(new THREE.IcosahedronGeometry(1, 1), TL.bush, { sway: 0.05, fade: false, outW: 0.02, key: 'bu' });
  instGroup(new THREE.IcosahedronGeometry(1, 0), TL.rock, { fade: false, outW: 0.025, key: 'ro' });
}
{
  const im = new THREE.InstancedMesh(blobGeo, blobMat(0.24), BLOBS.length);
  BLOBS.forEach(([x, z, r], i) => im.setMatrixAt(i, new THREE.Matrix4().compose(V(x, groundY(x, z) + 0.02, z), new THREE.Quaternion(), V(r * 2, 1, r * 2))));
  im.renderOrder = 1; scene.add(im);
}
for (const o of occl) {
  o.mats = []; o.outs = []; o.f = 1;
  o.g.traverse(m => {
    if (!m.isMesh) return;
    if (m.material === OUT_S || m.material === OUT) { o.outs.push(m); return; }
    m.material = m.material.clone(); m.material.transparent = true; o.mats.push(m.material);
  });
}
const _oc = V(0, 0, 0), _ok = V(0, 0, 0);
function updateOccluders(dt) {
  _oc.set(camera.position.x, 0, camera.position.z); _ok.set(focusP.x, 0, focusP.z);
  const dx = _ok.x - _oc.x, dz = _ok.z - _oc.z, L2s = dx * dx + dz * dz || 1e-6;
  for (const o of occl) {
    const px = o.g.position.x - _oc.x, pz = o.g.position.z - _oc.z;
    const t = (px * dx + pz * dz) / L2s;
    const tc = clamp(t, 0, 1), ex = px - dx * tc, ez = pz - dz * tc, d = Math.sqrt(ex * ex + ez * ez);
    const ft = Math.min(1 - (t < 0.97 ? 1 : 0) * (1 - sstep(o.r, o.r + 0.45, d)) * 0.88, 1 - (1 - sstep(o.r + 1.3, o.r + 3.2, Math.hypot(px, pz))) * 0.88);
    o.f += (ft - o.f) * (1 - Math.pow(0.0005, dt));
    const solid = o.f > 0.97;
    for (const m of o.mats) { m.opacity = solid ? 1 : o.f; m.depthWrite = solid; }
    for (const m of o.outs) m.visible = solid;
  }
}
const focusP = V(0, 0, 0);

const FF = 70, ffG = new THREE.BufferGeometry(), ffP = new Float32Array(FF * 3), ffBase = [], ffCur = [];
for (let i = 0; i < FF; i++) {
  const L = lamps[i % lamps.length].pos;
  const b = i % 3 === 0 ? V((rng() - 0.5) * 40, 0, (rng() - 0.5) * 40) : V(L.x + (rng() - 0.5) * 2.6, 0, L.z + (rng() - 0.5) * 2.6);
  b.y = groundY(b.x, b.z) + 0.3 + rng() * 1.5; ffBase.push(b); ffCur.push(b.clone());
}
ffG.setAttribute('position', new THREE.BufferAttribute(ffP, 3));
const ffM = new THREE.PointsMaterial({ map: glowTex, size: 0.1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xfff1a0, opacity: 0 });
scene.add(new THREE.Points(ffG, ffM));

const PN = 140, pG = new THREE.BufferGeometry(), pPos = new Float32Array(PN * 3).fill(-100), pCol = new Float32Array(PN * 3), pVel = Array.from({ length: PN }, () => V(0, 0, 0)), pLife = new Float32Array(PN), pGrav = new Float32Array(PN);
let pIdx = 0;
pG.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pG.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
scene.add(new THREE.Points(pG, new THREE.PointsMaterial({ size: 0.085, map: dotTex, vertexColors: true, transparent: true, depthWrite: false })));
const _pc = new THREE.Color();
function burst(p, col, n, spd, up, grav = 1) {
  _pc.set(col);
  for (let k = 0; k < n; k++) {
    const i = pIdx++ % PN, a = rng() * TAU, r = (0.3 + rng() * 0.7) * spd;
    pLife[i] = 0.45 + rng() * 0.5; pGrav[i] = grav;
    pPos[i * 3] = p.x + Math.cos(a) * 0.08; pPos[i * 3 + 1] = p.y; pPos[i * 3 + 2] = p.z + Math.sin(a) * 0.08;
    pVel[i].set(Math.cos(a) * r, up * (0.5 + rng() * 0.7), Math.sin(a) * r);
    const l = 0.85 + rng() * 0.15; pCol[i * 3] = _pc.r * l; pCol[i * 3 + 1] = _pc.g * l; pCol[i * 3 + 2] = _pc.b * l;
  }
}
function updateParticles(dt) {
  for (let i = 0; i < PN; i++) {
    if (pLife[i] <= 0) continue;
    pLife[i] -= dt;
    if (pLife[i] <= 0) { pPos[i * 3 + 1] = -100; continue; }
    pVel[i].y -= 9 * pGrav[i] * dt;
    pPos[i * 3] += pVel[i].x * dt; pPos[i * 3 + 1] += pVel[i].y * dt; pPos[i * 3 + 2] += pVel[i].z * dt;
  }
  pG.attributes.position.needsUpdate = true; pG.attributes.color.needsUpdate = true;
}
const FWN = 420, fwG = new THREE.BufferGeometry(), fwPos = new Float32Array(FWN * 3).fill(-100), fwCol = new Float32Array(FWN * 3), fwBase = new Float32Array(FWN * 3), fwVel = Array.from({ length: FWN }, () => V(0, 0, 0)), fwLife = new Float32Array(FWN), fwMax = new Float32Array(FWN);
fwG.setAttribute('position', new THREE.BufferAttribute(fwPos, 3)); fwG.setAttribute('color', new THREE.BufferAttribute(fwCol, 3));
const fwTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(0.35, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
const fwPts = new THREE.Points(fwG, new THREE.PointsMaterial({ size: 0.24, map: fwTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
fwPts.frustumCulled = false; fwPts.renderOrder = 5; scene.add(fwPts);
let fwIdx = 0;
const rockets = [];
function fwEmit(p, v, col, life) {
  const i = fwIdx++ % FWN;
  fwPos[i * 3] = p.x; fwPos[i * 3 + 1] = p.y; fwPos[i * 3 + 2] = p.z; fwVel[i].copy(v); fwLife[i] = fwMax[i] = life;
  fwBase[i * 3] = col.r; fwBase[i * 3 + 1] = col.g; fwBase[i * 3 + 2] = col.b;
}
const _fc = new THREE.Color(), _fv = V(0, 0, 0);
function launchRocket(x, z, y0, col) { rockets.push({ p: V(x, y0, z), v: V((Math.random() - 0.5) * 0.6, 5.0 + Math.random() * 1.0, (Math.random() - 0.5) * 0.6), t: 0.45 + Math.random() * 0.12, col }); }
function updateFireworks(dt) {
  for (let r = rockets.length - 1; r >= 0; r--) {
    const k = rockets[r]; k.t -= dt; k.v.y -= 6 * dt; k.p.addScaledVector(k.v, dt);
    fwEmit(k.p, _fv.set((Math.random() - 0.5) * 0.3, -0.4, (Math.random() - 0.5) * 0.3), _fc.set(0xffe2b0), 0.35);
    if (k.t <= 0) {
      _fc.set(k.col);
      for (let n = 0; n < 90; n++) {
        const u = Math.random() * 2 - 1, a = Math.random() * TAU, s = Math.sqrt(1 - u * u), sp = 2.1 + Math.random() * 0.5;
        fwEmit(k.p, _fv.set(s * Math.cos(a) * sp, u * sp + 0.4, s * Math.sin(a) * sp), _fc, 1.1 + Math.random() * 0.5);
      }
      rockets.splice(r, 1); SND.pop();
    }
  }
  for (let i = 0; i < FWN; i++) {
    if (fwLife[i] <= 0) continue;
    fwLife[i] -= dt;
    if (fwLife[i] <= 0) { fwPos[i * 3 + 1] = -100; continue; }
    const v = fwVel[i], dr = Math.pow(0.35, dt); v.x *= dr; v.z *= dr; v.y = v.y * dr - 2.2 * dt;
    fwPos[i * 3] += v.x * dt; fwPos[i * 3 + 1] += v.y * dt; fwPos[i * 3 + 2] += v.z * dt;
    const f = fwLife[i] / fwMax[i], b = (f > 0.88 ? 1.6 : f * 1.15) * (0.7 + Math.random() * 0.6);
    fwCol[i * 3] = fwBase[i * 3] * b; fwCol[i * 3 + 1] = fwBase[i * 3 + 1] * b; fwCol[i * 3 + 2] = fwBase[i * 3 + 2] * b;
  }
  fwG.attributes.position.needsUpdate = true; fwG.attributes.color.needsUpdate = true;
}
const stars3 = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.055), new THREE.MeshBasicMaterial({ color: 0xffe14d })); m.visible = false; scene.add(m); return m; });

const WIND = { uT: { value: 0 }, uKai: { value: V(0, -9, 0) } };
const windMat = (color, h, shade) => {
  const m = toon(color, false);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, WIND);
    s.vertexShader = 'uniform float uT; uniform vec3 uKai; varying float vH;\n' + s.vertexShader.replace('#include <project_vertex>', [
      `float bh = clamp(position.y / ${h.toFixed(3)}, 0.0, 1.0); vH = bh; float bk = bh * bh;`,
      'vec4 wp = modelMatrix * instanceMatrix * vec4(transformed, 1.0);',
      'float wv = sin(uT * 1.7 + wp.x * 0.7 + wp.z * 0.45) * 0.6 + sin(uT * 3.3 + wp.x * 2.1 - wp.z * 1.4) * 0.25;',
      'wp.x += wv * 0.07 * bk; wp.z += wv * 0.035 * bk;',
      'vec2 dk = wp.xz - uKai.xz; float dl = length(dk) + 1e-4;',
      'float pk = (1.0 - smoothstep(0.12, 0.62, dl)) * (1.0 - step(0.9, abs(wp.y - uKai.y)));',
      'wp.xz += dk / dl * pk * 0.2 * bk; wp.y -= pk * 0.1 * bk;',
      'vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;'].join('\n'));
    if (shade) s.fragmentShader = 'varying float vH;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(0.5, 1.15, vH);');
  };
  m.customProgramCacheKey = () => 'wind' + h + (shade ? 1 : 0);
  return m;
};
const grassOK = (x, z, pad = 0) => {
  if (Math.hypot(x, z) > WB + 6) return false;
  if (Math.abs(z - streamZ(x)) < 2.25 + pad || roadD(x, z) < ROAD.hw + 0.3 + pad) return false;
  if (Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + 6.5 + pad) return false;
  const pr = Math.hypot(x - PLAT.x, z - PLAT.z); if (pr > PLAT.r0 - 0.15 && pr < PLAT.r1 + 0.15) return false;
  if (Math.abs(x - STAIR.x) < STAIR.w / 2 + 0.1 && z < STAIR.z0 + 0.1 && z > STAIR.z1 - 0.1) return false;
  if (pathD(x, z) < 0.72 + pad) return false;
  if (solidTop(x, z) > -Infinity) return false;
  return true;
};
const HM = { x0: -56, size: 112, N: 448 };
const hmTex = (() => {
  const N = HM.N, d = new Float32Array(N * N * 4);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = HM.x0 + (i + 0.5) / N * HM.size, z = HM.x0 + (j + 0.5) / N * HM.size, k = (j * N + i) * 4;
    d[k] = terrain(x, z); d[k + 1] = grassOK(x, z) ? 1 : 0; d[k + 3] = 1;
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t;
})();
const GT = 34;
const GRASSU = { uCen: { value: V(0, 0, 0) }, uHM: { value: hmTex } };
const grass = (() => {
  const N = 34000;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.38, 0.4, 0, 0.38, 0.4, 0, -0.2, 0.75, 0, 0.2, 0.75, 0, 0, 1, 0], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: 7 }, () => [0, 1, 0]).flat(), 3));
  g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6]);
  const ofs = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) { ofs[i * 2] = rng() * GT; ofs[i * 2 + 1] = rng() * GT; }
  g.setAttribute('gofs', new THREE.InstancedBufferAttribute(ofs, 2));
  const m = toon(0xffffff, false); m.side = THREE.DoubleSide;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, WIND, GRASSU);
    s.vertexShader = `uniform float uT; uniform vec3 uKai; uniform vec3 uCen; uniform sampler2D uHM; attribute vec2 gofs; varying float vH; varying vec2 vGW;\n` + s.vertexShader
      .replace('#include <project_vertex>', [
        `vec2 gp = uCen.xz + mod(gofs - uCen.xz + ${(GT / 2).toFixed(1)}, ${GT.toFixed(1)}) - ${(GT / 2).toFixed(1)};`,
        `vec4 hm = textureLod(uHM, (gp - ${HM.x0.toFixed(1)}) / ${HM.size.toFixed(1)}, 0.0);`,
        `float edge = 1.0 - smoothstep(${(GT * 0.36).toFixed(2)}, ${(GT * 0.5).toFixed(2)}, length(gp - uCen.xz));`,
        'float bh = clamp(position.y, 0.0, 1.0); vH = bh; float bk = bh * bh;',
        'vec4 lp = instanceMatrix * vec4(transformed * hm.g * edge, 1.0);',
        'vec4 wp = vec4(gp.x + lp.x, hm.r - 0.01 + lp.y, gp.y + lp.z, 1.0); vGW = gp;',
        'float wv = sin(uT * 1.7 + wp.x * 0.7 + wp.z * 0.45) * 0.6 + sin(uT * 3.3 + wp.x * 2.1 - wp.z * 1.4) * 0.25;',
        'wp.x += wv * 0.07 * bk; wp.z += wv * 0.035 * bk;',
        'vec2 dk = wp.xz - uKai.xz; float dl = length(dk) + 1e-4;',
        'float pk = (1.0 - smoothstep(0.12, 0.62, dl)) * (1.0 - step(0.9, abs(wp.y - uKai.y)));',
        'wp.xz += dk / dl * pk * 0.2 * bk; wp.y -= pk * 0.1 * bk;',
        'vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;'].join('\n'))
      .replace('#include <worldpos_vertex>', 'vec4 worldPosition = wp;');
    s.fragmentShader = 'varying float vH; varying vec2 vGW;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat gn = 0.5 + 0.5 * sin(vGW.x * 0.65 + cos(vGW.y * 0.55) * 2.2) * cos(vGW.y * 0.45 - vGW.x * 0.2);\ndiffuseColor.rgb *= mix(0.5, 1.15, vH) * mix(0.88, 1.08, gn);');
  };
  m.customProgramCacheKey = () => 'grass6';
  const im = new THREE.InstancedMesh(g, m, N);
  im.receiveShadow = true; im.castShadow = false; im.frustumCulled = false;
  const dm = new THREE.Object3D(), c = new THREE.Color(), g1 = new THREE.Color(0x76b463), g2 = new THREE.Color(0x4f8d4a), g3 = new THREE.Color(0x9cc86a);
  for (let i = 0; i < N; i++) {
    dm.position.set(0, 0, 0); dm.rotation.set(0, rng() * TAU, 0);
    dm.scale.set(0.05 + rng() * 0.035, 0.13 + rng() * 0.22, 1); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix);
    c.lerpColors(g2, g1, rng()).lerp(g3, rng() * 0.3); im.setColorAt(i, c);
  }
  im.userData.full = N; scene.add(im); return im;
})();
const flowers = (() => {
  const N = 1500, stemG = new THREE.CylinderGeometry(0.006, 0.008, 0.26, 4); stemG.translate(0, 0.13, 0);
  const headG = new THREE.IcosahedronGeometry(0.036, 0); headG.translate(0, 0.27, 0);
  const stems = new THREE.InstancedMesh(stemG, windMat(0x4f8d4a, 0.28), N), heads = new THREE.InstancedMesh(headG, windMat(0xffffff, 0.28), N);
  const FCOL = [0xff8fb1, 0xffd166, 0xfff7ec, 0xa99bff, 0xff7b6b].map(c => new THREE.Color(c));
  const dm = new THREE.Object3D(), c = new THREE.Color();
  let n = 0, tries = 0;
  while (n < N && tries++ < 6000) {
    const a = rng() * TAU, r = Math.sqrt(rng()) * (WB - 1), cx = Math.cos(a) * r, cz = Math.sin(a) * r;
    if (!grassOK(cx, cz, 0.4)) continue;
    const col = FCOL[Math.floor(rng() * FCOL.length)], k = 6 + Math.floor(rng() * 9);
    for (let j = 0; j < k && n < N; j++) {
      const x = cx + (rng() - 0.5) * 1.3, z = cz + (rng() - 0.5) * 1.3;
      if (!grassOK(x, z, 0.1)) continue;
      const s = 0.8 + rng() * 0.6;
      dm.position.set(x, terrain(x, z) - 0.01, z); dm.rotation.set((rng() - 0.5) * 0.25, rng() * TAU, (rng() - 0.5) * 0.25); dm.scale.setScalar(s); dm.updateMatrix();
      stems.setMatrixAt(n, dm.matrix); heads.setMatrixAt(n, dm.matrix); c.copy(col).multiplyScalar(0.88 + rng() * 0.2); heads.setColorAt(n, c); n++;
    }
  }
  for (const im of [stems, heads]) { im.count = n; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); }
  return { stems, heads };
})();

const sparkGlowM = new THREE.SpriteMaterial({ map: glowTex, color: 0x8feaff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
const sparkCoreM = new THREE.MeshBasicMaterial({ color: 0xe6fdff });
for (const sp of SPARKS) {
  const g = new THREE.Group(); g.position.set(sp.x, sp.y, sp.z); scene.add(g);
  sp.core = new THREE.Mesh(new THREE.OctahedronGeometry(0.085), sparkCoreM); g.add(sp.core);
  const gl = new THREE.Sprite(sparkGlowM); gl.scale.setScalar(0.85); g.add(gl);
  sp.g = g; sp.k = 1; sp.ph = rng() * TAU;
}
const RINGS = [];
const ringGeo = new THREE.RingGeometry(0.86, 1, 40); ringGeo.rotateX(-Math.PI / 2);
function ripple(x, y, z, size = 1) {
  const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xe8f8ff, transparent: true, depthWrite: false, opacity: 0.8 }));
  m.position.set(x, y, z); m.renderOrder = 3; scene.add(m); RINGS.push({ m, t: 0, size });
}
function updateRings(dt) {
  for (let i = RINGS.length - 1; i >= 0; i--) {
    const r = RINGS[i]; r.t += dt;
    const k = r.t / 1.1; r.m.scale.setScalar((0.15 + k * 1.2) * r.size); r.m.material.opacity = 0.8 * (1 - k);
    if (k >= 1) { scene.remove(r.m); r.m.material.dispose(); RINGS.splice(i, 1); }
  }
}
const kaiBlob = blob(0, 0, 0.4, 0.34), ballBlob = blob(ball.pos.x, ball.pos.z, 0.2, 0.3);

const post = (() => {
  const T2 = THREE.HalfFloatType;
  const rtS = new THREE.WebGLRenderTarget(4, 4, { samples: 4, type: T2 });
  const mkRT = () => new THREE.WebGLRenderTarget(4, 4, { type: T2, depthBuffer: false });
  const rtA = mkRT(), rtB = mkRT(), rtC = mkRT(), rtD = mkRT();
  const ocam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), qs = new THREE.Scene();
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const quad = new THREE.Mesh(tri); quad.frustumCulled = false; qs.add(quad);
  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const mk = (fs, u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false });
  const bright = mk('uniform sampler2D t; uniform float th; varying vec2 vUv; void main(){ vec4 c = texture2D(t, vUv); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)); gl_FragColor = vec4(c.rgb * smoothstep(th, th + 0.4, l), 1.0); }', { t: { value: null }, th: { value: 0.82 } });
  const blur = mk('uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main(){ vec3 s = texture2D(t, vUv).rgb * 0.2270; s += (texture2D(t, vUv + d * 1.3846).rgb + texture2D(t, vUv - d * 1.3846).rgb) * 0.3162; s += (texture2D(t, vUv + d * 3.2308).rgb + texture2D(t, vUv - d * 3.2308).rgb) * 0.0703; gl_FragColor = vec4(s, 1.0); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
  const comp = mk('uniform sampler2D s; uniform sampler2D b1; uniform sampler2D b2; uniform float k; varying vec2 vUv; void main(){ vec4 c = texture2D(s, vUv); vec3 bl = (texture2D(b1, vUv).rgb * 0.7 + texture2D(b2, vUv).rgb * 0.9) * k; gl_FragColor = vec4(c.rgb + bl, clamp(c.a + dot(bl, vec3(0.4)), 0.0, 1.0));\n#include <colorspace_fragment>\n}', { s: { value: rtS.texture }, b1: { value: rtA.texture }, b2: { value: rtD.texture }, k: { value: 0.9 } });
  const pass = (mat, target) => { quad.material = mat; renderer.setRenderTarget(target); renderer.render(qs, ocam); };
  return {
    on: true,
    setSize(w, h) { rtS.setSize(w, h); rtA.setSize(w >> 1, h >> 1); rtB.setSize(w >> 1, h >> 1); rtC.setSize(w >> 2, h >> 2); rtD.setSize(w >> 2, h >> 2); },
    render() {
      if (!this.on) { renderer.setRenderTarget(null); renderer.render(scene, camera); return; }
      renderer.setRenderTarget(rtS); renderer.clear(); renderer.render(scene, camera);
      bright.uniforms.t.value = rtS.texture; pass(bright, rtA);
      blur.uniforms.t.value = rtA.texture; blur.uniforms.d.value.set(1 / rtA.width, 0); pass(blur, rtB);
      blur.uniforms.t.value = rtB.texture; blur.uniforms.d.value.set(0, 1 / rtA.height); pass(blur, rtA);
      blur.uniforms.t.value = rtA.texture; blur.uniforms.d.value.set(2 / rtC.width, 0); pass(blur, rtC);
      blur.uniforms.t.value = rtC.texture; blur.uniforms.d.value.set(0, 2 / rtC.height); pass(blur, rtD);
      pass(comp, null);
    }
  };
})();

const SND = (() => {
  let ctx = null, master = null, noise = null, on = true, eng = null, skidN = null, amb = null, crick = 0, water = null;
  const init = () => {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = on ? 0.8 : 0; master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const loop = (type, f, q, g) => { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const gn = ctx.createGain(); gn.gain.value = g; s.connect(fl); fl.connect(gn); gn.connect(master); s.start(); return { fl, gn }; };
    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), eg = ctx.createGain();
    o1.type = 'sawtooth'; o2.type = 'square'; lp.type = 'lowpass'; lp.frequency.value = 500; lp.Q.value = 4; eg.gain.value = 0;
    o1.connect(lp); o2.connect(lp); lp.connect(eg); eg.connect(master); o1.start(); o2.start();
    eng = { o1, o2, lp, eg };
    skidN = loop('bandpass', 1900, 2.5, 0);
    amb = loop('lowpass', 380, 0.5, 0);
    water = loop('bandpass', 950, 0.8, 0);
  };
  const env = (node, t0, a, peak, dec) => { node.gain.setValueAtTime(0.0001, t0); node.gain.linearRampToValueAtTime(peak, t0 + a); node.gain.exponentialRampToValueAtTime(0.0001, t0 + a + dec); };
  const burstN = (type, f, q, peak, dec, rate = 1) => {
    if (!ctx || !on) return;
    const t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = noise; s.playbackRate.value = rate;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = ctx.createGain(); s.connect(fl); fl.connect(g); g.connect(master); env(g, t, 0.005, peak, dec); s.start(t, Math.random() * 1.5); s.stop(t + dec + 0.05);
  };
  const tone = (type, f0, f1, peak, dec, delay = 0) => {
    if (!ctx || !on) return;
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dec);
    o.connect(g); g.connect(master); env(g, t, 0.008, peak, dec); o.start(t); o.stop(t + dec + 0.05);
  };
  return {
    init,
    get on() { return on; },
    toggle() { on = !on; if (master) master.gain.value = on ? 0.8 : 0; return on; },
    step(surf, run) { const k = 0.5 + run * 0.6; if (surf === 'water') { burstN('bandpass', 1300, 1.2, 0.11 * k, 0.18); return; } if (surf === 'wood' || surf === 'stone') { burstN('bandpass', surf === 'wood' ? 700 : 1500, 3, 0.09 * k, 0.07); tone('triangle', surf === 'wood' ? 190 : 320, 120, 0.04 * k, 0.06); return; } if (surf === 'sand') { burstN('highpass', 2600, 0.7, 0.05 * k, 0.09); return; } burstN('lowpass', 900, 0.7, 0.07 * k, 0.08); },
    thud(p) { tone('sine', 110, 45, 0.35 * Math.min(1, p), 0.25); burstN('lowpass', 500, 0.7, 0.18 * Math.min(1, p), 0.12); },
    knock(p) { tone('triangle', 220 + Math.random() * 80, 90, 0.2 * Math.min(1, p), 0.12); burstN('bandpass', 900, 2, 0.12 * Math.min(1, p), 0.08); },
    splash(p) { burstN('bandpass', 1100, 0.8, 0.3 * Math.min(1, p), 0.55); burstN('highpass', 3000, 0.5, 0.12 * Math.min(1, p), 0.35); },
    jump() { tone('sine', 330, 560, 0.06, 0.12); },
    land(p) { burstN('lowpass', 600, 0.7, 0.12 * Math.min(1, p), 0.12); },
    chime(i = 0) { [0, 4, 7, 12].forEach((s, j) => tone('sine', 660 * Math.pow(2, (s + i) / 12), 660 * Math.pow(2, (s + i) / 12), 0.08, 0.35, j * 0.06)); },
    pop() { burstN('lowpass', 1400, 0.5, 0.35, 0.45, 0.7); tone('sine', 90, 40, 0.25, 0.5); },
    whoosh() { burstN('bandpass', 700, 0.6, 0.12, 0.3); },
    hop() { tone('square', 200, 320, 0.04, 0.08); },
    update(dt, s) {
      if (!ctx) return;
      const t = ctx.currentTime, sm = (p, v) => p.setTargetAtTime(v, t, 0.06);
      const vol = on && s.kart ? 0.07 + 0.05 * s.thr + 0.04 * s.boost : 0;
      sm(eng.eg.gain, vol); const f = 42 + s.spd * 8 + s.boost * 22 + s.thr * 6; sm(eng.o1.frequency, f); sm(eng.o2.frequency, f * 0.5 + 1.5); sm(eng.lp.frequency, 320 + s.spd * 70 + s.thr * 200);
      sm(skidN.gn.gain, on ? s.skid * 0.12 : 0);
      sm(amb.gn.gain, on ? 0.035 + s.spd * 0.004 : 0);
      sm(water.gn.gain, on ? 0.06 * s.water : 0);
      crick -= dt;
      if (on && s.night > 0.5 && crick < 0) { crick = 0.35 + Math.random() * 1.4; const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) tone('sine', 4200 + Math.random() * 500, 4100, 0.012 * (s.night - 0.4), 0.04, i * 0.07); }
    }
  };
})();
addEventListener('keydown', () => SND.init());
addEventListener('pointerdown', () => SND.init());

const KART = { pos: V(KART0.x, 0, KART0.z), yaw: KART0.yaw, vel: V(0, 0, 0), y: 0, vy: 0, air: false, airT: 0, steer: 0, pitch: 0, roll: 0, bY: 0, bV: 0, bP: 0, bPV: 0, boost: 1, drift: 0, spin: 0, dist: 0, thr: 0, maxAir: 0, splT: 0, hitCD: 0, q: new THREE.Quaternion() };
KART.y = groundY(KART.pos.x, KART.pos.z);
const kart = new THREE.Group(); scene.add(kart);
const kBody = new THREE.Group(); kart.add(kBody);
const kWheels = [];
const KSEAT = V(0, 0.165, -0.22);
{
  const orange = toon(0xff7a3d), teal = toon(0x2ec4b6), dark = toon(0x2a2838, false), light = toon(0xfff1d6, false), seatM = toon(0x3b3552, false);
  part(new THREE.BoxGeometry(1.3, 0.26, 2.2), orange, kBody, { p: [0, 0.36, 0] });
  part(new THREE.CylinderGeometry(0.17, 0.17, 1.3, 16), orange, kBody, { p: [0, 0.34, 1.1], r: [0, 0, Math.PI / 2] });
  part(new THREE.BoxGeometry(1.0, 0.16, 0.7), orange, kBody, { p: [0, 0.52, 0.72], r: [0.22, 0, 0] });
  for (const s of [-1, 1]) {
    part(new THREE.BoxGeometry(0.24, 0.22, 1.25), teal, kBody, { p: [s * 0.74, 0.33, 0.05] });
    part(new THREE.SphereGeometry(0.075, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }), kBody, { p: [s * 0.42, 0.42, 1.26], out: OUT_S, shadow: false });
    part(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 8), dark, kBody, { p: [s * 0.42, 0.78, -0.98], out: OUT_S });
  }
  part(new THREE.BoxGeometry(0.62, 0.12, 0.55), seatM, kBody, { p: [0, 0.56, -0.22] });
  part(new THREE.BoxGeometry(0.62, 0.62, 0.12), seatM, kBody, { p: [0, 0.82, -0.52], r: [-0.18, 0, 0] });
  part(new THREE.BoxGeometry(1.15, 0.08, 0.3), teal, kBody, { p: [0, 1.0, -1.02] });
  const col = part(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), dark, kBody, { p: [0, 0.7, 0.45], r: [-0.85, 0, 0], out: OUT_S });
  kBody.userData.wheel = part(new THREE.TorusGeometry(0.15, 0.03, 8, 22), dark, kBody, { p: [0, 0.86, 0.3], r: [-0.85, 0, 0], out: OUT_S });
  part(new THREE.CylinderGeometry(0.06, 0.07, 0.3, 10), dark, kBody, { p: [0.36, 0.36, -1.18], r: [Math.PI / 2, 0, 0], out: OUT_S });
  const pc = document.createElement('canvas'); pc.width = 128; pc.height = 64; const pg = pc.getContext('2d'); pg.fillStyle = '#fff7ec'; pg.fillRect(0, 0, 128, 64); pg.fillStyle = '#2a2550'; pg.font = '900 40px system-ui'; pg.textAlign = 'center'; pg.textBaseline = 'middle'; pg.fillText('KAI 6', 64, 34);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.19), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pc) })); plate.position.set(-0.2, 0.38, -1.111); plate.rotation.y = Math.PI; kBody.add(plate);
  for (const [x, z] of [[-0.8, 0.78], [0.8, 0.78], [-0.8, -0.8], [0.8, -0.8]]) {
    const piv = new THREE.Group(); piv.position.set(x, 0.3, z); kart.add(piv);
    const w = new THREE.Group(); piv.add(w);
    part(new THREE.CylinderGeometry(0.3, 0.3, 0.28, 20), dark, w, { r: [0, 0, Math.PI / 2] });
    part(new THREE.CylinderGeometry(0.15, 0.15, 0.29, 12), light, w, { r: [0, 0, Math.PI / 2], out: null });
    part(new THREE.BoxGeometry(0.3, 0.05, 0.06), orange, w, { p: [x > 0 ? 0.15 : -0.15, 0, 0], out: null });
    kWheels.push({ piv, w, x, z, front: z > 0 });
  }
}
const kHead = new THREE.SpotLight(0xfff0c8, 0, 22, 0.55, 0.5, 1.2); kHead.position.set(0, 0.45, 1.1); kBody.add(kHead); kHead.target.position.set(0, -0.6, 6); kBody.add(kHead.target);
const kBlob = blob(0, 0, 1.25, 0.32);
const kartColl = [{ x: 0, z: 0, r: 0.72, kart: true }, { x: 0, z: 0, r: 0.72, kart: true }];
COLL.push(...kartColl);
let kartK = 0, kartT = 0;
const kartFrom = V(0, 0, 0); let kartFromY = 0, kartFromYaw = 0, kartHopY = 0;

const SKN = 700, skidG = new THREE.PlaneGeometry(0.22, 0.34); skidG.rotateX(-Math.PI / 2);
const skids = new THREE.InstancedMesh(skidG, new THREE.MeshBasicMaterial({ color: 0x241f2e, transparent: true, opacity: 0.32, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), SKN);
skids.renderOrder = 1; let skidI = 0;
{ const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < SKN; i++) skids.setMatrixAt(i, z); scene.add(skids); }
const _sq = new THREE.Quaternion();
function skidMark(x, z, yaw) { const y = groundY(x, z) + 0.025; _sq.setFromAxisAngle(_iy, yaw); skids.setMatrixAt(skidI++ % SKN, new THREE.Matrix4().compose(V(x, y, z), _sq, V(1, 1, 1))); skids.instanceMatrix.needsUpdate = true; }
{
  const n = 64, dg = new THREE.PlaneGeometry(0.16, 1.3); dg.rotateX(-Math.PI / 2);
  const dm = new THREE.InstancedMesh(dg, new THREE.MeshBasicMaterial({ color: 0xf4ead2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), n);
  let k = 0;
  for (let i = 0; i < n; i++) { const a = i / n * TAU, x = Math.cos(a) * ROAD.r, z = Math.sin(a) * ROAD.r; if (Math.hypot(x - BR.x, z - BR.z) < BR.L / 2 + 0.5 || isWater(x, z)) continue; _sq.setFromAxisAngle(_iy, -a); dm.setMatrixAt(k++, new THREE.Matrix4().compose(V(x, terrain(x, z) + 0.015, z), _sq, V(1, 1, 1))); }
  dm.count = k; scene.add(dm);
}

const PROPS = [];
const crateTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#c98f55'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#b07943'; for (let i = 0; i < 4; i++) g.fillRect(0, i * 32 + 14, 128, 3); g.strokeStyle = '#7a4f2c'; g.lineWidth = 14; g.strokeRect(7, 7, 114, 114); g.lineWidth = 10; g.beginPath(); g.moveTo(12, 12); g.lineTo(116, 116); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
function addProp(kind, x, y, z, yaw, support) {
  const mesh = new THREE.Group(); scene.add(mesh);
  let hx, hy, hz, mass;
  if (kind === 'crate') { hx = hy = hz = 0.34; mass = 1; const m = toon(0xffffff, false); m.map = crateTex; part(new THREE.BoxGeometry(0.68, 0.68, 0.68), m, mesh, { out: OUT_S }); }
  else if (kind === 'cone') { hx = hz = 0.2; hy = 0.3; mass = 0.35; part(new THREE.ConeGeometry(0.17, 0.52, 14), toon(0xff7f2a), mesh, { p: [0, 0.03, 0], out: OUT_S }); part(new THREE.CylinderGeometry(0.1, 0.12, 0.08, 14), toon(0xfff7ec, false), mesh, { p: [0, 0.03, 0], out: null }); part(new THREE.BoxGeometry(0.4, 0.05, 0.4), toon(0xff7f2a), mesh, { p: [0, -0.275, 0], out: OUT_S }); }
  else { hx = hz = 0.27; hy = 0.36; mass = 1.4; part(new THREE.CylinderGeometry(0.27, 0.27, 0.72, 18), toon(0x3d7bfd), mesh, { out: OUT_S }); for (const ry of [-0.22, 0.22]) part(new THREE.TorusGeometry(0.275, 0.02, 6, 24), toon(0x22262e, false), mesh, { p: [0, ry, 0], r: [Math.PI / 2, 0, 0], out: null }); }
  const p = { kind, mesh, pos: V(x, y + hy, z), vel: V(0, 0, 0), q: new THREE.Quaternion().setFromAxisAngle(_iy, yaw), w: V(0, 0, 0), hx, hy, hz, r: Math.max(hx, hz) + 0.04, mass, sleep: true, rest: 0, support, home: V(x, y + hy, z), moved: false, hitCD: 0 };
  p.coll = { x, z, r: p.r, prop: p }; COLL.push(p.coll);
  p.init = p.pos.clone(); p.q0 = p.q.clone(); p.support0 = support;
  mesh.position.copy(p.pos); mesh.quaternion.copy(p.q); PROPS.push(p);
  return p;
}
{
  const cy = groundY(CRATES0.x, CRATES0.z), yaw = 0.4, ax = Math.cos(yaw), az = -Math.sin(yaw);
  const row = (n, lvl, sup) => Array.from({ length: n }, (_, i) => { const o = (i - (n - 1) / 2) * 0.7; return addProp('crate', CRATES0.x + ax * o, cy + lvl * 0.68, CRATES0.z + az * o, yaw, sup ? sup[i] || sup[i - 1] : null); });
  const r0 = row(3, 0), r1 = row(2, 1, r0), r2 = row(1, 2, r1);
  for (let i = 0; i < 6; i++) { const a = -1.75 + i * 0.13, rr = ROAD.r + (i % 2 ? 0.9 : -0.9), x = Math.cos(a) * rr, z = Math.sin(a) * rr; addProp('cone', x, groundY(x, z), z, 0); }
  for (let i = 0; i < 4; i++) { const a = 0.55 + i * 0.12, rr = ROAD.r + (i % 2 ? 1.0 : -1.0), x = Math.cos(a) * rr, z = Math.sin(a) * rr; addProp('cone', x, groundY(x, z), z, 0); }
  [[29.2, -1.2], [29.9, -0.4], [29.5, 0.5]].forEach(([x, z]) => addProp('barrel', x, groundY(x, z), z, 0));
}
const _pm = new THREE.Matrix4(), _pq = new THREE.Quaternion(), _pw = V(0, 0, 0), _pv = V(0, 0, 0), _pa = V(0, 0, 0);
function wakeProp(p) { p.sleep = false; p.rest = 0; }
function hitProp(p, vx, vz, up, spin) {
  wakeProp(p); p.vel.x += vx / p.mass; p.vel.z += vz / p.mass; p.vel.y += up / Math.sqrt(p.mass);
  p.w.set((Math.random() - 0.5) * spin, (Math.random() - 0.5) * spin * 0.6, (Math.random() - 0.5) * spin);
  const sp = Math.hypot(vx, vz); if (p.hitCD <= 0) { SND.knock(sp / 5); p.hitCD = 0.15; }
}
function updateProps(dt) {
  for (const p of PROPS) {
    p.hitCD -= dt;
    if (p.sleep) { if (p.support && !p.support.sleep && p.support.pos.distanceTo(p.support.home) > 0.08) wakeProp(p); else continue; }
    p.vel.y -= 14 * dt;
    p.pos.addScaledVector(p.vel, dt);
    const wl = p.w.length(); if (wl > 1e-4) { _pq.setFromAxisAngle(_pa.copy(p.w).divideScalar(wl), wl * dt); p.q.premultiply(_pq); }
    _pm.makeRotationFromQuaternion(p.q); const e = _pm.elements;
    const ext = p.hx * Math.abs(e[1]) + p.hy * Math.abs(e[5]) + p.hz * Math.abs(e[9]);
    const water = isWater(p.pos.x, p.pos.z), gy = groundY(p.pos.x, p.pos.z);
    let grounded = false;
    if (water && p.kind !== 'cone') {
      const fy = -0.1 - ext * 0.2;
      if (p.pos.y < fy) { if (p.vel.y < -2) { ripple(p.pos.x, -0.07, p.pos.z, 0.8); SND.splash(0.5); } p.pos.y += (fy - p.pos.y) * (1 - Math.pow(0.01, dt)); p.vel.y *= Math.pow(0.02, dt); p.vel.x += (0.5 - p.vel.x) * (1 - Math.pow(0.5, dt)); p.vel.z *= Math.pow(0.4, dt); p.w.multiplyScalar(Math.pow(0.3, dt)); }
    } else if (p.pos.y - ext < gy) {
      p.pos.y = gy + ext; grounded = true;
      if (p.vel.y < -2.2) { p.vel.y = -p.vel.y * 0.28; if (p.hitCD <= 0) { SND.knock(0.5); p.hitCD = 0.12; } } else p.vel.y = Math.max(0, p.vel.y);
      const fr = Math.pow(0.12, dt); p.vel.x *= fr; p.vel.z *= fr; p.w.multiplyScalar(Math.pow(0.04, dt));
      let best = 1, bv = -2;
      [[e[0], e[1], e[2]], [e[4], e[5], e[6]], [e[8], e[9], e[10]]].forEach((ax, i) => { if (Math.abs(ax[1]) > bv) { bv = Math.abs(ax[1]); best = i; } });
      const axes = [[e[0], e[1], e[2]], [e[4], e[5], e[6]], [e[8], e[9], e[10]]], a = axes[best], sg = Math.sign(a[1]) || 1;
      _pa.set(a[0] * sg, a[1] * sg, a[2] * sg); _pq.setFromUnitVectors(_pa, _iy);
      p.q.premultiply(_pq.slerp(new THREE.Quaternion(), Math.pow(0.002, dt)));
      if (p.kind === 'barrel' && best !== 1) { const sp = Math.hypot(p.vel.x, p.vel.z); p.vel.x *= Math.pow(2.2, dt); p.vel.z *= Math.pow(2.2, dt); if (sp > 0.05) { _pa.set(p.vel.z, 0, -p.vel.x).normalize(); p.q.premultiply(_pq.setFromAxisAngle(_pa, sp * dt / 0.27)); } }
    }
    for (const c of COLL) {
      if (c.prop === p || c.kart) continue;
      const dx = p.pos.x - c.x, dz = p.pos.z - c.z, d = Math.hypot(dx, dz), m = p.r + c.r;
      if (d < m && d > 1e-4) {
        if (c.prop) { const o = c.prop; if (Math.abs(o.pos.y - p.pos.y) > o.hy + p.hy) continue; const push = (m - d) * 0.5; p.pos.x += dx / d * push; p.pos.z += dz / d * push; if (!o.sleep || Math.hypot(p.vel.x, p.vel.z) > 0.4) { o.pos.x -= dx / d * push; o.pos.z -= dz / d * push; const rv = (p.vel.x - o.vel.x) * dx / d + (p.vel.z - o.vel.z) * dz / d; if (rv < 0) { wakeProp(o); o.vel.x += dx / d * rv * -0.5; o.vel.z += dz / d * rv * -0.5; p.vel.x -= dx / d * rv * -0.5; p.vel.z -= dz / d * rv * -0.5; } } }
        else { p.pos.x = c.x + dx / d * m; p.pos.z = c.z + dz / d * m; const vn = p.vel.x * dx / d + p.vel.z * dz / d; if (vn < 0) { p.vel.x -= dx / d * vn * 1.5; p.vel.z -= dz / d * vn * 1.5; } }
      }
    }
    for (const o of PROPS) {
      if (o === p || Math.abs(o.pos.x - p.pos.x) > 1 || Math.abs(o.pos.z - p.pos.z) > 1) continue;
      const dy = p.pos.y - o.pos.y, dxz = Math.hypot(p.pos.x - o.pos.x, p.pos.z - o.pos.z);
      if (dy > 0 && dy < o.hy + p.hy + 0.02 && dxz < (o.r + p.r) * 0.62) { p.pos.y = o.pos.y + o.hy + p.hy; if (p.vel.y < 0) p.vel.y = 0; grounded = true; p.vel.x *= Math.pow(0.1, dt); p.vel.z *= Math.pow(0.1, dt); }
    }
    const rr = Math.hypot(p.pos.x, p.pos.z); if (rr > WB + 1) { p.pos.x *= (WB + 1) / rr; p.pos.z *= (WB + 1) / rr; p.vel.x *= -0.3; p.vel.z *= -0.3; }
    p.coll.x = p.pos.x; p.coll.z = p.pos.z;
    p.mesh.position.copy(p.pos); p.mesh.quaternion.copy(p.q);
    if (!p.moved && p.pos.distanceTo(p.home) > 0.9) p.moved = true;
    const still = Math.hypot(p.vel.x, p.vel.y, p.vel.z) < 0.06 && p.w.length() < 0.15;
    p.rest = (grounded || water) && still ? p.rest + dt : 0;
    if (p.rest > 0.6 && !water) { p.sleep = true; p.vel.set(0, 0, 0); p.w.set(0, 0, 0); p.home.copy(p.pos); p.support = null; }
  }
}

const SIGN = [];
{
  const postM2 = toon(0x6e4a31, false), boardM = toon(0xfff1d6, false);
  for (const s of SIGNS) {
    const g = new THREE.Group(), y = groundY(s.x, s.z); g.position.set(s.x, y, s.z); g.rotation.y = Math.atan2(-s.x, -s.z) + (s.x === SIGNS[0].x ? 0.6 : 0); scene.add(g);
    for (const sx of [-0.55, 0.55]) part(new THREE.CylinderGeometry(0.05, 0.06, 1.5, 8), postM2, g, { p: [sx, 0.75, 0], out: OUT_S });
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#fff1d6'; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#6e4a31'; x.lineWidth = 16; x.strokeRect(8, 8, 496, 240);
    x.fillStyle = '#2a2550'; x.font = '900 64px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s.t, 256, 112);
    x.fillStyle = '#ff7a59'; x.fillRect(196, 168, 120, 10);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const bm = toon(0xffffff, false); bm.map = tex;
    part(new THREE.BoxGeometry(1.5, 0.75, 0.06), [boardM, boardM, boardM, boardM, bm, bm], g, { p: [0, 1.35, 0], out: OUT_S });
    COLL.push({ x: s.x, z: s.z, r: 0.35 });
    SIGN.push({ ...s, g });
  }
}

const HIP_Y = 0.5, L1 = 0.2, L2 = 0.18, R = 0.5, ANK = 0.115, HIPX = 0.11;
const actor = new THREE.Group(); scene.add(actor);
const root = joint(actor, [0, HIP_Y, 0]);
const waist = joint(root);
const squash = joint(waist);
part(new THREE.SphereGeometry(0.2, 28, 18), M.shorts, squash, { p: [0, 0.02, 0], s: [1.2, 0.85, 1] });
const spine = joint(squash, [0, 0.04, 0]);
part(new THREE.SphereGeometry(0.24, 32, 20), M.jacket, spine, { p: [0, 0.21, 0], s: [1, 1.15, 0.86] });
part(new THREE.SphereGeometry(0.13, 20, 14), M.shirt, spine, { p: [0, 0.2, 0.135], s: [0.7, 1.25, 0.5], out: null });
const neck = joint(spine, [0, 0.44, 0]);
part(new THREE.CylinderGeometry(0.07, 0.08, 0.1, 14), M.skin, neck, { p: [0, 0.02, 0], out: null });
part(new THREE.TorusGeometry(0.135, 0.055, 12, 28), M.scarf, neck, { r: [Math.PI / 2, 0, 0], s: [1, 1, 0.9] });
const scarfA = joint(neck, [0.07, 0.0, -0.12]);
part(new THREE.CapsuleGeometry(0.045, 0.16, 4, 10), M.scarf, scarfA, { p: [0, -0.1, 0], s: [1.5, 1, 0.55] });
const scarfB = joint(scarfA, [0, -0.2, 0]);
part(new THREE.CapsuleGeometry(0.042, 0.16, 4, 10), M.scarf, scarfB, { p: [0, -0.1, 0], s: [1.5, 1, 0.55] });
const head = joint(neck, [0, 0.47, 0]);
part(new THREE.SphereGeometry(R, 48, 32), M.skin, head, { s: [1, 0.96, 0.97] });
[1, -1].forEach(s => part(new THREE.SphereGeometry(0.08, 14, 10), M.skin, head, { p: [s * 0.49, -0.05, 0], s: [0.5, 1, 0.8], out: OUT_S }));
const hair = joint(head);
part(new THREE.SphereGeometry(R * 1.04, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.6), M.hair, hair, { r: [-0.55, 0, 0] });
const spike = (dir, v, len, rad) => {
  const d = dir.clone().normalize(), vv = v.clone().normalize();
  const m = part(new THREE.ConeGeometry(rad, len, 10), M.hair, hair);
  m.position.copy(d).multiplyScalar(R * 0.98).addScaledVector(vv, len * 0.42);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), vv);
};
for (let i = 0; i < 7; i++) { const a = -0.95 + i * (1.9 / 6); spike(V(Math.sin(a) * 0.8, 0.62, Math.cos(a) * 0.8), V(Math.sin(a) * 0.35, -1, 0.55), 0.3 + (i % 2) * 0.06, 0.1); }
[[0.0, 1, -0.3], [0.5, 0.8, -0.4], [-0.5, 0.8, -0.4], [0.85, 0.35, -0.5], [-0.85, 0.35, -0.5], [0.3, 0.45, -0.9], [-0.3, 0.45, -0.9], [0, 0.0, -1], [0.6, -0.1, -0.8], [-0.6, -0.1, -0.8]].forEach(([x, y, z], i) => { const d = V(x, y, z); spike(d, d.clone().add(V(0, 0.35, -0.45)), 0.42 + (i % 3) * 0.06, 0.15); });
[1, -1].forEach(s => spike(V(s * 0.95, 0.15, 0.25), V(s * 0.35, -1, 0.15), 0.32, 0.09));
const ahoJ = joint(hair, [0.05, R * 1.02, 0.08]);
part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.03, 0.12, 0.02), V(0.1, 0.2, 0.08), V(0.18, 0.2, 0.14)]), 16, 0.022, 8), M.hair, ahoJ, { out: OUT_S });

const FC = document.createElement('canvas'); FC.width = FC.height = 512;
const fcx = FC.getContext('2d');
const faceTex = new THREE.CanvasTexture(FC); faceTex.colorSpace = THREE.SRGBColorSpace; faceTex.anisotropy = 4;
const FW = 1.7, FH = 1.5, FOFF = 0.1;
const faceMesh = new THREE.Mesh(new THREE.SphereGeometry(R * 1.004, 64, 48, Math.PI / 2 - FW / 2, FW, Math.PI / 2 - FH / 2 + FOFF, FH), new THREE.MeshBasicMaterial({ map: faceTex, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
faceMesh.scale.set(1, 0.96, 0.97); head.add(faceMesh);

const arms = [1, -1].map(s => {
  const sh = joint(spine, [s * 0.22, 0.36, 0]);
  part(new THREE.SphereGeometry(0.075, 14, 10), M.jacket, sh, { out: null });
  part(new THREE.CapsuleGeometry(0.065, 0.1, 6, 12), M.jacket, sh, { p: [0, -0.09, 0] });
  const el = joint(sh, [0, -0.18, 0]);
  part(new THREE.CapsuleGeometry(0.06, 0.09, 6, 12), M.jacket, el, { p: [0, -0.07, 0] });
  const wr = joint(el, [0, -0.15, 0]);
  part(new THREE.SphereGeometry(0.072, 16, 12), M.skin, wr, { p: [0, -0.04, 0], s: [1, 1.05, 0.85] });
  return { s, sh, el, wr, base: sh.position.clone() };
});
const legs = [1, -1].map(s => {
  const hip = joint(root, [s * HIPX, -0.02, 0]);
  part(new THREE.CapsuleGeometry(0.07, 0.08, 6, 12), M.skin, hip, { p: [0, -0.09, 0] });
  const kn = joint(hip, [0, -L1, 0]);
  part(new THREE.CapsuleGeometry(0.065, 0.08, 6, 12), M.sock, kn, { p: [0, -0.08, 0] });
  const ft = joint(kn, [0, -L2, 0]);
  part(new THREE.SphereGeometry(0.12, 20, 12), M.shoe, ft, { p: [0, -0.04, 0.05], s: [0.8, 0.6, 1.25] });
  part(new THREE.CylinderGeometry(0.1, 0.105, 0.035, 20), M.sole, ft, { p: [0, -0.095, 0.05], s: [1, 1, 1.45], out: OUT_S });
  return { s, hip, kn, ft };
});

{
  const hair2 = toon(0x3a4184), packM = toon(0xff9f43), packD = toon(0xd9762a), strapM = toon(0x2a2838, false), white = toon(0xffffff, false);
  let si = 0; hair.children.forEach(ch => { if (ch.isMesh && ch.material === M.hair && ch.geometry.type === 'ConeGeometry' && (si++ % 3 === 1)) ch.material = hair2; });
  part(new THREE.TorusGeometry(0.15, 0.055, 10, 22, Math.PI * 1.1), toon(0x2f63d6), spine, { p: [0, 0.42, -0.06], r: [Math.PI / 2 + 0.25, 0, Math.PI * 0.95], s: [1.05, 1, 0.9] });
  part(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 16), toon(0xffc93c, false), spine, { p: [0.065, 0.27, 0.205], r: [Math.PI / 2 - 0.15, 0, 0], out: OUT_S });
  const pack = joint(spine, [0, 0.24, -0.2]);
  part(new THREE.CapsuleGeometry(0.13, 0.12, 6, 14), packM, pack, { p: [0, 0, -0.06], s: [1.25, 1, 0.7] });
  part(new THREE.SphereGeometry(0.15, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), packD, pack, { p: [0, 0.08, -0.06], s: [1.1, 0.7, 0.75], out: OUT_S });
  part(new THREE.BoxGeometry(0.16, 0.1, 0.04), packD, pack, { p: [0, -0.06, -0.17], out: OUT_S });
  for (const s of [-1, 1]) part(new THREE.TorusGeometry(0.1, 0.018, 6, 16, Math.PI), strapM, spine, { p: [s * 0.13, 0.33, -0.02], r: [0, Math.PI / 2, 0.35 * s], s: [1, 1.5, 1], out: null });
  for (const a of arms) part(new THREE.TorusGeometry(0.062, 0.02, 8, 18), white, a.el, { p: [0, -0.14, 0], r: [Math.PI / 2, 0, 0], out: OUT_S });
  for (const l of legs) {
    part(new THREE.SphereGeometry(0.085, 14, 10), white, l.ft, { p: [0, -0.06, 0.15], s: [0.95, 0.55, 0.72], out: OUT_S });
    part(new THREE.TorusGeometry(0.095, 0.012, 6, 20), white, l.ft, { p: [0, -0.04, 0.02], r: [Math.PI / 2, 0, 0], s: [0.85, 1.3, 1], out: null });
  }
}

const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
let blink = 0, clock = 0;

const HAIR = '#2b2d5c', LINE = '#1b1730';
let faceKey = '';
function drawFace(d) {
  const eoL = Math.max(0, d.eo * (1 - blink) * (1 - d.wkL)), eoR = Math.max(0, d.eo * (1 - blink) * (1 - d.wkR));
  const lx = mouse.sx * (1 - d.lkW) * d.crW + d.lkX * d.lkW, ly = mouse.sy * (1 - d.lkW) * d.crW + d.lkY * d.lkW;
  const key = [eoL, eoR, d.wkL, d.wkR, d.hap, d.det, d.swl, d.spk, d.pu, lx, ly, d.bL, d.bR, d.bt, d.mo, d.sm, d.mw, d.mwv, d.bl, d.tr, Math.floor(clock * 10) * (d.spk > 0.3 || d.tr > 0.1 || d.swl > 0.5 ? 1 : 0)].map(v => Math.round(v * 40)).join(',');
  if (key === faceKey) return;
  faceKey = key;
  const g = fcx;
  g.clearRect(0, 0, 512, 512);
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (d.bl > 0.02) {
    for (const s of [-1, 1]) {
      const cx = 256 + s * 128, cy = 318;
      g.fillStyle = `rgba(255,120,150,${0.45 * Math.min(1, d.bl)})`; g.beginPath(); g.ellipse(cx, cy, 44, 20, 0, 0, TAU); g.fill();
      if (d.bl > 0.45) { g.strokeStyle = `rgba(230,70,110,${(d.bl - 0.45) * 1.4})`; g.lineWidth = 4; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(cx + k * 18 - 7, cy + 10); g.lineTo(cx + k * 18 + 7, cy - 10); g.stroke(); } }
    }
  }
  for (const s of [-1, 1]) {
    const cx = 256 + s * 92, cy = 246, open = s < 0 ? eoL : eoR, wk = s < 0 ? d.wkL : d.wkR;
    eye(g, cx, cy, s, open, wk, d, lx, ly);
    const raise = s < 0 ? d.bL : d.bR;
    const by = cy - 82 - raise * 16;
    g.strokeStyle = HAIR; g.lineWidth = 9;
    g.beginPath(); g.moveTo(cx - s * 34, by - d.bt * 14 + (d.det > 0.5 ? 10 : 0) * 0); g.quadraticCurveTo(cx, by - 8 - d.bt * 4, cx + s * 36, by + d.bt * 8); g.stroke();
  }
  mouthDraw(g, d);
  if (d.tr > 0.02) {
    g.fillStyle = `rgba(110,190,255,${0.85 * Math.min(1, d.tr)})`;
    for (const s of [-1, 1]) {
      const cx = 256 + s * 92;
      g.beginPath(); g.moveTo(cx - 24, 262);
      for (let y = 262; y <= 512; y += 16) g.lineTo(cx - 24 + Math.sin(y * 0.08 + clock * 14) * 5, y);
      for (let y = 512; y >= 262; y -= 16) g.lineTo(cx + 24 + Math.sin(y * 0.08 + clock * 14 + 1) * 5, y);
      g.closePath(); g.fill();
    }
  }
  faceTex.needsUpdate = true;
}
function eye(g, cx, cy, s, open, wk, d, lx, ly) {
  const W = 46, H = 60;
  g.strokeStyle = LINE; g.fillStyle = LINE;
  if (d.swl > 0.5) {
    g.lineWidth = 6; g.beginPath();
    for (let a = 0; a < TAU * 3; a += 0.15) { const r = a * 4.2; const ang = a * s + clock * 6 * s; const x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r * 1.15; a === 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
    g.stroke(); return;
  }
  if (d.hap > 0.5 || (wk > 0.5 && open < 0.2)) {
    g.lineWidth = 11; g.beginPath(); g.moveTo(cx - W * 0.85, cy + 14); g.quadraticCurveTo(cx, cy - 34, cx + W * 0.85, cy + 14); g.stroke(); return;
  }
  if (open < 0.14) {
    g.lineWidth = 9; g.beginPath(); g.moveTo(cx - W * 0.9, cy + 4); g.quadraticCurveTo(cx, cy + 18, cx + W * 0.9, cy + 4); g.stroke();
    if (d.tr > 0.1) { g.lineWidth = 5; g.beginPath(); g.moveTo(cx - W * 0.9, cy - 2); g.lineTo(cx - W * 1.05, cy - 12); g.stroke(); }
    return;
  }
  const eh = H * Math.min(1.25, open);
  const ix = cx + lx * 12, iy = cy + ly * -10 + 6;
  g.save();
  g.beginPath(); g.ellipse(cx, cy, W, eh, 0, 0, TAU); g.clip();
  g.fillStyle = '#ffffff'; g.fillRect(cx - W - 2, cy - eh - 2, W * 2 + 4, eh * 2 + 4);
  const ig = g.createLinearGradient(0, iy - H * 0.9, 0, iy + H * 0.9);
  ig.addColorStop(0, '#16205a'); ig.addColorStop(0.45, '#3566d6'); ig.addColorStop(1, '#9fe0ff');
  g.fillStyle = ig; g.beginPath(); g.ellipse(ix, iy, W * 0.8, H * 0.9, 0, 0, TAU); g.fill();
  g.fillStyle = '#0b1030'; g.beginPath(); g.ellipse(ix, iy - 4, W * 0.36 * d.pu, H * 0.44 * d.pu, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(11,16,48,0.5)'; g.lineWidth = 3; g.beginPath(); g.ellipse(ix, iy, W * 0.8, H * 0.9, 0, 0, TAU); g.stroke();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.ellipse(ix - W * 0.3, iy - H * 0.36, 13 + d.spk * 3, 17 + d.spk * 3, -0.3, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(ix + W * 0.3, iy + H * 0.34, 6 + d.spk * 2, 7 + d.spk * 2, 0, 0, TAU); g.fill();
  if (d.spk > 0.3) { star(g, ix + W * 0.28, iy - H * 0.12, 9 * d.spk + Math.sin(clock * 12) * 2, '#ffffff'); star(g, ix - W * 0.15, iy + H * 0.3, 6 * d.spk, '#ffffff'); }
  if (d.det > 0.02) {
    g.fillStyle = '#ffdcc2';
    const inner = cx - s * W, outer = cx + s * W;
    g.beginPath(); g.moveTo(inner - s * 10, cy - eh - 10); g.lineTo(inner - s * 10, cy - eh * (1 - 0.75 * d.det)); g.lineTo(outer + s * 10, cy - eh * (1 - 0.2 * d.det)); g.lineTo(outer + s * 10, cy - eh - 10); g.closePath(); g.fill();
  }
  g.restore();
  g.strokeStyle = LINE; g.fillStyle = LINE;
  if (d.det > 0.02) {
    g.lineWidth = 11; g.beginPath(); g.moveTo(cx - s * W * 1.02, cy - eh * (1 - 0.75 * d.det)); g.lineTo(cx + s * W * 1.08, cy - eh * (1 - 0.2 * d.det) - 4); g.stroke();
  } else {
    g.lineWidth = 11; g.beginPath(); g.ellipse(cx, cy, W + 2, eh + 2, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    g.beginPath(); g.moveTo(cx + s * W * 0.95, cy - eh * 0.45); g.lineTo(cx + s * (W + 16), cy - eh * 0.72); g.lineTo(cx + s * W * 0.7, cy - eh * 0.8); g.closePath(); g.fill();
  }
  g.lineWidth = 3.5; g.globalAlpha = 0.7; g.beginPath(); g.ellipse(cx, cy, W, eh, 0, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); g.globalAlpha = 1;
}
function mouthDraw(g, d) {
  const cx = 256, cy = 372, w = 24 * d.mw + d.mo * 10;
  g.strokeStyle = LINE; g.lineWidth = 6;
  if (d.mwv > 0.5) { g.beginPath(); for (let x = -w; x <= w; x += 3) { const y = Math.sin(x * 0.35) * 4; x === -w ? g.moveTo(cx + x, cy + y) : g.lineTo(cx + x, cy + y); } g.stroke(); return; }
  if (d.mo < 0.07) { g.beginPath(); g.moveTo(cx - w, cy - d.sm * 7); g.quadraticCurveTo(cx, cy + d.sm * 14, cx + w, cy - d.sm * 7); g.stroke(); return; }
  const top = cy - 4 - d.sm * 4, depth = 14 + d.mo * 70, cornerY = top - d.sm * 6;
  g.fillStyle = '#7a1f2d';
  g.beginPath(); g.moveTo(cx - w, cornerY); g.quadraticCurveTo(cx, top + d.sm * 6 - (d.sm < 0 ? 10 : 0), cx + w, cornerY);
  g.quadraticCurveTo(cx + w * 0.9, top + depth, cx, top + depth); g.quadraticCurveTo(cx - w * 0.9, top + depth, cx - w, cornerY); g.closePath(); g.fill();
  g.save(); g.clip();
  if (d.mo > 0.25) { g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(cx, top + depth, w * 0.6, depth * 0.38, 0, 0, TAU); g.fill(); }
  if (d.sm > 0.4 && d.mo > 0.2) { g.fillStyle = '#ffffff'; g.fillRect(cx - w, cornerY - 4, w * 2, 7); }
  g.restore();
  g.lineWidth = 5; g.stroke();
}
function star(g, x, y, r, col) {
  g.fillStyle = col; g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2; const rr = i % 2 ? r * 0.32 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.closePath(); g.fill();
}


const SIDE = ['sh', 'aU', 'aF', 'aT', 'el', 'elZ', 'ha'];
const DEF = { lnX: 0, lnZ: 0, sq: 0, spX: 0, spY: 0, spZ: 0, hX: 0, hY: 0, hZ: 0, tY: 0, eo: 1, wkL: 0, wkR: 0, hap: 0, det: 0, swl: 0, spk: 0, pu: 1, lkX: 0, lkY: 0, lkW: 0, crW: 0, bL: 0, bR: 0, bt: 0, mo: 0, sm: 0.35, mw: 1, mwv: 0, bl: 0.3, tr: 0 };
for (const f of SIDE) for (const x of 'LR') DEF[f + x] = f === 'aU' ? 0.14 : f === 'el' ? 0.25 : 0;
const FIELDS = Object.keys(DEF);
const GROUP = f => {
  if (/^(eo|wkL|wkR|hap|det|swl|spk|pu|lkX|lkY|lkW|crW|bL|bR|bt|mo|sm|mw|mwv|bl|tr)$/.test(f)) return 'face';
  if (/^(lnX|lnZ|sq|spX|spY|spZ|tY)$/.test(f)) return 'body';
  if (/^(hX|hY|hZ)$/.test(f)) return 'head';
  const b = f.slice(0, -1);
  return /^(sh|aU|aF|aT)$/.test(b) ? 'arm' : 'fore';
};
const SPR = { body: [260, 0.7], head: [170, 0.6], arm: [380, 0.62], fore: [300, 0.58], face: [600, 0.9] };
const springs = FIELDS.map(f => { const [k, z] = SPR[GROUP(f)]; return { f, k, c: 2 * z * Math.sqrt(k), x: DEF[f], v: 0 }; });
const D = { ...DEF }, T = { ...DEF };

const START = { x: 0, z: 0.2, yaw: Math.PI };
const loco = { pos: V(START.x, 0, START.z), yaw: START.yaw, v: 0, yr: 0, ph: 0, moving: false, yawErr: 0, accel: 0, mv: 0, run: 0, y: 0, vy: 0, vel: V(0, 0, 0), state: 'ground', slope: 0, peak: 0, jumped: false, cut: false, airT: 0 };
loco.y = groundY(loco.pos.x, loco.pos.z);
const feet = legs.map(l => ({ s: l.s, pos: V(0, 0, 0), st: 0, t: 0, dur: 0.3, from: V(0, 0, 0), lift: 0.08, pf: 0 }));
const tmpA = V(0, 0, 0), tmpB = V(0, 0, 0), fwd = V(0, 0, 1);
let stanceW = 1, onLogK = 0, holding = false, pickT = 0, kickT = 0, kickCD = 0, dizzyT = 0, teeterT = 0, landT = 0, landHeavy = 0, idleT = 0, yawnK = 0, sitK = 0, splashT = 0, crouchT = 0, settleCD = 0, safeT = 0;
let skidT = 0, jumpBuf = 0, coyoteT = 0, jumpHeld = false, actReq = false, holdBall = false, throwT = 0, benchT = 0, benchK = 0, sparkT = 0, sparksGot = 0;
let timeT = 0, autoTime = true, nightK = 0;
const lanternRest = benchLantern.clone(); let lanternOnBench = true;
const benchSeat = V(0, 0, 0), benchFrom = V(0, 0, 0); let benchFromYaw = 0;
const lastSafe = V(START.x, 0, START.z); let lastSafeYaw = START.yaw;
const hipG = (s, out) => { const c = Math.cos(loco.yaw), sn = Math.sin(loco.yaw); const x = loco.pos.x + c * HIPX * stanceW * s, z = loco.pos.z - sn * HIPX * stanceW * s; return out.set(x, groundY(x, z) + ANK, z); };
const plantFeet = () => { for (const f of feet) { hipG(f.s, f.pos); f.st = 0; f.t = 0; } };
fwd.set(Math.sin(loco.yaw), 0, Math.cos(loco.yaw)); plantFeet();
const sqS = springs.find(s => s.f === 'sq');
const tasks = { lantern: false, lookout: false, stream: false, ball: false, sparks: false, kart: false, ramp: false, crates: false, beach: false };

const keys = {}; let jumpReq = false, dbgIn = null, dbgHold = 0, btnHold = false, kartReq = false, boostBtn = false, swimT = 0;
const joy = { x: 0, z: 0, on: false };
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === ' ' && !keys[k]) jumpReq = true;
  if (k === 'e' && !keys[k]) actReq = true;
  if (k === 'f' && !keys[k]) kartReq = true;
  keys[k] = true;
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
const I = { x: 0, z: 0, mag: 0, walk: false };
function readInput() {
  let ix = 0, iz = 0;
  if (keys.w || keys.arrowup) iz += 1; if (keys.s || keys.arrowdown) iz -= 1;
  if (keys.a || keys.arrowleft) ix -= 1; if (keys.d || keys.arrowright) ix += 1;
  let mag = Math.hypot(ix, iz); if (mag > 1) { ix /= mag; iz /= mag; mag = 1; }
  let walk = !!keys.shift;
  if (joy.on) { ix = joy.x; iz = joy.z; mag = Math.min(1, Math.hypot(ix, iz)); walk = mag < 0.6; }
  if (dbgIn) { ix = dbgIn.x; iz = dbgIn.z; mag = Math.min(1, Math.hypot(ix, iz)); walk = !!dbgIn.walk; }
  const fx = -Math.sin(camYawS), fz = -Math.cos(camYawS);
  I.x = fx * iz - fz * ix; I.z = fz * iz + fx * ix; I.mag = mag; I.walk = walk;
  jumpHeld = !!keys[' '] || btnHold || dbgHold > 0;
  if (loco.state === 'kart') { I.x = I.z = 0; I.mag = 0; }
}

function tryMove(dx, dz) {
  const nx = loco.pos.x + dx, nz = loco.pos.z + dz, L = Math.hypot(dx, dz) || 1e-6;
  const ax = nx + dx / L * 0.16, az = nz + dz / L * 0.16;
  if (Math.hypot(nx, nz) > WB && Math.hypot(nx, nz) > Math.hypot(loco.pos.x, loco.pos.z)) return 'wall';
  const g0 = groundY(loco.pos.x, loco.pos.z), ga = groundY(ax, az);
  if (ga - g0 > 0.24) return 'wall';
  if (loco.state === 'ground' && loco.v < 1.25 && g0 - ga > 0.9 && !isWater(ax, az)) return 'edge';
  for (const c of COLL) { const d1 = Math.hypot(nx - c.x, nz - c.z); if (d1 < c.r + 0.26 && d1 < Math.hypot(loco.pos.x - c.x, loco.pos.z - c.z)) { if (c.prop) { if (c.prop.pos.y - c.prop.hy > loco.y + 0.6) continue; pushProp(c.prop, dx / L, dz / L); return 'wall'; } return c.tree ? 'tree' : 'wall'; } }
  loco.pos.x = nx; loco.pos.z = nz; return 'ok';
}
function moveGround(dt) {
  if (loco.v < 1e-4) return;
  const dx = fwd.x * loco.v * dt, dz = fwd.z * loco.v * dt;
  const r = tryMove(dx, dz);
  if (r === 'ok') return;
  if (r === 'tree' && loco.v > 2.0) {
    dizzyT = 1.8; loco.v = 0; loco.pos.addScaledVector(fwd, -0.1); SND.thud(0.5);
    burst(tmpA.copy(loco.pos).add(V(fwd.x * 0.3, loco.y + 1.5, fwd.z * 0.3)), 0xffe14d, 10, 1.2, 1.5, 0.4); toast('Bonk!'); return;
  }
  if (r === 'edge' && loco.v > 0.45 && teeterT <= 0) teeterT = 0.9;
  const full = Math.hypot(dx, dz), ax = (x, z) => Math.hypot(x, z) > 0.35 * full && tryMove(x, z) === 'ok';
  const ok = Math.abs(dx) > Math.abs(dz) ? (ax(dx, 0) || ax(0, dz)) : (ax(0, dz) || ax(dx, 0));
  if (!ok) loco.v = 0; else loco.v *= 0.97;
}
function pushProp(p, ux, uz) { if (p.kind === 'cone') { hitProp(p, ux * 1.2, uz * 1.2, 0.8, 5); return; } wakeProp(p); p.vel.x += (ux * 1.4 - p.vel.x) * 0.25; p.vel.z += (uz * 1.4 - p.vel.z) * 0.25; }
const dust = (n, spd) => { for (const f of feet) if (f.st === 0) burst(tmpA.set(f.pos.x, f.pos.y - ANK + 0.04, f.pos.z), 0xd8c4a0, n, spd, 0.7, 0.5); };

function steerGround(dt) {
  let heading = loco.yaw, vd = 0;
  const locked = dizzyT > 0 || (landHeavy && landT > 0) || sitK > 0.25 || teeterT > 0 || throwT > 0.15;
  if (!locked && I.mag > 0.12) { heading = Math.atan2(I.x, I.z); vd = I.walk ? 0.9 : lerp(0.7, 3.0, clamp((I.mag - 0.12) / 0.75)); }
  if (loco.state === 'swim') vd = Math.min(vd, I.walk ? 0.55 : 1.15);
  else if (isWater(loco.pos.x, loco.pos.z)) vd *= 0.6;
  if (onLogK > 0.5) vd = Math.min(vd, 0.72);
  if (holdBall) vd = Math.min(vd, 2.2);
  vd *= 1 - 0.3 * clamp(loco.slope, 0, 1);
  const e = wrapA(heading - loco.yaw);
  loco.yawErr = e;
  if (loco.v > 2.0 && Math.abs(e) > 2.0 && skidT <= 0 && !locked && onLogK < 0.1) { skidT = 0.34; dust(6, 1.2); }
  let vT = vd * (1 - sstep(0.7, 1.25, Math.abs(e)));
  if (Math.abs(e) > 1.1 && loco.v < 0.3) vT = 0;
  if (skidT > 0) { vT = 0; if (Math.random() < dt * 30) dust(1, 0.8); }
  const dv = clamp(vT - loco.v, (skidT > 0 ? -8.5 : -4.5) * dt, 3.4 * dt);
  loco.accel = dt > 0 ? dv / dt : 0;
  loco.v += dv;
  const mr = lerp(5.4, 3.6, loco.run) * (skidT > 0 ? 1.5 : 1);
  const yrT = clamp(e * 7, -mr, mr) * (Math.abs(e) < 0.02 && loco.v < 0.05 ? 0 : 1);
  loco.yr += (yrT - loco.yr) * (1 - Math.pow(0.0005, dt));
  loco.yaw += loco.yr * dt;
  fwd.set(Math.sin(loco.yaw), 0, Math.cos(loco.yaw));
  if (onLogK > 0.3 && Math.abs(loco.pos.x - LOG.x) < 0.3) loco.pos.x += (LOG.x - loco.pos.x) * (1 - Math.pow(0.02, dt));
  moveGround(dt);
}
function startAir(vy, sp, jumped) {
  loco.state = 'air'; loco.vy = vy; loco.peak = loco.y; loco.jumped = jumped; loco.cut = false; loco.airT = 0;
  loco.vel.set(fwd.x * sp, 0, fwd.z * sp);
  for (const f of feet) f.st = 2;
  sitK = 0; idleT = 0; skidT = 0;
}
function doJump() { jumpBuf = 0; coyoteT = 0; loco.state = 'crouch'; crouchT = 0.1; idleT = 0; }
function stepGround(dt) {
  steerGround(dt);
  const gc = groundY(loco.pos.x, loco.pos.z);
  coyoteT = 0.12;
  if (loco.state === 'ground' && (loco.y - gc > 0.28 || (loco.v > 0.2 && gc - groundY(loco.pos.x + fwd.x * 0.2, loco.pos.z + fwd.z * 0.2) > 0.24))) { startAir(0.4, Math.max(loco.v, 0.7), false); return; }
  if (loco.state === 'ground' && isWater(loco.pos.x, loco.pos.z) && gc < -0.87) { enterSwim(); return; }
  if (jumpBuf > 0 && loco.state === 'ground' && dizzyT <= 0 && !(landHeavy && landT > 0) && sitK < 0.3 && throwT <= 0) doJump();
  if (loco.state === 'crouch') {
    crouchT -= dt;
    if (crouchT <= 0) { startAir(4.5, Math.max(loco.v * 1.05, I.mag > 0.2 ? 0.9 : 0), true); sqS.v -= 3.5; SND.jump(); return; }
  }
  let fa = 0, fn = 0; for (const f of feet) if (f.st === 0) { fa += f.pos.y - ANK; fn++; }
  const tgt = fn ? (gc + fa / fn) * 0.5 : gc;
  loco.y += (tgt - loco.y) * (1 - Math.pow(1e-5, dt));
  const sl = (groundY(loco.pos.x + fwd.x * 0.3, loco.pos.z + fwd.z * 0.3) - groundY(loco.pos.x - fwd.x * 0.3, loco.pos.z - fwd.z * 0.3)) / 0.6;
  loco.slope += (sl - loco.slope) * (1 - Math.pow(0.01, dt));
  safeT += dt;
  if (loco.state === 'ground' && landT <= 0 && onLogK < 0.1 && safeT > 0.3) { lastSafe.copy(loco.pos); lastSafeYaw = loco.yaw; safeT = 0; }
}
function stepAir(dt) {
  loco.airT += dt; coyoteT -= dt;
  if (jumpBuf > 0 && coyoteT > 0 && !loco.jumped) { loco.vy = 4.5; loco.jumped = true; loco.cut = false; jumpBuf = 0; coyoteT = 0; loco.peak = loco.y; sqS.v -= 3; }
  if (loco.jumped && !loco.cut && loco.vy > 1.0 && !jumpHeld) { loco.vy *= 0.5; loco.cut = true; }
  const ac = 2.6 * dt;
  if (I.mag > 0.12) { loco.vel.x += I.x * ac; loco.vel.z += I.z * ac; }
  let hs = Math.hypot(loco.vel.x, loco.vel.z);
  if (hs > 3.3) { loco.vel.x *= 3.3 / hs; loco.vel.z *= 3.3 / hs; hs = 3.3; }
  loco.vy -= 13 * dt;
  const nx = loco.pos.x + loco.vel.x * dt, nz = loco.pos.z + loco.vel.z * dt;
  let blocked = groundY(nx, nz) > loco.y + 0.06 || (Math.hypot(nx, nz) > WB && Math.hypot(nx, nz) > Math.hypot(loco.pos.x, loco.pos.z));
  for (const c of COLL) if (Math.hypot(nx - c.x, nz - c.z) < c.r + 0.24 && Math.hypot(nx - c.x, nz - c.z) < Math.hypot(loco.pos.x - c.x, loco.pos.z - c.z)) blocked = true;
  if (blocked) { loco.vel.x *= -0.15; loco.vel.z *= -0.15; } else { loco.pos.x = nx; loco.pos.z = nz; }
  loco.y += loco.vy * dt; loco.peak = Math.max(loco.peak, loco.y);
  if (hs > 0.3) { const e = wrapA(Math.atan2(loco.vel.x, loco.vel.z) - loco.yaw); loco.yaw += clamp(e, -6 * dt, 6 * dt); }
  loco.yr *= Math.pow(0.01, dt); loco.v = hs; loco.yawErr = 0;
  fwd.set(Math.sin(loco.yaw), 0, Math.cos(loco.yaw));
  const g = groundY(loco.pos.x, loco.pos.z);
  if (loco.y <= g && loco.vy < 0) {
    if (isWater(loco.pos.x, loco.pos.z)) {
      const big = loco.peak - Math.max(g, -0.08) > 0.6;
      burst(tmpA.set(loco.pos.x, -0.05, loco.pos.z), 0xcfeeff, big ? 34 : 14, big ? 2.2 : 1.3, big ? 3.2 : 2); if (big) burst(tmpA, 0x6fc3f0, 20, 1.4, 2.4);
      ripple(loco.pos.x, -0.07, loco.pos.z, 1.2); ripple(loco.pos.x, -0.07, loco.pos.z, 0.7); SND.splash(big ? 1 : 0.5);
      if (g < -0.87) { if (holdBall) { holdBall = false; ball.vel.set(fwd.x, 1.5, fwd.z); } if (big) toast('Splash!'); enterSwim(); return; }
    }
    const fall = loco.peak - g;
    loco.y = g; loco.state = 'ground'; loco.vy = 0;
    landHeavy = fall > 1.0 ? 1 : 0; landT = landHeavy ? 0.6 : 0.16; SND.land(0.4 + fall * 0.5);
    loco.v = hs * (landHeavy ? 0.1 : 0.85);
    sqS.v += landHeavy ? 7 : 2 + fall * 2;
    if (fall > 0.3) burst(tmpA.set(loco.pos.x, g + 0.05, loco.pos.z), 0xd8c09a, landHeavy ? 22 : 9, landHeavy ? 1.8 : 1.0, 1.0, 0.6);
    plantFeet(); settleCD = 0.15;
  }
}
function enterSwim() {
  loco.state = 'swim'; loco.vy = 0; loco.v = Math.min(loco.v, 1.0); swimT = 0; for (const f of feet) f.st = 2;
  if (holdBall) { holdBall = false; ball.vel.set(fwd.x, 1.5, fwd.z); }
}
function stepSwim(dt) {
  swimT += dt;
  steerGround(dt);
  loco.y += (-0.85 + Math.sin(clock * 3.1) * 0.025 - loco.y) * (1 - Math.pow(0.02, dt));
  if (Math.hypot(loco.pos.x - LAKE.x, loco.pos.z - LAKE.z) > LAKE.r + 1) loco.pos.x += 0.3 * dt;
  if (swimT % 0.75 < dt) { ripple(loco.pos.x, -0.07, loco.pos.z, 0.7 + loco.v * 0.3); if (loco.v > 0.3) SND.splash(0.18); }
  if (Math.random() < dt * (2 + loco.v * 6)) burst(tmpA.set(loco.pos.x + fwd.x * 0.35 + (Math.random() - 0.5) * 0.5, -0.05, loco.pos.z + fwd.z * 0.35 + (Math.random() - 0.5) * 0.5), 0xd6f2ff, 2, 0.5, 1.0, 0.8);
  const g = groundY(loco.pos.x, loco.pos.z);
  if (g > -0.83) { loco.state = 'ground'; loco.y = g; plantFeet(); return; }
  if (jumpBuf > 0) { jumpBuf = 0; startAir(4.0, Math.max(loco.v, 0.9), true); loco.y = -0.6; SND.splash(0.4); burst(tmpA.set(loco.pos.x, -0.05, loco.pos.z), 0xcfeeff, 14, 1.4, 2.2); }
  safeT = 0;
}
function respawn(p, yaw) {
  loco.pos.copy(p); loco.yaw = yaw; loco.y = groundY(p.x, p.z); loco.v = 0; loco.yr = 0; loco.vy = 0; loco.state = 'ground';
  fwd.set(Math.sin(yaw), 0, Math.cos(yaw)); plantFeet();
  burst(tmpA.set(p.x, loco.y + 0.6, p.z), 0xffffff, 18, 1.4, 1.2, 0.3); sqS.v -= 4;
}
function stepSplash(dt) {
  splashT -= dt;
  loco.y += (-0.46 - loco.y) * (1 - Math.pow(0.003, dt));
  loco.pos.addScaledVector(loco.vel, dt * 0.25); loco.vel.multiplyScalar(Math.pow(0.05, dt));
  loco.v = 0;
  if (Math.random() < dt * 6) burst(tmpA.set(loco.pos.x + (Math.random() - 0.5) * 0.4, -0.06, loco.pos.z + (Math.random() - 0.5) * 0.4), 0xcfeeff, 3, 0.6, 1.2);
  if (Math.random() < dt * 2.5) ripple(loco.pos.x, -0.07, loco.pos.z, 0.6);
  if (splashT <= 0) respawn(lastSafe, lastSafeYaw);
}
function enterBench() {
  const lx = clamp(bench.worldToLocal(tmpA.copy(loco.pos)).x, -0.35, 0.35);
  benchSeat.copy(bench.localToWorld(V(lx, 0, 0.1))); benchFrom.copy(loco.pos); benchFromYaw = loco.yaw;
  loco.state = 'bench'; benchT = 0; loco.v = 0; idleT = 0; sitK = 0;
}
function exitBench() {
  const off = tmpA.set(Math.sin(BENCH.yaw), 0, Math.cos(BENCH.yaw));
  loco.pos.copy(benchSeat).addScaledVector(off, 0.6); loco.yaw = BENCH.yaw; loco.y = groundY(loco.pos.x, loco.pos.z);
  loco.state = 'ground'; benchK = 0; fwd.set(Math.sin(loco.yaw), 0, Math.cos(loco.yaw)); plantFeet(); sqS.v -= 2;
}
function stepBench(dt) {
  benchT += dt;
  const k = sstep(0, 0.45, benchT);
  benchK = k;
  loco.pos.lerpVectors(benchFrom, benchSeat, k);
  loco.yaw = benchFromYaw + wrapA(BENCH.yaw - benchFromYaw) * k;
  loco.y = lerp(groundY(benchFrom.x, benchFrom.z), BENCH.y, k);
  loco.v = 0; loco.yr = 0; loco.mv = 0; loco.run = 0;
  fwd.set(Math.sin(loco.yaw), 0, Math.cos(loco.yaw));
  if (benchT > 0.5 && (I.mag > 0.3 || jumpBuf > 0)) { jumpBuf = 0; exitBench(); }
}

const surfAt = (x, z) => { if (isWater(x, z)) return 'water'; const st = solidTop(x, z); if (st > -Infinity) { if (Math.abs(x - LOG.x) < 0.3 || Math.hypot(x - BR.x, z - BR.z) < BR.L / 2 + 0.3 || Math.hypot(x - RAMP.x, z - RAMP.z) < RAMP.L + 0.5) return 'wood'; return 'stone'; } if (Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + 7 || pathD(x, z) < 0.75 || roadD(x, z) < ROAD.hw) return 'sand'; return 'grass'; };
function landing(f, moving, duty, cycleT, out) {
  hipG(f.s, out);
  if (moving) { const rem = (1 - f.t) * f.dur; out.addScaledVector(fwd, loco.v * (rem + duty * cycleT * 0.5)); }
  out.y = groundY(out.x, out.z) + ANK;
  return out;
}
function startSwing(f, dur, lift) { f.st = 1; f.t = 0; f.dur = dur; f.lift = lift; f.from.copy(f.pos); }
const eio = u => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
function swimFeet(dt) {
  const c = Math.cos(loco.yaw), sn = Math.sin(loco.yaw);
  feet.forEach((f, i) => {
    const k = Math.sin(clock * (loco.v > 0.2 ? 9 : 4) + i * Math.PI) * 0.07;
    const lx = f.s * HIPX, ly = HIP_Y - 0.3 + k, lz = -0.22;
    tmpA.set(loco.pos.x + lx * c + lz * sn, loco.y + ly, loco.pos.z - lx * sn + lz * c);
    f.st = 2; f.pos.lerp(tmpA, 1 - Math.pow(1e-5, dt));
  });
  loco.mv = 0; loco.run = 0;
  return HIP_Y;
}
function kartFeet(dt) {
  if (kartK < 1) return airFeet(dt);
  feet.forEach(f => { tmpA.set(f.s * 0.13, 0.3, 0.22).applyQuaternion(KART.q).add(V(loco.pos.x, loco.y, loco.pos.z)); f.st = 2; f.pos.copy(tmpA); });
  loco.mv = 0; loco.run = 0;
  return 0.62;
}
function airFeet(dt) {
  const c = Math.cos(loco.yaw), sn = Math.sin(loco.yaw), rising = loco.vy > 0.5, spl = loco.state === 'splash';
  feet.forEach((f, i) => {
    const lx = f.s * HIPX; let ly, lz;
    if (spl) { ly = HIP_Y - 0.33; lz = Math.sin(clock * 13 + i * Math.PI) * 0.1; }
    else if (rising && loco.v > 1.8) { ly = i === 0 ? HIP_Y - 0.19 : HIP_Y - 0.27; lz = i === 0 ? 0.23 : -0.26; }
    else if (rising) { ly = i === 0 ? HIP_Y - 0.2 : HIP_Y - 0.31; lz = i === 0 ? 0.15 : -0.12; }
    else if (loco.v > 1.8) { ly = i === 0 ? HIP_Y - 0.26 : HIP_Y - 0.3; lz = i === 0 ? 0.2 : -0.16; }
    else { ly = HIP_Y - 0.35; lz = i === 0 ? 0.08 : -0.03; }
    tmpA.set(loco.pos.x + lx * c + lz * sn, loco.y + ly, loco.pos.z - lx * sn + lz * c);
    f.st = 2; f.pos.lerp(tmpA, 1 - Math.pow(1e-6, dt));
  });
  loco.mv = 0; loco.run = 0;
  return HIP_Y;
}
function benchFeet(dt) {
  const c = Math.cos(loco.yaw), sn = Math.sin(loco.yaw), ry = lerp(HIP_Y, 0.62, benchK);
  feet.forEach((f, i) => {
    const sw = Math.sin(clock * 3.2 + i * Math.PI) * 0.09 * sstep(1.2, 2, benchT);
    const lx = f.s * 0.12, ly = lerp(ANK, ry - 0.33, benchK), lz = lerp(0, 0.17 + sw, benchK);
    tmpA.set(loco.pos.x + lx * c + lz * sn, loco.y + ly, loco.pos.z - lx * sn + lz * c);
    f.st = 2; f.pos.lerp(tmpA, 1 - Math.pow(1e-5, dt));
  });
  return ry;
}
function gait(dt) {
  if (loco.state === 'air' || loco.state === 'splash') return airFeet(dt);
  if (loco.state === 'bench') return benchFeet(dt);
  if (loco.state === 'swim') return swimFeet(dt);
  if (loco.state === 'kart') return kartFeet(dt);
  const v = loco.v;
  loco.mv = sstep(0.06, 0.35, v); loco.run = sstep(1.0, 2.2, v);
  const SL = lerp(0.62, 1.12, loco.run) * lerp(1, 0.72, onLogK) * (1 - 0.25 * clamp(loco.slope, 0, 1)), duty = lerp(0.6, 0.34, loco.run);
  const moving = v > 0.1 && skidT <= 0;
  if (moving && !loco.moving) {
    const a0 = tmpA.copy(feet[0].pos).sub(loco.pos).dot(fwd), a1 = tmpB.copy(feet[1].pos).sub(loco.pos).dot(fwd);
    const behind = a0 < a1 ? 0 : 1;
    loco.ph = ((duty - 0.03 - behind * 0.5) % 1 + 1) % 1;
    feet.forEach((f, i) => { f.pf = (loco.ph + i * 0.5) % 1; });
  }
  loco.moving = moving;
  if (moving) loco.ph = (loco.ph + v * dt / SL) % 1;
  const cycleT = SL / Math.max(v, 0.1);
  settleCD -= dt;
  if (skidT > 0) for (const f of feet) if (f.st === 0) { hipG(f.s, tmpA); f.pos.lerp(tmpA, 1 - Math.pow(0.02, dt)); }
  if (!moving && skidT <= 0 && settleCD <= 0 && sitK < 0.01 && feet.every(f => f.st === 0)) {
    let pick = -1, pd = 0.05;
    feet.forEach((f, i) => { const d = f.pos.distanceTo(hipG(f.s, tmpA)); if (d > pd) { pd = d; pick = i; } });
    if (pick >= 0) startSwing(feet[pick], 0.24, 0.06);
  }
  feet.forEach((f, i) => {
    const fp = (loco.ph + i * 0.5) % 1;
    if (f.st === 2) { hipG(f.s, f.pos); f.st = 0; f.stT = 0; }
    if (f.st === 0) f.stT = (f.stT || 0) + dt;
    if (f.st === 0 && moving) {
      const crossed = f.pf <= fp ? (f.pf < duty && fp >= duty) : (f.pf < duty || fp >= duty);
      const other = feet[1 - i], late = fp >= duty && fp < duty + 0.25 && f.stT > 0.08 && other.st === 0;
      hipG(f.s, tmpB); const over = Math.hypot(f.pos.x - tmpB.x, f.pos.z - tmpB.z) > 0.3 && f.stT > 0.06 && other.st === 0;
      if (crossed || late || over) startSwing(f, clamp((1 - duty) * cycleT, 0.11, 0.45), lerp(0.07, 0.16, loco.run));
    }
    if (f.st === 1) {
      f.t = Math.min(1, f.t + dt / f.dur);
      const tg = landing(f, moving, duty, cycleT, tmpA), u = eio(f.t);
      f.pos.x = lerp(f.from.x, tg.x, u); f.pos.z = lerp(f.from.z, tg.z, u);
      f.pos.y = lerp(f.from.y, tg.y, u) + Math.sin(Math.PI * f.t) * (f.lift + Math.max(0, tg.y - f.from.y) * 0.7);
      f.pos.y = Math.max(f.pos.y, groundY(f.pos.x, f.pos.z) + ANK);
      if (f.t >= 1) { f.st = 0; f.stT = 0; f.pos.copy(tg); if (!moving) settleCD = 0.08; const wet = isWater(tg.x, tg.z); if (wet) { burst(tmpA.set(tg.x, -0.05, tg.z), 0xd6f2ff, 3, 0.6, 1.2); if (Math.random() < 0.4) ripple(tg.x, -0.07, tg.z, 0.5); } else if (loco.run > 0.6 && Math.random() < 0.7) burst(tmpA.set(tg.x, tg.y - ANK + 0.04, tg.z), 0xd8c4a0, 2, 0.5, 0.5, 0.5); if (moving) SND.step(surfAt(tg.x, tg.z), loco.run); }
    }
    f.pf = fp;
  });
  const base = HIP_Y - 0.02 * loco.mv - 0.07 * loco.run;
  const walkBob = -0.02 * Math.cos(4 * Math.PI * loco.ph), runBob = -0.05 * Math.cos(4 * Math.PI * (loco.ph - duty / 2));
  let ry = base + loco.mv * lerp(walkBob, runBob, loco.run);
  if (loco.state === 'crouch') ry -= 0.1;
  if (skidT > 0) ry -= 0.06;
  if (landT > 0) ry -= landHeavy ? 0.17 * clamp(landT / 0.6) : 0.05 * clamp(landT / 0.16);
  if (sitK > 0.001) {
    const c = Math.cos(loco.yaw), sn = Math.sin(loco.yaw), k = sstep(0, 1, sitK);
    feet.forEach(f => {
      const lx = f.s * 0.13, lz = 0.3;
      tmpA.set(loco.pos.x + lx * c + lz * sn, 0, loco.pos.z - lx * sn + lz * c); tmpA.y = groundY(tmpA.x, tmpA.z) + ANK;
      hipG(f.s, tmpB); f.pos.lerpVectors(tmpB, tmpA, k); f.st = 0;
    });
    ry = lerp(ry, 0.2, k); settleCD = 0.3;
  }
  const Lm = L1 + L2 - 0.008, ry0 = ry;
  for (const f of feet) if (f.st === 0) { hipG(f.s, tmpA); const h = Math.hypot(f.pos.x - tmpA.x, f.pos.z - tmpA.z); ry = Math.min(ry, f.pos.y + Math.sqrt(Math.max(0, Lm * Lm - h * h)) - loco.y + 0.02); }
  return Math.max(ry, ry0 - (sitK > 0.01 || landT > 0 ? 0.5 : 0.09));
}

const poi = V(0, 0, 0);
function pickPOI() {
  let best = null, bd = 3.6;
  const consider = (x, y, z, w = 1) => { const dx = x - loco.pos.x, dz = z - loco.pos.z, d = Math.hypot(dx, dz) / w; if (d < bd && d > 0.35 && Math.abs(wrapA(Math.atan2(dx, dz) - loco.yaw)) < 1.6) { bd = d; best = [x, y, z]; } };
  if (!holdBall) consider(ball.pos.x, ball.pos.y, ball.pos.z, 1.2);
  if (!holding) consider(lanternRest.x, lanternRest.y, lanternRest.z, 1.3);
  for (const sp of SPARKS) if (!sp.got) consider(sp.x, sp.y, sp.z, 1.5);
  if (best) poi.set(...best);
  return !!best;
}
function poseTargets() {
  Object.assign(T, DEF);
  const mv = loco.mv, run = loco.run, c = Math.cos(TAU * loco.ph);
  const air = loco.state === 'air', spl = loco.state === 'splash', onB = loco.state === 'bench', swim = loco.state === 'swim', inK = loco.state === 'kart';
  const A = lerp(0.5, 1.2, run);
  T.aFL = -c * A * mv; T.aFR = c * A * mv;
  T.elL = 0.25 + mv * (0.2 + 0.2 * Math.max(0, -c)) + run * 1.15;
  T.elR = 0.25 + mv * (0.2 + 0.2 * Math.max(0, c)) + run * 1.15;
  T.aUL = T.aUR = 0.14 + 0.12 * run;
  T.lnX = mv * (0.05 + 0.3 * run) + clamp(loco.accel * 0.05, -0.12, 0.12) + clamp(loco.slope, -0.6, 0.8) * 0.35 * mv;
  T.lnZ = -clamp(loco.yr * loco.v * 0.09, -0.3, 0.3);
  T.tY = -0.1 * c * mv * (1 + 0.6 * run);
  T.spY = 0.16 * c * mv * (1 + 0.4 * run);
  T.spX = 0.03 * mv + 0.06 * run;
  T.hX = -T.lnX * 0.7 - T.spX * 0.5;
  const camErr = wrapA(Math.atan2(camera.position.x - loco.pos.x, camera.position.z - loco.pos.z) - loco.yaw);
  const lead = clamp(loco.yawErr * 0.75, -0.75, 0.75);
  const idleLook = (1 - mv) * 0.55 * (1 - sitK) * (air || spl || inK || swim ? 0 : 1);
  T.hY = lead * (1 - idleLook) + clamp(camErr * 0.6, -0.7, 0.7) * idleLook;
  T.lkX = clamp(loco.yawErr * 1.4, -1, 1) * (1 - idleLook) + clamp(camErr, -1, 1) * idleLook;
  T.lkW = 0.9;
  if (!air && !spl && !inK && Math.abs(loco.yawErr) < 0.5 && pickPOI()) {
    const ang = clamp(wrapA(Math.atan2(poi.x - loco.pos.x, poi.z - loco.pos.z) - loco.yaw), -1.1, 1.1);
    const dy = poi.y - (loco.y + 1.4), w = 0.85;
    T.hY = lerp(T.hY, ang * 0.85, w); T.lkX = lerp(T.lkX, clamp(ang * 1.4, -1, 1), w); T.lkY = clamp(dy * 0.7, -0.6, 0.8) * w; T.hX += clamp(-dy * 0.25, -0.25, 0.3) * w;
  }
  T.sm = 0.42 + 0.15 * run; T.det = 0.35 * run; T.mo = 0.14 * run + 0.04 * mv; T.bl = 0.3 + 0.25 * run;
  const br = Math.sin(clock * 1.7) * 0.03 * (1 - mv); T.shL += br; T.shR += br; T.spX += br * 0.5;
  if (holding) { T.aFR = 0.38 + c * 0.12 * mv; T.elR = 0.8; T.aUR = 0.22; }
  if (holdBall) { T.aFL = 0.75; T.elL = 1.15; T.aUL = 0.25; T.aTL = -0.35; }
  if (onLogK > 0.02) {
    const k = onLogK, w = Math.sin(clock * 2.1) * 0.18;
    if (!holdBall) { T.aUL = lerp(T.aUL, 1.3 + w, k); T.elL = lerp(T.elL, 0.15, k); T.aFL = lerp(T.aFL, 0.1, k); }
    if (!holding) { T.aUR = lerp(T.aUR, 1.3 - w, k); T.elR = lerp(T.elR, 0.15, k); T.aFR = lerp(T.aFR, 0.1, k); }
    T.lnZ += w * 0.3 * k; T.det = lerp(T.det, 0.55, k); T.sm = lerp(T.sm, 0.05, k); T.lkY = lerp(T.lkY, -0.6, k); T.hX += 0.18 * k;
  }
  if (skidT > 0) { const e = clamp(skidT / 0.1) * clamp((0.34 - skidT) / 0.06 + 0.3); T.lnX = lerp(T.lnX, -0.32, e); T.aUL = lerp(T.aUL, 1.0, e); if (!holding) T.aUR = lerp(T.aUR, 1.0, e); T.aFL = lerp(T.aFL, 0.6, e); T.det = 0.8; T.mo = 0.25; T.sm = -0.1; T.sq += 0.08 * e; }
  if (throwT > 0) {
    const u = 1 - throwT / 0.42, back = sstep(0, 0.4, u) * (1 - sstep(0.4, 0.55, u)), fw = sstep(0.4, 0.6, u) * (1 - sstep(0.75, 1, u));
    T.aUL = lerp(T.aUL, 2.4, back) ; T.aFL = lerp(T.aFL, -0.2, back); T.elL = lerp(T.elL, 1.4, back);
    T.aFL = lerp(T.aFL, 1.7, fw); T.aUL = lerp(T.aUL, 0.5, fw); T.elL = lerp(T.elL, 0.1, fw);
    T.spY += 0.35 * back - 0.4 * fw; T.lnX += 0.15 * fw; T.det = 0.7; T.mo = 0.3 * fw;
  }
  if (loco.state === 'crouch') { T.sq = 0.22; T.lnX += 0.2; if (!holdBall) { T.aFL = -0.7; T.elL = 0.3; } if (!holding) { T.aFR = -0.7; T.elR = 0.3; } T.det = 0.6; }
  if (air) {
    const up = loco.vy > 0.3, fallBig = loco.peak - loco.y > 0.9 && loco.vy < -1;
    if (!holdBall) { T.aUL = up ? 0.55 : 1.15; T.aFL = up ? 1.35 : 0.35; T.elL = up ? 0.45 : 0.7; }
    if (holding) { T.aUR = 0.45; T.aFR = 0.5; T.elR = 0.9; } else { T.aUR = up ? 0.55 : 1.15; T.aFR = up ? 1.35 : 0.35; T.elR = up ? 0.45 : 0.7; }
    T.lnX = up ? 0.12 : -0.05; T.sm = 0.95; T.mo = 0.35; T.bl = 0.6; T.spk = up ? 0.6 : 0;
    if (loco.v > 1.8 && !holdBall && !holding) { T.lnX = up ? 0.42 : 0.2; T.aFL = 1.3; T.aUL = 0.35; T.elL = 0.5; T.aFR = -0.9; T.aUR = 0.5; T.elR = 0.3; T.spY = 0.25; T.det = 0.5; T.sm = 0.8; T.hX -= 0.25; }
    if (fallBig) { const f = Math.sin(clock * 20) * 0.35; if (!holdBall) T.aUL = 2.0 + f; if (!holding) T.aUR = 2.0 - f; T.pu = 0.55; T.mo = 0.7; T.sm = -0.2; T.spk = 0; T.bL = T.bR = 1; }
  }
  if (spl) { const f = Math.sin(clock * 16) * 0.3; T.aUL = 2.3 + f; T.aUR = holding ? 0.6 : 2.3 - f; T.elL = T.elR = 0.3; T.pu = 0.5; T.mo = 0.8; T.sm = -0.3; T.bL = T.bR = 1; }
  if (onB) {
    const k = benchK;
    T.lnX = lerp(T.lnX, -0.12, k); T.spX = lerp(T.spX, -0.05, k);
    if (!holdBall) { T.aUL = lerp(T.aUL, 0.42, k); T.aFL = lerp(T.aFL, -0.15, k); T.elL = lerp(T.elL, 0.1, k); }
    if (!holding) { T.aUR = lerp(T.aUR, 0.42, k); T.aFR = lerp(T.aFR, -0.15, k); T.elR = lerp(T.elR, 0.1, k); } else { T.aFR = 0.55; T.elR = 0.9; }
    T.sm = lerp(T.sm, 0.75, k); T.bl = lerp(T.bl, 0.5, k);
    const look = Math.sin(clock * 0.35) * 0.6 * sstep(1.5, 2.5, benchT);
    T.hY = lerp(T.hY, look, k); T.lkX = lerp(T.lkX, look * 1.2, k); T.hZ += Math.sin(clock * 1.6) * 0.06 * k;
  }
  if (swim) {
    const mvS = clamp(loco.v / 0.8), w = clock * 3.4;
    T.lnX = lerp(0.25, 0.6, mvS); T.hX = -T.lnX * 0.95 - 0.1; T.spX = 0.05; T.tY = 0; T.spY = 0;
    const st = Math.sin(w), ct = Math.cos(w);
    if (!holdBall) { T.aFL = lerp(0.9 + 0.2 * st, 1.3 + 0.55 * st, mvS); T.aUL = lerp(0.9 + 0.25 * ct, 0.55 + 0.6 * Math.max(0, ct), mvS); T.elL = lerp(0.5, 0.35 + 0.6 * Math.max(0, -st), mvS); }
    if (!holding) { T.aFR = lerp(0.9 - 0.2 * st, 1.3 + 0.55 * st, mvS); T.aUR = lerp(0.9 - 0.25 * ct, 0.55 + 0.6 * Math.max(0, ct), mvS); T.elR = lerp(0.5, 0.35 + 0.6 * Math.max(0, -st), mvS); }
    T.det = 0.25; T.sm = 0.55; T.mo = 0.15 + 0.1 * Math.max(0, st) * mvS; T.bl = 0.45; T.lkY = 0.1;
  }
  if (inK) {
    const k = kartK, sp = KART.vel.length(), st = KART.steer, bo = KIN.boost && KART.boost > 0.02 && KIN.thr > 0 ? 1 : 0;
    T.lnX = lerp(T.lnX, -0.08 + KIN.thr * 0.06 - KART.bP * 2, k); T.lnZ = lerp(T.lnZ, -st * clamp(sp / 8) * 0.45, k); T.spX = lerp(T.spX, 0.02, k); T.tY = 0; T.spY = lerp(T.spY, st * 0.25, k);
    if (!holdBall) { T.aFL = lerp(T.aFL, 1.05 + st * 0.35, k); T.aUL = lerp(T.aUL, 0.22, k); T.elL = lerp(T.elL, 0.55, k); T.aTL = 0.15; }
    if (!holding) { T.aFR = lerp(T.aFR, 1.05 - st * 0.35, k); T.aUR = lerp(T.aUR, 0.22, k); T.elR = lerp(T.elR, 0.55, k); T.aTR = 0.15; } else { T.aFR = 0.55; T.elR = 0.9; }
    T.hY = lerp(T.hY, st * 0.55, k); T.lkX = lerp(T.lkX, st * 0.9, k); T.hX += lerp(0, -0.1, k);
    T.sm = lerp(T.sm, 0.85 + bo * 0.15, k); T.mo = lerp(T.mo, 0.12 + bo * 0.55 + (KART.air ? 0.5 : 0), k); T.det = lerp(T.det, 0.25 + bo * 0.4, k); T.bl = lerp(T.bl, 0.45 + bo * 0.3, k);
    if (KART.air) { T.spk = 0.8; T.aUL = lerp(T.aUL, 1.6, 0.6 * k); T.aUR = holding ? T.aUR : lerp(T.aUR, 1.6, 0.6 * k); T.hap = 1; }
  }
  if (landT > 0) {
    const e = landHeavy ? clamp(landT / 0.6) : clamp(landT / 0.16), k = landHeavy ? 1 : 0.4;
    T.sq += 0.28 * e * k; T.lnX += 0.35 * e * k; if (!holdBall) T.aUL += 0.9 * e * k; if (!holding) T.aUR += 0.9 * e * k;
    if (landHeavy) { T.eo = 0.05; T.mwv = 1; T.mo = 0.2; T.sm = -0.3; }
  }
  if (teeterT > 0) {
    const e = clamp(teeterT / 0.25) * clamp((0.9 - teeterT) / 0.12), w = clock * 17;
    if (!holdBall) { T.aUL = lerp(T.aUL, 1.3, e); T.aFL = lerp(T.aFL, Math.sin(w) * 1.3, e); }
    if (!holding) { T.aUR = lerp(T.aUR, 1.3, e); T.aFR = lerp(T.aFR, Math.sin(w + 1.5) * 1.3, e); }
    T.lnX = lerp(T.lnX, 0.16 + Math.sin(clock * 7) * 0.1, e); T.pu = lerp(1, 0.6, e); T.mo = lerp(T.mo, 0.45, e); T.sm = lerp(T.sm, -0.2, e); T.bL = T.bR = e;
  }
  if (dizzyT > 0) {
    const e = clamp(dizzyT / 0.3) * clamp((1.8 - dizzyT) / 0.15);
    T.swl = e > 0.4 ? 1 : 0; T.mwv = e > 0.4 ? 1 : 0; T.hZ += Math.sin(clock * 5) * 0.35 * e; T.lnZ += Math.sin(clock * 4 + 1) * 0.1 * e;
    if (!holdBall) T.aUL = lerp(T.aUL, 0.35, e); T.aUR = lerp(T.aUR, holding ? 0.22 : 0.35, e);
  }
  if (pickT > 0) {
    const e = clamp(pickT / 0.3) * clamp((1.3 - pickT) / 0.15);
    T.spk = Math.max(T.spk, e); T.sm = lerp(T.sm, 1, e); T.mo = lerp(T.mo, 0.35, e); T.bl = lerp(T.bl, 0.8, e);
    if (holding) { T.aUR = lerp(T.aUR, 0.9, e); T.aFR = lerp(T.aFR, 1.0, e); T.elR = lerp(T.elR, 0.9, e); }
    T.hZ += 0.1 * e;
  }
  if (sparkT > 0) { const e = clamp(sparkT / 0.4); T.spk = Math.max(T.spk, e); T.sm = lerp(T.sm, 1, e); T.hap = e > 0.6 ? 1 : 0; T.bl = lerp(T.bl, 0.7, e); }
  if (kickT > 0) { const e = clamp(kickT / 0.6); T.sm = lerp(T.sm, 0.95, e); T.mo = lerp(T.mo, 0.3, e); T.hap = e > 0.5 ? 1 : 0; }
  if (yawnK > 0.01) {
    const e = yawnK;
    if (!holdBall) { T.aUL = lerp(T.aUL, 2.5, e); T.elL = lerp(T.elL, 0.5, e); }
    if (!holding) { T.aUR = lerp(T.aUR, 2.5, e); T.elR = lerp(T.elR, 0.5, e); }
    T.hX += -0.35 * e; T.mo = lerp(T.mo, 0.95, e); T.sm = lerp(T.sm, -0.1, e); T.eo = lerp(1, 0.05, e); T.spX -= 0.12 * e;
  }
  if (sitK > 0.01) {
    const e = sitK;
    T.lnX = lerp(T.lnX, -0.15, e); if (!holdBall) { T.aFL = lerp(T.aFL, 0.6, e); T.elL = lerp(T.elL, 0.6, e); }
    if (!holding) { T.aFR = lerp(T.aFR, 0.6, e); T.elR = lerp(T.elR, 0.6, e); } else T.aFR = lerp(T.aFR, 0.5, e);
    T.eo = lerp(T.eo, 0.42, e); T.hX += (0.15 + Math.sin(clock * 0.9) * 0.07) * e; T.sm = lerp(T.sm, 0.25, e); T.bl = lerp(T.bl, 0.45, e);
  }
}
const ahoS = { x: 0, z: 0, vx: 0, vz: 0 }, scS = { a: 0.3, va: 0, b: 0.2, vb: 0, s: 0, vs: 0 };
const headP = V(0, 0, 0), headPrev = V(0, 0, 0), headV = V(0, 0, 0), headVPrev = V(0, 0, 0), headA = V(0, 0, 0);
const neckP = V(0, 0, 0), neckPrev = V(0, 0, 0), neckV = V(0, 0, 0);
const hipL = V(0, 0, 0), tgL = V(0, 0, 0);

function apply(d, ry, dt) {
  actor.position.set(loco.pos.x, loco.y, loco.pos.z);
  if (loco.state === 'kart' && kartK >= 1) actor.quaternion.copy(KART.q); else actor.rotation.set(0, loco.yaw, 0);
  const sway = loco.mv * 0.025 * Math.sin(TAU * loco.ph) * (1 - 0.5 * loco.run);
  root.position.set(sway, ry, 0);
  root.rotation.set(0, d.tY, 0);
  waist.rotation.set(d.lnX, 0, d.lnZ);
  const sy = 1 - d.sq, sxz = 1 / Math.sqrt(Math.max(0.5, sy)); squash.scale.set(sxz, sy, sxz);
  spine.rotation.set(d.spX, d.spY, d.spZ);
  neck.rotation.set(d.hX * 0.35, d.hY * 0.3, d.hZ * 0.3);
  head.rotation.set(d.hX * 0.65, d.hY * 0.7, d.hZ * 0.7);
  for (const a of arms) {
    const S = a.s > 0 ? 'L' : 'R';
    a.sh.position.set(a.base.x, a.base.y + d['sh' + S] * 0.07, a.base.z);
    a.sh.rotation.set(-d['aF' + S], a.s * d['aT' + S], a.s * d['aU' + S], 'YXZ');
    a.el.rotation.set(-d['el' + S], 0, a.s * d['elZ' + S]);
    a.wr.rotation.set(0, 0, a.s * d['ha' + S]);
  }
  actor.updateMatrixWorld(true);
  legs.forEach((l, i) => {
    const f = feet[i];
    hipL.copy(l.hip.position);
    tgL.copy(f.pos); root.worldToLocal(tgL);
    const dx = tgL.x - hipL.x, dy = tgL.y - hipL.y, dz = tgL.z - hipL.z;
    let len = Math.hypot(dx, dy, dz);
    const Lm = L1 + L2 - 0.002; const cl = Math.min(len, Lm);
    const nx = dx / len, ny = dy / len, nz = dz / len;
    const th = Math.asin(clamp(nx, -1, 1)), ct = Math.cos(th) || 1e-4;
    const pa = Math.atan2(-nz / ct, -ny / ct);
    const cosK = clamp((L1 * L1 + L2 * L2 - cl * cl) / (2 * L1 * L2), -1, 1);
    const bend = Math.PI - Math.acos(cosK);
    const alpha = Math.acos(clamp((L1 * L1 + cl * cl - L2 * L2) / (2 * L1 * cl), -1, 1));
    l.hip.rotation.set(pa - alpha, 0, th);
    l.kn.rotation.set(bend, 0, 0);
    let toe = 0;
    if (f.st === 1) { toe = f.t < 0.35 ? 0.55 * (1 - f.t / 0.35) : f.t > 0.72 ? -0.35 * ((f.t - 0.72) / 0.28) : 0; toe *= loco.mv; }
    l.ft.rotation.set(-(pa - alpha + bend) + toe, 0, -th);
  });
  actor.updateMatrixWorld(true);
  head.getWorldPosition(headP); neck.getWorldPosition(neckP);
  if (dt > 0) {
    headV.subVectors(headP, headPrev).divideScalar(dt); headA.subVectors(headV, headVPrev).divideScalar(dt).clampLength(0, 60); headVPrev.copy(headV);
    neckV.subVectors(neckP, neckPrev).divideScalar(dt).clampLength(0, 20);
  }
  headPrev.copy(headP); neckPrev.copy(neckP);
  const steps = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / steps;
  const trail = clamp(loco.v * 0.55, 0, 1.15), flut = clamp(loco.v / 2);
  for (let i = 0; i < steps; i++) {
    ahoS.vx += (-110 * ahoS.x - 3 * ahoS.vx - headA.z * 0.05) * h; ahoS.vz += (-110 * ahoS.z - 3 * ahoS.vz + headA.x * 0.05) * h;
    ahoS.x += ahoS.vx * h; ahoS.z += ahoS.vz * h;
    const fl = (Math.sin(clock * 15) * 0.22 + Math.sin(clock * 23) * 0.1) * flut;
    const ta = 0.35 + trail + fl - neckV.y * 0.3, tb = 0.15 + trail * 0.3 + fl * 1.4;
    scS.va += (60 * (ta - scS.a) - 5 * scS.va) * h; scS.a += scS.va * h;
    scS.vb += (45 * (tb - scS.b) - 4 * scS.vb) * h; scS.b += scS.vb * h;
    scS.vs += (40 * (loco.yr * 0.18 + Math.sin(clock * 11) * 0.15 * flut - scS.s) - 4 * scS.vs) * h; scS.s += scS.vs * h;
  }
  ahoJ.rotation.set(ahoS.x, 0, ahoS.z);
  scarfA.rotation.set(-scS.a - d.spX - d.lnX, 0, scS.s);
  scarfB.rotation.set(-scS.b, 0, scS.s * 0.6);
  drawFace(d);
}

const hand = V(0, 0, 0), handPrev = V(0, 0, 0), handV = V(0, 0, 0), handVPrev = V(0, 0, 0), handA = V(0, 0, 0), lhand = V(0, 0, 0);
const pend = { a: 0, va: 0, b: 0, vb: 0 };
function updateLantern(dt) {
  if (!holding) { lantern.position.copy(lanternRest); lantern.rotation.set(0, 0, 0); return; }
  arms[1].wr.getWorldPosition(hand); hand.y -= 0.06;
  if (dt > 0) { handV.subVectors(hand, handPrev).divideScalar(dt); handA.subVectors(handV, handVPrev).divideScalar(dt).clampLength(0, 40); handVPrev.copy(handV); }
  handPrev.copy(hand);
  const steps = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / steps, Lp = 0.22 * LSC, w2 = 9.8 / Lp;
  for (let i = 0; i < steps; i++) {
    pend.va += (-w2 * pend.a - 3 * pend.va + handA.z / Lp) * h; pend.a += pend.va * h;
    pend.vb += (-w2 * pend.b - 3 * pend.vb - handA.x / Lp) * h; pend.b += pend.vb * h;
  }
  pend.a = clamp(pend.a, -1.2, 1.2); pend.b = clamp(pend.b, -1.2, 1.2);
  lantern.position.copy(hand); lantern.rotation.set(pend.a, 0, pend.b);
}
const nearXZ = (p, r) => Math.hypot(p.x - loco.pos.x, p.z - loco.pos.z) < r;
function actionNow() {
  if (loco.state === 'bench') return ['stand', 'Stand up'];
  if (loco.state === 'kart') return null;
  if (loco.state !== 'ground' || dizzyT > 0 || throwT > 0) return null;
  if (holdBall) return ['throw', 'Throw'];
  if (!holding && nearXZ(lanternRest, 1.0)) return ['lantern', 'Pick up the lantern'];
  if (nearXZ(ball.pos, 1.0) && Math.abs(ball.pos.y - ball.r - loco.y) < 0.5) return ['ball', 'Pick up the ball'];
  if (Math.hypot(loco.pos.x - BENCH.x, loco.pos.z - BENCH.z) < 1.15) return ['sit', 'Sit on the bench'];
  if (holding) return ['drop', 'Put the lantern down'];
  return null;
}
function doAction(a) {
  if (!a) return;
  const k = a[0];
  idleT = 0; sitK = 0;
  if (k === 'stand') exitBench();
  else if (k === 'sit') enterBench();
  else if (k === 'lantern') {
    holding = true; pickT = 1.3; lanternOnBench = false; arms[1].wr.getWorldPosition(handPrev); handVPrev.set(0, 0, 0); pend.a = pend.b = pend.va = pend.vb = 0;
    if (!tasks.lantern) { tasks.lantern = true; toast('Got the lantern!'); }
    burst(tmpA.copy(lanternRest), 0xffe2a0, 14, 1.0, 1.4, 0.3);
  } else if (k === 'drop') {
    holding = false;
    const rx = Math.cos(loco.yaw), rz = -Math.sin(loco.yaw);
    const x = loco.pos.x + fwd.x * 0.42 - rx * 0.12, z = loco.pos.z + fwd.z * 0.42 - rz * 0.12;
    lanternRest.set(x, groundY(x, z) + 0.345 * LSC, z);
  } else if (k === 'ball') { holdBall = true; ball.vel.set(0, 0, 0); pickT = 0.8; }
  else if (k === 'throw') { throwT = 0.42; }
}

function updateBall(dt) {
  const b = ball;
  kickCD -= dt;
  if (holdBall) {
    arms[0].wr.getWorldPosition(lhand);
    b.pos.set(lhand.x + fwd.x * 0.12, lhand.y - 0.05, lhand.z + fwd.z * 0.12); b.vel.set(0, 0, 0);
    if (throwT > 0 && throwT - dt <= 0.2 && throwT > 0.2) {
      holdBall = false; kickCD = 0.5;
      b.vel.set(fwd.x * (5.2 + loco.v * 0.3), 3.4, fwd.z * (5.2 + loco.v * 0.3));
      if (!tasks.ball) { tasks.ball = true; toast('Nice throw!'); }
    }
    ballMesh.position.copy(b.pos); return;
  }
  const dx = b.pos.x - loco.pos.x, dz = b.pos.z - loco.pos.z, d = Math.hypot(dx, dz) || 1e-4;
  if (d < 0.46 && Math.abs(b.pos.y - b.r - loco.y) < 0.6 && loco.state !== 'splash' && loco.state !== 'bench' && loco.state !== 'kart') {
    const nx = dx / d, nz = dz / d, along = (fwd.x * nx + fwd.z * nz) * loco.v;
    if (along > 0.35 && kickCD <= 0) {
      const p = 1.3 + loco.v * 1.25; SND.knock(0.35 + loco.v * 0.15);
      b.vel.set(nx * p + fwd.x * 0.4, 1.2 + loco.v * 0.8, nz * p + fwd.z * 0.4);
      kickT = 0.8; kickCD = 0.4;
      if (!tasks.ball) { tasks.ball = true; toast('Nice kick!'); }
      burst(tmpA.set(b.pos.x, b.pos.y - b.r + 0.05, b.pos.z), 0xd8c09a, 8, 0.9, 0.8, 0.6);
    } else { b.pos.x = loco.pos.x + nx * 0.46; b.pos.z = loco.pos.z + nz * 0.46; b.vel.x += nx * 0.4; b.vel.z += nz * 0.4; }
  }
  b.vel.y -= 9.8 * dt;
  const ox = b.pos.x, oz = b.pos.z, oy = b.pos.y;
  b.pos.addScaledVector(b.vel, dt);
  for (const c of COLL) {
    const ex = b.pos.x - c.x, ez = b.pos.z - c.z, e = Math.hypot(ex, ez);
    if (e < c.r + b.r && e > 1e-4) { const nx = ex / e, nz = ez / e; b.pos.x = c.x + nx * (c.r + b.r); b.pos.z = c.z + nz * (c.r + b.r); const vn = b.vel.x * nx + b.vel.z * nz; if (vn < 0) { b.vel.x -= nx * vn * 1.7; b.vel.z -= nz * vn * 1.7; } }
  }
  const rr = Math.hypot(b.pos.x, b.pos.z);
  for (const p of PROPS) { const ex = b.pos.x - p.pos.x, ey = b.pos.y - p.pos.y, ez = b.pos.z - p.pos.z, e = Math.hypot(ex, ey, ez); if (e < p.r + b.r && e > 1e-4) { const sp = b.vel.length(); b.pos.set(p.pos.x + ex / e * (p.r + b.r), p.pos.y + ey / e * (p.r + b.r), p.pos.z + ez / e * (p.r + b.r)); if (sp > 2) hitProp(p, b.vel.x * 0.35, b.vel.z * 0.35, 0.8, sp); const vn = (b.vel.x * ex + b.vel.y * ey + b.vel.z * ez) / e; if (vn < 0) b.vel.addScaledVector(V(ex / e, ey / e, ez / e), -vn * 1.5); } }
  if (rr > WB + 0.5) { const nx = b.pos.x / rr, nz = b.pos.z / rr; b.pos.x = nx * (WB + 0.5); b.pos.z = nz * (WB + 0.5); const vn = b.vel.x * nx + b.vel.z * nz; if (vn > 0) { b.vel.x -= nx * vn * 1.6; b.vel.z -= nz * vn * 1.6; } }
  const water = isWater(b.pos.x, b.pos.z);
  let g = water ? -0.1 + Math.sin(clock * 3) * 0.015 : groundY(b.pos.x, b.pos.z) + b.r;
  if (!water && g - b.r > oy - b.r + 0.2) { b.pos.x = ox; b.pos.z = oz; b.vel.x *= -0.5; b.vel.z *= -0.5; g = groundY(ox, oz) + b.r; }
  if (b.pos.y < g) {
    if (water && b.vel.y < -1.5) { ripple(b.pos.x, -0.07, b.pos.z, 0.6); burst(tmpA.set(b.pos.x, -0.05, b.pos.z), 0xcfeeff, 10, 1.0, 1.8); }
    b.pos.y = g;
    if (water) { b.vel.y *= 0.2; b.vel.x += (0.45 - b.vel.x) * (1 - Math.pow(0.3, dt)); b.vel.z *= Math.pow(0.3, dt); b.wt += dt; }
    else {
      b.vel.y = b.vel.y < -1.2 ? -b.vel.y * 0.45 : 0;
      const gx = (groundY(b.pos.x + 0.1, b.pos.z) - groundY(b.pos.x - 0.1, b.pos.z)) / 0.2, gz = (groundY(b.pos.x, b.pos.z + 0.1) - groundY(b.pos.x, b.pos.z - 0.1)) / 0.2;
      if (Math.hypot(gx, gz) > 0.14) { b.vel.x -= gx * 5 * dt; b.vel.z -= gz * 5 * dt; }
      const fr = Math.pow(0.45, dt); b.vel.x *= fr; b.vel.z *= fr; b.wt = 0;
      if (Math.hypot(b.vel.x, b.vel.z) < 0.06 && Math.hypot(gx, gz) <= 0.14) b.vel.x = b.vel.z = 0;
    }
  }
  if (b.wt > 14 || Math.abs(b.pos.x) > WB + 1) { b.pos.copy(b.home); b.pos.y = groundY(b.home.x, b.home.z) + b.r + 0.6; b.vel.set(0, 0, 0); b.wt = 0; burst(tmpA.copy(b.pos), 0xffffff, 12, 1, 1, 0.3); }
  const hs = Math.hypot(b.vel.x, b.vel.z);
  if (hs > 1e-3) { tmpB.set(b.vel.z / hs, 0, -b.vel.x / hs); ballMesh.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(tmpB, hs * dt / b.r)); }
  ballMesh.position.copy(b.pos);
}


const kf = V(0, 0, 0), kr = V(0, 0, 0), _ke = new THREE.Euler(0, 0, 0, 'YXZ');
const KIN = { thr: 0, steer: 0, drift: false, boost: false };
function kartInput() {
  KIN.thr = 0; KIN.steer = 0; KIN.drift = false; KIN.boost = false;
  if (loco.state !== 'kart' || kartK < 1) return;
  if (keys.w || keys.arrowup) KIN.thr += 1; if (keys.s || keys.arrowdown) KIN.thr -= 1;
  if (keys.a || keys.arrowleft) KIN.steer += 1; if (keys.d || keys.arrowright) KIN.steer -= 1;
  if (joy.on) { KIN.thr = clamp(joy.z * 1.4, -1, 1); KIN.steer = clamp(-joy.x * 1.3, -1, 1); }
  if (dbgIn) { KIN.thr = dbgIn.z; KIN.steer = -dbgIn.x; }
  KIN.drift = !!keys[' '] || btnHold || dbgHold > 0; KIN.boost = !!keys.shift || (dbgIn && dbgIn.walk) || boostBtn;
}
const wheelY = (lx, lz) => { const c = Math.cos(KART.yaw), s = Math.sin(KART.yaw); const x = KART.pos.x + lx * c + lz * s, z = KART.pos.z - lx * s + lz * c; return isDeep(x, z) ? -0.34 : groundY(x, z); };
function updateKart(dt) {
  const K = KART;
  kf.set(Math.sin(K.yaw), 0, Math.cos(K.yaw)); kr.set(Math.cos(K.yaw), 0, -Math.sin(K.yaw));
  let vf = K.vel.dot(kf), vr = K.vel.dot(kr);
  const occupied = loco.state === 'kart';
  const boosting = KIN.boost && K.boost > 0.02 && KIN.thr > 0;
  K.boost = clamp(K.boost + (boosting ? -0.38 : 0.13) * dt);
  K.thr += (Math.max(0, KIN.thr) + (boosting ? 1 : 0) - K.thr) * (1 - Math.pow(0.01, dt));
  const vmax = boosting ? 13.5 : 9.5;
  if (!K.air) {
    if (KIN.thr > 0) vf += KIN.thr * (boosting ? 15 : 9.5) * (1 - clamp(vf / vmax, -1, 1)) * dt;
    else if (KIN.thr < 0) vf = vf > 0.4 ? vf - 16 * dt : Math.max(-4, vf - 6 * dt);
    else vf *= Math.pow(occupied ? 0.55 : 0.04, dt);
    if (vf > vmax) vf += (vmax - vf) * (1 - Math.pow(0.2, dt));
    const drifting = KIN.drift && Math.abs(vf) > 3.5 && Math.abs(KIN.steer) > 0.1;
    K.drift += ((drifting ? 1 : 0) - K.drift) * (1 - Math.pow(drifting ? 0.002 : 0.05, dt));
    vr *= Math.pow(lerp(0.0004, 0.35, K.drift), dt);
    if (Math.abs(KIN.steer) < 0.05 && Math.abs(vf) > 0.5) vr *= Math.pow(0.2, dt);
  }
  K.steer += (KIN.steer * lerp(0.62, 0.34, clamp(Math.abs(vf) / 12)) - K.steer) * (1 - Math.pow(0.0005, dt));
  if (!K.air) K.yaw += K.steer * vf / 1.6 * (1 + K.drift * 0.55) * dt;
  else K.yaw += K.steer * 0.6 * dt;
  kf.set(Math.sin(K.yaw), 0, Math.cos(K.yaw)); kr.set(Math.cos(K.yaw), 0, -Math.sin(K.yaw));
  if (!K.air) K.vel.copy(kf).multiplyScalar(vf).addScaledVector(kr, vr);
  const shallow = isWater(K.pos.x, K.pos.z) && !K.air;
  if (shallow) { const sp = K.vel.length(); if (sp > 3) K.vel.multiplyScalar(Math.pow(0.55, dt)); K.splT -= dt; if (sp > 1 && K.splT < 0) { K.splT = 0.05; for (const s of [-1, 1]) burst(tmpA.set(K.pos.x + kr.x * s * 0.9, -0.05, K.pos.z + kr.z * s * 0.9), 0xd6f2ff, 3, 0.8 + sp * 0.15, 1.6 + sp * 0.12); if (Math.random() < dt * 4) ripple(K.pos.x, -0.07, K.pos.z, 1.2); if (Math.random() < dt * 5) SND.splash(0.25); } }
  const nx = K.pos.x + K.vel.x * dt, nz = K.pos.z + K.vel.z * dt;
  let blocked = false;
  if (Math.hypot(nx, nz) > WB) { const rr = Math.hypot(nx, nz); K.vel.x -= nx / rr * 1.6 * Math.max(0, (K.vel.x * nx + K.vel.z * nz) / rr); K.vel.z -= nz / rr * 1.6 * Math.max(0, (K.vel.x * nx + K.vel.z * nz) / rr); blocked = true; }
  if (isDeep(nx + kf.x * 1.1 * Math.sign(vf || 1), nz + kf.z * 1.1 * Math.sign(vf || 1)) && !K.air) { const sp = K.vel.length(); K.vel.multiplyScalar(-0.25); blocked = true; if (sp > 2 && K.hitCD <= 0) { SND.splash(sp / 8); burst(tmpA.set(nx + kf.x * 1.2, -0.05, nz + kf.z * 1.2), 0xd6f2ff, 16, 1.6, 2.4); ripple(nx + kf.x * 1.2, -0.07, nz + kf.z * 1.2, 1.4); K.hitCD = 0.4; } }
  if (!blocked) { K.pos.x = nx; K.pos.z = nz; }
  K.hitCD -= dt;
  for (let ci = 0; ci < 2; ci++) {
    const o = ci === 0 ? 0.68 : -0.68, cx = K.pos.x + kf.x * o, cz = K.pos.z + kf.z * o;
    for (const c of COLL) {
      if (c.kart) continue;
      const dx = cx - c.x, dz = cz - c.z, d = Math.hypot(dx, dz), m = 0.72 + c.r;
      if (d >= m || d < 1e-4) continue;
      if (c.prop) { const p = c.prop; if (p.pos.y - p.hy > K.y + 0.9) continue; const sp = K.vel.length(); hitProp(p, K.vel.x * 0.9 - dx / d * 1.2, K.vel.z * 0.9 - dz / d * 1.2, 1.5 + sp * 0.35, 4 + sp * 1.4); K.vel.multiplyScalar(0.92); if (!tasks.crates && p.kind === 'crate') crateHits++; continue; }
      const ux = dx / d, uz = dz / d, vn = K.vel.x * ux + K.vel.z * uz;
      K.pos.x += ux * (m - d); K.pos.z += uz * (m - d);
      if (vn < 0) { K.vel.x -= ux * vn * 1.45; K.vel.z -= uz * vn * 1.45; if (-vn > 2.5 && K.hitCD <= 0) { SND.thud(-vn / 7); K.bV -= -vn * 0.25; K.hitCD = 0.3; shake = Math.min(0.5, -vn * 0.05); burst(tmpA.set(cx - ux * 0.7, K.y + 0.5, cz - uz * 0.7), 0xfff1c9, 8, 1.4, 1.2, 0.4); if (c.tree) SWAYHIT = 0.8; } }
    }
    if (loco.state !== 'kart') {
      const dx = loco.pos.x - cx, dz = loco.pos.z - cz, d = Math.hypot(dx, dz);
      if (d < 1.0 && d > 1e-4 && K.vel.length() > 1.5 && loco.state !== 'air') { startAir(3.2, 2.2, false); loco.vel.set(dx / d * 2.4 + K.vel.x * 0.4, 0, dz / d * 2.4 + K.vel.z * 0.4); toast('Whoa!'); }
    }
  }
  {
    const b = ball, dx = b.pos.x - K.pos.x, dz = b.pos.z - K.pos.z, d = Math.hypot(dx, dz);
    if (d < 1.15 && !holdBall && Math.abs(b.pos.y - K.y) < 1.2) { const sp = K.vel.length(); b.vel.set(dx / d * (2 + sp * 1.1) + K.vel.x * 0.5, 2 + sp * 0.4, dz / d * (2 + sp * 1.1) + K.vel.z * 0.5); b.pos.x = K.pos.x + dx / d * 1.16; b.pos.z = K.pos.z + dz / d * 1.16; if (!tasks.ball) { tasks.ball = true; toast('Kart kick!'); } SND.knock(0.6); }
  }
  const hf = (wheelY(0, 0.8) + wheelY(0, -0.8)) / 2, hl = (wheelY(0.8, 0) + wheelY(-0.8, 0)) / 2;
  const fy = wheelY(0, 0.85), by = wheelY(0, -0.85), ly = wheelY(0.8, 0), ry2 = wheelY(-0.8, 0);
  const gyT = Math.max((fy + by) / 2, (ly + ry2) / 2, hf, hl);
  if (!K.air) {
    if (gyT < K.y - 0.22 && vf > 2) { K.air = true; K.airT = 0; }
    else { const ny = K.y + (gyT - K.y) * (1 - Math.pow(1e-6, dt)); K.vy = dt > 0 ? (ny - K.y) / dt : 0; K.y = ny; }
    K.pitch += (Math.atan2(by - fy, 1.7) - K.pitch) * (1 - Math.pow(1e-4, dt));
    K.roll += (Math.atan2(ly - ry2, 1.6) - K.roll) * (1 - Math.pow(1e-4, dt));
  }
  if (K.air) {
    K.airT += dt; K.vy -= 15 * dt; K.y += K.vy * dt; K.pitch += (-0.12 - K.pitch) * (1 - Math.pow(0.3, dt));
    if (occupied) K.maxAir = Math.max(K.maxAir, K.airT);
    if (K.y <= gyT) {
      const imp = -K.vy; K.y = gyT; K.air = false;
      K.bV -= imp * 0.35; K.vy = 0;
      if (imp > 3) { SND.thud(imp / 9); shake = Math.min(0.6, imp * 0.05); burst(tmpA.set(K.pos.x, gyT + 0.1, K.pos.z), 0xd8c09a, 18, 2, 1, 0.6); for (const s of [-1, 1]) skidMark(K.pos.x + kr.x * s * 0.8, K.pos.z + kr.z * s * 0.8, K.yaw); }
      if (occupied && K.airT > 0.45 && !tasks.ramp) { tasks.ramp = true; toast('Big air!'); }
    }
  }
  K.bV += (-90 * K.bY - 9 * K.bV) * dt; K.bY += K.bV * dt;
  const acc = KIN.thr * (K.air ? 0 : 1);
  K.bPV += (-120 * (K.bP - (-acc * 0.04 + (vf < 0 ? 0 : 0))) - 10 * K.bPV) * dt; K.bP += K.bPV * dt;
  const sp = K.vel.length();
  if (occupied) K.dist += sp * dt;
  if (occupied && !tasks.kart && K.dist > 45) { tasks.kart = true; toast('Nice driving!'); }
  K.spin += vf * dt / 0.3;
  const skidAmt = K.air ? 0 : clamp(Math.max(K.drift * clamp(sp / 6), Math.abs(vr) / 4, KIN.thr < 0 && vf > 3 ? 0.8 : 0, boosting && sp < 4 ? 0.6 : 0));
  K.skid = skidAmt;
  if (skidAmt > 0.3 && !shallow) {
    K.skT = (K.skT || 0) - dt;
    if (K.skT <= 0) { K.skT = 0.035; for (const s of [-1, 1]) skidMark(K.pos.x - kf.x * 0.8 + kr.x * s * 0.8, K.pos.z - kf.z * 0.8 + kr.z * s * 0.8, K.yaw); }
    if (Math.random() < dt * 22) burst(tmpA.set(K.pos.x - kf.x * 1.0 + kr.x * (Math.random() < 0.5 ? -0.8 : 0.8), K.y + 0.1, K.pos.z - kf.z * 1.0 + kr.z * (Math.random() < 0.5 ? -0.8 : 0.8)), 0xe8dcc8, 2, 0.6, 0.8, 0.3);
  }
  if (occupied && (boosting || KIN.thr > 0) && Math.random() < dt * (boosting ? 30 : 8)) burst(tmpA.set(K.pos.x - kf.x * 1.3 + kr.x * 0.36, K.y + 0.4, K.pos.z - kf.z * 1.3 + kr.z * 0.36), boosting ? 0xffb35c : 0xbab3c4, 2, 0.4, 0.6, 0.1);
  _ke.set(K.pitch + K.bP, K.yaw, K.roll + clamp(-K.steer * vf * 0.012, -0.12, 0.12)); K.q.setFromEuler(_ke);
  kart.position.set(K.pos.x, K.y, K.pos.z); kart.quaternion.copy(K.q);
  kBody.position.y = K.bY; kBody.rotation.set(0, 0, 0);
  kBody.userData.wheel.rotation.set(-0.85, 0, 0); kBody.userData.wheel.rotateZ(-K.steer * 2.2);
  for (const w of kWheels) { w.piv.rotation.y = w.front ? K.steer : 0; w.w.rotation.x = K.spin; w.piv.position.y = 0.3 + (K.air ? -0.08 : 0); }
  for (let ci = 0; ci < 2; ci++) { const o = ci === 0 ? 0.68 : -0.68; kartColl[ci].x = K.pos.x + kf.x * o; kartColl[ci].z = K.pos.z + kf.z * o; }
  const kg = isWater(K.pos.x, K.pos.z) ? -0.07 : groundY(K.pos.x, K.pos.z);
  kBlob.position.set(K.pos.x, kg + 0.03, K.pos.z); kBlob.rotation.y = K.yaw; kBlob.scale.set(2.0, 1, 2.9); kBlob.material.opacity = 0.3 * (1 - clamp((K.y - kg) / 3));
  kHead.intensity = occupied ? 30 * sstep(0.25, 0.6, nightK) : 0;
}
function seatWorld(out) { return out.copy(KSEAT).add(V(0, KART.bY, 0)).applyQuaternion(KART.q).add(V(KART.pos.x, KART.y, KART.pos.z)); }
function enterKart() {
  kartFrom.copy(loco.pos); kartFromY = loco.y; kartFromYaw = loco.yaw; kartT = 0; kartK = 0;
  loco.state = 'kart'; loco.v = 0; idleT = 0; sitK = 0; holdBall && (holdBall = false, ball.vel.set(0, 2, 0));
  SND.hop();
}
function exitKart() {
  const c = Math.cos(KART.yaw), s = Math.sin(KART.yaw);
  let px = 0, pz = 0, ok = false;
  for (const side of [1.55, -1.55]) {
    px = KART.pos.x + side * c; pz = KART.pos.z - side * s;
    if (!isDeep(px, pz) && !COLL.some(cc => !cc.kart && Math.hypot(px - cc.x, pz - cc.z) < cc.r + 0.3)) { ok = true; break; }
  }
  if (!ok) { px = KART.pos.x - Math.sin(KART.yaw) * 2; pz = KART.pos.z - Math.cos(KART.yaw) * 2; }
  loco.pos.set(px, 0, pz); loco.yaw = KART.yaw; loco.y = Math.max(groundY(px, pz), KART.y + 0.3);
  fwd.set(Math.sin(loco.yaw), 0, Math.cos(loco.yaw)); kartK = 0;
  startAir(2.6, 0, false); loco.vel.set(0, 0, 0); SND.hop();
}
function stepKart(dt) {
  kartT += dt;
  const k = sstep(0, 0.38, kartT); kartK = kartT >= 0.38 ? 1 : k;
  seatWorld(tmpA);
  loco.pos.set(lerp(kartFrom.x, tmpA.x, k), 0, lerp(kartFrom.z, tmpA.z, k));
  loco.y = lerp(kartFromY, tmpA.y, k) + Math.sin(Math.PI * k) * 0.55;
  loco.yaw = kartFromYaw + wrapA(KART.yaw - kartFromYaw) * k;
  loco.v = clamp(KART.vel.length() * 0.18, 0, 1.6); loco.yr = 0; loco.mv = 0; loco.run = 0;
  fwd.set(Math.sin(loco.yaw), 0, Math.cos(loco.yaw));
}
let crateHits = 0, shake = 0, SWAYHIT = 0;
function updateSigns(dt) {
  let best = null, bd = 3.4;
  for (const s of SIGN) { const d = Math.hypot(focusP.x - s.x, focusP.z - s.z); if (d < bd) { bd = d; best = s; } }
  if (best !== curSign) {
    curSign = best;
    if (best) { cardT.textContent = best.t; cardB.textContent = best.b; cardEl.classList.add('on'); SND.whoosh(); }
    else cardEl.classList.remove('on');
  }
}
let curSign = null;

const FWC = [0xff8fb1, 0xffd166, 0x8feaff, 0xa99bff, 0xffffff];
let fireT = 0;
function updateSparks(dt) {
  const inK = loco.state === 'kart', bc = inK ? tmpB.set(KART.pos.x, KART.y + 1.1, KART.pos.z) : tmpB.set(loco.pos.x, loco.y + 0.8, loco.pos.z), cr = inK ? 1.35 : 0.62;
  for (const sp of SPARKS) {
    if (sp.got) { sp.k = Math.max(0, sp.k - dt * 3); sp.g.scale.setScalar(sp.k * 1.6 + 0.0001); sp.g.visible = sp.k > 0; continue; }
    sp.core.rotation.y += dt * 2.2; sp.core.rotation.x = Math.sin(clock + sp.ph) * 0.4;
    sp.g.position.y = sp.y + Math.sin(clock * 2 + sp.ph) * 0.07;
    sp.g.scale.setScalar(1 + Math.sin(clock * 5 + sp.ph) * 0.08);
    if (loco.state !== 'splash' && Math.hypot(sp.x - bc.x, sp.g.position.y - bc.y, sp.z - bc.z) < cr) {
      sp.got = true; sparksGot++; sparkT = 0.9; SND.chime(sparksGot);
      burst(tmpA.copy(sp.g.position), 0x8feaff, 22, 1.6, 1.6, 0.25); burst(tmpA, 0xffffff, 10, 1.0, 1.2, 0.2);
      if (sparksGot === SPARKS.length) { tasks.sparks = true; toast('All sparks found!'); fireT = 2.6; }
      else toast(`Spark ${sparksGot} / ${SPARKS.length}`);
    }
  }
  if (fireT > 0) {
    const before = fireT; fireT -= dt;
    for (const t of [2.5, 2.2, 1.9, 1.5, 1.1, 0.7, 0.3]) if (before > t && fireT <= t) {
      const cx = focusP.x - camera.position.x, cz = focusP.z - camera.position.z, cl = Math.hypot(cx, cz) || 1, sd = (Math.random() - 0.5) * 6;
      const x = focusP.x + cx / cl * 7 - cz / cl * sd, z = focusP.z + cz / cl * 7 + cx / cl * sd;
      launchRocket(x, z, groundY(x, z), FWC[Math.floor(Math.random() * FWC.length)]);
    }
  }
}

const cSunW = new THREE.Color(0xffb070), cMoon = new THREE.Color(0x8ea8ff), cRimW = new THREE.Color(0xffc48a), cRimC = new THREE.Color(0xa8c4ff);
const cHs1 = new THREE.Color(0x9fb2ff), cHs2 = new THREE.Color(0x5a6ab8), cHg1 = new THREE.Color(0x40304a), cHg2 = new THREE.Color(0x1a1830);
const cFog1 = new THREE.Color(0xf3a77a), cFog2 = new THREE.Color(0x1c2250), cPap1 = new THREE.Color(0xd9a066), cPap2 = new THREE.Color(0xffe0a0);
const cBulbOff = new THREE.Color(0x4a4038), cBulbOn = new THREE.Color(0xffe6a8);
const SUN_AZ = 200 * Math.PI / 180, MOON_AZ = 125 * Math.PI / 180;
const sunDir = V(0, 0, 0), moonDir = V(0, 0, 0), lightDir = V(0, 0, 0), tmpS = V(0, 0, 0);
const dirFrom = (az, el, out) => out.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
function updateLight(dt) {
  const k = nightK, mk = sstep(0.38, 0.62, k);
  dirFrom(SUN_AZ, lerp(0.3, 0.05, sstep(0, 0.5, k)), sunDir); dirFrom(MOON_AZ, 0.75, moonDir);
  lightDir.lerpVectors(sunDir, moonDir, mk).normalize();
  sun.position.set(focusP.x, focusP.y, focusP.z).addScaledVector(lightDir, 20); sun.target.position.set(focusP.x, focusP.y, focusP.z);
  sun.color.lerpColors(cSunW, cMoon, mk);
  sun.intensity = 2.5 * (1 - sstep(0, 0.5, k)) + 0.75 * sstep(0.45, 0.85, k);
  hemi.intensity = lerp(1.15, 0.5, sstep(0.1, 0.8, k)); hemi.color.lerpColors(cHs1, cHs2, k); hemi.groundColor.lerpColors(cHg1, cHg2, k);
  scene.fog.color.lerpColors(cFog1, cFog2, sstep(0.1, 0.8, k)); scene.fog.near = lerp(18, 12, k); scene.fog.far = lerp(66, 48, k);
  RIM.uRimCol.value.lerpColors(cRimW, cRimC, mk); RIM.uRimK.value = lerp(1, 0.75, mk);
  RIM.uRimDir.value.copy(lightDir).transformDirection(camera.matrixWorldInverse);
  const lk = sstep(0.15, 0.75, k);
  lanternLight.intensity = lerp(0.6, 3.2, lk); lanternGlow.material.opacity = lerp(0.35, 1, lk); paperM.color.lerpColors(cPap1, cPap2, lk);
  faceMesh.material.color.setScalar(Math.min(1, lerp(1, 0.6, sstep(0.2, 0.8, k)) + (holding ? 0.28 * sstep(0.3, 0.8, k) : 0)));
  for (const L of lamps) {
    if (k < 0.25 && L.on) L.on = false;
    if ((k > 0.32 && !L.on && Math.hypot(focusP.x - L.base.x, focusP.z - L.base.z) < 5.5) || (tasks.sparks && k > 0.32 && !L.on)) { L.on = true; L.t = 0; }
    let lv = 0;
    if (L.on) { L.t += dt; lv = L.t < 0.6 ? ((Math.floor(L.t * 22) * 7 + L.i) % 3 ? 1 : 0.06) : 1; }
    L.light.intensity = 9 * lv * (1 + Math.sin(clock * 9 + L.base.x) * 0.03); L.glow.material.opacity = lv; L.bM.color.lerpColors(cBulbOff, cBulbOn, lv);
  }
  const a = ffG.attributes.position, near = holding && k > 0.4;
  lantern.getWorldPosition(tmpS);
  ffBase.forEach((b, i) => {
    const cur = ffCur[i];
    let tx = b.x + Math.sin(clock * 0.7 + i) * 0.3, ty = b.y + Math.sin(clock * 1.3 + i * 2.1) * 0.15, tz = b.z + Math.cos(clock * 0.6 + i * 1.7) * 0.3;
    if (near && i % 2 === 0 && Math.hypot(b.x - loco.pos.x, b.z - loco.pos.z) < 5) { const r = 0.45 + (i % 5) * 0.12, w = clock * (0.8 + (i % 4) * 0.25) + i; tx = tmpS.x + Math.cos(w) * r; ty = tmpS.y - 0.2 + Math.sin(w * 1.7) * 0.25; tz = tmpS.z + Math.sin(w) * r; }
    const f = 1 - Math.pow(0.35, dt); cur.x += (tx - cur.x) * f; cur.y += (ty - cur.y) * f; cur.z += (tz - cur.z) * f;
    a.setXYZ(i, cur.x, cur.y, cur.z);
  });
  a.needsUpdate = true;
  ffM.opacity = sstep(0.35, 0.7, k) * (0.65 + Math.sin(clock * 3) * 0.2);
  sparkGlowM.opacity = lerp(0.75, 1, k);
  waterU.uT.value = clock; WIND.uT.value = clock; TREEU.uT.value = clock;
  if (loco.state === 'splash' || loco.state === 'swim') WIND.uKai.value.set(0, -9, 0); else WIND.uKai.value.set(focusP.x, loco.state === 'kart' ? KART.y : loco.y, focusP.z);
  TREEU.uCam.value.copy(camera.position); TREEU.uKai.value.copy(focusP);
  { const cx = focusP.x - camera.position.x, cz = focusP.z - camera.position.z, cl = Math.hypot(cx, cz) || 1; GRASSU.uCen.value.set(focusP.x + cx / cl * 7, 0, focusP.z + cz / cl * 7); }
  for (const s of SWAY) { const w = Math.sin(clock * 1.3 + s.ph) * s.k + Math.sin(clock * 2.9 + s.ph * 2) * s.k * 0.35; s.g.rotation.z = w; s.g.rotation.x = w * 0.5; }
}

const SKY1 = ['#2c2b6b', '#a95f8f', '#f08a6e', '#ffb37a'].map(c => new THREE.Color(c)), SKY2 = ['#060a24', '#111a48', '#1d2862', '#2b3878'].map(c => new THREE.Color(c));
const HILL1 = new THREE.Color('#6a4f86'), HILL2 = new THREE.Color('#141a3c'), cTmp = new THREE.Color();
const CL1 = new THREE.Color('#f6a28c'), CL2 = new THREE.Color('#2a3366'), CLT1 = new THREE.Color('#ffd7b0'), CLT2 = new THREE.Color('#6f7fc0');
const STARS = Array.from({ length: 150 }, () => ({ x: rng(), y: rng(), r: 0.6 + rng() * 1.4, p: rng() * TAU }));
const CLOUDS = Array.from({ length: 7 }, (_, i) => ({ x: i / 7 + rng() * 0.08, y: 0.25 + rng() * 0.45, s: 0.6 + rng() * 0.7, sp: 0.004 + rng() * 0.004, b: Array.from({ length: 5 }, (_, j) => [(j - 2) * 0.55 + (rng() - 0.5) * 0.3, (rng() - 0.3) * 0.35 - Math.abs(j - 2) * 0.12, 0.45 + rng() * 0.35 - Math.abs(j - 2) * 0.07]) }));
const css = (c1, c2, t) => '#' + cTmp.lerpColors(c1, c2, t).getHexString();
function drawSky() {
  const w = bgc.width, h = bgc.height, k = nightK, sk = sstep(0.05, 0.8, k);
  tmpS.set(Math.sin(camYawS), 0, Math.cos(camYawS)).multiplyScalar(-60).add(camera.position); tmpS.y = 0;
  tmpS.project(camera);
  const hy = clamp((1 - tmpS.y) / 2, 0.05, 1.2) * h;
  const g = bgx.createLinearGradient(0, 0, 0, hy);
  [0, 0.55, 0.85, 1].forEach((o, i) => g.addColorStop(o, css(SKY1[i], SKY2[i], sk)));
  bgx.fillStyle = g; bgx.fillRect(0, 0, w, h);
  const st = sstep(0.45, 0.9, k);
  if (st > 0.01) {
    for (const s of STARS) {
      const sx = (((s.x - camYawS / TAU * 2.5) % 1) + 1) % 1 * w, sy = s.y * hy * 0.92;
      bgx.globalAlpha = st * (0.55 + 0.45 * Math.sin(clock * 2 + s.p)) * (1 - sy / hy * 0.6);
      bgx.fillStyle = '#ffffff'; bgx.fillRect(sx, sy, s.r * (w / 1400), s.r * (w / 1400));
    }
    bgx.globalAlpha = 1;
  }
  const disc = (dir, col, glow, alpha, rf) => {
    tmpS.copy(camera.position).addScaledVector(dir, 60).project(camera);
    if (tmpS.z >= 1 || alpha < 0.01) return;
    const sx = (tmpS.x + 1) / 2 * w, sy = (1 - tmpS.y) / 2 * h, r = Math.min(w, h) * rf;
    bgx.globalAlpha = alpha;
    const sg = bgx.createRadialGradient(sx, sy, 0, sx, sy, r * 6); sg.addColorStop(0, glow); sg.addColorStop(1, 'rgba(0,0,0,0)');
    bgx.fillStyle = sg; bgx.fillRect(0, 0, w, h);
    bgx.fillStyle = col; bgx.beginPath(); bgx.arc(sx, sy, r, 0, TAU); bgx.fill();
    bgx.globalAlpha = 1;
  };
  disc(dirFrom(SUN_AZ, lerp(0.12, -0.08, sstep(0, 0.5, k)), V(0, 0, 0)), '#fff1c9', 'rgba(255,200,140,0.7)', 1 - sstep(0.4, 0.55, k), 0.05);
  disc(dirFrom(MOON_AZ, 0.13, V(0, 0, 0)), '#eef2ff', 'rgba(150,170,255,0.35)', sstep(0.45, 0.7, k), 0.035);
  const cb = css(CL1, CL2, sk), ct = css(CLT1, CLT2, sk), U = Math.min(w, h) * 0.07;
  for (const c of CLOUDS) {
    const cx = ((((c.x + clock * c.sp - camYawS / TAU * 1.6) % 1.3) + 1.3) % 1.3 - 0.15) * w, cy = c.y * hy * 0.85;
    for (const [pass, col, dy] of [[0, ct, -0.06], [1, cb, 0]]) {
      bgx.fillStyle = col; bgx.globalAlpha = pass ? 0.92 : 0.85; bgx.beginPath();
      for (const [bx, by, br] of c.b) { const R = br * U * c.s; bgx.moveTo(cx + bx * U * c.s + R, cy + (by + dy) * U * c.s); bgx.arc(cx + bx * U * c.s, cy + (by + dy) * U * c.s, R, 0, TAU); }
      bgx.fill();
    }
    bgx.globalAlpha = 1;
  }
  bgx.fillStyle = css(HILL1, HILL2, sk);
  bgx.beginPath(); bgx.moveTo(0, hy);
  for (let x = 0; x <= w; x += w / 24) bgx.lineTo(x, hy - (Math.sin(x / w * 7 + camYawS * 3) * 0.5 + 0.6) * h * 0.035);
  bgx.lineTo(w, hy + 2); bgx.lineTo(0, hy + 2); bgx.fill();
}

let camYaw = 0, camYawS = 0, camPitch = 0.2, camPitchS = 0.2, lastDrag = -10;
const camT = V(0, 0, 0), camTS = V(START.x, 1, START.z), look = V(0, 0, 0);
let camFov = 44;
function updateCamera(dt) {
  if (loco.state === 'kart' && kartK >= 1) {
    const K = KART, sp = K.vel.length(), vy = Math.atan2(K.vel.x, K.vel.z), hd = sp > 2 ? vy : K.yaw;
    if (clock - lastDrag > 1.0) camYaw += wrapA(hd + Math.PI - camYaw) * (1 - Math.pow(0.12, dt)) * clamp(0.3 + sp / 5);
    camYawS += wrapA(camYaw - camYawS) * (1 - Math.pow(0.0005, dt));
    if (clock - lastDrag > 1.0) camPitch += (0.36 - camPitch) * (1 - Math.pow(0.3, dt));
    camPitchS += (camPitch - camPitchS) * (1 - Math.pow(0.001, dt));
    camT.set(K.pos.x + K.vel.x * 0.12 + Math.sin(K.yaw) * 2.2, K.y + 1.0, K.pos.z + K.vel.z * 0.12 + Math.cos(K.yaw) * 2.2);
    const fh = 1 - Math.pow(1e-6, dt);
    camTS.x += (camT.x - camTS.x) * fh; camTS.z += (camT.z - camTS.z) * fh; camTS.y += (camT.y - camTS.y) * (1 - Math.pow(0.005, dt));
    const dist = 9.4 + sp * 0.22, cp = Math.cos(camPitchS);
    camera.position.set(camTS.x + Math.sin(camYawS) * cp * dist, camTS.y + Math.sin(camPitchS) * dist, camTS.z + Math.cos(camYawS) * cp * dist);
    const gy = groundY(camera.position.x, camera.position.z) + 0.5; if (camera.position.y < gy) camera.position.y = gy;
    camFov += (44 + sp * 0.9 - camFov) * (1 - Math.pow(0.05, dt));
  } else {
    camFov += (44 - camFov) * (1 - Math.pow(0.05, dt));
    updateCameraWalk(dt);
  }
  if (shake > 0) { camera.position.x += (Math.random() - 0.5) * shake * 0.5; camera.position.y += (Math.random() - 0.5) * shake * 0.5; shake = Math.max(0, shake - dt * 1.6); }
  if (Math.abs(camera.fov - camFov) > 0.05) { camera.fov = camFov; camera.updateProjectionMatrix(); }
  camera.lookAt(camTS);
}
function updateCameraWalk(dt) {
  const d = wrapA(loco.yaw + Math.PI - camYaw);
  if (clock - lastDrag > 1.2 && loco.mv > 0.3 && Math.abs(d) < 2.2 && loco.state !== 'splash') camYaw += d * (1 - Math.pow(0.45, dt)) * loco.mv;
  if ((sitK > 0.5 || (loco.state === 'bench' && benchT > 1.2)) && clock - lastDrag > 1.2) camYaw += wrapA(loco.yaw + 0.5 - camYaw) * (1 - Math.pow(0.6, dt));
  camYawS += wrapA(camYaw - camYawS) * (1 - Math.pow(0.001, dt));
  camPitchS += (camPitch - camPitchS) * (1 - Math.pow(0.001, dt));
  const la = loco.state === 'ground' || loco.state === 'swim' ? clamp(loco.v, 0, 3) * 0.45 : 0;
  look.x += (fwd.x * la - look.x) * (1 - Math.pow(0.05, dt)); look.z += (fwd.z * la - look.z) * (1 - Math.pow(0.05, dt));
  camT.set(loco.pos.x + look.x, Math.max(loco.y, -0.15) + 1.05, loco.pos.z + look.z);
  const fh = 1 - Math.pow(1e-4, dt), fv = 1 - Math.pow(0.02, dt);
  camTS.x += (camT.x - camTS.x) * fh; camTS.z += (camT.z - camTS.z) * fh; camTS.y += (camT.y - camTS.y) * fv;
  const dist = 7.4, cp = Math.cos(camPitchS);
  camera.position.set(camTS.x + Math.sin(camYawS) * cp * dist, camTS.y + Math.sin(camPitchS) * dist, camTS.z + Math.cos(camYawS) * cp * dist);
  const gy = Math.max(groundY(camera.position.x, camera.position.z), -0.08) + 0.4; if (camera.position.y < gy) camera.position.y = gy;
}

const hint = document.getElementById('hint'), timeEl = document.getElementById('timeS'), timeV = document.getElementById('timeV'), toastEl = document.getElementById('toast');
const promptEl = document.getElementById('prompt'), promptTx = document.getElementById('promptTx'), promptK = document.getElementById('promptK'), actBtn = document.getElementById('actBtn'), gfxBtn = document.getElementById('gfx');
const cardEl = document.getElementById('card'), cardT = document.getElementById('cardT'), cardB = document.getElementById('cardB'), keysEl = document.getElementById('keys'), boostEl = document.getElementById('boost'), boostFill = document.getElementById('boostFill'), kartBtn = document.getElementById('kartBtn'), boostBtnEl = document.getElementById('boostBtn'), sndBtn = document.getElementById('snd');
const KEYS_WALK = keysEl.innerHTML, KEYS_KART = '<b>W</b> <b>S</b> drive · <b>A</b> <b>D</b> steer · <b>Space</b> drift · <b>Shift</b> boost · <b>F</b> hop out · drag to look';
sndBtn.onclick = () => { SND.init(); sndBtn.textContent = 'sound: ' + (SND.toggle() ? 'on' : 'off'); };
let toastT = 0;
function toast(t) { toastEl.textContent = t; toastEl.classList.add('on'); toastT = 1.6; }
const timeLabel = () => { timeV.textContent = nightK < 0.33 ? 'dusk' : nightK < 0.66 ? 'evening' : 'night'; };
timeEl.oninput = () => { timeT = timeEl.value / 100; };
let quality = /[?&]low\b/.test(location.search) ? 'low' : 'high', autoQ = quality === 'high';
function setQuality(q) {
  quality = q; post.on = q === 'high';
  grass.count = q === 'high' ? grass.userData.full : Math.floor(grass.userData.full * 0.4);
  sun.shadow.mapSize.set(q === 'high' ? 2048 : 1024, q === 'high' ? 2048 : 1024); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, q === 'high' ? 1.25 : 1)); resize();
  gfxBtn.textContent = 'graphics: ' + q;
}
gfxBtn.onclick = () => { autoQ = false; setQuality(quality === 'high' ? 'low' : 'high'); };
document.getElementById('restart').onclick = () => {
  if (loco.state === 'bench') exitBench();
  if (loco.state === 'kart') exitKart();
  respawn(V(START.x, 0, START.z), START.yaw);
  KART.pos.set(KART0.x, 0, KART0.z); KART.yaw = KART0.yaw; KART.vel.set(0, 0, 0); KART.y = groundY(KART0.x, KART0.z); KART.air = false; KART.boost = 1; KART.dist = 0;
  for (const p of PROPS) { p.pos.copy(p.init); p.home.copy(p.init); p.q.copy(p.q0); p.vel.set(0, 0, 0); p.w.set(0, 0, 0); p.sleep = true; p.support = p.support0; p.moved = false; p.coll.x = p.pos.x; p.coll.z = p.pos.z; p.mesh.position.copy(p.pos); p.mesh.quaternion.copy(p.q); } holding = false; holdBall = false; lanternRest.copy(benchLantern); lanternOnBench = true; timeT = 0; for (const L of lamps) L.on = false;
  ball.pos.copy(ball.home); ball.pos.y = groundY(ball.home.x, ball.home.z) + ball.r; ball.vel.set(0, 0, 0);
  for (const sp of SPARKS) { sp.got = false; sp.k = 1; sp.g.visible = true; } sparksGot = 0;
  for (const k in tasks) tasks[k] = false; camYaw = 0; lastSafe.set(START.x, 0, START.z); lastSafeYaw = START.yaw;
};
const taskEls = [...document.querySelectorAll('#tasks li')], sparkLi = document.querySelector('#tasks li[data-k="sparks"]');
function updateTasks() {
  if (!tasks.lookout && loco.state === 'ground' && loco.y > 1.0 && Math.hypot(loco.pos.x - PLAT.x, loco.pos.z - PLAT.z) < 4) { tasks.lookout = true; toast('What a view!'); }
  if (!tasks.stream && loco.state === 'ground' && loco.pos.z > streamZ(loco.pos.x) + 2.4 && Math.abs(loco.pos.x) < WB) { tasks.stream = true; toast('Made it across!'); }
  if (!tasks.crates && PROPS.filter(p => p.kind === 'crate' && p.moved).length >= 3) { tasks.crates = true; toast('Timber!'); }
  if (!tasks.beach && Math.hypot(focusP.x - LAKE.x, focusP.z - LAKE.z) < LAKE.r + 5) { tasks.beach = true; toast('Beach day!'); }
  sparkLi.textContent = `Collect the sparks ${sparksGot} / ${SPARKS.length}`;
  for (const el of taskEls) el.classList.toggle('done', !!tasks[el.dataset.k]);
}
let curAct = null;
let lastMode = '';
const nearKart = () => (loco.state === 'ground' || loco.state === 'crouch') && Math.hypot(loco.pos.x - KART.pos.x, loco.pos.z - KART.pos.z) < 2.3 && !KART.air;
function updatePrompt() {
  curAct = actionNow();
  const kp = !curAct && nearKart() && !holdBall;
  const show = !!curAct || kp;
  const mode = loco.state === 'kart' ? 'kart' : 'walk';
  if (mode !== lastMode) { lastMode = mode; keysEl.innerHTML = mode === 'kart' ? KEYS_KART : KEYS_WALK; boostEl.classList.toggle('on', mode === 'kart'); document.body.classList.toggle('driving', mode === 'kart'); }
  kartBtn.classList.toggle('on', kp || loco.state === 'kart'); kartBtn.textContent = loco.state === 'kart' ? 'out' : 'kart';
  if (mode === 'kart') boostFill.style.transform = `scaleX(${KART.boost.toFixed(3)})`;
  promptEl.classList.toggle('on', show); actBtn.classList.toggle('on', !!curAct);
  if (!show) return;
  promptK.textContent = kp ? 'F' : 'E';
  promptTx.textContent = kp ? 'Hop in the kart' : curAct[1]; if (curAct) actBtn.textContent = curAct[1].split(' ')[0];
  tmpS.set(loco.pos.x, loco.y + 2.6, loco.pos.z).project(camera);
  promptEl.style.transform = `translate(${((tmpS.x + 1) / 2 * innerWidth).toFixed(0)}px,${((1 - tmpS.y) / 2 * innerHeight).toFixed(0)}px) translate(-50%,-100%)`;
}

let drag = null;
canvas.addEventListener('pointerdown', e => { drag = { lx: e.clientX, ly: e.clientY, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); });
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.lx, dy = e.clientY - drag.ly; drag.lx = e.clientX; drag.ly = e.clientY;
  camYaw -= dx * 0.008; camPitch = clamp(camPitch + dy * 0.004, 0.03, 0.85); lastDrag = clock; canvas.classList.add('drag');
});
addEventListener('pointerup', e => { if (drag && e.pointerId === drag.id) { drag = null; canvas.classList.remove('drag'); } });
const joyEl = document.getElementById('joy'), knob = document.getElementById('knob'), jumpBtn = document.getElementById('jumpBtn');
let joyId = null;
const joyMove = e => { const r = joyEl.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } joy.x = x; joy.z = -y; knob.style.transform = `translate(${x * R * 0.6}px,${y * R * 0.6}px)`; };
joyEl.addEventListener('pointerdown', e => { joyId = e.pointerId; joyEl.setPointerCapture(e.pointerId); joy.on = true; joyMove(e); e.stopPropagation(); });
joyEl.addEventListener('pointermove', e => { if (e.pointerId === joyId) joyMove(e); });
const joyEnd = e => { if (e.pointerId !== joyId) return; joyId = null; joy.on = false; joy.x = joy.z = 0; knob.style.transform = ''; };
joyEl.addEventListener('pointerup', joyEnd); joyEl.addEventListener('pointercancel', joyEnd);
jumpBtn.addEventListener('pointerdown', e => { jumpReq = true; btnHold = true; e.stopPropagation(); });
addEventListener('pointerup', () => { btnHold = false; });
actBtn.addEventListener('pointerdown', e => { actReq = true; e.stopPropagation(); });
kartBtn.addEventListener('pointerdown', e => { kartReq = true; e.stopPropagation(); });
boostBtnEl.addEventListener('pointerdown', e => { boostBtn = true; e.stopPropagation(); });
addEventListener('pointerup', () => { boostBtn = false; });

function resize() {
  const pr = renderer.getPixelRatio();
  renderer.setSize(innerWidth, innerHeight, false);
  post.setSize(Math.round(innerWidth * pr), Math.round(innerHeight * pr));
  bgc.width = Math.round(innerWidth * pr); bgc.height = Math.round(innerHeight * pr);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
renderer.setClearColor(0x000000, 0);
setQuality(quality);

let prev = performance.now(), blinkT = 2.5, perfT = 0, perfN = 0, perfS = 0;
function frame(now) {
  const dt = clamp((now - prev) / 1000, 0, 0.05); prev = now;
  clock += dt;
  if (autoQ) { perfS += dt; perfN++; perfT += dt; if (perfT > 4) { if (perfS / perfN > 1 / 24 && clock > 6) { autoQ = false; setQuality('low'); toast('Graphics set to low for speed'); } perfT = perfS = perfN = 0; } }
  readInput();
  if (jumpReq) jumpBuf = 0.15;
  jumpBuf = Math.max(0, jumpBuf - dt); dbgHold = Math.max(0, dbgHold - dt);
  if (autoTime) timeT = Math.min(1, timeT + dt / 75);
  nightK = timeT; if (document.activeElement !== timeEl) timeEl.value = Math.round(timeT * 100); timeLabel();
  dizzyT = Math.max(0, dizzyT - dt); teeterT = Math.max(0, teeterT - dt); landT = Math.max(0, landT - dt); pickT = Math.max(0, pickT - dt); kickT = Math.max(0, kickT - dt); skidT = Math.max(0, skidT - dt); sparkT = Math.max(0, sparkT - dt);
  if (actReq) { actReq = false; doAction(actionNow()); }
  if (kartReq) { kartReq = false; if (loco.state === 'kart') { if (kartK >= 1 && !KART.air) exitKart(); } else if (nearKart() && !holdBall) enterKart(); }
  if (loco.state === 'ground' || loco.state === 'crouch') stepGround(dt);
  else if (loco.state === 'air') stepAir(dt);
  else if (loco.state === 'bench') stepBench(dt);
  else if (loco.state === 'swim') stepSwim(dt);
  else if (loco.state !== 'kart') stepSplash(dt);
  kartInput(); updateKart(dt);
  if (loco.state === 'kart') stepKart(dt);
  if (loco.state === 'kart') focusP.set(KART.pos.x, KART.y, KART.pos.z); else focusP.set(loco.pos.x, loco.y, loco.pos.z);
  jumpReq = false;
  const ol = loco.state === 'ground' && Math.abs(loco.pos.x - LOG.x) < LOG.hw + 0.06 && loco.pos.z > LOG.z0 && loco.pos.z < LOG.z1 && loco.y > 0.12 ? 1 : 0;
  onLogK += (ol - onLogK) * (1 - Math.pow(0.002, dt)); stanceW = lerp(1, 0.32, onLogK);
  const idleNow = loco.state === 'ground' && !isWater(loco.pos.x, loco.pos.z) && I.mag < 0.12 && loco.v < 0.05 && dizzyT <= 0 && landT <= 0 && onLogK < 0.1 && !holdBall;
  idleT = idleNow ? idleT + dt : 0;
  yawnK = sstep(6.5, 6.9, idleT) * (1 - sstep(8.0, 8.4, idleT));
  sitK += ((idleT > 8.2 ? 1 : 0) - sitK) * (1 - Math.pow(0.04, dt));
  const ry = gait(dt);
  poseTargets();
  const steps = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / steps;
  for (const s of springs) { for (let i = 0; i < steps; i++) { s.v += (s.k * (T[s.f] - s.x) - s.c * s.v) * h; s.x += s.v * h; } D[s.f] = s.x; }
  blinkT -= dt;
  if (blinkT < 0) { blink = Math.min(1, blink + dt / 0.05); if (blinkT < -0.11) blinkT = 2 + Math.random() * 3.5; } else blink = Math.max(0, blink - dt / 0.06);
  updateCamera(dt);
  updateOccluders(dt);
  apply(D, ry, dt);
  camera.updateMatrixWorld();
  updateLantern(dt);
  updateBall(dt);
  if (throwT > 0) throwT = Math.max(0, throwT - dt);
  updateSparks(dt);
  updateLight(dt);
  updateParticles(dt);
  updateFireworks(dt);
  updateRings(dt);
  updateProps(dt);
  updateSigns(dt);
  { const sd = Math.abs(focusP.z - streamZ(focusP.x)), ld = Math.hypot(focusP.x - LAKE.x, focusP.z - LAKE.z) - LAKE.r; SND.update(dt, { kart: loco.state === 'kart', thr: KART.thr, spd: KART.vel.length() * (loco.state === 'kart' ? 1 : 0), boost: KIN.boost && KART.boost > 0.02 && KIN.thr > 0 ? 1 : 0, skid: loco.state === 'kart' ? KART.skid : 0, night: nightK, water: 1 - sstep(2.5, 10, Math.min(sd, ld)) }); }
  const kg = groundY(loco.pos.x, loco.pos.z), kh = Math.max(0, loco.y - kg);
  kaiBlob.position.set(loco.pos.x, kg + 0.02, loco.pos.z); kaiBlob.scale.setScalar(0.8 * (1 - clamp(kh / 2.5) * 0.5)); kaiBlob.material.opacity = 0.34 * (1 - clamp(kh / 2)) * (loco.state === 'splash' || loco.state === 'swim' || loco.state === 'kart' || isWater(loco.pos.x, loco.pos.z) ? 0 : 1);
  const bg = isWater(ball.pos.x, ball.pos.z) ? -9 : groundY(ball.pos.x, ball.pos.z), bh = Math.max(0, ball.pos.y - ball.r - bg);
  ballBlob.position.set(ball.pos.x, bg + 0.02, ball.pos.z); ballBlob.material.opacity = 0.3 * (1 - clamp(bh / 1.5));
  stars3.forEach((m, i) => { m.visible = dizzyT > 0.1; if (m.visible) { const w = clock * 6 + i * TAU / 3; m.position.set(headP.x + Math.cos(w) * 0.42, headP.y + 0.62, headP.z + Math.sin(w) * 0.42); m.rotation.y = clock * 5; } });
  updateTasks();
  updatePrompt();
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) toastEl.classList.remove('on'); }
  drawSky();
  post.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__dbg = {
  loco, feet, T, D, tasks, ball, lamps, COLL, SPARKS, post, root, renderer, scene, grass, sun,
  input: (x, z, walk) => { dbgIn = x === null ? null : { x, z, walk }; },
  jump: (hold = 0.35) => { jumpReq = true; dbgHold = hold; },
  act: () => { actReq = true; },
  fire: () => { fireT = 2.6; },
  quality: q => { autoQ = false; setQuality(q); },
  setTime: k => { timeT = k; },
  auto: on => { autoTime = on; },
  tp: (x, z, yaw = loco.yaw) => { if (loco.state === 'bench') exitBench(); if (loco.state === 'kart') exitKart(); respawn(V(x, 0, z), yaw); },
  kart: () => { kartReq = true; }, KART, PROPS, SIGN, SND, BR, RAMP, LAKE, ROAD,
  kartTo: (x, z, yaw) => { KART.pos.set(x, 0, z); KART.yaw = yaw; KART.vel.set(0, 0, 0); KART.y = groundY(x, z); },
  boost: on => { boostBtn = on; },
  setCam: (y, p) => { camYaw = camYawS = y; if (p !== undefined) camPitch = camPitchS = p; },
  state: () => ({ st: loco.state, x: +loco.pos.x.toFixed(2), y: +loco.y.toFixed(2), z: +loco.pos.z.toFixed(2), v: +loco.v.toFixed(2), yaw: +loco.yaw.toFixed(2), holding, holdBall, sparks: sparksGot, q: quality, act: curAct && curAct[0], kart: { x: +KART.pos.x.toFixed(2), z: +KART.pos.z.toFixed(2), y: +KART.y.toFixed(2), v: +KART.vel.length().toFixed(2), air: KART.air, maxAir: +KART.maxAir.toFixed(2) }, tasks: { ...tasks } })
};
