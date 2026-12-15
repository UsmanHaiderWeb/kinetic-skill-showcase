import * as THREE from 'three';
import { material, H, shared } from './hydra.js';
import { tex } from './assets.js';
import { loadBin } from './hbin.js';
import { Proton } from './particles.js';
import { FXView } from './fx.js';

export const PROJECTS = [
  { title: 'Tide 21', client: 'Harbour Lab', color: 'ba7cde' },
  { title: 'Helios', client: 'Sunfield', color: 'e0192c' },
  { title: 'Quiet Forests', client: 'Greenline', color: '447e08' },
  { title: 'Drifter', client: 'Orbit Co', color: 'd6824c' },
  { title: 'Glass Orchard', client: 'Northwind', color: '48bdb5' },
  { title: 'Night Runner', client: 'Arcadia', color: '3c00e3' },
  { title: 'Signal Bloom', client: 'Fieldwork', color: 'e180fc' },
  { title: 'Low Orbit', client: 'Kestrel', color: 'a9233b' },
  { title: 'Kite Day', client: 'Paperworks', color: '02305d' },
  { title: 'Moth & Lamp', client: 'Lantern', color: '531bab' },
  { title: 'Salt Road', client: 'Mariner', color: 'ffa147' },
  { title: 'Pulse Arena', client: 'Volta', color: '016fd4' },
  { title: 'Velvet Room', client: 'Marlow', color: 'aef3a9' },
  { title: 'Paper Comets', client: 'Skyward', color: 'feb343' }
];

function rnd(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

function stillTexture(p, i) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  const col = new THREE.Color('#' + p.color);
  const r = rnd(i + 3);
  const hsl = {}; col.getHSL(hsl);
  const css = (h, s, l, a = 1) => `hsla(${(h * 360) | 0},${(s * 100) | 0}%,${(l * 100) | 0}%,${a})`;
  const bg = g.createLinearGradient(0, 0, 512, 512);
  bg.addColorStop(0, css(hsl.h, hsl.s * 0.6, 0.12));
  bg.addColorStop(1, css(hsl.h + 0.08, hsl.s * 0.5, 0.05));
  g.fillStyle = bg; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 9; k++) {
    const x = r() * 512, y = r() * 512, rad = 60 + r() * 220;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const l = 0.2 + r() * 0.25, h = hsl.h + (r() - 0.5) * 0.15;
    gr.addColorStop(0, css(h, hsl.s * 0.45, l, 0.5));
    gr.addColorStop(1, css(h, hsl.s, l, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  }
  g.globalAlpha = 0.18;
  g.strokeStyle = css(hsl.h + 0.5, 0.3, 0.8);
  for (let k = 0; k < 14; k++) { g.lineWidth = 1 + r() * 3; g.beginPath(); const y = r() * 512; g.moveTo(0, y); g.bezierCurveTo(170, y + (r() - 0.5) * 200, 340, y + (r() - 0.5) * 200, 512, y + (r() - 0.5) * 120); g.stroke(); }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function wrap(g, text, max) {
  const words = text.split(' '), lines = [];
  let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > max && line) { lines.push(line); line = w; } else line = t; }
  lines.push(line);
  return lines;
}

function uiTexture(p) {
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024);
  const size = Math.round(0.9 * H.range(p.title.length, 5, 20, 130, 100, true));
  g.font = `400 ${size}px nbarchitekt`;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
  const lines = wrap(g, p.title.toUpperCase(), 820);
  const lh = size * 1.1;
  const y0 = 540 - (lines.length - 1) * lh * 0.5;
  lines.forEach((l, k) => g.fillText(l, 512, y0 + k * lh));
  g.font = '400 24px nbarchitekt';
  g.globalAlpha = 0.85;
  g.fillText(p.client.toUpperCase(), 512, y0 - size * 0.95);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
  return t;
}

export class Work extends FXView {
  constructor(ctx) {
    super(ctx);
    this.name = 'work';
    this.rt = this.sceneRT;
    this.refA = new THREE.WebGLRenderTarget(4, 4);
    this.refB = new THREE.WebGLRenderTarget(4, 4);
    this.camGroup = new THREE.Group();
    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 1000);
    this.camera.position.set(0, 0, 2);
    this.camGroup.add(this.camera);
    this.scene.add(this.camGroup);
    this.targets = [];
    this.cards = [];
    this.first = true;
    this.tq = new THREE.Quaternion();
    this.tp = new THREE.Vector3();
  }
  async load() {
    const c = this.ctx;
    await document.fonts.load('100px nbarchitekt').catch(() => {});
    const [spineGeo, chainGeo, cubeGeo, cloud, base, mro, matcap, normal, damagedMro, matcap3, env, water] = await Promise.all([
      loadBin('assets/geometry/spine/spine.bin'), loadBin('assets/geometry/work/chainlink.bin'), loadBin('assets/geometry/work/cube.bin'), loadBin('assets/geometry/particles/flower_spine-128.bin'),
      tex('assets/images/pbr/alien_cracked_2_basecolor.ktx2'), tex('assets/images/pbr/cliffs_MRO.ktx2'), tex('assets/images/room/matcap-test.ktx2'), tex('assets/images/pbr/damaged_road_normal.png'),
      tex('assets/images/pbr/damaged_road_mro.png'), tex('assets/images/particle/matcap3.ktx2'), tex('assets/images/work/env1.ktx2'), tex('assets/images/tree_room/waternormals.jpg')
    ]);
    const flat = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); flat.needsUpdate = true;
    const tRef = this.tRef = { value: this.refB.texture };

    this.spineMat = material('SpineShader.glsl', {
      tBaseColor: { value: base }, tMRO: { value: mro }, tMatcap: { value: matcap }, tNormal: { value: normal }, tRefraction: tRef,
      uNormalStrength: { value: 0.19 }, uColor: { value: new THREE.Color('#d1fff4') }, uLight: { value: new THREE.Vector4(1, 1, 1, 0.4) }, uReflection: { value: new THREE.Vector2(2.7, 0.85) }
    });
    this.spine = new THREE.Group();
    this.spine.position.set(0, 3.446, 0);
    for (let i = 0; i < 40; i++) {
      const m = new THREE.Mesh(spineGeo, this.spineMat);
      m.scale.setScalar(3.5);
      m.position.y = -0.65 * i + 4;
      m.rotation.y = 0.4 * i;
      m.renderOrder = 5;
      this.spine.add(m);
    }
    this.scene.add(this.spine);

    this.chainMat = material('ChainShader.glsl', {
      tBaseColor: { value: damagedMro }, tMRO: { value: damagedMro }, tMatcap: { value: matcap }, tNormal: { value: flat }, tRefraction: tRef,
      uNormalStrength: { value: 1 }, uColor: { value: new THREE.Color('#ffffff') }, uLight: { value: new THREE.Vector4(1, 1, 1, 0.4) }, uReflection: { value: new THREE.Vector2(1, 0.5) }, uScroll: { value: 0 }
    });
    this.chain = new THREE.Group();
    this.chain.position.set(0, 3, 0);
    this.links = [];
    for (let i = 0; i < 80; i++) {
      const m = new THREE.Mesh(chainGeo, this.chainMat);
      m.position.y = -0.22 * i;
      m.scale.setScalar(2.6); m.scale.y *= 0.8;
      m.renderOrder = 4;
      this.chain.add(m); this.links.push(m);
    }
    this.scene.add(this.chain);

    this.proton = new Proton(c.renderer, { positions: cloud.attributes.positions.array, colors: cloud.attributes.colors.array, size: 128 });
    this.flowerMat = material('FlowerParticleShader.glsl', {
      tPos: { value: this.proton.tOrigin }, tPointColor: { value: this.proton.tColor }, tMap: { value: matcap3 }, tLightTexture: { value: null },
      uLightPos: { value: new THREE.Vector3() }, uTint: { value: new THREE.Color('#ffffff') }, DPR: shared.DPR, uScroll: { value: 0 }, uSizeBias: { value: 1.6 },
      uAnimate: { value: 0 }, uRotate: { value: 0 }, uSparkle: { value: 0 }
    });
    this.flower = new THREE.Points(this.proton.geometry, this.flowerMat);
    this.flower.frustumCulled = false;
    this.flower.position.set(0, -4.5, 0);
    this.flower.rotation.y = H.rad(100);
    this.flower.scale.set(0.38, 0.38, 0.6);
    this.flower.renderOrder = 6;
    this.scene.add(this.flower);

    const plane = new THREE.PlaneGeometry(1, 1, 32, 16);
    let angle = 0;
    const step = H.rad(50), yStep = 0.12 * Math.min(7, PROJECTS.length);
    PROJECTS.forEach((p, i) => {
      const group = new THREE.Group();
      group.position.set(3.8 * Math.cos(angle), 0, 3.8 * Math.sin(angle));
      const look = group.position.clone().multiplyScalar(2);
      group.lookAt(look);
      angle -= step;
      group.position.y = -yStep * i;
      look.y = -yStep * i;
      this.targets.push({ position: look, quaternion: group.quaternion.clone() });
      const color = new THREE.Color('#' + p.color);
      const mat = material('WorkItemShader.glsl', {
        tMap: { value: stillTexture(p, i) }, tVideo: c.video.uniform, tRefraction: tRef, tEnv: { value: env }, tNormal: { value: water },
        uFresnelPow: { value: 1 }, uDistortStrength: { value: 0 }, uRefractionRatio: { value: 1 }, uColor: { value: color }, uHover: { value: 0 },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) }, uVideoBlend: { value: 0 }, uScale: { value: new THREE.Vector2(1, 1) }, uPhone: { value: 0 }
      }, { transparent: true });
      const mesh = new THREE.Mesh(cubeGeo, mat);
      mesh.scale.set(4, 2.6, 1);
      mesh.rotation.z = Math.PI;
      const uiMat = material('WorkItemUIShader.glsl', {
        tMap: { value: uiTexture(p) }, uAlpha: { value: 1 }, uColor: { value: color }, uHover: { value: 0 }, uCamDistance: { value: 10 }
      }, { transparent: true, additive: true, depthWrite: false, side: THREE.DoubleSide });
      const ui = new THREE.Mesh(plane, uiMat);
      ui.scale.set(4, 2, 1);
      ui.frustumCulled = false;
      group.add(mesh, ui);
      this.scene.add(group);
      this.cards.push({ group, mesh, ui, mat, uiMat });
    });
    this.flowerRotation = 0;
  }
  resize(w, h, dpr) {
    super.resize(w, h, dpr);
    this.camera.aspect = w / h;
    this.camera.fov = 0.9 * w < h ? 55 : 35;
    this.camera.updateProjectionMatrix();
    this.refA.setSize(Math.round(w * dpr * 0.5), Math.round(h * dpr * 0.5));
    this.refB.setSize(Math.round(w * dpr * 0.5), Math.round(h * dpr * 0.5));
  }
  update(dt) {
    const sp = this.scrollProgress;
    if (sp == null || !this.flower) return;
    const c = this.ctx;
    const fu = this.flowerMat.uniforms;
    fu.uRotate.value = H.lerp(this.flowerRotation, fu.uRotate.value, 0.05, dt);
    fu.uScroll.value = sp;
    fu.uSparkle.value += 0.005 * dt * 60;
    this.chainMat.uniforms.uScroll.value = sp;
    this.links.forEach((m, i) => { m.rotation.y = H.rad(90) * i - sp * H.rad(360) * 4; });

    const sv = H.smooth(0.06, 0.94, sp);
    const n = this.targets.length;
    const seg = sv * (n - 1);
    const i1 = Math.floor(seg), i2 = Math.min(i1 + 1, n - 1), f = seg - i1;
    const t0 = this.targets[i1], t1 = this.targets[i2];
    this.tp.copy(t0.position).lerp(t1.position, f);
    this.tq.copy(t0.quaternion).slerp(t1.quaternion, f);
    this.tp.y += -1 * H.smooth(0, 0.15, sp);
    this.tp.y += 1 * H.smooth(1, 0.85, sp);
    if (this.first) { this.first = false; this.camGroup.position.copy(this.tp); this.camGroup.quaternion.copy(this.tq); }
    else {
      const k = 1 - Math.pow(0.8, dt * 60);
      this.camGroup.position.lerp(this.tp, k);
      this.camGroup.quaternion.slerp(this.tq, k);
    }
    const m = c.mouse.normal;
    const order = this.cards.map(cd => { cd.d = cd.group.position.distanceToSquared(this.camGroup.position); return cd; }).sort((a, b) => b.d - a.d);
    order.forEach((cd, i) => {
      cd.mesh.renderOrder = 10 + i * 2; cd.ui.renderOrder = 11 + i * 2;
      cd.mat.uniforms.uMouse.value.lerp(m, 1 - Math.pow(0.92, dt * 60));
      cd.uiMat.uniforms.uCamDistance.value = Math.sqrt(cd.d);
    });
  }
  draw(renderer) {
    if (!this.flower) { renderer.setRenderTarget(this.rt); renderer.clear(); return; }
    this.camGroup.updateMatrixWorld(true);
    this.cards.forEach(cd => { cd.group.visible = false; });
    this.tRef.value = this.refB.texture;
    renderer.setRenderTarget(this.refA);
    renderer.setClearColor(0x000000, 1);
    renderer.clear();
    renderer.render(this.scene, this.camera);
    const t = this.refA; this.refA = this.refB; this.refB = t;
    this.tRef.value = this.refB.texture;
    this.cards.forEach(cd => { cd.group.visible = true; });
    renderer.setRenderTarget(this.rt);
    renderer.clear();
    renderer.render(this.scene, this.camera);
  }
}
