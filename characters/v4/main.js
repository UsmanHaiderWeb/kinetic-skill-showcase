import * as THREE from '../vendor/three.module.js';

const canvas = document.getElementById('c');
const bgc = document.getElementById('bg'), bgx = bgc.getContext('2d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));

const hemi = new THREE.HemisphereLight(0x9fb2ff, 0x40304a, 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffb070, 2.5);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 0.5, far: 30 });
sun.shadow.bias = -0.0015; sun.shadow.normalBias = 0.025;
scene.add(sun, sun.target);
scene.fog = new THREE.Fog(0xf3a77a, 9, 32);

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

const WB = 13.5;
const rng = (s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(11);
const streamZ = x => 5 + Math.sin(x * 0.35) * 0.6;
const PLAT = { x: 0, z: -9, r0: 4, r1: 5, h: 1.2 };
const STAIR = { x: 0, w: 1.5, z0: -2.6, n: 8, d: 0.3, h: 0.15 };
STAIR.z1 = STAIR.z0 - STAIR.n * STAIR.d;
const STONES = [{ x: 2.15, z: 4.75, r: 0.36, top: 0.1 }, { x: 2.3, z: 5.42, r: 0.37, top: 0.12 }, { x: 2.2, z: 6.09, r: 0.36, top: 0.1 }];
const LOG = { x: -4, hw: 0.17, z0: 2.6, z1: 6.2, top: 0.2 };
const PATHS = [
  [[0, 0.8], [0, -2.5]],
  [[0, 0.8], [-1.7, 1.7], [-4, 2.5]],
  [[0, 0.8], [1.3, 2.3], [2.2, 4.0]],
  [[-4, 6.3], [-4.3, 7.8], [-1.5, 9.2], [1.2, 8.6], [2.3, 6.6]],
  [[0, -5.0], [0, -7.4], [-1.0, -9.6]]
];
function segD(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz;
  const t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / L);
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
}
function pathD(x, z) { let d = Infinity; for (const P of PATHS) for (let i = 0; i < P.length - 1; i++) d = Math.min(d, segD(x, z, P[i], P[i + 1])); return d; }
function terrain(x, z) {
  const pr = Math.hypot(x - PLAT.x, z - PLAT.z);
  const plat = PLAT.h * (1 - sstep(PLAT.r0, PLAT.r1, pr));
  const sd = Math.abs(z - streamZ(x));
  const rr = Math.hypot(x, z);
  const hm = sstep(1.6, 3.2, sd) * sstep(5.6, 7.5, pr) * sstep(1.8, 4.5, rr);
  const hills = ((Math.sin(x * 0.42 + 1.3) * Math.cos(z * 0.37 - 0.4) + 1) * 0.17 + (Math.sin(x * 0.93 + z * 0.71) + 1) * 0.04) * hm + Math.max(0, rr - 11) * 0.28;
  return lerp(-0.45, plat + hills, sstep(0.85, 1.45, sd));
}
function solidTop(x, z) {
  let h = -Infinity;
  if (Math.abs(x - STAIR.x) < STAIR.w / 2 && z < STAIR.z0 && z > STAIR.z1) h = Math.ceil((STAIR.z0 - z) / STAIR.d) * STAIR.h;
  for (const s of STONES) if (Math.hypot(x - s.x, z - s.z) < s.r) h = Math.max(h, s.top);
  if (Math.abs(x - LOG.x) < LOG.hw && z > LOG.z0 && z < LOG.z1) h = Math.max(h, LOG.top);
  return h;
}
const groundY = (x, z) => Math.max(terrain(x, z), solidTop(x, z));
const isWater = (x, z) => terrain(x, z) < -0.06 && solidTop(x, z) === -Infinity;

const TS = 54, TN = 216;
{
  const g = new THREE.PlaneGeometry(TS, TS, TN, TN); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  const cA = new THREE.Color(0x6fae5e), cB = new THREE.Color(0x4f8d4a), cP = new THREE.Color(0xdcbc8e), cS = new THREE.Color(0xcdb68a), cR = new THREE.Color(0x8c7f78), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    p.setY(i, terrain(x, z));
    c.lerpColors(cA, cB, 0.5 + 0.5 * Math.sin(x * 1.3 + Math.cos(z * 1.1) * 2.2) * Math.cos(z * 0.9 - x * 0.4));
    const sd = Math.abs(z - streamZ(x));
    c.lerp(cS, 1 - sstep(1.35, 1.75, sd));
    const pr = Math.hypot(x - PLAT.x, z - PLAT.z);
    c.lerp(cR, sstep(3.85, 4.15, pr) * (1 - sstep(4.85, 5.15, pr)));
    c.lerp(cP, 1 - sstep(0.3, 0.46, pathD(x, z)));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = toon(0xffffff, false); m.vertexColors = true;
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; scene.add(mesh);
}
const waterU = { uT: { value: 0 } };
{
  const g = new THREE.PlaneGeometry(TS, 4.6, 140, 1); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + streamZ(p.getX(i)));
  const m = new THREE.MeshToonMaterial({ color: 0x3f9bd6, gradientMap: grad, transparent: true, opacity: 0.8, depthWrite: false });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, waterU);
    s.vertexShader = 'varying vec3 vWP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = 'uniform float uT; varying vec3 vWP;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float st = smoothstep(0.88, 1.0, sin(vWP.x * 2.2 - uT * 1.7 + sin(vWP.z * 3.1 + vWP.x * 0.7) * 1.8));\noutgoingLight += vec3(0.6, 0.8, 0.95) * st * 0.35;\n#include <opaque_fragment>');
  };
  const w = new THREE.Mesh(g, m); w.position.y = -0.08; w.renderOrder = 2; scene.add(w);
}
const stoneM = toon(0xa79d9b, false);
for (let k = 1; k <= STAIR.n; k++) {
  const top = k * STAIR.h, hh = top + 0.7;
  const m = part(new THREE.BoxGeometry(STAIR.w, hh, STAIR.d), stoneM, scene, { p: [STAIR.x, top - hh / 2, STAIR.z0 - STAIR.d * (k - 0.5)], out: OUT_S });
  m.receiveShadow = true;
}
for (const s of STONES) { const m = part(new THREE.CylinderGeometry(s.r, s.r * 1.12, 0.6, 14), stoneM, scene, { p: [s.x, s.top - 0.3, s.z], out: OUT_S }); m.receiveShadow = true; }
{
  const m = part(new THREE.CylinderGeometry(0.17, 0.17, LOG.z1 - LOG.z0, 16), toon(0x7d5638, false), scene, { p: [LOG.x, LOG.top - 0.17, (LOG.z0 + LOG.z1) / 2], r: [Math.PI / 2, 0, 0], out: OUT_S });
  m.receiveShadow = true;
  for (const z of [LOG.z0, LOG.z1]) part(new THREE.CircleGeometry(0.165, 16), toon(0xc9a072, false), scene, { p: [LOG.x, LOG.top - 0.17, z + (z === LOG.z0 ? -0.001 : 0.001)], r: [0, z === LOG.z0 ? Math.PI : 0, 0], out: null, shadow: false });
}

const COLL = [], occl = [];
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,230,170,1)'); r.addColorStop(0.25, 'rgba(255,190,110,0.55)'); r.addColorStop(1, 'rgba(255,160,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.6, 'rgba(255,255,255,0.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();

const BENCH = { x: -2.6, z: 0.7 };
BENCH.y = groundY(BENCH.x, BENCH.z); BENCH.yaw = Math.atan2(0 - BENCH.x, 0.8 - BENCH.z);
const bench = new THREE.Group(); bench.position.set(BENCH.x, BENCH.y, BENCH.z); bench.rotation.y = BENCH.yaw; scene.add(bench);
{
  const wood = toon(0x9a6a43, false), iron = toon(0x2d2a3a, false);
  part(new THREE.BoxGeometry(1.2, 0.07, 0.4), wood, bench, { p: [0, 0.42, 0], out: OUT_S });
  part(new THREE.BoxGeometry(1.2, 0.26, 0.05), wood, bench, { p: [0, 0.67, -0.2], r: [-0.12, 0, 0], out: OUT_S });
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

const ball = { pos: V(2.8, 0, -0.3), vel: V(), r: 0.2, wt: 0, home: V(2.8, 0, -0.3) };
ball.pos.y = groundY(ball.pos.x, ball.pos.z) + ball.r;
const ballMesh = new THREE.Group(); scene.add(ballMesh);
part(new THREE.SphereGeometry(ball.r, 24, 16), toon(0xff5d5d, false), ballMesh, { out: OUT_S });
part(new THREE.TorusGeometry(ball.r * 1.003, 0.035, 8, 32), toon(0xfff7ec, false), ballMesh, { out: null });
part(new THREE.TorusGeometry(ball.r * 1.003, 0.035, 8, 32), toon(0xfff7ec, false), ballMesh, { r: [Math.PI / 2, 0, 0], out: null });
ballMesh.position.copy(ball.pos);

const LAMPP = [[0.7, -1.3], [-1.5, 2.35], [2.0, 2.55], [0.7, -7.6], [-4.75, 7.5], [0.0, 9.45]];
const lamps = [];
const postM = toon(0x2d2a3a, false);
LAMPP.forEach(([x, z], i) => {
  const y = groundY(x, z);
  let gx = pathD(x + 0.05, z) - pathD(x - 0.05, z), gz = pathD(x, z + 0.05) - pathD(x, z - 0.05);
  const gl = Math.hypot(gx, gz) || 1; gx /= -gl; gz /= -gl;
  const g = new THREE.Group(); g.position.set(x, y - 0.03, z); scene.add(g);
  part(new THREE.CylinderGeometry(0.045, 0.07, 3.3, 10), postM, g, { p: [0, 1.65, 0], out: OUT_S });
  const hx = gx * 0.55, hz = gz * 0.55, LH = 3.2;
  const arm = part(new THREE.CylinderGeometry(0.024, 0.024, 0.56, 8), postM, g, { p: [hx / 2, LH + 0.1, hz / 2], out: OUT_S });
  arm.quaternion.setFromUnitVectors(V(0, 1, 0), V(hx, 0, hz).normalize());
  const bM = new THREE.MeshBasicMaterial({ color: 0x4a4038 });
  part(new THREE.SphereGeometry(0.1, 14, 10), bM, g, { p: [hx, LH, hz], out: OUT_S, shadow: false });
  part(new THREE.ConeGeometry(0.17, 0.14, 12, 1, true), postM, g, { p: [hx, LH + 0.1, hz], out: null, shadow: false });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
  glow.position.set(hx, LH, hz); glow.scale.setScalar(1.6); g.add(glow);
  const light = new THREE.PointLight(0xffb35c, 0, 6.5, 1.6); light.position.set(hx, LH - 0.1, hz); g.add(light);
  lamps.push({ i, light, glow, bM, base: V(x, y, z), pos: V(x + hx, y + 1.4, z + hz), on: false, t: 0 });
  occl.push({ g, r: 0.4 }); COLL.push({ x, z, r: 0.1 });
});

const treeAt = (x, z, s, coll = true) => {
  const g = new THREE.Group(); g.position.set(x, groundY(x, z) - 0.05, z); g.rotation.y = rng() * TAU; scene.add(g);
  part(new THREE.CylinderGeometry(0.06 * s, 0.09 * s, 0.6 * s, 8), toon(0x6b4630, false), g, { p: [0, 0.3 * s, 0], out: OUT_S, shadow: false });
  part(new THREE.ConeGeometry(0.55 * s, 1.0 * s, 10), toon(0x2f7a4a, false), g, { p: [0, 0.95 * s, 0], shadow: false });
  part(new THREE.ConeGeometry(0.42 * s, 0.8 * s, 10), toon(0x3a8c55, false), g, { p: [0, 1.4 * s, 0], shadow: false });
  if (coll) { occl.push({ g, r: 0.6 * s }); COLL.push({ x, z, r: 0.09 * s + 0.06, tree: true }); }
};
{
  const placed = [];
  treeAt(2.0, -10.3, 2.4); placed.push([2.0, -10.3]);
  let tries = 0;
  while (placed.length < 26 && tries++ < 4000) {
    const a = rng() * TAU, r = 3 + rng() * 10;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (pathD(x, z) < 1.3 || Math.abs(z - streamZ(x)) < 2.1) continue;
    const pr = Math.hypot(x - PLAT.x, z - PLAT.z);
    if (pr > 3.2 && pr < 6.0) continue;
    if (Math.abs(x) < 1.8 && z < -1.2 && z > -5.6) continue;
    if (Math.hypot(x - BENCH.x, z - BENCH.z) < 1.9 || Math.hypot(x - ball.pos.x, z - ball.pos.z) < 2.2) continue;
    if (LAMPP.some(([lx, lz]) => Math.hypot(x - lx, z - lz) < 1.3)) continue;
    if (placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.7)) continue;
    placed.push([x, z]); treeAt(x, z, 1.4 + rng() * 0.9);
  }
  for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + rng() * 0.15, r = 14.6 + rng() * 4; treeAt(Math.cos(a) * r, Math.sin(a) * r, 1.8 + rng() * 1.0, false); }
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
  _oc.set(camera.position.x, 0, camera.position.z); _ok.set(loco.pos.x, 0, loco.pos.z);
  const dx = _ok.x - _oc.x, dz = _ok.z - _oc.z, L2s = dx * dx + dz * dz || 1e-6;
  for (const o of occl) {
    const px = o.g.position.x - _oc.x, pz = o.g.position.z - _oc.z;
    const t = (px * dx + pz * dz) / L2s;
    const tc = clamp(t, 0, 1), ex = px - dx * tc, ez = pz - dz * tc, d = Math.sqrt(ex * ex + ez * ez);
    const ft = Math.min(1 - (t < 0.97 ? 1 : 0) * (1 - sstep(o.r, o.r + 0.45, d)) * 0.88, 1 - (1 - sstep(o.r + 0.9, o.r + 2.4, Math.hypot(px, pz))) * 0.88);
    o.f += (ft - o.f) * (1 - Math.pow(0.0005, dt));
    const solid = o.f > 0.97;
    for (const m of o.mats) { m.opacity = solid ? 1 : o.f; m.depthWrite = solid; }
    for (const m of o.outs) m.visible = solid;
  }
}

const FF = 70, ffG = new THREE.BufferGeometry(), ffP = new Float32Array(FF * 3), ffBase = [], ffCur = [];
for (let i = 0; i < FF; i++) {
  const L = lamps[i % lamps.length].pos;
  const b = i % 3 === 0 ? V((rng() - 0.5) * 16, 0, (rng() - 0.5) * 16) : V(L.x + (rng() - 0.5) * 2.6, 0, L.z + (rng() - 0.5) * 2.6);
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
const stars3 = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.055), new THREE.MeshBasicMaterial({ color: 0xffe14d })); m.visible = false; scene.add(m); return m; });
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
const loco = { pos: V(START.x, 0, START.z), yaw: START.yaw, v: 0, yr: 0, ph: 0, moving: false, yawErr: 0, accel: 0, mv: 0, run: 0, y: 0, vy: 0, vel: V(0, 0, 0), state: 'ground', slope: 0, peak: 0 };
loco.y = groundY(loco.pos.x, loco.pos.z);
const feet = legs.map(l => ({ s: l.s, pos: V(0, 0, 0), st: 0, t: 0, dur: 0.3, from: V(0, 0, 0), lift: 0.08, pf: 0 }));
const tmpA = V(0, 0, 0), tmpB = V(0, 0, 0), fwd = V(0, 0, 1);
let stanceW = 1, onLogK = 0, holding = false, pickT = 0, kickT = 0, kickCD = 0, dizzyT = 0, teeterT = 0, landT = 0, landHeavy = 0, idleT = 0, yawnK = 0, sitK = 0, splashT = 0, crouchT = 0, settleCD = 0, safeT = 0;
let timeT = 0, autoTime = true, nightK = 0;
const lastSafe = V(START.x, 0, START.z); let lastSafeYaw = START.yaw;
const hipG = (s, out) => { const c = Math.cos(loco.yaw), sn = Math.sin(loco.yaw); const x = loco.pos.x + c * HIPX * stanceW * s, z = loco.pos.z - sn * HIPX * stanceW * s; return out.set(x, groundY(x, z) + ANK, z); };
const plantFeet = () => { for (const f of feet) { hipG(f.s, f.pos); f.st = 0; f.t = 0; } };
fwd.set(Math.sin(loco.yaw), 0, Math.cos(loco.yaw)); plantFeet();
const sqS = springs.find(s => s.f === 'sq');
const tasks = { lantern: false, lookout: false, stream: false, ball: false };

const keys = {}; let jumpReq = false, dbgIn = null;
const joy = { x: 0, z: 0, on: false };
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === ' ' && !keys[k]) jumpReq = true;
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
}

function tryMove(dx, dz) {
  const nx = loco.pos.x + dx, nz = loco.pos.z + dz, L = Math.hypot(dx, dz) || 1e-6;
  const ax = nx + dx / L * 0.16, az = nz + dz / L * 0.16;
  if (Math.hypot(nx, nz) > WB && Math.hypot(nx, nz) > Math.hypot(loco.pos.x, loco.pos.z)) return 'wall';
  if (isWater(ax, az)) return 'water';
  if (groundY(ax, az) - groundY(loco.pos.x, loco.pos.z) > 0.24) return 'wall';
  for (const c of COLL) { const d1 = Math.hypot(nx - c.x, nz - c.z); if (d1 < c.r + 0.26 && d1 < Math.hypot(loco.pos.x - c.x, loco.pos.z - c.z)) return c.tree ? 'tree' : 'wall'; }
  loco.pos.x = nx; loco.pos.z = nz; return 'ok';
}
function moveGround(dt) {
  if (loco.v < 1e-4) return;
  const dx = fwd.x * loco.v * dt, dz = fwd.z * loco.v * dt;
  const r = tryMove(dx, dz);
  if (r === 'ok') return;
  if (r === 'tree' && loco.v > 1.3) {
    dizzyT = 1.8; loco.v = 0; loco.pos.addScaledVector(fwd, -0.1);
    burst(tmpA.copy(loco.pos).add(V(fwd.x * 0.3, loco.y + 1.5, fwd.z * 0.3)), 0xffe14d, 10, 1.2, 1.5, 0.4); toast('Bonk!'); return;
  }
  if (r === 'water' && loco.v > 0.45 && teeterT <= 0) teeterT = 0.9;
  const full = Math.hypot(dx, dz), ax = (x, z) => Math.hypot(x, z) > 0.35 * full && tryMove(x, z) === 'ok';
  const ok = Math.abs(dx) > Math.abs(dz) ? (ax(dx, 0) || ax(0, dz)) : (ax(0, dz) || ax(dx, 0));
  if (!ok) loco.v = 0; else loco.v *= 0.97;
}

function steerGround(dt) {
  let heading = loco.yaw, vd = 0;
  const locked = dizzyT > 0 || (landHeavy && landT > 0) || sitK > 0.25 || teeterT > 0;
  if (!locked && I.mag > 0.12) { heading = Math.atan2(I.x, I.z); vd = I.walk ? 0.78 : lerp(0.6, 2.05, clamp((I.mag - 0.12) / 0.75)); }
  if (onLogK > 0.5) vd = Math.min(vd, 0.72);
  vd *= 1 - 0.3 * clamp(loco.slope, 0, 1);
  const e = wrapA(heading - loco.yaw);
  loco.yawErr = e;
  let vT = vd * (1 - sstep(0.7, 1.25, Math.abs(e)));
  if (Math.abs(e) > 1.1 && loco.v < 0.3) vT = 0;
  const dv = clamp(vT - loco.v, -3.4 * dt, 2.1 * dt);
  loco.accel = dt > 0 ? dv / dt : 0;
  loco.v += dv;
  const mr = lerp(5.4, 3.6, loco.run);
  const yrT = clamp(e * 7, -mr, mr) * (Math.abs(e) < 0.02 && loco.v < 0.05 ? 0 : 1);
  loco.yr += (yrT - loco.yr) * (1 - Math.pow(0.0005, dt));
  loco.yaw += loco.yr * dt;
  fwd.set(Math.sin(loco.yaw), 0, Math.cos(loco.yaw));
  if (onLogK > 0.3 && Math.abs(loco.pos.x - LOG.x) < 0.3) loco.pos.x += (LOG.x - loco.pos.x) * (1 - Math.pow(0.02, dt));
  moveGround(dt);
}
function startAir(vy, sp) {
  loco.state = 'air'; loco.vy = vy; loco.peak = loco.y;
  loco.vel.set(fwd.x * sp, 0, fwd.z * sp);
  for (const f of feet) f.st = 2;
  sitK = 0; idleT = 0;
}
function stepGround(dt) {
  steerGround(dt);
  const gc = groundY(loco.pos.x, loco.pos.z);
  if (loco.state === 'ground' && (loco.y - gc > 0.28 || (loco.v > 0.2 && gc - groundY(loco.pos.x + fwd.x * 0.2, loco.pos.z + fwd.z * 0.2) > 0.24))) { startAir(0.4, Math.max(loco.v, 0.7)); return; }
  if (jumpReq && loco.state === 'ground' && dizzyT <= 0 && !(landHeavy && landT > 0) && sitK < 0.3) { loco.state = 'crouch'; crouchT = 0.11; idleT = 0; }
  if (loco.state === 'crouch') {
    crouchT -= dt;
    if (crouchT <= 0) { startAir(4.4, Math.max(loco.v, I.mag > 0.2 ? 0.9 : 0)); sqS.v -= 3.5; return; }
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
  const ac = 2.6 * dt;
  if (I.mag > 0.12) { loco.vel.x += I.x * ac; loco.vel.z += I.z * ac; }
  let hs = Math.hypot(loco.vel.x, loco.vel.z);
  if (hs > 2.3) { loco.vel.x *= 2.3 / hs; loco.vel.z *= 2.3 / hs; hs = 2.3; }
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
      loco.state = 'splash'; splashT = 1.25; loco.y = Math.max(loco.y, -0.2);
      burst(tmpA.set(loco.pos.x, -0.05, loco.pos.z), 0xcfeeff, 34, 2.2, 3.2); burst(tmpA, 0x6fc3f0, 20, 1.4, 2.4);
      toast('Splash!'); return;
    }
    const fall = loco.peak - g;
    loco.y = g; loco.state = 'ground'; loco.vy = 0;
    landHeavy = fall > 1.0 ? 1 : 0; landT = landHeavy ? 0.6 : 0.16;
    loco.v = hs * (landHeavy ? 0.1 : 0.85);
    sqS.v += landHeavy ? 7 : 2 + fall * 2;
    if (fall > 0.4) burst(tmpA.set(loco.pos.x, g + 0.05, loco.pos.z), 0xd8c09a, landHeavy ? 22 : 10, landHeavy ? 1.8 : 1.1, 1.0, 0.6);
    plantFeet(); settleCD = 0.15;
  }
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
  if (splashT <= 0) respawn(lastSafe, lastSafeYaw);
}

function landing(f, moving, duty, cycleT, out) {
  hipG(f.s, out);
  if (moving) { const rem = (1 - f.t) * f.dur; out.addScaledVector(fwd, loco.v * (rem + duty * cycleT * 0.5)); }
  out.y = groundY(out.x, out.z) + ANK;
  return out;
}
function startSwing(f, dur, lift) { f.st = 1; f.t = 0; f.dur = dur; f.lift = lift; f.from.copy(f.pos); }
const eio = u => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
function airFeet(dt) {
  const c = Math.cos(loco.yaw), sn = Math.sin(loco.yaw), rising = loco.vy > 0.5, spl = loco.state === 'splash';
  feet.forEach((f, i) => {
    const lx = f.s * HIPX; let ly, lz;
    if (spl) { ly = HIP_Y - 0.33; lz = Math.sin(clock * 13 + i * Math.PI) * 0.1; }
    else if (rising) { ly = i === 0 ? HIP_Y - 0.2 : HIP_Y - 0.31; lz = i === 0 ? 0.15 : -0.12; }
    else { ly = HIP_Y - 0.35; lz = i === 0 ? 0.08 : -0.03; }
    tmpA.set(loco.pos.x + lx * c + lz * sn, loco.y + ly, loco.pos.z - lx * sn + lz * c);
    f.st = 2; f.pos.lerp(tmpA, 1 - Math.pow(1e-6, dt));
  });
  loco.mv = 0; loco.run = 0;
  return HIP_Y;
}
function gait(dt) {
  if (loco.state === 'air' || loco.state === 'splash') return airFeet(dt);
  const v = loco.v;
  loco.mv = sstep(0.06, 0.35, v); loco.run = sstep(0.95, 1.6, v);
  const SL = lerp(0.6, 1.15, loco.run) * lerp(1, 0.72, onLogK) * (1 - 0.25 * clamp(loco.slope, 0, 1)), duty = lerp(0.6, 0.36, loco.run);
  const moving = v > 0.1;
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
  if (!moving && settleCD <= 0 && sitK < 0.01 && feet.every(f => f.st === 0)) {
    let pick = -1, pd = 0.05;
    feet.forEach((f, i) => { const d = f.pos.distanceTo(hipG(f.s, tmpA)); if (d > pd) { pd = d; pick = i; } });
    if (pick >= 0) startSwing(feet[pick], 0.24, 0.06);
  }
  feet.forEach((f, i) => {
    const fp = (loco.ph + i * 0.5) % 1;
    if (f.st === 0 && moving) {
      const crossed = f.pf <= fp ? (f.pf < duty && fp >= duty) : (f.pf < duty || fp >= duty);
      if (crossed) startSwing(f, clamp((1 - duty) * cycleT, 0.13, 0.45), lerp(0.07, 0.13, loco.run));
    }
    if (f.st === 1) {
      f.t = Math.min(1, f.t + dt / f.dur);
      const tg = landing(f, moving, duty, cycleT, tmpA), u = eio(f.t);
      f.pos.x = lerp(f.from.x, tg.x, u); f.pos.z = lerp(f.from.z, tg.z, u);
      f.pos.y = lerp(f.from.y, tg.y, u) + Math.sin(Math.PI * f.t) * (f.lift + Math.max(0, tg.y - f.from.y) * 0.7);
      f.pos.y = Math.max(f.pos.y, groundY(f.pos.x, f.pos.z) + ANK);
      if (f.t >= 1) { f.st = 0; f.pos.copy(tg); if (!moving) settleCD = 0.08; }
    }
    f.pf = fp;
  });
  const base = HIP_Y - 0.02 * loco.mv - 0.07 * loco.run;
  const walkBob = -0.02 * Math.cos(4 * Math.PI * loco.ph), runBob = -0.05 * Math.cos(4 * Math.PI * (loco.ph - duty / 2));
  let ry = base + loco.mv * lerp(walkBob, runBob, loco.run);
  if (loco.state === 'crouch') ry -= 0.1;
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
  const Lm = L1 + L2 - 0.008;
  for (const f of feet) if (f.st === 0) { hipG(f.s, tmpA); const h = Math.hypot(f.pos.x - tmpA.x, f.pos.z - tmpA.z); ry = Math.min(ry, f.pos.y + Math.sqrt(Math.max(0, Lm * Lm - h * h)) - loco.y + 0.02); }
  return ry;
}

function poseTargets() {
  Object.assign(T, DEF);
  const mv = loco.mv, run = loco.run, c = Math.cos(TAU * loco.ph);
  const air = loco.state === 'air', spl = loco.state === 'splash';
  const A = lerp(0.5, 1.0, run);
  T.aFL = -c * A * mv; T.aFR = c * A * mv;
  T.elL = 0.25 + mv * (0.2 + 0.2 * Math.max(0, -c)) + run * 1.15;
  T.elR = 0.25 + mv * (0.2 + 0.2 * Math.max(0, c)) + run * 1.15;
  T.aUL = T.aUR = 0.14 + 0.12 * run;
  T.lnX = mv * (0.05 + 0.2 * run) + clamp(loco.accel * 0.05, -0.12, 0.12) + clamp(loco.slope, -0.6, 0.8) * 0.35 * mv;
  T.lnZ = -clamp(loco.yr * loco.v * 0.09, -0.3, 0.3);
  T.tY = -0.1 * c * mv * (1 + 0.6 * run);
  T.spY = 0.16 * c * mv * (1 + 0.4 * run);
  T.spX = 0.03 * mv + 0.06 * run;
  T.hX = -T.lnX * 0.7 - T.spX * 0.5;
  const camErr = wrapA(Math.atan2(camera.position.x - loco.pos.x, camera.position.z - loco.pos.z) - loco.yaw);
  const lead = clamp(loco.yawErr * 0.75, -0.75, 0.75);
  const idleLook = (1 - mv) * 0.55 * (1 - sitK) * (air || spl ? 0 : 1);
  T.hY = lead * (1 - idleLook) + clamp(camErr * 0.6, -0.7, 0.7) * idleLook;
  T.lkX = clamp(loco.yawErr * 1.4, -1, 1) * (1 - idleLook) + clamp(camErr, -1, 1) * idleLook;
  T.lkW = 0.9;
  T.sm = 0.42 + 0.15 * run; T.det = 0.35 * run; T.mo = 0.14 * run + 0.04 * mv; T.bl = 0.3 + 0.25 * run;
  const br = Math.sin(clock * 1.7) * 0.03 * (1 - mv); T.shL += br; T.shR += br; T.spX += br * 0.5;
  if (holding) { T.aFR = 0.38 + c * 0.12 * mv; T.elR = 0.8; T.aUR = 0.22; }
  if (onLogK > 0.02) {
    const k = onLogK, w = Math.sin(clock * 2.1) * 0.18;
    T.aUL = lerp(T.aUL, 1.3 + w, k); T.elL = lerp(T.elL, 0.15, k); T.aFL = lerp(T.aFL, 0.1, k);
    if (!holding) { T.aUR = lerp(T.aUR, 1.3 - w, k); T.elR = lerp(T.elR, 0.15, k); T.aFR = lerp(T.aFR, 0.1, k); }
    T.lnZ += w * 0.3 * k; T.det = lerp(T.det, 0.55, k); T.sm = lerp(T.sm, 0.05, k); T.lkY = lerp(T.lkY, -0.6, k); T.hX += 0.18 * k;
  }
  if (loco.state === 'crouch') { T.sq = 0.22; T.lnX += 0.2; T.aFL = -0.7; T.elL = 0.3; if (!holding) { T.aFR = -0.7; T.elR = 0.3; } T.det = 0.6; }
  if (air) {
    const up = loco.vy > 0.3, fallBig = loco.peak - loco.y > 0.9 && loco.vy < -1;
    T.aUL = up ? 0.55 : 1.15; T.aFL = up ? 1.35 : 0.35; T.elL = up ? 0.45 : 0.7;
    if (holding) { T.aUR = 0.45; T.aFR = 0.5; T.elR = 0.9; } else { T.aUR = T.aUL; T.aFR = T.aFL; T.elR = T.elL; }
    T.lnX = up ? 0.12 : -0.05; T.sm = 0.95; T.mo = 0.35; T.bl = 0.6; T.spk = up ? 0.6 : 0;
    if (fallBig) { const f = Math.sin(clock * 20) * 0.35; T.aUL = 2.0 + f; if (!holding) T.aUR = 2.0 - f; T.pu = 0.55; T.mo = 0.7; T.sm = -0.2; T.spk = 0; T.bL = T.bR = 1; }
  }
  if (spl) { const f = Math.sin(clock * 16) * 0.3; T.aUL = 2.3 + f; T.aUR = holding ? 0.6 : 2.3 - f; T.elL = T.elR = 0.3; T.pu = 0.5; T.mo = 0.8; T.sm = -0.3; T.bL = T.bR = 1; }
  if (landT > 0) {
    const e = landHeavy ? clamp(landT / 0.6) : clamp(landT / 0.16), k = landHeavy ? 1 : 0.4;
    T.sq += 0.28 * e * k; T.lnX += 0.35 * e * k; T.aUL += 0.9 * e * k; if (!holding) T.aUR += 0.9 * e * k;
    if (landHeavy) { T.eo = 0.05; T.mwv = 1; T.mo = 0.2; T.sm = -0.3; }
  }
  if (teeterT > 0) {
    const e = clamp(teeterT / 0.25) * clamp((0.9 - teeterT) / 0.12), w = clock * 17;
    T.aUL = lerp(T.aUL, 1.3, e); T.aFL = lerp(T.aFL, Math.sin(w) * 1.3, e);
    if (!holding) { T.aUR = lerp(T.aUR, 1.3, e); T.aFR = lerp(T.aFR, Math.sin(w + 1.5) * 1.3, e); }
    T.lnX = lerp(T.lnX, 0.16 + Math.sin(clock * 7) * 0.1, e); T.pu = lerp(1, 0.6, e); T.mo = lerp(T.mo, 0.45, e); T.sm = lerp(T.sm, -0.2, e); T.bL = T.bR = e;
  }
  if (dizzyT > 0) {
    const e = clamp(dizzyT / 0.3) * clamp((1.8 - dizzyT) / 0.15);
    T.swl = e > 0.4 ? 1 : 0; T.mwv = e > 0.4 ? 1 : 0; T.hZ += Math.sin(clock * 5) * 0.35 * e; T.lnZ += Math.sin(clock * 4 + 1) * 0.1 * e;
    T.aUL = lerp(T.aUL, 0.35, e); T.aUR = lerp(T.aUR, holding ? 0.22 : 0.35, e);
  }
  if (pickT > 0) {
    const e = clamp(pickT / 0.3) * clamp((1.3 - pickT) / 0.15);
    T.spk = Math.max(T.spk, e); T.sm = lerp(T.sm, 1, e); T.mo = lerp(T.mo, 0.35, e); T.bl = lerp(T.bl, 0.8, e);
    T.aUR = lerp(T.aUR, 0.9, e); T.aFR = lerp(T.aFR, 1.0, e); T.elR = lerp(T.elR, 0.9, e); T.hZ += 0.1 * e;
  }
  if (kickT > 0) { const e = clamp(kickT / 0.6); T.sm = lerp(T.sm, 0.95, e); T.mo = lerp(T.mo, 0.3, e); T.hap = e > 0.5 ? 1 : 0; }
  if (yawnK > 0.01) {
    const e = yawnK;
    T.aUL = lerp(T.aUL, 2.5, e); T.elL = lerp(T.elL, 0.5, e);
    if (!holding) { T.aUR = lerp(T.aUR, 2.5, e); T.elR = lerp(T.elR, 0.5, e); }
    T.hX += -0.35 * e; T.mo = lerp(T.mo, 0.95, e); T.sm = lerp(T.sm, -0.1, e); T.eo = lerp(1, 0.05, e); T.spX -= 0.12 * e;
  }
  if (sitK > 0.01) {
    const e = sitK;
    T.lnX = lerp(T.lnX, -0.15, e); T.aFL = lerp(T.aFL, 0.6, e); T.elL = lerp(T.elL, 0.6, e);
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
  actor.rotation.set(0, loco.yaw, 0);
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

const hand = V(0, 0, 0), handPrev = V(0, 0, 0), handV = V(0, 0, 0), handVPrev = V(0, 0, 0), handA = V(0, 0, 0);
const pend = { a: 0, va: 0, b: 0, vb: 0 };
function updateLantern(dt) {
  if (!holding) {
    lantern.position.copy(benchLantern); lantern.rotation.set(0, 0, 0);
    if (loco.state === 'ground' && Math.hypot(loco.pos.x - BENCH.x, loco.pos.z - BENCH.z) < 1.05) {
      holding = true; pickT = 1.3; tasks.lantern = true; toast('Got the lantern!');
      burst(tmpA.copy(benchLantern), 0xffe2a0, 16, 1.0, 1.4, 0.3);
      arms[1].wr.getWorldPosition(handPrev); handVPrev.set(0, 0, 0);
    }
    return;
  }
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

function updateBall(dt) {
  const b = ball;
  kickCD -= dt;
  const dx = b.pos.x - loco.pos.x, dz = b.pos.z - loco.pos.z, d = Math.hypot(dx, dz) || 1e-4;
  if (d < 0.46 && Math.abs(b.pos.y - b.r - loco.y) < 0.6 && loco.state !== 'splash') {
    const nx = dx / d, nz = dz / d, along = (fwd.x * nx + fwd.z * nz) * loco.v;
    if (along > 0.35 && kickCD <= 0) {
      const p = 1.3 + loco.v * 1.7;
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
  if (rr > WB + 0.5) { const nx = b.pos.x / rr, nz = b.pos.z / rr; b.pos.x = nx * (WB + 0.5); b.pos.z = nz * (WB + 0.5); const vn = b.vel.x * nx + b.vel.z * nz; if (vn > 0) { b.vel.x -= nx * vn * 1.6; b.vel.z -= nz * vn * 1.6; } }
  const water = isWater(b.pos.x, b.pos.z);
  let g = water ? -0.1 + Math.sin(clock * 3) * 0.015 : groundY(b.pos.x, b.pos.z) + b.r;
  if (!water && g - b.r > oy - b.r + 0.2) { b.pos.x = ox; b.pos.z = oz; b.vel.x *= -0.5; b.vel.z *= -0.5; g = groundY(ox, oz) + b.r; }
  if (b.pos.y < g) {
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
  if (b.wt > 6 || Math.abs(b.pos.x) > WB + 1) { b.pos.copy(b.home); b.pos.y = groundY(b.home.x, b.home.z) + b.r + 0.6; b.vel.set(0, 0, 0); b.wt = 0; burst(tmpA.copy(b.pos), 0xffffff, 12, 1, 1, 0.3); }
  const hs = Math.hypot(b.vel.x, b.vel.z);
  if (hs > 1e-3) { tmpB.set(b.vel.z / hs, 0, -b.vel.x / hs); ballMesh.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(tmpB, hs * dt / b.r)); }
  ballMesh.position.copy(b.pos);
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
  sun.position.set(loco.pos.x, loco.y, loco.pos.z).addScaledVector(lightDir, 12); sun.target.position.set(loco.pos.x, loco.y, loco.pos.z);
  sun.color.lerpColors(cSunW, cMoon, mk);
  sun.intensity = 2.5 * (1 - sstep(0, 0.5, k)) + 0.75 * sstep(0.45, 0.85, k);
  hemi.intensity = lerp(1.15, 0.5, sstep(0.1, 0.8, k)); hemi.color.lerpColors(cHs1, cHs2, k); hemi.groundColor.lerpColors(cHg1, cHg2, k);
  scene.fog.color.lerpColors(cFog1, cFog2, sstep(0.1, 0.8, k)); scene.fog.near = lerp(9, 7, k); scene.fog.far = lerp(32, 25, k);
  RIM.uRimCol.value.lerpColors(cRimW, cRimC, mk); RIM.uRimK.value = lerp(1, 0.75, mk);
  RIM.uRimDir.value.copy(lightDir).transformDirection(camera.matrixWorldInverse);
  const lk = sstep(0.15, 0.75, k);
  lanternLight.intensity = lerp(0.6, 3.2, lk); lanternGlow.material.opacity = lerp(0.35, 1, lk); paperM.color.lerpColors(cPap1, cPap2, lk);
  faceMesh.material.color.setScalar(Math.min(1, lerp(1, 0.6, sstep(0.2, 0.8, k)) + (holding ? 0.28 * sstep(0.3, 0.8, k) : 0)));
  for (const L of lamps) {
    if (k < 0.25 && L.on) L.on = false;
    if (k > 0.32 && !L.on && Math.hypot(loco.pos.x - L.base.x, loco.pos.z - L.base.z) < 3.4) { L.on = true; L.t = 0; }
    let lv = 0;
    if (L.on) { L.t += dt; lv = L.t < 0.6 ? ((Math.floor(L.t * 22) * 7 + L.i) % 3 ? 1 : 0.06) : 1; }
    L.light.intensity = 5 * lv * (1 + Math.sin(clock * 9 + L.base.x) * 0.03); L.glow.material.opacity = lv; L.bM.color.lerpColors(cBulbOff, cBulbOn, lv);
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
  waterU.uT.value = clock;
}

const SKY1 = ['#2c2b6b', '#a95f8f', '#f08a6e', '#ffb37a'].map(c => new THREE.Color(c)), SKY2 = ['#060a24', '#111a48', '#1d2862', '#2b3878'].map(c => new THREE.Color(c));
const HILL1 = new THREE.Color('#6a4f86'), HILL2 = new THREE.Color('#141a3c'), cTmp = new THREE.Color();
const STARS = Array.from({ length: 150 }, () => ({ x: rng(), y: rng(), r: 0.6 + rng() * 1.4, p: rng() * TAU }));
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
  bgx.fillStyle = css(HILL1, HILL2, sk);
  bgx.beginPath(); bgx.moveTo(0, hy);
  for (let x = 0; x <= w; x += w / 24) bgx.lineTo(x, hy - (Math.sin(x / w * 7 + camYawS * 3) * 0.5 + 0.6) * h * 0.035);
  bgx.lineTo(w, hy + 2); bgx.lineTo(0, hy + 2); bgx.fill();
}

let camYaw = 0, camYawS = 0, camPitch = 0.2, camPitchS = 0.2, lastDrag = -10;
const camT = V(0, 0, 0), camTS = V(START.x, 1, START.z);
function updateCamera(dt) {
  const d = wrapA(loco.yaw + Math.PI - camYaw);
  if (clock - lastDrag > 1.2 && loco.mv > 0.3 && Math.abs(d) < 2.2 && loco.state !== 'splash') camYaw += d * (1 - Math.pow(0.45, dt)) * loco.mv;
  if (sitK > 0.5 && clock - lastDrag > 1.2) camYaw += wrapA(loco.yaw + 0.5 - camYaw) * (1 - Math.pow(0.6, dt));
  camYawS += wrapA(camYaw - camYawS) * (1 - Math.pow(0.001, dt));
  camPitchS += (camPitch - camPitchS) * (1 - Math.pow(0.001, dt));
  camT.set(loco.pos.x, Math.max(loco.y, -0.15) + 0.95, loco.pos.z);
  const fh = 1 - Math.pow(1e-4, dt), fv = 1 - Math.pow(0.02, dt);
  camTS.x += (camT.x - camTS.x) * fh; camTS.z += (camT.z - camTS.z) * fh; camTS.y += (camT.y - camTS.y) * fv;
  const dist = 5.6, cp = Math.cos(camPitchS);
  camera.position.set(camTS.x + Math.sin(camYawS) * cp * dist, camTS.y + Math.sin(camPitchS) * dist, camTS.z + Math.cos(camYawS) * cp * dist);
  const gy = groundY(camera.position.x, camera.position.z) + 0.4; if (camera.position.y < gy) camera.position.y = gy;
  camera.lookAt(camTS);
}

const hint = document.getElementById('hint'), timeEl = document.getElementById('timeS'), timeV = document.getElementById('timeV'), toastEl = document.getElementById('toast');
let toastT = 0;
function toast(t) { toastEl.textContent = t; toastEl.classList.add('on'); toastT = 1.6; }
const timeLabel = () => { timeV.textContent = nightK < 0.33 ? 'dusk' : nightK < 0.66 ? 'evening' : 'night'; };
timeEl.oninput = () => { timeT = timeEl.value / 100; };
document.getElementById('restart').onclick = () => {
  respawn(V(START.x, 0, START.z), START.yaw); holding = false; timeT = 0; for (const L of lamps) L.on = false;
  ball.pos.copy(ball.home); ball.pos.y = groundY(ball.home.x, ball.home.z) + ball.r; ball.vel.set(0, 0, 0);
  for (const k in tasks) tasks[k] = false; camYaw = 0; lastSafe.set(START.x, 0, START.z); lastSafeYaw = START.yaw;
};
const taskEls = [...document.querySelectorAll('#tasks li')];
function updateTasks() {
  if (!tasks.lookout && loco.state === 'ground' && loco.y > 1.0 && Math.hypot(loco.pos.x - PLAT.x, loco.pos.z - PLAT.z) < 4) { tasks.lookout = true; toast('What a view!'); }
  if (!tasks.stream && loco.state === 'ground' && loco.pos.z > streamZ(loco.pos.x) + 1.4 && Math.abs(loco.pos.x) < WB) { tasks.stream = true; toast('Made it across!'); }
  for (const el of taskEls) el.classList.toggle('done', !!tasks[el.dataset.k]);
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
jumpBtn.addEventListener('pointerdown', e => { jumpReq = true; e.stopPropagation(); });

function resize() {
  const pr = Math.min(devicePixelRatio, 1.25);
  renderer.setSize(innerWidth, innerHeight, false);
  bgc.width = Math.round(innerWidth * pr); bgc.height = Math.round(innerHeight * pr);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

let prev = performance.now(), blinkT = 2.5;
function frame(now) {
  const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
  clock += dt;
  readInput();
  if (autoTime) timeT = Math.min(1, timeT + dt / 75);
  nightK = timeT; if (document.activeElement !== timeEl) timeEl.value = Math.round(timeT * 100); timeLabel();
  dizzyT = Math.max(0, dizzyT - dt); teeterT = Math.max(0, teeterT - dt); landT = Math.max(0, landT - dt); pickT = Math.max(0, pickT - dt); kickT = Math.max(0, kickT - dt);
  if (loco.state === 'ground' || loco.state === 'crouch') stepGround(dt);
  else if (loco.state === 'air') stepAir(dt);
  else stepSplash(dt);
  jumpReq = false;
  const ol = loco.state === 'ground' && Math.abs(loco.pos.x - LOG.x) < LOG.hw + 0.06 && loco.pos.z > LOG.z0 && loco.pos.z < LOG.z1 && loco.y > 0.12 ? 1 : 0;
  onLogK += (ol - onLogK) * (1 - Math.pow(0.002, dt)); stanceW = lerp(1, 0.32, onLogK);
  const idleNow = loco.state === 'ground' && I.mag < 0.12 && loco.v < 0.05 && dizzyT <= 0 && landT <= 0 && onLogK < 0.1;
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
  updateLight(dt);
  updateParticles(dt);
  stars3.forEach((m, i) => { m.visible = dizzyT > 0.1; if (m.visible) { const w = clock * 6 + i * TAU / 3; m.position.set(headP.x + Math.cos(w) * 0.42, headP.y + 0.62, headP.z + Math.sin(w) * 0.42); m.rotation.y = clock * 5; } });
  updateTasks();
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) toastEl.classList.remove('on'); }
  drawSky();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__dbg = {
  loco, feet, T, D, tasks, ball, lamps, COLL,
  input: (x, z, walk) => { dbgIn = x === null ? null : { x, z, walk }; },
  jump: () => { jumpReq = true; },
  setTime: k => { timeT = k; },
  auto: on => { autoTime = on; },
  tp: (x, z, yaw = loco.yaw) => respawn(V(x, 0, z), yaw),
  setCam: (y, p) => { camYaw = camYawS = y; if (p !== undefined) camPitch = camPitchS = p; },
  state: () => ({ st: loco.state, x: +loco.pos.x.toFixed(2), y: +loco.y.toFixed(2), z: +loco.pos.z.toFixed(2), v: +loco.v.toFixed(2), yaw: +loco.yaw.toFixed(2), holding, sitK: +sitK.toFixed(2), onLogK: +onLogK.toFixed(2), tasks: { ...tasks } })
};
