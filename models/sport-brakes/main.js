import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { build, COLORS } from './model.js';
import { studio, mergeStatic, canvasTex } from './kit.js';
import { LIGHTS, AMB } from './lights.js';
import { bakeLight } from './bakelight.js';
const q = new URLSearchParams(location.search), shot = q.has('shot'), UNIT = .0019, $ = s => document.querySelector(s);
const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: shot }); r.setPixelRatio(shot ? 1 : Math.min(devicePixelRatio, 1.75)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.CustomToneMapping;
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', 'vec3 CustomToneMapping( vec3 color ) { color = color * toneMappingExposure * 1.08 + vec3( .0045, .0085, .0105 ); vec3 h = .55 + .45 * ( 1. - exp( - ( color - .55 ) / .45 ) ); return mix( color, h, step( .55, color ) ); }');
document.body.prepend(r.domElement); r.domElement.addEventListener('webglcontextrestored', () => location.reload());
const scene = new T.Scene(); const GRAD = canvasTex(4, 512, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); [[0, '#3d4143'], [.12, '#3a3f42'], [.35, '#2a3237'], [.6, '#18222a'], [.8, '#0d1a22'], [1, '#08151d']].forEach(([a, c]) => l.addColorStop(a, c)); g.fillStyle = l; g.fillRect(0, 0, w, h); }); scene.background = GRAD; scene.environment = studio(r, LIGHTS, AMB); scene.environmentIntensity = 1;
const { root, M, paint } = await build(), bb = new T.Box3().setFromObject(root), S = bb.getSize(new T.Vector3()), C = bb.getCenter(new T.Vector3()), R = S.length() / 2;
root.traverse(o => { if (o.isMesh) { o.castShadow = !o.material.transparent; o.receiveShadow = true; } });
const U = bakeLight(r, root, { pad: 1 }); scene.add(root);
const local = (m, body) => { m.customProgramCacheKey = () => body; const f = m.onBeforeCompile; m.onBeforeCompile = (h, x) => { f.call(m, h, x); h.uniforms.uPaint = { value: M.paint.color }; h.fragmentShader = h.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 uPaint;
float sb(vec2 p, float a0, float a1, float e0, float e1, float s){ return smoothstep(a0-s,a0+s,p.x)*(1.-smoothstep(a1-s,a1+s,p.x))*smoothstep(e0-s,e0+s,p.y)*(1.-smoothstep(e1-s,e1+s,p.y)); }
vec3 studioAt(vec3 r, float back){ vec2 p=vec2(atan(r.x,r.z),asin(clamp(r.y,-1.,1.)))*57.29578; vec3 c=vec3(.036,.041,.042), blue=vec3(.27,.35,.45);
  if(back>.5){ p.x=180.-abs(p.x); c=mix(c,vec3(.07,.07,.064),sb(p,2.,24.,-24.,30.,3.)); c=mix(c,blue,sb(p,28.,40.5,-9.4,22.,1.6)); c=mix(c,blue*.8,sb(p,56.,75.,-20.,30.,4.)); return c; }
  c=mix(c,vec3(.17,.165,.15),sb(p,28.,66.,9.,34.,3.)); c=mix(c,vec3(.23,.21,.165),sb(p,-72.,-50.5,-10.,26.,2.5)); c=mix(c,blue,sb(p,-48.5,-39.5,-8.5,24.,1.8)); c=mix(c,blue,sb(p,22.,30.,-9.5,15.,1.8)); c=mix(c,vec3(.68,.74,.77),sb(p,36.,53.,10.,23.5,2.6)); c=mix(c,blue,sb(p,-12.,9.,-9.,26.,3.)); c=mix(c,blue,sb(p,-30.,24.,36.,60.,4.)); return c; }`)
  .replace('#include <opaque_fragment>', `{ vec3 N0=inverseTransformDirection(normal,viewMatrix),R0=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix); ${body} }
#include <opaque_fragment>`); }; m.needsUpdate = true; };
const studs = (tint, w0, w1, z0, z1, k) => `for(int i=0;i<5;i++){ float an=1.5708+1.25664*float(i); vec2 c=39.65*vec2(cos(an),sin(an)); float t=-dot(P.xy-c,b)/bb; if(t>0.){ float z=P.z+Q.z*t,d=length(P.xy-c+b*t),w=${w0}+${w1}*t; outgoingLight=mix(outgoingLight,${tint},(1.-smoothstep(4.2-w,4.2+w,d))*(1.-smoothstep(${z0},${z1},z))*${k}); } }`;
const disc = back => `vec3 P=vWP,Q=R0; ${back ? 'P.z=-16.3-P.z; Q.z=-Q.z;' : ''} if(Q.z>.05&&P.z>-1.){ vec2 b=Q.xy; float bb=max(dot(b,b),1e-4),ta=max(-dot(P.xy,b)/bb,0.); vec3 tint=diffuseColor.rgb*5.5; outgoingLight=tint*studioAt(R0,${back ? '1.' : '0.'});
  vec2 q=P.xy+b*((7.-P.z)/Q.z); float ar=length(q+vec2(0.,20.))-86.,m=smoothstep(-3.,3.,ar)*smoothstep(40.,49.,q.y)*(1.-smoothstep(93.,101.,abs(q.x)))*(1.-smoothstep(111.,121.,length(q))); outgoingLight=mix(outgoingLight,tint*(uPaint*.05+.01),m*.92);
  ${back ? '' : `float dh=99.; for(int i=0;i<5;i++){ float zz=1.+4.4*float(i),t=(zz-P.z)/Q.z; dh=min(dh,length(P.xy+b*t)-mix(59.,47.,zz/18.5)-.02*t); } outgoingLight*=mix(.1,1.,smoothstep(-3.,4.,dh)); ` + studs('tint*vec3(.17,.125,.075)', '1.2', '.05', '42.', '64.', '.75')} }`;
local(M.rotor, disc(false)); local(M.rotorBack, disc(true));
local(M.hat, `outgoingLight*=mix(vec3(.36,.46,.6),vec3(.95,1.02,1.08),smoothstep(.35,.95,abs(N0.z))); vec3 P=vWP,Q=R0; if(Q.z>.3&&P.z>12.){ vec2 b=Q.xy; float bb=max(dot(b,b),1e-4); ${studs('outgoingLight*.35', '2.', '.16', '35.', '65.', '1.')} }`);
const gold = k => `if(R0.z<.25&&vWP.z>10.){ float g=dot(N0,normalize(vec3(-.45,.8,.1))); vec3 L=mix(vec3(.6,.48,.36),vec3(.78,.78,.8),smoothstep(-.7,.5,g))+vec3(.7,.8,.95)*exp(-pow((g-.7)/.27,2.))+vec3(.3)*exp(-pow((g+.45)/.16,2.)); outgoingLight=mix(outgoingLight,diffuseColor.rgb*L,${k}*(1.-smoothstep(-.1,.25,R0.z))); }`;
local(M.thread, gold('.92')); local(M.gold, gold('.55'));
local(M.shank, gold('.35')); local(M.paint, `outgoingLight=mix(outgoingLight,outgoingLight*vec3(.42,.34,.28),smoothstep(.7,.95,-N0.y)); vec3 pf=mix(vec3(.72,.66,.56),vec3(1.06,1.02,.92),smoothstep(.25,.95,abs(N0.z))); if(N0.z<-.9) pf*=vec3(.95,.62,.55); outgoingLight*=mix(pf,vec3(1.6),smoothstep(.09,.28,outgoingLight.g)*(1.-smoothstep(.85,.97,abs(N0.z)))); float sd=1.-smoothstep(.12,.4,abs(N0.z)); outgoingLight+=sd*(vec3(.62,.5,.42)*exp(-pow((N0.y-.64)/.022,2.))+vec3(.34,.16,.1)*exp(-pow((N0.y-.77)/.05,2.))); outgoingLight=mix(outgoingLight,min(outgoingLight,uPaint*1.5+.22),smoothstep(.12,.5,length(fwidth(normal))));`);
local(M.chrome, 'if(length(vWP.xy)<20.) outgoingLight=max(outgoingLight,mix(vec3(.05,.045,.035),vec3(.17,.15,.11),smoothstep(-.9,.3,N0.x-N0.y*.4))+vec3(.75,.72,.68)*exp(-pow((N0.y-.93)/.035,2.))+vec3(.4,.38,.34)*exp(-pow((N0.y-.72)/.05,2.))+vec3(.2,.19,.16)*exp(-pow((N0.y+.35)/.12,2.)));');
local(M.flange, `if(R0.z<-.05){ vec2 b=R0.xy; float bb=max(dot(b,b),1e-4),t=min(-dot(vWP.xy,b)/bb,(-5.-vWP.z)/R0.z); outgoingLight*=vec3(1.3,1.22,1.12); if(t>0.){ float z=vWP.z+R0.z*t,d=length(vWP.xy+b*t); outgoingLight*=1.-.88*(1.-smoothstep(25.,33.,d)); } }`);
const key = new T.DirectionalLight('#fff', .85); key.position.copy(C).add(new T.Vector3(-R * 1.2, R * 2.6, R * 2)); key.target.position.copy(C); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.normalBias = R * .008; Object.assign(key.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: R, far: R * 5.5 }); scene.add(key, key.target, new T.HemisphereLight('#ffe9dc', '#ffd2b8', .4)); r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;
const V = await (await fetch('views.json')).json(), cam = new T.PerspectiveCamera(20, 1, R * .2, R * 60);
for (const v of Object.values(V)) if (v.cam) { const c = await (await fetch(v.cam)).json(); v.cam = c.cam; const q = Math.min(1, 1920 / Math.max(...c.image)); v.size = c.image.map(n => Math.round(n * q)); }
let pp = [0, 0];
const pose = v => { if (v.cam) { cam.position.set(...v.cam.slice(0, 3)); cam.rotation.set(v.cam[4], v.cam[3], v.cam[5], 'YXZ'); cam.fov = v.cam[6]; pp = [v.cam[7] || 0, v.cam[8] || 0]; } else { cam.position.set(...v.pos); cam.up.set(0, 1, 0); cam.fov = v.fov || 20; cam.lookAt(...v.target); pp = [0, 0]; } cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
if (shot) {
  document.body.classList.add('shot');
  window.__m = { T, UNIT,  V, r, scene, root, cam, paint, view(n, mask) { const v = V[n], [w, h] = v.size; r.setSize(w, h); cam.aspect = w / h; pose(v); const k = w / 1920; if (v.cam) cam.setViewOffset(w, h, -pp[0] * k, -pp[1] * k, w, h); else cam.clearViewOffset(); scene.background = mask ? null : GRAD; r.setClearColor(0, 0); r.render(scene, cam); return r.domElement.toDataURL('image/png'); } };
  window.__ready = 1;
} else {
  const main = V.main, back = V.back, ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.enablePan = false; ctl.minDistance = R * 1.3; ctl.maxDistance = R * 16; ctl.autoRotateSpeed = 1.6; let base = 20;
  const size = () => { const w = innerWidth, h = innerHeight, n = $('nav').offsetHeight + 20; r.setSize(w, h); cam.aspect = w / h; const t = Math.tan(base * Math.PI / 360), u = (h - n) / h; cam.fov = 2 * Math.atan(Math.max(t / u, t / cam.aspect * .98)) * 180 / Math.PI; cam.setViewOffset(w, h, 0, n / 2, w, h); cam.updateProjectionMatrix(); };
  const go = v => { ctl.autoRotate = false; pose(v); base = v.fov; ctl.target.set(...v.target); size(); ctl.update(); sync(); };
  const sync = () => $('#spin').setAttribute('aria-pressed', ctl.autoRotate);
  const tint = (c, b) => { paint(c); document.querySelectorAll('[data-c]').forEach(o => o.setAttribute('aria-pressed', o === b)); $('#pick').toggleAttribute('data-on', !b); };
  Object.entries(COLORS).forEach(([n, c], i) => { const b = document.createElement('button'); b.dataset.c = c; b.style.setProperty('--c', c); b.setAttribute('aria-label', n); b.title = n; b.setAttribute('aria-pressed', !i); b.onclick = () => { tint(c, b); $('#any').value = c; }; $('#colors').append(b); });
  $('#any').value = Object.values(COLORS)[0]; $('#any').oninput = e => { $('#pick').style.setProperty('--c', e.target.value); tint(e.target.value); };
  ctl.addEventListener('start', () => { ctl.autoRotate = false; sync(); });
  $('#spin').onclick = () => { ctl.autoRotate = !ctl.autoRotate; sync(); }; $('#view').onclick = () => go(main); $('#back').onclick = () => go(back);
  addEventListener('resize', size); go(main); let last = performance.now(), slow = 0, frames = 0, pr = r.getPixelRatio(); const low = Math.min(1, pr) * .8;
  r.setAnimationLoop(now => { if (++frames > 40 && now - last < 400) { slow = slow * .97 + (now - last) * .03; if (slow > 24 && pr > low) { pr = Math.max(low, pr - .2); r.setPixelRatio(pr); size(); slow = 12; } } last = now; ctl.update(); r.render(scene, cam); }); window.__ready = 1;
}
