import * as T from 'three';
export function bakeLight(r, root, N = 96) {
  const min = new T.Vector3(-3.75, -.45, -2.3), size = new T.Vector3(6.6, 5.6, 7.7), n = [104, 88, 120];
  const rt = new T.WebGL3DRenderTarget(...n, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
  const s = new T.Scene(); s.add(root); s.overrideMaterial = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide });
  const d = new T.WebGLRenderTarget(1024, 1024, { depthTexture: new T.DepthTexture(1024, 1024, T.FloatType), minFilter: T.NearestFilter, magFilter: T.NearestFilter });
  const c = min.clone().addScaledVector(size, .5), cam = new T.OrthographicCamera(-5.3, 5.3, 5.3, -5.3, 1, 21), m = new T.ShaderMaterial({
    uniforms: { d: { value: d.depthTexture }, vp: { value: new T.Matrix4() }, z: { value: 0 }, mn: { value: min }, sz: { value: size }, dir: { value: new T.Vector3() }, w: { value: 1 / N } }, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, transparent: true,
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D d;uniform mat4 vp;uniform float z,w;uniform vec3 mn,sz,dir;void main(){float l=0.;for(int i=0;i<4;i++){vec3 o=vec3(i==0||i==3?1.:-1.,i<2?1.:-1.,(i==0||i==2)?1.:-1.)*.024;vec4 p=vp*vec4(mn+vec3(u,z)*sz+o,1.);p.xyz=p.xyz*.5+.5;l+=1.-smoothstep(.0005,.0035,p.z-texture2D(d,p.xy).r);}l*=w*.25;gl_FragColor=vec4(l,l*dir);}' });
  const qs = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2), m), oc = new T.Camera(); q.frustumCulled = false; qs.add(q);
  const old = r.autoClear, sh = r.shadowMap.enabled; r.shadowMap.enabled = false; r.setClearColor(0, 0); for (let i = 0; i < n[2]; i++) { r.setRenderTarget(rt, i); r.clear(); }
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + .5) / N, a = i * 2.399963, k = Math.sqrt(1 - y * y), v = m.uniforms.dir.value.set(Math.cos(a) * k, y, Math.sin(a) * k);
    cam.position.copy(c).addScaledVector(v, 11); cam.up.set(0, Math.abs(y) > .95 ? 0 : 1, Math.abs(y) > .95 ? 1 : 0); cam.lookAt(c); cam.updateMatrixWorld(); m.uniforms.vp.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    r.autoClear = true; r.setRenderTarget(d); r.render(s, cam); r.autoClear = false;
    for (let l = 0; l < n[2]; l++) { m.uniforms.z.value = (l + .5) / n[2]; r.setRenderTarget(rt, l); r.render(qs, oc); }
  }
  r.setRenderTarget(null); r.autoClear = old; r.shadowMap.enabled = sh; d.dispose(); m.dispose(); s.remove(root);
  const U = { uVis: { value: rt.texture }, uMn: { value: min }, uSz: { value: size } }, seen = new Set();
  root.traverse(o => { const t = o.material; if (!t || !t.isMeshStandardMaterial || seen.has(t)) return; seen.add(t); t.onBeforeCompile = h => { Object.assign(h.uniforms, U);
    h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
    h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;uniform highp sampler3D uVis;uniform vec3 uMn,uSz;').replace('#include <aomap_fragment>', `vec3 wn=inverseTransformDirection(normal,viewMatrix);vec4 vs=.5*(texture(uVis,(vWP+wn*.08-uMn)/uSz)+texture(uVis,(vWP+wn*.17-uMn)/uSz));float ao=clamp(vs.x+2.*dot(vs.yzw,wn),0.,1.);vec3 al=diffuseColor.rgb;vec3 mb=max(vec3(ao),((ao*(2.0404*al-.3324)-(4.7951*al-.6417))*ao+(2.7552*al+.6903))*ao);reflectedLight.indirectDiffuse*=mb;vec3 rd=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);float so=clamp(vs.x+3.*dot(vs.yzw,rd),0.,1.);reflectedLight.indirectSpecular*=so;
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect*=so;
#endif`); }; t.needsUpdate = true; });
}
