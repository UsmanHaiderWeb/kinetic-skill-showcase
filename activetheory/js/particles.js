import * as THREE from 'three';
import G from './glsl.js';
import { shared, tests } from './hydra.js';

const SIM_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }';

export class Proton {
  constructor(renderer, { positions, colors, size = 128, fluid = null, mouseStrength = 100, extra = '', uniforms = {}, decl = '', project = '' }) {
    this.r = renderer;
    this.size = size;
    const n = size * size;
    const origin = new Float32Array(n * 4), target = new Float32Array(n * 4), col = new Float32Array(n * 4), attr = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      target[i * 4] = positions[i * 3]; target[i * 4 + 1] = positions[i * 3 + 1]; target[i * 4 + 2] = positions[i * 3 + 2]; target[i * 4 + 3] = 1;
      origin[i * 4] = positions[i * 3]; origin[i * 4 + 1] = positions[i * 3 + 1]; origin[i * 4 + 2] = positions[i * 3 + 2]; origin[i * 4 + 3] = 1;
      if (colors) { col[i * 4] = colors[i * 3]; col[i * 4 + 1] = colors[i * 3 + 1]; col[i * 4 + 2] = colors[i * 3 + 2]; col[i * 4 + 3] = 1; }
      attr[i * 4] = Math.random(); attr[i * 4 + 1] = Math.random(); attr[i * 4 + 2] = Math.random(); attr[i * 4 + 3] = Math.random();
    }
    const dt = a => { const t = new THREE.DataTexture(a, size, size, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; };
    this.tOrigin = dt(origin); this.tTarget = dt(target); this.tColor = dt(col); this.tAttribs = dt(attr);
    const o = { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false };
    this.a = new THREE.WebGLRenderTarget(size, size, o); this.b = new THREE.WebGLRenderTarget(size, size, o);
    this.fluid = fluid;
    this.u = {
      tInput: { value: this.tOrigin }, tOrigin: { value: this.tOrigin }, tAttribs: { value: this.tAttribs }, tPointCloud: { value: this.tTarget },
      fSize: { value: size }, uMaxCount: { value: n }, HZ: shared.HZ, time: shared.time,
      uProjMatrix: { value: new THREE.Matrix4() }, uProjNormalMatrix: { value: new THREE.Matrix4() }, uModelMatrix: { value: new THREE.Matrix4() },
      tFluid: fluid ? fluid.tFluid : { value: null }, tFluidMask: fluid ? fluid.tFluidMask : { value: null }, uMouseStrength: { value: mouseStrength },
      ...uniforms
    };
    const fs = `
uniform sampler2D tInput; uniform sampler2D tOrigin; uniform sampler2D tAttribs; uniform sampler2D tPointCloud;
uniform float fSize; uniform float uMaxCount; uniform float HZ; uniform float time;
uniform mat4 uProjMatrix; uniform mat4 uProjNormalMatrix; uniform mat4 uModelMatrix;
uniform sampler2D tFluid; uniform sampler2D tFluidMask; uniform float uMouseStrength;
varying vec2 vUv;
${decl}
${tests(G['range.glsl'])}
${tests(G['glscreenprojection.glsl'])}
void main() {
  vec2 uv = gl_FragCoord.xy / fSize;
  vec4 inputData = texture2D(tInput, uv);
  vec3 pos = inputData.xyz;
  vec4 random = texture2D(tAttribs, uv);
  float data = inputData.w;
  vec3 pointShape = texture2D(tPointCloud, uv).xyz;
  vec3 target = pointShape;
  ${extra}
  vec3 ppos = pos;
  ${project}
  vec3 mpos = vec3(uModelMatrix * vec4(ppos, 1.0));
  vec2 screenUV = getProjection(mpos, uProjMatrix);
  vec3 flow = vec3(texture2D(tFluid, screenUV).xy, 0.0);
  applyNormal(flow, uProjNormalMatrix);
  target += flow * 0.0001 * HZ * uMouseStrength * texture2D(tFluidMask, screenUV).r;
  pos += (target - pos) * 0.07 * HZ;
  gl_FragColor = vec4(pos, data);
}`;
    this.mat = new THREE.ShaderMaterial({ vertexShader: SIM_VS, fragmentShader: fs, uniforms: this.u, depthTest: false, depthWrite: false });
    this.scene = new THREE.Scene();
    this.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat));
    this.cam = new THREE.Camera();
    this.tPos = { value: this.tOrigin };
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(n * 3), rnd = new Float32Array(n * 4), uvs = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      p[i * 3] = ((i % size) + 0.5) / size; p[i * 3 + 1] = (Math.floor(i / size) + 0.5) / size; p[i * 3 + 2] = 0;
      rnd[i * 4] = attr[i * 4]; rnd[i * 4 + 1] = attr[i * 4 + 1]; rnd[i * 4 + 2] = attr[i * 4 + 2]; rnd[i * 4 + 3] = attr[i * 4 + 3];
      uvs[i * 2] = p[i * 3]; uvs[i * 2 + 1] = p[i * 3 + 1];
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('random', new THREE.BufferAttribute(rnd, 4));
    g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    this.geometry = g;
    this.first = true;
  }
  update(mesh, camera) {
    if (camera && mesh) {
      mesh.updateMatrixWorld();
      this.u.uModelMatrix.value.copy(mesh.matrixWorld);
      this.u.uProjMatrix.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      this.u.uProjNormalMatrix.value.copy(mesh.matrixWorld).invert().multiply(camera.matrixWorld);
    }
    this.u.tInput.value = this.first ? this.tOrigin : this.a.texture;
    this.first = false;
    this.r.setRenderTarget(this.b);
    this.r.render(this.scene, this.cam);
    this.r.setRenderTarget(null);
    const t = this.a; this.a = this.b; this.b = t;
    this.tPos.value = this.a.texture;
  }
}
