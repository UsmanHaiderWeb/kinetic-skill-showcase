import * as THREE from 'three';
import { H } from './hydra.js';
import { Home } from './home.js';

export class Footer extends Home {
  constructor(ctx) {
    super(ctx);
    this.name = 'footer';
    this.camera.position.set(0, -1.03, 40);
    this.lookLocal = new THREE.Vector3(0, 0, 0);
    this.uniforms.uContrast.value.set(1, 1);
    this.uniforms.uVolumetricStrength.value = 1;
  }
  async load() {
    await super.load();
    this.scene.remove(this.scrollText);
    this.pt.scale.set(-1, -1, 1);
    this.pt.position.set(0, 22, 0);
    this.videoPlane.rotation.z = Math.PI;
    this.videoPlane.position.y += 1;
    this.videoMat.uniforms.uAlpha.value = 0.5;
    this.columns.forEach(m => { m.material.uniforms.uAlpha.value = 0.6; });
    this.logoMat.uniforms.uFooter.value = 1;
  }
  update(dt) {
    const sp = this.scrollProgress;
    if (sp == null || !this.logo) return;
    const c = this.ctx;
    const progress = 1 - sp;
    this.camGroup.position.y = H.range(sp, 0, 1, 26, -20);
    this.camGroup.position.z = -5 * sp;
    const md = c.mouse.down ? c.mouse.delta : new THREE.Vector2();
    this.delta.x = H.lerp(md.x, this.delta.x, 0.07, dt);
    this.rotation += this.delta.x * 0.0025;
    const scrollTarget = H.rad(180) + H.rad(180 * progress);
    this.pgroup.rotation.y = H.rad(130) - (this.rotation + scrollTarget);
    const pu = this.pmat.uniforms;
    pu.uScroll.value = progress;
    pu.uVisible.value = 1;
    this.simU.uScroll.value = progress; this.simU.uVisible.value = 1;
    pu.uPulse.value += 0.001;
    this.logo.position.y = H.range(progress, 0, 1, 32, -12) + 10;
    this.logo.rotation.set(H.rad(180), H.rad(90) + 2 * (this.rotation + scrollTarget), 0);
    this.logoMat.uniforms.uVisible.value = 1;
    pu.uLogoPos.value.copy(this.logo.position);
    pu.uLogoPos.value.y = -pu.uLogoPos.value.y + 22;
    for (const col of this.columns) {
      col.position.y = this.logo.position.y - 10;
      col.rotation.y = this.logo.rotation.y;
      col.material.uniforms.uVisible.value = 1;
    }
    document.documentElement.classList.toggle('atend', sp > 0.7);
    this.camGroup.updateMatrixWorld(true);
    const look = this.lookLocal.clone().applyMatrix4(this.camGroup.matrixWorld);
    this.camera.lookAt(look);
    this.camera.updateMatrixWorld(true);
    this.proton.update(this.particles, this.camera);
  }
}
