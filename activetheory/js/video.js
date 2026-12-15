import * as THREE from 'three';
import G from './glsl.js';
import { shared, tests } from './hydra.js';

const FS = `
uniform float time;
varying vec2 vUv;
${tests(G['simplenoise.glsl'])}
vec3 pal(float t) {
  vec3 a = vec3(0.85, 0.22, 0.32);
  vec3 b = vec3(0.12, 0.80, 0.95);
  vec3 c = vec3(0.22, 0.30, 0.95);
  vec3 d = vec3(0.10, 0.10, 0.13);
  vec3 e = vec3(0.60, 0.25, 0.80);
  t = fract(t) * 5.0;
  if (t < 1.0) return mix(a, b, t);
  if (t < 2.0) return mix(b, c, t - 1.0);
  if (t < 3.0) return mix(c, d, t - 2.0);
  if (t < 4.0) return mix(d, e, t - 3.0);
  return mix(e, a, t - 4.0);
}
void main() {
  vec2 uv = vUv;
  float t = time * 0.06;
  float scene = floor(time / 4.0);
  float n1 = cnoise(vec3(uv * vec2(2.2, 1.4), t + scene * 3.1));
  float n2 = cnoise(vec3(uv * vec2(4.0, 3.0) + 7.0, t * 1.7 + scene));
  float n3 = cnoise(vec3(uv * 9.0, t * 3.0));
  vec3 col = pal(n1 * 0.5 + scene * 0.21 + uv.x * 0.15);
  float lum = smoothstep(-0.35, 0.65, n2) * 0.8 + 0.15;
  lum *= 0.75 + n3 * 0.25;
  col *= lum;
  col += pal(n2 + 0.4 + scene * 0.13) * smoothstep(0.45, 0.8, n1) * 0.6;
  col *= 0.85 + 0.15 * sin(time * 0.7);
  gl_FragColor = vec4(col, 1.0);
}`;

export class ProcVideo {
  constructor(renderer) {
    this.r = renderer;
    this.rt = new THREE.WebGLRenderTarget(256, 144, { depthBuffer: false });
    this.rt.texture.wrapS = this.rt.texture.wrapT = THREE.RepeatWrapping;
    this.mat = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position,1.0); }', fragmentShader: FS, uniforms: { time: shared.time }, depthTest: false, depthWrite: false });
    this.scene = new THREE.Scene();
    this.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat));
    this.cam = new THREE.Camera();
    this.uniform = { value: this.rt.texture };
    this.frame = 0;
  }
  update() {
    if (this.frame++ % 2) return;
    this.r.setRenderTarget(this.rt);
    this.r.render(this.scene, this.cam);
    this.r.setRenderTarget(null);
  }
}
