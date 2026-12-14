import { THREE, M, Time, Screen, G, SceneBase, mat, tex, geo } from '../core.js';
import { EXRLoader } from '../../vendor/three/addons/loaders/EXRLoader.js';
import * as S from '../glsl/entry_raw.js';
import * as C from '../glsl/cubes_raw.js';
import * as W from '../glsl/cubes_wl.js';

const BASE_IMG = new URL('../../assets/images/', import.meta.url).href;

function iceMaterial() {
  const m = new THREE.MeshPhysicalMaterial();
  m.defines.AWESOME_SAMPLES = 3;
  const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true;
  m.uniforms = {
    tTriangles: { value: tex('igloo/triangles_tiling.ktx2', 'srgb-repeat') }, tBlue: { value: tex('noises/blue-8-128-rgb.ktx2', 'colordata-repeat') }, uBlueOffset: { value: new THREE.Vector2() },
    tMouseFrost: { value: black }, uColorFrost: { value: new THREE.Color('#83a1c5') }, uChromaticAberration: { value: 0.1 }, uTransmission: { value: 1 }, uThickness: { value: 2 },
    uAttenuationDistance: { value: 0 }, uAttenuationColor: { value: new THREE.Color('#ffffff') }, uTransmissionSamplerSize: { value: new THREE.Vector2() }, tTransmissionSamplerMap: { value: null }, uResolution: { value: new THREE.Vector2(1, 1) },
  };
  m.onBeforeCompile = t => {
    Object.assign(t.uniforms, m.uniforms);
    t.fragmentShader = W.prefix + '\n' + t.fragmentShader;
    t.fragmentShader = t.fragmentShader.replace('#include <transmission_pars_fragment>', W.trans_pars);
    t.fragmentShader = t.fragmentShader.replace('#include <transmission_fragment>', W.trans_frag);
    t.vertexShader = t.vertexShader.replace('#include <uv_pars_vertex>', W.vtx[0]);
    t.vertexShader = t.vertexShader.replace('#include <uv_vertex>', W.vtx[1]);
    t.vertexShader = t.vertexShader.replace('#include <fog_vertex>', W.vtx[2]);
    t.fragmentShader = t.fragmentShader.replace('#include <uv_pars_fragment>', W.uv_pars);
    t.fragmentShader = t.fragmentShader.replace('#include <clipping_planes_fragment>', W.clip);
    t.fragmentShader = t.fragmentShader.replace('#include <roughnessmap_fragment>', W.rough);
    t.fragmentShader = t.fragmentShader.replace('#include <normal_fragment_maps>', W.normal);
    t.fragmentShader = t.fragmentShader.replace('vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;', W.outgoing);
  };
  m.customProgramCacheKey = () => 'ice-wl';
  return m;
}

function innerShape(i) {
  const g = i === 0 ? new THREE.IcosahedronGeometry(0.42, 1) : new THREE.TorusKnotGeometry(0.28, 0.09, 160, 20, 2, 3);
  if (i === 0) g.scale(0.8, 1.15, 0.8);
  return g;
}

class Cube extends THREE.Group {
  constructor(scene, opts) {
    super();
    this.scene = scene; this.options = { index: 0, obj: 'cube3', centeredProgress: 0, scrollPosition: 0, rand: Math.random(), ...opts };
    this.position.y = this.options.scrollPosition; this.additionalRotationAmount = { value: 1 };
    this.ready = this.init();
  }
  async init() {
    const g = await geo(`cubes/${this.options.obj}.drc`);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv1 && g.attributes.uv) g.setAttribute('uv1', g.attributes.uv);
    const m = iceMaterial();
    m.color.setStyle('#e0e8ef'); m.roughnessMap = tex(`cubes/${this.options.obj}_roughness.ktx2`); m.roughness = 0.65;
    m.envMap = this.scene.envmap; m.envMapIntensity = 0.91; m.envMapRotation.y = Math.PI;
    m.normalMap = tex(`cubes/${this.options.obj}_normal.ktx2`); m.normalScale.set(1, 1); m.ior = 1.18; m.reflectivity = 0.3; m.transmission = 0;
    this.mesh = new THREE.Mesh(g, m); this.mesh.renderOrder = 3; this.add(this.mesh);
    const im = new THREE.MeshStandardMaterial({ color: '#5d6574', roughness: 0.55, metalness: 0.1, envMap: this.scene.envmap, envMapIntensity: 0.8 });
    this.mesh3 = new THREE.Mesh(innerShape(this.options.index), im); this.mesh3.renderOrder = 10; this.add(this.mesh3);
    this.mesh2 = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3.5), mat({ uniforms: { tTexture1: { value: tex('wind_noise.ktx2', 'srgb-repeat') }, uColor1: { value: new THREE.Color('#886a3d') }, uProgress: { value: 100 } }, vertexShader: C.nF_vs, fragmentShader: C.nF_fs, transparent: true, depthTest: false, depthWrite: false }));
    this.mesh2.renderOrder = 15; this.mesh2.position.y = -0.35; this.add(this.mesh2);
    this.scene.add(this);
  }
  update(e, t, s) {
    const u = this.mesh.material.uniforms; u.uBlueOffset.value.set(Math.random(), Math.random()); u.uResolution.value.copy(G.resolution.value);
    const o0 = this.options, n = o0.centeredProgress - e, a = n;
    const o = ((s + this.scene.cubes[0].options.rand) * 242.45353) % 1 < 0.5 ? -1 : 1, l = o, c = -o, h = o;
    const d = M.fit((o0.rand * 12.3423) % 1, 0, 1, 0.1, 0.2), uu = M.fit((o0.rand * 123.5343) % 1, 0, 1, 0.1, 0.3), f = M.fit((o0.rand * 54.654) % 1, 0, 1, 0.1, 0.25);
    const p = 11 * l * (1 - d), A = 14 * c * (1 - uu), mm = 6 * h * (1 - f), g = 0.3, x = 0.1 * this.additionalRotationAmount.value, sg = Math.sign(o0.rand - 0.5);
    const v = Math.sin(Time.time * g + o0.rand * 12.423) * x * sg, y = Math.sin(Time.time * g + o0.rand * 42.987) * x * sg, S2 = Math.sin(Time.time * g + o0.rand * 2.53) * x * sg;
    this.rotation.y = p * a + v; this.rotation.x = A * a + y; this.rotation.z = mm * a + S2;
    this.mesh2.material.uniforms.uProgress.value = a;
    this.dist = o0.scrollPosition - t;
  }
}

export class CubesScene extends SceneBase {
  constructor(renderer) {
    super('perspective');
    this.renderer = renderer;
    this.options = { cubes: [{ obj: 'cube3' }, { obj: 'cube1' }], verticalOffset: -5.75 };
    this.progress = 0; this.height = this.options.cubes.length; this._vis = false;
    this._bgTex = new THREE.TextureLoader().load(BASE_IMG + 'cubes/bg.png'); this._bgTex.colorSpace = THREE.SRGBColorSpace;
    this._transmissionRT = new THREE.WebGLRenderTarget(2, 2, { generateMipmaps: true, type: THREE.HalfFloatType, minFilter: THREE.LinearMipmapLinearFilter, samples: 0 });
    this.cubes = []; this.cameraZoom = { value: 0 };
    this.lutMat = mat({ uniforms: { tDiffuse: { value: null }, tLUT: { value: tex('cubes/cube_scene.ktx2', 'luttetrahedral') }, uLUTSize: { value: 1 }, uLUTIntensity: { value: 1 } }, vertexShader: S.N3_vs, fragmentShader: S.N3_fs, depthTest: false, depthWrite: false });
    this.lutMat.uniforms.tLUT.value._loaded.then(t => { this.lutMat.uniforms.uLUTSize.value = t.image.width; });
    this.passes = [this.lutMat];
    this.ready = this.init();
  }
  get isSceneVisible() { return this._vis; }
  setVisible(v) { if (v !== this._vis && v) this.cubes.forEach(c => { c.options.rand = Math.random(); }); this._vis = v; }
  async init() {
    const c = this.camera;
    c.basePosition.set(0, 0, 5); c.baseTarget.set(0, 0, 0); c.displacement.position.set(0.1, 0.05); c.shake.setScalar(0.02); c.shakeSpeed.setScalar(0.1);
    c.initialPosition = c.basePosition.clone(); c.initialTarget = c.baseTarget.clone();
    await Promise.all([this.createEnv(), this.createBg(), this.createBlurryText(), this.createShapes()]);
    const s = this.options.verticalOffset * (this.options.cubes.length + 1);
    this.options.cubes.forEach((e, t) => { const n = (1 + t) * this.options.verticalOffset; this.cubes.push(new Cube(this, { index: t, scrollPosition: n, centeredProgress: n / s, ...e })); });
    await Promise.all(this.cubes.map(c => c.ready));
    this.beforeRenderCbs.push(() => this.update());
    await this.lutMat.uniforms.tLUT.value._loaded;
  }
  async createEnv() {
    const t = await new EXRLoader().loadAsync(BASE_IMG + 'cubes_env.exr');
    t.mapping = THREE.EquirectangularReflectionMapping;
    const p = new THREE.PMREMGenerator(this.renderer); this.envmap = p.fromEquirectangular(t).texture; p.dispose();
  }
  createBg() {
    const m = mat({ uniforms: { uProgress: { value: 0 }, uColor1: { value: new THREE.Color('#c9d0df') }, uColor2: { value: new THREE.Color('#545b6b') }, tPerlin: { value: tex('perlin-datatexture.ktx2', 'colordata-repeat') }, tDotPattern: { value: tex('cubes/dot_pattern.ktx2', 'srgb-repeat') }, tBlue: { value: tex('noises/blue-8-128-rgb.ktx2', 'colordata-repeat') }, uBlueOffset: { value: new THREE.Vector2() } }, vertexShader: S.k3_vs, fragmentShader: S.k3_fs, depthTest: false, depthWrite: false });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 2, 0, 0, 2, 0], 2));
    this.bg = new THREE.Mesh(g, m); this.bg.frustumCulled = false; this.bg.renderOrder = -99; this.add(this.bg);
  }
  async createBlurryText() {
    const g = await geo('blurrytext.drc');
    const pngPerlin = new THREE.TextureLoader().load(BASE_IMG + 'perlin-datatexture.png'); pngPerlin.colorSpace = THREE.SRGBColorSpace; pngPerlin.wrapS = pngPerlin.wrapT = THREE.RepeatWrapping;
    this.blurrytext = new THREE.Mesh(g, mat({ uniforms: { uProgress: { value: 0 }, uColor1: { value: new THREE.Color('#c9d0df') }, tMap: { value: tex('cubes/blurrytext_atlas.ktx2', 'srgb-repeat') }, tPerlin: { value: pngPerlin } }, vertexShader: S.z3_vs, fragmentShader: S.z3_fs, depthTest: false, transparent: true }));
    this.blurrytext.frustumCulled = false; this.blurrytext.renderOrder = 5; this.add(this.blurrytext);
  }
  async createShapes() {
    const g = await geo('cubes/background_shapes.drc');
    this.shapes = new THREE.Mesh(g, mat({ uniforms: { tMap: { value: tex('shapes_blurred.ktx2', 'srgb') }, uProgress: { value: 0.5 }, uAlpha: { value: 1 } }, vertexShader: S.rF_vs, fragmentShader: S.rF_fs, transparent: true, blending: THREE.AdditiveBlending }));
    this.shapes.renderOrder = 9; this.shapes.frustumCulled = false; this.add(this.shapes);
  }
  update() {
    const c = this.camera, e = (this.options.cubes.length + 1) * this.options.verticalOffset * this.progress;
    c.basePosition.y = c.initialPosition.y + e; c.baseTarget.y = c.initialTarget.y + e; c.basePosition.z = c.initialPosition.z + this.cameraZoom.value;
    this.cubes.forEach((r, a) => r.update(this.progress, c.basePosition.y, a));
    this.bg.material.uniforms.uBlueOffset.value.set(Math.random(), Math.random()); this.bg.material.uniforms.uProgress.value = this.progress;
    this.blurrytext.material.uniforms.uProgress.value = this.progress; this.shapes.material.uniforms.uProgress.value = this.progress;
    const r = this.renderer;
    this.cubes.forEach(q => { q.mesh.material.side = THREE.BackSide; q.mesh.material.needsUpdate = true; q.mesh.material.uniforms.tTransmissionSamplerMap.value = this._bgTex; q.mesh.material.uniforms.uTransmissionSamplerSize.value.set(4, 4); q.mesh3.visible = true; q.mesh2.visible = false; });
    this.blurrytext.visible = false; this.shapes.visible = false;
    const prev = r.getRenderTarget(); r.setRenderTarget(this._transmissionRT); r.setClearColor(0x000000, 1); r.clear(true, true, true); r.render(this, c); r.setRenderTarget(prev);
    this.cubes.forEach(q => { q.mesh.material.side = THREE.FrontSide; q.mesh.material.needsUpdate = true; q.mesh.material.uniforms.tTransmissionSamplerMap.value = this._transmissionRT.texture; q.mesh.material.uniforms.uTransmissionSamplerSize.value.set(this._transmissionRT.width, this._transmissionRT.height); q.mesh3.visible = false; q.mesh2.visible = true; });
    this.blurrytext.visible = true; this.shapes.visible = true;
    if (this.controller) { c.fov = 45 - 5 * Math.abs(this.controller.scroll.velocity); c.updateProjectionMatrix(); }
  }
  autoCenter(ctl) {
    let s = Infinity, n = Infinity;
    this.cubes.forEach(o => { const c = o.options.centeredProgress - this.progress, h = Math.abs(c); if (h < s) { s = h; n = c; } });
    const r = n * (this.height + 1), a = M.clamp(Math.abs(r) * 6, 1.6, 2.4);
    ctl.centerScroll(ctl.scroll.y + r, a);
  }
  resize() { this.camera.zoom = Math.min(1, Screen.aspectRatio * 1.25); this.camera.updateProjectionMatrix(); this._transmissionRT.setSize(G.resolution.value.x, G.resolution.value.y); }
}
