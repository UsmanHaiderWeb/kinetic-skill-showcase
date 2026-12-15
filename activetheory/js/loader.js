import { tween, updateTweens } from './hydra.js';

export class Loader {
  constructor(el) {
    this.el = el;
    this.behind = el.querySelector('.behind');
    this.text = el.querySelector('.pct');
    this.state = { percent: 0, opacity: 1, textOpacity: 1 };
    this.target = 0;
    this.tick = 0;
    this.colors = ['#86cfd1', '#ace6e8', '#77c4d9'];
    let rows = '';
    for (let i = 0; i < 16; i++) rows += '/'.repeat(30) + '\n';
    this.rows = rows;
    this.t12 = setInterval(() => this.drawBehind(), 1000 / 12);
    this.t24 = setInterval(() => this.drawText(), 1000 / 24);
    this.raf = () => { this.applyOpacity(); if (!this.dead) requestAnimationFrame(this.raf); };
    requestAnimationFrame(this.raf);
    el.style.opacity = 1;
  }
  set(p) {
    this.max = Math.max(this.max || 0, p);
    tween(this.state, 'percent', 0.9 * this.max, 500, 'linear');
  }
  drawBehind() {
    this.tick++;
    const p = this.state.percent;
    const text = this.rows.slice(0, Math.round(p * this.rows.length));
    if (!text.length) { this.behind.textContent = text; return; }
    const r = text.split('');
    const rep = Math.round(100 * p).toString();
    const n = this.tick % 2 === 0 ? 30 : 0;
    for (let i = 0; i < n; i++) {
      const k = Math.floor(Math.random() * text.length);
      if (!['\u00a0', ' ', '\n', '?', ','].includes(r[k])) r[k] = rep.charAt(Math.floor(Math.random() * rep.length));
    }
    this.behind.textContent = r.join('');
  }
  drawText() {
    this.text.style.color = this.colors[Math.floor(Math.random() * 3)];
    let pc = Math.round(100 * this.state.percent);
    let s = pc < 10 ? '//' + pc : pc < 100 ? '/' + pc : '>>>';
    this.text.textContent = s;
  }
  applyOpacity() {
    this.behind.style.opacity = 0.4 * this.state.opacity;
    this.text.style.opacity = this.state.textOpacity;
  }
  async finish() {
    tween(this.state, 'opacity', 0, 2000, 'easeOutSine');
    tween(this.state, 'textOpacity', 0, 2000, 'easeInOutSine');
    await tween(this.state, 'percent', 1, 300, 'easeOutSine');
    await new Promise(r => setTimeout(r, 500));
    setTimeout(() => { this.dead = true; clearInterval(this.t12); clearInterval(this.t24); this.el.style.display = 'none'; }, 2000);
  }
}
