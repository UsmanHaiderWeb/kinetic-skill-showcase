import * as THREE from 'three';
import { build, shared, tween } from './hydra.js';

function mat(name, uniforms) {
  const { vertexShader, fragmentShader } = build(name);
  const m = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: Object.assign({ time: shared.time, resolution: shared.resolution, HZ: shared.HZ }, uniforms), transparent: true, depthTest: false, depthWrite: false });
  m.extensions = { derivatives: true };
  return m;
}

export class Nav {
  constructor(el, ctx) {
    this.el = el;
    this.ctx = ctx;
    this.canvas = el.querySelector('canvas');
    this.r = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true, premultipliedAlpha: false });
    this.r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.r.setPixelRatio(1.25);
    this.r.setSize(340, 320, false);
    this.scene = new THREE.Scene();
    this.cam = new THREE.OrthographicCamera(0, 340, 0, -320, -1, 1);
    this.bgU = { uColor: { value: new THREE.Color('#111111') }, uAlpha: { value: 1 }, uBottom: { value: 0 }, uDisabled: { value: 0 }, uScroll: { value: 0 }, uHeight: { value: 0.14 }, uScrollDelta: { value: 0 }, uUIColor: { value: new THREE.Color() }, uUIBlend: { value: 0 } };
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(340, 320), mat('NavBGShader.glsl', this.bgU));
    bg.position.set(170, -160, 0);
    this.scene.add(bg);
    this.auU = { uColor: { value: new THREE.Color('#ffffff') }, uAlpha: { value: 0 }, uScroll: { value: 0 }, uAmplitude: { value: 0 }, uHover: { value: 0 } };
    const au = new THREE.Mesh(new THREE.PlaneGeometry(50, 40), mat('NavAudioShader.glsl', this.auU));
    this.audio = au;
    this.scene.add(au);
    this.alpha = { v: 0.001 };
    el.style.opacity = 0.001;
  }
  show() {
    tween(this.alpha, 'v', 1, 2000, 'easeInOutSine', 1000);
    tween(this.auU.uAlpha, 'value', 1, 2000, 'easeInOutSine');
  }
  update(dt) {
    const d = this.ctx.vcU.uScrollDelta.value;
    this.bgU.uScroll.value = this.ctx.vcU.uScroll.value;
    this.bgU.uScrollDelta.value = d;
    this.auU.uScroll.value = this.ctx.vcU.uScroll.value;
    const ty = 320 * 0.475 + 4.5 * d;
    this.audio.position.set(170 - 25 - 13 + 25, -(ty - 12 + 20), 0);
    this.el.style.setProperty('--ty', ty + 'px');
    this.el.style.opacity = this.alpha.v;
    this.r.render(this.scene, this.cam);
  }
}
