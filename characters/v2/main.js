import * as THREE from '../vendor/three.module.js';

const canvas = document.getElementById('c');
const bgc = document.getElementById('bg'), bgx = bgc.getContext('2d');
const fxc = document.getElementById('fx'), fxx = fxc.getContext('2d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

scene.add(new THREE.AmbientLight(0xffffff, 1.4));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(2.5, 5, 4); scene.add(sun);
const auraLight = new THREE.PointLight(0x7ff0ff, 0, 4, 2);
auraLight.position.set(0, 1.1, 0.9); scene.add(auraLight);

const grad = new THREE.DataTexture(new Uint8Array([105, 255]), 2, 1, THREE.RedFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const toon = c => new THREE.MeshToonMaterial({ color: c, gradientMap: grad });
const outlineMat = w => { const m = new THREE.MeshBasicMaterial({ color: 0x1b1730, side: THREE.BackSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${w.toFixed(4)};`); }; return m; };
const OUT = outlineMat(0.012), OUT_S = outlineMat(0.007);
const auraU = { uT: { value: 0 }, uA: { value: 0 } };
const AURA = new THREE.MeshBasicMaterial({ color: 0x8ff6ff, side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
AURA.onBeforeCompile = s => {
  Object.assign(s.uniforms, auraU);
  s.vertexShader = 'uniform float uT; uniform float uA;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * uA * (0.045 + 0.03 * sin(uT * 18.0 + position.y * 22.0 + position.x * 9.0));');
  s.fragmentShader = 'uniform float uA;\n' + s.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( diffuse, opacity * uA * 0.55 );');
};

const C = { skin: 0xffdcc2, hair: 0x2b2d5c, jacket: 0x3d7bfd, shirt: 0xf6f4ee, shorts: 0x283149, shoe: 0xe63946, sole: 0xffffff, scarf: 0xffc93c, sock: 0xffffff, ground: 0x9ddc7a, wingA: 0xff7eb6, wingB: 0xffd1e6 };
const M = { skin: toon(C.skin), hair: toon(C.hair), jacket: toon(C.jacket), shirt: toon(C.shirt), shorts: toon(C.shorts), shoe: toon(C.shoe), sole: toon(C.sole), scarf: toon(C.scarf), sock: toon(C.sock) };

const pickables = [];
function part(geo, mat, parent, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], out = OUT, pick = true, aura = true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p); m.rotation.set(...r); m.scale.set(...s);
  if (out) m.add(new THREE.Mesh(geo, out));
  if (aura) { const a = new THREE.Mesh(geo, AURA); a.renderOrder = 5; m.add(a); }
  parent.add(m); if (pick) pickables.push(m);
  return m;
}
const joint = (parent, p = [0, 0, 0]) => { const j = new THREE.Group(); j.position.set(...p); parent.add(j); return j; };

const stage = new THREE.Group(); scene.add(stage);
const ground = new THREE.Mesh(new THREE.CircleGeometry(3.2, 64), toon(C.ground));
ground.rotation.x = -Math.PI / 2; stage.add(ground);
const groundRim = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.26, 64), new THREE.MeshBasicMaterial({ color: 0x1b1730 }));
groundRim.rotation.x = -Math.PI / 2; groundRim.position.y = 0.001; stage.add(groundRim);
const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(30,70,30,0.45)'); r.addColorStop(0.65, 'rgba(30,70,30,0.2)'); r.addColorStop(1, 'rgba(30,70,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.003; stage.add(shadow);

const HIP_Y = 0.5, L1 = 0.2, L2 = 0.18, R = 0.5;
const root = joint(stage, [0, HIP_Y, 0]);
const waist = joint(root);
const squash = joint(waist);
part(new THREE.SphereGeometry(0.2, 28, 18), M.shorts, squash, { p: [0, 0.02, 0], s: [1.2, 0.85, 1] });
const spine = joint(squash, [0, 0.04, 0]);
part(new THREE.SphereGeometry(0.24, 32, 20), M.jacket, spine, { p: [0, 0.21, 0], s: [1, 1.15, 0.86] });
part(new THREE.SphereGeometry(0.13, 20, 14), M.shirt, spine, { p: [0, 0.2, 0.135], s: [0.7, 1.25, 0.5], out: null, aura: false });
const neck = joint(spine, [0, 0.44, 0]);
part(new THREE.CylinderGeometry(0.07, 0.08, 0.1, 14), M.skin, neck, { p: [0, 0.02, 0], out: null, aura: false });
part(new THREE.TorusGeometry(0.135, 0.055, 12, 28), M.scarf, neck, { p: [0, 0.0, 0], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.9] });
const scarfA = joint(neck, [0.07, 0.0, -0.12]);
part(new THREE.CapsuleGeometry(0.045, 0.16, 4, 10), M.scarf, scarfA, { p: [0, -0.1, 0], s: [1.5, 1, 0.55] });
const scarfB = joint(scarfA, [0, -0.2, 0]);
part(new THREE.CapsuleGeometry(0.042, 0.16, 4, 10), M.scarf, scarfB, { p: [0, -0.1, 0], s: [1.5, 1, 0.55] });
const head = joint(neck, [0, 0.47, 0]);
part(new THREE.SphereGeometry(R, 48, 32), M.skin, head, { s: [1, 0.96, 0.97] });
[1, -1].forEach(s => part(new THREE.SphereGeometry(0.08, 14, 10), M.skin, head, { p: [s * 0.49, -0.05, 0], s: [0.5, 1, 0.8], out: OUT_S, aura: false }));

const hair = joint(head);
const cap = part(new THREE.SphereGeometry(R * 1.04, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.6), M.hair, hair, { r: [-0.55, 0, 0] });
const spike = (dir, v, len, rad) => {
  const d = dir.clone().normalize(), vv = v.clone().normalize();
  const g = new THREE.ConeGeometry(rad, len, 10);
  const m = part(g, M.hair, hair, { out: OUT });
  m.position.copy(d).multiplyScalar(R * 0.98).addScaledVector(vv, len * 0.42);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vv);
};
const V = (x, y, z) => new THREE.Vector3(x, y, z);
for (let i = 0; i < 7; i++) { const a = -0.95 + i * (1.9 / 6); const d = V(Math.sin(a) * 0.8, 0.62, Math.cos(a) * 0.8); spike(d, V(Math.sin(a) * 0.35, -1, 0.55), 0.3 + (i % 2) * 0.06, 0.1); }
[[0.0, 1, -0.3], [0.5, 0.8, -0.4], [-0.5, 0.8, -0.4], [0.85, 0.35, -0.5], [-0.85, 0.35, -0.5], [0.3, 0.45, -0.9], [-0.3, 0.45, -0.9], [0, 0.0, -1], [0.6, -0.1, -0.8], [-0.6, -0.1, -0.8]].forEach(([x, y, z], i) => {
  const d = V(x, y, z); spike(d, d.clone().add(V(0, 0.35, -0.45)), 0.42 + (i % 3) * 0.06, 0.15);
});
[1, -1].forEach(s => spike(V(s * 0.95, 0.15, 0.25), V(s * 0.35, -1, 0.15), 0.32, 0.09));
const ahoJ = joint(hair, [0.05, R * 1.02, 0.08]);
const ahoCurve = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.03, 0.12, 0.02), V(0.1, 0.2, 0.08), V(0.18, 0.2, 0.14)]);
part(new THREE.TubeGeometry(ahoCurve, 16, 0.022, 8), M.hair, ahoJ, { out: OUT_S });

const FC = document.createElement('canvas'); FC.width = FC.height = 512;
const fcx = FC.getContext('2d');
const faceTex = new THREE.CanvasTexture(FC); faceTex.colorSpace = THREE.SRGBColorSpace; faceTex.anisotropy = 4;
const FW = 1.7, FH = 1.5, FOFF = 0.1;
const faceMat = new THREE.MeshBasicMaterial({ map: faceTex, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const faceMesh = new THREE.Mesh(new THREE.SphereGeometry(R * 1.004, 64, 48, Math.PI / 2 - FW / 2, FW, Math.PI / 2 - FH / 2 + FOFF, FH), faceMat);
faceMesh.scale.set(1, 0.96, 0.97); head.add(faceMesh);

const arms = [1, -1].map(s => {
  const sh = joint(spine, [s * 0.22, 0.36, 0]);
  part(new THREE.SphereGeometry(0.075, 14, 10), M.jacket, sh, { out: null });
  part(new THREE.CapsuleGeometry(0.065, 0.1, 6, 12), M.jacket, sh, { p: [0, -0.09, 0] });
  const el = joint(sh, [0, -0.18, 0]);
  part(new THREE.CapsuleGeometry(0.06, 0.09, 6, 12), M.jacket, el, { p: [0, -0.07, 0] });
  const wr = joint(el, [0, -0.15, 0]);
  part(new THREE.SphereGeometry(0.072, 16, 12), M.skin, wr, { p: [0, -0.04, 0], s: [1, 1.05, 0.85] });
  const fingers = joint(wr, [0, -0.08, 0]);
  [-1, 1].forEach(k => part(new THREE.CapsuleGeometry(0.026, 0.1, 4, 8), M.skin, fingers, { p: [k * 0.028, -0.055, 0.01], r: [0, 0, k * 0.26], out: OUT_S, aura: false }));
  fingers.scale.setScalar(0.001);
  return { s, sh, el, wr, fingers, base: sh.position.clone() };
});
const legs = [1, -1].map(s => {
  const hip = joint(root, [s * 0.11, -0.02, 0]);
  part(new THREE.CapsuleGeometry(0.07, 0.08, 6, 12), M.skin, hip, { p: [0, -0.09, 0] });
  const kn = joint(hip, [0, -L1, 0]);
  part(new THREE.CapsuleGeometry(0.065, 0.08, 6, 12), M.sock, kn, { p: [0, -0.08, 0] });
  const ft = joint(kn, [0, -L2, 0]);
  part(new THREE.SphereGeometry(0.12, 20, 12), M.shoe, ft, { p: [0, -0.04, 0.05], s: [0.8, 0.6, 1.25] });
  part(new THREE.CylinderGeometry(0.1, 0.105, 0.035, 20), M.sole, ft, { p: [0, -0.095, 0.05], s: [1, 1, 1.45], out: OUT_S, aura: false });
  return { s, hip, kn, ft };
});

const bfly = new THREE.Group(); scene.add(bfly);
const wingShape = new THREE.Shape(); wingShape.moveTo(0, 0); wingShape.bezierCurveTo(0.05, 0.12, 0.2, 0.14, 0.17, 0.02); wingShape.bezierCurveTo(0.2, -0.06, 0.08, -0.12, 0, 0);
const wingG = new THREE.ShapeGeometry(wingShape, 10);
const wingM = new THREE.MeshBasicMaterial({ color: C.wingA, side: THREE.DoubleSide });
const wingL = new THREE.Group(), wingR = new THREE.Group(); bfly.add(wingL, wingR);
const wl = new THREE.Mesh(wingG, wingM); wingL.add(wl);
const wr2 = new THREE.Mesh(wingG, wingM); wr2.scale.x = -1; wingR.add(wr2);
const spotG = new THREE.CircleGeometry(0.03, 12), spotM = new THREE.MeshBasicMaterial({ color: C.wingB, side: THREE.DoubleSide });
const sp1 = new THREE.Mesh(spotG, spotM); sp1.position.set(0.1, 0.05, 0.001); wingL.add(sp1);
const sp2 = new THREE.Mesh(spotG, spotM); sp2.position.set(-0.1, 0.05, 0.001); wingR.add(sp2);
const bbody = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.08, 4, 8), new THREE.MeshBasicMaterial({ color: 0x2b1d3a })); bbody.rotation.x = Math.PI / 2; bfly.add(bbody);
wingL.rotation.x = wingR.rotation.x = -Math.PI / 2;
bfly.scale.setScalar(0.9);

const SIDE = ['sh', 'aU', 'aF', 'aT', 'el', 'elZ', 'ha', 'lF', 'lO', 'kn', 'ft'];
const DEF = {
  rX: 0, rY: 0, rZ: 0, tY: 0, lnX: 0, lnZ: 0, sq: 0, spX: 0, spY: 0, spZ: 0, hX: 0, hY: 0, hZ: 0,
  eo: 1, wkL: 0, wkR: 0, hap: 0, det: 0, swl: 0, spk: 0, pu: 1, lkX: 0, lkY: 0, lkW: 0, crW: 1,
  bL: 0, bR: 0, bt: 0, mo: 0, sm: 0.35, mw: 1, mwv: 0, bl: 0.3, tr: 0,
  aura: 0, speed: 0, wind: 0, flash: 0, excl: 0, stars: 0, sweat: 0, vs: 0, drama: 0, tbc: 0, air: 0,
  cYaw: 0, cDist: 6.2, cH: 1.05, cT: 0.98, cFov: 30, shk: 0,
  bX: 3, bY: 1.6, bZ: 0.4, bOn: 0, bFl: 1,
};
for (const f of SIDE) for (const x of 'LR') DEF[f + x] = f === 'aU' ? 0.16 : f === 'el' ? 0.25 : 0;
const FIELDS = Object.keys(DEF);
const expand = o => { const r = {}; for (const k in o) { if (k.endsWith('_')) { r[k.slice(0, -1) + 'L'] = o[k]; r[k.slice(0, -1) + 'R'] = o[k]; } else r[k] = o[k]; } return r; };
const EASE = {
  io: u => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2,
  o: u => 1 - Math.pow(1 - u, 3), i: u => u * u * u, l: u => u,
  b: u => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); },
};
function clip(dur, keys, opt = {}) {
  let prev = { ...DEF };
  const ks = keys.map(([t, f = {}, e = 'io']) => { const base = f.$ ? { ...DEF, ...(opt.base || {}) } : prev; const p = { ...base, ...expand(f) }; delete p.$; prev = p; return { t, p, e }; });
  if (opt.base) ks[0].p = { ...ks[0].p, ...expand(opt.base), ...expand(keys[0][1] || {}) };
  return { dur, ks, loop: !!opt.loop, fx: opt.fx, label: opt.label, story: !!opt.story };
}
function sample(c, t, out) {
  const ks = c.ks; let i = 0; while (i < ks.length - 2 && t >= ks[i + 1].t) i++;
  const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)];
  const u = b.t > a.t ? Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))) : 1;
  const e = EASE[b.e](u);
  for (const f of FIELDS) out[f] = a.p[f] + (b.p[f] - a.p[f]) * e;
  if (c.fx) c.fx(t, out);
  return out;
}
const env = (t, a, b, r = 0.2) => Math.min(1, Math.max(0, (t - a) / r)) * Math.min(1, Math.max(0, (b - t) / r));
const pulse = (t, at, len) => Math.max(0, 1 - Math.abs(t - at) / len);
const TAU = Math.PI * 2;

const P = {
  bored: { aU_: 2.35, aF_: -0.35, el_: -2.1, elZ_: 0, eo: 0.55, sm: 0.05, mw: 0.8, bt: 0.25, lnX: -0.05, hX: -0.05, crW: 0.3 },
  vsign: { aUR: 1.05, aFR: 0.75, elR: 1.9, elZR: 0.25, haR: -0.2, aTR: 0.3, vs: 1 },
  scratch: { aUR: 2.25, aFR: 0.2, elR: -1.9, elZR: 0.2 },
};

const STORY = clip(22, [
  [0, { ...P.bored, cYaw: 0.38, cDist: 6.6, cH: 0.95, cT: 1.0 }],
  [1.9, { cDist: 6.0 }],
  [2.25, { sh_: 0.16, spX: -0.05, hX: -0.12, eo: 0.45 }],
  [2.9, { sh_: -0.12, spX: 0.1, hX: 0.12, mo: 0.18, mw: 0.6, eo: 0.35, sq: 0.03 }],
  [3.5, { sh_: 0, spX: 0, hX: -0.05, mo: 0, mw: 0.8, eo: 0.55, sq: 0, bOn: 1, bX: 2.4, bY: 1.9, bZ: 0.6 }],
  [4.1, { bX: 0.95, bY: 1.95, bZ: 0.7, hY: 0.15 }],
  [4.35, { hY: 0.5, hX: -0.12, eo: 1.2, spk: 1, excl: 1, mo: 0.3, mw: 0.55, sm: 0.1, bL: 0.9, bR: 0.9, bt: 0, aU_: 0.35, aF_: 0.1, el_: 0.4, elZ_: 0, sh_: 0.2, rY: 0.06, air: 1, crW: 0, lkX: 0.8, lkY: 0.4, lkW: 1, cDist: 2.6, cT: 1.5, cYaw: 0.25, cH: 1.55 }, 'o'],
  [4.6, { rY: 0, air: 0 }, 'i'],
  [5.2, { excl: 0, bX: 1.1, bY: 2.05, bZ: 0.55 }],
  [5.5, { det: 1, eo: 1, spk: 0, sm: 0.55, mw: 1.15, mo: 0.12, bt: -0.8, bL: 0.1, bR: 0.1, lF_: 0.6, kn_: 1.2, lnX: 0.16, spX: 0.05, aU_: 0.42, aF_: 0.35, el_: 1.7, sh_: 0.1, hY: 0.3, hX: 0.05, aura: 1, speed: 1, wind: 1, drama: 0.7, cDist: 4.2, cH: 0.45, cT: 1.15, cYaw: -0.35, shk: 0.4, flash: 0 }, 'o'],
  [7.2, { shk: 0.8, cDist: 3.8 }],
  [7.55, { rY: 0.85, rX: 0.45, rZ: 0.2, air: 1, aUL: 2.65, aFL: 0.4, elL: 0.15, aUR: 0.4, aFR: -0.4, elR: 0.6, lF_: 0.25, kn_: 0.5, lnX: -0.05, spX: -0.05, sq: -0.14, mo: 0.55, sm: 0.5, hX: -0.25, hY: 0.2, speed: 1, aura: 0.6, drama: 0.35, shk: 0, bX: 1.25, bY: 2.85, bZ: 0.4, cDist: 5.6, cH: 1.0, cT: 1.45, cYaw: 0.1 }, 'o'],
  [8.05, { rY: 1.0, rX: 0.62, lF_: 0.45, kn_: 1.0, sq: 0 }, 'o'],
  [8.55, { rY: 0, rX: 0.72, rZ: 0.25, air: 0, lF_: 1.45, kn_: 0.1, lnX: -0.2, spX: -0.08, sq: 0.26, aU_: 1.0, aF_: 0.3, el_: 0.25, det: 0, swl: 1, mo: 0.35, mw: 0.7, sm: -0.2, bt: 0, bL: 0.4, bR: 0.4, stars: 1, sweat: 1, aura: 0, speed: 0, drama: 0, wind: 0, hX: 0.1, hY: 0, shk: 1, cDist: 4.6, cT: 0.85, cH: 0.9, cYaw: 0.15 }, 'i'],
  [8.95, { shk: 0, sq: -0.04, aU_: 0.5, el_: 0.4 }, 'o'],
  [9.3, { sq: 0 }],
  [11.2, { bX: 0.8, bY: 1.85, bZ: 0.25 }],
  [11.9, { bX: 0.76, bY: 1.72, bZ: 0.25, bFl: 0.25 }],
  [12.4, { swl: 0, stars: 0, eo: 1.15, lkX: 0, lkY: 1, lkW: 1, hX: -0.18, mo: 0.12, mw: 0.5, sm: 0, sweat: 0.7, bL: 0.6, bR: 0.6 }],
  [13.2, { hap: 1, mo: 0.45, sm: 1, mw: 1.1, bl: 1, sweat: 1, ...P.scratch, hZ: 0.18, hX: 0, lkW: 0 }],
  [14.9, {}],
  [15.4, { lF_: 0.7, kn_: 1.4, lnX: 0.35, spX: 0.1, aU_: 0.35, aF_: 0.3, el_: 0.5, elZ_: 0, hap: 0, mo: 0.1, sm: 0.5, bl: 0.6, sweat: 0.3, hZ: 0 }],
  [16.1, { lF_: 0, kn_: 0, lnX: 0, spX: 0, aU_: 0.16, aF_: 0, el_: 0.25, sweat: 0, bFl: 1, bX: 0.3, bY: 2.3, bZ: 0.9, cDist: 4.2, cT: 1.2, cH: 1.1, cYaw: 0 }, 'o'],
  [16.9, { tY: -0.25, hY: -0.1 }],
  [17.4, { ...P.vsign, wkL: 1, sm: 1, mo: 0.28, mw: 1.1, spk: 1, bl: 0.7, hZ: -0.14, lnZ: 0.06, spZ: 0.05, flash: 0, cDist: 3.0, cT: 1.42, cH: 1.35, bX: -0.6, bY: 2.6, bZ: 1.2 }, 'b'],
  [19.4, { bOn: 1, bX: -2.5, bY: 3.0, bZ: 0.6 }],
  [20.2, { tbc: 1 }],
  [22, {}],
], {
  story: true, label: 'story',
  fx: (t, p) => {
    p.flash += pulse(t, 5.5, 0.25) * 0.9 + pulse(t, 17.45, 0.2) * 0.35;
    const pw = env(t, 5.5, 7.5, 0.2); p.shL += Math.sin(t * 61) * 0.03 * pw; p.shR += Math.sin(t * 57) * 0.03 * pw; p.sq += Math.sin(t * 53) * 0.02 * pw;
    const dz = env(t, 8.7, 12.4, 0.3); p.hZ += Math.sin(t * 5.5) * 0.12 * dz; p.spZ += Math.sin(t * 5.5 - 0.6) * 0.05 * dz;
    const lg = env(t, 13.2, 14.9, 0.2); const h = Math.abs(Math.sin(t * TAU * 3.4)); p.shL += h * 0.06 * lg; p.shR += h * 0.06 * lg; p.mo += (h - 0.5) * 0.18 * lg; p.elR += Math.sin(t * TAU * 3.0) * 0.25 * lg;
  },
});

const ACTS = {
  idle: clip(4, [[0, { lnZ: 0.025, spZ: -0.03, hZ: 0.04 }], [2, { lnZ: -0.025, spZ: 0.03, hZ: -0.04 }], [4, { lnZ: 0.025, spZ: -0.03, hZ: 0.04 }]], {
    loop: true, label: 'idle', fx: (t, p) => { const b = Math.sin(t * TAU / 4); p.shL += b * 0.03; p.shR += b * 0.03; p.spX += b * 0.02; },
  }),
  peace: clip(3.2, [[0, {}], [0.25, { sq: 0.05, aUR: 0.3, elR: 0.9, sm: 0.6 }], [0.6, { ...P.vsign, wkL: 1, sm: 1, mo: 0.28, spk: 1, bl: 0.7, hZ: -0.14, lnZ: 0.06, sq: -0.03 }, 'b'], [2.5, {}], [3.2, { $: 1 }]], { label: 'peace sign', fx: (t, p) => { p.flash += pulse(t, 0.62, 0.2) * 0.3; } }),
  power: clip(3.4, [[0, {}], [0.3, { det: 1, sm: 0.55, mw: 1.15, mo: 0.12, bt: -0.8, lF_: 0.6, kn_: 1.2, lnX: 0.16, aU_: 0.42, aF_: 0.35, el_: 1.7, aura: 1, speed: 1, wind: 1, drama: 0.7, shk: 0.5 }, 'o'], [2.6, { shk: 0.8 }], [3.4, { $: 1 }]], {
    label: 'power up', fx: (t, p) => { p.flash += pulse(t, 0.3, 0.25) * 0.8; const pw = env(t, 0.3, 2.8, 0.2); p.shL += Math.sin(t * 61) * 0.03 * pw; p.shR += Math.sin(t * 57) * 0.03 * pw; },
  }),
  shy: clip(3, [[0, {}], [0.35, { hap: 1, mo: 0.45, sm: 1, bl: 1, sweat: 1, ...P.scratch, hZ: 0.18 }, 'b'], [2.4, {}], [3, { $: 1 }]], {
    label: 'embarrassed', fx: (t, p) => { const lg = env(t, 0.35, 2.4, 0.2); const h = Math.abs(Math.sin(t * TAU * 3.4)); p.shL += h * 0.06 * lg; p.shR += h * 0.06 * lg; p.mo += (h - 0.5) * 0.18 * lg; p.elR += Math.sin(t * TAU * 3) * 0.25 * lg; },
  }),
  cry: clip(3.6, [[0, {}], [0.4, { tr: 1, eo: 0.0, hap: 0, mo: 0.75, mw: 1.3, sm: -0.6, bt: 1, bL: 0.6, bR: 0.6, hX: -0.25, aU_: 0.5, aF_: 0.2, el_: 0.6, lnX: -0.08 }], [2.9, {}], [3.6, { $: 1 }]], {
    label: 'cry', fx: (t, p) => { const e = env(t, 0.4, 2.9, 0.2); const h = Math.abs(Math.sin(t * TAU * 2.6)); p.shL += h * 0.07 * e; p.shR += h * 0.07 * e; p.mo += (h - 0.5) * 0.2 * e; p.hX += h * 0.05 * e; },
  }),
  surprise: clip(2.4, [[0, {}], [0.12, { eo: 1.2, spk: 1, excl: 1, mo: 0.3, mw: 0.55, sm: 0.05, bL: 0.9, bR: 0.9, aU_: 0.5, el_: 0.6, sh_: 0.25, rY: 0.08, air: 1, lnX: -0.08, hX: -0.12, crW: 0 }, 'o'], [0.36, { rY: 0, air: 0 }, 'i'], [1.6, { excl: 0 }], [2.4, { $: 1 }]], { label: 'surprise' }),
};
const ALL = { story: STORY, ...ACTS };
const MENU = ['idle', 'peace', 'power', 'shy', 'cry', 'surprise'];

const GROUP = f => {
  if (/^(eo|wkL|wkR|hap|det|swl|spk|pu|lkX|lkY|bL|bR|bt|mo|sm|mw|mwv|bl|tr)$/.test(f)) return 'face';
  if (/^(flash|excl|shk|air|crW|lkW|bX|bY|bZ|bOn|bFl|tbc|vs)$/.test(f)) return null;
  if (/^(aura|speed|wind|stars|sweat|drama)$/.test(f)) return 'fx';
  if (/^(cYaw|cDist|cH|cT|cFov)$/.test(f)) return 'cam';
  if (/^(rX|rY|rZ|tY)$/.test(f)) return 'root';
  if (/^(lnX|lnZ|sq|spX|spY|spZ)$/.test(f)) return 'body';
  if (/^(hX|hY|hZ)$/.test(f)) return 'head';
  const b = f.slice(0, -1);
  if (/^(sh|aU|aF|aT)$/.test(b)) return 'arm';
  if (/^(el|elZ|ha)$/.test(b)) return 'fore';
  return 'leg';
};
const SPR = { root: [420, 0.8], body: [240, 0.62], head: [160, 0.52], arm: [170, 0.52], fore: [125, 0.46], leg: [320, 0.85], face: [700, 0.9], fx: [120, 1], cam: [70, 1] };
const springs = FIELDS.map(f => { const g = GROUP(f); return { f, k: g ? SPR[g][0] : 0, c: g ? 2 * SPR[g][1] * Math.sqrt(SPR[g][0]) : 0, x: DEF[f], v: 0 }; });
const D = { ...DEF }, T = { ...DEF }, last = { ...DEF };

let cur = 'story', ct = 0, blendFrom = null, blendT = 1, paused = false, holdPose = null;
const tl = document.getElementById('tl'), scrub = document.getElementById('scrub'), timeEl = document.getElementById('time'), pp = document.getElementById('pp');
function play(name) {
  blendFrom = { ...last }; blendT = 0; cur = name; ct = 0; paused = false; holdPose = null;
  document.getElementById('now').textContent = ALL[name].label;
  document.querySelectorAll('.btns button').forEach(b => b.classList.toggle('on', b.dataset.c === name));
  tl.classList.toggle('off', !ALL[name].story);
  pp.textContent = '❚❚';
}
const btns = document.getElementById('btns');
const sb = document.createElement('button'); sb.className = 'story'; sb.dataset.c = 'story'; sb.innerHTML = '▶ the short<kbd>S</kbd>'; sb.onclick = () => play('story'); btns.appendChild(sb);
MENU.forEach((n, i) => { const b = document.createElement('button'); b.dataset.c = n; b.innerHTML = `${ACTS[n].label}<kbd>${i + 1}</kbd>`; b.onclick = () => play(n); btns.appendChild(b); });
addEventListener('keydown', e => {
  const i = +e.key; if (i >= 1 && i <= MENU.length) play(MENU[i - 1]);
  if (e.key === 's' || e.key === 'S') play('story');
  if (e.key === ' ' && cur === 'story') { paused = !paused; pp.textContent = paused ? '▶' : '❚❚'; e.preventDefault(); }
});
pp.onclick = () => { if (cur !== 'story') return; if (ct >= STORY.dur) { play('story'); return; } paused = !paused; pp.textContent = paused ? '▶' : '❚❚'; };
let scrubbing = false;
scrub.addEventListener('input', () => { if (cur !== 'story') return; scrubbing = true; ct = scrub.value / 1000 * STORY.dur; snapAt(ct); });
scrub.addEventListener('change', () => { scrubbing = false; });
function snapAt(t) { sample(STORY, Math.min(t, STORY.dur), T); for (const s of springs) { s.x = T[s.f]; s.v = 0; D[s.f] = s.x; } Object.assign(last, T); blendT = 1; }

const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
let drag = null, spin = 0;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
canvas.addEventListener('pointerdown', e => { drag = { moved: 0, last: e.clientX }; canvas.setPointerCapture(e.pointerId); });
addEventListener('pointermove', e => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = -((e.clientY / innerHeight) * 2 - 1);
  if (drag) { const dx = e.clientX - drag.last; drag.last = e.clientX; drag.moved += Math.abs(dx); if (drag.moved > 4) { canvas.classList.add('drag'); spin += dx * 0.012; } }
});
addEventListener('pointerup', e => {
  if (drag && drag.moved <= 4) { ndc.set((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1)); ray.setFromCamera(ndc, camera); if (ray.intersectObjects(pickables, false).length && cur !== 'story') play(Math.random() < 0.5 ? 'surprise' : 'shy'); }
  drag = null; canvas.classList.remove('drag');
});
canvas.addEventListener('dblclick', () => { spin = 0; });

let blinkT = 2.5, blink = 0, clock = 0;
const ahoS = { x: 0, z: 0, vx: 0, vz: 0 }, scS = { a: 0.3, va: 0, b: 0.2, vb: 0, s: 0, vs: 0 };
const headP = new THREE.Vector3(), headPrev = new THREE.Vector3(), headV = new THREE.Vector3(), headVPrev = new THREE.Vector3(), headA = new THREE.Vector3();
const neckP = new THREE.Vector3(), neckPrev = new THREE.Vector3(), neckV = new THREE.Vector3();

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

const clouds = Array.from({ length: 6 }, (_, i) => ({ x: Math.random(), y: 0.08 + Math.random() * 0.3, s: 0.6 + Math.random() * 0.8, v: 0.004 + Math.random() * 0.006 }));
function drawBG(d, dt) {
  const w = bgc.width, h = bgc.height;
  const sky = bgx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#7cc4ff'); sky.addColorStop(0.55, '#cfeaff'); sky.addColorStop(1, '#fff3d6');
  bgx.fillStyle = sky; bgx.fillRect(0, 0, w, h);
  for (const c of clouds) {
    c.x += c.v * dt; if (c.x > 1.2) c.x = -0.2;
    const x = c.x * w, y = c.y * h, s = c.s * Math.min(w, h) * 0.08;
    bgx.fillStyle = '#ffffff';
    bgx.beginPath(); bgx.arc(x, y, s, 0, TAU); bgx.arc(x + s * 1.1, y + s * 0.2, s * 0.8, 0, TAU); bgx.arc(x - s * 1.0, y + s * 0.25, s * 0.7, 0, TAU); bgx.arc(x + s * 0.3, y - s * 0.5, s * 0.75, 0, TAU); bgx.fill();
  }
  bgx.fillStyle = '#8fd0a0'; bgx.beginPath(); bgx.ellipse(w * 0.2, h * 0.72, w * 0.45, h * 0.18, 0, 0, TAU); bgx.fill();
  bgx.fillStyle = '#7cc58f'; bgx.beginPath(); bgx.ellipse(w * 0.85, h * 0.75, w * 0.5, h * 0.2, 0, 0, TAU); bgx.fill();
  if (d.drama > 0.01) {
    bgx.fillStyle = `rgba(20,16,60,${0.75 * d.drama})`; bgx.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h * 0.5;
    bgx.save(); bgx.translate(cx, cy); bgx.rotate(clock * 0.4);
    for (let i = 0; i < 18; i++) { bgx.rotate(TAU / 18); bgx.fillStyle = `rgba(120,240,255,${0.12 * d.drama})`; bgx.beginPath(); bgx.moveTo(0, 0); bgx.lineTo(Math.max(w, h), -40); bgx.lineTo(Math.max(w, h), 40); bgx.closePath(); bgx.fill(); }
    bgx.restore();
  }
}

const tmpV = new THREE.Vector3();
const toScreen = v => { tmpV.copy(v).project(camera); return { x: (tmpV.x + 1) / 2 * fxc.width, y: (1 - tmpV.y) / 2 * fxc.height }; };
function drawFX(d) {
  const w = fxc.width, h = fxc.height, k = fxc.width / innerWidth;
  fxx.clearRect(0, 0, w, h);
  head.getWorldPosition(headP);
  const hc = toScreen(headP);
  const top = toScreen(tmpV.set(0, 0.62, 0).applyMatrix4(head.matrixWorld));
  const side = toScreen(tmpV.set(0.55, 0.2, 0.2).applyMatrix4(head.matrixWorld));
  const hr = Math.hypot(top.x - hc.x, top.y - hc.y);
  if (d.speed > 0.02) {
    fxx.strokeStyle = `rgba(255,255,255,${0.55 * d.speed})`; fxx.lineWidth = 2.2 * k;
    const cx = w / 2, cy = h / 2, R0 = Math.min(w, h) * 0.42, R1 = Math.hypot(w, h) * 0.6;
    for (let i = 0; i < 90; i++) { const a = Math.random() * TAU, r0 = R0 * (0.85 + Math.random() * 0.5); fxx.lineWidth = (1 + Math.random() * 3) * k; fxx.beginPath(); fxx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); fxx.lineTo(cx + Math.cos(a) * R1, cy + Math.sin(a) * R1); fxx.stroke(); }
  }
  if (d.stars > 0.02) {
    for (let i = 0; i < 3; i++) { const a = clock * 4 + i * TAU / 3; star(fxx, top.x + Math.cos(a) * hr * 0.9, top.y + hr * 0.1 + Math.sin(a) * hr * 0.22, 14 * k * d.stars, '#ffd23f'); }
  }
  if (d.sweat > 0.02) {
    const x = side.x, y = side.y - hr * 0.35, s = hr * 0.16 * d.sweat;
    fxx.fillStyle = '#8fd3ff'; fxx.strokeStyle = LINE; fxx.lineWidth = 2.5 * k;
    fxx.beginPath(); fxx.moveTo(x, y - s * 1.6); fxx.quadraticCurveTo(x + s, y, x, y + s * 0.9); fxx.quadraticCurveTo(x - s, y, x, y - s * 1.6); fxx.fill(); fxx.stroke();
  }
  if (d.excl > 0.02) {
    const s = d.excl, x = top.x + hr * 1.15, y = top.y + hr * 0.45;
    fxx.save(); fxx.translate(x, y); fxx.scale(s, s); fxx.rotate(0.15);
    fxx.font = `900 ${Math.round(hr * 0.9)}px system-ui, sans-serif`; fxx.textAlign = 'center'; fxx.lineWidth = 8 * k; fxx.strokeStyle = LINE; fxx.fillStyle = '#ffd23f';
    fxx.strokeText('!', 0, 0); fxx.fillText('!', 0, 0); fxx.restore();
    for (let i = 0; i < 3; i++) { const a = -0.9 + i * 0.45; fxx.strokeStyle = LINE; fxx.lineWidth = 4 * k; fxx.beginPath(); fxx.moveTo(hc.x + Math.cos(a) * hr * 1.15, hc.y + Math.sin(a) * hr * 1.15); fxx.lineTo(hc.x + Math.cos(a) * hr * (1.15 + 0.3 * s), hc.y + Math.sin(a) * hr * (1.15 + 0.3 * s)); fxx.stroke(); }
  }
  if (d.vs > 0.5 && d.spk > 0.3) {
    const hp = toScreen(arms[1].wr.getWorldPosition(tmpV));
    for (let i = 0; i < 4; i++) { const a = clock * 2 + i * 1.7; star(fxx, hp.x + Math.cos(a) * hr * 0.55, hp.y - hr * 0.2 + Math.sin(a * 1.3) * hr * 0.4, (6 + 6 * Math.abs(Math.sin(clock * 5 + i))) * k, '#fff6a8'); }
  }
  if (d.drama > 0.01) {
    const vg = fxx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.hypot(w, h) * 0.6);
    vg.addColorStop(0, 'rgba(10,8,40,0)'); vg.addColorStop(1, `rgba(10,8,40,${0.6 * d.drama})`);
    fxx.fillStyle = vg; fxx.fillRect(0, 0, w, h);
  }
  if (d.flash > 0.01) { fxx.fillStyle = `rgba(255,255,255,${Math.min(1, d.flash)})`; fxx.fillRect(0, 0, w, h); }
  if (d.tbc > 0.01) {
    const s = d.tbc, x = 40 * k - (1 - s) * 400 * k, y = h - 150 * k;
    fxx.save(); fxx.globalAlpha = s;
    fxx.fillStyle = '#4a3420'; fxx.beginPath(); fxx.moveTo(x, y); fxx.lineTo(x + 330 * k, y); fxx.lineTo(x + 330 * k, y - 16 * k); fxx.lineTo(x + 380 * k, y + 22 * k); fxx.lineTo(x + 330 * k, y + 60 * k); fxx.lineTo(x + 330 * k, y + 44 * k); fxx.lineTo(x, y + 44 * k); fxx.closePath(); fxx.fill();
    fxx.fillStyle = '#f5e6c8'; fxx.font = `italic 800 ${Math.round(20 * k)}px Georgia, serif`; fxx.textBaseline = 'middle'; fxx.fillText('To Be Continued', x + 26 * k, y + 22 * k);
    fxx.restore();
  }
  canvas.style.filter = d.tbc > 0.01 ? `sepia(${(d.tbc * 0.85).toFixed(2)}) saturate(${(1 - d.tbc * 0.3).toFixed(2)})` : '';
  bgc.style.filter = canvas.style.filter;
}

const camT = new THREE.Vector3();
function apply(d, dt) {
  root.position.set(d.rX, HIP_Y + d.rY, d.rZ);
  root.rotation.set(0, d.tY, 0);
  waist.rotation.set(d.lnX, 0, d.lnZ);
  const sy = 1 - d.sq, sxz = 1 / Math.sqrt(Math.max(0.5, sy)); squash.scale.set(sxz, sy, sxz);
  spine.rotation.set(d.spX, d.spY, d.spZ);
  const lk = { x: mouse.sx * d.crW, y: mouse.sy * d.crW };
  neck.rotation.set(d.hX * 0.35, d.hY * 0.3, d.hZ * 0.3);
  head.rotation.set(d.hX * 0.65 - lk.y * 0.2, d.hY * 0.7 + lk.x * 0.4, d.hZ * 0.7 - lk.x * 0.04);
  for (const a of arms) {
    const S = a.s > 0 ? 'L' : 'R';
    a.sh.position.set(a.base.x, a.base.y + d['sh' + S] * 0.07, a.base.z);
    a.sh.rotation.set(-d['aF' + S], a.s * d['aT' + S], a.s * d['aU' + S], 'YXZ');
    a.el.rotation.set(-d['el' + S], 0, a.s * d['elZ' + S]);
    a.wr.rotation.set(0, 0, a.s * d['ha' + S]);
  }
  arms[1].fingers.scale.setScalar(Math.max(0.001, Math.min(1, d.vs)));
  const drop = [];
  for (const l of legs) {
    const S = l.s > 0 ? 'L' : 'R', lF = d['lF' + S], kn = d['kn' + S];
    l.hip.rotation.set(-lF, 0, l.s * d['lO' + S]); l.kn.rotation.set(kn, 0, 0); l.ft.rotation.set(lF - kn - d['ft' + S], 0, -l.s * d['lO' + S]);
    drop.push(L1 * (1 - Math.cos(lF)) + L2 * (1 - Math.cos(kn - lF)));
  }
  const air = Math.min(1, Math.max(0, d.air));
  root.position.y -= Math.min(...drop) * (1 - air);
  stage.updateMatrixWorld(true);
  head.getWorldPosition(headP); neck.getWorldPosition(neckP);
  if (dt > 0) {
    headV.subVectors(headP, headPrev).divideScalar(dt); headA.subVectors(headV, headVPrev).divideScalar(dt).clampLength(0, 60); headVPrev.copy(headV);
    neckV.subVectors(neckP, neckPrev).divideScalar(dt).clampLength(0, 20);
  }
  headPrev.copy(headP); neckPrev.copy(neckP);
  const steps = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / steps;
  for (let i = 0; i < steps; i++) {
    ahoS.vx += (-110 * ahoS.x - 3 * ahoS.vx - headA.z * 0.07) * h; ahoS.vz += (-110 * ahoS.z - 3 * ahoS.vz + headA.x * 0.07) * h;
    ahoS.x += ahoS.vx * h; ahoS.z += ahoS.vz * h;
    const wind = d.wind, fl = Math.sin(clock * 15) * 0.25 * wind + Math.sin(clock * 23) * 0.12 * wind;
    const ta = 0.35 + wind * 1.05 + fl + neckV.z * 0.35 - neckV.y * 0.25, tb = 0.15 + wind * 0.25 + fl * 1.4;
    scS.va += (60 * (ta - scS.a) - 5 * scS.va) * h; scS.a += scS.va * h;
    scS.vb += (45 * (tb - scS.b) - 4 * scS.vb) * h; scS.b += scS.vb * h;
    scS.vs += (40 * (-neckV.x * 0.4 + Math.sin(clock * 11) * 0.2 * wind - scS.s) - 4 * scS.vs) * h; scS.s += scS.vs * h;
  }
  ahoJ.rotation.set(ahoS.x, 0, ahoS.z);
  scarfA.rotation.set(-scS.a - d.spX - d.lnX, 0, scS.s);
  scarfB.rotation.set(-scS.b, 0, scS.s * 0.6);
  hair.rotation.set(Math.sin(clock * 19) * 0.015 * d.wind, 0, Math.sin(clock * 13) * 0.02 * d.wind);
  auraU.uA.value = d.aura; auraU.uT.value = clock;
  auraLight.intensity = d.aura * (2.4 + Math.sin(clock * 30) * 0.6);
  auraLight.position.set(d.rX, 1.3 + d.rY, d.rZ - 1.0);
  const hgt = Math.max(0, root.position.y - HIP_Y + Math.min(...drop));
  shadow.position.set(d.rX, 0.003, d.rZ);
  const ss = 1 / (1 + hgt * 1.4); shadow.scale.setScalar(ss); shadow.material.opacity = ss;
  bfly.visible = d.bOn > 0.5;
  if (bfly.visible) {
    const fl = clock * (6 + 14 * d.bFl);
    bfly.position.set(d.bX + Math.sin(clock * 2.3) * 0.08 * d.bFl, d.bY + Math.sin(clock * 3.1) * 0.06 * d.bFl, d.bZ + Math.cos(clock * 1.7) * 0.06 * d.bFl);
    bfly.rotation.set(0, Math.sin(clock * 0.9) * 0.6 + 0.4, 0);
    const flap = (Math.sin(fl) * 0.5 + 0.5) * (0.25 + 0.75 * Math.min(1, d.bFl + 0.2));
    wingL.rotation.z = flap * 1.2; wingR.rotation.z = -flap * 1.2;
  }
  camT.set(d.rX * 0.6, d.cT, d.rZ * 0.5);
  const sk = d.shk;
  camera.position.set(camT.x + Math.sin(d.cYaw) * d.cDist + (Math.random() - 0.5) * 0.05 * sk, d.cH + (Math.random() - 0.5) * 0.05 * sk, camT.z + Math.cos(d.cYaw) * d.cDist);
  camera.fov = d.cFov; camera.updateProjectionMatrix();
  camera.lookAt(camT);
  if (sk > 0.01) camera.rotateZ((Math.random() - 0.5) * 0.02 * sk);
  drawFace(d);
}

function resize() {
  const pr = Math.min(devicePixelRatio, 1.5);
  renderer.setSize(innerWidth, innerHeight, false);
  bgc.width = Math.round(innerWidth * pr); bgc.height = Math.round(innerHeight * pr);
  fxc.width = bgc.width; fxc.height = bgc.height;
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

let prev = performance.now();
function frame(now) {
  const rdt = Math.min(0.05, (now - prev) / 1000); prev = now;
  const dt = paused || scrubbing ? 0 : rdt;
  clock += rdt;
  const c = ALL[cur];
  ct += dt;
  if (!c.loop && ct >= c.dur) { if (c.story) { ct = c.dur; if (!paused) { paused = true; pp.textContent = '↺'; } } else play('idle'); }
  const tt = c.loop ? ct % c.dur : Math.min(ct, c.dur);
  if (holdPose) Object.assign(T, holdPose); else sample(c, tt, T);
  if (blendT < 1) { blendT = Math.min(1, blendT + rdt / 0.3); const k = EASE.io(blendT); for (const f of FIELDS) T[f] = blendFrom[f] + (T[f] - blendFrom[f]) * k; }
  Object.assign(last, T);
  const sdt = paused && !holdPose ? 0 : rdt;
  const steps = Math.max(1, Math.ceil(sdt / (1 / 240))), h = sdt / steps;
  for (const s of springs) {
    if (!s.k) { s.x = T[s.f]; s.v = 0; D[s.f] = s.x; continue; }
    for (let i = 0; i < steps; i++) { s.v += (s.k * (T[s.f] - s.x) - s.c * s.v) * h; s.x += s.v * h; }
    D[s.f] = s.x;
  }
  mouse.sx += (mouse.x - mouse.sx) * (1 - Math.pow(0.002, rdt)); mouse.sy += (mouse.y - mouse.sy) * (1 - Math.pow(0.002, rdt));
  blinkT -= rdt;
  if (blinkT < 0) { blink = Math.min(1, blink + rdt / 0.05); if (blinkT < -0.11) blinkT = 2 + Math.random() * 3.5; } else blink = Math.max(0, blink - rdt / 0.06);
  stage.rotation.y += (spin - stage.rotation.y) * (1 - Math.pow(0.001, rdt));
  apply(D, sdt);
  drawBG(D, rdt); drawFX(D);
  renderer.render(scene, camera);
  if (c.story && !scrubbing) { scrub.value = Math.round(Math.min(1, ct / c.dur) * 1000); }
  if (c.story) timeEl.textContent = `${Math.min(ct, c.dur).toFixed(1)} / ${c.dur.toFixed(1)} s`;
  requestAnimationFrame(frame);
}
play('story');
requestAnimationFrame(frame);

window.__dbg = { play, ALL, D, T, mouse, snapAt, hold: f => { holdPose = { ...DEF, ...expand(f) }; }, unhold: () => { holdPose = null; }, P, pause: v => { paused = v; }, seek: t => { if (cur !== 'story') play('story'); ct = t; snapAt(t); paused = true; } };
