import * as T from 'three';
import { SHOTS, END, HITS, drawType } from './shots.js';

const A = window.app, r = A.r, cam = A.cam, scene = A.scene, V3 = T.Vector3;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
let W = 540, H = 960;

const ENV = {
  knife: { base: .006, down: .002, top: 3.2, tw: 9, left: 17, right: 8, az: 100, w: 8, el: 8, ew: 55, front: 0, fw: 10, back: 7 },
  line: { base: .002, down: .001, top: .01, tw: 6, left: 15, right: .01, az: 75, w: 6, el: 5, ew: 55, front: 0, fw: 10, back: .01 },
  show: { base: .03, down: .01, top: 2.6, tw: 24, left: 12, right: 5, az: 85, w: 10, el: 12, ew: 50, front: 0, fw: 16, back: 3 },
  rim: { base: .03, down: .01, top: 1.2, tw: 22, left: 9, right: 5, az: 100, w: 14, el: 10, ew: 40, front: 0, fw: 16, back: 4 },
  soft: { base: .12, down: .03, top: 3, tw: 40, left: 5, right: 2, az: 70, w: 24, el: 20, ew: 45, front: .2, fw: 30, back: 2 },
  top: { base: .04, down: .005, top: 7, tw: 30, left: 1.5, right: .5, az: 110, w: 12, el: 20, ew: 30, front: 0, fw: 16, back: 1 },
  hero: { base: .07, down: .02, top: 2.4, tw: 30, left: 8, right: 3, az: 80, w: 12, el: 14, ew: 50, front: 0, fw: 16, back: 1.5 },
  edge: { base: .015, down: .005, top: .5, tw: 16, left: 12, right: 0, az: 95, w: 8, el: 5, ew: 60, front: 0, fw: 16, back: 0 },
};
for (const [k, c] of Object.entries({ m_brass: [1.28, .9, .62], m_gold: [1.15, .95, .8], m_gbrass: [1.25, .9, .65] })) A.M[k]?.color.multiply(new T.Color().setRGB(...c));
const envs = {}, env = k => envs[k] ??= A.mkEnv(ENV[k]);

const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(), qc = new T.Camera();
quad.frustumCulled = false; qs.add(quad);
const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass = (uniforms, fragmentShader) => new T.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending });
const go = (m, t) => { quad.material = m; r.setRenderTarget(t); r.render(qs, qc); };
const rt = (w, h, o = {}) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: false, ...o });

let RT = {}, AA = 4;
const size = (w, h) => {
  W = w; H = h; for (const t of Object.values(RT)) t.dispose();
  r.setPixelRatio(1); r.setSize(w, h, false);
  RT = { scene: rt(w, h, { depthBuffer: true, samples: AA, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType) }), fog: rt(w, h), dof: rt(w, h), sum: rt(w, h, { type: T.FloatType }), b1: rt(w >> 2, h >> 2), b2: rt(w >> 2, h >> 2), c1: rt(w >> 4, h >> 4), c2: rt(w >> 4, h >> 4) };
  type.width = w; type.height = h; typeTex.dispose();
};
const type = document.createElement('canvas'), tx = type.getContext('2d'), typeTex = new T.CanvasTexture(type);
typeTex.colorSpace = T.NoColorSpace; typeTex.generateMipmaps = false; typeTex.minFilter = T.LinearFilter;

const LIN = 'uniform float near,far;float lin(float d){return near*far/(far-d*(far-near));}';
const fogM = pass({ t: { value: null }, d: { value: null }, near: { value: 1 }, far: { value: 1 }, k: { value: 0 }, c0: { value: new T.Color() }, c1: { value: new T.Color() }, sun: { value: new T.Vector3() }, hz: { value: new T.Vector4() }, asp: { value: 1 }, bk: { value: 0 } }, `varying vec2 u;uniform sampler2D t,d;uniform float k,asp,bk;uniform vec3 c0,c1,sun;uniform vec4 hz;${LIN}
void main(){vec3 c=texture2D(t,u).rgb;float z=lin(texture2D(d,u).x);float f=1.-exp(-k*k*z*z);vec2 q=(u-sun.xy)*vec2(asp,1.);float g=exp(-dot(q,q)/(sun.z*sun.z));float h=exp(-pow((u.y-hz.x)/hz.y,2.))*hz.z;vec3 a=c0*(.35+h)+c1*g;c=mix(c,a,f*hz.w);if(bk>0.)c+=bk*c1*exp(-dot(q,q)/(sun.z*sun.z))*smoothstep(far*.9,far*.99,z);gl_FragColor=vec4(c,1.);}`);
const dofM = pass({ t: { value: null }, d: { value: null }, near: { value: 1 }, far: { value: 1 }, foc: { value: 5 }, ap: { value: 0 }, mx: { value: .03 }, asp: { value: 1 }, j: { value: 0 } }, `varying vec2 u;uniform sampler2D t,d;uniform float foc,ap,mx,asp,j;${LIN}
#ifndef TAPS
#define TAPS 72
#endif
float coc(vec2 p){float z=lin(texture2D(d,p).x);return clamp(ap*(z-foc)/z,-mx,mx);}
void main(){float c0=coc(u),z0=lin(texture2D(d,u).x);vec3 s=texture2D(t,u).rgb;float w=1.;float R=mx;float a=j;
for(int i=1;i<=TAPS;i++){a+=2.39996323;float q=sqrt(float(i)/float(TAPS))*R;vec2 p=u+vec2(cos(a)*asp,sin(a))*q;float c=coc(p),z=lin(texture2D(d,p).x);float e=z>z0?min(abs(c),abs(c0)):abs(c);float m=smoothstep(q-R*.07,q+R*.07,e);vec3 k=texture2D(t,p).rgb;float b=1.+1.6*smoothstep(1.,4.,max(k.r,max(k.g,k.b)));s+=min(k,vec3(9.))*m*b;w+=m*b;}
gl_FragColor=vec4(s/w,1.);}`);
const brightM = pass({ t: { value: null }, px: { value: new T.Vector2() } }, 'varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int y=0;y<4;y++)for(int x=0;x<4;x++){vec3 c=min(texture2D(t,u+(vec2(float(x),float(y))-1.5)*px).rgb,vec3(6.));float l=max(c.r,max(c.g,c.b));s+=c*smoothstep(.6,1.6,l);}gl_FragColor=vec4(s/16.,1.);}');
const blurM = pass({ t: { value: null }, px: { value: new T.Vector2() } }, 'varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-10;i<=10;i++){float k=exp(-float(i*i)/32.);s+=k*texture2D(t,u+px*float(i)).rgb;w+=k;}gl_FragColor=vec4(s/w,1.);}');
const addM = new T.ShaderMaterial({ uniforms: { t: { value: null }, k: { value: 1 } }, vertexShader: VS, fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(texture2D(t,u).rgb*k,1.);}', depthTest: false, depthWrite: false, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor });
const copyM = pass({ t: { value: null } }, 'varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,u);}');
const endM = pass({ t: { value: null }, b: { value: null }, c: { value: null }, x: { value: null }, bl: { value: .5 }, ex: { value: 1 }, seed: { value: 0 }, vig: { value: .8 }, asp: { value: 1 }, ca: { value: .0016 }, res: { value: new T.Vector2() }, tone: { value: 1 }, sat: { value: 1 }, d: { value: null }, near: { value: 1 }, far: { value: 1 }, td: { value: 999 } }, `varying vec2 u;uniform sampler2D t,b,c,x,d;uniform float td;${LIN}
uniform float bl,ex,seed,vig,asp,ca,tone,sat;uniform vec2 res;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 o=(u-.5)*ca*4.*dot(u-.5,u-.5);vec3 s=vec3(texture2D(t,u+o).r,texture2D(t,u).g,texture2D(t,u-o).b);
s+=bl*(texture2D(b,u).rgb*.55+texture2D(c,u).rgb*.75*vec3(1.05,1.,.95));s*=ex;
vec2 q=(u-.5)*vec2(asp*1.25,1.);s*=1.-vig*smoothstep(.16,.72,length(q));
s=s*(1.+s/7.)/(1.+s*.82);float l=dot(s,vec3(.3,.59,.11));s=mix(vec3(l),s,1.12*sat);s=clamp(s,0.,1.);s=mix(s,s*s*(3.-2.*s),.3);s+=tone*(vec3(-.004,.001,.006)*(1.-smoothstep(0.,.25,l))+vec3(.02,.006,-.016)*smoothstep(.2,.8,l));
s=max(s,0.);s=mix(12.92*s,1.055*pow(s,vec3(1./2.4))-.055,step(.0031308,s));
vec4 y=texture2D(x,u);if(td<900.){float a=0.;for(int i=0;i<9;i++){vec2 q=u+(vec2(float(i%3),float(i/3))-1.)*.7/res;a+=smoothstep(td*.96,td*1.04,lin(texture2D(d,q).x));}y*=a/9.;}s=s*(1.-y.a)+y.rgb;
s+=(h(u*res+seed*91.7)+h(u*res*1.01+seed*37.1+9.)-1.)*.028;gl_FragColor=vec4(s,1.);}`);

const N = 900, dust = (() => {
  const g = new T.BufferGeometry(), p = new Float32Array(N * 3), s = new Float32Array(N); let a = 11; const q = () => (a = a * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) { p[3 * i] = q(); p[3 * i + 1] = q(); p[3 * i + 2] = q(); s[i] = q(); }
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('s', new T.BufferAttribute(s, 1));
  const m = new T.ShaderMaterial({ uniforms: { c: { value: new V3() }, R: { value: 8 }, time: { value: 0 }, k: { value: 1 }, px: { value: 1 }, col: { value: new T.Color('#ffd9b0') } }, vertexShader: 'attribute float s;uniform vec3 c;uniform float R,time,px;varying float a;void main(){vec3 v=vec3(sin(s*40.)*.02,cos(s*73.)*.02,-.012-.02*s)*time;vec3 q=fract(position+v-c/R)-.5;vec4 m=viewMatrix*vec4(c+q*R,1.);float e=length(q)*2.;a=(1.-smoothstep(.6,1.,e))*smoothstep(.02,.12,-m.z/R)*(.3+.7*s)*(.6+.4*sin(time*2.*s+s*50.));gl_Position=projectionMatrix*m;gl_PointSize=px*(.5+2.2*s*s)*clamp(R*.25/max(-m.z,.01),.6,5.);}', fragmentShader: 'varying float a;uniform float k;uniform vec3 col;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(col*a*k*exp(-d*d*3.5),1.);}', transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false });
  const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 900; scene.add(o); return o;
})();

const BEACONS = [[-7.9, -4.4, -6.45], [7.2, .2, -6.6], [2.4, 7.2, -6.65], [-11.1, -3.4, -6.5], [4.2, -10.6, -6.35], [-9.8, 10.4, -6.45], [11.4, 11.9, -6.5], [-4, -13.6, -6.4]];
const beacons = (() => {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(BEACONS.flat(), 3)); g.setAttribute('s', new T.Float32BufferAttribute(BEACONS.map((_, i) => i * .37 % 1), 1));
  const m = new T.ShaderMaterial({ uniforms: { time: { value: 0 }, k: { value: 0 }, px: { value: 1 } }, vertexShader: 'attribute float s;uniform float time,px;varying float a;void main(){vec4 m=modelViewMatrix*vec4(position,1.);float f=fract(time*.9+s);a=.12+exp(-pow((f-.5)*7.,2.));gl_Position=projectionMatrix*m;gl_PointSize=px*clamp(120./-m.z,6.,40.);}', fragmentShader: 'varying float a;uniform float k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.07,.04)*k*a*(14.*exp(-d*d*60.)+.9*exp(-d*d*6.)*(1.-d)),1.);}', transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false });
  const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 901; A.root.add(o); return o;
})();

const shotAt = t => { let k = 0; while (k < SHOTS.length - 1 && SHOTS[k + 1].t <= t) k++; return k; };
const Q = new T.Quaternion(), EU = new T.Euler();
const sparks = (() => {
  const p = [], v = [], m = [], e = []; let a = 77; const q = () => (a = a * 16807 % 2147483647) / 2147483647;
  for (const [t, pw, c, sp, rad] of HITS) for (let i = 0, n = Math.round(40 + 110 * pw); i < n; i++) { const w = q() * 6.2832, s = sp * (.35 + 1.1 * q() * q() + .25), up = (q() - .5) * .9, life = .25 + .55 * q() * Math.min(1.3, .6 + pw * .5), r = rad * (.55 + .45 * q()); for (const end of [0, 1]) { p.push(c[0] + Math.cos(w) * r, c[1] + Math.sin(w) * r, c[2]); v.push(Math.cos(w) * s, Math.sin(w) * s, up * s); m.push(t, life, .5 + q()); e.push(end); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('v', new T.Float32BufferAttribute(v, 3)); g.setAttribute('m', new T.Float32BufferAttribute(m, 3)); g.setAttribute('e', new T.Float32BufferAttribute(e, 1));
  const o = new T.LineSegments(g, new T.ShaderMaterial({ uniforms: { time: { value: 0 } }, vertexShader: 'attribute vec3 v,m;attribute float e;uniform float time;varying float a,h;void main(){float d=time-m.x,q=max(0.,d-e*.06);float k=d/m.y;a=(d<0.||k>1.)?0.:(1.-k)*(1.-.6*e)*m.z;h=k;vec3 x=position+v*(1.-exp(-2.6*q))/2.6;gl_Position=a>0.?projectionMatrix*modelViewMatrix*vec4(x,1.):vec4(2.,2.,2.,1.);}', fragmentShader: 'varying float a,h;void main(){gl_FragColor=vec4(mix(vec3(1.,.86,.62),vec3(1.,.36,.08),h)*a*7.,1.);}', transparent: true, depthWrite: true, blending: T.AdditiveBlending, toneMapped: false })); o.frustumCulled = false; o.renderOrder = 902; scene.add(o); return o;
})();
const jolt = t => { let f = 0, s = 0; for (const [h, p] of HITS) { const d = t - h; if (d >= 0 && d < .7) { f += p * Math.exp(-d * 9); s += p * Math.exp(-d * 7); } } return [Math.min(1.6, f), Math.min(1.6, s)]; };
const nodes = [], seenN = new Set(), ax = new V3(), qa = new T.Quaternion(), cc = new V3();
for (const g of [A.mv.root, A.dl.root, A.gl.root, A.strap.root, A.root]) for (const c of g.children) { if ([A.mv.root, A.dl.root, A.gl.root, A.strap.root, beacons].includes(c) || seenN.has(c)) continue; seenN.add(c); nodes.push({ o: c, n: c.name || (g === A.mv.root ? 'balGroup' : 'Group'), p: c.position.clone(), q: c.quaternion.clone(), c: null, parent: g }); }
A.root.updateMatrixWorld(true);
for (const d of nodes) { const b = new T.Box3().setFromObject(d.o); d.c = d.parent.worldToLocal(b.getCenter(new V3())); }
const rest = () => { for (const d of nodes) { d.o.position.copy(d.p); d.o.quaternion.copy(d.q); d.o.visible = true; } };
const pose = f => { for (const d of nodes) { const k = f(d.n); if (!k) continue; if (k.hide) { d.o.visible = false; continue; } if (k.rot) { ax.set(k.rot[0], k.rot[1], k.rot[2]).normalize(); qa.setFromAxisAngle(ax, k.rot[3]); cc.copy(d.o.position).sub(d.c).applyQuaternion(qa).add(d.c); if (k.about) cc.copy(d.o.position).applyQuaternion(qa); d.o.position.copy(cc); d.o.quaternion.premultiply(qa); } d.o.position.x += k.off[0]; d.o.position.y += k.off[1]; d.o.position.z += k.off[2]; } };
const one = (t, j) => {
  const k = shotAt(t), S = SHOTS[k], e = (SHOTS[k + 1]?.t ?? END) - S.t, o = S.f(t - S.t, e, clamp((t - S.t) / e)), P = o.pos, X = o.to;
  cam.clearViewOffset(); cam.aspect = W / H; cam.fov = o.fov ?? 45; cam.up.set(...(o.up || [0, 0, -1])); cam.position.set(...P); cam.lookAt(...X); if (o.roll) cam.rotateZ(o.roll); const [fl, sh] = jolt(t); if (sh > .001) { cam.rotateX(.011 * sh * Math.sin(t * 71)); cam.rotateY(.009 * sh * Math.sin(t * 83 + 1)); cam.rotateZ(.012 * sh * Math.sin(t * 59 + 2)); } sparks.visible = sh > 0; sparks.material.uniforms.time.value = t;
  const dist = Math.hypot(P[0] - X[0], P[1] - X[1], P[2] - X[2]), far = o.far ?? 120; cam.near = o.near ?? .06; cam.far = far; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  rest(); A.state(true); A.moment(o.clock ?? t + 3, { shutter: 0 });
  const side = o.side ?? (P[2] - X[2] > 0 ? 1 : -1);
  A.lit(side); A.tones(o.front ?? 0, side < 0 ? 1 : 0);
  A.gl.root.visible = !!o.glass; for (const n of ['crystal', 'backglass']) A.gl.parts[n].visible = o.glass === 2;
  A.strap.root.visible = !!o.strap; A.FADE.uFade.value.set(-90, -130); A.FADE.uInner.value = 1;
  for (const c of A.root.children) if (c !== A.mv.root && c !== A.dl.root && c !== A.gl.root && c !== A.strap.root && c !== beacons) c.visible = o.body !== false;
  A.dl.root.visible = o.dial !== false; if (o.rig) pose(o.rig);
  scene.environment = env(o.env || 'rim'); scene.environmentIntensity = (o.lum ?? 1) * (1 + .55 * fl);
  if (o.sky) scene.environmentRotation.set(...o.sky); else { const m = new T.Matrix4().extractRotation(cam.matrixWorldInverse); EU.setFromRotationMatrix(m, 'XYZ'); scene.environmentRotation.set(-EU.x, -EU.y, -EU.z); if (o.sweep) { Q.setFromEuler(scene.environmentRotation); Q.multiply(new T.Quaternion().setFromAxisAngle(new V3(...(o.axis || [0, 1, 0])), o.sweep)); EU.setFromQuaternion(Q, 'XYZ'); scene.environmentRotation.copy(EU); } }
  scene.background = null; scene.fog = null; r.setClearColor('#000000', 1);
  const px = H / 960; Object.assign(dust.material.uniforms, {}); dust.visible = (o.dust ?? 1) > 0; dust.material.uniforms.c.value.copy(cam.position); dust.material.uniforms.R.value = o.dustR ?? 9; dust.material.uniforms.time.value = t; dust.material.uniforms.k.value = .55 * (o.dust ?? 1); dust.material.uniforms.px.value = px * 1.6;
  beacons.visible = (o.beacon ?? 0) > 0; beacons.material.uniforms.k.value = o.beacon ?? 0; beacons.material.uniforms.time.value = t; beacons.material.uniforms.px.value = px;
  r.toneMapping = T.NoToneMapping;
  r.setRenderTarget(RT.scene); r.clear(); r.render(scene, cam);
  const asp = W / H, N0 = cam.near, F0 = cam.far;
  for (const m of [fogM, dofM]) { m.uniforms.d.value = RT.scene.depthTexture; m.uniforms.near.value = N0; m.uniforms.far.value = F0; }
  const f = fogM.uniforms; f.t.value = RT.scene.texture; f.k.value = o.fog ?? .05; f.c0.value.set(o.haze || '#0b1422'); f.c1.value.set(o.glow || '#000000'); f.sun.value.set(...(o.sun || [.5, .7, .4])); f.hz.value.set(...(o.hz || [.62, .16, 1, 1])); f.asp.value = asp; f.bk.value = (o.back ?? 0) * (1 + 1.4 * fl); go(fogM, RT.fog);
  const d = dofM.uniforms; d.t.value = RT.fog.texture; d.foc.value = o.focus ?? dist; d.ap.value = o.ap ?? .012; d.mx.value = o.mx ?? .022; d.asp.value = 1 / asp; d.j.value = j * 1.7; go(dofM, RT.dof);
  return o;
};
const taps = n => { dofM.defines = { TAPS: n }; dofM.needsUpdate = true; };
const frame = (t, n = 1, shutter = .5 / 30) => {
  let o; r.autoClear = false; r.setRenderTarget(RT.sum); r.setClearColor('#000000', 0); r.clear();
  const k0 = shotAt(t);
  for (let i = 0; i < n; i++) { let q = t + (n > 1 ? (i + .5) / n * shutter : 0); if (shotAt(q) !== k0) q = t; o = one(Math.min(q, END - .001), i); addM.uniforms.t.value = RT.dof.texture; addM.uniforms.k.value = 1 / n; go(addM, RT.sum); }
  brightM.uniforms.t.value = RT.sum.texture; brightM.uniforms.px.value.set(1 / W, 1 / H); go(brightM, RT.b1);
  const blur = (a, b, w, h, s) => { blurM.uniforms.t.value = a.texture; blurM.uniforms.px.value.set(s / w, 0); go(blurM, b); blurM.uniforms.t.value = b.texture; blurM.uniforms.px.value.set(0, s / h); go(blurM, a); };
  blur(RT.b1, RT.b2, W >> 2, H >> 2, .8); copyM.uniforms.t.value = RT.b1.texture; go(copyM, RT.c1); blur(RT.c1, RT.c2, W >> 4, H >> 4, 1); blur(RT.c1, RT.c2, W >> 4, H >> 4, 1.6);
  tx.clearRect(0, 0, W, H); tx.save(); tx.scale(W / 1080, W / 1080); drawType(tx, t); tx.restore(); typeTex.needsUpdate = true;
  const e = endM.uniforms; e.t.value = RT.sum.texture; e.b.value = RT.b1.texture; e.c.value = RT.c1.texture; e.x.value = typeTex; e.bl.value = o.bloom ?? .16; e.ex.value = o.ex ?? 1; e.seed.value = Math.round(t * 30) % 97; e.vig.value = o.vig ?? .8; e.asp.value = W / H; e.res.value.set(W, H); e.d.value = RT.scene.depthTexture; e.near.value = cam.near; e.far.value = cam.far; e.td.value = o.td ?? 999; e.ca.value = o.ca ?? .0015; e.sat.value = o.sat ?? 1; go(endM, null);
};
await document.fonts.load('300 40px Mont'); await document.fonts.load('800 40px Mont');
size(W, H);
Object.assign(window, { film: { size, frame, taps, aa: n => { AA = n; }, RT: () => RT, END, SHOTS, shotAt } });
window.filmReady = true;
