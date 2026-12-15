import * as THREE from 'three';
import G from './glsl.js';

const quad = new THREE.PlaneGeometry(2, 2);
const cam = new THREE.Camera();

function pass(fs, uniforms) {
  const m = new THREE.ShaderMaterial({ vertexShader: G['fluidBase.vs'], fragmentShader: fs, uniforms, depthTest: false, depthWrite: false });
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(quad, m));
  return { m, s, u: uniforms };
}

function fbo(w, h, filter) {
  const o = { type: THREE.HalfFloatType, minFilter: filter, magFilter: filter, depthBuffer: false, format: THREE.RGBAFormat };
  const a = new THREE.WebGLRenderTarget(w, h, o), b = new THREE.WebGLRenderTarget(w, h, o);
  const f = { read: a, write: b, uniform: { value: a.texture }, swap() { const t = f.read; f.read = f.write; f.write = t; f.uniform.value = f.read.texture; } };
  return f;
}

export class Fluid {
  constructor(renderer, sim = 256, dye = 512) {
    this.r = renderer;
    this.sim = sim; this.dye = dye;
    this.cfg = { DENSITY: 0.97, VELOCITY: 0.98, PRESSURE: 0.8, ITER: 5, CURL: 30 };
    const L = THREE.LinearFilter, N = THREE.NearestFilter;
    this.density = fbo(dye, dye, L);
    this.velocity = fbo(sim, sim, L);
    this.divergence = fbo(sim, sim, N);
    this.curlF = fbo(sim, sim, N);
    this.pressure = fbo(sim, sim, N);
    const ts = new THREE.Vector2(1 / sim, 1 / sim);
    const T = () => ({ value: null });
    this.curl = pass(G['curlShader.fs'], { texelSize: { value: ts }, uVelocity: T() });
    this.vort = pass(G['vorticityShader.fs'], { texelSize: { value: ts }, uVelocity: T(), uCurl: T(), curl: { value: 30 }, dt: { value: 1 / 60 } });
    this.div = pass(G['divergenceShader.fs'], { texelSize: { value: ts }, uVelocity: T() });
    this.clear = pass(G['clearShader.fs'], { texelSize: { value: ts }, uTexture: T(), value: { value: 0.8 } });
    this.press = pass(G['pressureShader.fs'], { texelSize: { value: ts }, uPressure: T(), uDivergence: T() });
    this.grad = pass(G['gradientSubtractShader.fs'], { texelSize: { value: ts }, uPressure: T(), uVelocity: T() });
    this.adv = pass(G['advectionShader.fs'], { texelSize: { value: ts.clone() }, uVelocity: T(), uSource: T(), dt: { value: 1 / 60 }, dissipation: { value: 0.98 } });
    this.splat = pass(G['splatShader.fs'], { texelSize: { value: ts }, uTarget: T(), aspectRatio: { value: 1 }, color: { value: new THREE.Vector3() }, bgColor: { value: new THREE.Vector3() }, point: { value: new THREE.Vector2() }, prevPoint: { value: new THREE.Vector2() }, radius: { value: 0.1 }, canRender: { value: 1 }, uAdd: { value: 1 } });
    this.display = pass(G['displayShader.fs'], { texelSize: { value: new THREE.Vector2() }, uTexture: T() });
    this.mask = new THREE.WebGLRenderTarget(512, 512, { depthBuffer: false });
    this.last = new THREE.Vector2(-1, -1);
    this.mouse = new THREE.Vector2(-1, -1);
    this.lastSplat = 0;
    this.hz = 1;
    this.scale = 1;
  }
  run(p, target) { this.r.setRenderTarget(target); this.r.render(p.s, cam); }
  hzp(v) { return v === 0 ? 0 : Math.exp(Math.log(v) * this.hz); }
  input(x, y, dx, dy, radius, now, w, h) {
    const sp = this.splat.u;
    sp.uTarget.value = this.velocity.read.texture;
    sp.radius.value = radius / 200;
    sp.aspectRatio.value = w / h;
    const p = new THREE.Vector2(x / w, 1 - y / h);
    if (now - this.lastSplat > 50) sp.prevPoint.value.copy(p); else sp.prevPoint.value.copy(sp.point.value);
    this.lastSplat = now;
    sp.point.value.copy(p);
    sp.color.value.set(dx, -dy, 1);
    sp.uAdd.value = 1;
    this.run(this.splat, this.velocity.write); this.velocity.swap();
    sp.uTarget.value = this.density.read.texture;
    sp.color.value.set(1, 1, 1);
    this.run(this.splat, this.density.write); this.density.swap();
  }
  update(now, w, h, hz) {
    this.hz = hz;
    if (this.mouse.x >= 0) {
      if (this.last.x < 0) this.last.copy(this.mouse);
      const len = this.mouse.distanceTo(this.last);
      let size = Math.min(60, Math.max(0, len / 5 * 60)) * 0.6;
      const delta = Math.min(10, Math.max(0, len / 15 * 10));
      if (len > 0.01) this.input(this.mouse.x, this.mouse.y, (this.mouse.x - this.last.x) * delta, (this.mouse.y - this.last.y) * delta, size * this.scale, now, w, h);
      this.last.copy(this.mouse);
    }
    this.curl.u.uVelocity.value = this.velocity.read.texture; this.run(this.curl, this.curlF.write); this.curlF.swap();
    this.vort.u.uVelocity.value = this.velocity.read.texture; this.vort.u.uCurl.value = this.curlF.read.texture; this.vort.u.curl.value = this.cfg.CURL;
    this.run(this.vort, this.velocity.write); this.velocity.swap();
    this.div.u.uVelocity.value = this.velocity.read.texture; this.run(this.div, this.divergence.write); this.divergence.swap();
    this.clear.u.uTexture.value = this.pressure.read.texture; this.clear.u.value.value = this.hzp(this.cfg.PRESSURE); this.run(this.clear, this.pressure.write); this.pressure.swap();
    this.press.u.uDivergence.value = this.divergence.read.texture;
    for (let i = 0; i < this.cfg.ITER; i++) { this.press.u.uPressure.value = this.pressure.read.texture; this.run(this.press, this.pressure.write); this.pressure.swap(); }
    this.grad.u.uPressure.value = this.pressure.read.texture; this.grad.u.uVelocity.value = this.velocity.read.texture; this.run(this.grad, this.velocity.write); this.velocity.swap();
    const a = this.adv.u;
    a.texelSize.value.set(1 / this.sim, 1 / this.sim); a.uVelocity.value = this.velocity.read.texture; a.uSource.value = this.velocity.read.texture; a.dissipation.value = this.hzp(this.cfg.VELOCITY);
    this.run(this.adv, this.velocity.write); this.velocity.swap();
    a.texelSize.value.set(1 / this.dye, 1 / this.dye); a.uVelocity.value = this.velocity.read.texture; a.uSource.value = this.density.read.texture; a.dissipation.value = this.hzp(this.cfg.DENSITY);
    this.run(this.adv, this.density.write); this.density.swap();
    this.display.u.uTexture.value = this.density.read.texture;
    this.run(this.display, this.mask);
    this.r.setRenderTarget(null);
  }
  get velocityTex() { return this.velocity.read.texture; }
  get maskTex() { return this.mask.texture; }
}
