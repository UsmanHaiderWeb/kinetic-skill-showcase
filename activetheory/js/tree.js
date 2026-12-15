import * as THREE from 'three';
import { material, H, shared } from './hydra.js';
import { tex } from './assets.js';
import { loadBin } from './hbin.js';
import { Proton } from './particles.js';
import { FXView, Pass } from './fx.js';

const PARTS = [
  { name: 'sand', file: 'sand', tex: 'SAND', pos: [0, -0.036, 0], color: '#8b9de5', light: [1.08, 0.49, 2.14, 2], ns: 1, order: 1.33 },
  { name: 'structure', file: 'structure', tex: 'STRUCTURE', pos: [0, -0.222, 0], scale: [1.7, 1.25, 1.7], light: [8.52, -1.75, 0.62, 0.28], order: 1.495 },
  { name: 'rocky_soil', file: 'rocky_soil', tex: 'ROCKY_SOIL', pos: [0, 0.339, 0], rot: [0, 18, 0], color: '#7687a2', light: [2.04, 1.99, -3.11, 0.84], ns: 0.4, order: 1.5775 },
  { name: 'pillars', file: 'pillars', tex: 'PILLARS', color: '#595959', light: [0.24, 0.78, 0.97, 0.94], ns: 1, matcap: 'matcap3', order: 1.2475 },
  { name: 'cables', file: 'cables', tex: 'CABLES', pos: [0, 0.284, 0], scale: [1.3, 1.04, 1.3], color: '#94dbff', light: [-1.32, 0.01, 0.97, 1.09], order: 1.66 },
  { name: 'rock_L', file: 'rock_L', tex: 'ROCK_L', scale: [-1, 1, -1], light: [2.91, 1, 1, 1], order: 1.7425 },
  { name: 'rock_R', file: 'rock_R', tex: 'ROCK_R', scale: [-1, 1, -1], light: [4.9, -2.62, -0.71, 0.92], order: 1.825 },
  { name: 'occluder', file: 'mask', black: true, light: [0, 0, 0, 0], order: 1.99 }
];

function samplePoints(geo, n, scale) {
  const p = geo.attributes.position.array, nrm = geo.attributes.normal.array;
  const tris = p.length / 9, areas = new Float32Array(tris);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  let total = 0;
  for (let i = 0; i < tris; i++) {
    a.fromArray(p, i * 9); b.fromArray(p, i * 9 + 3); c.fromArray(p, i * 9 + 6);
    total += b.sub(a).cross(c.sub(a)).length() * 0.5;
    areas[i] = total;
  }
  const out = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) {
    const r = Math.random() * total;
    let lo = 0, hi = tris - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (areas[m] < r) lo = m + 1; else hi = m; }
    let u = Math.random(), v = Math.random();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const j = lo * 9, off = (Math.random() - 0.5) * 0.03;
    for (let d = 0; d < 3; d++) {
      const x = p[j + d] + (p[j + 3 + d] - p[j + d]) * u + (p[j + 6 + d] - p[j + d]) * v;
      out[k * 3 + d] = (x + nrm[j + d] * off) * scale;
    }
  }
  return out;
}

export class Tree extends FXView {
  constructor(ctx) {
    super(ctx);
    this.name = 'tree';
    this.camGroup = new THREE.Group();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 1000);
    this.camera.position.set(0, 5, 32);
    this.camGroup.add(this.camera);
    this.scene.add(this.camGroup);
    this.lookAt = new THREE.Vector3(0, 4.74, 6);
    this.wrapper = new THREE.Group();
    this.scene.add(this.wrapper);
    this.mirrorRT = new THREE.WebGLRenderTarget(4, 4);
    this.mirrorCam = new THREE.PerspectiveCamera();
    this.mirrorMatrix = new THREE.Matrix4();
    this.uniforms = { uRGBStrength: { value: 0 }, uContrast: { value: new THREE.Vector2(1, 1.5) } };
  }
  async load() {
    const c = this.ctx;
    const flatN = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); flatN.needsUpdate = true;
    const emptyMro = new THREE.DataTexture(new Uint8Array([0, 128, 255, 255]), 1, 1); emptyMro.needsUpdate = true;
    const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true;
    const [matcap, matcap3, waterN] = await Promise.all([tex('assets/images/room/matcap-test.ktx2'), tex('assets/images/particle/matcap3.ktx2'), tex('assets/images/pbr/desert_bedrock_normal.png')]);
    const dir = 'assets/images/tree_room/';
    this.mats = {};
    await Promise.all(PARTS.map(async part => {
      const [geo, base, mro, nrm] = await Promise.all([
        loadBin(`assets/geometry/tree_room/${part.file}.bin`),
        part.black ? black : tex(`${dir}${part.tex}___CyclesBake_COMBINED.ktx2`),
        part.black ? emptyMro : tex(`${dir}${part.tex}___PBR_AT_MRO.ktx2`),
        part.black ? flatN : tex(`${dir}${part.tex}___PBR_Normal.ktx2`)
      ]);
      const mat = material('TreeFBR.glsl', {
        tBaseColor: { value: base }, tMRO: { value: mro }, tNormal: { value: nrm }, tMatcap: { value: part.matcap === 'matcap3' ? matcap3 : matcap },
        tVideo: c.video.uniform, uWobble: { value: 0 }, uScroll: { value: 0 },
        uLight: { value: new THREE.Vector4(...part.light) }, uColor: { value: new THREE.Color(part.color || '#ffffff') }, uNormalStrength: { value: part.ns != null ? part.ns : 1 }
      });
      const mesh = new THREE.Mesh(geo, mat);
      if (part.pos) mesh.position.set(...part.pos);
      if (part.rot) mesh.rotation.set(...part.rot.map(H.rad));
      if (part.scale) mesh.scale.set(...part.scale);
      mesh.renderOrder = part.order;
      this.mats[part.name] = mat;
      this.wrapper.add(mesh);
    }));

    this.waterMat = material('TreeWaterShader.glsl', {
      tWaterNormal: { value: waterN }, tVideo: c.video.uniform, uSpeed: { value: 0.04 }, uScale: { value: 1000 }, uWaterUVStrength: { value: -5 }, uMouseUVStrength: { value: 0 },
      uBrightness: { value: 2 }, tMirrorReflection: { value: this.mirrorRT.texture }, uMirrorMatrix: { value: this.mirrorMatrix },
      tMRO: { value: emptyMro }, tMatcap: { value: matcap }, tNormal: { value: flatN }, uLight: { value: new THREE.Vector4(-2.96, 7.5, -1.93, 0.04) }, uColor: { value: new THREE.Color('#ffffff') }, uNormalStrength: { value: 1 }
    });
    waterN.wrapS = waterN.wrapT = THREE.RepeatWrapping;
    this.water = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.waterMat);
    this.water.position.set(0, 0.491, 7.28);
    this.water.rotation.x = -Math.PI / 2;
    this.water.scale.setScalar(100);
    this.water.renderOrder = 1.0825;
    this.wrapper.add(this.water);

    const n = 128;
    const ring = new THREE.TorusGeometry(0.335, 0.05, 24, 200).toNonIndexed();
    ring.scale(1, 1, 1.35);
    const pts = samplePoints(ring, n * n, 1.5);
    this.logoProton = new Proton(c.renderer, { positions: pts, size: n, fluid: c.fluidU, mouseStrength: 0.8 });
    this.logoMat = material('LogoParticleShader.glsl', {
      tPos: this.logoProton.tPos, tLightTexture: { value: null }, tPointColor: { value: this.logoProton.tColor }, tMap: { value: matcap3 }, tVideo: c.video.uniform,
      uLightPos: { value: new THREE.Vector3() }, uTint: { value: new THREE.Color('#ffffff') }, DPR: shared.DPR, uScroll: { value: 0 }
    });
    this.logo = new THREE.Points(this.logoProton.geometry, this.logoMat);
    this.logo.frustumCulled = false;
    this.logo.scale.setScalar(2);
    this.logoGroup = new THREE.Group();
    this.logoGroup.position.set(0.29, 4.82, 0);
    this.logoGroup.rotation.y = H.rad(174.31);
    this.logoGroup.scale.setScalar(2.2);
    this.logoGroup.add(this.logo);
    this.logo.renderOrder = 1.165;
    this.wrapper.add(this.logoGroup);

    const fp = new Float32Array(32 * 32 * 3);
    for (let i = 0; i < 1024; i++) { fp[i * 3] = (Math.random() * 2 - 1) * 30; fp[i * 3 + 1] = (Math.random() * 2 - 1) * 2; fp[i * 3 + 2] = (Math.random() * 2 - 1) * 30; }
    this.floatProton = new Proton(c.renderer, { positions: fp, size: 32 });
    this.floatMat = material('FloatingParticles.glsl', { tPos: { value: this.floatProton.tOrigin }, tPointColor: { value: this.floatProton.tColor }, DPR: shared.DPR }, { transparent: true, additive: true, depthWrite: false });
    this.floaters = new THREE.Points(this.floatProton.geometry, this.floatMat);
    this.floaters.frustumCulled = false;
    this.floaters.position.set(0, 3.83, 0);
    this.floaters.renderOrder = 1;
    this.wrapper.add(this.floaters);

    this.composite = new Pass('TreeSceneComposite.fs', Object.assign({ tDiffuse: { value: this.sceneRT.texture } }, this.uniforms));
  }
  resize(w, h, dpr) {
    super.resize(w, h, dpr);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.mirrorRT.setSize(Math.round(w * dpr * 0.5), Math.round(h * dpr * 0.5));
  }
  update(dt) {
    const sp = this.scrollProgress;
    if (sp == null || !this.composite) return;
    this.wrapper.rotation.y = Math.PI + H.rad(-60) * (-0.5 + sp);
    this.camera.position.z = 35 - 15 * sp;
    this.camGroup.position.y = this.cameraMove * this.scrollNormal;
    for (const k in this.mats) this.mats[k].uniforms.uScroll.value = sp;
    this.mats.cables.uniforms.uLight.value.x = -0.5 + sp;
    if (sp) this.logoMat.uniforms.uScroll.value = sp;
    this.scene.updateMatrixWorld(true);
    const t = this.lookAt.clone().add(this.camGroup.position);
    this.camera.lookAt(t);
    this.camera.updateMatrixWorld(true);
    this.logoProton.update(this.logo, this.camera);
  }
  updateMirror() {
    const y = 0.491;
    const cp = new THREE.Vector3().setFromMatrixPosition(this.camera.matrixWorld);
    const dir = new THREE.Vector3(0, 0, -1).transformDirection(this.camera.matrixWorld);
    const target = cp.clone().add(dir);
    const mc = this.mirrorCam;
    mc.fov = this.camera.fov; mc.aspect = this.camera.aspect; mc.near = this.camera.near; mc.far = this.camera.far;
    mc.position.set(cp.x, 2 * y - cp.y, cp.z);
    mc.up.set(0, -1, 0);
    mc.lookAt(target.x, 2 * y - target.y, target.z);
    mc.updateProjectionMatrix();
    mc.updateMatrixWorld(true);
    this.mirrorMatrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    this.mirrorMatrix.multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
  }
  draw(renderer) {
    if (!this.composite) { renderer.setRenderTarget(this.rt); renderer.setClearColor(0x000000, 1); renderer.clear(); return; }
    renderer.setClearColor(0x000000, 1);
    this.updateMirror();
    this.water.visible = false;
    renderer.setRenderTarget(this.mirrorRT);
    renderer.clear();
    renderer.render(this.scene, this.mirrorCam);
    this.water.visible = true;
    renderer.setRenderTarget(this.sceneRT);
    renderer.clear();
    renderer.render(this.scene, this.camera);
    this.composite.render(renderer, this.rt, this.rt.width, this.rt.height);
  }
}
