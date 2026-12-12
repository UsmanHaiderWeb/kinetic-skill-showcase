import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeOut = t => 1 - Math.pow(1 - t, 3);
const docTop = el => el.getBoundingClientRect().top + scrollY;
const Q = new URLSearchParams(location.search);
const DEBUG = Q.has('debug');

const GREY = [199, 204, 203], INK = [36, 54, 63], MID = [143, 148, 150];
const mix = (a, b, t) => `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;

function splitChars(el, keys = []) {
  const text = el.textContent.trim();
  const lower = text;
  const isKey = new Array(text.length).fill(false);
  for (const k of keys) { const i = lower.indexOf(k); if (i >= 0) for (let j = i; j < i + k.length; j++) isKey[j] = true; }
  el.setAttribute('aria-label', text);
  el.innerHTML = '';
  const chars = [];
  let i = 0;
  for (const word of text.split(' ')) {
    const w = document.createElement('span');
    w.style.display = 'inline-block';
    w.style.whiteSpace = 'nowrap';
    w.setAttribute('aria-hidden', 'true');
    for (const ch of word) {
      const c = document.createElement('span');
      c.className = 'c';
      c.textContent = ch;
      c._key = isKey[i];
      w.appendChild(c);
      chars.push(c);
      i++;
    }
    el.appendChild(w);
    if (i < text.length) { el.appendChild(document.createTextNode(' ')); i++; }
  }
  return chars;
}

const fills = [];
function addFill(el, opts) {
  const keys = (el.dataset.keys || '').split('|').filter(Boolean);
  const chars = splitChars(el, keys);
  fills.push({ el, chars, last: -1, ...opts });
  return chars;
}
function addFillGroup(els, opts) {
  const chars = [];
  for (const el of els) chars.push(...splitChars(el, []));
  fills.push({ el: els[0], chars, last: -1, ...opts });
}

addFill($('#stmt'), { start: 780, range: 640, W: 6, base: MID });
addFillGroup([$('#gearP1'), $('#gearP2')], { start: 795, range: 611, W: 6, base: INK });
addFill($('#softP'), { start: 795, range: 611, W: 6, base: INK });
for (const id of ['gearTitle', 'solTitle', 'capsTitle', 'softTitle']) addFill($('#' + id), { start: 640, range: 220, W: 3, base: INK, big: true });

function updateFills() {
  for (const f of fills) {
    const top = f.el.getBoundingClientRect().top;
    const p = clamp((f.start - top) / f.range);
    const front = p * (f.chars.length + f.W);
    if (Math.abs(front - f.last) < 0.01) continue;
    f.last = front;
    f.chars.forEach((c, i) => {
      const k = clamp((front - i) / f.W);
      const target = c._key ? INK : f.base;
      c.style.color = mix(GREY, target, k);
    });
  }
}

for (const el of $$('.hero-copy span')) {
  const words = el.textContent.split(' ');
  el.innerHTML = words.map(w => `<span class="w">${w}</span>`).join(' ');
}
$$('.hero-copy .w').forEach((w, i) => { w.style.transitionDelay = `${0.75 + i * 0.035 + (w.closest('.l2') ? 0.12 : 0)}s`; });

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
function shuffle(el) {
  if (el._busy) return;
  const orig = el._orig || (el._orig = el.textContent);
  el._busy = true;
  const t0 = performance.now(), dur = 420;
  const step = () => {
    const p = (performance.now() - t0) / dur;
    if (p >= 1) { el.textContent = orig; el._busy = false; return; }
    el.textContent = [...orig].map((ch, i) => ch === ' ' || i / orig.length < p ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]).join('');
    requestAnimationFrame(step);
  };
  step();
}
document.addEventListener('mouseover', e => {
  const host = e.target.closest('a,button');
  if (!host || host.contains(e.relatedTarget)) return;
  const s = host.querySelector('.shuffle') || (host.classList.contains('tab') ? host.querySelector('.tl-txt') : null);
  if (s) shuffle(s);
});

function tickClock() {
  const d = new Date();
  let h = d.getUTCHours();
  const am = h < 12 ? 'am' : 'pm';
  h = h % 12 || 12;
  $('#clkH').textContent = h;
  $('#clkM').textContent = String(d.getUTCMinutes()).padStart(2, '0');
  $('#clkA').textContent = am;
}
tickClock();
setInterval(tickClock, 10000);

const peek = $('#peek');
const peekSrc = { 'cracks,': 'video/video1.mp4', deformations: 'video/video2.mp4', 'structural risks': 'video/video3.mp4' };
{
  const stmt = $('#stmt');
  const keyWords = [...stmt.children].filter(w => [...w.children].some(c => c._key));
  const groups = [['cracks,', [keyWords[0]]], ['deformations', [keyWords[1]]], ['structural risks', [keyWords[2], keyWords[3]]]];
  for (const [k, ws] of groups) for (const w of ws) {
    if (!w) continue;
    w.style.cursor = 'pointer';
    w.addEventListener('mouseenter', () => { if (!peek.src.endsWith(peekSrc[k])) peek.src = peekSrc[k]; peek.play().catch(() => {}); peek.classList.add('on'); });
    w.addEventListener('mouseleave', () => { peek.classList.remove('on'); });
  }
  addEventListener('mousemove', e => { peek.style.left = e.clientX + 'px'; peek.style.top = e.clientY + 'px'; }, { passive: true });
}

const SOL = [
  { id: 'energy', name: 'Energy', paras: ['Power grids, wind turbines, and solar arrays span thousands of acres of terrain that ground crews can no longer monitor at scale.', 'LiDAR-equipped UAVs eliminate access risk while cutting inspection cycles from weeks to hours.'], video: 'video/energy.mp4', stats: [[['Scope', '360°'], ['Scan modes', '2', .729]], [['Coverage', '100 km²/day'], ['Max altitude [m]', '500', .955]], [['Accuracy', '±2 cm'], ['Point rate [k/S]', '240', .764]]], tags: ['Wind Turbines', 'Solar Farms', 'Power Lines', 'Substations'] },
  { id: 'infrastructure', name: 'Infrastructure', paras: ['Bridges, tunnels, dams and road networks demand inspection cycles that traditional methods can no longer sustain.', 'Autonomous LiDAR scanning eliminates access risk and cuts survey time by up to 80%.'], video: 'video/infrastructure.mp4', stats: [[['Scope', '360°'], ['Scan modes', '60', .729]], [['Scout time', '< 40 min'], ['Max range [m]', '450', .66]], [['Accuracy', '±2 cm'], ['Points [M/S]', '40', .59]]], tags: ['Bridges', 'Tunnels', 'Dams', 'Roads'] },
  { id: 'industry', name: 'Industry', paras: ['Stockpile volumes, pit wall stability, and conveyor structures in active industrial sites require data that no ground crew can safely collect.', 'Drone LiDAR surveys replace hours of manual work with a single autonomous flight.'], video: 'video/industry.mp4', stats: [[['Scope', '360°'], ['Scan modes', '2', .729]], [['Coverage', '1.2 km × 1 km'], ['Accuracy [%]', '1-3', .625]], [['Accuracy', '±2 cm'], ['Point rate [k/S]', '240', .764]]], tags: ['Mining', 'Stockpiles', 'Pit Walls', 'Manufacturing'] },
  { id: 'geospatial', name: 'Geospatial', paras: ['City-scale digital twins and topographic surveys demand data density that satellite and traditional aerial methods cannot consistently deliver.', 'Drone LiDAR captures 100–500 points per square meter at centimeter-level accuracy.'], video: 'video/geospatial.mp4', stats: [[['Scope', '360°'], ['Scan modes', '2', .729]], [['Coverage', '10 km²/flight'], ['GSD [cm]', '3', .625]], [['Accuracy', '±2 cm'], ['Point density [/m²]', '400', .9375]]], tags: ['Urban Planning', 'Digital Twins', 'Flood Modeling', 'GIS'] },
];
const tabsEl = $('#tabs'), solVideo = $('#solVideo'), solTable = $('#solTable');
tabsEl.innerHTML = SOL.map((s, i) => `<button class="tab${i ? '' : ' on'}" data-i="${i}" type="button"><span class="tl-txt shuffle">${s.name}</span><i class="bar"></i></button>`).join('');
function setSol(i) {
  const s = SOL[i];
  $$('.tab', tabsEl).forEach((t, j) => t.classList.toggle('on', j === i));
  $('#solParas').innerHTML = s.paras.map(p => `<p>${p}</p>`).join('');
  solTable.innerHTML = s.stats.map(([a, b]) => `<div class="trow"><div class="tcell"><p class="tl">${a[0]}</p><p class="tv">${a[1]}</p></div><div class="tcell"><i class="meter" style="width:${(b[2] * 100).toFixed(1)}%"></i><p class="tl">${b[0]}</p><p class="tv">${b[1]}</p></div></div>`).join('');
  $('#solTags').innerHTML = s.tags.map(t => `<span class="tag">${t}</span>`).join('');
  if (!solVideo.src.endsWith(s.video)) { solVideo.src = s.video; solVideo.play().catch(() => {}); }
  if (solTable.classList.contains('in')) { solTable.classList.remove('in'); void solTable.offsetWidth; solTable.classList.add('in'); }
}
tabsEl.addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) setSol(+b.dataset.i); });
setSol(0);
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
io.observe($('#solVideoWrap'));
io.observe(solTable);

const CAPS = [
  { label: 'Scan', value: '360°', desc: 'Full-hemisphere LiDAR capture at 240,000 points per second across terrain, structures and vegetation in a single pass.' },
  { label: 'Connection', value: '7 km', desc: 'Encrypted dual-band command uplink with real-time point-cloud telemetry and automatic interference handling.' },
  { label: 'Compactness', value: '42 cm', desc: 'Folds down to 42 cm and deploys in minutes — no ground station, no tooling.' },
];
const CAP_SPLIT = [0, 0.28, 0.51];
$('#capsList').innerHTML = CAPS.map((c, i) => `<button class="cap${i ? '' : ' on'}" data-i="${i}" type="button">${c.label}</button>`).join('');
$('#capsList').addEventListener('click', e => {
  const b = e.target.closest('.cap'); if (!b) return;
  const sec = $('#caps'), pin = sec.offsetHeight - $('#capsPin').offsetHeight;
  scrollTo({ top: docTop(sec) - 76 + pin * (CAP_SPLIT[+b.dataset.i] + 0.04), behavior: 'smooth' });
});
let capIdx = -1;
function setCap(i) {
  if (i === capIdx) return;
  capIdx = i;
  $$('.cap').forEach((b, j) => b.classList.toggle('on', j === i));
  const v = $('#capsVal');
  v.innerHTML = `<span class="rv">${CAPS[i].value}</span>`;
  v.firstChild.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' });
  const d = $('#capsDesc');
  d.textContent = CAPS[i].desc;
  d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
}
setCap(0);

const STATS = [{ title: '[ TECH ]' }, { title: '[ PRECISION ]' }, { title: '[ RANGE ]' }];
const ticks = $('#dialTicks');
{
  let h = '';
  for (let a = 0; a < 360; a += 30) {
    const r = a * Math.PI / 180, x = Math.sin(r) * 346, y = -Math.cos(r) * 346;
    h += a % 90 === 0 ? `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(-Math.sin(r) * 10).toFixed(1)} ${(Math.cos(r) * 10).toFixed(1)}" stroke="rgba(36,54,63,.4)"/>` : `<circle cx="${(x * 0.9).toFixed(1)}" cy="${(y * 0.9).toFixed(1)}" r="1.4" fill="rgba(36,54,63,.32)"/>`;
  }
  h += `<path d="M0 -352 l-5 -8 h10 z" fill="rgba(36,54,63,.4)"/><path d="M${(Math.sin(2.2) * 300).toFixed(1)} ${(-Math.cos(2.2) * 300).toFixed(1)} l-6 4 l2 -7 z" fill="rgba(36,54,63,.4)"/>`;
  ticks.innerHTML = h;
}
const hubIcon = $('#hubIcon');
const HUB = [
  () => { let s = ''; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; s += `<circle cx="${(Math.cos(a) * 9).toFixed(2)}" cy="${(Math.sin(a) * 9).toFixed(2)}" r="${(1.7 + (i % 2) * .7).toFixed(1)}" fill="#24363f"/>`; } return `<g class="spin">${s}</g><circle r="2" fill="#24363f"/>`; },
  () => `<circle r="2.4" fill="#24363f"/>`,
  () => { let s = ''; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) s += `<circle cx="${x * 8}" cy="${y * 8}" r="2.2" fill="#24363f" class="pulse" style="animation-delay:${((x + y + 2) * .12).toFixed(2)}s"/>`; return s; },
];
let statIdx = -1;
function setStat(i) {
  if (i === statIdx) return;
  statIdx = i;
  $$('.stat').forEach((s, j) => s.classList.toggle('is-on', j === i));
  $('#dialTitle').textContent = STATS[i].title;
  hubIcon.innerHTML = HUB[i]();
  hubIcon.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 500, easing: 'cubic-bezier(.16,1,.3,1)' });
}
setStat(0);
{
  const st = document.createElement('style');
  st.textContent = '.spin{animation:hubspin 6s linear infinite;transform-origin:0 0}@keyframes hubspin{to{transform:rotate(360deg)}}.pulse{animation:hubpulse 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes hubpulse{50%{transform:scale(.4);opacity:.4}}';
  document.head.appendChild(st);
}

$('#scrollDown').addEventListener('click', () => scrollTo({ top: 900, behavior: 'smooth' }));

const manager = new THREE.LoadingManager();
const draco = new DRACOLoader(manager).setDecoderPath('./vendor/addons/libs/draco/');
const gltfLoader = new GLTFLoader(manager).setDRACOLoader(draco).setMeshoptDecoder(MeshoptDecoder);
let loadP = 0;
manager.onProgress = (u, l, t) => { loadP = l / t; };

const [envTex, droneG, morphG, landG] = await Promise.all([
  new THREE.TextureLoader(manager).loadAsync('./img/drone-env.jpg'),
  gltfLoader.loadAsync('./models/drone.glb'),
  gltfLoader.loadAsync('./models/terrain-morph.glb'),
  gltfLoader.loadAsync('./models/NewTerreain_006.glb'),
  document.fonts.load('300 64px Switzer'),
]);
envTex.mapping = THREE.EquirectangularReflectionMapping;
envTex.colorSpace = THREE.SRGBColorSpace;

function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: DEBUG });
  r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.outputColorSpace = THREE.SRGBColorSpace;
  return r;
}

const scene = new THREE.Scene();
scene.environment = envTex;
scene.environmentIntensity = 2;
const drone = droneG.scene;
scene.add(drone);
drone.traverse(o => {
  if (o.material && (o.material.name === 'BODY' || o.material.name === 'ARMS')) { o.material.metalness = 0; o.material.roughness = 1; }
});
const mixer = new THREE.AnimationMixer(drone);
const action = mixer.clipAction(droneG.animations[0]);
action.play();
const CLIP_END = droneG.animations[0].duration - 0.001;
const cams = [];
drone.traverse(o => { if (o.isCamera) cams.push(o); });
const master = drone.getObjectByName('Master_PSR');
const body = drone.getObjectByName('Body');
const lidar = drone.getObjectByName('Camera_ UPDOWN') || drone.getObjectByName('Camera_UPDOWN');

const motors = ['FL_Motor_1', 'FR_Motor_1', 'RL_Motor', 'RR_Motor_1'].map(n => drone.getObjectByName(n)).filter(Boolean);
const discTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 10, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.25, 'rgba(235,240,242,.35)'); g.addColorStop(.8, 'rgba(225,232,235,.55)'); g.addColorStop(.93, 'rgba(240,244,245,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  x.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(0,0,0,${Math.random() * .25})`; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); x.arc(128, 128, 30 + Math.random() * 95, 0, Math.PI * 2); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const props = motors.map(m => {
  const blades = m.children.filter(ch => /Propeller/.test(ch.name));
  let r = 0;
  m.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(m.matrixWorld).invert();
  const v = new THREE.Vector3();
  for (const b of blades) b.traverse(o => {
    if (!o.isMesh) return;
    const pos = o.geometry.attributes.position;
    for (let i = 0; i < pos.count; i += 7) { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv); r = Math.max(r, Math.hypot(v.x, v.z)); }
    o.material = o.material.clone(); o.material.transparent = true;
    o.userData.bladeMat = o.material;
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(r * 1.02, 64), new THREE.MeshBasicMaterial({ map: discTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.126;
  m.add(disc);
  return { m, blades, disc, ang: Math.random() * 6 };
});

const qSpin = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
let clock = 0, yawX = 0, yawOv = null, softOv = null;
const STAT_YAW = [0, 0.3, 0.62];
const gimY = drone.getObjectByName('Camera_leftRight'), gimX = drone.getObjectByName('Camera__UPDOWN') || drone.getObjectByName('Camera_UPDOWN');
const LOOK = { yaw: 0.25, pitch: 0.1, gYaw: 0.5, gPitch: 0.35, mx: 0.075, my: 0.05 };
const ms = { x: 0, y: 0, ex: 0, ey: 0 };
addEventListener('pointermove', e => { ms.x = e.clientX / innerWidth * 2 - 1; ms.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
const look = { yaw: 0, pitch: 0, gYaw: 0, gPitch: 0 };
const touched = [master, ...motors, gimY, gimX].filter(Boolean);
const base = touched.map(o => ({ o, p: o.position.clone(), q: o.quaternion.clone(), dirty: false }));
function applyTime(t) {
  for (const b of base) if (b.dirty) { b.o.position.copy(b.p); b.o.quaternion.copy(b.q); b.dirty = false; }
  action.time = clamp(t, 0, CLIP_END);
  mixer.update(0);
  for (const b of base) { b.p.copy(b.o.position); b.q.copy(b.o.quaternion); b.dirty = true; }
}
function poseDrone(t, spin, sway, dt, fixAng) {
  applyTime(t);
  for (const p of props) {
    p.ang += dt * 38 * spin;
    qSpin.setFromAxisAngle(Y, fixAng == null ? p.ang : fixAng);
    p.m.quaternion.multiply(qSpin);
    p.disc.material.opacity = spin;
    p.disc.visible = spin > 0.02;
    for (const b of p.blades) b.traverse(o => { if (o.userData.bladeMat) o.userData.bladeMat.opacity = 1 - 0.97 * spin; });
  }
  if (yawX) master.rotateY(yawX);
  if (look.yaw || look.pitch) { master.rotateY(look.yaw); master.rotateX(look.pitch); }
  if (gimY && look.gYaw) gimY.rotateY(look.gYaw);
  if (gimX && look.gPitch) gimX.rotateX(look.gPitch);
  if (sway) {
    master.rotateY(Math.sin(clock * 0.55) * 0.06 * sway);
    master.rotateZ(Math.sin(clock * 0.8 + 1) * 0.025 * sway);
    master.rotateX(Math.sin(clock * 0.65 + 2) * 0.02 * sway);
    master.position.y += Math.sin(clock * 1.1) * 0.35 * sway;
  }
  drone.updateMatrixWorld(true);
}

const camPos = new THREE.Vector3(), bodyPos = new THREE.Vector3();
function camDist(ci, t) {
  applyTime(t); drone.updateMatrixWorld(true);
  cams[ci].getWorldPosition(camPos); body.getWorldPosition(bodyPos);
  return camPos.distanceTo(bodyPos);
}
const pA = { x: 0, y: 0 }, pB = { x: 0, y: 0 }, vP = new THREE.Vector3();
function projAt(cam, t, zoom, ox, oy, w, h, out) {
  applyTime(t); drone.updateMatrixWorld(true);
  setCamView(cam, w, h, zoom, ox, oy);
  (lidar || body).getWorldPosition(vP); vP.project(cam);
  out.x = (vP.x + 1) / 2 * w; out.y = (1 - vP.y) / 2 * h;
  return out;
}
const D_REF = camDist(0, 10.33);
const D_STAT = camDist(0, 16.5);

const droneCanvas = $('#droneCanvas');
const r1 = makeRenderer(droneCanvas);

const LAND_T = [30.0, 33.4], LAND_REL = 620, LAND_DX = 16, LAND_Z0 = 0.12;
const landSt = { p: 0 };
const CUT = [10.36, 14.0], CUT_IN = 10.33, CUT_OUT = 14.2, CUT_K = 1.07;
const MAIN_SPEC = [
  [() => sec.hero.top, 6.6, 1, 0, 0],
  [() => sec.hero.top + innerHeight * 0.444, 7.1, 1, 0, 0],
  [() => sec.statement.top - 100, 8.0, 1, 0, 0],
  [() => sec.statement.top + 700, 8.4, 1, 0, 0],
  [() => sec.gear.top + 554 - 0.693 * innerHeight, 8.7, 1, 0, 0],
  [() => sec.gear.top + 704 - 0.693 * innerHeight, CUT_IN, 1, 0, 0],
  [() => sec.gear.top + 706 - 0.693 * innerHeight, CUT_OUT, 1, 0, 170],
  [() => sec.stats.top - 0.238 * innerHeight, 16.0, 1.5, -176, 30],
  [() => sec.stats.top + sec.stats.h - innerHeight, 17.0, 1.5, -176, 30],
];
let MAIN_K = [];
function sampleK(K, y) {
  if (y <= K[0][0]) return K[0].slice(1);
  for (let i = 1; i < K.length; i++) if (y <= K[i][0]) {
    const a = K[i - 1], b = K[i], u = sstep(a[0], b[0], y);
    return a.slice(1).map((v, j) => lerp(v, b[j + 1], u));
  }
  return K[K.length - 1].slice(1);
}

const st = { t: 2.0, zoom: 1, ox: 0, oy: 0, cx: 0, cy: 0, yaw: 0, ax: 0, intro: 0, introT0: 0 };
const sec = {};
function measure() {
  for (const id of ['hero', 'statement', 'gear', 'stats', 'solutions', 'caps', 'software', 'landing', 'footer']) { const el = $('#' + id); sec[id] = { top: docTop(el), h: el.offsetHeight }; }
  MAIN_K = MAIN_SPEC.map(k => [k[0](), ...k.slice(1)]);
}
measure();
addEventListener('resize', () => { measure(); resize(); });
new ResizeObserver(() => measure()).observe(document.body);

function setCamView(cam, w, h, zoom, ox, oy) {
  cam.aspect = w / h;
  cam.zoom = zoom;
  if (ox || oy) cam.setViewOffset(w, h, -ox, -oy, w, h); else cam.clearViewOffset();
  cam.updateProjectionMatrix();
}

const capsCanvas = $('#capsCanvas');
const r2 = makeRenderer(capsCanvas);
const cloud = new THREE.Group();
morphG.scene.updateMatrixWorld(true);
morphG.scene.traverse(o => {
  if (!o.isMesh) return;
  const g = o.geometry.clone();
  g.computeBoundingBox();
  const pa = g.attributes.position, bs = g.boundingBox.getSize(new THREE.Vector3());
  const sp = Math.max(bs.x, bs.z) / Math.sqrt(pa.count) * 1.2;
  for (let i = 0; i < pa.count; i++) { pa.setX(i, pa.getX(i) + (Math.random() - 0.5) * sp); pa.setZ(i, pa.getZ(i) + (Math.random() - 0.5) * sp); }
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x7f8b91, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }));
  pts.applyMatrix4(o.matrixWorld);
  cloud.add(pts);
});
cloud.scale.setScalar(900);
cloud.position.set(0, -60, 0);
cloud.visible = false;
scene.add(cloud);
const beam = (() => {
  const pts = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 17 - 0.5) * 0.2, l = 15 + Math.random() * 8;
    pts.push(0, 0, 0, -l, Math.sin(a) * l - l * 0.06, 0);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x4d9bff, transparent: true, opacity: 0.4, depthWrite: false, toneMapped: false }));
})();
beam.visible = false;
scene.add(beam);
const CAPCAM = [
  { ci: 1, zoom: 0.85, ox: 0, oy: 134 },
  { ci: 1, zoom: 1.15, ox: 12, oy: 110 },
  { ci: 1, zoom: 1.0, ox: 0, oy: 50, fitH: true },
];
const capSt = { flash: 1, shown: 0 };
const CLOUD = [{ p: [0, -40, -60], r: [0, 0, 0] }, { p: [0, 0, -160], r: [1.25, 0, 0] }];

const softCanvas = $('#softCanvas');
const r3 = makeRenderer(softCanvas);
r3.toneMapping = THREE.NeutralToneMapping;
r3.toneMappingExposure = 1.25;
const softScene = new THREE.Scene();
softScene.environment = envTex;
softScene.environmentIntensity = 0.8;
softScene.add(new THREE.HemisphereLight(0xffffff, 0x9aa4a9, 1.1));
const sun = new THREE.DirectionalLight(0xffffff, 3.2);
sun.position.set(-3, 5, 6);
softScene.add(sun);
const land = landG.scene;
softScene.add(land);
const landShader = { uniforms: { uTime: { value: 0 }, uReveal: { value: 0 } } };
const thickTex = await landG.parser.getDependency('texture', 0);
thickTex.colorSpace = THREE.NoColorSpace;
const LAND_Q = new URLSearchParams(location.search);
const LAND_CFG = { c0: +(LAND_Q.get('c0') || 0.012), c1: +(LAND_Q.get('c1') || 0.06), ld: +(LAND_Q.get('ld') || 7), r0: +(LAND_Q.get('r0') || 0.6), r1: +(LAND_Q.get('r1') || 0.9) };
land.traverse(o => {
  if (!o.isMesh) return;
  const m = o.material.clone();
  m.roughness = 0.85;
  if (m.normalScale) m.normalScale.multiplyScalar(0.45);
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = landShader.uniforms.uTime;
    sh.uniforms.uReveal = landShader.uniforms.uReveal;
    sh.uniforms.tThick = { value: thickTex };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;\nvarying vec2 vTU;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix * vec4(transformed,1.0)).xyz;\nvTU = uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uReveal;\nuniform sampler2D tThick;\nvarying vec3 vW;\nvarying vec2 vTU;')
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
      vec3 gN = normalize(cross(dFdx(vW), dFdy(vW)));
      if (abs(gN.y) < 0.12) discard;
      float th = texture2D(tThick, vTU).r;
      float thb = texture2D(tThick, vTU, 3.0).r;
      float rim = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
      float core = 1.0 - smoothstep(0.55, 0.86, th);
      float glow = 1.0 - smoothstep(0.72, 0.96, thb);
      float cyan = clamp(core * 0.95 + glow * 0.5 + smoothstep(LAND_R0, LAND_R1, rim) * 0.12, 0.0, 1.0);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.70, 0.96, 1.0), cyan * 0.85 * uReveal);
      gl_FragColor.rgb += vec3(0.18, 0.30, 0.32) * core * uReveal;
      float hh = vW.y * LAND_LD + sin(vW.x * 7.0) * 0.2 + sin(vW.z * 9.0) * 0.2;
      float f = fract(hh);
      float aa = fwidth(hh) * 1.7;
      float dl = min(f, 1.0 - f);
      float line = 1.0 - smoothstep(aa * 0.6, aa * 1.6, dl);
      float halo = 1.0 - smoothstep(0.0, aa * 6.0, dl);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.86, 0.98, 1.0), halo * 0.35 * uReveal);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0), line * uReveal);
      vec2 g = abs(fract(vW.xz * 18.0) - 0.5);
      float dots = (1.0 - smoothstep(0.03, 0.06, length(g))) * 0.6 * uReveal;
      gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0), dots);`)
      .replace(/LAND_C0/g, LAND_CFG.c0.toFixed(3)).replace(/LAND_C1/g, LAND_CFG.c1.toFixed(3)).replace(/LAND_LD/g, LAND_CFG.ld.toFixed(2)).replace(/LAND_R0/g, LAND_CFG.r0.toFixed(3)).replace(/LAND_R1/g, LAND_CFG.r1.toFixed(3));
  };
  o.material = m;
});
const landMesh = land.getObjectByName('Land');
if (landMesh) { landMesh.scale.y *= +(LAND_Q.get('sy') || 1); landMesh.scale.z *= +(LAND_Q.get('sz') || 1.35); landMesh.scale.x *= +(LAND_Q.get('sx') || 1); }
const softCams = {};
land.traverse(o => { if (o.isCamera) softCams[o.parent && o.parent !== land && o.parent.name ? o.parent.name : o.name] = o; });
const camFar = land.getObjectByName('CamFar'), camN1 = land.getObjectByName('CamNull1'), camN2 = land.getObjectByName('CamNull2') || camN1, camN3 = land.getObjectByName('CamNull3') || camN2;
const SOFT_NODES = [camFar, camN1, camN2, camN3];
const pa = new THREE.Vector3(), pb = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
const softCam = new THREE.PerspectiveCamera(30, 1, 0.05, 200);
const anchors = ['null_02', 'Null_03', 'Null_04'].map(n => land.getObjectByName(n));
const SOFT_END = { pos: new THREE.Vector3(4.46, 2.209, 5.425), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.148, 0.637, 0, 'YXZ')), lift: 15 };
const PINS = [
  { id: '01', title: 'Structural Fault Zone', desc: 'Surface deformation detected across a 42 m² sector. Confidence threshold exceeded at 87%.', risk: 'moderate' },
  { id: '02', title: 'Sediment Drift', desc: 'Gradual displacement of loose material along the drainage channel. Within expected seasonal range.', risk: 'low' },
  { id: '03', title: 'Erosion Scarp', desc: 'Exposed cut face retreating along the upper ridge. Material loss tracked at 3 cm per week.', risk: 'moderate' },
];
const pinsEl = $('#pins');
pinsEl.innerHTML = PINS.map((p, i) => `<div class="pin" data-i="${i}"><i class="pin-stem" style="height:70px"></i><button class="pin-head" type="button" style="top:-110px" aria-label="${p.title}"><img src="img/plus-small.svg" alt=""></button><div class="pin-card" style="top:-110px"><div class="pc-top"><span>${p.id}</span><img src="img/cross-small.svg" alt=""></div><p class="pc-title">${p.title}</p><p class="pc-desc">${p.desc}</p><div class="pc-bot"><span>risk level:</span><span>${p.risk}</span></div></div></div>`).join('');
const pinEls = $$('.pin', pinsEl);
pinsEl.addEventListener('click', e => { const p = e.target.closest('.pin'); if (!p) return; const was = p.classList.contains('open'); pinEls.forEach(x => x.classList.remove('open')); if (!was) p.classList.add('open'); });

function resize() {
  r1.setSize(innerWidth, innerHeight, false);
  const cv = capsCanvas.parentElement.getBoundingClientRect();
  r2.setSize(cv.width, cv.height, false);
  const sv = softCanvas.parentElement.getBoundingClientRect();
  r3.setSize(sv.width, sv.height, false);
}
resize();

const v3 = new THREE.Vector3();
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  clock += dt;
  const y = scrollY, vh = innerHeight, vw = innerWidth;
  updateFills();

  const statsTop = sec.stats.top, pinLen = sec.stats.h - vh;
  const svh = (y - statsTop) / vh;
  setStat(svh < 0.885 ? 0 : svh < 1.77 ? 1 : 2);
  $('#dial').style.transform = `rotate(${(y - statsTop) * 0.02}deg)`;

  const R1 = [sec.hero.top - y, sec.stats.top + sec.stats.h - y];
  const R2 = [sec.landing.top - y, sec.landing.top + sec.landing.h - y];
  let clipTop = null, clipBot = null, mode = 0;
  if (R1[1] > 0 && R1[0] < vh) { mode = 1; clipTop = Math.max(0, R1[0]); clipBot = Math.min(vh, R1[1]); }
  else if (R2[1] > 0 && R2[0] < vh) { mode = 2; clipTop = Math.max(0, R2[0]); clipBot = Math.min(vh, R2[1]); }
  if (mode) {
    droneCanvas.style.visibility = 'visible';
    droneCanvas.style.clipPath = `inset(${clipTop}px 0 ${vh - clipBot}px 0)`;
    let tT, zT, oxT, oyT, spin = 1, sway = 1, vz, vx, vy;
    const fitW = Math.pow(Math.min(1, (vw / vh) / 1.6), 0.7);
    const cam = cams[0];
    cloud.visible = false; beam.visible = false;
    if (mode === 1) {
      [tT, zT, oxT, oyT] = sampleK(MAIN_K, Math.min(y, statsTop + pinLen));
      if (tT > CUT[0] && tT < CUT[1]) tT = tT < (CUT[0] + CUT[1]) / 2 ? CUT_IN : CUT_OUT;
      oxT *= vh / 900; oyT *= vh / 900;
      if (y > statsTop + pinLen) oyT -= y - (statsTop + pinLen);
      const comp = tT > CUT_IN ? CUT_K * camDist(0, tT) / D_REF : 1;
      const s = sstep(MAIN_K[6][0], MAIN_K[7][0], y);
      zT = comp * lerp(1, 1.5 / (D_STAT / D_REF) / CUT_K, s);
      sway = 0.35 + 0.65 * s;
      if (st.intro < 1) {
        const k = easeOut(clamp((now - st.introT0) / 1900));
        st.intro = st.introT0 ? k : 0;
        tT = lerp(2.0, tT, st.intro);
      }
      const a = st.intro < 1 ? 1 : 1 - Math.pow(0.0009, dt);
      const across = (st.t < CUT[0] && tT > CUT[1]) || (st.t > CUT[1] && tT < CUT[0]);
      if (across && st.intro >= 1) {
        projAt(cam, st.t, st.zoom * fitW, (st.ox + st.cx) * fitW, (st.oy + st.cy) * fitW, vw, vh, pA);
        projAt(cam, tT, zT * fitW, (st.ox + st.cx) * fitW, (st.oy + st.cy) * fitW, vw, vh, pB);
        st.cx += (pA.x - pB.x) / fitW; st.cy += (pA.y - pB.y) / fitW;
        st.t = tT; st.zoom = zT;
      } else {
        const jump = Math.abs(tT - st.t) > 6;
        st.t = jump ? tT : lerp(st.t, tT, a);
        st.zoom = jump ? zT : lerp(st.zoom, zT, a);
        if (jump) st.oy = oyT;
      }
      st.ox = lerp(st.ox, oxT, a);
      st.oy = lerp(st.oy, oyT, a);
      const dk = Math.pow(0.08, dt);
      st.cx *= dk; st.cy *= dk;
      st.yaw += (STAT_YAW[statIdx] - st.yaw) * (1 - Math.pow(0.03, dt));
      yawX = yawOv != null ? yawOv : st.yaw;
      const me = 1 - Math.pow(0.04, dt);
      ms.ex += (ms.x - ms.ex) * me; ms.ey += (ms.y - ms.ey) * me;
      look.yaw = LOOK.yaw * ms.ex; look.pitch = LOOK.pitch * ms.ey; look.gYaw = LOOK.gYaw * ms.ex; look.gPitch = LOOK.gPitch * ms.ey;
      poseDrone(st.t, spin, sway, dt);
      yawX = 0; look.yaw = look.pitch = look.gYaw = look.gPitch = 0;
      vz = st.zoom * fitW; vx = (st.ox + st.cx) * fitW + st.ax; vy = (st.oy + st.cy) * fitW;
      if (s > 0.01) {
        setCamView(cam, vw, vh, vz, vx, vy);
        body.getWorldPosition(vP); vP.project(cam);
        st.ax += (vw / 2 - (vP.x + 1) / 2 * vw) * s * (1 - Math.pow(0.02, dt));
      } else st.ax *= Math.pow(0.02, dt);
      vx += ms.ex * vw / 2 * LOOK.mx; vy += ms.ey * vh / 2 * LOOK.my;
    } else {
      const lp = clamp((vh + 100 - R2[0] - LAND_REL) / (0.6 * vh));
      landSt.p += (lp - landSt.p) * (1 - Math.pow(0.005, dt));
      const k = easeOut(landSt.p);
      st.t = lerp(LAND_T[0], LAND_T[1], k);
      vz = fitW * lerp(LAND_Z0, 1, k);
      projAt(cam, st.t, vz, 0, 0, vw, vh, pA);
      vx = vw / 2 + LAND_DX - pA.x; vy = R2[0] + LAND_REL - pA.y;
      poseDrone(st.t, 0.85, 0.3, dt);
    }
    setCamView(cam, vw, vh, vz, vx, vy);
    r1.render(scene, cam);
  } else {
    droneCanvas.style.visibility = 'hidden';
  }
  if (R2[0] >= vh) landSt.p = 0;

  const capsTop = sec.caps.top, capsPinLen = sec.caps.h - (vh - 76);
  const cr = capsCanvas.getBoundingClientRect();
  if (cr.bottom > 0 && cr.top < vh) {
    const cp = clamp((y - (capsTop - 76)) / capsPinLen);
    const idx = cp < CAP_SPLIT[1] ? 0 : cp < CAP_SPLIT[2] ? 1 : 2;
    if (idx !== capIdx) { setCap(idx); capSt.flash = 0; }
    capSt.flash = Math.min(1, capSt.flash + dt * 2.4);
    if (capSt.flash >= 0.5) capSt.shown = idx;
    capsCanvas.style.opacity = capSt.flash < 1 ? Math.abs(capSt.flash * 2 - 1).toFixed(3) : '1';
    const di = capSt.shown;
    const sub = clamp(di === 0 ? cp / CAP_SPLIT[1] : di === 1 ? (cp - CAP_SPLIT[1]) / (CAP_SPLIT[2] - CAP_SPLIT[1]) : (cp - CAP_SPLIT[2]) / (1 - CAP_SPLIT[2]));
    const cc = CAPCAM[di];
    const t = di === 0 ? 19.5 : di === 1 ? lerp(22.0, 23.4, sub) : 27.0;
    const fu = di === 2 ? sstep(0, 0.24, sub) : 0;
    const spin = di === 2 ? (1 - fu) * 0.6 : 1;
    cloud.visible = di < 2;
    cloud.children.forEach(c => { c.material.color.setHex(0x8a969c); c.material.size = di === 1 ? 1.8 : 1.3; c.material.opacity = di === 1 ? 0.85 : 0.5; });
    const cf = CLOUD[Math.min(di, 1)];
    cloud.position.set(...cf.p); cloud.rotation.set(...cf.r);
    poseDrone(t, spin, di === 2 ? 0.15 : 0.5, dt, di === 2 ? Math.PI + 40 * (1 - fu) * (1 - fu) : null);
    const cam = cams[cc.ci];
    beam.visible = di === 0;
    if (beam.visible && lidar) {
      lidar.getWorldPosition(v3);
      beam.position.copy(v3);
      cam.getWorldQuaternion(beam.quaternion);
      beam.material.opacity = 0.3 + 0.12 * Math.sin(clock * 3);
    }
    const kf = cc.fitH ? cr.height / 532 : cr.width / 696;
    setCamView(cam, cr.width, cr.height, cc.fitH ? cc.zoom : cc.zoom * (cr.width / cr.height) / (696 / 532), cc.ox * kf, cc.oy * kf);
    r2.render(scene, cam);
  }

  const sv = softCanvas.getBoundingClientRect();
  if (sv.bottom > 0 && sv.top < vh) {
    const rv = sstep(vh * 0.55, vh * 0.35, sv.top);
    const k = sstep(vh * 0.35, 76, sv.top);
    softCanvas.parentElement.style.opacity = rv.toFixed(3);
    land.updateMatrixWorld(true);
    camN3.getWorldPosition(pa); camN3.getWorldQuaternion(qa);
    if (softOv && !softOv.pos) { SOFT_NODES[softOv[0]].getWorldPosition(pa); SOFT_NODES[softOv[1]].getWorldPosition(pb); SOFT_NODES[softOv[0]].getWorldQuaternion(qa); SOFT_NODES[softOv[1]].getWorldQuaternion(qb); softCam.position.lerpVectors(pa, pb, softOv[2]); softCam.quaternion.slerpQuaternions(qa, qb, softOv[2]); }
    else { softCam.position.lerpVectors(pa, SOFT_END.pos, k); softCam.quaternion.slerpQuaternions(qa, SOFT_END.q, k); }
    const fa = softCams.CamFar ? softCams.CamFar.fov : 30;
    softCam.fov = fa;
    softCam.setViewOffset(sv.width, sv.height, 0, SOFT_END.lift * k * sv.height / 557, sv.width, sv.height);
    if (softOv && softOv.pos) { softCam.position.fromArray(softOv.pos); softCam.quaternion.setFromEuler(new THREE.Euler(softOv.e[0], softOv.e[1], 0, 'YXZ')); softCam.fov = softOv.fov; }
    softCam.aspect = sv.width / sv.height;
    softCam.updateProjectionMatrix();
    landShader.uniforms.uReveal.value = rv;
    landShader.uniforms.uTime.value = clock;
    r3.render(softScene, softCam);
    const showPins = k > 0.95;
    anchors.forEach((a, i) => {
      if (!a) return;
      a.getWorldPosition(v3); v3.project(softCam);
      const el = pinEls[i];
      el.style.transform = `translate(${((v3.x + 1) / 2 * sv.width).toFixed(1)}px,${((1 - v3.y) / 2 * sv.height).toFixed(1)}px)`;
      el.classList.toggle('show', showPins && v3.z < 1);
    });
  }

  requestAnimationFrame(frame);
}

const lnum = $('#loaderNum');
const lt0 = performance.now();
await new Promise(res => {
  const tick = () => {
    const p = Math.min(loadP || 1, (performance.now() - lt0) / 1400);
    lnum.textContent = Math.round(p * 100);
    if (p >= 1) res(); else requestAnimationFrame(tick);
  };
  tick();
});
r1.compile(scene, cams[0]);
$('#loader').classList.add('done');
document.body.classList.add('is-in');
st.introT0 = performance.now();
st.t = 2.0;
setTimeout(() => document.body.classList.remove('is-loading'), DEBUG ? 0 : 1500);
requestAnimationFrame(t => { last = t; frame(t); });

window.__dbg = { setSoft: v => { softOv = v; }, land, softCam, SOFT_NODES, anchors, LAND_T, setYaw: v => { yawOv = v; }, st, sec, cams, setCap, MAIN_K, MAIN_SPEC, CAPCAM, cloud, beam, land, THREE, measure, r1, scene, camDist, applyTime, drone, projAt, setCamView, D_REF, props, lidar };
