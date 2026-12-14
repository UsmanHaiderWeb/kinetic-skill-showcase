import { THREE, M, Screen, tween } from './core.js';

const GLYPHS = '!#$%&*+-/0123456789<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}~';

function falloff(x, m, p) { const a = M.mix(-m, 1, M.clamp(p)); return M.linearstep(a + m, a, x); }

export function scramble(text, s1, s2) {
  const n = Math.max(1, text.replace(/\n/g, '').length - 1);
  const out = []; let i = 0;
  for (const ch of text) {
    if (ch === '\n') { out.push({ ch, a: 1 }); continue; }
    const w = i / n; i++;
    const a = falloff(w, 0.1, s1), t2 = falloff(w, 1, s2);
    const k = Math.floor((1 - t2) * 5.753) % 8;
    let c = ch;
    if (k > 0 && ch !== ' ') c = GLYPHS[(ch.charCodeAt(0) * 7 + k * 13) % GLYPHS.length];
    out.push({ ch: c, a });
  }
  return out;
}

export class Reveal {
  constructor() { this.s1 = 0; this.s2 = 0; }
  show(delay = 0, n = 1) { this.s1 = 0; this.s2 = 0; tween(this, 's1', { from: 0, to: 1, delay, duration: 0.4 * n, ease: 'sine.out' }); tween(this, 's2', { from: 0, to: 1, delay, duration: 0.75 * n, ease: 'sine.out' }); }
  hide(d = 0.5) { tween(this, 's1', { to: 0, duration: d, ease: 'sine.out' }); tween(this, 's2', { to: 0, duration: d, ease: 'sine.out' }); }
  set(v) { this.s1 = v; this.s2 = v; }
  key() { return M.round(this.s1, 3) + ':' + M.round(this.s2, 3); }
}

export class DomText {
  constructor(el) { this.el = el; this.text = el.dataset.text.replace(/\\n/g, '\n'); this.r = new Reveal(); this._k = ''; }
  update() {
    const k = this.r.key(); if (k === this._k) return; this._k = k;
    const parts = scramble(this.text, this.r.s1, this.r.s2);
    let html = '';
    for (const p of parts) {
      if (p.ch === '\n') { html += '\n'; continue; }
      const c = p.ch === '<' ? '&lt;' : p.ch === '&' ? '&amp;' : p.ch;
      html += p.a >= 0.999 ? c : `<span style="opacity:${M.round(p.a, 2)}">${c}</span>`;
    }
    this.el.innerHTML = html;
  }
}

export class CanvasText {
  constructor(blocks, dpr) {
    this.blocks = blocks; this.dpr = dpr;
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace; this.texture.generateMipmaps = false; this.texture.minFilter = THREE.LinearFilter;
    this._k = ''; this.resize();
    const m = new THREE.ShaderMaterial({
      uniforms: { tMap: { value: this.texture } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'uniform sampler2D tMap; varying vec2 vUv; void main(){ vec4 c = texture2D(tMap, vUv); gl_FragColor = c; }',
      transparent: true, depthTest: false, depthWrite: false,
    });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 2000;
  }
  resize() { this.canvas.width = Math.round(Screen.w * this.dpr); this.canvas.height = Math.round(Screen.h * this.dpr); this._k = ''; }
  update() {
    const k = this.blocks.map(b => b.r.key()).join('|');
    if (k === this._k) return; this._k = k;
    const c = this.ctx, d = this.dpr;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    c.setTransform(d, 0, 0, d, 0, 0); c.textBaseline = 'top';
    for (const b of this.blocks) {
      if (b.r.s1 <= 0) continue;
      c.font = `500 ${b.size}px Plex, monospace`;
      const cw = c.measureText('M').width;
      const lines = [[]];
      for (const p of scramble(b.text, b.r.s1, b.r.s2)) { if (p.ch === '\n') lines.push([]); else lines[lines.length - 1].push(p); }
      lines.forEach((ln, li) => {
        const w = ln.length * cw, x0 = b.align === 'right' ? Screen.w - b.right - w : b.left, y = b.top + li * b.lh;
        ln.forEach((p, ci) => { if (p.a <= 0) return; c.globalAlpha = p.a; c.fillStyle = b.color; c.fillText(p.ch, x0 + ci * cw, y); });
      });
    }
    c.globalAlpha = 1;
    this.texture.needsUpdate = true;
  }
}

const _v = new THREE.Vector3();
function project(obj, camera, out) {
  obj.getWorldPosition(_v); _v.project(camera);
  out.x = (_v.x * 0.5 + 0.5) * Screen.w; out.y = (-_v.y * 0.5 + 0.5) * Screen.h; return out;
}

function el(cls, html, parent) { const d = document.createElement('div'); d.className = cls; if (html !== undefined) d.innerHTML = html; parent.appendChild(d); return d; }

export class CubeLabels {
  constructor(root, cube, info) {
    this.cube = cube; this.root = el('cubelbl', '', root);
    const t = el('lbl-title txt', '', this.root); t.dataset.text = info.title;
    const tp = el('lbl-temp txt', '', this.root); tp.dataset.text = info.temp;
    const d = el('lbl-date txt right', '', this.root); d.dataset.text = info.date;
    this.lines = el('lbl-lines', '<svg width="100%" height="100%"><path d="" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="1"/></svg>', this.root);
    this.texts = [new DomText(t), new DomText(tp), new DomText(d)];
    this.parts = { t, tp, d }; this.visible = false; this.p = { x: 0, y: 0 };
  }
  update(scene, show) {
    if (show && !this.visible) { this.visible = true; this.texts.forEach((x, i) => x.r.show(i * 0.12, 1.4)); this.root.style.opacity = 1; }
    if (!show && this.visible) { this.visible = false; this.texts.forEach(x => x.r.hide(0.3)); }
    this.texts.forEach(x => x.update());
    if (!this.visible && this.texts[0].r.s1 <= 0.001) { this.root.style.opacity = 0; return; }
    const k = Screen.h / 633, p = project(this.cube, scene.camera, this.p);
    const set = (e, dx, dy, r) => { e.style.transform = `translate(${Math.round(p.x + dx * k)}px, ${Math.round(p.y + dy * k)}px)${r ? ' translateX(-100%)' : ''}`; };
    set(this.parts.t, -173, -239); set(this.parts.tp, 113, -147); set(this.parts.d, 150, 87, true);
    const s = this.texts[0].r.s1, x = p.x, y = p.y;
    const path = `M${x - 173 * k} ${y - 196 * k} h${98 * k * s} l${40 * k * s} ${51 * k * s} M${x + 30 * k} ${y + 120 * k} h${120 * k * s} M${x + 122 * k} ${y + 120 * k} l${28 * k * s} ${48 * k * s}`;
    this.lines.firstChild.firstChild.setAttribute('d', path);
  }
}

export class LinkUI {
  constructor(root, names, onChange) {
    this.names = names; this.i = 0; this.onChange = onChange;
    this.root = el('linkui', '', root);
    const arrow = dir => `<svg viewBox="0 0 54 12" width="54" height="12"><path d="${dir < 0 ? 'M53 6H1M1 6l6-5' : 'M1 6h52M53 6l-6 5'}" fill="none" stroke="#fff" stroke-width="1"/></svg>`;
    this.left = el('lnk-arrow', arrow(-1), this.root); this.right = el('lnk-arrow', arrow(1), this.root);
    this.box = el('lnk-box', '<i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>', this.root);
    this.label = el('lnk-label txt', '', this.box); this.prev = el('lnk-side txt', '', this.root); this.next = el('lnk-side txt', '', this.root);
    this.left.style.pointerEvents = this.right.style.pointerEvents = this.box.style.pointerEvents = 'auto';
    this.left.onclick = () => this.go(-1); this.right.onclick = () => this.go(1);
    this.box.onclick = () => window.open('#', '_self');
    this.label.dataset.text = names[0]; this.prev.dataset.text = names[names.length - 1].slice(-3); this.next.dataset.text = names[1].slice(0, 3);
    this.txt = new DomText(this.label);
    this.side = [new DomText(this.prev), new DomText(this.next)];
    this.visible = false; this.p = { x: 0, y: 0 };
  }
  go(d) {
    this.i = (this.i + d + this.names.length) % this.names.length;
    const n = this.names, i = this.i;
    this.txt.text = n[i]; this.side[0].text = n[(i - 1 + n.length) % n.length].slice(-3); this.side[1].text = n[(i + 1) % n.length].slice(0, 3);
    this.txt.r.show(0, 0.8); this.side.forEach(s => s.r.show(0.1, 0.8));
    this.onChange && this.onChange(i);
  }
  update(scene, anchor, amount) {
    const show = amount > 0.5;
    if (show && !this.visible) { this.visible = true; this.txt.r.show(0.2, 1); this.side.forEach(s => s.r.show(0.3, 1)); }
    if (!show && this.visible) { this.visible = false; this.txt.r.hide(0.3); this.side.forEach(s => s.r.hide(0.3)); }
    this.txt.update(); this.side.forEach(s => s.update());
    const o = M.smoothstep(0.5, 1, amount);
    this.root.style.opacity = o; this.root.style.pointerEvents = o > 0.5 ? 'auto' : 'none';
    if (o <= 0) return;
    const k = Screen.h / 633, p = project(anchor, scene.camera, this.p);
    const set = (e, dx, dy) => { e.style.transform = `translate(${Math.round(p.x + dx * k)}px, ${Math.round(p.y + dy * k)}px) translate(-50%, -50%)`; };
    set(this.left, -271, -1); set(this.right, 269, -1); set(this.box, 0, 227); set(this.prev, -142, 227); set(this.next, 112, 227);
    this.prev.style.opacity = 0.35; this.next.style.opacity = 0.6;
  }
}
