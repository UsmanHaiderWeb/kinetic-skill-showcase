import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { build, COLORS } from './model.js';
import { studio, wideMap } from './kit.js';
import { bakeLight } from './bakelight.js';
const q = new URLSearchParams(location.search), shot = q.has('shot'), BG = '#ffffff', UNIT = .001, $ = s => document.querySelector(s);
const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: shot }); r.setPixelRatio(shot ? 1 : Math.min(devicePixelRatio, 1.75)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.CustomToneMapping;
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', 'vec3 CustomToneMapping( vec3 color ) { color *= toneMappingExposure; vec3 h = .55 + .45 * ( 1. - exp( - ( color - .55 ) / .45 ) ); return mix( color, h, step( .55, color ) ); }');
document.body.prepend(r.domElement); r.domElement.addEventListener('webglcontextrestored', () => location.reload());
const scene = new T.Scene(); scene.background = new T.Color(BG); scene.environment = studio(r, [[0, 9, 0, 9, 7, 2.4], [-9, 4, 5, 3, 9, 6], [9, 4, 4, 2, 9, 4.6], [0, 3, 12, 8, 2, 1.8], [-7, 3, -8, 3, 7, 3], [7, 3, -8, 3, 7, 3], [4.5, 2, 9, .7, 9, .02], [-4.5, 2, 9, .7, 9, .02]], .72); scene.environmentIntensity = 1.3;
const { root, M, paint, tilt, brandOn } = build(), bb = new T.Box3().setFromObject(root), S = bb.getSize(new T.Vector3()), C = bb.getCenter(new T.Vector3()), R = S.length() / 2;
root.traverse(o => { if (o.isMesh) { o.castShadow = !o.material.transparent; o.receiveShadow = true; } });
const blocker = new T.Mesh(new T.PlaneGeometry(R * 12, R * 12).rotateX(-Math.PI / 2)); blocker.position.y = bb.min.y - R * .004;
const L = q.has('nolight') ? null : await fetch('light.json').then(x => x.ok ? x.json() : null).catch(() => null), metal = Object.values(M).filter(m => m.metalness > .9);
if (L) { const t = new T.DataTexture(wideMap(L, 6), L.w * 6, L.h * 6, T.RGBAFormat, T.FloatType); t.mapping = T.EquirectangularReflectionMapping; t.magFilter = t.minFilter = T.LinearFilter; t.wrapS = T.RepeatWrapping; t.needsUpdate = true; const e = new T.PMREMGenerator(r).fromEquirectangular(t).texture; for (const m of metal) m.envMap = e; }
const follow = () => { if (L && L.follow) { const a = Math.atan2(cam.position.x - C.x, cam.position.z - C.z); for (const m of metal) m.envMapRotation.y = a * L.follow; } };
const U = bakeLight(r, root, { pad: 1, occluders: [blocker] }); scene.add(root);
const floor = new T.Mesh(new T.PlaneGeometry(U.uSz.value.x, U.uSz.value.z).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'varying vec3 p;varying vec2 u;void main(){u=uv;p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'varying vec3 p;varying vec2 u;uniform highp sampler3D uVis;uniform vec3 uMn,uSz;uniform float uK;void main(){vec4 v=texture(uVis,(p+vec3(0.,.1*uK,0.)-uMn)/uSz);vec2 e=smoothstep(0.,.18,u)*smoothstep(0.,.18,1.-u);gl_FragColor=vec4(0.,0.,0.,.62*(1.-clamp(v.x+2.*v.z,0.,1.))*e.x*e.y);}' }));
floor.position.set(U.uMn.value.x + U.uSz.value.x / 2, bb.min.y - R * .002, U.uMn.value.z + U.uSz.value.z / 2); scene.add(floor);
const key = new T.DirectionalLight('#fff', .9); key.position.copy(C).add(new T.Vector3(-R * 1.2, R * 2.6, R * 2)); key.target.position.copy(C); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.normalBias = R * .008; Object.assign(key.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: R, far: R * 5.5 }); scene.add(key, key.target); r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;
window.__brand = brandOn;
const V = await (await fetch('views.json')).json(), cam = new T.PerspectiveCamera(20, 1, R * .2, R * 60);
const pose = v => { if (v.cam) { cam.position.set(...v.cam.slice(0, 3)); cam.rotation.set(v.cam[4], v.cam[3], v.cam[5], 'YXZ'); cam.fov = v.cam[6]; } else { cam.position.set(...v.pos); cam.up.set(0, 1, 0); cam.fov = v.fov || 20; cam.lookAt(...v.target); } cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
if (shot) {
  document.body.classList.add('shot');
  window.__m = { T, UNIT,  V, r, scene, root, cam, paint, view(n, mask) { const v = V[n], [w, h] = v.size; tilt(v.tilt ?? 0); brandOn(v.brand !== false); r.shadowMap.needsUpdate = true; r.setSize(w, h); cam.aspect = w / h; pose(v); follow(); floor.visible = !mask; scene.background = mask ? null : new T.Color(v.bg || BG); r.setClearColor(0, 0); r.render(scene, cam); return r.domElement.toDataURL('image/png'); } };
  window.__ready = 1;
} else {
  const main = V[Object.keys(V)[0]], ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.minDistance = R * 1.6; ctl.maxDistance = R * 40; ctl.maxPolarAngle = Math.PI * .52; ctl.autoRotateSpeed = 1.2;
  let locked = true, base = 20;
  const home = () => { pose(main); base = cam.fov; const d = cam.getWorldDirection(new T.Vector3()); ctl.target.copy(cam.position).addScaledVector(d, C.clone().sub(cam.position).dot(d)); size(); locked = true; };
  const size = () => { const w = innerWidth, h = innerHeight; r.setSize(w, h); cam.aspect = w / h; const t = Math.tan(base * Math.PI / 360) * 1.12; cam.fov = 2 * Math.atan(w >= h ? t : t * h / w) * 180 / Math.PI; cam.setViewOffset(w, h, 0, h * .035, w, h); cam.updateProjectionMatrix(); };
  const sync = () => $('#spin').setAttribute('aria-pressed', ctl.autoRotate);
  const tint = (c, b) => { paint(c); document.querySelectorAll('[data-c]').forEach(o => o.setAttribute('aria-pressed', o === b)); $('#pick').toggleAttribute('data-on', !b); };
  Object.entries(COLORS).forEach(([n, c], i) => { const b = document.createElement('button'); b.dataset.c = c; b.style.setProperty('--c', c); b.setAttribute('aria-label', n); b.setAttribute('aria-pressed', !i); b.onclick = () => { tint(c, b); $('#any').value = c; }; $('#colors').append(b); });
  $('#any').value = Object.values(COLORS)[0]; $('#any').oninput = e => { $('#pick').style.setProperty('--c', e.target.value); tint(e.target.value); };
  ctl.addEventListener('start', () => { locked = false; ctl.autoRotate = false; sync(); });
  $('#spin').onclick = () => { ctl.autoRotate = !ctl.autoRotate; locked = false; sync(); }; $('#view').onclick = () => { ctl.autoRotate = false; home(); sync(); };
  addEventListener('resize', size); home(); let last = performance.now(), slow = 0, frames = 0, pr = r.getPixelRatio(); const low = Math.min(1, pr) * .8; r.setAnimationLoop(now => { if (++frames > 40 && now - last < 400) { slow = slow * .97 + (now - last) * .03; if (slow > 24 && pr > low) { pr = Math.max(low, pr - .2); r.setPixelRatio(pr); size(); slow = 12; } } last = now; if (!locked) ctl.update(); follow(); r.render(scene, cam); }); window.__ready = 1;
}
