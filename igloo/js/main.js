import { THREE, M, G, Time, Screen, frame, tween, killTweens, tex, setRenderer, mat, SceneBase } from './core.js';
import { fsQuad, renderQuad } from './particles.js';
import { SceneComposer, Bloom, Output, makeRT } from './post.js';
import * as S from './glsl/igloo.js';
import { IglooScene } from './scenes/igloo.js';
import { DomText, Reveal, CanvasText, CubeLabels, LinkUI } from './ui.js';

const loaderEl = document.getElementById('loader'), asciiEl = document.getElementById('loader-ascii');
const PAT = '---===+++===';
let li = 0;
const loaderTimer = setInterval(() => { li++; let s = ''; for (let k = 0; k < 10; k++) s += PAT[(k - li + PAT.length * 100) % PAT.length]; asciiEl.textContent = s; }, 50);

const DPR = devicePixelRatio <= 2 ? Math.min(devicePixelRatio, 1.15) : Math.min(devicePixelRatio, 1.5);
const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(DPR);
document.getElementById('webgl').appendChild(renderer.domElement);
setRenderer(renderer);

class StubScene extends SceneBase {
  constructor(height, color) {
    super('perspective');
    this.height = height; this.progress = 0; this.isSceneVisible = false; this.background = new THREE.Color(color);
    this.ready = Promise.resolve();
  }
  setVisible(v) { this.isSceneVisible = v; }
  resize() {}
}

const igloo = new IglooScene(renderer);
let cubes, entry;
try { cubes = new (await import('./scenes/cubes.js')).CubesScene(renderer); } catch (e) { console.error('cubes', e.message, e.stack); cubes = new StubScene(2, '#9aa0ad'); }
try { entry = new (await import('./scenes/entry.js')).EntryScene(renderer); } catch (e) { console.error('entry', e.message, e.stack); entry = new StubScene(5.5, '#b9bfcb'); }
const scenes = [igloo, cubes, entry];
cubes.controller = null;

const lutMat = mat({ uniforms: { tDiffuse: { value: null }, tLUT: { value: igloo.lut }, uLUTSize: { value: 1 }, uLUTIntensity: { value: 1 }, uGradientAlpha: igloo.postUniforms.uGradientAlpha }, vertexShader: S.m3_vs, fragmentShader: S.m3_fs, depthTest: false, depthWrite: false });
igloo.lut._loaded.then(t => { lutMat.uniforms.uLUTSize.value = t.image.width; });
const composers = [new SceneComposer(renderer, igloo, [lutMat]), new SceneComposer(renderer, cubes, cubes.passes || []), new SceneComposer(renderer, entry, entry.passes || [])];

const material = mat({
  uniforms: {
    tScene1: { value: null }, tScene2: { value: null }, tScroll: { value: tex('scroll-datatexture.ktx2', 'colordata-repeat') }, uProgress: { value: 0 }, uProgressVel: { value: 0 },
    tDetail: { value: null }, uInCubes: { value: false }, tCubes: { value: null }, uDetailProgress: { value: 0 }, uDetailProgress2: { value: 0 },
    tFrost: { value: tex('frost-datatexture.ktx2', 'colordata-repeat') }, tBlue: { value: tex('noises/blue-8-128-rgb.ktx2', 'colordata-repeat') }, uBlueOffset: { value: new THREE.Vector2() },
  }, vertexShader: S.f3_vs, fragmentShader: S.f3_fs, depthTest: false, depthWrite: false,
});
const materialLoad = mat({ uniforms: { tScene: { value: null }, uColor: { value: new THREE.Color('#8b909d') }, uIntro: { value: 0 } }, vertexShader: S.p3_vs, fragmentShader: S.p3_fs, depthTest: false, depthWrite: false });
const mainQuad = fsQuad(materialLoad);
const mainRT = makeRT(2, 2);
const bloom = new Bloom(renderer, { levels: 6, luminanceThreshold: 0.2, smoothing: 0.03, intensity: 1, radius: 0.85 });
const output = new Output(renderer);

const ctl = {
  scroll: { total: 0, targetY1: 0, targetY2: 0, y: 0, velocity: 0 },
  autoCenter: { needed: false, animating: false, lastTarget: 0, lastTime: 0 },
  mult: 0.00075, enabled: false, current: 0,
  round: v => M.round(v, 2),
  centerScroll(e, t) {
    const s = this.round(e); this.autoCenter.animating = true;
    const sync = () => { this.scroll.targetY1 = this.scroll.y; this.scroll.targetY2 = this.scroll.y; this.autoCenter.lastTarget = this.scroll.y; };
    if (t <= 0) { killTweens(this.scroll); this.scroll.y = s; sync(); this.autoCenter.animating = false; return; }
    tween(this.scroll, 'y', { to: s, duration: t, ease: 'inOut3', onUpdate: sync, onComplete: () => { this.autoCenter.animating = false; } });
  },
  stopAutoCenter() { if (this.autoCenter.animating) { killTweens(this.scroll); this.autoCenter.animating = false; } },
  render() {
    const sc = this.scroll, ac = this.autoCenter;
    if (sc.targetY2 !== ac.lastTarget) { ac.needed = true; ac.lastTarget = sc.targetY2; ac.lastTime = Time.time; }
    const e = sc.y;
    sc.targetY1 = M.lerpFPSLimited(sc.targetY1, sc.targetY2, 0.075, 100 * this.mult);
    sc.y = M.lerpFPS(sc.y, sc.targetY1, 0.15);
    const t = 750 * this.mult;
    sc.targetY2 = M.clamp(sc.targetY2, sc.y - t, sc.y + t);
    if (Math.abs(sc.y - sc.targetY2) < 0.1 * this.mult) { sc.y = sc.targetY2; sc.targetY1 = sc.targetY2; }
    sc.velocity += Math.abs(sc.y - e); sc.velocity *= M.frictionFPS(0.98); sc.velocity = M.clamp(sc.velocity, 0, 1); if (Math.abs(sc.velocity) < 0.001) sc.velocity = 0;
    sc.total = 0;
    for (const A of scenes) { A.__top = sc.total; A.__bottom = A.__top + A.height; sc.total += A.height; }
    const s = sc.y % sc.total, n = sc.y >= 0 ? s : sc.total - Math.abs(s), r = n + 1, a = r % sc.total;
    let o = null, l = null, c = 0;
    scenes.forEach((A, p) => {
      const m = this.round(n), g = this.round(a), x = m >= A.__top && m < A.__bottom, v = g > A.__top && g <= A.__bottom;
      if (x || v) { const y = x ? r : a, Sx = A.__bottom - A.__top; A.progress = (y - A.__top) / (Sx + 1); if (x) o = p; else { l = p; c = a - A.__top; } A.setVisible(true); }
      else A.setVisible(false);
    });
    if (o !== null) { composers[o].render(); material.uniforms.tScene1.value = composers[o].readBuffer.texture; materialLoad.uniforms.tScene.value = composers[o].readBuffer.texture; }
    if (l !== null) { composers[l].render(); material.uniforms.tScene2.value = composers[l].readBuffer.texture; }
    material.uniforms.uProgress.value = c; material.uniforms.uProgressVel.value = sc.velocity;
    this.current = o;
    if (ac.needed && !ac.animating && Time.time - ac.lastTime > 1.4) {
      ac.needed = false;
      const p = sc.targetY2 % sc.total, A = sc.targetY2 >= 0 ? p : sc.total - Math.abs(p), mm = (A + 1) % sc.total;
      if (c % 1 !== 0) {
        const g = ['Top', 'Bottom']; let x = Infinity, v = 0;
        [o, l].forEach(Mi => {
          if (Mi === null) return;
          const E = { sceneTop: scenes[Mi].__top, sceneBottom: scenes[Mi].__bottom, screenTop: A > mm ? A - sc.total : A };
          E.screenBottom = E.screenTop + 1;
          g.forEach(_ => g.forEach(I => { const P = E[`scene${_}`] - E[`screen${I}`]; if (Math.abs(P) < x) { x = Math.abs(P); v = P; } }));
        });
        if (v === 0) return;
        let y = sc.targetY2 + v, Sd = 2;
        const w = v < 0 ? o : l, C = scenes[w];
        if (typeof C.initialScrollAutocenter === 'number' && typeof C.finalScrollAutocenter === 'number') {
          const Mm = 1 / (C.height + 1), _ = ((w === o ? 1 - C.finalScrollAutocenter : C.initialScrollAutocenter) - Mm) * (C.height + 1);
          y += _ * Math.sign(v); Sd += _ * 2;
        }
        this.centerScroll(y, Sd);
      } else if (o !== null && scenes[o].autoCenter) scenes[o].autoCenter(this, A);
    }
  },
};

addEventListener('wheel', e => { e.preventDefault(); if (!ctl.enabled) return; ctl.stopAutoCenter(); ctl.scroll.targetY2 += e.deltaY * (e.deltaMode === 1 ? 33 : 1) * ctl.mult; }, { passive: false });
addEventListener('keydown', e => {
  if (!ctl.enabled) return; ctl.stopAutoCenter();
  if (e.key === 'ArrowDown') ctl.scroll.targetY2 += 150 * ctl.mult;
  if (e.key === 'ArrowUp') ctl.scroll.targetY2 -= 150 * ctl.mult;
});
let touchY = null;
addEventListener('touchstart', e => { touchY = e.touches[0].clientY; }, { passive: true });
addEventListener('touchmove', e => { if (!ctl.enabled || touchY === null) return; const y = e.touches[0].clientY; ctl.stopAutoCenter(); ctl.scroll.targetY2 += (touchY - y) / Screen.h * 2 * 1.25; touchY = y; }, { passive: true });

cubes.controller = ctl;
const ui = {
  logo: document.getElementById('logo'),
  scrollmsg: new DomText(document.getElementById('scrollmsg')),
  sound: new DomText(document.querySelector('#sound .txt')),
  soundIcon: document.querySelector('#sound svg'),
  shown: false, scrollHidden: false,
};
ui.scrollmsg.update(); ui.sound.update();

const blocks = {
  copyright: { text: '// Copyright © 2026', left: 25, top: 70, lh: 14.3, size: 12, color: '#3C3C54', r: new Reveal() },
  rights: { text: 'Usman Haider.\nAll Rights Reserved.', left: 25, top: 98, lh: 14.3, size: 12, color: '#ffffff', r: new Reveal() },
  title: { text: '////// Manifesto', align: 'right', right: 25, top: 28, lh: 12.6, size: 12, color: '#3C3C54', r: new Reveal() },
  text: { text: 'My mission is to\nbuild the next\ngeneration of\npersonal sites at\nthe intersection\nof Motion, 3D,\nand story.', align: 'right', right: 25, top: 55, lh: 12.6, size: 12, color: '#ffffff', r: new Reveal() },
};
const iglooText = new CanvasText([blocks.copyright, blocks.rights, blocks.title, blocks.text], DPR);
igloo.add(iglooText.mesh);
const manifesto = {
  canBeShown: false, visible: false, once: false,
  show() {
    if (this.visible) return; this.visible = true;
    [blocks.copyright, blocks.rights, blocks.title, blocks.text].forEach((b, t) => {
      const s = this.once ? t * 0.15 : t < 2 ? 0.75 + t * 0.2 : (t - 1) * 0.2;
      b.r.show(s, t > 0 ? 1.75 : 1);
    });
    this.once = true;
  },
  hide() { if (!this.visible) return; this.visible = false; for (const b of Object.values(blocks)) { killTweens(b.r); b.r.set(0); } },
  update(p, reset) { if (reset || p < 0.15) this.hide(); if (this.canBeShown && p > 0.25 && p < 0.8) this.show(); },
};
igloo.onProgress = (p, reset) => manifesto.update(p, reset);
igloo.onShowUI = () => {
  manifesto.canBeShown = true; ui.shown = true;
  setTimeout(() => ui.logo.classList.remove('hide'), 750);
  ui.scrollmsg.r.show(1); ui.sound.r.show(1);
  setTimeout(() => ui.soundIcon.style.setProperty('--o', 1), 1000);
};

function resize() {
  Screen.w = innerWidth; Screen.h = innerHeight;
  renderer.setSize(Screen.w, Screen.h);
  const w = Math.floor(Screen.w * DPR), h = Math.floor(Screen.h * DPR);
  G.resolution.value.set(w, h); G.resolutionUI.value.set(Screen.w, Screen.h); G.aspect.value = w / h;
  composers.forEach(c => c.setSize(w, h)); mainRT.setSize(w, h); bloom.setSize(w, h);
  scenes.forEach(s => s.resize && s.resize());
  const mob = Screen.w < 640 || Screen.h < 640, low = Screen.w < 1600 || Screen.h < 800;
  const L = mob ? { m: 25, tm: 25, fs: 12, logo: 137 } : low ? { m: 50, tm: 45, fs: 14, logo: 160 } : { m: 125, tm: 90, fs: 17, logo: 200 };
  const k = L.fs / 12, st = document.getElementById('ui').style;
  st.setProperty('--m', L.m + 'px'); st.setProperty('--tm', L.tm + 'px'); st.setProperty('--k', k); st.setProperty('--fs', L.fs + 'px'); st.setProperty('--logo', L.logo + 'px');
  Object.assign(blocks.copyright, { left: L.m, top: L.tm + 45 * k, lh: 14.3 * k, size: L.fs });
  Object.assign(blocks.rights, { left: L.m, top: L.tm + 73 * k, lh: 14.3 * k, size: L.fs });
  Object.assign(blocks.title, { right: L.m, top: L.tm + 3 * k, lh: 12.6 * k, size: L.fs });
  Object.assign(blocks.text, { right: L.m, top: L.tm + 30 * k, lh: 12.6 * k, size: L.fs });
  iglooText.resize();
  ctl.stopAutoCenter(); ctl.scroll.targetY2 = ctl.scroll.y; ctl.scroll.targetY1 = ctl.scroll.y; ctl.autoCenter.lastTarget = Infinity;
}
addEventListener('resize', resize);
resize();

let started = false, cubeLabels = [], linkUI = null;
function loop(now) {
  requestAnimationFrame(loop);
  frame(now);
  if (!started) return;
  material.uniforms.uBlueOffset.value.set(Math.random() * 10, Math.random() * 12.5);
  iglooText.update();
  ctl.render();
  renderQuad(renderer, mainQuad, mainRT);
  const b = bloom.render(mainRT.texture);
  output.render(mainRT.texture, b, igloo.bloomIntensity ? igloo.bloomIntensity.value : 1);
  ui.scrollmsg.update(); ui.sound.update();
  cubeLabels.forEach((lb, i) => lb.update(cubes, cubes.isSceneVisible && ctl.current === 1 && Math.abs(cubes.cubes[i].options.centeredProgress - cubes.progress) < 0.1));
  if (linkUI) linkUI.update(entry, entry.containerparticles.mesh, entry.isSceneVisible ? entry.containerparticles.uiAmount || 0 : 0);
  const inIgloo = ctl.current === 0 && Math.abs(igloo.progress - igloo.initialScrollAutocenter) < 0.12;
  if (ui.shown && !inIgloo && !ui.scrollHidden) { ui.scrollHidden = true; ui.scrollmsg.r.hide(0.5); }
  else if (ui.shown && inIgloo && ui.scrollHidden) { ui.scrollHidden = false; ui.scrollmsg.r.show(0); }
}
requestAnimationFrame(loop);

await Promise.all([igloo.ready, cubes.ready, entry.ready, document.fonts.load('500 12px Plex'), material.uniforms.tScroll.value._loaded, material.uniforms.tBlue.value._loaded]);
const lblRoot = document.getElementById('labels');
if (cubes.cubes) cubeLabels = cubes.cubes.map((c, i) => new CubeLabels(lblRoot, c, [{ title: 'PROJECT_HU_01\nNORTH STUDY', temp: 'TEMP   28.57\n       -01.91', date: 'D 03.05.2021\nCLICK TO EXPLORE' }, { title: 'PROJECT_HU_02\nSIGNAL LAB', temp: 'TEMP   24.10\n       -03.02', date: 'D 06.01.2023\nCLICK TO EXPLORE' }][i]));
if (entry.containerparticles) linkUI = new LinkUI(lblRoot, ['LinkedIn', 'X / Twitter', 'GitHub'], i => entry.containerparticles.setLink(i));
const I = 1 / (igloo.height + 1);
ctl.centerScroll((igloo.initialScrollAutocenter - I) * (igloo.height + 1), 0);
ctl.render();
started = true;
clearInterval(loaderTimer);
loaderEl.classList.add('out');
setTimeout(() => { loaderEl.style.display = 'none'; }, 1100);
mainQuad.material = materialLoad;
tween(materialLoad.uniforms.uIntro, 'value', { from: 0, to: 1, duration: 1, ease: 'inOut3' });
igloo.playIntro(ctl);
setTimeout(() => { mainQuad.material = material; ctl.enabled = true; }, 5000);

window.__dbg = { ctl, scenes, igloo, renderer, Time, material, materialLoad, manifesto, ui, get ready() { return started; } };
