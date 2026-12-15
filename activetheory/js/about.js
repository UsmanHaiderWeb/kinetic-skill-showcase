import * as THREE from 'three';
import { material, H } from './hydra.js';
import { tex } from './assets.js';
import { glyphGeometry } from './glyph.js';
import { text3d } from './text.js';
import { FXView } from './fx.js';

export const ABOUT_TITLE = 'Original\nDigital\nAdventures';
export const ABOUT_COPY = 'Started in 2016\n\nI mix narrative, code & motion as a one-person studio of curious makers\n\nA hand-built real-time toolkit keeps every project quick, playful and crafted with care to the frame';

export class About extends FXView {
  constructor(ctx) {
    super(ctx);
    this.name = 'about';
    this.camGroup = new THREE.Group();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 1000);
    this.camera.position.set(0, 0, 6);
    this.camGroup.add(this.camera);
    this.scene.add(this.camGroup);
    this.rotation = 0;
    this.delta = 0;
    this.prev = 0;
    this.refraction = new THREE.WebGLRenderTarget(4, 4);
  }
  async load() {
    const c = this.ctx;
    const [matcap, normal] = await Promise.all([tex('assets/images/room/matcap-test.ktx2'), tex('assets/images/pbr/jungle_soil_normal.png')]);
    this.logoMat = material('AboutLogoShader.glsl', {
      tMap: { value: matcap }, tVideo: c.video.uniform, tNormal: { value: normal }, tRefraction: { value: this.refraction.texture },
      uAlpha: { value: 1 }, uNormalScale: { value: 1 }, uScrollDelta: { value: 0 }, uVisible: { value: 1 }, uNormalStrength: { value: 0.24 }
    }, { transparent: true });
    this.logo = new THREE.Mesh(glyphGeometry(), this.logoMat);
    this.logo.scale.set(3, 3, 3.4);
    this.logo.rotation.x = H.rad(-8);
    this.logo.renderOrder = 3;
    this.scene.add(this.logo);
    const fu = { tFluid: c.fluidU.tFluid, tFluidMask: c.fluidU.tFluidMask, uMouse: c.vcU.uMouse };
    this.text = await text3d('NBArchitektStd-Regular', ABOUT_TITLE, { size: 0.5, lineHeight: 1.1, align: 'left' }, fu);
    this.text.position.set(-3, 0.265, -3);
    this.text.renderOrder = 1;
    this.copy = await text3d('NBArchitektStd-Regular', ABOUT_COPY, { size: 0.075, lineHeight: 2, width: 2 }, fu);
    this.copy.position.set(0.9, -0.674, -3);
    this.copy.renderOrder = 2;
    this.scene.add(this.text, this.copy);
  }
  resize(w, h, dpr) {
    super.resize(w, h, dpr);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.refraction.setSize(Math.round(w * dpr), Math.round(h * dpr));
  }
  update(dt) {
    const sp = this.scrollProgress;
    if (sp == null || !this.logo) return;
    const c = this.ctx;
    const md = c.mouse.down ? c.mouse.delta.x : 0;
    this.delta = H.lerp(md, this.delta, 0.07, dt);
    this.rotation += this.delta * 0.0025 * 0.5;
    this.logo.position.y = H.range(sp, -1, 1, 6, -2);
    this.logo.rotation.y = -H.rad(200) * (-0.5 + sp) + H.rad(60) + 2 * this.rotation;
    const dif = this.prev - sp;
    this.prev = sp;
    this.logoMat.uniforms.uScrollDelta.value = H.lerp(100 * dif, this.logoMat.uniforms.uScrollDelta.value, 0.1, dt);
    this.camGroup.position.y = this.cameraMove * this.scrollNormal;
    this.camGroup.updateMatrixWorld(true);
  }
  draw(renderer) {
    this.logo.visible = false;
    renderer.setRenderTarget(this.refraction);
    renderer.setClearColor(0x000000, 1);
    renderer.clear();
    renderer.render(this.scene, this.camera);
    this.logo.visible = true;
    renderer.setRenderTarget(this.rt);
    renderer.clear();
    renderer.render(this.scene, this.camera);
  }
}
