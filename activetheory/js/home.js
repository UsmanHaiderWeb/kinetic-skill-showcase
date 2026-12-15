import * as THREE from 'three';
import { material, H, tween, shared } from './hydra.js';
import { tex } from './assets.js';
import { loadBin } from './hbin.js';
import { Proton } from './particles.js';
import { glyphGeometry } from './glyph.js';
import { text3d } from './text.js';
import { FXView, Pass } from './fx.js';

export class Home extends FXView {
  constructor(ctx) {
    super(ctx);
    this.name = 'home';
    this.camGroup = new THREE.Group();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 1000);
    this.camera.position.set(0, 2, 40);
    this.camGroup.add(this.camera);
    this.scene.add(this.camGroup);
    this.lookLocal = new THREE.Vector3(0, 4.59, 0);
    this.rotation = 0;
    this.delta = new THREE.Vector2();
    this.uniforms = { uRGBStrength: { value: 0 }, uVolumetricStrength: { value: 1.1 }, uContrast: { value: new THREE.Vector2(0.98, 1.2) }, tVolumetricBlur: { value: null } };
    this.refraction = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true });
    this.volRT = new THREE.WebGLRenderTarget(4, 4);
    this.volA = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    this.volB = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
  }
  async load() {
    const c = this.ctx;
    const [matcap, matcap3, normal, cloud] = await Promise.all([
      tex('assets/images/room/matcap-test.ktx2'), tex('assets/images/particle/matcap3.ktx2'), tex('assets/images/pbr/alien_cracked_2_normal.png'), loadBin('assets/geometry/particles/forest-128.bin')
    ]);
    this.pt = new THREE.Group();
    this.scene.add(this.pt);
    this.simU = { uScroll: { value: 0 }, uVisible: { value: 0 } };
    this.proton = new Proton(c.renderer, {
      positions: cloud.attributes.positions.array, colors: cloud.attributes.colors.array, size: 128, fluid: c.fluidU, uniforms: this.simU,
      decl: 'uniform float uScroll; uniform float uVisible;',
      project: 'float funnel = smoothstep(8.0, 5.0, length(ppos.xz)); float sm = smoothstep(0.9, 0.0, uScroll) * mix(2.0, mix(27.0, -10.0, 1.0 - uVisible), pow(random.y, mix(40.0, 2.0, funnel))); ppos.y += (1.0 - uVisible) * 10.0 * random.w + sm; ppos.x += cos(sm * 0.4); ppos.z += sin(sm * 0.4);'
    });
    this.pmat = material('ParticleTestShader.glsl', {
      tPos: this.proton.tPos, tPointColor: { value: this.proton.tColor }, tMap: { value: matcap3 }, tVideo: c.video.uniform,
      tLightTexture: { value: null }, uLightPos: { value: new THREE.Vector3() }, uTint: { value: new THREE.Color('#61c2ff') }, uLogoPos: { value: new THREE.Vector3() },
      DPR: shared.DPR, uScroll: { value: 0 }, uVisible: { value: 1 }, uPulse: { value: 0 }, uSizeBias: { value: 1.6 }
    }, { transparent: true, depthWrite: true });
    this.particles = new THREE.Points(this.proton.geometry, this.pmat);
    this.particles.frustumCulled = false;
    this.particles.renderOrder = 0;
    this.pgroup = new THREE.Group();
    this.pgroup.position.set(0.244, 0, 0);
    this.pgroup.add(this.particles);
    this.pt.add(this.pgroup);
    this.particles.layers.enable(1);

    this.logoMat = material('HomeLogoShader.glsl', {
      tMap: { value: matcap }, tVideo: c.video.uniform, tNormal: { value: normal }, tRefraction: { value: this.refraction.texture },
      uAlpha: { value: 1 }, uNormalScale: { value: 1 }, uScrollDelta: c.vcU.uScrollDelta, uVisible: { value: 0 }, uScroll: { value: 0 }, uFooter: { value: 0 }, uPhone: { value: 0 }
    }, { transparent: true });
    this.logo = new THREE.Mesh(glyphGeometry(), this.logoMat);
    this.logo.scale.set(5.64, 5.64, 7);
    this.logo.position.set(0, 5, 0);
    this.logo.renderOrder = 6;
    this.pt.add(this.logo);

    const tube = new THREE.CylinderGeometry(0.1, 0.1, 20, 10, 100);
    this.columns = [0, 3].map((off, i) => {
      const m = material('HomeColumnShader.glsl', {
        tMap: { value: matcap }, tVideo: c.video.uniform, tRefraction: { value: this.refraction.texture },
        uAlpha: { value: 1 }, uVisible: { value: 0 }, uOffset: { value: off }, uDirection: { value: 1 }
      }, { transparent: true });
      const mesh = new THREE.Mesh(tube, m);
      mesh.renderOrder = 7 + i;
      mesh.frustumCulled = false;
      this.pt.add(mesh);
      return mesh;
    });

    this.videoMat = material('HomeVideoShader.glsl', { tMap: c.video.uniform, uAlpha: { value: 0.55 } }, { transparent: true, additive: true, depthWrite: true });
    this.videoPlane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 100, 50), this.videoMat);
    this.videoPlane.scale.set(32, 18, 1);
    this.videoPlane.position.set(0, 7.5, 0);
    this.videoPlane.renderOrder = 4;
    this.videoPlane.layers.enable(1);
    this.videoPlane.layers.enable(2);
    this.pt.add(this.videoPlane);

    this.scrollText = await text3d('NBArchitektStd-Regular', 'Scroll down', { size: 0.28, lineHeight: 1.1, align: 'center', color: '#7dc2f0', additive: true }, { tFluid: c.fluidU.tFluid, tFluidMask: c.fluidU.tFluidMask, uMouse: c.vcU.uMouse });
    this.scrollText.position.set(0, 39, 0);
    this.scrollText.material.uniforms.uAlpha.value = 0;
    this.scrollText.renderOrder = 3;
    this.scene.add(this.scrollText);

    this.blurX = new Pass('LightBlur.fs', { tDiffuse: { value: null }, uDir: { value: new THREE.Vector2(1.5 * 0.2, 0) } });
    this.blurY = new Pass('LightBlur.fs', { tDiffuse: { value: null }, uDir: { value: new THREE.Vector2(0, 1.5 * 0.2) } });
    this.vol = new Pass('VolumetricLight.fs', { tDiffuse: { value: null }, lightPos: { value: new THREE.Vector2(0.5, 0.5) }, fExposure: { value: 0.86 }, fDecay: { value: 0.8 }, fDensity: { value: 0.22 }, fWeight: { value: 0.34 }, fClamp: { value: 1 } });
    this.uniforms.tVolumetricBlur.value = this.volB.texture;
    this.composite = new Pass('HomeComposite.fs', Object.assign({ tDiffuse: { value: null } }, this.uniforms));
    c.onLoadFinished(() => tween(this.scrollText.material.uniforms.uAlpha, 'value', 0.6, 5000, 'easeInOutSine', 5000));
  }
  resize(w, h, dpr) {
    super.resize(w, h, dpr);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.refraction.setSize(Math.round(w * dpr * 0.5), Math.round(h * dpr * 0.5));
    const vw = Math.max(4, Math.round(w * dpr * 0.2)), vh = Math.max(4, Math.round(h * dpr * 0.2));
    this.volRT.setSize(vw, vh); this.volA.setSize(vw, vh); this.volB.setSize(vw, vh);
  }
  update(dt) {
    const sp = this.scrollProgress;
    if (sp == null || !this.logo) return;
    const c = this.ctx;
    const visibleV = c.vc.visibleV;
    this.camGroup.position.y = H.range(sp, 0, 1, 40, -7);
    this.camGroup.position.z = H.range(visibleV, 0, 1, -30, 5) - 15 * (1 - sp);
    this.camera.position.y = H.range(sp, 0, 1, 4.5, 2.5);
    if (sp > 0.2 && !this.scrollOut) { this.scrollOut = true; tween(this.scrollText.material.uniforms.uAlpha, 'value', 0, 500, 'easeOutSine'); }
    const scrollTarget = H.rad(90) - H.rad(190 * sp);
    const md = c.mouse.down ? c.mouse.delta : new THREE.Vector2();
    this.delta.x = H.lerp(md.x, this.delta.x, 0.07, dt);
    this.rotation += this.delta.x * 0.0025;
    this.pgroup.rotation.y = H.rad(-20) + this.rotation + scrollTarget;
    const pu = this.pmat.uniforms;
    pu.uScroll.value = sp;
    pu.uVisible.value = H.smooth(0, 0.92, visibleV);
    this.simU.uScroll.value = pu.uScroll.value; this.simU.uVisible.value = pu.uVisible.value;
    if (c.mouse.down) pu.uPulse.value = 0;
    pu.uPulse.value += 0.001;
    this.logo.position.y = this.camGroup.position.y + 4.5 - 0.6 * (1 - visibleV);
    this.logo.rotation.y = H.rad(270) + 2 * (this.rotation + scrollTarget) + H.rad(210) * Math.pow(1 - visibleV, 1.2);
    this.logoMat.uniforms.uVisible.value = H.smooth(0.5, 1, visibleV);
    pu.uLogoPos.value.copy(this.logo.position);
    pu.uLogoPos.value.x += 1;
    pu.uLogoPos.value.z += 2;
    for (const col of this.columns) {
      col.position.y = this.logo.position.y - 10;
      col.rotation.y = this.logo.rotation.y;
      col.material.uniforms.uVisible.value = H.smooth(0.5, 1, visibleV);
    }
    this.camGroup.updateMatrixWorld(true);
    const look = this.lookLocal.clone().applyMatrix4(this.camGroup.matrixWorld);
    this.camera.lookAt(look);
    this.camera.updateMatrixWorld(true);
    this.proton.update(this.particles, this.camera);
  }
  draw(renderer) {
    const cam = this.camera;
    this.logo.visible = false; this.columns.forEach(m => m.visible = false); this.scrollText.visible = false;
    cam.layers.set(1);
    renderer.setRenderTarget(this.refraction);
    renderer.setClearColor(0x000000, 1);
    renderer.clear();
    renderer.render(this.scene, cam);
    cam.layers.set(2);
    renderer.setRenderTarget(this.volRT);
    renderer.clear();
    renderer.render(this.scene, cam);
    cam.layers.set(0);
    this.logo.visible = true; this.columns.forEach(m => m.visible = true); this.scrollText.visible = true;
    const lp = this.logo.getWorldPosition(new THREE.Vector3()).project(cam);
    this.vol.u.lightPos.value.set(lp.x * 0.5 + 0.5, lp.y * 0.5 + 0.5);
    this.blurX.u.tDiffuse.value = this.volRT.texture; this.blurX.render(renderer, this.volA, this.volA.width, this.volA.height);
    this.blurY.u.tDiffuse.value = this.volA.texture; this.blurY.render(renderer, this.volB, this.volB.width, this.volB.height);
    this.vol.u.tDiffuse.value = this.volB.texture; this.vol.render(renderer, this.volA, this.volA.width, this.volA.height);
    this.uniforms.tVolumetricBlur.value = this.volA.texture;
    cam.layers.enableAll();
    cam.layers.disable(1); cam.layers.disable(2);
    cam.layers.enable(0);
    renderer.setRenderTarget(this.sceneRT);
    renderer.clear();
    renderer.render(this.scene, cam);
    this.composite.u.tDiffuse.value = this.sceneRT.texture;
    this.composite.render(renderer, this.rt, this.rt.width, this.rt.height);
  }
}
