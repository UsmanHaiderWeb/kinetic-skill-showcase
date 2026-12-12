import * as THREE from './vendor/three.module.js';

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
camera.position.set(0, 1.45, 7.4);
camera.lookAt(0, 1.32, 0);

scene.add(new THREE.AmbientLight(0xfff1e0, 1.1));
const sun = new THREE.DirectionalLight(0xffffff, 2.4);
sun.position.set(3, 5, 4);
scene.add(sun);
const rim = new THREE.DirectionalLight(0xffd0e0, 0.9);
rim.position.set(-4, 2, -3);
scene.add(rim);

const grad = new THREE.DataTexture(new Uint8Array([110, 190, 255]), 3, 1, THREE.RedFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter;
grad.needsUpdate = true;
const toon = c => new THREE.MeshToonMaterial({ color: c, gradientMap: grad });
const flat = c => new THREE.MeshBasicMaterial({ color: c });
const outlineMat = (w) => {
  const m = new THREE.MeshBasicMaterial({ color: 0x3a2533, side: THREE.BackSide });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${w.toFixed(4)};`); };
  return m;
};
const OUT = outlineMat(0.014), OUT_S = outlineMat(0.008);

const COL = { body: 0xffc93c, belly: 0xfff0b8, cheek: 0xff8fa3, shoe: 0x4a7dff, sole: 0xffffff, ball: 0xff5d73, eye: 0xffffff, pupil: 0x2a1a24, mouth: 0x6b2238, tongue: 0xff7088, brow: 0x3a2533 };
const MAT = { body: toon(COL.body), belly: toon(COL.belly), cheek: flat(COL.cheek), shoe: toon(COL.shoe), sole: toon(COL.sole), ball: toon(COL.ball), eye: toon(COL.eye), pupil: flat(COL.pupil), mouth: flat(COL.mouth), tongue: flat(COL.tongue), brow: flat(COL.brow), shine: flat(0xffffff) };

const pickables = [];
function part(geo, mat, parent, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], out = OUT, pick = true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p); m.rotation.set(...r); m.scale.set(...s);
  if (out) m.add(new THREE.Mesh(geo, out));
  parent.add(m);
  if (pick) pickables.push(m);
  return m;
}
const joint = (parent, p = [0, 0, 0]) => { const j = new THREE.Group(); j.position.set(...p); parent.add(j); return j; };

const stage = new THREE.Group(); scene.add(stage);
const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(120,50,30,0.42)'); r.addColorStop(0.6, 'rgba(120,50,30,0.18)'); r.addColorStop(1, 'rgba(120,50,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.002; stage.add(shadow);

const HIP_Y = 0.58, L1 = 0.22, L2 = 0.2, HEAD_R = 0.52;
const root = joint(stage, [0, HIP_Y, 0]);
const waist = joint(root);
const squash = joint(waist);
part(new THREE.SphereGeometry(0.3, 32, 20), MAT.body, squash, { p: [0, 0.04, 0], s: [1.1, 0.8, 0.95], out: null });
const spine = joint(squash, [0, 0.06, 0]);
part(new THREE.SphereGeometry(0.36, 36, 24), MAT.body, spine, { p: [0, 0.27, 0], s: [1.05, 1.12, 0.95] });
part(new THREE.SphereGeometry(0.26, 28, 18), MAT.belly, spine, { p: [0, 0.2, 0.19], s: [0.95, 1.05, 0.68], out: null });
const neck = joint(spine, [0, 0.6, 0]);
const head = joint(neck, [0, 0.42, 0]);
part(new THREE.SphereGeometry(HEAD_R, 48, 32), MAT.body, head);

const faceDir = (x, y) => new THREE.Vector3(x, y, Math.sqrt(Math.max(HEAD_R * HEAD_R - x * x - y * y, 0.0001))).normalize();
const onFace = (obj, x, y, inset = 0) => { const d = faceDir(x, y); obj.position.copy(d).multiplyScalar(HEAD_R - inset); obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d); };

const eyes = [1, -1].map(s => {
  const g = new THREE.Group(); head.add(g); onFace(g, s * 0.185, 0.07, 0.045);
  const inner = new THREE.Group(); inner.scale.set(1, 1.18, 0.55); g.add(inner);
  part(new THREE.SphereGeometry(0.13, 32, 24), MAT.eye, inner, { out: OUT_S, pick: false });
  const pupil = new THREE.Group(); inner.add(pupil);
  part(new THREE.SphereGeometry(0.068, 24, 16), MAT.pupil, pupil, { s: [1, 1, 0.45], out: null, pick: false });
  part(new THREE.SphereGeometry(0.02, 12, 8), MAT.shine, pupil, { p: [0.024, 0.03, 0.03], out: null, pick: false });
  const lidU = part(new THREE.SphereGeometry(0.138, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), MAT.body, inner, { out: null, pick: false });
  const lidD = part(new THREE.SphereGeometry(0.137, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), MAT.body, inner, { out: null, pick: false });
  return { s, g, pupil, lidU, lidD };
});
const brows = [1, -1].map(s => {
  const g = new THREE.Group(); head.add(g);
  const m = part(new THREE.CapsuleGeometry(0.024, 0.11, 6, 12), MAT.brow, g, { r: [0, 0, Math.PI / 2], s: [1, 1, 0.6], out: null, pick: false });
  return { s, g, m };
});
[1, -1].forEach(s => { const g = new THREE.Group(); head.add(g); onFace(g, s * 0.3, -0.1, 0.01); part(new THREE.SphereGeometry(0.07, 20, 12), MAT.cheek, g, { s: [1.2, 0.8, 0.25], out: null, pick: false }); });

const mouth = new THREE.Mesh(new THREE.BufferGeometry(), MAT.mouth); head.add(mouth);
const tongue = new THREE.Mesh(new THREE.BufferGeometry(), MAT.tongue); head.add(tongue);
mouth.renderOrder = 1; tongue.renderOrder = 2;
MAT.mouth.polygonOffset = true; MAT.mouth.polygonOffsetFactor = -2; MAT.mouth.polygonOffsetUnits = -2;
MAT.tongue.polygonOffset = true; MAT.tongue.polygonOffsetFactor = -4; MAT.tongue.polygonOffsetUnits = -4;
const MOUTH_Y = -0.15;
function wrapShape(shape, lift, mesh) {
  const g = new THREE.ShapeGeometry(shape, 14);
  const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const d = faceDir(a.getX(i), a.getY(i) + MOUTH_Y); a.setXYZ(i, d.x * (HEAD_R + lift), d.y * (HEAD_R + lift), d.z * (HEAD_R + lift)); }
  mesh.geometry.dispose(); mesh.geometry = g;
}
function buildMouth(open, smile, width) {
  const w = 0.11 * width, c = smile * 0.055;
  const th = 0.018 + open * 0.2;
  const up = c - smile * 0.075 * (1 - open * 0.7);
  const lo = up - th * 2 - Math.max(smile, 0) * 0.03;
  const sh = new THREE.Shape();
  sh.moveTo(-w, c); sh.quadraticCurveTo(0, up, w, c); sh.quadraticCurveTo(0, lo, -w, c);
  wrapShape(sh, 0.003, mouth);
  tongue.visible = open > 0.22;
  if (tongue.visible) {
    const ty = (c + lo) / 2 - (lo - up) * 0.18, tw = w * 0.5, tt = Math.min(th * 0.42, 0.06);
    const ts = new THREE.Shape(); ts.absellipse(0, ty, tw, tt, 0, Math.PI * 2, false, 0);
    wrapShape(ts, 0.005, tongue);
  }
}

const antJ = joint(head, [0, HEAD_R - 0.03, 0]);
part(new THREE.CylinderGeometry(0.016, 0.02, 0.3, 10), MAT.body, antJ, { p: [0, 0.15, 0], out: OUT_S });
part(new THREE.SphereGeometry(0.068, 20, 14), MAT.ball, antJ, { p: [0, 0.32, 0], out: OUT_S });

const arms = [1, -1].map(s => {
  const sh = joint(spine, [s * 0.35, 0.5, 0]);
  part(new THREE.SphereGeometry(0.1, 16, 12), MAT.body, sh, { out: null });
  part(new THREE.CapsuleGeometry(0.088, 0.17, 6, 14), MAT.body, sh, { p: [0, -0.12, 0] });
  const el = joint(sh, [0, -0.25, 0]);
  part(new THREE.CapsuleGeometry(0.082, 0.15, 6, 14), MAT.body, el, { p: [0, -0.1, 0] });
  const wr = joint(el, [0, -0.21, 0]);
  part(new THREE.SphereGeometry(0.105, 20, 14), MAT.body, wr, { p: [0, -0.05, 0], s: [1, 1.08, 0.82] });
  part(new THREE.SphereGeometry(0.045, 12, 8), MAT.body, wr, { p: [s * -0.075, -0.01, 0.03], out: OUT_S });
  return { s, sh, el, wr, base: sh.position.clone() };
});
const legs = [1, -1].map(s => {
  const hip = joint(root, [s * 0.16, -0.02, 0]);
  part(new THREE.CapsuleGeometry(0.1, 0.12, 6, 14), MAT.body, hip, { p: [0, -0.1, 0] });
  const kn = joint(hip, [0, -L1, 0]);
  part(new THREE.CapsuleGeometry(0.095, 0.1, 6, 14), MAT.body, kn, { p: [0, -0.09, 0] });
  const ft = joint(kn, [0, -L2, 0]);
  part(new THREE.SphereGeometry(0.15, 24, 14), MAT.shoe, ft, { p: [0, -0.05, 0.06], s: [0.85, 0.55, 1.2] });
  part(new THREE.CylinderGeometry(0.125, 0.13, 0.04, 24), MAT.sole, ft, { p: [0, -0.115, 0.06], s: [1, 1, 1.38], out: OUT_S });
  return { s, hip, kn, ft };
});

const SIDE = ['sh', 'aU', 'aF', 'aT', 'el', 'elZ', 'ha', 'lF', 'lO', 'kn', 'ft'];
const DEF = { rX: 0, rY: 0, rZ: 0, tY: 0, lnX: 0, lnZ: 0, sq: 0, spX: 0, spY: 0, spZ: 0, hX: 0, hY: 0, hZ: 0, mo: 0, sm: 0.3, mw: 1, bL: 0, bR: 0, bt: 0, lid: 0, sqz: 0, pu: 1, lkX: 0, lkY: 0, lkW: 0, crW: 1, air: 0 };
for (const f of SIDE) for (const x of 'LR') DEF[f + x] = f === 'aU' ? 0.14 : f === 'el' ? 0.22 : 0;
const FIELDS = Object.keys(DEF);
const expand = o => { const r = {}; for (const k in o) { if (k.endsWith('_')) { r[k.slice(0, -1) + 'L'] = o[k]; r[k.slice(0, -1) + 'R'] = o[k]; } else r[k] = o[k]; } return r; };

const EASE = {
  io: u => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2,
  o: u => 1 - Math.pow(1 - u, 3),
  i: u => u * u * u,
  l: u => u,
  b: u => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); },
};
function clip(dur, keys, opt = {}) {
  let prev = { ...DEF };
  const ks = keys.map(([t, f = {}, e = 'io']) => { const base = f.$ ? { ...DEF } : prev; const p = { ...base, ...expand(f) }; delete p.$; prev = p; return { t, p, e }; });
  return { dur, ks, loop: !!opt.loop, fx: opt.fx, label: opt.label };
}
function sample(c, t, out) {
  const ks = c.ks;
  let i = 0; while (i < ks.length - 2 && t >= ks[i + 1].t) i++;
  const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)];
  const u = b.t > a.t ? Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))) : 1;
  const e = EASE[b.e](u);
  for (const f of FIELDS) out[f] = a.p[f] + (b.p[f] - a.p[f]) * e;
  if (c.fx) c.fx(t, out);
  return out;
}
const env = (t, a, b, r = 0.2) => Math.min(1, Math.max(0, (t - a) / r)) * Math.min(1, Math.max(0, (b - t) / r));
const TAU = Math.PI * 2;

const CLIPS = {
  idle: clip(4, [[0, { lnZ: 0.025, spZ: -0.03, hZ: 0.03 }], [2, { lnZ: -0.025, spZ: 0.03, hZ: -0.03 }], [4, { lnZ: 0.025, spZ: -0.03, hZ: 0.03 }]], {
    loop: true, label: 'idle',
    fx: (t, p) => { const b = Math.sin(t * TAU / 4); p.shL += b * 0.035; p.shR += b * 0.035; p.spX += b * 0.02; p.sq -= b * 0.015; },
  }),
  wave: clip(3.4, [
    [0, {}],
    [0.28, { aUR: 0.05, elR: 0.5, shR: 0.12, lnZ: 0.05, hZ: -0.06, sm: 0.45, sq: 0.04 }],
    [0.62, { aUR: 1.35, aFR: 0.25, elR: 0.15, elZR: 1.5, haR: 0.2, shR: 0.18, lnZ: -0.07, hZ: 0.14, hY: 0.12, sm: 0.95, mo: 0.28, sqz: 0.55, bL: 0.35, bR: 0.35, sq: -0.03 }, 'b'],
    [2.5, {}],
    [2.95, { aUR: 0.35, elR: 0.4, elZR: 0.2, haR: 0, shR: 0, lnZ: 0, hZ: 0.05, hY: 0, mo: 0.05, sqz: 0.2, sm: 0.6 }],
    [3.4, { $: 1, sm: 0.45 }],
  ], {
    label: 'wave',
    fx: (t, p) => { const e = env(t, 0.62, 2.5, 0.25); const w = Math.sin((t - 0.62) * TAU * 2.1); p.elZR += w * 0.42 * e; p.haR += Math.sin((t - 0.62) * TAU * 2.1 - 0.9) * 0.35 * e; p.hZ += w * 0.03 * e; },
  }),
  laugh: clip(3.8, [
    [0, {}],
    [0.22, { sm: 0.7, mo: 0.18, sqz: 0.45, hX: 0.12, spX: 0.08, sh_: 0.05 }],
    [0.5, { lnX: -0.2, spX: -0.16, hX: -0.38, mo: 0.85, sm: 1, sqz: 1, lid: 0.3, bL: 0.55, bR: 0.55, bt: 0.45, aU_: 0.32, aF_: 0.2, el_: 1.25, sh_: 0.22, rY: 0.03, crW: 0.2 }, 'b'],
    [1.7, { lnX: -0.13, hX: -0.3, spX: -0.1 }],
    [2.05, { lnX: 0.22, spX: 0.28, hX: 0.22, mo: 0.75, aUR: 0.45, aFR: 1.0, elR: 0.35, lF_: 0.25, kn_: 0.55, aUL: 0.32, aFL: 0.25, elL: 1.3 }],
    [2.3, { aFR: 0.55, elR: 0.15 }, 'i'],
    [2.65, { lnX: 0.05, spX: 0.05, hX: 0.02, mo: 0.4, sm: 0.9, sqz: 0.75, aFR: 0.3, elR: 0.5, lF_: 0, kn_: 0, lid: 0.15 }],
    [3.8, { $: 1, sm: 0.55, sqz: 0.25 }],
  ], {
    label: 'laugh',
    fx: (t, p) => { const e = env(t, 0.5, 2.65, 0.15); const h = Math.abs(Math.sin(t * TAU * 3.6)); p.shL += h * 0.12 * e; p.shR += h * 0.12 * e; p.rY += h * 0.018 * e; p.mo += (h - 0.5) * 0.22 * e; p.hX += Math.sin(t * TAU * 3.6) * 0.05 * e; p.sq += (h - 0.5) * 0.04 * e; },
  }),
  dance: clip(8.28, [[0, { sm: 0.85, mo: 0.12, sqz: 0.35, crW: 0.15 }], [8.28, {}]], {
    loop: true, label: 'dance',
    fx: (t, p) => {
      const beat = 60 / 116, b = t / beat;
      const c = 0.5 + 0.5 * Math.cos(TAU * b);
      const s2 = Math.sin(Math.PI * b / 2);
      p.lFL += 0.18 * c; p.lFR += 0.18 * c; p.knL += 0.36 * c; p.knR += 0.36 * c;
      const lift = Math.max(0, Math.sin(Math.PI * b));
      if (Math.floor(b) % 2 === 0) { p.lFL += 0.45 * lift; p.knL += 0.8 * lift; } else { p.lFR += 0.45 * lift; p.knR += 0.8 * lift; }
      p.rX = 0.1 * s2; p.lnZ = -0.07 * s2; p.tY = 0.22 * s2; p.spY = -0.18 * s2; p.spZ = 0.06 * s2;
      p.hX = 0.13 * Math.sin(TAU * b - 0.9); p.hZ = 0.09 * Math.sin(Math.PI * b); p.hY = -0.1 * s2;
      p.sq = 0.05 * (c - 0.5);
      p.mo = 0.12 + 0.18 * Math.max(0, Math.sin(TAU * b / 4));
      const sec = Math.floor(b / 8) % 2;
      if (sec === 0) {
        const pump = Math.sin(TAU * b / 2);
        p.aUL = 0.45; p.aUR = 0.45; p.elL = 1.7; p.elR = 1.7;
        p.aFL = 0.55 + 0.45 * pump; p.aFR = 0.55 - 0.45 * pump;
        p.haL = 0.3 * pump; p.haR = -0.3 * pump;
      } else {
        const k = (Math.sin(TAU * b / 2) + 1) / 2;
        p.aUR = 0.6 + 2.0 * k; p.aFR = 0.6 - 0.3 * k; p.elR = 0.25; p.elZR = 0.2 * (1 - k);
        p.aUL = 0.75; p.aFL = -0.15; p.elL = 1.75; p.elZL = 0.9; p.haL = 0.4;
        p.hY += 0.25 * (k - 0.5); p.lkX = 0.6 * (k - 0.5) * -1; p.lkY = 0.5 * k; p.lkW = 0.8;
      }
    },
  }),
  jump: clip(2.3, [
    [0, {}],
    [0.38, { lF_: 0.75, kn_: 1.45, lnX: 0.16, spX: 0.16, aU_: 0.12, aF_: -0.6, el_: 0.3, sq: 0.16, sm: 0.6, sqz: 0.35, hX: 0.12 }],
    [0.52, { rY: 0.62, sq: -0.16, aU_: 2.55, aF_: 0.25, el_: 0.2, lnX: -0.06, spX: -0.04, hX: -0.12, sm: 1, mo: 0.72, sqz: 0.8, bL: 0.6, bR: 0.6, lF_: 0.15, kn_: 0.35, air: 1 }, 'o'],
    [0.86, { rY: 0.78, sq: 0, aU_: 2.75, lF_: 0.55, kn_: 1.3, mo: 0.8 }, 'o'],
    [1.16, { rY: 0, lF_: 0.62, kn_: 1.25, sq: 0.2, aU_: 1.3, lnX: 0.1, spX: 0.1, hX: 0.08, air: 0, mo: 0.5 }, 'i'],
    [1.42, { lF_: 0.15, kn_: 0.3, sq: -0.04, aU_: 0.6, lnX: 0, spX: 0, hX: 0, mo: 0.35 }, 'o'],
    [2.3, { $: 1, sm: 0.75, sqz: 0.3 }],
  ], { label: 'jump for joy' }),
  surprise: clip(2.6, [
    [0, {}],
    [0.12, { rY: 0.12, air: 1, lnX: -0.13, spX: -0.08, hX: -0.18, aU_: 0.95, aF_: 0.45, el_: 0.65, sh_: 0.32, mo: 0.55, mw: 0.5, sm: -0.15, bL: 1, bR: 1, pu: 0.62, lid: -0.35, sq: -0.13, crW: 0 }, 'o'],
    [0.36, { rY: 0, air: 0, sq: 0.08, lnX: -0.06 }, 'i'],
    [0.55, { sq: 0 }],
    [1.8, { mo: 0.45, sh_: 0.22 }],
    [2.6, { $: 1 }],
  ], { label: 'surprise' }),
  shrug: clip(2.6, [
    [0, {}],
    [0.3, { aU_: 0.25, el_: 0.9, sh_: -0.05, sq: 0.03 }],
    [0.62, { sh_: 0.38, aU_: 0.75, aF_: 0.15, el_: 1.25, aT_: -1.0, ha_: 0.6, hZ: 0.2, hX: -0.05, bt: 0.65, bL: 0.45, bR: 0.45, sm: -0.25, mw: 0.85, lkX: 0.45, lkY: 0.25, lkW: 1, crW: 0.2, lnZ: -0.03 }, 'b'],
    [1.7, { sh_: 0.3, hZ: 0.17 }],
    [2.6, { $: 1 }],
  ], { label: 'shrug' }),
  sad: clip(3.8, [
    [0, {}],
    [0.9, { spX: 0.26, hX: 0.36, lnX: 0.05, sh_: -0.1, aU_: 0.04, el_: 0.12, sm: -0.85, mw: 0.85, bt: 1, bL: 0.15, bR: 0.15, lid: 0.38, lkY: -0.65, lkX: -0.2, lkW: 1, crW: 0 }],
    [1.5, { sh_: 0.18, spX: 0.14, hX: 0.22, rY: 0.02 }],
    [2.3, { sh_: -0.15, spX: 0.3, hX: 0.42, rY: 0 }],
    [3.0, {}],
    [3.8, { $: 1, sm: 0.1 }],
  ], { label: 'sad' }),
  sleepy: clip(4.8, [
    [0, {}],
    [0.6, { aU_: 2.7, aF_: 0.45, el_: 0.45, lnX: -0.12, spX: -0.16, hX: -0.28, mo: 1, mw: 0.85, sm: 0, lid: 0.88, bL: 0.5, bR: 0.5, rY: 0.03, sq: -0.08, crW: 0 }],
    [1.7, { aU_: 2.8, mo: 0.95 }],
    [2.15, { aU_: 0.1, aF_: 0, el_: 0.2, lnX: 0.03, spX: 0.05, hX: 0.1, mo: 0.05, lid: 0.7, bL: 0, bR: 0, rY: 0, sq: 0 }],
    [2.8, { hX: 0.48, spX: 0.22, lid: 1, mo: 0.14 }],
    [3.15, {}],
    [3.3, { hX: -0.12, spX: -0.02, lid: -0.25, bL: 0.85, bR: 0.85, mo: 0.2, sm: -0.1, pu: 0.75, sq: -0.05 }, 'o'],
    [3.9, { lid: 0.45, bL: 0.2, bR: 0.2, pu: 1, hX: 0, sq: 0 }],
    [4.8, { $: 1, lid: 0.25 }],
  ], { label: 'sleepy' }),
  poke: clip(1.9, [
    [0, {}],
    [0.09, { spX: -0.12, lnZ: 0.06, hX: -0.12, sq: -0.09, sh_: 0.32, aU_: 0.55, el_: 1.25, lid: -0.25, mo: 0.32, mw: 0.6, sm: 0, bL: 0.85, bR: 0.85, crW: 0.3 }, 'o'],
    [0.5, { spX: 0.05, lnZ: -0.03, hX: 0.06, hZ: 0.22, spZ: 0.1, sq: 0, sh_: 0.12, aU_: 0.22, aF_: 0.75, el_: 2.0, lid: 0.1, sm: 0.95, mo: 0.3, mw: 0.9, sqz: 0.95, bL: 0.3, bR: 0.3, bt: 0.3 }],
    [1.3, {}],
    [1.9, { $: 1, sm: 0.6, sqz: 0.2 }],
  ], {
    label: 'poke',
    fx: (t, p) => { const e = env(t, 0.5, 1.35, 0.12); const h = Math.abs(Math.sin(t * TAU * 4.2)); p.shL += h * 0.06 * e; p.shR += h * 0.06 * e; p.hZ += Math.sin(t * TAU * 4.2) * 0.04 * e; p.mo += (h - 0.5) * 0.12 * e; },
  }),
};
const MENU = ['idle', 'wave', 'laugh', 'dance', 'jump', 'surprise', 'shrug', 'sad', 'sleepy'];
const REEL = ['wave', 'laugh', ['dance', 8.28], 'jump', 'surprise', 'shrug', 'sad', 'sleepy'];

const GROUP = f => {
  if (/^(mo|sm|mw|bL|bR|bt|lid|sqz|pu|lkX|lkY)$/.test(f)) return 'face';
  if (/^(air|crW|lkW)$/.test(f)) return null;
  if (/^(rX|rY|rZ|tY)$/.test(f)) return 'root';
  if (/^(lnX|lnZ|sq|spX|spY|spZ)$/.test(f)) return 'body';
  if (/^(hX|hY|hZ)$/.test(f)) return 'head';
  const b = f.slice(0, -1);
  if (/^(sh|aU|aF|aT)$/.test(b)) return 'arm';
  if (/^(el|elZ|ha)$/.test(b)) return 'fore';
  return 'leg';
};
const SPR = { root: [420, 0.8], body: [240, 0.62], head: [150, 0.5], arm: [170, 0.52], fore: [120, 0.45], leg: [320, 0.85], face: [700, 0.9] };
const springs = FIELDS.map(f => { const g = GROUP(f); return { f, k: g ? SPR[g][0] : 0, c: g ? 2 * SPR[g][1] * Math.sqrt(SPR[g][0]) : 0, x: DEF[f], v: 0 }; });
const D = { ...DEF };

let cur = 'idle', ct = 0, blendFrom = null, blendT = 1, reel = null;
const T = { ...DEF }, last = { ...DEF };
function play(name) {
  blendFrom = { ...last }; blendT = 0; cur = name; ct = 0;
  document.getElementById('now').textContent = CLIPS[name].label;
  document.querySelectorAll('.bar button[data-c]').forEach(b => b.classList.toggle('on', b.dataset.c === name));
}
function setReel(on) {
  reel = on ? { i: -1, gap: 0 } : null;
  document.querySelector('.bar .reel').classList.toggle('on', on);
  if (on) nextReel(); else play('idle');
}
function nextReel() {
  reel.i = (reel.i + 1) % REEL.length;
  const r = REEL[reel.i]; const name = Array.isArray(r) ? r[0] : r;
  reel.until = Array.isArray(r) ? r[1] : null;
  play(name);
}

const bar = document.getElementById('bar');
MENU.forEach((n, i) => { const b = document.createElement('button'); b.dataset.c = n; b.innerHTML = `${CLIPS[n].label}<kbd>${i + 1}</kbd>`; b.onclick = () => { if (reel) setReel(false); play(n); }; bar.appendChild(b); });
const rb = document.createElement('button'); rb.className = 'reel'; rb.innerHTML = 'play reel<kbd>R</kbd>'; rb.onclick = () => setReel(!reel); bar.appendChild(rb);
addEventListener('keydown', e => { const i = +e.key; if (i >= 1 && i <= MENU.length) { if (reel) setReel(false); play(MENU[i - 1]); } if (e.key === 'r' || e.key === 'R') setReel(!reel); });
document.querySelector('.bar button[data-c="idle"]').classList.add('on');

const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
let drag = null, spin = 0;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: 0, last: e.clientX }; canvas.setPointerCapture(e.pointerId); });
addEventListener('pointermove', e => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = -((e.clientY / innerHeight) * 2 - 1);
  if (drag) { const dx = e.clientX - drag.last; drag.last = e.clientX; drag.moved += Math.abs(dx); if (drag.moved > 4) { canvas.classList.add('drag'); spin += dx * 0.012; } }
});
addEventListener('pointerup', e => {
  if (drag && drag.moved <= 4) {
    ndc.set((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1));
    ray.setFromCamera(ndc, camera);
    if (ray.intersectObjects(pickables, false).length) { if (reel) setReel(false); play('poke'); }
  }
  drag = null; canvas.classList.remove('drag');
});
canvas.addEventListener('dblclick', () => { spin = 0; });

let blinkT = 2 + Math.random() * 2, blink = 0;
const antS = { x: 0, z: 0, vx: 0, vz: 0 }, headP = new THREE.Vector3(), headPrev = new THREE.Vector3(), headV = new THREE.Vector3(), headVPrev = new THREE.Vector3(), headA = new THREE.Vector3();

function apply(d, dt) {
  const look = { x: mouse.sx, y: mouse.sy };
  root.position.set(d.rX, HIP_Y + d.rY, d.rZ);
  root.rotation.set(0, d.tY, 0);
  waist.rotation.set(d.lnX, 0, d.lnZ);
  const sy = 1 - d.sq, sxz = 1 / Math.sqrt(Math.max(0.5, sy));
  squash.scale.set(sxz, sy, sxz);
  spine.rotation.set(d.spX, d.spY, d.spZ);
  neck.rotation.set(d.hX * 0.35, d.hY * 0.3, d.hZ * 0.3);
  head.rotation.set(d.hX * 0.65 - look.y * 0.22 * d.crW, d.hY * 0.7 + look.x * 0.45 * d.crW, d.hZ * 0.7 - look.x * 0.04 * d.crW);
  for (const a of arms) {
    const S = a.s > 0 ? 'L' : 'R';
    a.sh.position.set(a.base.x, a.base.y + d['sh' + S] * 0.09, a.base.z);
    a.sh.rotation.set(-d['aF' + S], a.s * d['aT' + S], a.s * d['aU' + S], 'YXZ');
    a.el.rotation.set(-d['el' + S], 0, a.s * d['elZ' + S]);
    a.wr.rotation.set(0, 0, a.s * d['ha' + S]);
  }
  const drop = [];
  for (const l of legs) {
    const S = l.s > 0 ? 'L' : 'R';
    const lF = d['lF' + S], kn = d['kn' + S];
    l.hip.rotation.set(-lF, 0, l.s * d['lO' + S]);
    l.kn.rotation.set(kn, 0, 0);
    l.ft.rotation.set(lF - kn - d['ft' + S], 0, -l.s * d['lO' + S]);
    drop.push(L1 * (1 - Math.cos(lF)) + L2 * (1 - Math.cos(kn - lF)));
  }
  root.position.y -= Math.min(...drop) * (1 - Math.min(1, Math.max(0, d.air)));
  const lx = look.x * (1 - d.lkW) + d.lkX * d.lkW, ly = look.y * (1 - d.lkW) + d.lkY * d.lkW;
  const lidBase = d.lid + blink;
  for (const e of eyes) {
    e.pupil.position.set(lx * 0.052, ly * 0.048, 0.118);
    e.pupil.scale.setScalar(d.pu);
    e.lidU.rotation.x = -1.32 + (1.6 + 1.32) * Math.min(1, Math.max(-0.25, lidBase));
    e.lidD.rotation.x = 1.6 - (1.6 - 0.28) * Math.min(1, Math.max(0, d.sqz));
  }
  for (const b of brows) {
    const raise = b.s > 0 ? d.bL : d.bR;
    onFace(b.g, b.s * 0.19, 0.27 + raise * 0.06, -0.005);
    b.g.rotateZ(-b.s * d.bt * 0.4);
  }
  buildMouth(Math.max(0, d.mo), d.sm, d.mw);
  root.updateMatrixWorld(true);
  head.getWorldPosition(headP);
  if (dt > 0) {
    headV.subVectors(headP, headPrev).divideScalar(dt);
    headA.subVectors(headV, headVPrev).divideScalar(dt).clampLength(0, 60);
    headVPrev.copy(headV);
  }
  headPrev.copy(headP);
  const steps = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / steps;
  for (let i = 0; i < steps; i++) {
    antS.vx += (-90 * antS.x - 3.2 * antS.vx - headA.z * 0.06) * h;
    antS.vz += (-90 * antS.z - 3.2 * antS.vz + headA.x * 0.06) * h;
    antS.x += antS.vx * h; antS.z += antS.vz * h;
  }
  antJ.rotation.set(antS.x - d.hX * 0.3, 0, antS.z - d.hZ * 0.3);
  const air = Math.max(0, root.position.y - HIP_Y + Math.min(...drop));
  shadow.position.set(d.rX, 0.002, d.rZ);
  const ss = 1 / (1 + air * 1.4); shadow.scale.set(ss, ss, ss); shadow.material.opacity = ss;
}

function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; const tall = innerWidth / innerHeight < 0.9; camera.position.z = tall ? 7.4 * Math.min(1.9, 0.9 / (innerWidth / innerHeight)) : 7.4; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

let prev = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
  const c = CLIPS[cur];
  ct += dt;
  if (!c.loop && ct >= c.dur) { if (reel) { reel.gap += dt; if (reel.gap > 0.7) { reel.gap = 0; nextReel(); } } else play('idle'); }
  if (reel && reel.until && ct >= reel.until) { reel.until = null; nextReel(); }
  const tt = c.loop ? ct % c.dur : Math.min(ct, c.dur);
  sample(c, tt, T);
  if (blendT < 1) { blendT = Math.min(1, blendT + dt / 0.3); const k = EASE.io(blendT); for (const f of FIELDS) T[f] = blendFrom[f] + (T[f] - blendFrom[f]) * k; }
  Object.assign(last, T);
  const steps = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / steps;
  for (const s of springs) {
    if (!s.k) { s.x = T[s.f]; s.v = 0; D[s.f] = s.x; continue; }
    for (let i = 0; i < steps; i++) { s.v += (s.k * (T[s.f] - s.x) - s.c * s.v) * h; s.x += s.v * h; }
    D[s.f] = s.x;
  }
  mouse.sx += (mouse.x - mouse.sx) * (1 - Math.pow(0.002, dt));
  mouse.sy += (mouse.y - mouse.sy) * (1 - Math.pow(0.002, dt));
  blinkT -= dt;
  if (blinkT < 0) { blink = Math.min(1, blink + dt / 0.06); if (blinkT < -0.12) { blinkT = 1.8 + Math.random() * 3.5; } } else blink = Math.max(0, blink - dt / 0.07);
  stage.rotation.y += (spin - stage.rotation.y) * (1 - Math.pow(0.001, dt));
  apply(D, dt);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__dbg = { play, CLIPS, D, T, mouse, setReel, stage, apply, sample };
