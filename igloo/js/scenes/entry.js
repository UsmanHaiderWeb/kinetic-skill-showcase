import { THREE, M, Time, Input, Screen, SceneBase, mat, tex, geo, Timeline } from '../core.js';
import { fsQuad, renderQuad } from '../particles.js';
import * as S from '../glsl/entry_raw.js';

const C1 = () => new THREE.Color('#6a6f7d'), C2 = () => new THREE.Color('#e1e6f1');
const ADD = THREE.AdditiveBlending;

function fixed(mesh) { mesh.updateMatrixWorld(true); mesh.matrixAutoUpdate = false; return mesh; }

function roomRing(scene) {
  const g = new THREE.PlaneGeometry(1, 1); g.rotateX(Math.PI * 0.5); g.translate(0, 1.5, 0);
  const mesh = new THREE.Mesh(g, mat({ vertexShader: S.oF_vs, fragmentShader: S.oF_fs, transparent: true, blending: ADD }));
  mesh.position.y = -10.26; mesh.scale.setScalar(0.57); mesh.renderOrder = 3; scene.add(mesh);
  return { mesh };
}

function ringForcefield(scene) {
  const g = new THREE.PlaneGeometry(1, 1);
  const m = mat({ uniforms: { tTriangles: { value: tex('igloo/triangles_tiling.ktx2', 'srgb-repeat') }, tNoise: { value: tex('clouds_noise.ktx2', 'srgb-repeat') }, uAlpha: { value: 1 }, uColor1: { value: C1() }, uColor2: { value: C2() } }, vertexShader: S.bF_vs, fragmentShader: S.bF_fs, transparent: true, blending: ADD, depthTest: false, depthWrite: false });
  const o = {}; let r = 1.5;
  for (let a = 0; a < 3; a++) { const ms = new THREE.Mesh(g, m); ms.rotation.x = -Math.PI * 0.5; ms.position.y = -r; ms.scale.setScalar(0.65); ms.renderOrder = 3 - a; fixed(ms); scene.add(ms); o[`mesh${a}`] = ms; r += 2.5; }
  return o;
}

async function rings(scene) {
  const defs = [{ name: 'shattered_ring2', geometry: await geo('shattered_ring2.drc') }, { name: 'shattered_ring', geometry: await geo('shattered_ring.drc') }];
  const o = { meshes: [] }; let n = 1.65;
  for (let r = 0; r < 3; r++) {
    const d = defs[r % 2];
    const m = mat({ uniforms: { tMap: { value: tex(`${d.name}_color.ktx2`, 'srgb-repeat') }, tGlow: { value: tex(`${d.name}_ao.ktx2`, 'srgb-repeat') }, uAlpha: { value: 1 }, uColor1: { value: C1() }, uColor2: { value: C2() } }, vertexShader: S.lF_vs, fragmentShader: S.lF_fs });
    const ms = new THREE.Mesh(d.geometry, m); ms.position.y = -n; ms.rotation.x = -Math.PI * 0.5; ms.renderOrder = 3; scene.add(ms);
    o[`mesh${r}`] = ms; o.meshes.push(ms); n += 2.5;
  }
  o.update = () => { const e = scene.timelineAdditional.upRotation * 0.4; o.meshes.forEach(t => { t.rotation.z = e; }); };
  return o;
}

async function floor(scene) {
  const g = await geo('floor.drc');
  const m = mat({ uniforms: { tMap: { value: tex('floor_color.ktx2', 'srgb') }, tPerlin: { value: tex('perlin-datatexture.ktx2', 'colordata-repeat') }, tWind: { value: tex('wind_noise.ktx2', 'linear-repeat') }, uAlpha: { value: 0 }, uColor1: { value: C1() }, uColor2: { value: C2() }, uRotationTime: { value: 0 } }, vertexShader: S.hF_vs, fragmentShader: S.hF_fs, transparent: true });
  const mesh = new THREE.Mesh(g, m); mesh.position.y = -10.19; mesh.scale.setScalar(0.73); mesh.rotation.y = Math.PI; mesh.renderOrder = 3; fixed(mesh); scene.add(mesh);
  scene.beforeRenderCbs.push(() => { m.uniforms.uRotationTime.value = Time.time * 0.5; });
  return { mesh };
}

function forceField(scene) {
  const g = new THREE.CylinderGeometry(1, 1, 3, 64, 6, true); g.translate(0, 1.5, 0);
  const mesh = new THREE.Mesh(g, mat({ uniforms: { uAlpha: { value: 0 }, uHeight: { value: 3 }, tTriangles: { value: tex('igloo/triangles_tiling.ktx2', 'srgb-repeat') } }, vertexShader: S.uF_vs, fragmentShader: S.uF_fs, side: THREE.DoubleSide, transparent: true, blending: ADD }));
  mesh.position.y = -10.13; mesh.scale.setScalar(0.28); mesh.renderOrder = 15; fixed(mesh); scene.add(mesh);
  return { mesh };
}

function lightRoom(scene) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 32), mat({ uniforms: { uAlpha: { value: 1 }, uColor1: { value: C1() }, uColor2: { value: C2() }, tPerlin: { value: tex('perlin-datatexture.ktx2', 'colordata-repeat') }, tDotPattern: { value: tex('cubes/dot_pattern.ktx2', 'srgb-repeat') } }, vertexShader: S.dF_vs, fragmentShader: S.dF_fs, side: THREE.BackSide }));
  mesh.renderOrder = 2; mesh.position.y = -12.15; fixed(mesh); scene.add(mesh);
  return { mesh };
}

async function textCylinder(scene) {
  const g = await geo('blurrytext_cylinder.drc');
  const atlas = tex('cubes/blurrytext_atlas.ktx2', 'srgb-repeat');
  const t = mat({ uniforms: { uAlpha: { value: 0 }, tMap: { value: atlas } }, vertexShader: S.fF_vs, fragmentShader: S.fF_fs, transparent: true, blending: ADD });
  const mesh = new THREE.Mesh(g, t); mesh.position.y = -10.33; mesh.scale.setScalar(1.75); mesh.renderOrder = 1; scene.add(mesh);
  const mesh2 = new THREE.Mesh(g, t); mesh2.position.y = -10.33; mesh2.scale.setScalar(3.5); mesh2.rotation.y = 3.14159 * 0.5; mesh2.renderOrder = 0; scene.add(mesh2);
  const s = mat({ uniforms: { uAlpha: { value: 1 }, tMap: { value: atlas } }, vertexShader: S.fF_vs2, fragmentShader: S.fF_fs2, transparent: true, blending: ADD });
  const mesh3 = new THREE.Mesh(g, s); mesh3.position.y = -9.5; mesh3.scale.set(2, 9, 2); mesh3.rotation.y = 3.14159; mesh3.renderOrder = 0; scene.add(mesh3);
  const mesh4 = new THREE.Mesh(g, s); mesh4.position.y = -9.5; mesh4.scale.set(3.3, 8, 3.3); mesh4.renderOrder = -1; scene.add(mesh4);
  return { mesh, mesh2, mesh3, mesh4, update() { const e = scene.timelineAdditional.upRotation * 0.65; mesh4.rotation.y = e; mesh3.rotation.y = e + 2; } };
}

async function ringSet(scene, file, vs, fs, opts, startY, key) {
  const g = await geo(file);
  const m = mat({ uniforms: { tWind: { value: tex('wind_noise.ktx2', 'linear-repeat') } }, vertexShader: vs, fragmentShader: fs, transparent: true, ...opts });
  const o = { meshes: [] }; let r = startY;
  for (let a = 0; a < 3; a++) { const ms = new THREE.Mesh(g, m); ms.position.y = -r; ms.initialRotation = a * 3.14 * 2 * 0.25; ms.renderOrder = 3 - a; scene.add(ms); o[`mesh${a}`] = ms; o.meshes.push(ms); r += 2.5; }
  o.update = () => { const e = scene.timelineAdditional.upRotation * 0.5; o.meshes.forEach(t => { t.rotation.y = t.initialRotation + e; }); };
  return o;
}

function tunnel(scene) {
  const g = new THREE.CylinderGeometry(1.3, 1.3, 9, 64, 32, true); g.translate(0, -4.5, 0); g.scale(-1, 1, 1);
  const mesh = new THREE.Mesh(g, mat({ uniforms: { tWind: { value: tex('wind_noise.ktx2', 'linear-repeat') } }, vertexShader: S.SF_vs, fragmentShader: S.SF_fs, transparent: true, blending: ADD }));
  mesh.renderOrder = 1; mesh.position.y = 1; mesh.visible = false; scene.add(mesh);
  return { mesh, update() { mesh.rotation.y = scene.timelineAdditional.upRotation * 0.65; } };
}

async function smokeMesh(scene, file, vs, fs, y, scale, ro, alpha) {
  const g = await geo(file);
  const u = { tWind: { value: tex('wind_noise.ktx2', 'linear-repeat') } }; if (alpha !== undefined) u.uAlpha = { value: alpha };
  const mesh = new THREE.Mesh(g, mat({ uniforms: u, vertexShader: vs, fragmentShader: fs, transparent: true, blending: ADD }));
  mesh.position.y = y; mesh.scale.set(...scale); mesh.renderOrder = ro; fixed(mesh); scene.add(mesh);
  return { mesh };
}

function boxPoints(scene, { count, scale, vs, fs, y, ro, depthTest = true }) {
  const p = [], r = [];
  for (let i = 0; i < count; i++) { p.push(Math.random() * scale[0] - scale[0] * 0.5, Math.random() * scale[1] - scale[1] * 0.5, Math.random() * scale[2] - scale[2] * 0.5); r.push(Math.random(), Math.random(), Math.random()); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('random', new THREE.Float32BufferAttribute(r, 3));
  const opts = { uniforms: { uAlpha: { value: 1 } }, vertexShader: vs, fragmentShader: fs, transparent: true, blending: ADD };
  if (!depthTest) { opts.depthTest = false; opts.depthWrite = false; }
  const mesh = new THREE.Points(g, mat(opts));
  mesh.position.y = y; mesh.renderOrder = ro; mesh.frustumCulled = false; fixed(mesh); scene.add(mesh);
  return { mesh };
}

function sdfVolume(kind, N = 48) {
  const sph = (x, y, z, cx, cy, cz, r) => Math.hypot(x - cx, y - cy, z - cz) - r;
  const smin = (a, b, k) => { const h = M.clamp(0.5 + 0.5 * (b - a) / k); return M.mix(b, a, h) - k * h * (1 - h); };
  const box = (x, y, z, cx, cy, cz, bx, by, bz) => { const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by, qz = Math.abs(z - cz) - bz; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, Math.max(qy, qz)), 0); };
  const f = kind === 0
    ? (x, y, z) => smin(smin(sph(x, y, z, 0.5, 0.3, 0.5, 0.2), sph(x, y, z, 0.5, 0.58, 0.5, 0.15), 0.05), smin(sph(x, y, z, 0.5, 0.8, 0.5, 0.11), sph(x, y, z, 0.5, 0.8, 0.63, 0.025), 0.02), 0.04)
    : kind === 1
      ? (x, y, z) => { const q = Math.hypot(x - 0.5, z - 0.5) - 0.24; return Math.hypot(q, (y - 0.5) * 0.9) - 0.09; }
      : (x, y, z) => Math.min(box(x, y, z, 0.32, 0.5, 0.5, 0.07, 0.32, 0.08), box(x, y, z, 0.68, 0.5, 0.5, 0.07, 0.32, 0.08), box(x, y, z, 0.5, 0.5, 0.5, 0.2, 0.06, 0.08)) - 0.02;
  const data = new Uint8Array(N * N * N * 4), e = 1 / N;
  let i = 0;
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const px = (x + 0.5) / N, py = (y + 0.5) / N, pz = (z + 0.5) / N;
    const d = f(px, py, pz);
    let gx = f(px + e, py, pz) - f(px - e, py, pz), gy = f(px, py + e, pz) - f(px, py - e, pz), gz = f(px, py, pz + e) - f(px, py, pz - e);
    const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
    data[i++] = Math.round((gx * 0.5 + 0.5) * 255); data[i++] = Math.round((gy * 0.5 + 0.5) * 255); data[i++] = Math.round((gz * 0.5 + 0.5) * 255); data[i++] = Math.round(M.clamp(d / 4 + 0.5) * 255);
  }
  const t = new THREE.Data3DTexture(data, N, N, N); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}

function volumeParticles(scene, renderer) {
  const count = 150000, cubeSize = 0.65, size = M.texSizeParticles(count);
  const s = new Float32Array(size * size * 4);
  for (let l = 0; l < count; l++) { s[l * 4] = M.fit(Math.random(), 0, 1, -cubeSize * 0.5, cubeSize * 0.5); s[l * 4 + 1] = M.fit(Math.random(), 0, 1, -cubeSize * 0.5, cubeSize * 0.5); s[l * 4 + 2] = M.fit(Math.random(), 0, 1, -cubeSize * 0.5, cubeSize * 0.5); s[l * 4 + 3] = Math.random(); }
  const dt = d => { const t = new THREE.DataTexture(d, size, size, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; };
  const n = dt(s), r = dt(new Float32Array(size * size * 4)), orig = dt(s.slice());
  const volumes = [sdfVolume(0), sdfVolume(1), sdfVolume(2)];
  const light = new THREE.Vector3(-0.75, 1, -0.1);
  const velTex = new THREE.DataTexture(new Float32Array(4), 1, 1, THREE.RGBAFormat, THREE.FloatType); velTex.needsUpdate = true;
  const material = mat({ uniforms: { tTexture1: { value: null }, tTexture2: { value: null }, uColorInitial: { value: new THREE.Color('#b5d5ff') }, uColorLight: { value: new THREE.Color('#bdc6d4') }, uColorDark: { value: new THREE.Color('#222b42') }, uColorFast: { value: new THREE.Color('#d7ebfa') }, uSize: { value: 10 }, uLightPos: { value: light }, uVisible: { value: 0 }, uAlpha: { value: 1 }, uInitialGlow: { value: 0 } }, vertexShader: S.wF_vs, fragmentShader: S.wF_fs, depthTest: true, depthWrite: true, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  const sim = mat({ uniforms: { tTexture1: { value: null }, tTexture2: { value: null }, tOrig: { value: orig }, tVel: { value: velTex }, uViewMatrix: { value: new THREE.Matrix4() }, uModelMatrix: { value: new THREE.Matrix4() }, uProjMatrix: { value: new THREE.Matrix4() }, uRotation: { value: 0 }, uCubeSize: { value: cubeSize }, tVolume: { value: volumes[0] }, uVolumeScale: { value: 1.2 }, uLightPos: { value: light }, uInteractForce: { value: 1 }, uAdditionalNoise: { value: 0 }, uShowNoise: { value: 0 } }, vertexShader: S.wF_vs2, fragmentShader: S.wF_fs2 });
  const g = new THREE.BufferGeometry();
  const rand = new Float32Array(count * 4), texuv = new Float32Array(count * 2), o = 0.5 / size;
  for (let c = 0; c < count; c++) { for (let j = 0; j < 4; j++) rand[c * 4 + j] = Math.random(); texuv[c * 2] = (c % size) / size + o; texuv[c * 2 + 1] = Math.floor(c / size) / size + o; }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  g.setAttribute('rand', new THREE.BufferAttribute(rand, 4)); g.setAttribute('texuv', new THREE.BufferAttribute(texuv, 2));
  const mesh = new THREE.Points(g, material); mesh.frustumCulled = false; mesh.position.set(0, -9.785, 0); mesh.updateMatrixWorld(); scene.add(mesh);
  const opts = { count: 2, type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false };
  const rt1 = new THREE.WebGLRenderTarget(size, size, opts), rt2 = new THREE.WebGLRenderTarget(size, size, opts);
  const init = new THREE.ShaderMaterial({ uniforms: { t0: { value: n }, t1: { value: r } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }', fragmentShader: '#define outTex1 pc_fragColor\nlayout(location = 1) out highp vec4 outTex2;\nuniform sampler2D t0; uniform sampler2D t1; varying vec2 vUv; void main(){ outTex1 = texture2D(t0, vUv); outTex2 = texture2D(t1, vUv); }' });
  const iq = fsQuad(init); renderQuad(renderer, iq, rt1); renderQuad(renderer, iq, rt2); renderer.setRenderTarget(null);
  const simQ = fsQuad(sim);
  let cur = 0, warm = 0;
  const self = { mesh, material, sim, volumes, current: 0 };
  self.compute = () => {
    const u = sim.uniforms;
    u.uModelMatrix.value.copy(mesh.matrixWorld); u.uViewMatrix.value.copy(scene.camera.matrixWorldInverse); u.uProjMatrix.value.copy(scene.camera.projectionMatrix);
    const dst = cur === 0 ? rt1 : rt2, src = cur === 0 ? rt2 : rt1; cur = 1 - cur;
    u.tTexture1.value = src.textures[0]; u.tTexture2.value = src.textures[1];
    const prev = renderer.getRenderTarget(); renderQuad(renderer, simQ, dst); renderer.setRenderTarget(prev);
    material.uniforms.tTexture1.value = dst.textures[0]; material.uniforms.tTexture2.value = dst.textures[1];
  };
  self.setLink = i => { self.current = i; sim.uniforms.tVolume.value = volumes[i]; sim.uniforms.uAdditionalNoise.value = 1; setTimeout(() => { sim.uniforms.uAdditionalNoise.value = 0; }, 450); };
  scene.beforeRenderCbs.push(() => {
    if (warm < 60) { warm++; if (warm === 60) material.uniforms.uVisible.value = 1; }
    sim.uniforms.uRotation.value -= Time.delta * 0.00075;
    const a = M.smoothstep(0.45, 0.65, scene.progress), b = 1 - M.smoothstep(0.8, 0.93, scene.progress);
    sim.uniforms.uInteractForce.value = a * b; self.uiAmount = a * b;
    self.compute();
  });
  return self;
}

export class EntryScene extends SceneBase {
  constructor(renderer) {
    super('perspective');
    this.renderer = renderer;
    this.progress = 0; this.height = 5.5; this.isSceneVisible = false;
    this.initialScrollAutocenter = 0.2; this.finalScrollAutocenter = 0.76;
    this.timelinePosition = new THREE.Vector3(); this.timelineTarget = new THREE.Vector3();
    this.timelineDisplacement = new THREE.Vector2(); this.timelineDisplacementTar = new THREE.Vector2(); this.timelineDisplacementRot = { value: 0 };
    this.timelineAdditional = { upRotation: 0, upOriginal: 0 };
    this.lastProgress = 0; this.direction = 1;
    this.passMat = mat({ uniforms: { tDiffuse: { value: null }, tBlue: { value: tex('noises/blue-8-128-rgb.ktx2', 'data-repeat') }, tScroll: { value: tex('scroll-datatexture.ktx2', 'data-repeat') }, uBlueOffset: { value: new THREE.Vector2() }, uGradientAlpha: { value: 0 }, uRingProximity: { value: 0 }, uSquareAttr: { value: new THREE.Vector3() } }, vertexShader: S.DF_vs, fragmentShader: S.DF_fs, depthTest: false, depthWrite: false });
    this.passes = [this.passMat];
    this.ready = this.init();
  }
  setVisible(v) { if (v !== this.isSceneVisible && v) { this.lastProgress = this.progress; this.direction = 1; } this.isSceneVisible = v; }
  async init() {
    const c = this.camera;
    c.fov = 25; c.updateProjectionMatrix(); c.basePosition.set(0, 5.5, 0); c.baseTarget.set(0, 0, 0); c.displacement.position.set(0.07, 0.025);
    c.lerpPosition = 0.02; c.lerpRotation = 0.02; c.lerpTarget = 0.015; c.shake.setScalar(0.02); c.shakeSpeed.setScalar(0.25);
    this.roomring = roomRing(this); this.ringforcefield = ringForcefield(this); this.forcefield = forceField(this); this.lightroom = lightRoom(this); this.tunnel = tunnel(this);
    this.containerparticles = volumeParticles(this, this.renderer);
    this.snowparticles = boxPoints(this, { count: 200, scale: [3, 8, 3], vs: S.CF_vs, fs: S.CF_fs, y: -3.5, ro: 1, depthTest: false });
    this.ambientparticles = boxPoints(this, { count: 60, scale: [2.5, 0.5, 2.5], vs: S.BF_vs, fs: S.BF_fs, y: -9.61, ro: 15 });
    [this.rings, this.floor, this.textcylinder, this.smoketrail, this.plasma, this.ceilingsmoke, this.groundsmoke] = await Promise.all([
      rings(this), floor(this), textCylinder(this),
      ringSet(this, 'smoke_trail.drc', S.EF_vs, S.EF_fs, { side: THREE.DoubleSide, depthTest: false, depthWrite: false }, 1.6),
      ringSet(this, 'shattered_ring_smoke.drc', S.MF_vs, S.MF_fs, { blending: ADD, side: THREE.DoubleSide }, 1.6),
      smokeMesh(this, 'ceilingsmoke.drc', S.TF_vs, S.TF_fs, -9.4, [2, 0.1, 2], 2),
      smokeMesh(this, 'shattered_ring_smoke.drc', S.IF_vs, S.IF_fs, -10.17, [5, 0.1, 5], 0, 0),
    ]);
    this.createTimeline();
    this.beforeRenderCbs.push(() => this.update());
    await Promise.all([this.passMat.uniforms.tBlue.value._loaded, this.passMat.uniforms.tScroll.value._loaded]);
  }
  createTimeline() {
    this.timelinePosition.set(0, 1.5, -2); this.timelineTarget.set(0, -2.5, -1);
    const P = this.timelinePosition, T = this.timelineTarget, A = this.timelineAdditional, c = this.camera, e = this.passMat.uniforms;
    const tl = this.timeline = new Timeline();
    tl.fromTo(P, 'z', -2, 0, 2.5, 0, 'power2.out'); tl.fromTo(T, 'z', -1, 0, 2.5, 0, 'power2.out');
    tl.fromTo(P, 'y', 1.5, -9.83, 7, 0.2, 'entry_ease_3');
    tl.fromTo(T, 'y', -2.5, -10, 3, 0.2, 'power1.inOut'); tl.fromTo(T, 'y', -10, -9.81, 2.5, 3.2, 'power1.inOut'); tl.fromTo(T, 'y', -9.81, -10.35, 2, 7.2, 'power2.in');
    tl.fromTo(A, 'upRotation', 0, Math.PI, 5.25, 1, 'power3.inOut'); tl.fromTo(A, 'upOriginal', 0, 1, 3.7, 3.5, 'entry_ease');
    tl.fromTo(P, 'z', 0, -1.5, 3.7, 3.5, 'entry_ease'); tl.fromTo(P, 'z', -1.5, -3, 2, 7.2, 'entry_ease_2');
    tl.fromTo(c, 'fov', 22, 30, 7.2, 0, 'power1.inOut');
    tl.set(this.timelineDisplacement, 'x', 0.01, 0); tl.set(this.timelineDisplacement, 'y', 0.005, 0);
    tl.fromTo(this.timelineDisplacement, 'x', 0.01, 0, 1, 4, 'power2.inOut'); tl.fromTo(this.timelineDisplacement, 'y', 0.005, 0, 1, 4, 'power2.inOut');
    tl.fromTo(this.timelineDisplacementTar, 'x', 0, -0.03, 2, 4, 'power2.inOut'); tl.fromTo(this.timelineDisplacementTar, 'y', 0, -0.01, 2, 4, 'power2.inOut');
    tl.fromTo(this.timelineDisplacementRot, 'value', 0, 0.05, 2, 4, 'power2.inOut');
    const cp = this.containerparticles;
    tl.set(cp.mesh, 'visible', false, 0); tl.set(cp.mesh, 'visible', true, 1.5);
    tl.fromTo(cp.material.uniforms.uAlpha, 'value', 0, 1, 2.5, 1.5, 'power2.inOut');
    tl.fromTo(cp.material.uniforms.uInitialGlow, 'value', 1, 0, 1, 3.9, 'power1.inOut');
    tl.fromTo(cp.sim.uniforms.uShowNoise, 'value', 1, 0, 1.5, 3.5, 'power1.inOut');
    tl.set(this.floor.mesh, 'visible', false, 0); tl.set(this.floor.mesh, 'visible', true, 3.4);
    tl.fromTo(this.floor.mesh.material.uniforms.uAlpha, 'value', 0, 1, 5, 3.4, 'power2.out');
    for (const k of ['mesh', 'mesh2']) { tl.set(this.textcylinder[k], 'visible', false, 0); tl.set(this.textcylinder[k], 'visible', true, 4.5); }
    tl.fromTo(this.textcylinder.mesh.material.uniforms.uAlpha, 'value', 0, 1, 2, 4.5, 'power2.inOut');
    tl.set(this.forcefield.mesh, 'visible', false, 0); tl.set(this.forcefield.mesh, 'visible', true, 4);
    tl.fromTo(this.forcefield.mesh.material.uniforms.uAlpha, 'value', 0, 1, 2, 4, 'power2.inOut');
    tl.set(this.groundsmoke.mesh, 'visible', false, 0); tl.set(this.ceilingsmoke.mesh, 'visible', false, 0);
    tl.set(this.groundsmoke.mesh, 'visible', true, 3.4); tl.set(this.ceilingsmoke.mesh, 'visible', true, 4.5);
    tl.fromTo(this.groundsmoke.mesh.material.uniforms.uAlpha, 'value', 0, 1, 3, 4.4, 'power2.out');
    tl.set(this.ambientparticles.mesh, 'visible', false, 0); tl.set(this.ambientparticles.mesh, 'visible', true, 3.4);
    tl.fromTo(this.ambientparticles.mesh.material.uniforms.uAlpha, 'value', 0, 1, 3, 4.4, 'power2.out');
    const sq = (n = null, r = null) => { const a = r !== null ? r : n === null || this.direction === -1 ? 1 : 0.5; e.uSquareAttr.value.set(Math.random() * 25.424, Math.random() * 64.453, a); };
    tl.call(() => sq(), 2); tl.fromTo(e.uRingProximity, 'value', 0, 1, 0.5, 2, 'power1.in'); tl.fromTo(e.uRingProximity, 'value', 1, 0, 0.4, 2.5, 'power1.out');
    tl.call(() => sq(), 2.95); tl.fromTo(e.uRingProximity, 'value', 0, 1, 0.5, 2.95, 'power1.in'); tl.fromTo(e.uRingProximity, 'value', 1, 0, 0.4, 3.45, 'power1.out');
    tl.call(() => sq(true), 3.8); tl.fromTo(e.uRingProximity, 'value', 0, 1, 0.5, 3.8, 'power1.in'); tl.fromTo(e.uRingProximity, 'value', 1, 0, 0.6, 4.3, 'power1.out');
    tl.call(() => sq(false, 0.5), 4.9);
    tl.progress(0);
    this._fov = c.fov;
  }
  onTimeline() {
    const p = this.progress, c = this.camera;
    if (c.fov !== this._fov) { this._fov = c.fov; c.updateProjectionMatrix(); }
    this.rings.mesh0.visible = p < 0.34; this.rings.mesh1.visible = p < 0.43; this.rings.mesh2.visible = p < 0.52;
    const rf = this.ringforcefield, pl = this.plasma, st = this.smoketrail;
    rf.mesh0.visible = p > 0.1 && p < 0.34; rf.mesh1.visible = p > 0.25 && p < 0.43; rf.mesh2.visible = p > 0.36 && p < 0.52;
    pl.mesh0.visible = p > 0.06 && p < 0.34; pl.mesh1.visible = p > 0.25 && p < 0.43; pl.mesh2.visible = p > 0.35 && p < 0.52;
    st.mesh0.visible = p > 0 && p < 0.37; st.mesh1.visible = p > 0 && p < 0.47; st.mesh2.visible = p > 0 && p < 0.56;
    this.tunnel.mesh.visible = p < 0.52; this.snowparticles.mesh.visible = p < 0.52; this.roomring.mesh.visible = p > 0.53;
  }
  update() {
    this.direction = this.progress > this.lastProgress ? 1 : -1; this.lastProgress = this.progress;
    this.timeline.progress(this.progress); this.onTimeline();
    this.textcylinder.update(); this.smoketrail.update(); this.rings.update(); this.tunnel.update(); this.plasma.update();
    const c = this.camera;
    c.basePosition.copy(this.timelinePosition); c.baseTarget.copy(this.timelineTarget);
    c.displacement.position.copy(this.timelineDisplacement); c.displacement.target.copy(this.timelineDisplacementTar); c.displacement.rotation = this.timelineDisplacementRot.value;
    c.baseUp.set(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.timelineAdditional.upRotation).lerp(new THREE.Vector3(0, 1, 0), this.timelineAdditional.upOriginal).normalize();
    this.passMat.uniforms.uBlueOffset.value.set(Math.random() * 46.23, Math.random() * 12.5);
  }
  autoCenter(ctl) {
    if (this.progress > 0.15) { const s = (this.finalScrollAutocenter - this.progress) * (this.height + 1), n = M.clamp(Math.abs(s) * 4, 2, 20); ctl.centerScroll(ctl.scroll.y + s, n); }
  }
  resize() { this.camera.zoom = Math.min(1, Screen.aspectRatio * 1.5); this.camera.updateProjectionMatrix(); }
}
