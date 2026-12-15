import * as THREE from 'three';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { shared, H, tween, updateTweens } from './hydra.js';
import { initAssets, tex, progress } from './assets.js';
import { Fluid } from './fluid.js';
import { ProcVideo } from './video.js';
import { Pass, FXView } from './fx.js';
import { Home } from './home.js';
import { About } from './about.js';
import { Work } from './work.js';
import { Tree } from './tree.js';
import { Lab } from './lab.js';
import { Footer } from './footer.js';
import { Loader } from './loader.js';
import { Nav } from './nav.js';

THREE.ColorManagement.enabled = false;
const Q = new URLSearchParams(location.search);
const canvas = document.querySelector('canvas.gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.autoClear = true;
renderer.setClearColor(0x000000, 1);
const DPR = Math.min(1.25, Math.max(1, window.devicePixelRatio || 1) * 1.25);
shared.DPR.value = DPR;
initAssets(renderer);

const mouse = { x: -1, y: -1, down: false, delta: new THREE.Vector2(), last: null, normal: new THREE.Vector2(0.5, 0.5) };
const fluid = new Fluid(renderer, 256, 512);
const fluidU = { tFluid: { value: fluid.velocityTex }, tFluidMask: { value: fluid.maskTex } };
const video = new ProcVideo(renderer);
const vcU = { uScrollDelta: { value: 0 }, uScroll: { value: 0 }, uMouse: { value: new THREE.Vector2(0.5, 0.5) } };
const finished = [];
const vc = { visibleV: 0, uVisible: { value: 0 } };
const ctx = { renderer, mouse, fluid, fluidU, video, vcU, vc, onLoadFinished: f => finished.push(f), Q };

const scroller = document.querySelector('.FXScroll');
const VIEWS = [
  { vh: 4, view: new Home(ctx) },
  { vh: 1, view: new About(ctx), cameraMove: 2 },
  { vh: 10, view: new Work(ctx) },
  { vh: 2, view: new Tree(ctx), cameraMove: 6 },
  { vh: 1.2, view: new Lab(ctx), cameraMove: 4 },
  { vh: 4, view: new Footer(ctx) }
];
const els = VIEWS.map(v => { const d = document.createElement('div'); d.className = 'scrollElement'; d.style.height = 105 * Math.max(1, v.vh) + 'vh'; scroller.appendChild(d); return d; });
const views = VIEWS.map(v => v.view);
VIEWS.forEach(v => { v.view.cameraMove = v.cameraMove || 0; });

const transition = new Pass('FXScrollTransition.glsl', { tMap1: { value: null }, tMap2: { value: null }, tNormal: { value: null }, uTransition: { value: 0 }, uAngle: { value: 0.7 }, uVelocity: { value: 0 }, uAngleVelocity: { value: 0 }, uRatio: { value: 1 } });
const scrollRT = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
const bloomIn = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, type: THREE.HalfFloatType });
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.3, 0.2, 0);
const copy = new Pass('AntimatterCopy.fs', { tDiffuse: { value: null } });
const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true;
const gU = {
  tDiffuse: { value: null }, uRGBStrength: { value: 1 }, uVolumetricStrength: { value: 1 }, uContrast: { value: new THREE.Vector2(1, 1) }, uScroll: vcU.uScroll, uContact: { value: 0 },
  uScrollDelta: vcU.uScrollDelta, uMouse: vcU.uMouse, uFrostCorner: { value: new THREE.Vector3(0.8, 0.9, 0.1) }, tFluid: fluidU.tFluid, tFluidMask: fluidU.tFluidMask,
  tNormal: { value: null }, uNormalScale: { value: 3 }, uVisible: vc.uVisible, uChatOpen: { value: 0 }, tLightStreak: { value: black }, uGradient: { value: new THREE.Vector2(0.02, 0.9) },
  uMobile: { value: 0 }, uUIColor: { value: new THREE.Color('#ff0000') }, uUIBlend: { value: 0 }, uSyncTouch: { value: 0 }, tUnrealBloom: { value: null }
};
const composite = new Pass('GlobalComposite.fs', gU);
ctx.gU = gU;

let W = 0, Hh = 0;
function resize() {
  W = innerWidth; Hh = innerHeight;
  renderer.setPixelRatio(DPR);
  renderer.setSize(W, Hh, false);
  canvas.style.width = W + 'px'; canvas.style.height = Hh + 'px';
  const pw = Math.round(W * DPR), ph = Math.round(Hh * DPR);
  shared.resolution.value.set(pw, ph);
  scrollRT.setSize(pw, ph);
  const bw = Math.round(W * 0.3), bh = Math.round(Hh * 0.3);
  bloomIn.setSize(bw, bh);
  bloom.setSize(bw, bh);
  transition.u.uRatio.value = W / Hh;
  views.forEach(v => v.resize(W, Hh, DPR));
  layout();
}

let starts = [], total = 0;
function layout() {
  total = 0;
  starts = els.map((e, i) => { const s = total; const h = e.getBoundingClientRect().height; views[i].start = s; views[i].height = h; views[i].end = s + h; total += h; return s; });
}

const sc = { position: 0, last: 0, index1: 0, index2: 0, progress: 0, overall: 0 };
function updateScroll(dt) {
  const top = scroller.scrollTop;
  sc.position = Math.floor(H.lerp(top, sc.position, 0.1, dt));
  if (Math.abs(top - sc.position) < 1) sc.position = top;
  sc.delta = sc.position - sc.last; sc.last = sc.position;
  sc.overall = H.range((sc.position + Hh) / total, 0.03, 1, 0, 1, true);
  let h = 0;
  for (let i = 0; i < views.length; i++) {
    const v = views[i];
    h += v.height;
    v.scrollNormal = -1; v.scrollProgress = v.scrollProgress == null ? null : 0;
    if (sc.position < h) { sc.index1 = i; sc.index2 = Math.min(i + 1, views.length - 1); break; }
  }
  const cur = Math.max(sc.position + Hh - views[sc.index2].start, 0);
  sc.progress = cur / Hh;
  for (const i of [sc.index1, sc.index2]) {
    const v = views[i];
    let p = H.clamp((sc.position + Hh - v.start) / (v.height + Hh), 0, 1);
    if (isNaN(p)) p = 0;
    v.scrollProgress = p;
    v.scrollNormal = H.range(p, 0, 1, 1, -1);
  }
}

let scrolledPrev = 0, sdelta = 0;
function viewController(dt) {
  const scrolled = sc.overall;
  if (scrolled) { sdelta = H.clamp(1500 * (scrolledPrev - scrolled), -3, 3); scrolledPrev = scrolled; }
  vcU.uScrollDelta.value = H.lerp(sdelta, vcU.uScrollDelta.value, 0.1, dt);
  vcU.uScroll.value = H.lerp(20 * scrolledPrev, vcU.uScroll.value, 0.1, dt);
  vcU.uMouse.value.x = H.lerp(mouse.normal.x, vcU.uMouse.value.x, 0.1, dt);
  vcU.uMouse.value.y = H.lerp(mouse.normal.y, vcU.uMouse.value.y, 0.1, dt);
  vc.visibleV = vc.uVisible.value;
}

addEventListener('pointermove', e => {
  if (mouse.last) mouse.delta.set(e.clientX - mouse.last[0], e.clientY - mouse.last[1]);
  mouse.last = [e.clientX, e.clientY];
  mouse.x = e.clientX; mouse.y = e.clientY;
  mouse.normal.set(e.clientX / W, e.clientY / Hh);
  fluid.mouse.set(e.clientX, e.clientY);
});
addEventListener('pointerdown', () => { mouse.down = true; });
addEventListener('pointerup', () => { mouse.down = false; });
addEventListener('resize', resize);

const loader = new Loader(document.querySelector('.loader'));
const nav = new Nav(document.querySelector('.nav'), ctx);
let loaded = false;
progress.listeners.push(p => loader.set(p));

async function boot() {
  const normal = black, normalPng = await tex('assets/images/pbr/damaged_road_normal.png');
  gU.tNormal.value = normal;
  transition.u.tNormal.value = normalPng;
  resize();
  await Promise.all(views.map(v => v.load()));
  layout();
  for (const v of views) { v.scrollProgress = 0; v.update(1 / 60); v.draw(renderer); }
  await loader.finish();
  loaded = true;
  document.documentElement.classList.add('loaded');
  tween(vc.uVisible, 'value', 1, 5000, 'workInOut');
  finished.forEach(f => f());
  nav.show();
}

let lastT = performance.now();
let frames = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dtms = Math.min(100, now - lastT); lastT = now;
  const dt = dtms / 1000;
  shared.time.value += dt;
  shared.HZ.value = dt * 60;
  updateTweens(dtms);
  frames++;
  if (!W) return;
  fluid.update(now, W, Hh, dt * 60);
  fluidU.tFluid.value = fluid.velocityTex;
  fluidU.tFluidMask.value = fluid.maskTex;
  video.update();
  if (!loaded) { renderer.setRenderTarget(null); renderer.clear(); return; }
  updateScroll(dt);
  viewController(dt);
  const v1 = views[sc.index1], v2 = views[sc.index2];
  v1.update(dt);
  v1.draw(renderer);
  const second = sc.index1 !== sc.index2 && sc.progress > 0;
  if (second) { v2.update(dt); v2.draw(renderer); }
  transition.u.tMap1.value = v1.rt.texture;
  transition.u.tMap2.value = second ? v2.rt.texture : v1.rt.texture;
  transition.u.uTransition.value = second ? sc.progress : 0;
  transition.render(renderer, scrollRT, scrollRT.width, scrollRT.height);
  copy.u.tDiffuse.value = scrollRT.texture;
  copy.render(renderer, bloomIn, bloomIn.width, bloomIn.height);
  bloom.render(renderer, null, bloomIn, dt, false);
  gU.tUnrealBloom.value = bloom.renderTargetsHorizontal[0].texture;
  gU.tDiffuse.value = scrollRT.texture;
  composite.render(renderer, null, shared.resolution.value.x, shared.resolution.value.y);
  nav.update(dt, sc);
  updateChat();
}

const chat = document.querySelector('.chat');
let chatOpen = false;
function updateChat() {
  const wv = views[2];
  const inWork = (sc.index1 === 2 || sc.index2 === 2) && wv.scrollProgress > 0.05 && wv.scrollProgress < 0.95;
  if (inWork === chatOpen) return;
  chatOpen = inWork;
  chat.classList.toggle('show', inWork);
  tween(gU.uChatOpen, 'value', inWork ? 1 : 0, inWork ? 1000 : 3000, inWork ? 'easeOutSine' : 'easeInOutSine');
}

window.__dbg = { THREE, renderer, views, sc, vc, ctx, scroller, get ready() { return loaded; } };
boot();
requestAnimationFrame(frame);
