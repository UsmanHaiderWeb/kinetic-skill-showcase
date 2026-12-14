import * as THREE from '../vendor/three/three.module.js';
import { KTX2Loader } from '../vendor/three/addons/loaders/KTX2Loader.js';
export { THREE };

const V = (location.search.match(/[?&]v=(\w+)/) || [])[1] || '1';
export const BASE = new URL('../assets/', import.meta.url).href;

export const G = {
  resolution: { value: new THREE.Vector2(1, 1) },
  resolutionUI: { value: new THREE.Vector2(1, 1) },
  aspect: { value: 1 },
  time: { value: 0 },
  dtRatio: { value: 1 },
};

export const Screen = { w: innerWidth, h: innerHeight, get width() { return this.w; }, get height() { return this.h; }, get aspectRatio() { return this.w / this.h; } };

export const Time = { time: 0, delta: 16, ratio: 1, frame: 0 };

export const M = {
  clamp: (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  lerp: (a, b, t) => (1 - t) * a + t * b,
  mix(a, b, t) { return this.lerp(a, b, t); },
  damp: (c, r) => 1 - Math.exp(Math.log(1 - c) * r),
  lerpCoefFPS(c) { return this.damp(c, Time.ratio); },
  lerpFPS(a, b, c) { return this.lerp(a, b, this.lerpCoefFPS(c)); },
  lerpFPSLimited(a, b, c, lim = Infinity) { const n = this.lerpFPS(a, b, c), r = lim * Time.ratio; return a + this.clamp(n - a, -r, r); },
  friction: (c, r) => Math.exp(Math.log(c) * r),
  frictionFPS(c) { return this.friction(c, Time.ratio); },
  efit: (x, a1, a2, b1, b2) => b1 + (x - a1) * (b2 - b1) / (a2 - a1),
  fit(x, a1, a2, b1, b2) { return this.efit(this.clamp(x, Math.min(a1, a2), Math.max(a1, a2)), a1, a2, b1, b2); },
  linearstep(a, b, x) { return this.clamp((x - a) / (b - a), 0, 1); },
  smoothstep(a, b, x) { const s = this.linearstep(a, b, x); return s * s * (3 - 2 * s); },
  falloff(x, s, e, m, p) { const r = m * Math.sign(e - s), a = this.mix(s - r, e, p); return this.linearstep(a + r, a, x); },
  round: (v, d = 0) => { const t = Math.pow(10, d); return Math.round(v * t) / t; },
  ease: (t, name = 'linear') => (Ease[name] || Ease.linear)(t),
  texSizeParticles: (n = 4, e = 1) => Math.max(Math.ceil(Math.sqrt(n * e) / 4) * 4, 4),
  ceilPow2: v => Math.pow(2, Math.ceil(Math.log(v) / Math.LN2)),
};

function bezierEase(path) {
  const nums = path.replace(/[MC]/g, ' ').trim().split(/[\s,]+/).map(Number);
  const pts = [];
  for (let i = 0; i < nums.length; i += 2) pts.push([nums[i], nums[i + 1]]);
  const segs = [];
  for (let i = 0; i + 3 < pts.length; i += 3) segs.push([pts[i], pts[i + 1], pts[i + 2], pts[i + 3]]);
  const bz = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
  const table = [];
  for (const s of segs) for (let i = 0; i <= 60; i++) { const t = i / 60; table.push([bz(s[0][0], s[1][0], s[2][0], s[3][0], t), bz(s[0][1], s[1][1], s[2][1], s[3][1], t)]); }
  table.sort((a, b) => a[0] - b[0]);
  return x => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let lo = 0, hi = table.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (table[m][0] < x) lo = m; else hi = m; }
    const a = table[lo], b = table[hi], k = b[0] === a[0] ? 0 : (x - a[0]) / (b[0] - a[0]);
    return a[1] + (b[1] - a[1]) * k;
  };
}
const powIn = p => t => Math.pow(t, p);
const powOut = p => t => 1 - Math.pow(1 - t, p);
const powInOut = p => t => t < 0.5 ? Math.pow(2 * t, p) / 2 : 1 - Math.pow(2 * (1 - t), p) / 2;
export const Ease = { linear: t => t, none: t => t };
for (let i = 1; i <= 4; i++) {
  Ease[`power${i}.in`] = powIn(i + 1); Ease[`power${i}.out`] = powOut(i + 1); Ease[`power${i}.inOut`] = powInOut(i + 1); Ease[`power${i}`] = powOut(i + 1);
}
Ease['sine.in'] = t => 1 - Math.cos(t * Math.PI / 2);
Ease['sine.out'] = t => Math.sin(t * Math.PI / 2);
Ease['sine.inOut'] = t => -(Math.cos(Math.PI * t) - 1) / 2;
Ease['expo.out'] = t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
Ease['expo.in'] = t => t === 0 ? 0 : Math.pow(2, 10 * (t - 1));
Ease['expo.inOut'] = t => t === 0 || t === 1 ? t : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2;
Ease['circ.out'] = t => Math.sqrt(1 - Math.pow(t - 1, 2));
const CUSTOM = {
  inOut1: 'M0,0 C0.5,0 0.1,1 1,1', inOut2: 'M0,0 C0.56,0 0,1 1,1', inOut3: 'M0,0 C0.6,0 0,1 1,1', inOut4: 'M0,0 C0.4,0 -0.06,1 1,1',
  inOut5: 'M0,0 C0.171,0 0.77,-0.013 0.842,0.272 0.972,0.794 0.972,0.85 1,1',
  entry_ease: 'M0,0 C0.358,0 0.336,0.209 0.442,0.519 0.59,0.952 0.768,0.918 1,1',
  entry_ease_2: 'M0,0 C0.388,0.082 0.924,0.862 1,1',
  entry_ease_3: 'M0,0 C0.272,0 0.472,0.454 0.496,0.496 0.66,0.79 0.685,1 1,1',
  igloo_ease_1: 'M0,0 C0.662,0.073 0.047,1 1,1',
};
for (const k in CUSTOM) Ease[k] = bezierEase(CUSTOM[k]);

const tweens = new Set();
export function tween(target, key, { from, to, duration = 0.6, delay = 0, ease = 'power2.inOut', onStart, onComplete, onUpdate } = {}) {
  for (const t of tweens) if (t.target === target && t.key === key) tweens.delete(t);
  const t = { target, key, from: from === undefined ? target[key] : from, to, duration, start: Time.time + delay, ease: Ease[ease] || Ease.linear, onStart, onComplete, onUpdate, started: false };
  if (from !== undefined && delay === 0) target[key] = from;
  tweens.add(t);
  return t;
}
export function killTweens(target) { for (const t of tweens) if (t.target === target) tweens.delete(t); }
export function delayed(sec, fn) { const o = { v: 0 }; tween(o, 'v', { from: 0, to: 1, duration: sec, ease: 'linear', onComplete: fn }); }
function stepTweens() {
  for (const t of [...tweens]) {
    if (Time.time < t.start) continue;
    if (!t.started) { t.started = true; if (t.from !== undefined) t.target[t.key] = t.from; t.onStart && t.onStart(); }
    const k = t.duration > 0 ? M.clamp((Time.time - t.start) / t.duration) : 1;
    t.target[t.key] = t.from + (t.to - t.from) * t.ease(k);
    t.onUpdate && t.onUpdate();
    if (k >= 1) { tweens.delete(t); t.onComplete && t.onComplete(); }
  }
}

export class Timeline {
  constructor() { this.items = []; this.duration = 0; this.playing = false; this.t0 = 0; this.last = -1; }
  fromTo(target, key, from, to, duration, at, ease = 'power2.inOut') {
    this.items.push({ type: 'tw', target, key, from, to, duration, at, ease: Ease[ease] || Ease.linear });
    this.duration = Math.max(this.duration, at + duration); return this;
  }
  set(target, key, value, at) { this.items.push({ type: 'set', target, key, value, at }); this.duration = Math.max(this.duration, at); return this; }
  call(fn, at) { this.items.push({ type: 'call', fn, at }); this.duration = Math.max(this.duration, at); return this; }
  seek(T) {
    const groups = new Map();
    for (const it of this.items) {
      if (it.type === 'call') { if (this.last < it.at && T >= it.at) it.fn(); continue; }
      const k = it.target; if (!groups.has(k)) groups.set(k, new Map());
      const g = groups.get(k); if (!g.has(it.key)) g.set(it.key, []); g.get(it.key).push(it);
    }
    for (const [target, g] of groups) for (const [key, list] of g) {
      list.sort((a, b) => a.at - b.at);
      let cur = null;
      for (const it of list) if (it.at <= T) cur = it;
      if (!cur) { const f = list[0]; target[key] = f.type === 'set' ? target[key] : f.from; if (f.type === 'tw') target[key] = f.from; continue; }
      if (cur.type === 'set') target[key] = cur.value;
      else { const k = cur.duration > 0 ? M.clamp((T - cur.at) / cur.duration) : 1; target[key] = cur.from + (cur.to - cur.from) * cur.ease(k); }
    }
    this.last = T;
  }
  progress(p) { this.seek(p * this.duration); }
  play(from = 0) { this.playing = true; this.t0 = Time.time - from; this.last = from - 1e-6; this.seek(from); }
  update() { if (!this.playing) return; const T = Time.time - this.t0; this.seek(Math.min(T, this.duration)); if (T >= this.duration) this.playing = false; }
}
const timelines = new Set();
export function registerTimeline(tl) { timelines.add(tl); return tl; }

export const Input = {
  position: new THREE.Vector2(Screen.w / 2, Screen.h / 2), position01: new THREE.Vector2(0.5, 0.5), position11: new THREE.Vector2(),
  delta11: new THREE.Vector2(), velocity: new THREE.Vector2(), _prev01: new THREE.Vector2(0.5, 0.5), moved: false,
};
addEventListener('pointermove', e => {
  Input.position.set(e.clientX, e.clientY);
  Input.position01.set(e.clientX / Screen.w, 1 - e.clientY / Screen.h);
  Input.position11.copy(Input.position01).multiplyScalar(2).subScalar(1);
  Input.moved = true;
});
function stepInput() {
  Input.delta11.copy(Input.position01).sub(Input._prev01);
  Input._prev01.copy(Input.position01);
  Input.velocity.addScaledVector(Input.delta11, 2);
  Input.velocity.multiplyScalar(M.frictionFPS(0.95)).clampScalar(-1, 1);
  if (Input.velocity.length() < 0.001) Input.velocity.setScalar(0);
}

export function frame(nowMs) {
  const t = nowMs / 1000;
  const d = Time.frame === 0 ? 16 : Math.round((t - Time.time) * 1000);
  Time.time = t; Time.delta = d; Time.frame++;
  Time.ratio = Math.min(5, d / (1000 / 60));
  G.time.value = t; G.dtRatio.value = Time.ratio;
  stepInput(); stepTweens();
  for (const tl of timelines) tl.update();
}

function sineNoise1(x, y, z) {
  const d = (a, b, c) => Math.sin(x * a + y * b + z * c);
  return (d(1.5, 3.4598, 1.234) + d(3.12, -3.234, 4.221) + d(0.355, 2.3, -1.375) + d(-0.156, -3.34, -0.4566) + d(-4.1235, -0.485, -1.45) + d(2.54, -0.879, -2.123)) / 6;
}

const Ch = Math.PI * 0.5;
const _Ks = new THREE.Vector3(), _Gr = new THREE.Vector3(), _Qf = new THREE.Vector3(), _Kn = new THREE.Vector3(), _m4 = new THREE.Matrix4();
function cameraMixin(Base) {
  return class extends Base {
    initRig() {
      this.target = new THREE.Vector3(); this.basePosition = new THREE.Vector3(0, 0, 6); this.baseTarget = new THREE.Vector3(); this.baseUp = new THREE.Vector3(0, 1, 0);
      this.displacement = { position: new THREE.Vector2(), target: new THREE.Vector2(), rotation: 0 };
      this.lerpPosition = 0.035; this.lerpTarget = 0.035; this.lerpRotation = 0.035;
      this.shake = new THREE.Vector3(); this.shakeSpeed = new THREE.Vector3(1, 1, 1); this.touchAmount = 1;
      this._sp = { theta: 0, phi: 0 }; this._st = { theta: 0, phi: 0 }; this._rotUp = 0;
    }
    rigUpdate() {
      const r = M.fit(Input.position11.x, -1, 1, -Ch, Ch) * this.touchAmount;
      const a = M.fit(Input.position11.y, 1, -1, -Ch, Ch) * this.touchAmount;
      _Ks.subVectors(this.basePosition, this.baseTarget); if (_Ks.lengthSq() === 0) _Ks.z = 1; _Ks.normalize();
      _Gr.crossVectors(this.baseUp, _Ks).normalize(); _Qf.crossVectors(_Ks, _Gr);
      if (this.displacement.position.x === 0 && this.displacement.position.y === 0) { this.position.copy(this.basePosition); this._sp.theta = 0; this._sp.phi = 0; }
      else {
        this._sp.theta = M.lerpFPS(this._sp.theta, r * this.displacement.position.x, this.lerpPosition);
        this._sp.phi = M.lerpFPS(this._sp.phi, a * this.displacement.position.y, this.lerpPosition);
        _Kn.subVectors(this.basePosition, this.baseTarget).applyAxisAngle(_Gr, this._sp.phi).applyAxisAngle(_Qf, this._sp.theta);
        this.position.copy(this.baseTarget).add(_Kn);
      }
      if (this.displacement.target.x === 0 && this.displacement.target.y === 0 && this.shake.x === 0 && this.shake.y === 0) this.target.copy(this.baseTarget);
      else {
        this._st.theta = M.lerpFPS(this._st.theta, r * this.displacement.target.x, this.lerpTarget);
        this._st.phi = M.lerpFPS(this._st.phi, a * this.displacement.target.y, this.lerpTarget);
        const o = this.shake.x === 0 ? 0 : sineNoise1(12.23, 3.44, -3.234 + Time.time * this.shakeSpeed.x) * this.shake.x * this.touchAmount;
        const l = this.shake.y === 0 ? 0 : sineNoise1(-2.45, 4.789, 7.343 + Time.time * this.shakeSpeed.y) * this.shake.y * this.touchAmount;
        _Kn.subVectors(this.baseTarget, this.basePosition).applyAxisAngle(_Gr, this._st.phi + l).applyAxisAngle(_Qf, this._st.theta + o);
        this.target.copy(this.basePosition).add(_Kn);
      }
      if (this.displacement.rotation === 0 && this.shake.z === 0) this.up.copy(this.baseUp);
      else {
        this._rotUp = M.lerpFPS(this._rotUp, Input.velocity.x * this.displacement.rotation * this.touchAmount, this.lerpRotation);
        const o = this.shake.z === 0 ? 0 : sineNoise1(23.434, -1.565, 8.454 + Time.time * this.shakeSpeed.z) * this.shake.z * this.touchAmount;
        _Kn.subVectors(this.position, this.target).normalize();
        this.up.copy(this.baseUp).applyAxisAngle(_Kn, this._rotUp + o);
      }
      this.quaternion.setFromRotationMatrix(_m4.lookAt(this.position, this.target, this.up));
      this.updateMatrixWorld();
    }
    resizeRig() {
      if (this.isPerspectiveCamera) this.aspect = Screen.w / Screen.h;
      else { this.left = -Screen.w / 2; this.right = Screen.w / 2; this.top = Screen.h / 2; this.bottom = -Screen.h / 2; }
      this.updateProjectionMatrix();
    }
  };
}
const RigPersp = cameraMixin(THREE.PerspectiveCamera);
const RigOrtho = cameraMixin(THREE.OrthographicCamera);
export function makeCamera(type = 'perspective') {
  const c = type === 'perspective' ? new RigPersp(45, Screen.w / Screen.h, 0.1, 1000) : new RigOrtho(-Screen.w / 2, Screen.w / 2, Screen.h / 2, -Screen.h / 2, 0.1, 1000);
  c.initRig(); return c;
}

const _ray = new THREE.Raycaster(), _pl = new THREE.Plane(), _pi = new THREE.Vector3(), _ux = new THREE.Vector3(), _v2 = new THREE.Vector2();
export const PlaneInteraction = {
  camera: null,
  setCamera(c) { this.camera = c; return this; },
  setPlaneFromCameraTargetAndDistance(d) {
    _pi.copy(this.camera.position).sub(this.camera.target).normalize();
    _ux.copy(_pi).negate().multiplyScalar(d).add(this.camera.position);
    _pl.setFromNormalAndCoplanarPoint(_pi, _ux); return this;
  },
  getPointPositionOnPlane(p) { _v2.set(p.x, p.y); _ray.setFromCamera(_v2, this.camera); const out = new THREE.Vector3(); _ray.ray.intersectPlane(_pl, out); return out; },
  unprojectDistance(d) { this.setPlaneFromCameraTargetAndDistance(d); return this.getPointPositionOnPlane(Input.position11); },
};

export class SceneBase extends THREE.Scene {
  constructor(type = 'perspective') {
    super();
    this.camera = makeCamera(type);
    this.beforeRenderCbs = [];
    this.matrixWorldAutoUpdate = true;
  }
  tick() { this.camera.resizeRig(); this.camera.rigUpdate(); this.beforeRenderCbs.forEach(f => f()); }
}

export function mat(o) {
  const uniforms = Object.assign({}, G, o.uniforms || {});
  const m = new THREE.ShaderMaterial({ ...o, uniforms });
  return m;
}

let ktx2 = null, renderer = null;
export function setRenderer(r) {
  renderer = r;
  ktx2 = new KTX2Loader().setTranscoderPath(new URL('../vendor/three/addons/libs/basis/', import.meta.url).href).detectSupport(r);
}
const texCache = new Map();
export function tex(path, mode = 'default') {
  const key = path + '|' + mode;
  if (texCache.has(key)) return texCache.get(key);
  const n = mode.toLowerCase();
  const is3D = n.includes('lut') || n.includes('3d');
  const t = is3D ? new THREE.Data3DTexture(new Uint8Array(4), 1, 1, 1) : new THREE.Texture();
  t._loaded = new Promise(res => {
    ktx2.loadAsync(BASE + 'images/' + path + '?v=' + V).then(src => {
      const cs = n.includes('srgb') ? THREE.SRGBColorSpace : (src.colorSpace || THREE.NoColorSpace);
      if (is3D) {
        t.image = src.image; t.format = src.format; t.type = src.type; t.mipmaps = src.mipmaps;
        if (!t.image || !t.image.depth) { const w = src.image.width; t.image = { data: src.mipmaps ? src.mipmaps[0].data : src.image.data, width: w, height: w, depth: src.image.height / w }; }
        t.unpackAlignment = 1;
      } else {
        t.copy(src); t.image = src.image; t.mipmaps = src.mipmaps; t.format = src.format; t.type = src.type; t.generateMipmaps = false;
        if (src.isCompressedTexture) t.isCompressedTexture = true;
        if (src.isDataTexture) t.isDataTexture = true;
      }
      t.colorSpace = cs;
      if (n.includes('repeat')) { const w = n.includes('mirror') ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping; t.wrapS = w; t.wrapT = w; if (is3D) t.wrapR = w; }
      if (n.includes('data')) { t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; }
      else if (n.includes('nearest')) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; }
      if (n.includes('luttetrahedral')) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; }
      else if (n.includes('lut')) { t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; }
      if (!is3D && (!t.mipmaps || t.mipmaps.length <= 1) && t.minFilter !== THREE.NearestFilter && t.minFilter !== THREE.LinearFilter) t.minFilter = THREE.LinearFilter;
      t.needsUpdate = true;
      res(t);
    }).catch(e => { console.warn('tex', path, e); res(t); });
  });
  texCache.set(key, t);
  return t;
}

const TYPES = [Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array];
let worker = null, wid = 0;
const pending = new Map();
function getWorker() {
  if (worker) return worker;
  worker = new Worker(new URL('./draco-worker.js', import.meta.url));
  worker.postMessage({ init: new URL('../vendor/three/addons/libs/draco/', import.meta.url).href });
  worker.onmessage = e => { const p = pending.get(e.data.id); pending.delete(e.data.id); e.data.error ? p.rej(new Error(e.data.error)) : p.res(e.data.geometry); };
  return worker;
}
const geoCache = new Map();
export function geo(path) {
  if (geoCache.has(path)) return geoCache.get(path);
  const p = fetch(BASE + 'geometries/' + path + '?v=' + V).then(r => r.arrayBuffer()).then(buf => new Promise((res, rej) => {
    const id = ++wid; pending.set(id, { res, rej }); getWorker().postMessage({ id, buffer: buf }, [buf]);
  })).then(g => {
    const out = new THREE.BufferGeometry();
    if (g.index) out.setIndex(new THREE.BufferAttribute(g.index, 1));
    for (const a of g.attributes) out.setAttribute(a.name, new THREE.BufferAttribute(a.array, a.itemSize));
    out.userData = g.userData || {};
    return out;
  });
  geoCache.set(path, p);
  return p;
}
export { TYPES };
