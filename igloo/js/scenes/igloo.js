import { THREE, M, G, Time, Input, Screen, SceneBase, mat, tex, geo, Timeline, registerTimeline, PlaneInteraction, tween, killTweens } from '../core.js';
import { GPUParticles } from '../particles.js';
import * as S from '../glsl/igloo.js';

const D2R = 3.14 / 180;
const col = c => new THREE.Color(c);

function place(mesh, p, r, s) {
  mesh.position.set(...p); if (r) mesh.rotation.set(r[0] * D2R, r[1] * D2R, r[2] * D2R); if (s !== undefined) Array.isArray(s) ? mesh.scale.set(...s) : mesh.scale.setScalar(s);
  mesh.updateMatrixWorld(true); mesh.matrixAutoUpdate = false; return mesh;
}

function sky(scene) {
  const m = mat({ uniforms: { uColor1: { value: col('#d1d6e3') }, uColor2: { value: col('#afb6c7') }, uIntroColor: { value: col('#b3bac9') }, uProgress: { value: 0 } }, vertexShader: S.g3_vs, fragmentShader: S.g3_fs, side: THREE.BackSide });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(800, 12, 12), m);
  mesh.scale.x = -1; mesh.rotation.x = 16 * D2R; mesh.rotation.z = -16 * D2R; mesh.updateMatrixWorld(true); mesh.matrixAutoUpdate = false;
  scene.add(mesh);
  return { mesh };
}

function smoke(scene) {
  const g = new THREE.PlaneGeometry(20, 5);
  const m = mat({ uniforms: { tWind: { value: tex('wind_noise.ktx2', 'srgb-repeat') }, uAlpha: { value: 1 } }, vertexShader: S.v3_vs, fragmentShader: S.v3_fs, transparent: true });
  const mesh1 = place(new THREE.Mesh(g, m), [-5, 1.25, -10]); mesh1.renderOrder = 2;
  const mesh2 = new THREE.Mesh(g, m); mesh2.position.set(13.45, 3, -4); mesh2.rotation.y = -10 * D2R; mesh2.renderOrder = 2; mesh2.updateMatrixWorld(true); mesh2.matrixAutoUpdate = false;
  scene.add(mesh1, mesh2);
  return { mesh1, mesh2 };
}

function terrainUniforms(map, extra = {}) {
  return Object.assign({
    tMap: { value: tex(map, 'srgb') }, tWind: { value: tex('wind_noise.ktx2', 'srgb-repeat') }, tTriangles: { value: tex('igloo/triangles_tiling.ktx2', 'srgb-repeat') },
    tNoise: { value: tex('mosaic.ktx2', 'srgb-repeat-nearest') }, uProgress: { value: 0 }, uProgress2: { value: 0 }, uTriangleAlpha: { value: 1 }, uAlpha: { value: 1 },
  }, extra);
}

async function iglooBase(scene) {
  const g = await geo('ground.drc');
  const mousePosition = new THREE.Vector3();
  const m = mat({ uniforms: terrainUniforms('igloo/ground_color.ktx2', { tGroundGlow: { value: tex('igloo/ground_glow.ktx2', 'srgb') }, uMousePos: { value: mousePosition } }), vertexShader: S.y3_vs, fragmentShader: S.y3_fs, transparent: true });
  const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 2; mesh.updateMatrixWorld(true); mesh.matrixAutoUpdate = false;
  scene.add(mesh);
  scene.beforeRenderCbs.push(() => { PlaneInteraction.setCamera(scene.camera); const s = PlaneInteraction.unprojectDistance(19.25); mousePosition.lerp(s, M.lerpCoefFPS(0.03)); });
  return { mesh };
}

function lineMat(kind) {
  const m = new THREE.LineBasicMaterial({ color: '#a7b2d6', opacity: 0.3, transparent: true });
  m.uniforms = kind === 'cage' ? { uProgress: { value: 1 }, uAlpha: { value: 0.185 } } : { uProgress: { value: 1 }, uAlpha: { value: 1 }, uScrollAlpha: { value: 0 }, uIntroMaterialize: { value: 0 } };
  m.onBeforeCompile = e => {
    Object.assign(e.uniforms, G, m.uniforms);
    e.vertexShader = `attribute vec3 color;\nattribute vec3 centr;\nvarying vec3 vColor;\nvarying vec3 vWorldPos;\nvarying vec3 vCentr;\n${e.vertexShader}`;
    e.vertexShader = e.vertexShader.replace('#include <skinning_vertex>', kind === 'cage'
      ? 'vColor = color;\nvCentr = centr;\nvWorldPos = (modelMatrix * vec4(centr, 1.0)).xyz;'
      : 'vColor = color;\nvCentr = centr;\nvWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;');
    e.fragmentShader = kind === 'cage' ? S._3_x(e) : S.E3_x(e);
    e.fragmentShader = e.fragmentShader.replace('#include <dithering_fragment>', kind === 'cage' ? S._3_x2 : S.E3_x2);
  };
  m.customProgramCacheKey = () => 'igloo-' + kind;
  m.depthTest = false; m.depthWrite = false; m.blending = THREE.AdditiveBlending; m.transparent = true;
  return m;
}

async function cage(scene) {
  const g = await geo('igloo/igloo_cage.drc');
  const mesh = new THREE.LineSegments(g, lineMat('cage')); mesh.frustumCulled = false; mesh.renderOrder = 999; scene.add(mesh);
  return { mesh };
}
async function outline(scene) {
  const g = await geo('igloo/igloo_outline.drc');
  const mesh = new THREE.LineSegments(g, lineMat('outline')); mesh.frustumCulled = false; mesh.renderOrder = 999; scene.add(mesh);
  mesh.onBeforeRender = () => { mesh.material.uniforms.uScrollAlpha.value = M.ease(M.fit(scene.progress, 0, 0.35, 1, 0), 'sine.in') * 2; };
  return { mesh };
}

async function mountains(scene) {
  const g = await geo('mountain.drc');
  const m = mat({ uniforms: terrainUniforms('igloo/mountain_color.ktx2', { uColor1: { value: col('#d1d6e3') }, uColor2: { value: col('#afb6c7') }, uProgress: { value: 1 }, uProgress2: { value: 1 } }), vertexShader: S.S3_vs, fragmentShader: S.S3_fs, transparent: true });
  const defs = [
    [[59.53, -1, -11.84], [4.1, -42.8, 5], [4, 3.14, 4]], [[1, -2.21, -23], [3.5, 30, 0], 2], [[75, 0, -90], [3.2, -16.7, -2.6], 8],
    [[250, 11.33, -133], [13.2, 20, 5], 10], [[-25.22, -1.59, -53.05], [3.5, 25, 0], 2.5],
  ];
  const meshes = defs.map(d => { const ms = place(new THREE.Mesh(g, m), ...d); ms.renderOrder = 1; scene.add(ms); return ms; });
  return { mesh1: meshes[0] };
}

async function terrain(scene) {
  const g = await geo('ground.drc');
  const m = mat({ uniforms: terrainUniforms('igloo/ground_sansigloo_color.ktx2'), vertexShader: S.M3_vs, fragmentShader: S.M3_fs, transparent: true });
  const defs = [
    [[-3.76, -0.58, 12.5], [-5.1, 0, 0], [0.6, 0.6, 0.6], 1], [[-17.63, -0.01, 2], [2.7, 0.8, 0], 1, 3], [[3.12, -0.75, -1.02], [0, 0, 0], [1.5, 0.66, 1.5], 1],
    [[6, 0.16, 15.78], [1.1, 0, 7], 1, 2], [[16.06, 0.34, 4], [0, 0, 0], 1, 2],
  ];
  const meshes = defs.map(d => { const ms = place(new THREE.Mesh(g, m), d[0], d[1], d[2]); ms.renderOrder = d[3]; scene.add(ms); return ms; });
  return { mesh1: meshes[0] };
}

async function patches(scene) {
  const g = await geo('igloo/patch.drc');
  const m = mat({ uniforms: terrainUniforms('igloo/ground_sansigloo_color.ktx2'), vertexShader: S.b3_vs, fragmentShader: S.b3_fs, transparent: true });
  const a = place(new THREE.Mesh(g, m), [-9.34, -1.77, 6.96], [0, 0, 0], 7); a.renderOrder = 0;
  const b = place(new THREE.Mesh(g, m), [-8.82, -1.35, 11.69], [-5.5, -25.6, 0], 8); b.renderOrder = 0;
  scene.add(a, b);
  return { mesh1: a };
}

async function introParticles(scene) {
  const g = await geo('intro_particles.drc');
  const m = mat({ uniforms: { tNumbers: { value: tex('igloo/numbers.ktx2', 'srgb-repeat') }, uProgress: { value: 0 }, uAlpha: { value: 1 } }, vertexShader: S.T3_vs, fragmentShader: S.T3_fs, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false });
  const mesh = new THREE.Points(g, m); mesh.renderOrder = 1000; mesh.matrixAutoUpdate = false; mesh.frustumCulled = false; scene.add(mesh);
  return { mesh };
}

function snow(scene, renderer) {
  const count = 1200, s = M.texSizeParticles(count);
  const n = new Float32Array(s * s * 4);
  for (let o = 0; o < count; o++) { n[o * 4] = Math.random() * 50 - 25; n[o * 4 + 1] = Math.random() * 20 - 10; n[o * 4 + 2] = Math.random() * 50 - 25; n[o * 4 + 3] = Math.random(); }
  const r = new THREE.DataTexture(n, s, s, THREE.RGBAFormat, THREE.FloatType); r.needsUpdate = true;
  const a = new THREE.DataTexture(new Float32Array(s * s * 4), s, s, THREE.RGBAFormat, THREE.FloatType); a.needsUpdate = true;
  const material = mat({ uniforms: { tTexture1: { value: null }, tTexture2: { value: a }, uCount: { value: count }, uMousePos: { value: new THREE.Vector3() }, uAlpha: { value: 0 } }, vertexShader: S.B3_vs, fragmentShader: S.B3_fs, depthWrite: false, transparent: true });
  const sim = mat({ uniforms: { tTexture1: { value: null }, tTexture2: { value: null }, tVel: { value: null }, uViewMatrix: { value: new THREE.Matrix4() }, uModelMatrix: { value: new THREE.Matrix4() }, uProjMatrix: { value: new THREE.Matrix4() } }, vertexShader: S.B3_vs2, fragmentShader: S.B3_fs2 });
  const mesh = new GPUParticles({ count, geometry: new THREE.PlaneGeometry(0.075, 0.15), material }, { textures: 2, initialTextures: [r, a], material: sim, renderer });
  mesh.renderOrder = 5; mesh.updateMatrixWorld(); mesh.matrixAutoUpdate = false;
  scene.add(mesh);
  scene.beforeRenderCbs.push(() => mesh.compute(scene.camera));
  return { mesh };
}

class Plexus {
  constructor(scene, parent) {
    this.scene = scene; this.parent = parent; this.closest = []; this.lastMousePosition = new THREE.Vector3();
    this.maxPlexusPoints = 5; this.maxPlexusConnections = 2; this.animateLineInTime = 0.1; this.animateLineOutTime = 0.06; this.isPlexusTransitioning = false;
    const e = new THREE.BufferGeometry();
    e.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.maxPlexusPoints * this.maxPlexusConnections * 2 * 3), 3));
    const t = new THREE.LineBasicMaterial({ color: '#ffffff', opacity: 0.25, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending });
    this.lineMesh = new THREE.LineSegments(e, t); this.lineMesh.frustumCulled = false; this.lineMesh.visible = false; this.lineMesh.renderOrder = 999; scene.add(this.lineMesh);
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.maxPlexusPoints * 3), 3));
    pg.setAttribute('progress', new THREE.BufferAttribute(new Float32Array(this.maxPlexusPoints), 1));
    this.points = new THREE.Points(pg, mat({ uniforms: { uColor: { value: col('#ffffff') }, uSize: { value: 200 } }, vertexShader: S.P3_vs, fragmentShader: S.P3_fs, depthWrite: false, depthTest: false, transparent: true, blending: THREE.AdditiveBlending }));
    this.points.frustumCulled = false; this.points.renderOrder = 1000; scene.add(this.points);
    const mk = (side) => { const p = new THREE.PlaneGeometry(); p.scale(0.77777, 1, 1); p.translate(side * (0.5 - 0.1), 0, 0); p.setAttribute('side', new THREE.BufferAttribute(new Int32Array([side, side, side, side]), 1)); p.attributes.side.gpuType = THREE.IntType; return p; };
    const a = mk(-1), b = mk(1);
    const ng = new THREE.InstancedBufferGeometry();
    const merged = mergeTwo(a, b);
    for (const k in merged.attributes) ng.setAttribute(k, merged.attributes[k]);
    ng.setIndex(merged.index);
    ng.setAttribute('progress', new THREE.InstancedBufferAttribute(new Float32Array(this.maxPlexusPoints), 1));
    const nums = new THREE.InstancedBufferAttribute(new Int32Array(this.maxPlexusPoints * 2), 2); nums.gpuType = THREE.IntType;
    ng.setAttribute('nums', nums);
    this.numbers = new THREE.InstancedMesh(ng, mat({ uniforms: { tNums: { value: tex('numbers-datatexture.ktx2', 'data') }, uColor: { value: col('#ffffff') }, uSize: { value: 1 } }, vertexShader: S.D3_vs, fragmentShader: S.D3_fs, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }), this.maxPlexusPoints);
    this.numbers.frustumCulled = false; this.numbers.renderOrder = 1001; scene.add(this.numbers);
    this._d = new THREE.Object3D(); this._v1 = new THREE.Vector3(); this._v2 = new THREE.Vector3();
  }
  _removeConnections(e) {
    e.__c.forEach(t => { t.__c = t.__c.filter(s => s !== e); }); e.__c = [];
    this.closest.forEach(t => { t.__c = t.__c.filter(s => this.closest.includes(s)); });
    if (this.closest.length < 2) return;
    for (const s of this.closest) {
      if (s.__c.length === 0) {
        const n = this.closest.filter(r => r !== s);
        n.forEach(r => { r.__dp = r.position.distanceTo(s.position); }); n.sort((r, a) => r.__dp - a.__dp);
        s.__c.push(n[0]); n[0].__c.push(s);
        tween(s.__anim, 'value', { to: 1, ease: 'none', duration: this.animateLineInTime });
      }
    }
  }
  _makeConnections(e) {
    this._removeConnections(e);
    const t = this.closest.filter(n => n !== e);
    t.forEach(n => { n.__dp = n.position.distanceTo(e.position); }); t.sort((n, r) => n.__dp - r.__dp);
    for (let s = 0; s < t.length && e.__c.length < this.maxPlexusConnections; s++) {
      const n = t[s];
      if (n.__c.length < this.maxPlexusConnections && !n.__c.includes(e) && !e.__c.includes(n)) { e.__c.push(n); n.__c.push(e); }
    }
    if (e.__c.length === 0 && t.length > 0) { e.__c.push(t[0]); t[0].__c.push(e); }
  }
  update() {
    const Ih = this._v1, Ya = this._v2, cam = this.parent.scene.camera;
    Ih.copy(cam.position).sub(this.parent.mousePosition).normalize(); Ya.copy(this.parent.mousePosition).addScaledVector(Ih, 1);
    const moved = this.lastMousePosition.distanceTo(Ya) > 0.05; if (moved) this.lastMousePosition.copy(Ya);
    let n = this.parent.objects.map(u => { u.__d = u.position.distanceToSquared(Ya); u.__real = false; u.__c = u.__c || []; if (!u.__anim) u.__anim = { value: 0 }; return u; });
    n.sort((u, f) => u.__d - f.__d); n = n.filter(u => u.displacement > 0.1).slice(0, this.maxPlexusPoints);
    const real = u => { if (!u.__real) { u.__real = true; u.__d = Math.sqrt(u.__d); } };
    n.forEach(real); this.closest.forEach(real); n = n.filter(u => u.__d < 2); this.closest.sort((u, f) => u.__d - f.__d);
    if (!this.isPlexusTransitioning && moved) for (let u = this.closest.length - 1; u > -1; u--) {
      const f = this.closest[u];
      if (!n.includes(f)) { this.isPlexusTransitioning = true; tween(f.__anim, 'value', { to: 0, ease: 'none', duration: this.animateLineOutTime, onComplete: () => { const i = this.closest.indexOf(f); if (i >= 0) this.closest.splice(i, 1); this._removeConnections(f); this.isPlexusTransitioning = false; } }); break; }
    }
    if (!this.isPlexusTransitioning && this.closest.length < this.maxPlexusPoints) for (const f of n) {
      if (!this.closest.includes(f)) { this.isPlexusTransitioning = true; this.closest.push(f); this._makeConnections(f); tween(f.__anim, 'value', { to: 1, ease: 'none', duration: this.animateLineInTime, onComplete: () => { this.isPlexusTransitioning = false; } }); break; }
    }
    this.closest.forEach(u => { u.__ui = Ih.copy(u.position).addScaledVector(Ya.copy(u.centroid).normalize(), 0.2).toArray(); });
    const a = [], o = [];
    for (const f of this.closest) for (const A of f.__c) {
      if ((o[f._pi] && o[f._pi].includes(A._pi)) || (o[A._pi] && o[A._pi].includes(f._pi))) continue;
      (o[f._pi] = o[f._pi] || []).push(A._pi); (o[A._pi] = o[A._pi] || []).push(f._pi);
      if (!A.__ui) continue;
      const m = f.__anim.value >= A.__anim.value ? f : A, g = m === f ? A : f;
      const x = m.__ui, v = Ih.fromArray(x).lerp(Ya.fromArray(g.__ui), g.__anim.value).toArray();
      a.push(...x, ...v);
    }
    const L = this.maxPlexusPoints * this.maxPlexusConnections * 2 * 3;
    const hasLines = a.length > 0;
    while (a.length < L) a.push(0, 0, 0, 0, 0, 0);
    this.lineMesh.geometry.attributes.position.array.set(a.slice(0, L)); this.lineMesh.geometry.attributes.position.needsUpdate = true; this.lineMesh.visible = hasLines;
    const pa = this.points.geometry.attributes;
    for (let s = 0; s < this.maxPlexusPoints; s++) {
      const c = this.closest[s];
      if (c && c.__ui) { pa.position.array.set(c.__ui, s * 3); pa.progress.array[s] = c.__anim.value; } else { pa.position.array.set([0, 0, 0], s * 3); pa.progress.array[s] = 0; }
    }
    pa.position.needsUpdate = true; pa.progress.needsUpdate = true;
    const nm = this.numbers, na = nm.geometry.attributes;
    nm.count = this.closest.length;
    for (let t = 0; t < this.closest.length; t++) {
      const e = this.closest[t];
      if (e && e.__ui) {
        this._d.position.fromArray(e.__ui); na.progress.array[t] = e.__anim.value;
        let s = `${Math.floor(e.centroid.distanceTo(e.position) * 50)}`.slice(-2); if (s.length < 2) s = `0${s}`;
        na.nums.array[t * 2] = +s[0]; na.nums.array[t * 2 + 1] = +s[1];
      } else { this._d.position.set(0, 0, 0); na.progress.array[t] = 0; na.nums.array[t * 2] = 0; na.nums.array[t * 2 + 1] = 0; }
      this._d.updateMatrix(); nm.setMatrixAt(t, this._d.matrix);
    }
    nm.material.uniforms.uSize.value = Math.min(0.1, 0.08 / (Screen.h / 1300));
    na.progress.needsUpdate = true; na.nums.needsUpdate = true; nm.instanceMatrix.needsUpdate = true;
  }
}

function mergeTwo(a, b) {
  const g = new THREE.BufferGeometry(), na = a.attributes.position.count;
  for (const k in a.attributes) {
    const A = a.attributes[k], B = b.attributes[k];
    const arr = new A.array.constructor(A.array.length + B.array.length); arr.set(A.array); arr.set(B.array, A.array.length);
    const at = new THREE.BufferAttribute(arr, A.itemSize); if (A.gpuType) at.gpuType = A.gpuType; g.setAttribute(k, at);
  }
  const ia = a.index.array, ib = b.index.array, idx = new Uint16Array(ia.length + ib.length);
  idx.set(ia); for (let i = 0; i < ib.length; i++) idx[ia.length + i] = ib[i] + na;
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}

async function igloo(scene) {
  const g = await geo('igloo.drc');
  const bid = g.attributes.batchId, centr = g.attributes.centr, rand = g.attributes.rand, pos = g.attributes.position;
  const pieces = new Map();
  for (let i = 0; i < pos.count; i++) {
    const id = bid.array[i];
    if (!pieces.has(id)) pieces.set(id, { c: new THREE.Vector3(centr.array[i * 3], centr.array[i * 3 + 1], centr.array[i * 3 + 2]), r: new THREE.Vector3(rand.array[i * 3], rand.array[i * 3 + 1], rand.array[i * 3 + 2]) });
    const p = pieces.get(id);
    pos.array[i * 3] -= p.c.x; pos.array[i * 3 + 1] -= p.c.y; pos.array[i * 3 + 2] -= p.c.z;
  }
  const ids = [...pieces.keys()].sort((a, b) => a - b);
  const remap = new Map(ids.map((id, i) => [id, i]));
  const bf = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) bf[i] = remap.get(bid.array[i]);
  g.setAttribute('batchId', new THREE.BufferAttribute(bf, 1));
  g.deleteAttribute('centr'); g.deleteAttribute('rand');
  const count = ids.length;
  let ns = Math.ceil(Math.sqrt(count) / 4) * 4; ns = Math.max(ns, 4);
  const optionsTexture = new THREE.DataTexture(new Float32Array(ns * ns * 4), ns, ns, THREE.RGBAFormat, THREE.FloatType);
  let bs = Math.ceil(Math.sqrt(count * 4) / 4) * 4; bs = Math.max(bs, 4);
  const batchingTexture = new THREE.DataTexture(new Float32Array(bs * bs * 4), bs, bs, THREE.RGBAFormat, THREE.FloatType);
  const m = mat({ uniforms: { tMap: { value: tex('igloo/igloo_color.ktx2', 'srgb') }, tMapExploded: { value: tex('igloo/igloo_exploded_color.ktx2', 'srgb') }, tTriangles: { value: tex('igloo/triangles_tiling.ktx2', 'srgb-repeat') }, tNoise: { value: tex('perlin-datatexture.ktx2', 'srgb-repeat') }, tOptions: { value: optionsTexture }, batchingTexture: { value: batchingTexture }, uProgress: { value: 0 }, uIntroGlow: { value: 1 }, uIntroMaterialize: { value: 0 } }, vertexShader: S.U3_vs, fragmentShader: S.U3_fs });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  const objects = ids.map((id, i) => { const p = pieces.get(id); const o = new THREE.Object3D(); Object.assign(o, { targetDisplacement1: 0, targetDisplacement2: 0, targetBounce1: 0, targetBounce2: 0, displacement: 0, scrollDisplacement1: 0, scrollDisplacement2: 0, bounce: 0, centroid: p.c.clone(), rand: p.r.clone(), _pi: i }); o.position.copy(p.c); return o; });
  const self = { mesh, objects, scene, mousePosition: new THREE.Vector3(), mouseVelocity: 0, introDisplacementModulator: { value: 0 } };
  self.plexus = new Plexus(scene, self);
  scene.add(mesh);
  const Ls = new THREE.Vector3(), cp = new THREE.Quaternion(), ax = new THREE.Vector3();
  scene.beforeRenderCbs.push(() => {
    PlaneInteraction.setCamera(scene.camera); PlaneInteraction.setPlaneFromCameraTargetAndDistance(19.25);
    const e = PlaneInteraction.getPointPositionOnPlane(Input.position11);
    Ls.copy(e); self.mousePosition.lerp(e, M.lerpCoefFPS(0.05));
    const t = M.fit(scene.progress, 0, scene.initialScrollAutocenter, 0, 1), s = M.ease(M.fit(scene.progress, 0, 0.4, 1, 0), 'sine.in'), n = scene._needsReset ? 1 : 0.075;
    const od = optionsTexture.image.data, bd = batchingTexture.image.data;
    objects.forEach((a, o) => {
      let l = 0.4;
      l *= Math.sin(-Time.time * 2 + a.centroid.x) * 0.5 + 0.5; l *= Math.cos(-Time.time) * 0.5 + 0.5; l *= M.mix(0.5, 2, a.rand.z); l *= 0.5; l *= self.introDisplacementModulator.value;
      const c = Math.sin(Time.time + a.rand.x * 12.342) * a.rand.y;
      const h = M.fit(M.smoothstep(1, 3, Ls.copy(a.centroid).sub(self.mousePosition).length()), 0, 1, 0.5 + 0.3 * c, 0);
      l = Math.max(l, h * t);
      a.targetBounce1 = l; a.targetBounce2 = M.lerpFPS(a.targetBounce2, a.targetBounce1, 0.05); a.bounce = M.lerpFPS(a.bounce, a.targetBounce2, 0.05);
      l *= M.smoothstep(0.45, 0.7, a.centroid.y); l = Math.max(0, l);
      a.targetDisplacement1 = l; a.targetDisplacement2 = M.lerpFPS(a.targetDisplacement2, a.targetDisplacement1, 0.06); a.displacement = M.lerpFPS(a.displacement, a.targetDisplacement2, 0.06);
      od[o * 4] = a.displacement; od[o * 4 + 1] = a.bounce;
      a.position.copy(a.centroid).addScaledVector(a.centroid, a.displacement);
      const u = M.smoothstep(0.3, 1, a.centroid.y), f = M.fit(a.rand.x, 0.4, 1, 0, 1) * 2, p = s * u * f;
      a.scrollDisplacement1 = M.lerp(a.scrollDisplacement1, p, n); a.scrollDisplacement2 = M.lerpFPS(a.scrollDisplacement2, a.scrollDisplacement1, n);
      a.position.addScaledVector(a.centroid, a.scrollDisplacement2);
      const A = a.scrollDisplacement2 * a.rand.x * -1.5, mm = a.scrollDisplacement2 * a.rand.y * -1.5, gg = a.scrollDisplacement2 * a.rand.z * -1.5;
      a.quaternion.identity();
      a.quaternion.multiply(cp.setFromAxisAngle(ax.set(0, 1, 0), Math.cos(a.displacement * 2 + a.rand.z * 30) * a.displacement * 0.5 + A));
      a.quaternion.multiply(cp.setFromAxisAngle(ax.set(0, 0, 1), Math.cos(a.displacement * 2 + a.rand.x * 30) * a.displacement * 0.5 + mm));
      a.quaternion.multiply(cp.setFromAxisAngle(ax.set(1, 0, 0), Math.cos(a.displacement * 2 + a.rand.y * 30) * a.displacement * 0.5 + gg));
      a.updateMatrix(); a.matrix.toArray(bd, o * 16);
    });
    optionsTexture.needsUpdate = true; batchingTexture.needsUpdate = true;
    if (self.introDisplacementModulator.value === 1) self.plexus.update();
  });
  return self;
}

export class IglooScene extends SceneBase {
  constructor(renderer) {
    super('perspective');
    this.renderer = renderer;
    this.progress = 0; this.height = 2.35; this.isSceneVisible = false;
    this.introPosition = new THREE.Vector3(); this.introTarget = new THREE.Vector3(); this.introWeight = { value: 0 };
    this.timelinePosition = new THREE.Vector3(); this.timelineTarget = new THREE.Vector3();
    this._needsReset = false; this.initialScrollAutocenter = 0.495; this.finalScrollAutocenter = 0.495;
    this.lut = tex('igloo/igloo_scene.ktx2', 'luttetrahedral');
    this.postUniforms = { uGradientAlpha: { value: 0 } };
    this.ready = this.init();
  }
  setVisible(v) { if (v && !this.isSceneVisible) this._needsReset = true; this.isSceneVisible = v; }
  async init() {
    const c = this.camera;
    c.fov = 30; c.updateProjectionMatrix(); c.basePosition.set(-14, 4, 14); c.baseTarget.set(0, 1, 0); c.displacement.position.set(0.07, 0.025); c.shake.setScalar(0.01); c.shakeSpeed.setScalar(0.5);
    this.createTimeline();
    this.sky = sky(this); this.smoke = smoke(this); this.snow = snow(this, this.renderer);
    [this.mountains, this.igloobase, this.cage, this.outline, this.igloo, this.terrain, this.patches, this.introparticles] = await Promise.all([mountains(this), iglooBase(this), cage(this), outline(this), igloo(this), terrain(this), patches(this), introParticles(this)]);
    this.createIntroTimeline();
    this.beforeRenderCbs.push(() => this.update());
    await this.lut._loaded;
  }
  createTimeline() {
    this.timelinePosition.set(-13.25, 2.5, 13.25); this.timelineTarget.set(0, 1, 0);
    const tl = this.timeline = new Timeline();
    tl.fromTo(this.timelinePosition, 'y', 2.5 + 9, 2.5, 14, 0, 'power2.out');
    tl.fromTo(this.timelineTarget, 'y', 1 + 14, 1, 14, 0, 'power2.out');
    tl.fromTo(this.timelinePosition, 'x', -13.25, -15.25, 14, 7, 'power1.inOut');
    tl.fromTo(this.timelinePosition, 'z', 13.25, 23.25, 14, 7, 'power1.inOut');
    tl.progress(0);
  }
  createIntroTimeline() {
    const tl = this.introTL = registerTimeline(new Timeline());
    const U = o => o.mesh.material.uniforms, U1 = o => o.mesh1.material.uniforms;
    tl.fromTo(this.camera, 'touchAmount', 0, 1, 5, 2, 'power1.out');
    tl.fromTo(U(this.outline).uIntroMaterialize, 'value', 0, 1, 2.5, 0, 'power3.inOut');
    tl.fromTo(U(this.outline).uAlpha, 'value', 1, 0, 3, 2, 'inOut4');
    tl.fromTo(U(this.cage).uProgress, 'value', 0, 1, 4, 0, 'sine.inOut');
    tl.fromTo(U(this.cage).uAlpha, 'value', 0, 0.4, 0.1, 0, 'power2.inOut');
    tl.fromTo(U(this.cage).uAlpha, 'value', 0.4, 0, 3, 2.1, 'power2.inOut');
    tl.set(this.cage.mesh, 'visible', true, 0); tl.set(this.cage.mesh, 'visible', false, 5.1);
    tl.fromTo(U(this.igloo).uIntroMaterialize, 'value', 0, 1, 2.25, 1.1, 'igloo_ease_1');
    tl.set(this.igloo.mesh, 'visible', false, 0); tl.set(this.igloo.mesh, 'visible', true, 1.1);
    tl.fromTo(this.igloo.introDisplacementModulator, 'value', 0, 1, 2, 2, 'linear');
    for (const u of [U(this.igloobase), U1(this.terrain), U1(this.patches)]) { tl.set(u.uAlpha, 'value', 0, 0); tl.set(u.uAlpha, 'value', 1, 2.1); }
    tl.fromTo(U1(this.mountains).uAlpha, 'value', 0, 1, 3, 0.7, 'power1.out');
    for (const u of [U(this.igloobase), U1(this.mountains), U1(this.terrain), U1(this.patches)]) {
      tl.fromTo(u.uProgress, 'value', 0, 1, 7.5, 0.7, 'inOut1');
      tl.fromTo(u.uProgress2, 'value', 0, 1, 7.5, 0.7, 'inOut3');
    }
    tl.fromTo(U(this.introparticles).uProgress, 'value', 0, 1, 4, 0.5, 'sine.out');
    tl.fromTo(U(this.introparticles).uAlpha, 'value', 1, 0, 2, 1.75, 'linear');
    tl.set(this.introparticles.mesh, 'visible', true, 0); tl.set(this.introparticles.mesh, 'visible', false, 3.75);
    tl.fromTo(U1(this.smoke).uAlpha, 'value', 0, 1, 3, 2, 'power2.inOut');
    tl.fromTo(U(this.snow).uAlpha, 'value', 0, 1, 4, 2, 'power2.inOut');
    tl.fromTo(U(this.sky).uProgress, 'value', 0, 1, 3, 1.5, 'power2.inOut');
    tl.fromTo(U(this.igloo).uProgress, 'value', 0, 1, 1, 1, 'power2.inOut');
    this.bloomIntensity = { value: 1 };
    tl.fromTo(this.bloomIntensity, 'value', 1.5, 1, 2, 2.5, 'sine.inOut');
    tl.fromTo(this.postUniforms.uGradientAlpha, 'value', 0, 1, 4, 1, 'sine.inOut');
    tl.call(() => { this.onShowUI && this.onShowUI(); }, 4.5);
    tl.fromTo(this.introWeight, 'value', 0, 1, 5.5, 2, 'inOut1');
    tl.seek(0);
  }
  playIntro(controller) {
    const I = 1 / (this.height + 1), P = (this.initialScrollAutocenter - I) * (this.height + 1);
    controller.centerScroll(P, 0);
    this.introPosition.set(-14, 21, 14); this.introTarget.set(0, 0.5, 0);
    this.introTL.play(0);
  }
  update() {
    this.timeline.progress(this.progress);
    this.camera.basePosition.lerpVectors(this.introPosition, this.timelinePosition, this.introWeight.value);
    this.camera.baseTarget.lerpVectors(this.introTarget, this.timelineTarget, this.introWeight.value);
    this.onProgress && this.onProgress(this.progress, this._needsReset);
    this._needsReset = false;
  }
  resize() { this.camera.zoom = Math.min(1, Screen.aspectRatio * 1.25); this.camera.updateProjectionMatrix(); }
}
