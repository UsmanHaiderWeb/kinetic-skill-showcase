import { THREE } from './core.js';
import { fsQuad, renderQuad } from './particles.js';

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }';

export function makeRT(w, h, depth = false) {
  return new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: depth, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
}

export class SceneComposer {
  constructor(renderer, scene, passes = []) {
    this.renderer = renderer; this.scene = scene; this.passes = passes.map(m => ({ m, q: fsQuad(m) }));
    this.rtA = makeRT(2, 2, true); this.rtB = makeRT(2, 2, false); this.readBuffer = this.rtA;
  }
  setSize(w, h) { this.rtA.setSize(w, h); this.rtB.setSize(w, h); }
  render() {
    const r = this.renderer;
    this.scene.tick && this.scene.tick();
    r.setRenderTarget(this.rtA); r.setClearColor(0x000000, 1); r.clear(true, true, false); r.render(this.scene, this.scene.camera);
    let src = this.rtA, dst = this.rtB;
    for (const p of this.passes) { p.m.uniforms.tDiffuse.value = src.texture; renderQuad(r, p.q, dst); [src, dst] = [dst, src]; }
    this.readBuffer = src;
    return src.texture;
  }
}

export class Bloom {
  constructor(renderer, { levels = 6, luminanceThreshold = 0.2, smoothing = 0.03, intensity = 1, radius = 0.85 } = {}) {
    this.renderer = renderer; this.levels = levels; this.intensity = { value: intensity };
    this.lum = new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, uThreshold: { value: luminanceThreshold }, uSmooth: { value: smoothing } }, vertexShader: VS, fragmentShader: `
      uniform sampler2D tDiffuse; uniform float uThreshold; uniform float uSmooth; varying vec2 vUv;
      void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126729, 0.7151522, 0.0721750)); l = smoothstep(uThreshold, uThreshold + uSmooth, l) * l; gl_FragColor = vec4(c.rgb * clamp(l, 0.0, 1.0), l); }` });
    this.down = new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, uTexel: { value: new THREE.Vector2() } }, vertexShader: VS, fragmentShader: `
      uniform sampler2D tDiffuse; uniform vec2 uTexel; varying vec2 vUv;
      void main(){
        vec2 t = uTexel;
        vec4 a = texture2D(tDiffuse, vUv + t * vec2(-1.0, 1.0)); vec4 b = texture2D(tDiffuse, vUv + t * vec2(1.0, 1.0));
        vec4 c = texture2D(tDiffuse, vUv + t * vec2(-1.0, -1.0)); vec4 d = texture2D(tDiffuse, vUv + t * vec2(1.0, -1.0));
        vec4 e = texture2D(tDiffuse, vUv + t * vec2(-2.0, 2.0)); vec4 f = texture2D(tDiffuse, vUv + t * vec2(0.0, 2.0)); vec4 g = texture2D(tDiffuse, vUv + t * vec2(2.0, 2.0));
        vec4 h = texture2D(tDiffuse, vUv + t * vec2(-2.0, 0.0)); vec4 i = texture2D(tDiffuse, vUv); vec4 j = texture2D(tDiffuse, vUv + t * vec2(2.0, 0.0));
        vec4 k = texture2D(tDiffuse, vUv + t * vec2(-2.0, -2.0)); vec4 l = texture2D(tDiffuse, vUv + t * vec2(0.0, -2.0)); vec4 m = texture2D(tDiffuse, vUv + t * vec2(2.0, -2.0));
        gl_FragColor = (a + b + c + d) * 0.125 + (e + g + k + m) * 0.03125 + (f + h + j + l) * 0.0625 + i * 0.125;
      }` });
    this.up = new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, tSupport: { value: null }, uTexel: { value: new THREE.Vector2() }, uRadius: { value: radius } }, vertexShader: VS, fragmentShader: `
      uniform sampler2D tDiffuse; uniform sampler2D tSupport; uniform vec2 uTexel; uniform float uRadius; varying vec2 vUv;
      void main(){
        vec2 t = uTexel;
        vec4 c = 0.0625 * (texture2D(tDiffuse, vUv + t * vec2(-1.0, 1.0)) + texture2D(tDiffuse, vUv + t * vec2(1.0, 1.0)) + texture2D(tDiffuse, vUv + t * vec2(-1.0, -1.0)) + texture2D(tDiffuse, vUv + t * vec2(1.0, -1.0)))
          + 0.125 * (texture2D(tDiffuse, vUv + t * vec2(0.0, 1.0)) + texture2D(tDiffuse, vUv + t * vec2(0.0, -1.0)) + texture2D(tDiffuse, vUv + t * vec2(-1.0, 0.0)) + texture2D(tDiffuse, vUv + t * vec2(1.0, 0.0)))
          + 0.25 * texture2D(tDiffuse, vUv);
        gl_FragColor = mix(texture2D(tSupport, vUv), c, uRadius);
      }` });
    this.qLum = fsQuad(this.lum); this.qDown = fsQuad(this.down); this.qUp = fsQuad(this.up);
    this.downRT = []; this.upRT = [];
    for (let i = 0; i < levels; i++) { this.downRT.push(makeRT(2, 2)); this.upRT.push(makeRT(2, 2)); }
    this.lumRT = makeRT(2, 2);
  }
  setSize(w, h) {
    this.lumRT.setSize(w, h);
    let x = w, y = h;
    for (let i = 0; i < this.levels; i++) { x = Math.max(1, Math.round(x / 2)); y = Math.max(1, Math.round(y / 2)); this.downRT[i].setSize(x, y); this.upRT[i].setSize(x, y); }
    this.w = w; this.h = h;
  }
  render(inputTex) {
    const r = this.renderer;
    this.lum.uniforms.tDiffuse.value = inputTex; renderQuad(r, this.qLum, this.lumRT);
    let src = this.lumRT;
    for (let i = 0; i < this.levels; i++) {
      this.down.uniforms.tDiffuse.value = src.texture; this.down.uniforms.uTexel.value.set(1 / src.width, 1 / src.height);
      renderQuad(r, this.qDown, this.downRT[i]); src = this.downRT[i];
    }
    let up = this.downRT[this.levels - 1];
    for (let i = this.levels - 2; i >= 0; i--) {
      this.up.uniforms.tDiffuse.value = up.texture; this.up.uniforms.uTexel.value.set(1 / up.width, 1 / up.height); this.up.uniforms.tSupport.value = this.downRT[i].texture;
      renderQuad(r, this.qUp, this.upRT[i]); up = this.upRT[i];
    }
    return up.texture;
  }
}

export class Output {
  constructor(renderer) {
    this.renderer = renderer;
    this.m = new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, tBloom: { value: null }, uBloom: { value: 1 } }, vertexShader: VS, fragmentShader: `
      uniform sampler2D tDiffuse; uniform sampler2D tBloom; uniform float uBloom; varying vec2 vUv;
      vec3 toSRGB(vec3 c){ return mix(pow(c, vec3(0.41666)) * 1.055 - vec3(0.055), c * 12.92, vec3(lessThanEqual(c, vec3(0.0031308)))); }
      void main(){ vec3 x = texture2D(tDiffuse, vUv).rgb; vec3 y = texture2D(tBloom, vUv).rgb * uBloom; vec3 c = x + y - x * y; gl_FragColor = vec4(toSRGB(clamp(c, 0.0, 1.0)), 1.0); }` });
    this.q = fsQuad(this.m);
  }
  render(tex, bloomTex, intensity) { this.m.uniforms.tDiffuse.value = tex; this.m.uniforms.tBloom.value = bloomTex; this.m.uniforms.uBloom.value = intensity; renderQuad(this.renderer, this.q, null); }
}
