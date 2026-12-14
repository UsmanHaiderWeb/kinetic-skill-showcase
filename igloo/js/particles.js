import { THREE, M } from './core.js';

const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quadGeo = new THREE.BufferGeometry();
quadGeo.setAttribute('position', new THREE.Float32BufferAttribute([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3));
quadGeo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 2, 0, 0, 2, 0], 2));
export function fsQuad(material) { const m = new THREE.Mesh(quadGeo, material); m.frustumCulled = false; return m; }
export function renderQuad(renderer, mesh, target) { renderer.setRenderTarget(target); renderer.render(mesh, quadCam); }

export class GPUParticles extends THREE.InstancedMesh {
  constructor({ geometry, material, count }, { textures = 1, initialTextures = [], material: simMaterial, renderer, points = false }) {
    const g = new THREE.InstancedBufferGeometry();
    g.index = geometry.index;
    for (const k in geometry.attributes) g.setAttribute(k, geometry.attributes[k]);
    g.instanceCount = count;
    const size = M.texSizeParticles(count);
    const rand = new Float32Array(count * 4), texuv = new Float32Array(count * 2), o = 0.5 / size;
    for (let c = 0; c < count; c++) {
      for (let j = 0; j < 4; j++) rand[c * 4 + j] = Math.random();
      texuv[c * 2] = (c % size) / size + o; texuv[c * 2 + 1] = Math.floor(c / size) / size + o;
    }
    g.setAttribute('rand', new THREE.InstancedBufferAttribute(rand, 4));
    g.setAttribute('texuv', new THREE.InstancedBufferAttribute(texuv, 2));
    super(g, material, count);
    this.isParticlesGPU = true;
    this.frustumCulled = false;
    this.particlesCount = count;
    const opts = { count: textures, type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false };
    this.rt1 = new THREE.WebGLRenderTarget(size, size, opts);
    this.rt2 = new THREE.WebGLRenderTarget(size, size, opts);
    this.rtCurrent = 0;
    this.sim = simMaterial;
    this.simQuad = fsQuad(simMaterial);
    this._renderer = renderer;
    const init = {};
    initialTextures.forEach((t, i) => { init[`t${i}`] = { value: t }; });
    let fs = 'varying vec2 vUv;\n';
    initialTextures.forEach((t, i) => { fs += i === 0 ? '#define outTex1 pc_fragColor\n' : `layout(location = ${i}) out highp vec4 outTex${i + 1};\n`; fs += `uniform sampler2D t${i};\n`; });
    fs += 'void main() {\n';
    initialTextures.forEach((t, i) => { fs += `outTex${i + 1} = texture2D(t${i}, vUv);\n`; });
    fs += '}';
    const initMat = new THREE.ShaderMaterial({ uniforms: init, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }', fragmentShader: fs, glslVersion: null });
    const q = fsQuad(initMat);
    renderQuad(renderer, q, this.rt1); renderQuad(renderer, q, this.rt2); renderer.setRenderTarget(null);
    initMat.dispose();
  }
  compute(camera) {
    const r = this._renderer, u = this.sim.uniforms;
    if (u.uModelMatrix) u.uModelMatrix.value.copy(this.matrixWorld);
    if (u.uViewMatrix) u.uViewMatrix.value.copy(camera.matrixWorldInverse);
    if (u.uProjMatrix) u.uProjMatrix.value.copy(camera.projectionMatrix);
    const dst = this.rtCurrent === 0 ? this.rt1 : this.rt2, src = this.rtCurrent === 0 ? this.rt2 : this.rt1;
    this.rtCurrent = (this.rtCurrent + 1) % 2;
    for (let f = 0; f < src.textures.length; f++) { const p = u[`tTexture${f + 1}`]; if (p) p.value = src.textures[f]; }
    const prev = r.getRenderTarget();
    renderQuad(r, this.simQuad, dst);
    r.setRenderTarget(prev);
    for (let f = 0; f < dst.textures.length; f++) { const p = this.material.uniforms[`tTexture${f + 1}`]; if (p) p.value = dst.textures[f]; }
  }
}
