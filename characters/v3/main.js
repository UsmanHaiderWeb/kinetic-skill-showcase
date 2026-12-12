import * as THREE from '../vendor/three.module.js';

const canvas = document.getElementById('c');
const bgc = document.getElementById('bg'), bgx = bgc.getContext('2d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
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

const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), toon(0x5f9e57, false));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

const PATH = new THREE.CatmullRomCurve3([V(-4.2, 0, -0.6), V(-2.6, 0, -3.1), V(0.4, 0, -3.3), V(3.4, 0, -2.0), V(4.3, 0, 0.9), V(2.4, 0, 3.0), V(-0.4, 0, 2.2), V(-2.4, 0, 3.2), V(-4.1, 0, 2.0)], true, 'centripetal');
const PLEN = PATH.getLength();
{
  const N = 400, W = 0.38, pos = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, p = PATH.getPointAt(u % 1), t = PATH.getTangentAt(u % 1);
    const n = V(-t.z, 0, t.x).normalize();
    pos.push(p.x + n.x * W, 0.006, p.z + n.z * W, p.x - n.x * W, 0.006, p.z - n.z * W);
    if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, toon(0xd9b98c, false)); m.receiveShadow = true; scene.add(m);
  if (g.attributes.normal.getY(0) < 0) { idx.reverse(); g.setIndex(idx); g.computeVertexNormals(); }
}

const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,230,170,1)'); r.addColorStop(0.25, 'rgba(255,190,110,0.55)'); r.addColorStop(1, 'rgba(255,160,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const lamps = [], occl = [];
const postM = toon(0x2d2a3a, false), bulbM = new THREE.MeshBasicMaterial({ color: 0xffe6a8 });
for (let i = 0; i < 6; i++) {
  const u = (i + 0.35) / 6, p = PATH.getPointAt(u), t = PATH.getTangentAt(u);
  const side = i % 2 ? 1 : -1, n = V(-t.z, 0, t.x).normalize().multiplyScalar(0.62 * side);
  const g = new THREE.Group(); g.position.set(p.x + n.x, 0, p.z + n.z); scene.add(g);
  part(new THREE.CylinderGeometry(0.045, 0.07, 3.3, 10), postM, g, { p: [0, 1.65, 0], out: OUT_S });
  const hx = -n.x / 0.62 * 0.55, hz = -n.z / 0.62 * 0.55, LH = 3.2;
  const arm = part(new THREE.CylinderGeometry(0.024, 0.024, 0.56, 8), postM, g, { p: [hx / 2, LH + 0.1, hz / 2], out: OUT_S });
  arm.quaternion.setFromUnitVectors(V(0, 1, 0), V(hx, 0, hz).normalize());
  part(new THREE.SphereGeometry(0.1, 14, 10), bulbM, g, { p: [hx, LH, hz], out: OUT_S, shadow: false });
  part(new THREE.ConeGeometry(0.17, 0.14, 12, 1, true), postM, g, { p: [hx, LH + 0.1, hz], out: null, shadow: false });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.position.set(hx, LH, hz); glow.scale.setScalar(1.5); g.add(glow);
  const light = new THREE.PointLight(0xffb35c, 5, 6, 1.6); light.position.set(hx, LH - 0.1, hz); g.add(light);
  lamps.push({ light, glow, bulb: bulbM, pos: g.position.clone().add(V(hx, 1.4, hz)) });
  occl.push({ g, r: 0.4 });
}
for (let i = 0; i < 14; i++) {
  const a = i / 14 * TAU + 0.3, r = 9 + (i % 3) * 1.8;
  const g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r * 0.85); scene.add(g);
  const s = 1.5 + (i % 4) * 0.3;
  part(new THREE.CylinderGeometry(0.06 * s, 0.09 * s, 0.6 * s, 8), toon(0x6b4630, false), g, { p: [0, 0.3 * s, 0], out: OUT_S, shadow: false });
  part(new THREE.ConeGeometry(0.55 * s, 1.0 * s, 10), toon(0x2f7a4a, false), g, { p: [0, 0.95 * s, 0], shadow: false });
  part(new THREE.ConeGeometry(0.42 * s, 0.8 * s, 10), toon(0x3a8c55, false), g, { p: [0, 1.4 * s, 0], shadow: false });
  occl.push({ g, r: 0.6 * s });
}
for (const o of occl) {
  o.mats = []; o.outs = []; o.f = 1;
  o.g.traverse(m => {
    if (!m.isMesh) return;
    if (m.material === OUT_S || m.material === OUT) { o.outs.push(m); return; }
    m.material = m.material.clone(); m.material.transparent = true; o.mats.push(m.material);
  });
}
const _oc = V(), _ok = V();
function updateOccluders(dt) {
  _oc.set(camera.position.x, 0, camera.position.z); _ok.set(loco.pos.x, 0, loco.pos.z);
  const dx = _ok.x - _oc.x, dz = _ok.z - _oc.z, L2s = dx * dx + dz * dz || 1e-6;
  for (const o of occl) {
    const px = o.g.position.x - _oc.x, pz = o.g.position.z - _oc.z;
    const t = (px * dx + pz * dz) / L2s;
    const tc = clamp(t, 0, 1), ex = px - dx * tc, ez = pz - dz * tc, d = Math.sqrt(ex * ex + ez * ez);
    const between = t < 0.97 ? 1 : 0;
    const ft = 1 - between * (1 - sstep(o.r, o.r + 0.45, d)) * 0.82;
    o.f += (ft - o.f) * (1 - Math.pow(0.0005, dt));
    const solid = o.f > 0.97;
    for (const m of o.mats) { m.opacity = solid ? 1 : o.f; m.depthWrite = solid; }
    for (const m of o.outs) m.visible = solid;
  }
}
const FF = 60, ffG = new THREE.BufferGeometry(), ffP = new Float32Array(FF * 3), ffBase = [];
for (let i = 0; i < FF; i++) { const L = lamps[i % lamps.length].pos; const b = V(L.x + (Math.random() - 0.5) * 2.4, 0.3 + Math.random() * 1.6, L.z + (Math.random() - 0.5) * 2.4); ffBase.push(b); }
ffG.setAttribute('position', new THREE.BufferAttribute(ffP, 3));
const ffM = new THREE.PointsMaterial({ map: glowTex, size: 0.09, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xfff1a0 });
scene.add(new THREE.Points(ffG, ffM));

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

const loco = { pos: V(0, 0, 0), yaw: 0, v: 0, yr: 0, ph: 0, moving: false, yawErr: 0, accel: 0, mv: 0, run: 0 };
const feet = legs.map(l => ({ s: l.s, pos: V(), st: 0, t: 0, dur: 0.3, from: V(), lift: 0.08, pf: 0 }));
const tmpA = V(0, 0, 0), tmpB = V(0, 0, 0), fwd = V(0, 0, 1);
const hipG = (s, out) => { const c = Math.cos(loco.yaw), sn = Math.sin(loco.yaw); return out.set(loco.pos.x + c * HIPX * s, ANK, loco.pos.z - sn * HIPX * s); };
let pathU = 0;
{ const p = PATH.getPointAt(0), t = PATH.getTangentAt(0); loco.pos.copy(p); loco.yaw = Math.atan2(t.x, t.z); for (const f of feet) hipG(f.s, f.pos); }

let mode = 'walk', speedK = 0.22, sunAz = 200 * Math.PI / 180, settleCD = 0;
const target = V(0, 0, 0); let hasTarget = false, arrived = true, waveT = 0;
const marker = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.22, 32), new THREE.MeshBasicMaterial({ color: 0xffb35c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
marker.rotation.x = -Math.PI / 2; marker.visible = false; scene.add(marker);
const speedOf = k => k < 0.04 ? 0 : lerp(0.45, 2.1, (k - 0.04) / 0.96);

function steer(dt) {
  let heading = loco.yaw, vd = 0;
  if (mode === 'walk') {
    let best = pathU, bd = Infinity;
    for (let k = -8; k <= 30; k++) { const u = (pathU + k * 0.0025 + 1) % 1; const d = PATH.getPointAt(u).distanceToSquared(loco.pos); if (d < bd) { bd = d; best = u; } }
    pathU = best;
    const tp = PATH.getPointAt((pathU + 0.75 / PLEN) % 1);
    heading = Math.atan2(tp.x - loco.pos.x, tp.z - loco.pos.z);
    vd = speedOf(speedK);
  } else {
    const d = hasTarget ? Math.hypot(target.x - loco.pos.x, target.z - loco.pos.z) : 0;
    if (hasTarget && d > 0.12) {
      heading = Math.atan2(target.x - loco.pos.x, target.z - loco.pos.z);
      vd = Math.min(d > 2.4 ? 2.0 : 0.62, d * 1.3 + 0.08);
      arrived = false;
    } else {
      if (!arrived) { arrived = true; waveT = 1.9; }
      heading = Math.atan2(camera.position.x - loco.pos.x, camera.position.z - loco.pos.z);
      vd = 0;
    }
  }
  const e = wrapA(heading - loco.yaw);
  loco.yawErr = e;
  let vT = vd * (1 - sstep(0.7, 1.25, Math.abs(e)));
  if (mode === 'follow' && Math.abs(e) > 1.1 && loco.v < 0.3) vT = 0;
  const dv = clamp(vT - loco.v, -2.8 * dt, 1.6 * dt);
  loco.accel = dt > 0 ? dv / dt : 0;
  loco.v += dv;
  const mr = lerp(3.4, 2.2, loco.run);
  const yrT = clamp(e * 5, -mr, mr) * (Math.abs(e) < 0.02 && loco.v < 0.05 ? 0 : 1);
  loco.yr += (yrT - loco.yr) * (1 - Math.pow(0.002, dt));
  loco.yaw += loco.yr * dt;
  fwd.set(Math.sin(loco.yaw), 0, Math.cos(loco.yaw));
  loco.pos.addScaledVector(fwd, loco.v * dt);
}

function landing(f, moving, duty, cycleT, out) {
  hipG(f.s, out);
  if (moving) { const rem = (1 - f.t) * f.dur; out.addScaledVector(fwd, loco.v * (rem + duty * cycleT * 0.5)); }
  return out;
}
function startSwing(f, dur, lift) { f.st = 1; f.t = 0; f.dur = dur; f.lift = lift; f.from.copy(f.pos); }
const eio = u => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;

function gait(dt) {
  const v = loco.v;
  loco.mv = sstep(0.06, 0.35, v); loco.run = sstep(0.95, 1.6, v);
  const SL = lerp(0.6, 1.15, loco.run), duty = lerp(0.6, 0.36, loco.run);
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
  if (!moving && settleCD <= 0 && feet.every(f => f.st === 0)) {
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
      const tg = landing(f, moving, duty, cycleT, tmpA);
      f.pos.lerpVectors(f.from, tg, eio(f.t));
      f.pos.y = ANK + Math.sin(Math.PI * f.t) * f.lift;
      if (f.t >= 1) { f.st = 0; f.pos.copy(tg); f.pos.y = ANK; if (!moving) settleCD = 0.08; }
    }
    f.pf = fp;
  });
  const base = HIP_Y - 0.02 * loco.mv - 0.07 * loco.run;
  const walkBob = -0.02 * Math.cos(4 * Math.PI * loco.ph), runBob = -0.05 * Math.cos(4 * Math.PI * (loco.ph - duty / 2));
  let ry = base + loco.mv * lerp(walkBob, runBob, loco.run);
  const Lm = L1 + L2 - 0.008;
  for (const f of feet) if (f.st === 0) { hipG(f.s, tmpA); const h = Math.hypot(f.pos.x - tmpA.x, f.pos.z - tmpA.z); ry = Math.min(ry, ANK + Math.sqrt(Math.max(0, Lm * Lm - h * h)) + 0.02); }
  return ry;
}

function poseTargets() {
  Object.assign(T, DEF);
  const mv = loco.mv, run = loco.run, c = Math.cos(TAU * loco.ph);
  const A = lerp(0.5, 1.0, run);
  T.aFL = -c * A * mv; T.aFR = c * A * mv;
  T.elL = 0.25 + mv * (0.2 + 0.2 * Math.max(0, -c)) + run * 1.15;
  T.elR = 0.25 + mv * (0.2 + 0.2 * Math.max(0, c)) + run * 1.15;
  T.aUL = T.aUR = 0.14 + 0.12 * run;
  T.lnX = mv * (0.05 + 0.2 * run) + clamp(loco.accel * 0.05, -0.12, 0.12);
  T.lnZ = -clamp(loco.yr * loco.v * 0.09, -0.3, 0.3);
  T.tY = -0.1 * c * mv * (1 + 0.6 * run);
  T.spY = 0.16 * c * mv * (1 + 0.4 * run);
  T.spX = 0.03 * mv + 0.06 * run;
  T.hX = -T.lnX * 0.7 - T.spX * 0.5;
  const camErr = wrapA(Math.atan2(camera.position.x - loco.pos.x, camera.position.z - loco.pos.z) - loco.yaw);
  const lead = clamp(loco.yawErr * 0.75, -0.75, 0.75);
  const idleLook = (1 - mv) * (mode === 'follow' ? 1 : 0.4);
  T.hY = lead * (1 - idleLook) + clamp(camErr * 0.6, -0.7, 0.7) * idleLook;
  T.lkX = clamp(loco.yawErr * 1.4, -1, 1) * (1 - idleLook) + clamp(camErr, -1, 1) * idleLook;
  T.lkW = 0.9;
  T.sm = 0.42 + 0.15 * run; T.det = 0.35 * run; T.mo = 0.14 * run + 0.04 * mv; T.bl = 0.3 + 0.25 * run;
  const br = Math.sin(clock * 1.7) * 0.03 * (1 - mv); T.shL += br; T.shR += br; T.spX += br * 0.5;
  if (waveT > 0) {
    const e = clamp(waveT / 0.3) * clamp((1.9 - waveT) / 0.25);
    const w = Math.sin(clock * 13);
    T.aUR = lerp(T.aUR, 1.35, e); T.aFR = lerp(T.aFR, 0.25, e); T.elR = lerp(T.elR, 0.15, e); T.elZR = lerp(T.elZR, 1.5 + w * 0.42, e); T.haR = lerp(T.haR, 0.2 + w * 0.3, e);
    T.sm = lerp(T.sm, 1, e); T.mo = lerp(T.mo, 0.3, e); T.hap = e > 0.5 ? 1 : 0; T.bl = lerp(T.bl, 0.8, e); T.hZ += 0.12 * e; T.lnZ += 0.05 * e;
  }
}

const ahoS = { x: 0, z: 0, vx: 0, vz: 0 }, scS = { a: 0.3, va: 0, b: 0.2, vb: 0, s: 0, vs: 0 };
const headP = V(0, 0, 0), headPrev = V(0, 0, 0), headV = V(0, 0, 0), headVPrev = V(0, 0, 0), headA = V(0, 0, 0);
const neckP = V(0, 0, 0), neckPrev = V(0, 0, 0), neckV = V(0, 0, 0);
const hipL = V(0, 0, 0), tgL = V(0, 0, 0);

function apply(d, ry, dt) {
  actor.position.set(loco.pos.x, 0, loco.pos.z);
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

const sunDir = V(0, 0, 0), tmpS = V(0, 0, 0);
function updateLight() {
  const el = 0.26;
  sunDir.set(Math.cos(el) * Math.sin(sunAz), Math.sin(el), Math.cos(el) * Math.cos(sunAz));
  sun.position.copy(loco.pos).addScaledVector(sunDir, 12); sun.target.position.copy(loco.pos);
  RIM.uRimDir.value.copy(sunDir).transformDirection(camera.matrixWorldInverse);
  for (const L of lamps) { const fl = 1 + Math.sin(clock * 9 + L.pos.x) * 0.03; L.light.intensity = 5 * fl; }
  const a = ffG.attributes.position;
  ffBase.forEach((b, i) => a.setXYZ(i, b.x + Math.sin(clock * 0.7 + i) * 0.3, b.y + Math.sin(clock * 1.3 + i * 2.1) * 0.15, b.z + Math.cos(clock * 0.6 + i * 1.7) * 0.3));
  a.needsUpdate = true;
  ffM.opacity = 0.6 + Math.sin(clock * 3) * 0.2;
}

function drawSky() {
  const w = bgc.width, h = bgc.height;
  tmpS.set(Math.sin(camYawS), 0, Math.cos(camYawS)).multiplyScalar(-60).add(camera.position); tmpS.y = 0;
  tmpS.project(camera);
  const hy = clamp((1 - tmpS.y) / 2, 0.05, 1.2) * h;
  const g = bgx.createLinearGradient(0, 0, 0, hy);
  g.addColorStop(0, '#2c2b6b'); g.addColorStop(0.55, '#a95f8f'); g.addColorStop(0.85, '#f08a6e'); g.addColorStop(1, '#ffb37a');
  bgx.fillStyle = g; bgx.fillRect(0, 0, w, h);
  tmpS.copy(camera.position).addScaledVector(sunDir, 60).project(camera);
  if (tmpS.z < 1) {
    const sx = (tmpS.x + 1) / 2 * w, sy = (1 - tmpS.y) / 2 * h, r = Math.min(w, h) * 0.05;
    const sg = bgx.createRadialGradient(sx, sy, 0, sx, sy, r * 6); sg.addColorStop(0, 'rgba(255,230,170,0.85)'); sg.addColorStop(0.2, 'rgba(255,170,110,0.35)'); sg.addColorStop(1, 'rgba(255,140,90,0)');
    bgx.fillStyle = sg; bgx.fillRect(0, 0, w, h);
    bgx.fillStyle = '#fff1c9'; bgx.beginPath(); bgx.arc(sx, sy, r, 0, TAU); bgx.fill();
  }
  bgx.fillStyle = '#6a4f86';
  bgx.beginPath(); bgx.moveTo(0, hy);
  for (let x = 0; x <= w; x += w / 24) bgx.lineTo(x, hy - (Math.sin(x / w * 7 + camYawS * 3) * 0.5 + 0.6) * h * 0.035);
  bgx.lineTo(w, hy + 2); bgx.lineTo(0, hy + 2); bgx.fill();
}

let camYaw = 0.75, camYawS = 0.75, camMode = 0;
const camT = V(0, 0, 0), camTS = V(0, 0.9, 0);
function updateCamera(dt) {
  camMode += ((mode === 'follow' ? 1 : 0) - camMode) * (1 - Math.pow(0.05, dt));
  camYawS += (camYaw - camYawS) * (1 - Math.pow(0.002, dt));
  camT.set(lerp(loco.pos.x, loco.pos.x * 0.45, camMode), lerp(0.9, 0.4, camMode), lerp(loco.pos.z, loco.pos.z * 0.45, camMode));
  camTS.lerp(camT, 1 - Math.pow(0.02, dt));
  const dist = lerp(5.6, 10.5, camMode), hh = lerp(1.0, 6.0, camMode);
  camera.position.set(camTS.x + Math.sin(camYawS) * dist, camTS.y + hh, camTS.z + Math.cos(camYawS) * dist);
  camera.lookAt(camTS);
}

const bWalk = document.getElementById('mWalk'), bFollow = document.getElementById('mFollow'), hint = document.getElementById('hint');
const speedEl = document.getElementById('speed'), speedV = document.getElementById('speedV'), sunEl = document.getElementById('sunS'), sunV = document.getElementById('sunV');
function setMode(m) {
  mode = m; bWalk.classList.toggle('on', m === 'walk'); bFollow.classList.toggle('on', m === 'follow');
  canvas.classList.toggle('follow', m === 'follow');
  hint.textContent = m === 'walk' ? 'Evening walk: he follows the path past the lamps. Drag to swing the camera around. Slide the sun to move the light.' : 'Follow me: click anywhere on the grass. Near: he walks. Far: he runs. He turns to you and waves when he gets there.';
  if (m === 'follow') { hasTarget = false; arrived = false; } else { let bd = Infinity; for (let i = 0; i < 200; i++) { const d = PATH.getPointAt(i / 200).distanceToSquared(loco.pos); if (d < bd) { bd = d; pathU = i / 200; } } }
}
bWalk.onclick = () => setMode('walk'); bFollow.onclick = () => setMode('follow');
const speedLabel = () => { const v = speedOf(speedK); speedV.textContent = v === 0 ? 'stop' : v < 1.1 ? 'walk' : v < 1.5 ? 'jog' : 'run'; };
speedEl.oninput = () => { speedK = speedEl.value / 100; speedLabel(); }; speedLabel();
sunEl.oninput = () => { sunAz = sunEl.value * Math.PI / 180; sunV.textContent = sunEl.value + '°'; };

let drag = null;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), gplane = new THREE.Plane(V(0, 1, 0), 0), hit = V(0, 0, 0);
canvas.addEventListener('pointerdown', e => { drag = { moved: 0, last: e.clientX }; canvas.setPointerCapture(e.pointerId); });
addEventListener('pointermove', e => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = -((e.clientY / innerHeight) * 2 - 1);
  if (drag) { const dx = e.clientX - drag.last; drag.last = e.clientX; drag.moved += Math.abs(dx); if (drag.moved > 4) { canvas.classList.add('drag'); camYaw -= dx * 0.008; } }
});
addEventListener('pointerup', e => {
  if (drag && drag.moved <= 4 && mode === 'follow') {
    ndc.set((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1)); ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(gplane, hit) && Math.hypot(hit.x, hit.z) < 9) { target.set(hit.x, 0, hit.z); hasTarget = true; arrived = false; waveT = 0; }
  }
  drag = null; canvas.classList.remove('drag');
});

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
  steer(dt);
  const ry = gait(dt);
  if (waveT > 0) waveT = Math.max(0, waveT - dt);
  poseTargets();
  const steps = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / steps;
  for (const s of springs) { for (let i = 0; i < steps; i++) { s.v += (s.k * (T[s.f] - s.x) - s.c * s.v) * h; s.x += s.v * h; } D[s.f] = s.x; }
  mouse.sx += (mouse.x - mouse.sx) * (1 - Math.pow(0.002, dt)); mouse.sy += (mouse.y - mouse.sy) * (1 - Math.pow(0.002, dt));
  blinkT -= dt;
  if (blinkT < 0) { blink = Math.min(1, blink + dt / 0.05); if (blinkT < -0.11) blinkT = 2 + Math.random() * 3.5; } else blink = Math.max(0, blink - dt / 0.06);
  updateCamera(dt);
  updateOccluders(dt);
  apply(D, ry, dt);
  camera.updateMatrixWorld();
  updateLight();
  marker.visible = mode === 'follow' && hasTarget && !arrived;
  if (marker.visible) { marker.position.set(target.x, 0.012, target.z); marker.scale.setScalar(1 + Math.sin(clock * 6) * 0.15); }
  drawSky();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__dbg = { loco, feet, setMode, T, D, target, setTarget: (x, z) => { target.set(x, 0, z); hasTarget = true; arrived = false; waveT = 0; }, setSpeed: k => { speedK = k; speedEl.value = k * 100; speedLabel(); }, setSun: deg => { sunAz = deg * Math.PI / 180; }, setCam: y => { camYaw = y; camYawS = y; }, PATH };
