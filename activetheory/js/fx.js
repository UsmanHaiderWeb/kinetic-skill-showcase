import * as THREE from 'three';
import { build, shared } from './hydra.js';

const quad = new THREE.PlaneGeometry(2, 2);
const cam = new THREE.Camera();

export class Pass {
  constructor(name, uniforms = {}, opts = {}) {
    const { vertexShader, fragmentShader } = build(name, opts);
    this.res = { value: new THREE.Vector2(1, 1) };
    this.u = Object.assign({ time: shared.time, HZ: shared.HZ }, uniforms, { resolution: this.res });
    this.mat = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: this.u, depthTest: false, depthWrite: false, transparent: !!opts.transparent });
    this.mat.extensions = { derivatives: true };
    this.scene = new THREE.Scene();
    this.mesh = new THREE.Mesh(quad, this.mat);
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);
  }
  render(renderer, target, w, h) {
    this.res.value.set(w, h);
    renderer.setRenderTarget(target);
    renderer.render(this.scene, cam);
  }
}

export class FXView {
  constructor(ctx) {
    this.ctx = ctx;
    this.scene = new THREE.Scene();
    this.rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    this.sceneRT = new THREE.WebGLRenderTarget(4, 4, { samples: 0 });
    this.scrollProgress = null;
    this.scrollNormal = 1;
  }
  resize(w, h, dpr) {
    this.w = w; this.h = h; this.dpr = dpr;
    this.rt.setSize(Math.round(w * dpr), Math.round(h * dpr));
    this.sceneRT.setSize(Math.round(w * dpr), Math.round(h * dpr));
  }
  update() {}
  draw() {}
}
