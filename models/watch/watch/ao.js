import * as T from 'three';
export const bakeVol = (r, obj, bb, k, { N = 96, occ = [] } = {}) => {
  const min = bb.min.clone(), size = bb.getSize(new T.Vector3()), n = size.toArray().map(v => Math.max(8, Math.round(v / k))), R = size.length() / 2 + 20;
  const rt = new T.WebGL3DRenderTarget(...n, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }); rt.texture.type = T.HalfFloatType; rt.texture.minFilter = rt.texture.magFilter = T.LinearFilter;
  const s = new T.Scene(), par = obj.parent, m0 = obj.matrix.clone(), au = obj.matrixAutoUpdate; obj.matrixAutoUpdate = false; obj.matrix.identity(); s.add(obj, ...occ); s.updateMatrixWorld(true); s.overrideMaterial = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide });
  const hid = []; obj.traverse(o => { if (o.userData.decal && o.visible) { o.visible = false; hid.push(o); } });
  const d = new T.WebGLRenderTarget(1024, 1024, { depthTexture: new T.DepthTexture(1024, 1024, T.FloatType), minFilter: T.NearestFilter, magFilter: T.NearestFilter });
  const c = min.clone().addScaledVector(size, .5), cam = new T.OrthographicCamera(-R, R, R, -R, R * .1, R * 2.1), m = new T.ShaderMaterial({
    uniforms: { d: { value: d.depthTexture }, vp: { value: new T.Matrix4() }, z: { value: 0 }, mn: { value: min }, sz: { value: size }, dir: { value: new T.Vector3() }, w: { value: 1 / N }, k: { value: k }, dz: { value: 1 / (R * 2) } }, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, transparent: true,
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D d;uniform mat4 vp;uniform float z,w,k,dz;uniform vec3 mn,sz,dir;void main(){float l=0.;for(int i=0;i<4;i++){vec3 o=vec3(i==0||i==3?1.:-1.,i<2?1.:-1.,(i==0||i==2)?1.:-1.)*.36*k;vec4 p=vp*vec4(mn+vec3(u,z)*sz+o,1.);p.xyz=p.xyz*.5+.5;l+=1.-smoothstep(.6*dz,4.*dz,p.z-texture2D(d,p.xy).r);}l*=w*.25;gl_FragColor=vec4(l,l*dir);}' });
  const qs = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2), m), oc = new T.Camera(); q.frustumCulled = false; qs.add(q);
  const old = r.autoClear; r.setClearColor(0, 0); for (let i = 0; i < n[2]; i++) { r.setRenderTarget(rt, i); r.clear(); }
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + .5) / N, a = i * 2.399963, h = Math.sqrt(1 - y * y), v = m.uniforms.dir.value.set(Math.cos(a) * h, y, Math.sin(a) * h);
    cam.position.copy(c).addScaledVector(v, R * 1.1); cam.up.set(0, Math.abs(y) > .95 ? 0 : 1, Math.abs(y) > .95 ? 1 : 0); cam.lookAt(c); cam.updateMatrixWorld(); m.uniforms.vp.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    r.autoClear = true; r.setRenderTarget(d); r.render(s, cam); r.autoClear = false;
    for (let l = 0; l < n[2]; l++) { m.uniforms.z.value = (l + .5) / n[2]; r.setRenderTarget(rt, l); r.render(qs, oc); }
  }
  const out = new Uint8Array(n[0] * n[1] * n[2] * 4), buf = new Uint16Array(n[0] * n[1] * 4), h = T.DataUtils.fromHalfFloat;
  for (let l = 0; l < n[2]; l++) { r.setRenderTarget(rt, l); r.readRenderTargetPixels(rt, 0, 0, n[0], n[1], buf, l); for (let i = 0; i < buf.length; i++) out[l * buf.length + i] = Math.max(0, Math.min(255, Math.round((i % 4 ? h(buf[i]) + .5 : h(buf[i])) * 255))); }
  r.setRenderTarget(null); r.autoClear = old; d.dispose(); m.dispose(); rt.dispose(); hid.forEach(o => { o.visible = true; }); obj.matrixAutoUpdate = au; obj.matrix.copy(m0); if (par) par.add(obj); s.remove(...occ);
  return { n, mn: min.toArray(), sz: size.toArray(), d: out };
};
export const volTex = v => { const t = new T.Data3DTexture(v.d, ...v.n); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; };
export const NEAR = { uNear: { value: .0024 }, uC: { value: new T.Vector3() } };
export const applyAO = (mats, a, b, k) => {
  const U = { uV: { value: volTex(a) }, uW: { value: b ? volTex(b) : null }, uMix: { value: 0 }, uMn: { value: new T.Vector3(...a.mn) }, uSz: { value: new T.Vector3(...a.sz) }, uK: { value: k }, uInv: { value: new T.Matrix4() }, uFloor: { value: .18 }, ...NEAR }; if (!b) U.uW.value = U.uV.value;
  for (const t of mats) { const e = { value: t.userData.f90 ?? 1 }; Object.defineProperty(t, 'f90', { get: () => e.value, set: v => { e.value = v; }, configurable: true }); t.customProgramCacheKey = () => 'ao'; t.onBeforeCompile = h => { Object.assign(h.uniforms, U, { uF90: e });
    h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP,vWW;uniform mat4 uInv;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWW=(modelMatrix*wq).xyz;vWP=(uInv*vec4(vWW,1.)).xyz;');
    h.fragmentShader = h.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularF90*=uF90;').replace('#include <common>', '#include <common>\nvarying vec3 vWP,vWW;uniform float uNear,uF90;uniform vec3 uC;uniform highp sampler3D uV,uW;uniform vec3 uMn,uSz;uniform float uK,uMix,uFloor;uniform mat4 uInv;vec4 vis(vec3 p){vec3 q=(p-uMn)/uSz;vec4 v=mix(texture(uV,q),texture(uW,q),uMix);v.yzw-=.5;return v;}').replace('#include <envmap_physical_pars_fragment>', T.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );', 'reflectVec = normalize( inverseTransformDirection( reflectVec, viewMatrix ) + ( vWW - uC ) * uNear );').replace('vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );', 'vec3 worldNormal = normalize( inverseTransformDirection( normal, viewMatrix ) + ( vWW - uC ) * uNear * .5 );')).replace('#include <aomap_fragment>', `mat3 ti=mat3(uInv)*.1;vec3 wn=ti*inverseTransformDirection(normal,viewMatrix);vec3 gn=ti*inverseTransformDirection(nonPerturbedNormal,viewMatrix);vec4 vs=.5*(vis(vWP+gn*.9*uK)+vis(vWP+gn*1.7*uK));float ao=clamp(vs.x+2.*dot(vs.yzw,wn),0.,1.);ao=mix(uFloor,1.,pow(ao,1.1));reflectedLight.indirectDiffuse*=ao;vec3 rd=ti*inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);float so=mix(uFloor*.5,1.,pow(clamp(vs.x+2.6*dot(vs.yzw,rd),0.,1.),1.));reflectedLight.indirectSpecular*=so;reflectedLight.directDiffuse*=mix(.25,1.,ao);reflectedLight.directSpecular*=so;
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect*=so;
#endif`).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n'); }; t.needsUpdate = true; }
  return U;
};
export const packVols = L => { const head = JSON.stringify(L.map(v => ({ n: v.n, mn: v.mn, sz: v.sz }))), e = new TextEncoder().encode(head.padEnd(Math.ceil(head.length / 4) * 4)), o = new Uint8Array(4 + e.length + L.reduce((s, v) => s + v.d.length, 0)); new Uint32Array(o.buffer, 0, 1)[0] = e.length; o.set(e, 4); let p = 4 + e.length; for (const v of L) { o.set(v.d, p); p += v.d.length; } return o; };
export const unpackVols = b => { const n = new Uint32Array(b, 0, 1)[0], H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let p = 4 + n; return H.map(h => { const l = h.n[0] * h.n[1] * h.n[2] * 4, d = new Uint8Array(b, p, l); p += l; return { ...h, d }; }); };
