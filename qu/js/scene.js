import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from '../vendor/three/addons/loaders/DRACOLoader.js';
import { KTX2Loader } from '../vendor/three/addons/loaders/KTX2Loader.js';
import { EffectComposer } from '../vendor/three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from '../vendor/three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from '../vendor/three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from '../vendor/three/addons/postprocessing/UnrealBloomPass.js';
import { FXAAShader } from '../vendor/three/addons/shaders/FXAAShader.js';
import { mergeGeometries } from '../vendor/three/addons/utils/BufferGeometryUtils.js';
import { LineGeometry } from '../vendor/three/addons/lines/LineGeometry.js';
import { Line2 } from '../vendor/three/addons/lines/Line2.js';
import * as G from './glsl.js';

['defaultVert', 'defaultFrag', 'normalsVert', 'fogParamsVert', 'fogOutputVert', 'fogParamsFrag', 'fogOutputFrag'].forEach(k => { THREE.ShaderChunk[k] = G['chunk_' + k]; });
THREE.ShaderChunk.encodings_fragment = '';

const V3 = THREE.Vector3;
const A = 'assets/webgl/';
const Q = new URLSearchParams(location.search);
const RISEN = Q.has('risen');
const isTouch = matchMedia('(hover: none)').matches;
const mdq = () => innerWidth >= 768;

const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: false, powerPreference: 'high-performance', stencil: false });
const DPR = devicePixelRatio || 1;
const PR = Math.min(DPR, 1.5);
renderer.setPixelRatio(PR);
renderer.setSize(innerWidth, innerHeight, false);
THREE.ColorManagement.enabled = false;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const GU = { uTime: { value: 0 }, uPixelRatio: { value: PR / DPR }, uResolution: { value: new THREE.Vector2(innerWidth * PR, innerHeight * PR) } };

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xfdc371);
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 1, 500);
camera.filmGauge = 100;
camera.setFocalLength(80);
scene.add(camera);

const smooth = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const clamp01 = x => Math.min(1, Math.max(0, x));
const E = {
  none: k => k,
  sineInOut: k => -(Math.cos(Math.PI * k) - 1) / 2,
  expoOut: k => k === 1 ? 1 : 1 - Math.pow(2, -10 * k),
  power2Out: k => 1 - (1 - k) * (1 - k),
  elasticOut: (amp, per) => {
    const p1 = amp >= 1 ? amp : 1;
    let p2 = (per || 0.3) / (amp < 1 ? amp : 1);
    const p3 = p2 / (Math.PI * 2) * (Math.asin(1 / p1) || 0);
    p2 = Math.PI * 2 / p2;
    return k => k === 1 ? 1 : p1 * Math.pow(2, -10 * k) * Math.sin((k - p3) * p2) + 1;
  },
};
const elastic = E.elasticOut(0.57, 0.4);

let NOW = 0;
const tweens = [];
function tween(obj, key, to, dur, ease = E.none, from) {
  for (let i = tweens.length - 1; i >= 0; i--) if (tweens[i].obj === obj && tweens[i].key === key) tweens.splice(i, 1);
  const f = from !== undefined ? from : obj[key];
  if (dur <= 0) { obj[key] = to; return; }
  obj[key] = f;
  tweens.push({ obj, key, from: f, to, dur, ease, start: NOW });
}
function runTweens() {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const t = tweens[i];
    const k = Math.min(1, (NOW - t.start) / t.dur);
    t.obj[t.key] = t.from + (t.to - t.from) * t.ease(k);
    if (k >= 1) tweens.splice(i, 1);
  }
}

const mkL = a => ({ near: a[0], far: a[1], strength: a[2], color: new THREE.Color(a[3]), position: new V3(a[4], a[5], a[6]) });
const FOGV = {
  start: { c: new THREE.Color(0), nD: 0, fD: 37, sD: 1, nH: -15.2, fH: -75, sH: 1, s: 1, mix: 0.7065, L: [[0, 467.4, 0, 6179898, -190, 263, -258], [50, 869.6, 1, 0xba0101, -296, 20, -17], [16.9, 750, 0, 1052696, 146, 6.7, -230]].map(mkL) },
  out: { c: new THREE.Color(5111808), nD: 23.91, fD: 250, sD: 1, nH: -47.8, fH: -64.1, sH: 1, s: 1, mix: 0.51, L: [[0, 369.6, 1, 0xffbd2f, -190, 50, -258], [50, 260.87, 1, 9043968, -296, 20, -17], [16.85, 288.04, 1.304, 0, 146, 6.7, -230]].map(mkL) },
};
const FOG = {
  uEnableFog: { value: true }, uColouredMaterials: { value: false },
  volumetricLights: { value: FOGV.start.L.map(l => ({ near: l.near, far: l.far, strength: l.strength, color: l.color.clone(), position: l.position.clone() })) },
  uFogNear_D: { value: 0 }, uFogFar_D: { value: 37 }, uFogStrength_D: { value: 1 },
  uFogNear_H: { value: -15.2 }, uFogFar_H: { value: -75 }, uFogStrength_H: { value: 1 },
  uFogStrength: { value: 1 }, uWorldFogColor: { value: new THREE.Color(0) }, uWorldFogColorMix: { value: 0.7065 }, uDebugFog: { value: false },
};
function updateFog(sp) {
  const k = E.sineInOut(clamp01(sp / 0.12));
  const a = FOGV.start, b = FOGV.out, L = (x, y) => x + (y - x) * k;
  FOG.uWorldFogColor.value.copy(a.c).lerp(b.c, k);
  FOG.uFogNear_D.value = L(a.nD, b.nD); FOG.uFogFar_D.value = L(a.fD, b.fD); FOG.uFogStrength_D.value = L(a.sD, b.sD);
  FOG.uFogNear_H.value = L(a.nH, b.nH); FOG.uFogFar_H.value = L(a.fH, b.fH); FOG.uFogStrength_H.value = L(a.sH, b.sH);
  FOG.uFogStrength.value = L(a.s, b.s); FOG.uWorldFogColorMix.value = L(a.mix, b.mix);
  FOG.volumetricLights.value.forEach((v, i) => {
    const p = a.L[i], q = b.L[i];
    v.near = L(p.near, q.near); v.far = L(p.far, q.far); v.strength = L(p.strength, q.strength);
    v.color.copy(p.color).lerp(q.color, k); v.position.copy(p.position).lerp(q.position, k);
  });
}
updateFog(0.001 * 0.12);

const CB = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
function SM(name, uniforms, params = {}, defines = {}, fog = true) {
  return new THREE.ShaderMaterial({
    vertexShader: G[name + '_v'], fragmentShader: G[name + '_f'],
    uniforms: fog ? { ...uniforms, ...FOG } : uniforms,
    defines: fog ? { NUM_V_LIGHTS: 3, ...defines } : defines,
    ...params,
  });
}

const draco = new DRACOLoader().setDecoderPath('vendor/three/addons/libs/draco/');
const ktx2 = new KTX2Loader().setTranscoderPath('vendor/three/addons/libs/basis/').detectSupport(renderer);
const gltf = new GLTFLoader().setDRACOLoader(draco);

const total = { n: 0, done: 0 };
const track = p => { total.n++; return p.then(v => { total.done++; window.__hqProgress = Math.min(0.99, total.done / total.n); return v; }); };
const loadTex = (p, srgb, repeat) => track(ktx2.loadAsync(A + 'images/' + p).then(t => {
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.needsUpdate = true;
  return t;
}).catch(() => null));
const loadGlb = p => track(gltf.loadAsync(A + 'models/' + p).then(g => g.scene.children[0]).catch(() => null));

const data = await track(fetch(A + 'objectdata.unseen').then(r => r.json()));
const P = data.paths;
const toV = a => new V3(a[0], a[1], a[2]);

const TX = {};
const texJobs = [
  ['faces_2', 'faces_2.ktx2', 0, 1], ['faces_3', 'faces_3.ktx2', 0, 1], ['hex', 'hex.ktx2', 1, 1], ['matcap', 'matcap.ktx2', 1, 0],
  ['floor', 'floor-lightmap.ktx2', 1, 0], ['baseLm', 'base-lightmap.ktx2', 1, 0], ['baseMask', 'base-top-mask.ktx2', 0, 0],
  ['walls', 'walls-2.ktx2', 0, 1], ['wallsN', 'walls-2-Normal.ktx2', 0, 1], ['wallsR', 'walls-2-Roughness.ktx2', 0, 1],
  ['bridgesRim', 'bridges-rim.ktx2', 1, 0], ['bridgesLm', 'bridges-lightmap.ktx2', 1, 0],
  ['car0', 'car0.ktx2', 0, 0], ['car1', 'car1.ktx2', 0, 0],
  ['peopleL0', 'people-L0-lightmap.ktx2', 1, 1], ['people', 'people.ktx2', 1, 1], ['logoHex', 'logo/logo-hex.ktx2', 0, 1],
];
for (let c = 0; c < 3; c++) {
  for (let b = 0; b < 4; b++) texJobs.push([`city${c}-b${b}`, `city${c}-b${b}-lightmap.ktx2`, 1, 1]);
  texJobs.push([`rails-city${c}`, `rails-city${c}.ktx2`, 1, 1]);
}
for (let s = 1; s <= 10; s++) texJobs.push([`sign-${s}`, `signs/sign_${s}.ktx2`, 1, 0]);
const modelNames = ['floor', 'base-top', 'bridges', 'car0', 'car1', 'sign', 'logo', 'city0', 'city1', 'city2', 'p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7'];
const [texArr, modelArr] = await Promise.all([
  Promise.all(texJobs.map(j => loadTex(j[1], j[2], j[3]))),
  Promise.all(modelNames.map(n => loadGlb(n + '.glb'))),
]);
texJobs.forEach((j, i) => { TX[j[0]] = texArr[i]; });
const MD = {}; modelNames.forEach((n, i) => { MD[n] = modelArr[i]; });
{
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = '#fff'; x.lineWidth = 12; x.lineJoin = 'round';
  x.strokeRect(40, 40, 176, 176);
  x.lineWidth = 16; x.beginPath(); x.moveTo(96, 72); x.lineTo(96, 184); x.moveTo(96, 128); x.lineTo(160, 128); x.lineTo(160, 184); x.stroke();
  const t = new THREE.CanvasTexture(c); t.flipY = false;
  TX['sign-0'] = t;
}

const _q = new THREE.Quaternion();
function QU(o, rec) {
  if (!rec) return;
  if (o.isBufferGeometry) {
    if (rec[1]) o.applyQuaternion(_q.set(rec[1][0], rec[1][1], rec[1][2], rec[1][3]));
    if (rec[0]) o.translate(rec[0][0], rec[0][1], rec[0][2]);
    if (rec[2]) o.scale(rec[2][0], rec[2][1], rec[2][2]);
    return;
  }
  if (rec[0]) o.position.set(rec[0][0], rec[0][1], rec[0][2]);
  if (rec[1]) o.rotation.setFromQuaternion(_q.set(rec[1][0], rec[1][1], rec[1][2], rec[1][3]));
  if (rec[2]) o.scale.set(rec[2][0], rec[2][1], rec[2][2]);
}

const opts = { scrollPosition: 0, cameraTargetPathProgress: 0, revealProgress: 0, mainBuildingReveal: 0, cameraZOffset: 15, cameraYTranslate: 5, cameraZTranslate: 15, cameraPitchUp: 0 };
const C = {};

{
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 32), SM('basic', { uProgress: { value: 0 }, uColor: { value: new THREE.Color(0) }, uTexture: { value: null }, uRepeatTexture: { value: null } }, { side: THREE.BackSide, depthWrite: false }));
  m.scale.setScalar(500); m.position.y = 249; m.renderOrder = -1; m.frustumCulled = false;
  scene.add(m); C.sky = m;
}

if (MD.floor) {
  const m = new THREE.Mesh(MD.floor.geometry, SM('basic', { uProgress: { value: 0 }, uColor: { value: new THREE.Color(0) }, uTexture: { value: TX.floor }, uRepeatTexture: { value: null } }, {}, { USE_TEXTURE: true }));
  QU(m, data.objects.floor[0]);
  scene.add(m); C.worldFloor = m;
}

const peopleGU = { uProgress: { value: 0 } };
{
  const geos = [];
  for (let i = 0; i < 8; i++) {
    const g = MD['p' + i]; const recs = data['p' + i];
    if (!g || !recs) continue;
    recs.sort((a, b) => a[0][1] - b[0][1]);
    const geo = g.geometry.clone(); QU(geo, recs[0]); geos.push(geo);
  }
  const merged = geos.length ? mergeGeometries(geos, false) : null;
  C.people = new THREE.Group();
  if (merged) {
    const m = new THREE.Mesh(merged, SM('people', { uProgress: peopleGU.uProgress, uGradientSpread: { value: 0.015 }, uGroundFloorBegin: { value: 1.74 }, uHexTexScale: { value: 16 }, uRecTexScale: { value: 4 }, tRecText: { value: TX.faces_2 }, tHexText: { value: TX.hex }, uColorTexture: { value: TX.peopleL0 }, uRepeatTexture: { value: TX.people } }));
    C.people.add(m);
  }
  scene.add(C.people);
}

function ringGeometry(src) {
  const g = src.index ? src : src;
  const pos = g.attributes.position, idx = g.index;
  const quads = pos.count / 4;
  const cx = new Float32Array(quads);
  for (let q = 0; q < quads; q++) { let s = 0; for (let k = 0; k < 4; k++) s += pos.getX(q * 4 + k); cx[q] = s / 4; }
  const tris = {};
  for (let t = 0; t < idx.count; t += 3) { const q = Math.floor(idx.getX(t) / 4); (tris[q] = tris[q] || []).push([idx.getX(t), idx.getX(t + 1), idx.getX(t + 2)]); }
  const names = Object.keys(g.attributes);
  const out = {}; names.forEach(n => { out[n] = []; });
  const index = [];
  let vc = 0;
  const emit = (q, mirror) => {
    const base = vc;
    for (let k = 0; k < 4; k++) {
      const v = q * 4 + k;
      for (const n of names) {
        const a = g.attributes[n];
        for (let c = 0; c < a.itemSize; c++) {
          let val = a.getComponent(v, c);
          if (mirror && (n === 'position' || n === 'normal') && c === 0) val = -val;
          out[n].push(val);
        }
      }
      vc++;
    }
    for (const tr of tris[q] || []) {
      const a = tr[0] - q * 4 + base, b = tr[1] - q * 4 + base, c = tr[2] - q * 4 + base;
      if (mirror) index.push(a, c, b); else index.push(a, b, c);
    }
  };
  for (let q = 0; q < quads; q++) {
    if (cx[q] < -0.05) { emit(q, false); emit(q, true); }
    else if (cx[q] <= 0.05) emit(q, false);
  }
  const ng = new THREE.BufferGeometry();
  for (const n of names) ng.setAttribute(n, new THREE.Float32BufferAttribute(out[n], g.attributes[n].itemSize));
  ng.setIndex(index);
  return ng;
}

const logo = { hidden: false, mesh: null };
if (MD.logo) {
  const mat = new THREE.ShaderMaterial({
    vertexShader: G.logo_v, fragmentShader: G.logo_f,
    uniforms: { uTime: GU.uTime, uProgress: { value: 0 }, uDiffuse: { value: TX.logoHex }, uTexScale: { value: 9 }, uMousePos: { value: new V3(10, 10, 0) }, uRadius: { value: 1.5 }, uDistortion: { value: 0.07 }, uColor1: { value: new THREE.Color(0xac1b00) }, uColor2: { value: new THREE.Color(0xfbdc77) }, uColorHover: { value: new THREE.Color(0xafab3f) }, uColorStrength: { value: 0 }, uColorSpeed: { value: 2 }, uColorAmplitude: { value: 0.2 } },
    transparent: true, blending: THREE.AdditiveBlending,
  });
  const m = new THREE.Mesh(ringGeometry(MD.logo.geometry), mat);
  QU(m, data.objects.logo[0]);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(), SM('glow', { uTime: GU.uTime, uColor: { value: new THREE.Color(0xff1400) }, uOpacity: { value: 0.53 }, uInnerRadius: { value: 1.99 }, uOuterRadius: { value: 1.67 }, uScale: { value: 0.36 } }, { transparent: true, blending: THREE.AdditiveBlending, depthTest: false }));
  glow.scale.setScalar(9.68); glow.position.y = 0.25;
  m.add(glow);
  logo.mesh = m; logo.glow = glow; logo.origScale = 9.68; logo.origOpacity = 0.53;
  logo.cur = new THREE.Vector2(); logo.mv = new V3(); logo.v = new V3();
  glow.scale.setScalar(0); glow.material.uniforms.uOpacity.value = 0;
  m.onBeforeRender = () => {
    if (logo.hidden) return;
    logo.cur.lerp(pointer, 0.1 * normDelta);
    logo.mv.set(logo.cur.x, logo.cur.y, 0.5).unproject(camera).sub(camera.position).normalize();
    const t = logo.v.copy(m.position).sub(camera.position).dot(logo.mv);
    mat.uniforms.uMousePos.value.copy(camera.position).add(logo.mv.multiplyScalar(t));
  };
  scene.add(m); C.logo = m;
}
const logoT = { gs: 0 };
function logoTo(on, from) {
  if (!logo.mesh) return;
  const d = on ? 5 : 4;
  const u = logo.mesh.material.uniforms;
  tween(u.uProgress, 'value', on ? 1 : 0, d, elastic, from ? 0 : undefined);
  tween(logoT, 'gs', on ? 1 : 0, d, elastic, from ? 0 : undefined);
  tween(logo.glow.material.uniforms.uOpacity, 'value', on ? logo.origOpacity : 0, d, elastic, from ? 0 : undefined);
  if (C.baseTop) tween(C.baseTop.material.uniforms.uDiffuseRedAmount, 'value', on ? 1 : 0, d, elastic, from ? 0 : undefined);
}

const towerGU = {
  uGroundFloorBegin: { value: -50 }, uAnimate: { value: true }, uAnimateUpFlag: { value: false }, uAnimateUp: { value: -1 },
  uFragNoiseScale: { value: 10 }, uFragNoiseSpeed: { value: 2.5 }, uFragNoiseStrength: { value: 0.13 }, uHexTexScale: { value: 20 }, uRecTexScale: { value: 0 },
  uOverallGradientSpread: { value: 0.13 }, uFlameBandWidth: { value: 0.462 }, uEdgeTextureSubtractStrength: { value: 0.559 }, uFlameColorGradientSpread: { value: 0.15 },
  uFlameColorChangeOffset: { value: 0.239 }, uFlameStrength: { value: 0.75 }, uFlameTopColor: { value: new THREE.Color(0xffcebf) }, uFlameBottomColor: { value: new THREE.Color(0xffa066) },
  uBalconiesBlendMode: { value: 0 }, uBalconiesBlendAlpha: { value: 1 }, uBalconyBaseColorTop: { value: new THREE.Color(0xffeee5) }, uBalconyBaseColorBottom: { value: new THREE.Color(7286290) },
};
C.towers = new THREE.Group();
const towerMeshes = {};
{
  const dummy = new THREE.Object3D(), size = new V3();
  for (let ci = 0; ci < 3; ci++) {
    const key = 'city' + ci, g = MD[key], recs = data[key];
    if (!g || !recs) continue;
    const mat = SM('tower', {
      uProgress: { value: 0 }, uTime: GU.uTime,
      tColorText0: { value: TX[key + '-b0'] }, tColorText1: { value: TX[key + '-b1'] }, tColorText2: { value: TX[key + '-b2'] }, tColorText3: { value: TX[key + '-b3'] },
      tRailsTex: { value: TX['rails-' + key] }, tRecText: { value: TX.faces_2 }, tHexText: { value: TX.hex }, tMatCap: { value: TX.matcap }, tRepeatedTexWalls: { value: TX.walls },
      ...towerGU,
    }, { transparent: false, ...CB }, { USE_MATCAP: true });
    const geo = g.geometry.clone();
    const n = recs.length;
    const im = new THREE.InstancedMesh(geo, mat, n);
    const so = [], hh = [], tn = [], sp = [];
    geo.computeBoundingBox(); geo.boundingBox.getSize(size);
    for (let i = 0; i < n; i++) {
      QU(dummy, recs[i]); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
      const deg = Math.round(THREE.MathUtils.radToDeg(dummy.rotation.y));
      const s = deg === 0 ? 0 : deg === 90 ? 1 : deg === 180 ? 2 : deg === -90 ? 3 : NaN;
      const sec = recs[i][3].section;
      const a = 0.2 * THREE.MathUtils.seededRandom(sec), b = (THREE.MathUtils.seededRandom(sec) + 1) * 0.5;
      so.push(a); hh.push(size.y); tn.push(s); sp.push(b);
    }
    geo.setAttribute('startOffset', new THREE.InstancedBufferAttribute(new Float32Array(so), 1));
    geo.setAttribute('speed', new THREE.InstancedBufferAttribute(new Float32Array(sp), 1));
    geo.setAttribute('objectHeight', new THREE.InstancedBufferAttribute(new Float32Array(hh), 1));
    geo.setAttribute('textureNum', new THREE.InstancedBufferAttribute(new Float32Array(tn), 1));
    C.towers.add(im); towerMeshes[key] = im;
  }
  scene.add(C.towers);
}

const pipeGU = { uGroundFloorBegin: { value: -50 }, uGradientSpread: { value: 0.07 }, linewidth: { value: 0.15 }, uBlendFrequency: { value: 120 }, uBlendSpeed: { value: 1.8 } };
const pipeCol = { c1: { value: new THREE.Color(0xffb99a) }, c2: { value: new THREE.Color(0xea805a) } };
C.pipes = new THREE.Group();
const pipesByCity = {};
{
  const dummy = new THREE.Object3D();
  const vecs = {};
  Object.keys(P).filter(k => k.startsWith('pip-city')).forEach(k => {
    const segs = P[k]; vecs[k.replace('pip-', '')] = [];
    for (let s = 0; s < segs.length - 1; s++) vecs[k.replace('pip-', '')].push(segs[s].map(toV));
  });
  const res = new THREE.Vector2(innerWidth, innerHeight);
  for (const key of ['city0', 'city1', 'city2']) {
    pipesByCity[key] = [];
    const recs = data[key]; if (!recs || !vecs[key]) continue;
    recs.forEach(rec => {
      QU(dummy, rec); dummy.updateMatrix();
      const sec = rec[3].section;
      const a = 0.2 * THREE.MathUtils.seededRandom(sec), r = (THREE.MathUtils.seededRandom(sec) + 1) * 0.5;
      for (const seg of vecs[key]) {
        const arr = [];
        seg.forEach(v => { const t = v.clone().applyMatrix4(dummy.matrix); arr.push(t.x, t.y, t.z); });
        const lg = new LineGeometry(); lg.setPositions(arr);
        const mat = SM('pipe', {
          uProgress: { value: 0 }, uTime: GU.uTime, uColor1: pipeCol.c1, uColor2: pipeCol.c2, uColMultiply: { value: 1 }, uSpeed: { value: r }, uStartOffset: { value: a }, uSection: { value: sec },
          vertexColors: { value: false }, worldUnits: { value: true }, resolution: { value: res.clone() }, dashed: { value: false }, dashScale: { value: 1 }, dashSize: { value: 1 }, dashOffset: { value: 0 }, gapSize: { value: 1 }, opacity: { value: 1 },
          ...pipeGU,
        }, { transparent: false, ...CB }, { WORLD_UNITS: '' });
        const line = new Line2(lg, mat);
        C.pipes.add(line); pipesByCity[key].push(line);
      }
    });
  }
  scene.add(C.pipes);
}

class SplineTex {
  constructor() { this.CH = 4; this.W = 2048; this.H = 4; this.texture = this.init(1); }
  init(n) {
    const t = new THREE.DataTexture(new Float32Array(this.W * this.H * n * this.CH), this.W, this.H * n, THREE.RGBAFormat, THREE.FloatType);
    t.wrapS = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
  }
  update(tex, curve, s = 0) {
    const i = Math.floor(this.W * (this.H / 4));
    curve.arcLengthDivisions = i / 2; curve.updateArcLengths();
    const pts = curve.getSpacedPoints(i), fr = curve.computeFrenetFrames(i, true);
    for (let t = 0; t < i; t++) {
      const row = Math.floor(t / this.W), col = t % this.W;
      let r = pts[t]; this.set(tex, col, r.x, r.y, r.z, 0 + row + this.H * s);
      r = fr.tangents[t]; this.set(tex, col, r.x, r.y, r.z, 1 + row + this.H * s);
      r = fr.normals[t].negate(); this.set(tex, col, r.x, r.y, r.z, 2 + row + this.H * s);
      r = fr.binormals[t].negate(); this.set(tex, col, r.x, r.y, r.z, 3 + row + this.H * s);
    }
    tex.needsUpdate = true;
  }
  set(tex, x, a, b, c, y) { const d = tex.image.data, o = this.CH * this.W * y; d[x * this.CH + o] = a; d[x * this.CH + o + 1] = b; d[x * this.CH + o + 2] = c; d[x * this.CH + o + 3] = 1; }
}
const carShared = {
  uJitterAmplitude: { value: 0.4 }, uJitterFrequency: { value: 0.2 }, uJitterFollow: { value: 0 },
  trailColorBegin: { value: new THREE.Color(0xffcdac) }, trailColorEnd: { value: new THREE.Color(0xe66044) },
  uTrailLength: { value: 0.9 }, uTrailFallOffEnd: { value: 0.9 }, uColorOffset: { value: 0.163 }, uColorFallOff: { value: 0.28 },
};
C.cars = new THREE.Group();
const cars = [];
let carsEnabled = false;
{
  const keys = Object.keys(P).filter(k => k.startsWith('car'));
  keys.forEach((k, e) => {
    const pts = P[k][0].map(toV);
    const startOffset = Number(((0 + 0.32 * e) % 0.9).toFixed(2)), speed = 897e-6;
    const curve = new THREE.CatmullRomCurve3(pts, false);
    const carOff = 30 / curve.getLength();
    const st = new SplineTex();
    const dto = { uTextureHeight: { value: st.H }, uNumberOfCurves: { value: 1 }, textureHeight: { value: st.H }, pathOffset: { value: 0 }, pathSegment: { value: 1 }, spineOffset: { value: 15 }, spineLength: { value: 13 } };
    const jitter = { uJitterAmplitude: carShared.uJitterAmplitude, uJitterFrequency: carShared.uJitterFrequency, uJitterFollow: carShared.uJitterFollow };
    const g = e % 2 ? MD.car0 : MD.car1, tx = e % 2 ? TX.car0 : TX.car1;
    const box = new THREE.Box3().setFromPoints(pts), sph = new THREE.Sphere(); box.getBoundingSphere(sph); sph.radius *= 1.5;
    let carMesh = null;
    if (g) {
      const geo = g.geometry.clone(); geo.rotateY(THREE.MathUtils.degToRad(-90));
      carMesh = new THREE.Mesh(geo, SM('car', { uTime: GU.uTime, uDiffuseTexture: { value: tx }, uMatcapTexture: { value: TX.matcap }, uPartStartOffset: { value: carOff }, uStartOffset: { value: startOffset }, spineTexture: { value: st.texture }, flow: { value: 0 }, ...jitter, ...dto }, { side: THREE.DoubleSide }));
      geo.boundingBox = box.clone(); geo.boundingSphere = sph.clone();
      C.cars.add(carMesh);
    }
    const tg = new THREE.PlaneGeometry(25, 2, 10, 1).rotateX(THREE.MathUtils.degToRad(90));
    const trail = new THREE.Mesh(tg, SM('trail', { uColorBegin: carShared.trailColorBegin, uColorEnd: carShared.trailColorEnd, uPartStartOffset: { value: 0 }, uStartOffset: { value: startOffset }, spineTexture: { value: st.texture }, uTrailLength: carShared.uTrailLength, uTrailFallOffEnd: carShared.uTrailFallOffEnd, uColorFallOff: carShared.uColorFallOff, uColorOffset: carShared.uColorOffset, flow: { value: 1 }, uTime: GU.uTime, ...jitter, ...dto }, { side: THREE.DoubleSide, transparent: false, ...CB }));
    tg.boundingBox = box.clone(); tg.boundingSphere = sph.clone();
    C.cars.add(trail);
    dto.spineLength.value = curve.getLength();
    st.update(st.texture, curve, 0);
    cars.push({ dto, startOffset, carOff, speed });
  });
  scene.add(C.cars);
}

class Quad {
  constructor(mat) { this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); }
  render(r) { r.render(this.mesh, this.camera); }
}
class Mipmapper {
  constructor() {
    this.material = new THREE.ShaderMaterial({ vertexShader: G.mip_v, fragmentShader: G.mip_f, uniforms: { map: { value: null }, originalMapSize: { value: new THREE.Vector2() }, parentMapSize: { value: new THREE.Vector2() }, parentLevel: { value: 0 } } });
    this.swapTarget = new THREE.WebGLRenderTarget(1, 1);
    this.swapTarget.texture.minFilter = THREE.NearestFilter; this.swapTarget.texture.magFilter = THREE.NearestFilter;
    this.copyQuad = new Quad(new THREE.RawShaderMaterial({ vertexShader: G.copy_v, fragmentShader: G.copy_f, uniforms: { uTexture: { value: null } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending }));
    this.mipQuad = new Quad(this.material);
    this.size = new THREE.Vector2(); this.targetSize = new THREE.Vector2(); this.maxMipMapLevel = 1;
  }
  resize(e, t) {
    this.size.set(Math.floor(e.x), Math.floor(e.y));
    this.targetSize.set(Math.floor(1.5 * this.size.x), this.size.y);
    t.setSize(this.targetSize.x, this.targetSize.y); this.swapTarget.setSize(this.targetSize.x, this.targetSize.y);
  }
  update(e, t, s) {
    const ac = s.autoClear, prev = s.getRenderTarget();
    s.autoClear = false;
    this.copyQuad.mesh.material.uniforms.uTexture.value = e;
    s.setRenderTarget(this.swapTarget); this.copyQuad.render(s);
    let a = this.size.x, n = this.size.y, r = 0;
    while (a > this.maxMipMapLevel && n > this.maxMipMapLevel) {
      const u = this.material.uniforms;
      u.map.value = this.swapTarget.texture; u.parentLevel.value = r; u.parentMapSize.value.set(a, n); u.originalMapSize.value.set(this.size.x, this.size.y);
      a = Math.floor(a / 2); n = Math.floor(n / 2);
      const y = this.targetSize.y - 2 * n;
      s.setRenderTarget(t);
      this.mipQuad.camera.setViewOffset(a, n, -this.size.x, -y, this.targetSize.x, this.targetSize.y);
      this.mipQuad.render(s);
      s.setRenderTarget(this.swapTarget); u.map.value = t.texture; this.mipQuad.render(s);
      r++;
    }
    s.setRenderTarget(prev); s.autoClear = ac;
  }
}

const refl = {};
if (MD['base-top']) {
  const geo = MD['base-top'].geometry;
  geo.setAttribute('uv2', geo.getAttribute('uv'));
  const mat = SM('refl', {
    uDiffuse: { value: TX.baseLm }, uBaseLod: { value: 3 }, uDistortionAmount: { value: 0.1 }, uReflectionOpacity: { value: 0.6 }, uReflectionLighten: { value: 0.15 },
    uRoughnessTexture: { value: TX.wallsR }, uNormalTexture: { value: TX.wallsN }, uRoughnessScale: { value: 7.62 }, uConcreteScale: { value: 7.62 }, uWallsTexture: { value: TX.walls }, uMaskTexture: { value: TX.baseMask }, uDiffuseRedAmount: { value: 1 },
  });
  const mesh = new THREE.Mesh(geo, mat);
  geo.computeBoundingBox(); geo.computeBoundingSphere();
  QU(mesh, data.objects['base-top'][0]); mesh.updateMatrix(); mesh.updateMatrixWorld(); mesh.matrixAutoUpdate = false;
  Object.assign(refl, {
    renderCount: 0, plane: new THREE.Plane(), normal: new V3(), rwp: new V3(), cwp: new V3(), rot: new THREE.Matrix4(), look: new V3(0, 0, -1), clip: new THREE.Vector4(), view: new V3(), target: new V3(), q: new THREE.Vector4(),
    textureSize: new THREE.Vector2(0.5 * innerWidth, 0.5 * innerHeight), textureMatrix: new THREE.Matrix4(), cam: camera.clone(), mip: new Mipmapper(),
  });
  refl.rt = new THREE.WebGLRenderTarget(refl.textureSize.x, refl.textureSize.y, { minFilter: THREE.LinearFilter });
  refl.mip.resize(refl.textureSize, refl.rt);
  mat.uniforms.uTextureMatrix = { value: refl.textureMatrix };
  mat.uniforms.uTexture = { value: refl.rt.texture };
  mat.uniforms.uMipmapTextureSize = { value: refl.mip.targetSize };
  mesh.onBeforeRender = (r) => {
    const sp = opts.scrollPosition;
    if (sp < 0 || sp > 0.14) return;
    const R = refl;
    R.renderCount++;
    R.rwp.setFromMatrixPosition(mesh.matrixWorld); R.cwp.setFromMatrixPosition(camera.matrixWorld);
    R.rot.makeRotationX(THREE.MathUtils.degToRad(-90));
    R.normal.set(0, 0, 1).applyMatrix4(R.rot);
    R.view.subVectors(R.rwp, R.cwp);
    if (R.view.dot(R.normal) > 0) return;
    R.view.reflect(R.normal).negate(); R.view.add(R.rwp);
    R.rot.extractRotation(camera.matrixWorld);
    R.look.set(0, 0, -1).applyMatrix4(R.rot).add(R.cwp);
    R.target.subVectors(R.rwp, R.look); R.target.reflect(R.normal).negate(); R.target.add(R.rwp);
    const c = R.cam;
    c.position.copy(R.view); c.up.set(0, 1, 0).applyMatrix4(R.rot).reflect(R.normal); c.lookAt(R.target);
    c.far = camera.far; c.updateMatrixWorld(); c.projectionMatrix.copy(camera.projectionMatrix);
    R.textureMatrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    R.textureMatrix.multiply(c.projectionMatrix).multiply(c.matrixWorldInverse).multiply(mesh.matrixWorld);
    R.plane.setFromNormalAndCoplanarPoint(R.normal, R.rwp); R.plane.applyMatrix4(c.matrixWorldInverse);
    R.clip.set(R.plane.normal.x, R.plane.normal.y, R.plane.normal.z, R.plane.constant);
    const e = c.projectionMatrix.elements;
    R.q.x = (Math.sign(R.clip.x) + e[8]) / e[0]; R.q.y = (Math.sign(R.clip.y) + e[9]) / e[5]; R.q.z = -1; R.q.w = (1 + e[10]) / e[14];
    R.clip.multiplyScalar(2 / R.clip.dot(R.q));
    e[2] = R.clip.x; e[6] = R.clip.y; e[10] = R.clip.z + 1 - 0.003; e[14] = R.clip.w;
    if (R.renderCount % 2 !== 0) {
      const ign = [C.towers, C.signs, C.bridges, C.pipes, C.cars, C.worldFloor, C.particles].filter(Boolean);
      mesh.visible = false; ign.forEach(o => { o.visible = false; });
      const prev = r.getRenderTarget(), pr = r.getPixelRatio();
      r.setRenderTarget(R.rt);
      r.setViewport(0, 0, R.textureSize.x / pr, R.textureSize.y / pr);
      r.setScissor(0, 0, R.textureSize.x, R.textureSize.y); r.setScissorTest(true);
      r.clear(true);
      r.render(scene, c);
      r.setScissorTest(false);
      r.setRenderTarget(null); r.setViewport(0, 0, innerWidth, innerHeight); r.setScissor(0, 0, innerWidth, innerHeight);
      r.setRenderTarget(prev);
      R.mip.update(R.rt.texture, R.rt, r);
      mesh.visible = true; ign.forEach(o => { o.visible = true; });
    }
  };
  C.baseTop = mesh;
  C.reflective = new THREE.Group(); C.reflective.add(mesh);
  scene.add(C.reflective);
}

const signGU = { uProgress: { value: 0 }, uBlendFrequency: { value: 8 }, uBlendSpeed: { value: 1.8 } };
C.signs = new THREE.Group(); C.signs.renderOrder = 100;
const signsByCity = { city0: [], city1: [], city2: [] };
if (MD.sign) {
  const cityOf = {};
  for (const key of ['city0', 'city1', 'city2']) (data[key] || []).forEach(r => { cityOf[r[3].section] = key; });
  for (const k of Object.keys(data).filter(k => k.startsWith('sign'))) {
    const i = parseInt(k.replace('sign-', ''), 10);
    data[k].forEach((rec, a) => {
      const sec = rec[3].section;
      if (sec === 0) return;
      const u = 0.2 * THREE.MathUtils.seededRandom(sec), c = (THREE.MathUtils.seededRandom(sec) + 1) * 0.5;
      const m = new THREE.Mesh(MD.sign.geometry.clone(), SM('sign', {
        uCityProgress: { value: 0 }, uIndex: { value: a }, uTime: GU.uTime, uColor1: pipeCol.c1, uColor2: pipeCol.c2, uTexture: { value: TX['sign-' + i] },
        uSpeed: { value: c }, uStartOffset: { value: u }, uGroundFloorBegin: { value: -25 }, uGradientSpread: { value: 0.1 }, ...signGU,
      }, { transparent: true }));
      QU(m, rec);
      const ck = cityOf[sec]; if (ck) signsByCity[ck].push(m);
      C.signs.add(m);
    });
  }
  scene.add(C.signs);
}

const bridgeGU = { uProgress: { value: 0 }, uColor1: { value: new THREE.Color(7603456) }, uColor2: { value: new THREE.Color(0xffc48c) }, uGradientSpread: { value: 0.0182 }, uTextureNum: { value: 3 } };
if (MD.bridges) {
  const m = new THREE.Mesh(MD.bridges.geometry.clone(), SM('bridge', {
    uTime: GU.uTime, uTexture: { value: TX.bridgesLm }, uTextureGradient: { value: TX.bridgesRim }, uTextureRecursive: { value: TX.faces_3 },
    uUvScale: { value: new THREE.Vector2(50, 50) }, uBakeBlend: { value: 1 }, uBlendAlpha: { value: 1 }, uAlphaMin: { value: 0.33 }, uAlphaMax: { value: 1 }, ...bridgeGU,
  }, { side: THREE.DoubleSide, transparent: false, ...CB }));
  QU(m, data.objects.bridges[0]);
  C.bridges = new THREE.Group(); C.bridges.add(m); scene.add(C.bridges);
}

{
  const bounds = new V3(60, 40, 20), N = 3000;
  const pos = new Float32Array(N * 3), size = new Float32Array(N), rnd = new Float32Array(N);
  for (let a = 0; a < N; a++) {
    pos[a * 3] = THREE.MathUtils.randFloat(-0.5 * bounds.x, 0.5 * bounds.x);
    pos[a * 3 + 1] = THREE.MathUtils.randFloat(-0.5 * bounds.y, 0.5 * bounds.y);
    pos[a * 3 + 2] = THREE.MathUtils.randFloat(-0.5 * bounds.z, 0.5 * bounds.z);
    size[a] = 0.35; rnd[a] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('size', new THREE.BufferAttribute(size, 1)); g.setAttribute('random', new THREE.BufferAttribute(rnd, 1));
  const p = new THREE.Points(g, SM('dust', { uTime: GU.uTime, uPixelRatio: GU.uPixelRatio, uBounds: { value: bounds } }, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  p.frustumCulled = false; p.renderOrder = 100; p.userData.bounds = bounds;
  scene.add(p); C.particles = p;
}

const CP = { zoneShell: 0xff5a3a, zoneCore: [0.92, 0.56, 0.3], regionShell: 0xff3a22, regionCore: [0.92, 0.52, 0.26], primeShell: 0xff2212, primeCore: [0.95, 0.5, 0.24], settledVoxel: [0.72, 0.58, 0.38], workshare: [0.72, 0.44, 0.22], link: [0.8, 0.3, 0.14], hierarchyLink: [1, 0.45, 0.22], quaiShell: 0xffb44d, flash: [1.5, 1.35, 1.1] };
const EXW = { hierarchy: { position: new V3(-17.3, 28.6, 2.5), rotationY: 0.077, scale: 1.24 }, tokens: { position: new V3(6.7, 53.2, -0.2), rotationY: -0.7, scale: 1 }, network: { position: new V3(-6.6, 80.2, 0.4), rotationY: 0.785, tiltX: 0, scale: 0.92 } };
const EXC = { hierarchy: { position: new V3(-0.9, 31.2, 0.9), rotationY: 0.077, scale: 0.38 }, tokens: { position: new V3(-0.4, 53.6, -1.95), rotationY: -0.87, scale: 0.45 }, network: { position: new V3(1.6, 80.4, -1.4), rotationY: 0.785, tiltX: 0, scale: 0.5 } };
const WIN = { hierarchy: [-1, 0.38], tokens: [0.4, 0.62], network: [0.62, 0.76] };
const LWIN = { hierarchy: [0, 0.38], tokens: [0.4, 0.62], network: [0.62, 0.76] };
const HX = { speed: 2, entryEdge: 12, exitEdge: 36, entryLead: 2.5, fadeMargin: 3, zoneInterval: 2.4, workshareCount: 28 };
const TIERS = [
  { key: 'prime', tier: 'prime', y: 4.2, z: 0, size: 2.2, n: 7, slots: 7, core: CP.primeCore, glass: [0.65, 0.06, 0.04], shell: CP.primeShell },
  { key: 'region0', tier: 'region', regionIndex: 0, y: 1.8, z: -1.6, size: 1.65, n: 5, slots: 11, core: CP.regionCore, glass: [0.75, 0.09, 0.05], shell: CP.regionShell },
  { key: 'region1', tier: 'region', regionIndex: 1, y: 1.8, z: 1.6, size: 1.65, n: 5, slots: 11, core: CP.regionCore, glass: [0.75, 0.09, 0.05], shell: CP.regionShell },
  { key: 'zone00', tier: 'zone', regionIndex: 0, y: -0.6, z: -2.4, size: 1.1, n: 4, slots: 14, core: CP.zoneCore, glass: [0.85, 0.12, 0.07], shell: CP.zoneShell },
  { key: 'zone01', tier: 'zone', regionIndex: 0, y: -0.6, z: -0.8, size: 1.1, n: 4, slots: 14, core: CP.zoneCore, glass: [0.85, 0.12, 0.07], shell: CP.zoneShell },
  { key: 'zone10', tier: 'zone', regionIndex: 1, y: -0.6, z: 0.8, size: 1.1, n: 4, slots: 14, core: CP.zoneCore, glass: [0.85, 0.12, 0.07], shell: CP.zoneShell },
  { key: 'zone11', tier: 'zone', regionIndex: 1, y: -0.6, z: 2.4, size: 1.1, n: 4, slots: 14, core: CP.zoneCore, glass: [0.85, 0.12, 0.07], shell: CP.zoneShell },
];
const LANES = [
  { key: 'btc', label: 'BTC', y: 3.06, z: -0.62, speed: 0.055, edge: 0xffb44d, tint: [1.8, 1.05, 0.35] },
  { key: 'bch', label: 'BCH', y: 2.3, z: -0.18, speed: 0.06, edge: 3135904, tint: [0.16, 1.5, 1] },
  { key: 'ltc', label: 'LTC', y: 1.54, z: 0.26, speed: 0.07, edge: 0xd8c9ae, tint: [1.15, 1.05, 0.88] },
  { key: 'doge', label: 'DOGE', y: 0.78, z: 0.7, speed: 0.08, edge: 0xffd45a, tint: [1.75, 1.32, 0.42] },
];
const LV = { startX: -6, endX: -4.2 };
function shellPts(e) { const t = [], s = (e - 1) / 2, i = 1 / e; for (let a = 0; a < e; a++) for (let n = 0; n < e; n++) for (let r = 0; r < e; r++) if (a === 0 || n === 0 || r === 0 || a === e - 1 || n === e - 1 || r === e - 1) t.push(new V3((a - s) * i, (n - s) * i, (r - s) * i)); return t; }
const SHELLS = { 3: shellPts(3), 4: shellPts(4), 5: shellPts(5), 7: shellPts(7) };

function brandGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-9, -13); s.lineTo(-3, -13); s.lineTo(-3, 0);
  s.quadraticCurveTo(-3, 4, 0, 4); s.quadraticCurveTo(3, 4, 3, 0);
  s.lineTo(3, -13); s.lineTo(9, -13); s.lineTo(9, 1);
  s.quadraticCurveTo(9, 10, 0, 10); s.quadraticCurveTo(-2, 10, -3, 9);
  s.lineTo(-3, 13); s.lineTo(-9, 13); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 8, bevelEnabled: false });
  g.center();
  return g;
}

const labelEls = [...document.querySelectorAll('.chain-label')];
const labelWrap = labelEls[0] && labelEls[0].parentElement;
if (labelWrap) Object.assign(labelWrap.style, { position: 'fixed', inset: '0', zIndex: '2', pointerEvents: 'none', overflow: 'hidden' });
labelEls.forEach(el => Object.assign(el.style, { position: 'absolute', left: '0', top: '0', willChange: 'transform,opacity', opacity: '0' }));

class ChainTower extends THREE.Group {
  constructor() {
    super();
    this.time = 0; this.labelGroups = { hierarchy: [], tokens: [], network: [] }; this.labelIdx = 0;
    this.compactView = false;
    this._matrix = new THREE.Matrix4(); this._position = new V3(); this._quaternion = new THREE.Quaternion(); this._scale = new V3(); this._color = new THREE.Color(); this._v3a = new V3();
    this.matcap = TX.matcap;
    this.assets = { brandQ: brandGeometry() }; this.pendingEmblems = [];
  }
  attachPendingEmblems() {
    for (const a of this.pendingEmblems) {
      const n = new THREE.Mesh(this.assets.brandQ, a.material);
      n.scale.setScalar(a.scale != null ? a.scale : 0.041);
      n.rotation.x = a.rotationX != null ? a.rotationX : 0;
      if (a.rotationY) n.rotation.y = a.rotationY;
      if (a.position) n.position.copy(a.position);
      a.parent.add(n);
    }
    this.pendingEmblems = [];
  }
  build() { this.buildHierarchyExhibit(); this.buildTokensExhibit(); this.buildNetworkExhibit(); this.buildFinaleRocket(); }
  makeLine(e, t, s, i) { const n = new THREE.Line(new THREE.BufferGeometry().setFromPoints(e), new THREE.LineBasicMaterial({ color: t, transparent: true, opacity: s, blending: THREE.AdditiveBlending, depthWrite: false })); i.add(n); return n; }
  makeLabel(e, t, s, i) {
    if (isTouch) return;
    const el = labelEls[this.labelIdx++]; if (!el) return;
    const o = new THREE.Object3D(); o.position.copy(i); t.add(o);
    this.labelGroups[e].push({ el, obj: o });
  }
  makeShadedBoxGeometry() {
    const e = new THREE.BoxGeometry(1, 1, 1), t = [0.85, 0.7, 1, 0.55, 0.92, 0.62], s = new Float32Array(72);
    for (let a = 0; a < 6; a++) for (let i = 0; i < 4; i++) { const o = (4 * a + i) * 3; s[o] = s[o + 1] = s[o + 2] = t[a]; }
    e.setAttribute('color', new THREE.BufferAttribute(s, 3)); return e;
  }
  makeBezierPath(e, t, s, i = 16) { const a = []; for (let n = 0; n <= i; n++) { const r = n / i, l = new V3(); l.copy(e).multiplyScalar((1 - r) * (1 - r)); l.addScaledVector(t, 2 * (1 - r) * r); l.addScaledVector(s, r * r); a.push(l); } return a; }
  samplePath(e, t, s) { const i = Math.min(Math.max(t, 0), 0.999) * (e.length - 1), o = Math.floor(i); return s.lerpVectors(e[o], e[o + 1], i - o); }
  makeCoin(e, t, s) {
    const l = new THREE.Group(), h = this.matcap;
    const u = h ? new THREE.MeshMatcapMaterial({ matcap: h, color: e }) : new THREE.MeshBasicMaterial({ color: e });
    const c = u.clone(); c.color = e.clone().multiplyScalar(0.76);
    const d = new THREE.Mesh(new THREE.CylinderGeometry(1.46, 1.46, 0.24, 64), c); d.rotation.x = Math.PI / 2; l.add(d);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(1.69, 1.69, 0.225, 64), new THREE.MeshBasicMaterial({ color: e.clone().multiplyScalar(0.27), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    p.rotation.x = Math.PI / 2; l.add(p);
    if (h) {
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(1.715, 1.715, 0.31, 64), new THREE.MeshMatcapMaterial({ matcap: h, color: e.clone().multiplyScalar(0.55), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
      sh.rotation.x = Math.PI / 2; l.add(sh); l.userData.sheen = sh;
    }
    const m = u.clone(); m.color = e.clone().multiplyScalar(1.3);
    const g = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.3, 64, 1, true), m); g.rotation.x = Math.PI / 2; l.add(g);
    for (const k of [1, -1]) { const r = new THREE.Mesh(new THREE.RingGeometry(1.45, 1.7, 64), m); r.position.z = 0.15 * k; if (k < 0) r.rotation.y = Math.PI; l.add(r); }
    for (const k of [1, -1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.02, 64), c); r.rotation.x = Math.PI / 2; r.position.z = 0.122 * k; l.add(r); }
    const f = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.028, 0.31), m, 72);
    for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; this._position.set(1.72 * Math.cos(a), 1.72 * Math.sin(a), 0); this._quaternion.setFromAxisAngle(this._v3a.set(0, 0, 1), a); this._scale.setScalar(1); this._matrix.compose(this._position, this._quaternion, this._scale); f.setMatrixAt(i, this._matrix); }
    this._quaternion.identity(); l.add(f);
    for (const k of [1, -1]) { const pts = []; for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2; pts.push(new V3(1.7 * Math.cos(a), 1.7 * Math.sin(a), 0.149 * k)); } l.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(0.1, 0.04, 0.03), transparent: true, opacity: 0.55 }))); }
    const w = u.clone(); w.color = e.clone().multiplyScalar(1.18);
    const x = new THREE.InstancedMesh(new THREE.BoxGeometry(0.022, 0.085, 0.018), w, 144);
    for (let i = 0; i < 144; i++) { const k = i < 72 ? 1 : -1, a = i % 72 / 72 * Math.PI * 2; this._position.set(1.385 * Math.cos(a), 1.385 * Math.sin(a), 0.128 * k); this._quaternion.setFromAxisAngle(this._v3a.set(0, 0, 1), a + Math.PI / 2); this._scale.setScalar(1); this._matrix.compose(this._position, this._quaternion, this._scale); x.setMatrixAt(i, this._matrix); }
    this._quaternion.identity(); l.add(x);
    for (const k of [1, -1]) { const r = new THREE.Mesh(new THREE.RingGeometry(1.26, 1.315, 64), w); r.position.z = 0.125 * k; if (k < 0) r.rotation.y = Math.PI; l.add(r); }
    const y = (r, a, k) => new V3(Math.cos(a) * r, Math.sin(a) * r, 0.138 * k);
    const b = (pts, op) => { l.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: t, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }))); };
    for (const k of [1, -1]) {
      for (const r of [0.62, 0.94, 1.24]) { const pts = []; for (let i = 0; i < 48; i++) { const o = i / 48 * Math.PI * 2, a = (i + 1) / 48 * Math.PI * 2; pts.push(y(r, o, k), y(r, a, k)); } b(pts, 0.35); }
      const tk = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; tk.push(y(1.34, a, k), y(1.34, a + 0.08, k)); } b(tk, 0.6);
      const ci = [];
      for (let j = 0; j < 20; j++) { const a = this.rand() * Math.PI * 2, i = 0.6 + 0.08 * this.rand(), o = 0.82 + 0.28 * this.rand(), dd = (this.rand() - 0.5) * 0.45; ci.push(y(i, a, k), y(o, a, k)); ci.push(y(o, a, k), y(o, a + dd, k)); ci.push(y(o, a + dd, k), y(1.26, a + dd, k)); }
      b(ci, 0.38);
    }
    const v = u.clone(); v.color = e.clone().multiplyScalar(1.5);
    if (s === 'logo') { this.pendingEmblems.push({ parent: l, material: v }); this.attachPendingEmblems(); }
    else if (s === 'bolt') {
      const sh = new THREE.Shape(); sh.moveTo(0.32, 1); sh.lineTo(-0.5, -0.08); sh.lineTo(-0.08, -0.08); sh.lineTo(-0.32, -1); sh.lineTo(0.5, 0.12); sh.lineTo(0.08, 0.12); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 }); geo.center();
      const bm = new THREE.Mesh(geo, v); bm.scale.setScalar(0.82); l.add(bm);
    } else { const hx = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.4, 6), v); hx.rotation.x = Math.PI / 2; l.add(hx); }
    return l;
  }
  makeGlassShell(e, t, s, i) {
    const h = this.matcap, u = new THREE.BoxGeometry(t, t, t);
    const c = new THREE.Mesh(u, new THREE.MeshBasicMaterial({ color: new THREE.Color(...s), transparent: true, opacity: 0.48, depthWrite: false }));
    c.add(new THREE.LineSegments(new THREE.EdgesGeometry(u), new THREE.LineBasicMaterial({ color: i, transparent: true, opacity: 0.7 })));
    if (h) c.add(new THREE.Mesh(new THREE.BoxGeometry(1.01 * t, 1.01 * t, 1.01 * t), new THREE.MeshMatcapMaterial({ matcap: h, color: new THREE.Color(...s).multiplyScalar(1.4), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })));
    e.add(c); return c;
  }
  makeRing(e, t, s, i) { const a = []; for (let k = 0; k < 48; k++) { const r = k / 48 * Math.PI * 2; a.push(new V3(Math.cos(r) * t, s, Math.sin(r) * t)); } const n = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(a), new THREE.LineBasicMaterial({ color: 0xff7a30, transparent: true, opacity: i, blending: THREE.AdditiveBlending, depthWrite: false })); e.add(n); return n; }
  flashTween(e) { tween(e, 'value', 0, 1, E.power2Out, 1); }
  smooth(e) { return smooth(e); }
  rand() { this._seed = ((this._seed != null ? this._seed : 1234.567) * 9301 + 49297) % 233280; return this._seed / 233280; }
  buildHierarchyExhibit() {
    const e = new THREE.Group();
    e.position.copy(EXW.hierarchy.position); e.rotation.y = EXW.hierarchy.rotationY; e.scale.setScalar(EXW.hierarchy.scale);
    this.add(e); this.hierarchyGroup = e;
    this.chains = TIERS.map(t => {
      this.makeLine([new V3(-HX.exitEdge - 1.5, t.y, t.z), new V3(HX.entryEdge + 1.2, t.y, t.z)], t.shell, 0.16, e);
      const s = []; for (let i = 0; i < t.slots; i++) s.push({ spawnTime: -1000 - i, flash: { value: 0 }, srcChain: null, shellMesh: this.makeGlassShell(e, t.size, t.glass, t.shell) });
      return { ...t, blocks: s };
    });
    this.zoneChains = this.chains.filter(c => c.tier === 'zone'); this.regionChains = this.chains.filter(c => c.tier === 'region'); this.primeChain = this.chains.find(c => c.tier === 'prime');
    const gl = [];
    for (let x = -12; x <= 12.01; x += 2) gl.push(new V3(x, -3.1, -3.2), new V3(x, -3.1, 3.2));
    for (let z = -3.2; z <= 3.21; z += 1.6) gl.push(new V3(-12, -3.1, z), new V3(12, -3.1, z));
    e.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(gl), new THREE.LineBasicMaterial({ color: 0xff3a22, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false })));
    this.ripples = [];
    for (let k = 0; k < 6; k++) {
      const pts = []; for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2; pts.push(new V3(0, Math.cos(a), Math.sin(a))); }
      const m = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffc070, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      m.visible = false; e.add(m); this.ripples.push({ mesh: m, t: 1 });
    }
    this.regionArrivalCounters = [0, 0]; this.primeArrivalCounter = 0; this.workshares = [];
    for (let i = 0; i < HX.workshareCount; i++) this.workshares.push({ parent: null, parentChain: null, parentSpawnTime: 0, dx: 0, dz: 0, dy: 0, bobPhase: 1.7 * i });
    for (const c of this.zoneChains) c.nextSpawn = -16 - 2 * this.rand();
    let s = 0;
    while (s < 200) { const c = this.zoneChains.reduce((a, b) => a.nextSpawn <= b.nextSpawn ? a : b); if (c.nextSpawn >= 0) break; this.simulateZoneArrival(c, c.nextSpawn); s++; }
    let n = 0;
    for (const c of this.chains) { c.voxelStart = n; c.voxelsPerBlock = SHELLS[c.n].length; n += c.blocks.length * c.voxelsPerBlock; }
    this.voxelMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), n);
    this.voxelMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.voxelMesh.frustumCulled = false;
    this.voxelVariation = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = 43758.5453 * Math.sin(12.9898 * i); this.voxelVariation[i] = 0.75 + (t - Math.floor(t)) * 0.3; this.voxelMesh.setColorAt(i, this._color.setRGB(1, 1, 1)); }
    this.voxelMesh.instanceColor.setUsage(THREE.DynamicDrawUsage); e.add(this.voxelMesh);
    this.workshareMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), HX.workshareCount);
    this.workshareMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.workshareMesh.frustumCulled = false;
    for (let i = 0; i < HX.workshareCount; i++) this.workshareMesh.setColorAt(i, this._color.setRGB(...CP.workshare));
    this.workshareMesh.instanceColor.setUsage(THREE.DynamicDrawUsage); e.add(this.workshareMesh);
    this.workshareShellMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 0.12, 0.07), transparent: true, opacity: 0.42, depthWrite: false }), HX.workshareCount);
    this.workshareShellMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.workshareShellMesh.frustumCulled = false; e.add(this.workshareShellMesh);
    this.maxSegments = 96;
    const a = new THREE.BufferGeometry();
    a.setAttribute('position', new THREE.BufferAttribute(new Float32Array(2 * this.maxSegments * 3), 3).setUsage(THREE.DynamicDrawUsage));
    a.setAttribute('color', new THREE.BufferAttribute(new Float32Array(2 * this.maxSegments * 3), 3).setUsage(THREE.DynamicDrawUsage));
    this.linkMesh = new THREE.LineSegments(a, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.linkMesh.frustumCulled = false; e.add(this.linkMesh);
  }
  recycleOldest(e, t, s = true) {
    let i = e.blocks[0];
    for (const b of e.blocks) if (b.spawnTime < i.spawnTime) i = b;
    if (t >= 0 && this.blockX(i) > -HX.exitEdge - HX.fadeMargin) return null;
    i.spawnTime = t; i.srcChain = null;
    if (s) { this.flashTween(i.flash); this.spawnRipple(e); }
    return i;
  }
  spawnRipple(e) { for (const t of this.ripples) if (!(t.t < 1)) { t.t = 0; t.mesh.position.set(HX.entryEdge + HX.entryLead, e.y, e.z); t.mesh.visible = true; return; } }
  attachWorkshares(e, t, s, i) {
    let o = 0;
    for (const a of this.workshares) {
      if (o >= s) break;
      if (!(a.parent && a.parent.spawnTime === a.parentSpawnTime)) { a.parent = e; a.parentChain = t; a.parentSpawnTime = i; a.dx = 0.9 + 1.3 * this.rand(); a.dz = (o - s / 2) * 0.55; a.dy = -(1.2 + 0.5 * this.rand()); o++; }
    }
  }
  simulateZoneArrival(e, t) {
    const s = t >= 0, i = this.recycleOldest(e, t, s);
    if (i) {
      const o = e.regionIndex;
      this.regionArrivalCounters[o] += 1;
      if (this.regionArrivalCounters[o] % 2 === 0) {
        const r = this.recycleOldest(this.regionChains[o], t, s);
        if (r) {
          r.srcChain = e; this.attachWorkshares(r, this.regionChains[o], 1 + Math.floor(2 * this.rand()), t);
          this.primeArrivalCounter += 1;
          if (this.primeArrivalCounter % 2 === 0) { const p = this.recycleOldest(this.primeChain, t, s); if (p) p.srcChain = this.regionChains[o]; }
        }
      }
      this.attachWorkshares(i, e, 2 + Math.floor(3 * this.rand()), t);
    }
    e.nextSpawn = t + HX.zoneInterval * (0.65 + 0.85 * this.rand());
  }
  blockX(e) { return HX.entryEdge + HX.entryLead - (this.time - e.spawnTime) * HX.speed; }
  blockScale(e) { const t = this.blockX(e), s = this.time - e.spawnTime; return this.smooth(s / 0.3) * this.smooth((t + HX.exitEdge + HX.fadeMargin) / HX.fadeMargin); }
  updateHierarchyExhibit(dt) {
    for (const t of this.ripples) {
      if (t.t >= 1) { t.mesh.visible = false; continue; }
      t.t += dt / 0.8; const s = 0.5 + 2 * t.t; t.mesh.scale.set(1, s, s); t.mesh.material.opacity = 0.35 * Math.max(1 - t.t, 0);
    }
    let guard = 0;
    for (;;) { const c = this.zoneChains.reduce((a, b) => a.nextSpawn <= b.nextSpawn ? a : b); if (c.nextSpawn > this.time || guard > 8) break; this.simulateZoneArrival(c, c.nextSpawn); guard++; }
    let seg = 0;
    const pa = this.linkMesh.geometry.attributes.position, ca = this.linkMesh.geometry.attributes.color;
    const add = (x1, y1, z1, x2, y2, z2, col, k) => { if (seg >= this.maxSegments) return; pa.setXYZ(2 * seg, x1, y1, z1); pa.setXYZ(2 * seg + 1, x2, y2, z2); ca.setXYZ(2 * seg, col[0] * k, col[1] * k, col[2] * k); ca.setXYZ(2 * seg + 1, col[0] * k, col[1] * k, col[2] * k); seg++; };
    const SV = CP.settledVoxel, FL = CP.flash;
    for (const e of this.chains) {
      const sh = SHELLS[e.n];
      const sorted = e.blocks.map(b => ({ block: b, x: this.blockX(b) })).filter(q => q.x > -HX.exitEdge - HX.fadeMargin && q.x < HX.entryEdge + HX.entryLead + 1).sort((a, b) => a.x - b.x);
      for (let s = 0; s < e.blocks.length; s++) {
        const i = e.blocks[s], o = this.blockX(i);
        const a = o > -HX.exitEdge - HX.fadeMargin - 1 && o < HX.entryEdge + HX.entryLead + 1 ? this.blockScale(i) : 0;
        const n = this.time - i.spawnTime, r = this.smooth((n - 0.15) / 1.3), l = 1 - r;
        const h = e.size * a * (0.72 + 0.28 * l), u = e.size / e.n * 0.62 * a * (0.8 + 0.2 * l), c = Math.min(0.25 * i.flash.value + 0.04 * l, 0.5);
        for (let v = 0; v < sh.length; v++) {
          const idx = e.voxelStart + s * e.voxelsPerBlock + v;
          this._position.set(o + sh[v].x * h, e.y + sh[v].y * h, e.z + sh[v].z * h);
          this._scale.setScalar(Math.max(u, 0.001));
          this._matrix.compose(this._position, this._quaternion, this._scale);
          this.voxelMesh.setMatrixAt(idx, this._matrix);
          const nv = this.voxelVariation[idx];
          const r0 = SV[0] + (e.core[0] - SV[0]) * l, r1 = SV[1] + (e.core[1] - SV[1]) * l, r2 = SV[2] + (e.core[2] - SV[2]) * l;
          this._color.setRGB((r0 + (FL[0] - r0) * c) * nv, (r1 + (FL[1] - r1) * c) * nv, (r2 + (FL[2] - r2) * c) * nv);
          this.voxelMesh.setColorAt(idx, this._color);
        }
        i.shellMesh.position.set(o, e.y, e.z); i.shellMesh.scale.setScalar(Math.max(a, 0.001)); i.shellMesh.visible = a > 0.02;
        i.shellMesh.material.opacity = 0.48 * r; i.shellMesh.children[0].material.opacity = 0.7 * (0.2 + 0.8 * r);
        if (i.shellMesh.children[1]) i.shellMesh.children[1].material.opacity = 0.5 * r;
      }
      for (let t = 1; t < sorted.length; t++) {
        const i = sorted[t - 1], o = sorted[t], gap = o.x - i.x - e.size;
        if (gap < 0.3 || gap > 8) continue;
        add(i.x + e.size / 2 + 0.12, e.y, e.z, o.x - e.size / 2 - 0.12, e.y, e.z, CP.link, 0.55 + 0.45 * Math.sin(0.9 * i.x - 4 * this.time));
      }
    }
    this.voxelMesh.instanceMatrix.needsUpdate = true; this.voxelMesh.instanceColor.needsUpdate = true;
    for (const e of [...this.regionChains, this.primeChain]) for (const t of e.blocks) {
      if (!t.srcChain) continue;
      const s = this.blockX(t), i = this.blockScale(t);
      if (i < 0.1 || s < -HX.exitEdge) continue;
      add(s, e.y - e.size / 2 * i - 0.1, e.z, s, t.srcChain.y + t.srcChain.size / 2 + 0.1, t.srcChain.z, CP.hierarchyLink, 0.55 + 0.6 * t.flash.value);
    }
    for (let e = 0; e < this.workshares.length; e++) {
      const t = this.workshares[e];
      if (!(t.parent && t.parent.spawnTime === t.parentSpawnTime)) {
        this._scale.setScalar(0.001); this._matrix.compose(this._position.set(0, -50, 0), this._quaternion, this._scale);
        this.workshareMesh.setMatrixAt(e, this._matrix); this.workshareShellMesh.setMatrixAt(e, this._matrix); continue;
      }
      const s = t.parentChain, i = this.blockX(t.parent), o = this.time - t.parentSpawnTime, n = this.smooth(o / 1.1);
      const r = i + t.dx + (1 - n) * 2.2, l = s.y + t.dy + 0.12 * Math.sin(2.4 * this.time + t.bobPhase), h = s.z + t.dz, u = this.blockScale(t.parent);
      this._position.set(r, l, h); this._scale.setScalar(Math.max(0.34 * u * n, 0.001)); this._matrix.compose(this._position, this._quaternion, this._scale);
      this.workshareMesh.setMatrixAt(e, this._matrix);
      const c = 1 - n;
      this._color.setRGB(SV[0] + (FL[0] - SV[0]) * c * 0.6, SV[1] + (FL[1] - SV[1]) * c * 0.6, SV[2] + (FL[2] - SV[2]) * c * 0.6);
      this.workshareMesh.setColorAt(e, this._color);
      this._scale.setScalar(Math.max(0.5 * u * n, 0.001)); this._matrix.compose(this._position, this._quaternion, this._scale);
      this.workshareShellMesh.setMatrixAt(e, this._matrix);
      if (u > 0.1 && n > 0.2) add(r, l + 0.24, h, i, s.y - s.size / 2 * u - 0.08, s.z, CP.workshare, 0.45 + 0.5 * t.parent.flash.value);
    }
    this.workshareMesh.instanceMatrix.needsUpdate = true; this.workshareMesh.instanceColor.needsUpdate = true; this.workshareShellMesh.instanceMatrix.needsUpdate = true;
    this.linkMesh.geometry.setDrawRange(0, 2 * seg); pa.needsUpdate = true; ca.needsUpdate = true;
  }
  buildTokensExhibit() {
    const e = new THREE.Group();
    e.position.copy(EXW.tokens.position); e.rotation.y = EXW.tokens.rotationY;
    this.add(e); this.tokensGroup = e;
    this.quaiCenter = new V3(-2.9, 0.6, 0); this.qiCenter = new V3(2.9, 0.6, 0);
    this.quaiGroup = new THREE.Group(); this.quaiGroup.position.copy(this.quaiCenter); e.add(this.quaiGroup);
    this.quaiCoin = this.makeCoin(new THREE.Color(1.75, 0.46, 0.32), 0xff4a22, 'logo'); this.quaiGroup.add(this.quaiCoin);
    this.qiGroup = new THREE.Group(); this.qiGroup.position.copy(this.qiCenter); e.add(this.qiGroup);
    this.qiCoin = this.makeCoin(new THREE.Color(1.3, 1.36, 1.5), 0xeaf2ff, 'bolt'); this.qiGroup.add(this.qiCoin);
    this.coinSparkles = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.05, 0), new THREE.MeshBasicMaterial({ color: 0xffe8d0, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }), 16);
    this.coinSparkles.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.coinSparkles.frustumCulled = false; e.add(this.coinSparkles);
    this.streamPaths = [
      this.makeBezierPath(this.quaiCenter.clone().setZ(0.22), new V3(0, 1.6, 0.22), this.qiCenter.clone().setZ(0.22), 20),
      this.makeBezierPath(this.qiCenter.clone().setZ(-0.22), new V3(0, 1.6, -0.22), this.quaiCenter.clone().setZ(-0.22), 20),
    ];
    this.streamSeeds = [];
    this.streamMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe6c8, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }), 52);
    this.streamMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.streamMesh.frustumCulled = false; e.add(this.streamMesh);
    for (let i = 0; i < 52; i++) { const lane = i % 2, phase = this.rand(), speed = 0.16 + 0.14 * this.rand(), size = i % 9 === 0 ? 1.9 : 0.7 + 0.7 * this.rand(), wobble = this.rand() * Math.PI * 2; this.streamSeeds.push({ lane, phase, speed, size, wobble }); }
    this.loopSeeds = [];
    this.loopParticles = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe2b8, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }), 90);
    this.loopParticles.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.loopParticles.frustumCulled = false; e.add(this.loopParticles);
    for (let i = 0; i < 30; i++) { const phase = this.rand() * Math.PI * 2, speed = 0.18 + 0.22 * this.rand(), radiusX = 5.9 + 0.8 * this.rand(), radiusZ = 2.1 + 0.5 * this.rand(), yAmp = 0.25 + 0.45 * this.rand(), ySpeed = 0.4 + 0.6 * this.rand(), yPhase = this.rand() * Math.PI * 2, size = 0.55 + 0.8 * this.rand(); this.loopSeeds.push({ phase, speed, radiusX, radiusZ, yAmp, ySpeed, yPhase, size }); }
    this.makeLabel('tokens', e, 'Haider', new V3(this.quaiCenter.x, 3.2, 0.6));
    this.makeLabel('tokens', e, 'HQ', new V3(this.qiCenter.x, 3.2, 0.6));
    this.makeLabel('tokens', e, 'Store of value', new V3(this.quaiCenter.x, -1.7, 0.6));
    this.makeLabel('tokens', e, 'Energy-priced cash', new V3(this.qiCenter.x, -1.7, 0.6));
  }
  updateTokensExhibit() {
    const T = this.time;
    this.quaiGroup.position.y = this.quaiCenter.y + 0.18 * Math.sin(0.9 * T);
    this.quaiCoin.rotation.y = 0.3 * Math.sin(0.32 * T); this.quaiCoin.rotation.z = 0.07 * Math.sin(0.6 * T); this.quaiCoin.rotation.x = 0.06 * Math.sin(0.27 * T);
    this.qiGroup.position.y = this.qiCenter.y + 0.18 * Math.sin(0.9 * T + Math.PI);
    this.qiCoin.rotation.y = -0.3 * Math.sin(0.36 * T + 2.1); this.qiCoin.rotation.z = 0.07 * Math.sin(0.7 * T + 1); this.qiCoin.rotation.x = 0.06 * Math.sin(0.31 * T + 0.7);
    const a = this.quaiCoin.userData.sheen; if (a) { a.rotation.y = -(0.5 * this.quaiCoin.rotation.y); a.material.opacity = 0.36 + 0.34 * Math.pow(Math.max(Math.sin(0.9 * T), 0), 12); }
    const b = this.qiCoin.userData.sheen; if (b) { b.rotation.y = -(0.5 * this.qiCoin.rotation.y); b.material.opacity = 0.36 + 0.34 * Math.pow(Math.max(Math.sin(0.9 * T + 2.4), 0), 12); }
    for (let e = 0; e < 16; e++) {
      const c = e < 8 ? this.quaiCenter : this.qiCenter, s = T * (0.5 + e % 4 * 0.12) + 0.9 * e, r = 2.1 + e % 3 * 0.25;
      this._position.set(c.x + Math.cos(s) * r, c.y + 1.1 * Math.sin(1.4 * s), 0.7 * Math.sin(s));
      this._scale.setScalar(0.7 + 0.8 * Math.abs(Math.sin(3 * s))); this._matrix.compose(this._position, this._quaternion, this._scale); this.coinSparkles.setMatrixAt(e, this._matrix);
    }
    this.coinSparkles.instanceMatrix.needsUpdate = true;
    for (let e = 0; e < this.streamSeeds.length; e++) {
      const t = this.streamSeeds[e], s = (T * t.speed + t.phase) % 1;
      this.samplePath(this.streamPaths[t.lane], s, this._position);
      this._position.y += 0.08 * Math.sin(3.2 * T + t.wobble); this._position.z += 0.06 * Math.sin(2.6 * T + 2 * t.wobble);
      this._scale.setScalar(Math.max(Math.sin(Math.PI * s) * t.size, 0.001)); this._matrix.compose(this._position, this._quaternion, this._scale); this.streamMesh.setMatrixAt(e, this._matrix);
    }
    this.streamMesh.instanceMatrix.needsUpdate = true;
    for (let e = 0; e < this.loopSeeds.length; e++) {
      const t = this.loopSeeds[e], s = T * t.speed + t.phase, i = 1 + 0.06 * Math.sin(0.35 * T + t.yPhase), o = 0.7 + 0.5 * Math.abs(Math.sin(1.3 * T + 3 * t.phase));
      for (let k = 0; k < 3; k++) {
        const n = s - 0.06 * k;
        this._position.set(Math.cos(n) * t.radiusX * i, 0.6 + Math.sin(2 * n + t.yPhase) * t.yAmp + 0.2 * Math.sin(T * t.ySpeed + t.yPhase), Math.sin(n) * t.radiusZ * i);
        this._scale.setScalar(Math.max(t.size * o * [1, 0.55, 0.3][k], 0.001)); this._matrix.compose(this._position, this._quaternion, this._scale); this.loopParticles.setMatrixAt(3 * e + k, this._matrix);
      }
    }
    this.loopParticles.instanceMatrix.needsUpdate = true;
  }
  makeTokenEmblemTexture(e) {
    if (!this.tokenEmblemTextures) this.tokenEmblemTextures = {};
    if (this.tokenEmblemTextures[e]) return this.tokenEmblemTextures[e];
    const t = document.createElement('canvas'); t.width = 256; t.height = 256;
    const s = t.getContext('2d');
    s.fillStyle = '#ffffff'; s.textAlign = 'center'; s.textBaseline = 'middle'; s.font = '700 156px "Helvetica Neue", "Segoe UI", Arial, sans-serif';
    if (e === 'btc' || e === 'bch') {
      if (e === 'bch') { s.translate(128, 128); s.rotate(-0.24); s.translate(-128, -128); }
      s.fillText('B', 128, 128);
      const m = s.measureText('B'), top = 128 - (m.actualBoundingBoxAscent || 76.8), bot = 128 + (m.actualBoundingBoxDescent || 76.8);
      for (const k of [-0.17, 0.13]) { const a = 128 + k * m.width - 7.04; s.fillRect(a, top - 23.04 + 3, 14.08, 23.04); s.fillRect(a, bot - 3, 14.08, 23.04); }
    } else if (e === 'ltc') s.fillText('Ł', 128, 128); else s.fillText('\xd0', 128, 128);
    const i = new THREE.CanvasTexture(t); i.anisotropy = 4;
    this.tokenEmblemTextures[e] = i; return i;
  }
  makeMiniCoin(e, { emblem = true, emblemMap = null } = {}) {
    const l = this.matcap, h = e ? e.join(',') : 'quai';
    if (!this.miniCoinMats) this.miniCoinMats = {};
    if (!this.miniCoinMats[h]) {
      const t = e ? new THREE.Color(...e) : new THREE.Color(1.85, 0.48, 0.33);
      const s = l ? new THREE.MeshMatcapMaterial({ matcap: l, color: t }) : new THREE.MeshBasicMaterial({ color: t });
      const i = s.clone(); i.color = t.clone().multiplyScalar(0.7);
      const a = s.clone(); a.color = t.clone().multiplyScalar(1.38);
      const n = s.clone(); n.color = t.clone().multiplyScalar(1.7);
      const r = new THREE.MeshBasicMaterial({ color: t.clone().multiplyScalar(0.32), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
      const u = new THREE.LineBasicMaterial({ color: 0xff4a22, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
      this.miniCoinMats[h] = { field: i, rim: a, emblem: n, lift: r, engrave: u };
    }
    const u = this.miniCoinMats[h], c = new THREE.Group();
    c.add(new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.1, 40), u.field));
    c.add(new THREE.Mesh(new THREE.CylinderGeometry(0.552, 0.552, 0.124, 40), u.lift));
    c.add(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.13, 40, 1, true), u.rim));
    for (const k of [1, -1]) { const t = new THREE.Mesh(new THREE.RingGeometry(0.44, 0.55, 40), u.rim); t.rotation.x = k > 0 ? -Math.PI / 2 : Math.PI / 2; t.position.y = 0.065 * k; c.add(t); }
    if (emblemMap) {
      if (!u.stamp) u.stamp = new THREE.MeshBasicMaterial({ map: emblemMap, color: u.emblem.color, transparent: true, depthWrite: false });
      for (const k of [1, -1]) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24), u.stamp); s.rotation.x = k > 0 ? -Math.PI / 2 : Math.PI / 2; s.position.y = 0.072 * k; c.add(s); }
    }
    if (emblem) {
      for (const k of [1, -1]) {
        for (const r of [0.27, 0.385]) { const pts = []; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; pts.push(new V3(Math.cos(a) * r, 0.068 * k, Math.sin(a) * r)); } c.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), u.engrave)); }
        this.pendingEmblems.push({ parent: c, material: u.emblem, scale: 0.0128, rotationX: k > 0 ? -Math.PI / 2 : Math.PI / 2, position: new V3(0, 0.075 * k, 0) });
      }
      this.attachPendingEmblems();
    }
    return c;
  }
  buildNetworkExhibit() {
    const e = new THREE.Group();
    e.position.copy(EXW.network.position); e.rotation.order = 'YXZ'; e.rotation.y = EXW.network.rotationY; e.rotation.x = EXW.network.tiltX; e.scale.setScalar(EXW.network.scale);
    this.add(e); this.networkGroup = e;
    const t = new THREE.Group(); t.position.set(0.85, 1, 0); t.scale.setScalar(0.8); e.add(t);
    const gl = [];
    for (let x = -4.5; x <= 4.51; x += 0.75) gl.push(new V3(x, -1.76, -1.25), new V3(x, -1.76, 1.25));
    for (let z = -1.25; z <= 1.26; z += 0.5) gl.push(new V3(-4.5, -1.76, z), new V3(4.5, -1.76, z));
    t.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(gl), new THREE.LineBasicMaterial({ color: CP.zoneShell, transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false })));
    const end = new V3(-0.72, -0.36, 0);
    this.networkTribLanes = LANES.map(ln => {
      const s = [];
      for (let k = 0; k <= 8; k++) s.push(new V3(LV.startX + (LV.endX - LV.startX) * (k / 8), ln.y, ln.z));
      const bz = this.makeBezierPath(new V3(LV.endX, ln.y, ln.z), new V3(-2.5, 0.55 * ln.y, 0.45 * ln.z), end, 18);
      s.push(...bz.slice(1));
      this.makeLine(s, ln.edge, 0.13, t);
      this.makeLabel('network', t, ln.label, new V3(LV.startX - 0.62, ln.y, ln.z + 0.55));
      const n = [];
      for (let k = 0; k < 3; k++) {
        const hold = new THREE.Group(), coin = this.makeMiniCoin(ln.tint, { emblem: false, emblemMap: this.makeTokenEmblemTexture(ln.key) });
        coin.rotation.x = Math.PI / 2; hold.add(coin); hold.scale.setScalar(0.001); t.add(hold);
        n.push({ holder: hold, phase: k / 3, speed: ln.speed, spin: 1.7 * k + ln.y });
      }
      return { ...ln, path: s, tokens: n };
    });
    this.networkWorksharePath = this.makeBezierPath(new V3(-2.72, -1.48, 0.34), new V3(-1.18, -1.45, 0.52), new V3(-0.25, -0.58, 0.12), 22);
    this.makeLine(this.networkWorksharePath, CP.quaiShell, 0.18, t);
    this.networkWorkshareSeeds = [];
    for (let k = 0; k < 18; k++) { const phase = k / 18, speed = 0.12 + 0.05 * this.rand(), size = 0.7 + 0.5 * this.rand(), wobble = this.rand() * Math.PI * 2; this.networkWorkshareSeeds.push({ phase, speed, size, wobble }); }
    this.networkWorkshareMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), new THREE.MeshBasicMaterial({ color: new THREE.Color(...CP.workshare).multiplyScalar(1.25), transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }), this.networkWorkshareSeeds.length);
    this.networkWorkshareMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.networkWorkshareMesh.frustumCulled = false; t.add(this.networkWorkshareMesh);
    this.networkForgeCenter = new V3(0, -0.43, 0);
    const slabs = [{ y: -1.2, sx: 1.82, sy: 0.18, sz: 1.12 }, { y: -1.47, sx: 0.62, sy: 0.42, sz: 0.62 }, { y: -1.7, sx: 1.34, sy: 0.12, sz: 0.92 }];
    const base = new THREE.InstancedMesh(this.makeShadedBoxGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(...CP.regionCore) }), slabs.length);
    slabs.forEach((s, k) => { this._position.set(0, s.y, 0); this._scale.set(s.sx, s.sy, s.sz); this._matrix.compose(this._position, this._quaternion, this._scale); base.setMatrixAt(k, this._matrix); });
    t.add(base);
    this.networkForgeShell = this.makeGlassShell(t, 1.35, [0.85, 0.12, 0.07], CP.zoneShell); this.networkForgeShell.position.copy(this.networkForgeCenter);
    this.networkForgeCoreGroup = new THREE.Group(); this.networkForgeCoreGroup.position.copy(this.networkForgeCenter); t.add(this.networkForgeCoreGroup);
    const sh = SHELLS[3];
    this.networkForgeCore = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), sh.length);
    this.networkForgeCore.frustumCulled = false; this.networkForgeVariation = new Float32Array(sh.length);
    for (let k = 0; k < sh.length; k++) { this._position.copy(sh[k]).multiplyScalar(1.15); this._scale.setScalar(0.18); this._matrix.compose(this._position, this._quaternion, this._scale); this.networkForgeCore.setMatrixAt(k, this._matrix); this.networkForgeVariation[k] = 0.78 + 0.28 * this.rand(); this.networkForgeCore.setColorAt(k, this._color.setRGB(...CP.settledVoxel)); }
    this.networkForgeCore.instanceColor.setUsage(THREE.DynamicDrawUsage); this.networkForgeCoreGroup.add(this.networkForgeCore);
    this.networkStriker = new THREE.Group(); this.networkStriker.position.set(0, 1.35, 0); t.add(this.networkStriker);
    const sg = this.makeShadedBoxGeometry(), sm = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(0.52, 0.34, 0.22) });
    const head = new THREE.Mesh(sg, sm); head.scale.set(0.92, 0.22, 0.66); this.networkStriker.add(head);
    const rod = new THREE.Mesh(sg, sm); rod.position.y = 0.9; rod.scale.set(0.17, 1.58, 0.17); this.networkStriker.add(rod);
    this.networkStrikerGlow = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.035, 0.54), new THREE.MeshBasicMaterial({ color: CP.quaiShell, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.networkStrikerGlow.position.y = -0.14; this.networkStriker.add(this.networkStrikerGlow);
    this.networkForgeRings = [];
    const rp = []; for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; rp.push(new V3(Math.cos(a), Math.sin(a), 0)); }
    const rg = new THREE.BufferGeometry().setFromPoints(rp);
    for (let k = 0; k < 3; k++) { const m = new THREE.LineLoop(rg, new THREE.LineBasicMaterial({ color: CP.quaiShell, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(this.networkForgeCenter.x, this.networkForgeCenter.y, 0.72); t.add(m); this.networkForgeRings.push({ mesh: m, delay: 0.035 * k }); }
    this.networkForgeSparkSeeds = [];
    for (let k = 0; k < 18; k++) { const a = this.rand() * Math.PI * 2; const dx = Math.cos(a) * (0.65 + 0.65 * this.rand()), dy = 0.45 + 0.9 * this.rand(), dz = Math.sin(a) * (0.35 + 0.5 * this.rand()), delay = 0.045 * this.rand(), size = 0.65 + 0.8 * this.rand(); this.networkForgeSparkSeeds.push({ dx, dy, dz, delay, size, angle: a }); }
    this.networkForgeSparkMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.05, 0.16), new THREE.MeshBasicMaterial({ color: new THREE.Color(...CP.flash), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }), this.networkForgeSparkSeeds.length);
    this.networkForgeSparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.networkForgeSparkMesh.frustumCulled = false; t.add(this.networkForgeSparkMesh);
    this.networkCoinPaths = [this.makeBezierPath(new V3(0.72, -0.36, 0.04), new V3(2.25, 0.66, 0.16), new V3(4.32, 0.58, 0.18), 26)];
    this.makeLine(this.networkCoinPaths[0], CP.quaiShell, 0.18, t);
    this.networkCoins = [];
    for (let k = 0; k < 6; k++) { const hold = new THREE.Group(), coin = this.makeMiniCoin(); coin.rotation.x = Math.PI / 2; hold.add(coin); hold.scale.setScalar(0.001); t.add(hold); this.networkCoins.push({ holder: hold, phase: k / 6, speed: 0.11 + k % 2 * 0.012, spin: 1.13 * k }); }
    this.makeLabel('network', t, 'SOAP — merged mining', new V3(-2.7, 3.3, 0.8));
  }
  updateNetworkExhibit() {
    const T = this.time;
    this._quaternion.identity();
    for (const ln of this.networkTribLanes) for (const t of ln.tokens) {
      const s = (T * t.speed + t.phase) % 1;
      this.samplePath(ln.path, s, this._position); t.holder.position.copy(this._position);
      const i = this.smooth(s / 0.07) * (1 - this.smooth((s - 0.9) / 0.1));
      t.holder.scale.setScalar(Math.max(0.6 * i, 0.001)); t.holder.rotation.y = 0.2 * Math.sin(0.6 * T + t.spin); t.holder.rotation.z = 0.65 * T + t.spin;
    }
    for (let e = 0; e < this.networkWorkshareSeeds.length; e++) {
      const t = this.networkWorkshareSeeds[e], s = (T * t.speed + t.phase) % 1;
      this.samplePath(this.networkWorksharePath, s, this._position);
      this._position.y += 0.04 * Math.sin(2.2 * T + t.wobble); this._position.z += 0.05 * Math.sin(1.8 * T + t.wobble);
      this._quaternion.setFromAxisAngle(this._v3a.set(0, 1, 0), 1.8 * T + e);
      this._scale.setScalar(Math.max(Math.sin(Math.PI * s) * t.size, 0.001)); this._matrix.compose(this._position, this._quaternion, this._scale); this.networkWorkshareMesh.setMatrixAt(e, this._matrix);
    }
    this.networkWorkshareMesh.instanceMatrix.needsUpdate = true; this._quaternion.identity();
    const cyc = 0.32 * T % 1;
    let down = 0;
    if (cyc >= 0.66 && cyc < 0.76) down = this.smooth((cyc - 0.66) / 0.1); else if (cyc >= 0.76 && cyc < 0.9) down = 1 - this.smooth((cyc - 0.76) / 0.14);
    const since = cyc >= 0.76 ? cyc - 0.76 : cyc + 0.24, hit = 1 - this.smooth(since / 0.11);
    this.networkStriker.position.y = 1.35 - 0.86 * down;
    this.networkStrikerGlow.material.opacity = 0.2 + 0.72 * hit;
    this.networkForgeShell.scale.setScalar(1 + 0.08 * hit);
    this.networkForgeShell.material.opacity = 0.42 + 0.18 * hit;
    this.networkForgeShell.children[0].material.opacity = 0.68 + 0.24 * hit;
    if (this.networkForgeShell.children[1]) this.networkForgeShell.children[1].material.opacity = 0.42 + 0.34 * hit;
    this.networkForgeCoreGroup.scale.setScalar(1 + 0.1 * hit);
    const SV = CP.settledVoxel, FL = CP.flash;
    for (let e = 0; e < this.networkForgeVariation.length; e++) { const v = this.networkForgeVariation[e]; this._color.setRGB((SV[0] + (FL[0] - SV[0]) * hit * 0.72) * v, (SV[1] + (FL[1] - SV[1]) * hit * 0.72) * v, (SV[2] + (FL[2] - SV[2]) * hit * 0.72) * v); this.networkForgeCore.setColorAt(e, this._color); }
    this.networkForgeCore.instanceColor.needsUpdate = true;
    for (const r of this.networkForgeRings) { const k = (since - r.delay) / 0.22; if (k >= 0 && k <= 1) { r.mesh.scale.setScalar(0.7 + 1.65 * k); r.mesh.material.opacity = 0.58 * (1 - this.smooth(k)); } else r.mesh.material.opacity = 0; }
    for (let e = 0; e < this.networkForgeSparkSeeds.length; e++) {
      const t = this.networkForgeSparkSeeds[e], k = (since - t.delay) / 0.2;
      if (k >= 0 && k <= 1) {
        this._position.set(this.networkForgeCenter.x + t.dx * k, this.networkForgeCenter.y + 0.68 + t.dy * k - k * k * 0.6, this.networkForgeCenter.z + t.dz * k);
        this._quaternion.setFromAxisAngle(this._v3a.set(0, 0, 1), t.angle + k * Math.PI * 1.5);
        this._scale.setScalar(Math.max(t.size * (1 - this.smooth(k)), 0.001));
        this._matrix.compose(this._position, this._quaternion, this._scale);
      } else { this._scale.setScalar(0.001); this._matrix.compose(this._position.set(0, -50, 0), this._quaternion.identity(), this._scale); }
      this.networkForgeSparkMesh.setMatrixAt(e, this._matrix);
    }
    this.networkForgeSparkMesh.instanceMatrix.needsUpdate = true; this._quaternion.identity();
    for (const c of this.networkCoins) {
      const k = (T * c.speed + c.phase) % 1;
      this.samplePath(this.networkCoinPaths[0], k, this._position); c.holder.position.copy(this._position);
      const s = this.smooth(k / 0.08) * (1 - this.smooth((k - 0.88) / 0.12));
      c.holder.scale.setScalar(Math.max(0.52 * s, 0.001)); c.holder.rotation.y = 0.24 * Math.sin(0.8 * T + c.spin); c.holder.rotation.z = 1.1 * T + c.spin;
    }
  }
  buildFinaleRocket() {
    const e = new THREE.Group(); e.visible = false; e.position.y = 8; this.add(e); this.rocketGroup = e; this.rocketLightAngle = 0.8;
    const shadeCol = (g, r, gg, b) => { const a = g.attributes.position, n = new Float32Array(3 * a.count); for (let k = 0; k < a.count; k++) { const o = 0.42 + 0.58 * (0.5 + 0.5 * Math.cos(Math.atan2(a.getX(k), a.getZ(k)) - 0.8)); n[3 * k] = r * o; n[3 * k + 1] = gg * o; n[3 * k + 2] = b * o; } g.setAttribute('color', new THREE.BufferAttribute(n, 3)); return g; };
    const s = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true });
    const dk = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.1, 0.09, 0.1), transparent: true });
    const gr = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.42, 0.43, 0.46), transparent: true });
    const edge = new THREE.LineBasicMaterial({ color: new THREE.Color(0.12, 0.1, 0.1), transparent: true, opacity: 0.7 });
    this.finEdgeMaterial = edge;
    const r = new THREE.Group(); this.rocketScale = 1.35; r.scale.setScalar(this.rocketScale); e.add(r); this.rocket = r;
    const body = (rt, rb, h, y) => { const m = new THREE.Mesh(shadeCol(new THREE.CylinderGeometry(rt, rb, h, 36), 0.66, 0.685, 0.72), s); m.position.y = y; r.add(m); return m; };
    body(2.6, 2.6, 26, 16.2);
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(2.66, 2.74, 3.2, 36), dk); skirt.position.y = 1.6; r.add(skirt);
    for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + Math.PI / 4, m = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.4, 0.45), dk); m.position.set(2.8 * Math.cos(a), 27.6, 2.8 * Math.sin(a)); m.rotation.y = -a - Math.PI / 2; r.add(m); }
    const band = new THREE.Mesh(new THREE.CylinderGeometry(2.63, 2.63, 1.6, 36), dk); band.position.y = 29.9; r.add(band);
    body(2.6, 2.6, 14.5, 37.95); body(1.6, 2.6, 4.2, 47.3);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 1.6, 2.8, 36), dk); tip.position.y = 50.8; r.add(tip);
    for (const y of [6.5, 9.7, 12.9, 16.1, 19.3, 22.5, 25.7, 33.5, 36.5, 39.5, 42.5]) { const m = new THREE.Mesh(shadeCol(new THREE.CylinderGeometry(2.615, 2.615, 0.09, 36, 1, true), 0.45, 0.47, 0.5), s); m.position.y = y; r.add(m); }
    const red = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 0.22, 0.16), transparent: true });
    this.rocketMaterials = [s, dk, gr, red];
    for (const [y, sc] of [[18.2, 0.034], [37.6, 0.022]]) this.pendingEmblems.push({ parent: r, material: red, scale: sc, rotationY: 0.8, position: new V3(1.8364315927027783, y, 1.7835691759287435) });
    this.attachPendingEmblems();
    for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 1, 12), dk); if (k < 6) { const a = k / 6 * Math.PI * 2; m.position.set(1.5 * Math.cos(a), 0.35, 1.5 * Math.sin(a)); } else m.position.set(0, 0.35, 0); r.add(m); }
    const fin = (h, t, w, d) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(w, (h - t) * 0.4); sh.lineTo(w, (h - t) * 0.4 + t); sh.lineTo(0, h); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); const m = new THREE.Mesh(g, gr); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), edge)); return m; };
    for (const k of [-1, 1]) {
      const f1 = fin(7.5, 4.4, 3.2, 0.42); f1.position.set(2.4 * k, 30.9, 0); f1.rotation.y = k < 0 ? Math.PI : 0; r.add(f1);
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 6.4, 0.95), gr); b1.position.set(2.5 * k, 34.4, 0); r.add(b1);
      const f2 = fin(4.4, 2.6, 2.2, 0.34); f2.position.set(2.15 * k, 44, 0); f2.rotation.y = k < 0 ? Math.PI : 0; r.add(f2);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.4, 0.75), gr); b2.position.set(2.2 * k, 45.9, 0); r.add(b2);
    }
    const plume = new THREE.Group(); plume.position.y = 0.3; r.add(plume); this.plume = plume;
    const cone = (rt, rb, h, col, pw) => { const g = new THREE.CylinderGeometry(rt, rb, h, 20, 16, true), p = g.attributes.position, c = new Float32Array(3 * p.count); for (let k = 0; k < p.count; k++) { const t = Math.pow((p.getY(k) + h / 2) / h, pw); c[3 * k] = col[0] * t; c[3 * k + 1] = col[1] * t; c[3 * k + 2] = col[2] * t; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.position.y = -h / 2; plume.add(m); return m; };
    cone(0.9, 1.6, 8, [1.38, 1.18, 0.95], 2.4); cone(1.4, 2.9, 14, [1.1, 0.52, 0.22], 2); cone(2, 4.4, 21, [0.6, 0.2, 0.08], 1.5);
    this.engineFlash = new THREE.Mesh(new THREE.SphereGeometry(1.7, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 1.05, 0.75), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.engineFlash.position.y = 0.4; r.add(this.engineFlash);
    const tg = new THREE.CylinderGeometry(1.5, 2.4, 1, 18, 12, true); tg.translate(0, -0.5, 0);
    const tp = tg.attributes.position, tc = new Float32Array(3 * tp.count);
    for (let k = 0; k < tp.count; k++) { const t = Math.pow(Math.max(1 + tp.getY(k), 0), 1.2); tc[3 * k] = t; tc[3 * k + 1] = 0.4 * t; tc[3 * k + 2] = 0.18 * t; }
    tg.setAttribute('color', new THREE.BufferAttribute(tc, 3));
    this.trail = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    this.trail.frustumCulled = false; r.add(this.trail);
    this.padGlows = [];
    for (const [rad, op] of [[5, 0.32], [10, 0.12]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(rad, 48), new THREE.MeshBasicMaterial({ color: 0xff3614, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = 0.3; e.add(m); this.padGlows.push({ mesh: m, opacity: op }); }
    this.padRings = [];
    for (let k = 0; k < 3; k++) this.padRings.push({ mesh: this.makeRing(e, 1, 0.35, 0), offset: k / 3 });
    this.spaceDome = new THREE.Mesh(new THREE.SphereGeometry(380, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.09, 0.043, 0.027), transparent: true, opacity: 0, side: THREE.BackSide, depthWrite: false }));
    this.spaceDome.position.y = 60; this.spaceDome.renderOrder = 60; e.add(this.spaceDome);
    this.farDot = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 0.75, 0.5), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.farDot.renderOrder = 62; e.add(this.farDot);
  }
  updateFinale(sp) {
    const T = this.time;
    const t = this.smooth((sp - 0.72) / 0.28), s = this.smooth((sp - 0.86) / 0.08);
    opts.cameraPitchUp = 1.35 * this.smooth((sp - 0.86) / 0.13);
    if (C.logo) C.logo.visible = s < 0.01;
    this.rocketGroup.visible = t > 0.005;
    if (!this.rocketGroup.visible) return;
    const i = -80 + 80 * this.smooth(t / 0.38) + 230 * Math.pow(Math.max((t - 0.38) / 0.62, 0), 2), o = this.smooth((t - 0.36) / 0.06);
    this.rocket.position.y = i;
    this.rocket.position.x = 0.05 * Math.sin(23 * T) * o * (1 - t);
    this.rocket.position.z = 0.05 * Math.cos(19 * T) * o * (1 - t);
    this.rocket.rotation.y = Math.atan2(camera.position.x, camera.position.z) - this.rocketLightAngle;
    const r = 1 - this.smooth((t - 0.87) / 0.1);
    for (const m of this.rocketMaterials) m.opacity = r;
    this.finEdgeMaterial.opacity = 0.7 * r; this.rocket.visible = r > 0.01;
    const l = 1 + 0.05 * Math.sin(31 * T) + 0.04 * Math.sin(17.3 * T), h = o * (1 - s);
    this.plume.visible = h > 0.01; this.plume.scale.set(h * (0.94 + 0.06 * l), h * l, h * (0.94 + 0.06 * l));
    this.engineFlash.material.opacity = o * r * (0.45 + 0.12 * Math.sin(41 * T)); this.engineFlash.scale.setScalar(1 + 0.08 * Math.sin(37 * T));
    const u = Math.min(0.95 * i, 240) / this.rocketScale;
    this.trail.visible = u > 0.5; this.trail.scale.set(1 + 0.6 * t, Math.max(u, 0.001), 1 + 0.6 * t);
    this.trail.material.opacity = 0.55 * o * (1 - this.smooth((t - 0.68) / 0.17)) * (1 - s);
    const c = 1 - this.smooth((t - 0.45) / 0.35);
    for (const g of this.padGlows) g.mesh.material.opacity = g.opacity * o * c;
    for (const g of this.padRings) { const k = (0.45 * T + g.offset) % 1; g.mesh.scale.set(1.5 + 10 * k, 1, 1.5 + 10 * k); g.mesh.material.opacity = 0.3 * (1 - k) * o * c; }
    const d = this.smooth((sp - 0.9) / 0.09);
    this.spaceDome.material.opacity = d;
    this.farDot.position.set(this.rocket.position.x, i + 70, this.rocket.position.z);
    this.farDot.scale.setScalar(Math.max(1.3 - 0.9 * t, 0.2));
    this.farDot.material.opacity = 0.9 * d * (1 - this.smooth((t - 0.93) / 0.07));
  }
  exhibitConfig(k) { return this.compactView ? EXC[k] : EXW[k]; }
  applyExhibitTransforms() {
    const g = { hierarchy: this.hierarchyGroup, tokens: this.tokensGroup, network: this.networkGroup };
    for (const k in g) { const o = this.exhibitConfig(k); g[k].position.copy(o.position); g[k].rotation.y = o.rotationY != null ? o.rotationY : 0; if (o.tiltX !== undefined) g[k].rotation.x = o.tiltX; }
  }
  updateExhibitVisibility(sp) {
    const g = { hierarchy: this.hierarchyGroup, tokens: this.tokensGroup, network: this.networkGroup };
    for (const k in g) { const [i, o] = WIN[k]; const a = this.smooth((sp - i) / 0.05) * (1 - this.smooth((sp - o) / 0.05)); g[k].scale.setScalar(Math.max(this.exhibitConfig(k).scale * a, 0.001)); g[k].visible = a > 0.01; }
  }
  updateLabelVisibility(sp) {
    for (const k in this.labelGroups) {
      const [s, i] = LWIN[k];
      const o = Math.min(k === 'hierarchy' ? 1 : this.smooth((sp - s) / 0.05 + 1), 1 - this.smooth((sp - i) / 0.05 + 1));
      for (const l of this.labelGroups[k]) l.op = o;
    }
  }
  renderLabels() {
    const on = !isTouch && mdq();
    const W = innerWidth, H = innerHeight;
    for (const k in this.labelGroups) for (const l of this.labelGroups[k]) {
      let vis = on, p = l.obj;
      while (vis && p) { if (!p.visible) vis = false; p = p.parent; }
      if (vis) { lv.setFromMatrixPosition(l.obj.matrixWorld).project(camera); vis = lv.z >= -1 && lv.z <= 1; }
      if (!vis) { if (l.el.style.display !== 'none') l.el.style.display = 'none'; continue; }
      l.el.style.display = '';
      l.el.style.opacity = l.op.toFixed(2);
      l.el.style.transform = `translate(-50%,-50%) translate(${(lv.x * 0.5 + 0.5) * W}px,${(-lv.y * 0.5 + 0.5) * H}px)`;
    }
  }
  update(dt, sp) {
    this.time += dt;
    const cv = innerWidth / Math.max(innerHeight, 1) < 0.8;
    if (cv !== this.compactView) { this.compactView = cv; this.applyExhibitTransforms(); }
    this.updateHierarchyExhibit(dt); this.updateTokensExhibit(dt); this.updateNetworkExhibit(dt);
    this.updateExhibitVisibility(sp); this.updateFinale(sp); this.updateLabelVisibility(sp);
  }
}
const lv = new V3();
const chain = new ChainTower();
chain.build();
scene.add(chain); C.chainTower = chain;

class Brownian {
  constructor() {
    this.position = new V3(); this.rotation = new THREE.Quaternion(); this.scale = new V3(1, 1, 1); this.matrix = new THREE.Matrix4();
    this.positionFrequency = 0.21; this.rotationFrequency = 0.59; this.positionAmplitude = 0.026; this.rotationAmplitude = 0.0132;
    this.positionScale = new V3(1, 1, 1); this.rotationScale = new V3(1, 1, 0); this.levels = 3;
    this.times = new Float32Array(6); for (let e = 0; e < 6; e++) this.times[e] = -1e4 * Math.random();
    this.tbl = []; for (let e = 0; e < 256; e++) this.tbl.push(Math.random());
    this._v = new V3(); this._e = new THREE.Euler();
  }
  val(x) { const l = Math.floor(x), h = x - l, u = 255 & l, o = this.tbl[u], a = this.tbl[(u + 1) & 255], n = h * h * (3 - 2 * h); return o * (1 - n) + a * n; }
  frac(x) { let s = 0, i = 0.5; for (let o = 0; o < this.levels; o++) { s += i * this.val(x); x *= 2; i *= 0.5; } return s; }
  update(e) {
    const et = 1 / 0.75;
    for (let t = 0; t < 3; t++) this.times[t] += this.positionFrequency * e;
    this._v.set(this.frac(this.times[0]), this.frac(this.times[1]), this.frac(this.times[2])).multiply(this.positionScale).multiplyScalar(this.positionAmplitude * et);
    this.position.copy(this._v);
    for (let t = 0; t < 3; t++) this.times[t + 3] += this.rotationFrequency * e;
    this._v.set(this.frac(this.times[3]), this.frac(this.times[4]), this.frac(this.times[5])).multiply(this.rotationScale).multiplyScalar(this.rotationAmplitude * et);
    this._e.set(this._v.x, this._v.y, this._v.z); this.rotation.setFromEuler(this._e);
    this.matrix.compose(this.position, this.rotation, this.scale);
  }
}
const brownian = new Brownian();

const camPath = new THREE.CatmullRomCurve3(P.cam[0].map(toV));
const tgtPath = new THREE.CatmullRomCurve3(P.tgt[0].map(toV));
const tgtMob = new THREE.CatmullRomCurve3(P['tgt-mob'][0].map(toV));
const camStops = P.cam[1].stops.map(s => s / 100);
const tgtStops = P.tgt[1].stops.map(s => s / 100);
const revStops = P.reveal[1].stops.map(s => s / 100);

const composerRT = new THREE.WebGLRenderTarget(1, 1, { type: THREE.UnsignedByteType });
const composer = new EffectComposer(renderer, composerRT);
composer.setPixelRatio(PR); composer.setSize(innerWidth, innerHeight);
composer.addPass(new RenderPass(scene, camera));
const fxaa = new ShaderPass(FXAAShader);
fxaa.material.uniforms.resolution.value.set(1 / (innerWidth * PR), 1 / (innerHeight * PR));
composer.addPass(fxaa);
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 2.12, 1, 0.717);
if (Q.has('disableBloom')) bloom.enabled = false;
composer.addPass(bloom);
const screenFx = new ShaderPass(new THREE.ShaderMaterial({ vertexShader: G.screen_v, fragmentShader: G.screen_f, uniforms: { tDiffuse: { value: null }, uMaxDistort: { value: 0.251 }, uBendAmount: { value: -0.272 } } }));
composer.addPass(screenFx);

function bez(p0, p1, p2, p3, t) { const u = 1 - t; return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3; }
function segEase(x, P0, P1, P2, P3) { let lo = 0, hi = 1, t = 0.5; for (let i = 0; i < 24; i++) { t = (lo + hi) / 2; if (bez(P0[0], P1[0], P2[0], P3[0], t) < x) lo = t; else hi = t; } return bez(P0[1], P1[1], P2[1], P3[1], t); }
function customEase(x) { x = clamp01(x); if (x <= 0.507) return segEase(x, [0, 0], [0.4, 0.018], [0.398, 0.3], [0.507, 0.512]); return segEase(x, [0.507, 0.512], [0.6, 0.693], [0.6, 0.984], [1, 1]); }
const pivots = [15, 10, 12, 12, 100];

let ranges = [], logoLine = 0;
function measure() {
  const top = el => el ? el.getBoundingClientRect().top + scrollY : 0;
  const s = [0, 1, 2, 3, 4].map(i => document.querySelector('.js-section-' + i));
  const h = el => el ? el.offsetHeight : innerHeight;
  ranges = [
    [top(s[0]), top(s[1]) + h(s[1]) * 0.5],
    [top(s[1]) + h(s[1]) * 0.5, top(s[2]) + h(s[2]) * 0.5],
    [top(s[2]) + h(s[2]) * 0.5, top(s[3]) + h(s[3]) * 0.5],
    [top(s[3]) + h(s[3]) * 0.5, top(s[4]) + h(s[4])],
  ];
  logoLine = s[0] ? top(s[0]) + h(s[0]) - 0.99 * innerHeight : 10;
}
measure();
setTimeout(measure, 1500);
addEventListener('resize', () => {
  const w = innerWidth, h = innerHeight;
  camera.aspect = w / h; camera.setFocalLength(80); camera.updateProjectionMatrix();
  renderer.setSize(w, h, false); composer.setSize(w, h); bloom.setSize(w, h);
  fxaa.material.uniforms.resolution.value.set(1 / (w * PR), 1 / (h * PR));
  GU.uResolution.value.set(w * PR, h * PR);
  if (refl.rt) { refl.textureSize.set(0.5 * w, 0.5 * h); refl.mip.resize(refl.textureSize, refl.rt); }
  measure();
});

function scrollState(y) {
  if (y <= ranges[0][0]) return { sp: camStops[0], z: pivots[0] };
  for (let e = 0; e < 4; e++) {
    const [a, b] = ranges[e];
    if (y <= b || e === 3) {
      const p = customEase(b > a ? (y - a) / (b - a) : 1);
      return { sp: Math.min(camStops[e] + (camStops[e + 1] - camStops[e]) * p, camStops[4]), z: pivots[e] + (pivots[e + 1] - pivots[e]) * p };
    }
  }
  return { sp: 0, z: pivots[0] };
}
function pathTween(sp) {
  let pT = 0, pR = 0, pM = 0;
  for (let e = 0; e < 4; e++) {
    const a = camStops[e], b = camStops[e + 1], tT = tgtStops[e + 1], tR = revStops[e + 1], tM = revStops[e + 1] + 0.05;
    if (sp <= b || e === 3) { const p = clamp01((sp - a) / (b - a)); opts.cameraTargetPathProgress = pT + (tT - pT) * p; opts.revealProgress = pR + (tR - pR) * p; opts.mainBuildingReveal = pM + (tM - pM) * p; return; }
    pT = tT; pR = tR; pM = tM;
  }
}

const pointer = new THREE.Vector2();
addEventListener('pointermove', e => { pointer.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); });
const sm0 = new THREE.Vector2(), sm1 = new THREE.Vector2();
let normDelta = 1;

let towersAnimated = false;
function animateTowers() {
  const instant = RISEN;
  for (const key of Object.keys(towerMeshes)) {
    const d = instant ? 0 : THREE.MathUtils.randFloat(8, 12);
    tween(towerMeshes[key].material.uniforms.uProgress, 'value', 2, d, E.sineInOut);
    for (const l of pipesByCity[key] || []) tween(l.material.uniforms.uProgress, 'value', 2, d, E.sineInOut);
    for (const s of signsByCity[key] || []) tween(s.material.uniforms.uCityProgress, 'value', 2, d, E.sineInOut);
  }
  tween(bridgeGU.uProgress, 'value', 1, instant ? 0 : 12, E.sineInOut);
  carsEnabled = true;
}
function setReveal(v) {
  for (const k in towerMeshes) towerMeshes[k].material.uniforms.uProgress.value = v;
  for (const k in pipesByCity) for (const l of pipesByCity[k]) l.material.uniforms.uProgress.value = v;
  for (const k in signsByCity) for (const s of signsByCity[k]) s.material.uniforms.uCityProgress.value = v;
}

let introPlayed = false;
function playIntro() {
  introPlayed = true;
  if (opts.scrollPosition <= 0.015) { logo.hidden = false; logoTo(true, true); }
  else logo.hidden = true;
  tween(opts, 'cameraYTranslate', 0, 3, E.expoOut);
  tween(opts, 'cameraZTranslate', 0, 3, E.expoOut);
}

const clock = new THREE.Clock();
const camPos = new V3(), camLook = new V3(), euler = new THREE.Euler(), quat = new THREE.Quaternion();
let frames = 0;

function frame() {
  const raw = clock.getDelta();
  const dt = Math.min(Math.round(1000 * raw) / 1000, 0.016);
  normDelta = dt / 0.016;
  NOW = clock.elapsedTime;
  GU.uTime.value = NOW;

  const y = window.__hqScroll != null ? window.__hqScroll : scrollY;
  const s = scrollState(y);
  opts.scrollPosition = s.sp; opts.cameraZOffset = s.z;

  if (!introPlayed && window.__hqIntro) playIntro();
  if (introPlayed && logo.mesh) {
    const want = y < logoLine;
    if (want && logo.hidden) { logo.hidden = false; logoTo(true); }
    else if (!want && !logo.hidden) { logo.hidden = true; logoTo(false); }
  }
  runTweens();
  if (logo.glow) logo.glow.scale.setScalar(Math.max(logo.origScale * logoT.gs, 0.0001));

  sm0.lerp(pointer, 0.04 * normDelta); sm1.lerp(pointer, 0.03 * normDelta);
  pathTween(opts.scrollPosition);
  updateFog(opts.scrollPosition);
  if (!towersAnimated) {
    setReveal(opts.revealProgress);
    bridgeGU.uProgress.value = opts.mainBuildingReveal;
    if (opts.scrollPosition >= 0.008 || RISEN) { towersAnimated = true; animateTowers(); }
  }
  peopleGU.uProgress.value = opts.revealProgress;
  signGU.uProgress.value = opts.mainBuildingReveal;

  if (carsEnabled) for (const c of cars) {
    const po = c.dto.pathOffset;
    if (po.value + 1e-4 >= 0.97 - c.startOffset - c.carOff) po.value = -c.startOffset;
    po.value += c.speed * normDelta;
  }

  chain.update(dt, opts.scrollPosition);

  const sp = clamp01(opts.scrollPosition);
  camPath.getPointAt(sp, camPos);
  (mdq() ? tgtPath : tgtMob).getPointAt(clamp01(opts.cameraTargetPathProgress), camLook);
  camera.position.copy(camPos);
  camera.lookAt(camLook);
  camera.translateZ(opts.cameraZTranslate);
  camera.translateY(opts.cameraYTranslate);
  if (opts.cameraPitchUp) camera.rotateX(opts.cameraPitchUp);
  if (!isTouch) {
    brownian.update(0.5 * dt * normDelta);
    camera.updateMatrix(); camera.matrix.multiply(brownian.matrix); camera.matrix.decompose(camera.position, camera.quaternion, camera.scale);
    camera.translateZ(-opts.cameraZOffset);
    euler.set(sm0.y * 0.035, -sm0.x * 0.05, 0); quat.setFromEuler(euler); camera.quaternion.multiply(quat);
    euler.set(0, 0, -((sm0.x - sm1.x) * 0.05)); quat.setFromEuler(euler); camera.quaternion.multiply(quat);
    camera.translateZ(opts.cameraZOffset);
  }
  camera.updateMatrixWorld();

  if (C.particles) { const b = C.particles.userData.bounds; C.particles.position.set(camera.position.x - 0.5 * b.x, camera.position.y - 0.5 * b.y, camera.position.z - b.z); }

  composer.render();
  chain.renderLabels();
  frames++;
  requestAnimationFrame(frame);
}

window.__hqProgress = 1;
window.__dbg = { THREE, scene, camera, opts, FOG, C, chain, towerMeshes, pipesByCity, bloom, renderer, composer, logo, measure, get ranges() { return ranges; }, get frames() { return frames; } };
document.documentElement.classList.add('gl-ready');
requestAnimationFrame(frame);
