import * as THREE from 'three';
import { material, H, shared } from './hydra.js';
import { tex } from './assets.js';
import { loadBin } from './hbin.js';
import { Proton } from './particles.js';
import { text3d } from './text.js';
import { FXView, Pass } from './fx.js';
import G from './glsl.js';

export const LAB_TITLE = '// THE\nSHED ->';
export const LAB_COPY = 'my space for odd ideas, where small sketches grow into finished pieces';

const HEX_VS = `
uniform float time;
varying vec2 vGrid;
varying vec3 vWN;
varying vec3 vWPos;
varying float vSeed;
void main() {
  mat4 im = instanceMatrix;
  vec4 c = im * vec4(0.0, 0.0, 0.0, 1.0);
  vGrid = c.xy;
  vSeed = fract(sin(dot(c.xy, vec2(12.9898, 78.233))) * 43758.5453);
  vec3 p = position;
  p.z += sin(time * 0.8 + c.x * 2.0 + c.y * 3.0) * 0.08;
  vec4 wp = modelMatrix * im * vec4(p, 1.0);
  vWPos = wp.xyz;
  vWN = normalize(mat3(modelMatrix) * mat3(im) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const HEX_FS = `
uniform float time;
uniform sampler2D tVideo;
uniform sampler2D tMatcap;
uniform vec4 uBounds;
uniform float uScroll;
varying vec2 vGrid;
varying vec3 vWN;
varying vec3 vWPos;
varying float vSeed;
${G['matcap.vs']}
void main() {
  vec3 n = normalize(vWN);
  vec2 g = (vGrid - uBounds.xy) / (uBounds.zw - uBounds.xy);
  vec3 v = normalize(cameraPosition - vWPos);
  float f = pow(1.0 - clamp(abs(dot(n, v)), 0.0, 1.0), 1.5);
  vec2 iuv = g + n.xy * 0.035;
  vec3 r = texture2D(tVideo, iuv + vec2(0.004, 0.0)).rgb;
  vec3 gg = texture2D(tVideo, iuv).rgb;
  vec3 b = texture2D(tVideo, iuv - vec2(0.004, 0.0)).rgb;
  vec3 img = vec3(r.r, gg.g, b.b);
  vec3 m = texture2D(tMatcap, reflectMatcap(vWPos, n)).rgb;
  vec3 col = img * (0.45 + 0.55 * m) * 0.9;
  col += m * f * 0.55;
  col += vec3(0.6, 0.8, 1.0) * pow(f, 3.0) * 0.4;
  col *= 0.75 + 0.25 * sin(time * 1.5 + vSeed * 6.28);
  float edge = smoothstep(0.0, 0.08, g.x) * smoothstep(1.0, 0.92, g.x) * smoothstep(0.0, 0.1, g.y) * smoothstep(1.0, 0.9, g.y);
  col *= mix(0.35, 1.0, edge);
  gl_FragColor = vec4(col, 1.0);
}`;

function badgeTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 420;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 420);
  g.strokeStyle = '#fff'; g.fillStyle = '#fff';
  const cx = 512, cy = 210;
  g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, 70, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 92, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 5;
  g.beginPath(); g.moveTo(cx - 120, cy); g.lineTo(cx - 30, cy); g.moveTo(cx + 30, cy); g.lineTo(cx + 120, cy); g.moveTo(cx, cy - 120); g.lineTo(cx, cy - 30); g.moveTo(cx, cy + 30); g.lineTo(cx, cy + 120); g.stroke();
  g.beginPath(); g.arc(cx, cy, 9, 0, Math.PI * 2); g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

export class Lab extends FXView {
  constructor(ctx) {
    super(ctx);
    this.name = 'lab';
    this.camGroup = new THREE.Group();
    this.layout = new THREE.Group();
    this.layout.scale.setScalar(2);
    this.scene.add(this.camGroup);
    this.camGroup.add(this.layout);
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.05, 500);
    this.camera.position.set(0, 1, 3);
    this.camRig = new THREE.Group();
    this.camRig.add(this.camera);
    this.layout.add(this.camRig);
    this.lookLocal = new THREE.Vector3(0, 1.05, -0.3);
    this.room = new THREE.Group();
    this.scene.add(this.room);
    this.roomInner = new THREE.Group();
    this.roomInner.scale.setScalar(2);
    this.room.add(this.roomInner);
    this.black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); this.black.needsUpdate = true;
    this.uniforms = { uRGBStrength: { value: 1 }, uVolumetricStrength: { value: 1 }, uContrast: { value: new THREE.Vector2(1, 1) }, tVolumetricBlur: { value: this.black } };
  }
  async load() {
    const c = this.ctx;
    const [gem, matcap, matcap3, ice] = await Promise.all([
      loadBin('assets/geometry/hexgrid/hexagon_gem.bin'), tex('assets/images/room/matcap-test.ktx2'), tex('assets/images/particle/matcap3.ktx2'), tex('assets/images/pbr/cracked_ice_basecolor.ktx2')
    ]);
    const WIDTH = 32, hw = 0.08 * Math.sqrt(3);
    const count = 25 * WIDTH;
    this.hexMat = new THREE.ShaderMaterial({
      vertexShader: HEX_VS, fragmentShader: HEX_FS,
      uniforms: { time: shared.time, tVideo: c.video.uniform, tMatcap: { value: matcap }, uBounds: { value: new THREE.Vector4(-hw * WIDTH * 0.5, -1.5, hw * WIDTH * 0.5, 1.5) }, uScroll: { value: 0 } }
    });
    this.hex = new THREE.InstancedMesh(gem, this.hexMat, count);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(0.08, 0.08, 0.08), p = new THREE.Vector3();
    let k = 0;
    for (let i = 0; i < 25; i++) for (let j = 0; j < WIDTH; j++) {
      p.set(hw * j - hw * WIDTH * 0.5 + 0.5 * hw * (i % 2), 0.12 * i - 1.5 + 0.06, 0);
      m.compose(p, q, s); this.hex.setMatrixAt(k++, m);
    }
    this.hex.frustumCulled = false;
    this.hexGroup = new THREE.Group();
    this.hexGroup.position.set(0.3, 0.44, -3);
    this.hexGroup.scale.set(0.75, 0.6, 0.8);
    this.hexGroup.add(this.hex);
    this.hex.renderOrder = 1.56;
    this.roomInner.add(this.hexGroup);

    this.waterMat = material('WaterCeilingShader.glsl', { tMap: { value: ice }, tVideo: c.video.uniform, uAlpha: { value: 1 } }, { side: THREE.DoubleSide });
    this.water = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.waterMat);
    this.water.position.set(-0.2, 1.97, -1);
    this.water.rotation.set(H.rad(90), 0, H.rad(10.59));
    this.water.scale.setScalar(20);
    this.water.renderOrder = 1.85;
    this.roomInner.add(this.water);

    this.badgeMat = material('LabLogoShader.glsl', { tMap: { value: badgeTexture() }, uAlpha: { value: 0.6 } }, { transparent: true, additive: true, depthTest: false, depthWrite: false });
    this.badge = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.badgeMat);
    this.badge.position.set(-0.75, 0.46, -1.6);
    this.badge.scale.set(1.56, 0.64, 1);
    this.badge.renderOrder = 1.42;
    this.roomInner.add(this.badge);

    const fu = { tFluid: c.fluidU.tFluid, tFluidMask: c.fluidU.tFluidMask, uMouse: c.vcU.uMouse };
    this.title = await text3d('NBArchitektStd-Light', LAB_TITLE, { size: 0.058, lineHeight: 1.2, letterSpacing: 0.01, align: 'right', additive: true }, fu);
    this.title.position.set(-0.4, 0.42, -2);
    this.title.scale.set(2.55, 2.1, 2);
    this.title.material.depthTest = false;
    this.title.material.uniforms.uAlpha.value = 0.7;
    this.title.renderOrder = 20;
    this.copy = await text3d('NBArchitektStd-Bold', LAB_COPY, { size: 0.025, lineHeight: 2, width: 0.45, align: 'left', additive: true }, fu);
    this.copy.position.set(0.38, 0.41, -2);
    this.copy.scale.set(2, 1.71, 1);
    this.copy.material.depthTest = false;
    this.copy.material.uniforms.uAlpha.value = 0.7;
    this.copy.renderOrder = 21;
    this.roomInner.add(this.title, this.copy);

    const fp = new Float32Array(32 * 32 * 3);
    for (let i = 0; i < 1024; i++) { const on = i < 50; fp[i * 3] = on ? (Math.random() * 2 - 1) * 3 : 0; fp[i * 3 + 1] = on ? Math.random() * 1.8 : -50; fp[i * 3 + 2] = on ? -2 - Math.random() * 2 : 0; }
    this.floatProton = new Proton(c.renderer, { positions: fp, size: 32 });
    this.floatMat = material('WaterParticles.glsl', { tPos: { value: this.floatProton.tOrigin }, tPointColor: { value: this.floatProton.tColor }, tMap: { value: matcap3 }, DPR: shared.DPR }, { transparent: true, additive: true, depthWrite: false });
    this.floaters = new THREE.Points(this.floatProton.geometry, this.floatMat);
    this.floaters.frustumCulled = false;
    this.floaters.renderOrder = 1.7;
    this.roomInner.add(this.floaters);

    this.composite = new Pass('CleanRoomComposite.fs', Object.assign({ tDiffuse: { value: this.sceneRT.texture } }, this.uniforms));
  }
  resize(w, h, dpr) {
    super.resize(w, h, dpr);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
  update(dt) {
    const sp = this.scrollProgress;
    if (sp == null || !this.composite) return;
    this.room.rotation.y = H.rad(-15) * (-0.5 + sp);
    this.camGroup.position.y = -1.41 + 1.28 * this.cameraMove * this.scrollNormal;
    this.room.position.y = 0;
    this.scene.updateMatrixWorld(true);
    const look = this.lookLocal.clone().applyMatrix4(this.layout.matrixWorld);
    this.camera.lookAt(look);
    this.camera.updateMatrixWorld(true);
    this.hexMat.uniforms.uScroll.value = sp;
  }
  draw(renderer) {
    if (!this.composite) { renderer.setRenderTarget(this.rt); renderer.setClearColor(0x000000, 1); renderer.clear(); return; }
    renderer.setRenderTarget(this.sceneRT);
    renderer.setClearColor(0x000000, 1);
    renderer.clear();
    renderer.render(this.scene, this.camera);
    this.composite.render(renderer, this.rt, this.rt.width, this.rt.height);
  }
}
