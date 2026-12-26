'use strict';
PAL.fest = { s0: '#0c1030', s1: '#2c3470', far: '#34466a', near: '#26414c', ground: '#2a4f37', dirt: '#5e4632', trunk: '#3e2c1e', leaf: '#1f4632', leaf2: '#2a5c42', river: '#33568a', cloud: '#323d6c', sun: 0, ink: '#0d0a12', lum: .55 };
PAL.eclipse = { s0: '#12070e', s1: '#3a1626', far: '#3a2a40', near: '#2a2632', ground: '#2a3326', dirt: '#4a3226', trunk: '#30201a', leaf: '#1f2e26', leaf2: '#2a3a30', river: '#3a3050', cloud: '#2e2236', sun: 0, ink: '#0d0a12', lum: .62 };

const MOON = { x: 1470, y: 175, r: 64 };
const UMB = 2.7;
function redK(u) { return clamp(1 - (Math.abs(u) - 1.2) / 1.3); }
function darkK(u) { return clamp(1 - (Math.abs(u) - 1.6) / 2.2); }
const MARIA = [[-.28, -.2, .3, .22], [.18, -.3, .22, .16], [.1, .15, .34, .24], [-.3, .3, .18, .14], [.35, .05, .14, .2]];
const CRAT = [[-.5, .1, .09], [.45, .4, .07], [-.1, .55, .06], [.2, -.6, .05], [.55, -.25, .06], [-.35, -.55, .05]];
function drawMoon(x, y, r, u, o = {}) {
  const red = redK(u), dk = darkK(u), halo = o.halo ?? 1;
  if (halo > 0) { glow(x, y, r * 4.2, r * 4.2, mixC('#c9d6ff', '#ff6a3a', red), (.42 - dk * .28) * halo); glow(x, y, r * 1.8, r * 1.8, mixC('#ffffff', '#ff8a5a', red), (.35 - dk * .2) * halo); }
  X.save(); X.translate(x, y);
  X.beginPath(); X.arc(0, 0, r, 0, TAU); X.closePath();
  const g = X.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r); g.addColorStop(0, '#fffdf4'); g.addColorStop(1, '#e2dccb');
  X.fillStyle = g; X.fill();
  X.save(); X.clip();
  for (const [mx, my, rx, ry] of MARIA) { X.beginPath(); X.ellipse(mx * r, my * r, rx * r, ry * r, .3, 0, TAU); X.fillStyle = 'rgba(160,150,134,.38)'; X.fill(); }
  for (const [cx, cy, cr] of CRAT) { circ(cx * r, cy * r, cr * r, 'rgba(150,140,124,.35)'); circ(cx * r - cr * r * .25, cy * r - cr * r * .25, cr * r * .6, 'rgba(255,255,255,.35)'); }
  if (Math.abs(u) < UMB + 1.6) {
    const ux = u * r, uy = u * r * .12, R = UMB * r;
    const pg = X.createRadialGradient(ux, uy, R, ux, uy, R * 1.45); pg.addColorStop(0, 'rgba(40,20,30,.42)'); pg.addColorStop(1, 'rgba(40,20,30,0)');
    X.fillStyle = pg; X.fillRect(-r * 2, -r * 2, r * 4, r * 4);
    const ug = X.createRadialGradient(ux, uy, R * .5, ux, uy, R); ug.addColorStop(0, mixC('#4a140c', '#7a2614', red)); ug.addColorStop(.94, mixC('#3a1a1a', '#8a3018', red)); ug.addColorStop(1, 'rgba(90,30,20,0)');
    X.globalAlpha = .9; X.fillStyle = ug; X.beginPath(); X.arc(ux, uy, R, 0, TAU); X.fill(); X.globalAlpha = 1;
    if (red > 0) { X.globalAlpha = red * .35; X.fillStyle = '#ff5a2a'; X.fillRect(-r, -r, r * 2, r * 2); X.globalAlpha = 1; }
  }
  X.restore();
  if (o.ring) { X.lineWidth = o.ring; X.strokeStyle = 'rgba(255,255,255,.25)'; X.beginPath(); X.arc(0, 0, r, 0, TAU); X.stroke(); }
  X.restore();
}

let LMC = null;
function lightPass(lights, amb, o = {}) {
  const c = X.canvas, w = c.width, h = c.height;
  if (!LMC || LMC.width !== w || LMC.height !== h) LMC = mk(w, h);
  const L = LMC.getContext('2d');
  L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-over'; L.globalAlpha = 1;
  L.fillStyle = '#ffffff'; L.fillRect(0, 0, w, h);
  L.setTransform(X.getTransform());
  const hz = o.horizon ?? 470, g = L.createLinearGradient(0, hz - 140, 0, hz + 160); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, amb);
  L.fillStyle = g; L.fillRect(-3000, hz - 140, 8000, 300); L.fillStyle = amb; L.fillRect(-3000, hz + 159, 8000, 4000);
  L.globalCompositeOperation = 'lighter';
  for (const l of lights) {
    const rg = L.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r); rg.addColorStop(0, rgba(l.c, l.a ?? .9)); rg.addColorStop(.5, rgba(l.c, (l.a ?? .9) * .42)); rg.addColorStop(1, rgba(l.c, 0));
    L.fillStyle = rg; L.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
  }
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'multiply'; X.drawImage(LMC, 0, 0); X.restore();
}

const LANT = (() => { const a = [], x0 = 470, y0 = 560, x1 = 1540, y1 = 548, n = 9; for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k) + Math.sin(k * Math.PI) * 70; a.push([x, y, ['#ff6b5c', '#ffd23a', '#ff9ad0', '#7fd6ff', '#9dff8a'][i % 5]]); } return a; })();
function lanternString(t, P) {
  X.save(); X.strokeStyle = tone('#2a1e16', P, .3); X.lineWidth = 3; X.beginPath(); LANT.forEach(([x, y], i) => i ? X.lineTo(x, y - 14) : X.moveTo(x, y - 14)); X.stroke(); X.restore();
  LANT.forEach(([x, y, c], i) => {
    const sw = Math.sin(t * 1.6 + i) * .06;
    X.save(); X.translate(x, y - 14); X.rotate(sw);
    line(0, 0, 0, 10, '#2a1e16', 2);
    X.beginPath(); X.ellipse(0, 30, 18, 22, 0, 0, TAU); X.fillStyle = mixC(c, '#fff6dc', .45); X.fill();
    X.save(); X.clip(); for (const dx of [-9, 0, 9]) line(dx, 8, dx, 52, mixC(c, '#5a2a1a', .35), 2, .5); X.restore();
    rr(-9, 6, 18, 6, 2, '#3a2418'); rr(-9, 50, 18, 5, 2, '#3a2418');
    X.restore();
    glow(x, y + 16, 60, 60, mixC(c, '#ffe2a8', .5), .5);
  });
}
function stage(t, P, o = {}) {
  const x = 680, y = GY;
  X.save(); X.translate(x, y);
  rr(-230, -64, 460, 64, 8, tone('#7a5232', P, .4), tone('#3a2414', P, .4), 4);
  for (let i = -200; i <= 200; i += 46) line(i, -60, i, -4, tone('#5a3a20', P, .4), 3, .7);
  rr(-240, -74, 480, 14, 6, tone('#9a6a3c', P, .4), tone('#3a2414', P, .4), 3);
  for (const sx of [-1, 1]) { rr(sx * 170 - 9, -330, 18, 260, 5, tone('#6a4424', P, .4), tone('#2a1a0c', P, .4), 3); }
  rr(-180, -340, 360, 20, 6, tone('#8a5a30', P, .4), tone('#2a1a0c', P, .4), 3);
  X.restore();
  screenShow(x, y - 200, t, o);
  X.save(); X.translate(x, y - 74);
  for (const sx of [-1, 1]) { X.save(); X.translate(sx * 205, -260); X.fillStyle = tone('#b8323a', P, .3); X.beginPath(); X.moveTo(0, 0); X.quadraticCurveTo(sx * 10, 120, sx * -20, 250); X.lineTo(sx * 30, 250); X.quadraticCurveTo(sx * 50, 120, sx * 40, 0); X.fill(); X.restore(); }
  X.restore();
}
function screenShow(cx, cy, t, o = {}) {
  const w = 300, h = 210, spot = o.spot ?? 1;
  X.save(); X.translate(cx, cy);
  rr(-w / 2, -h / 2, w, h, 6, mixC('#a8743a', '#ffe9b8', spot * .85), '#3a2414', 6);
  if (spot > 0) {
    X.save(); X.beginPath(); X.rect(-w / 2, -h / 2, w, h); X.clip();
    const sx = 0, sy = -6, sr = 72;
    glow(sx, sy, sr * 2.2, sr * 2.2, '#fff2c0', .5 * spot);
    circ(sx, sy, sr, '#fffbe8', null, 0, spot);
    const sh = (fn, a = 1) => { X.save(); X.globalAlpha *= a * spot; X.fillStyle = '#3a2a24'; fn(); X.restore(); };
    if (o.bunny) sh(() => { X.translate(-30 + Math.sin(t * 3) * 8, 30); X.beginPath(); X.ellipse(0, 0, 36, 28, 0, 0, TAU); X.fill(); X.beginPath(); X.arc(30, -18, 20, 0, TAU); X.fill(); for (const [ex, a] of [[22, -.3], [38, .1]]) { X.save(); X.translate(ex, -34); X.rotate(a + Math.sin(t * 6) * .1); X.beginPath(); X.ellipse(0, -22, 7, 24, 0, 0, TAU); X.fill(); X.restore(); } line(0, 30, 0, 120, '#3a2a24', 4); }, o.bunny);
    if (o.bird) sh(() => { X.translate(20, -10 + Math.sin(t * 4) * 10); const f = Math.sin(t * 10) * 18; X.beginPath(); X.moveTo(-50, -f); X.quadraticCurveTo(-20, -10, 0, 0); X.quadraticCurveTo(20, -10, 50, -f); X.lineTo(0, 12); X.closePath(); X.fill(); X.beginPath(); X.arc(0, 4, 10, 0, TAU); X.fill(); line(0, 12, 0, 120, '#3a2a24', 4); }, o.bird);
    if (o.shell != null) sh(() => { X.translate(lerp(-260, 260, o.shell), 34); X.beginPath(); X.ellipse(0, 0, 110, 96, 0, Math.PI, TAU); X.fill(); X.fillRect(-110, -2, 220, 30); X.beginPath(); X.arc(124, -16, 22, 0, TAU); X.fill(); });
    X.restore();
  }
  X.restore();
}
const BITE = (() => { const p = []; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, b = 1 + .1 * Math.pow(Math.abs(Math.sin(a * 5)), .5); p.push([Math.cos(a) * b, Math.sin(a) * b]); } return p; })();
function bitePath(bx, by, br) { X.beginPath(); BITE.forEach(([a, b], i) => i ? X.lineTo(bx + a * br, by + b * br) : X.moveTo(bx + a * br, by + b * br)); X.closePath(); }
function cheese(x, y, s, t, o = {}) {
  const r = 92, ry = 30, hh = 58, bite = o.bite || 0, big = o.big || 0;
  X.save(); X.translate(x, y); X.scale(s, s);
  if (!o.noShadow) cshadow(r * 1.05, .3);
  X.save();
  if (bite > 0 || big > 0) {
    X.beginPath(); X.rect(-2000, -2000, 4000, 4000);
    if (bite > 0) BITE.forEach(([a, b], i) => i ? X.lineTo(66 + a * 46 * bite, -hh - 12 + b * 46 * bite) : X.moveTo(66 + a * 46 * bite, -hh - 12 + b * 46 * bite));
    X.closePath();
    if (big > 0) BITE.forEach(([a, b], i) => i ? X.lineTo(-40 + a * 70 * big, -hh - 26 + b * 70 * big) : X.moveTo(-40 + a * 70 * big, -hh - 26 + b * 70 * big));
    X.closePath();
    X.clip('evenodd');
  }
  X.beginPath(); X.ellipse(0, 0, r, ry, 0, 0, Math.PI); X.lineTo(-r, -hh); X.ellipse(0, -hh, r, ry, 0, Math.PI, 0, true); X.closePath();
  X.fillStyle = vgrad(-hh, ry, '#f2b437', '#c9861c'); X.fill(); X.lineWidth = 4; X.strokeStyle = '#7a4a10'; X.stroke();
  X.beginPath(); X.ellipse(0, -hh, r, ry, 0, 0, TAU); X.fillStyle = vgrad(-hh - ry, -hh + ry, '#ffe27a', '#f7c84a'); X.fill(); X.lineWidth = 4; X.strokeStyle = '#7a4a10'; X.stroke();
  for (const [hx, hy, hr] of [[-50, -24, 9], [-10, -12, 6], [30, -30, 8], [62, -14, 5], [-70, -40, 5]]) { X.beginPath(); X.ellipse(hx, hy, hr, hr * 1.2, 0, 0, TAU); X.fillStyle = '#b8781a'; X.fill(); }
  for (const [hx, hy, hr] of [[-30, -hh - 6, 7], [20, -hh + 8, 5], [-60, -hh + 4, 4]]) { X.beginPath(); X.ellipse(hx, hy, hr, hr * .4, 0, 0, TAU); X.fillStyle = '#e0a030'; X.fill(); }
  X.globalAlpha = .3; X.beginPath(); X.ellipse(-30, -hh - 10, 40, 8, -.1, 0, TAU); X.fillStyle = '#ffffff'; X.fill(); X.globalAlpha = 1;
  X.restore();
  if (bite > 0) { X.save(); X.beginPath(); X.ellipse(0, -hh, r, ry, 0, 0, TAU); X.rect(-r, -hh, r * 2, hh); X.clip(); bitePath(66, -hh - 6, 46 * bite); X.fillStyle = '#ffe9a0'; X.fill(); X.lineWidth = 3; X.strokeStyle = '#b8781a'; X.stroke(); X.restore(); }
  if (big > 0) { X.save(); X.beginPath(); X.ellipse(0, -hh, r, ry, 0, 0, TAU); X.rect(-r, -hh, r * 2, hh); X.clip(); bitePath(-40, -hh - 20, 70 * big); X.fillStyle = '#ffe9a0'; X.fill(); X.lineWidth = 3; X.strokeStyle = '#b8781a'; X.stroke(); X.restore(); }
  X.restore();
}
function cheeseNow(t) {
  const cp = W(11, /chomp/), bb = W(64, /bite/);
  return { bite: t < LS(4) || t > cp ? 1 : 0, big: t > bb + .15 ? 1 : 0 };
}
function cheeseTable(t, P, o = {}) {
  const x = CX, y = GY;
  X.save(); X.translate(x, y); cshadow(170, .3);
  for (const sx of [-1, 1]) rr(sx * 130 - 8, -90, 16, 90, 4, tone('#6a4424', P, .3), tone('#2a1a0c', P, .3), 3);
  rr(-160, -104, 320, 20, 6, tone('#8a5a30', P, .3), tone('#2a1a0c', P, .3), 3);
  X.fillStyle = tone('#f4efe4', P, .25); X.beginPath(); X.moveTo(-150, -104); for (let i = 0; i <= 12; i++) X.lineTo(-150 + i * 25, -74 + (i % 2) * 10); X.lineTo(150, -104); X.fill();
  X.restore();
  cheese(x, y - 104, .95, t, o);
  if (!o.noFlag) { X.save(); X.translate(x - 120, y - 104); line(0, 0, 0, -120, '#4a2a12', 4); X.fillStyle = '#3b4a9a'; X.beginPath(); X.moveTo(0, -120); X.lineTo(60, -108); X.lineTo(0, -92); X.fill(); circ(22, -106, 8, '#fff6c0'); X.restore(); }
}
function stall(t, P) {
  X.save(); X.translate(1650, GY);
  rr(-130, -110, 260, 110, 6, tone('#a8743a', P, .35), tone('#3a2414', P, .35), 3);
  for (const sx of [-1, 1]) rr(sx * 120 - 7, -250, 14, 150, 4, tone('#6a4424', P, .35));
  X.save(); X.translate(0, -250); for (let i = 0; i < 7; i++) { X.fillStyle = tone(i % 2 ? '#fff1dc' : '#3b7bd5', P, .3); X.beginPath(); X.moveTo(-150 + i * 43, 0); X.lineTo(-150 + (i + 1) * 43, 0); X.lineTo(-150 + (i + 1) * 43, 34); X.arc(-150 + i * 43 + 21.5, 34, 21.5, 0, Math.PI); X.closePath(); X.fill(); } X.restore();
  for (let i = 0; i < 4; i++) { const jx = -90 + i * 60; rr(jx - 14, -140, 28, 32, 6, tone(['#ff9a6b', '#ffd23a', '#9dff8a', '#ff9ad0'][i], P, .25), tone('#3a2414', P, .3), 2); rr(jx - 15, -146, 30, 8, 3, tone('#8a5a30', P, .3)); }
  X.save(); X.translate(0, -214); line(0, -20, 0, 0, '#2a1e16', 2); X.beginPath(); X.ellipse(0, 14, 14, 17, 0, 0, TAU); X.fillStyle = '#ffd36a'; X.fill(); X.restore();
  glow(0, -200, 70, 60, '#ffc45a', .55);
  X.restore();
}
function nestTop(x, y, s, t, o = {}) {
  X.save(); X.translate(x, y); X.scale(s, s);
  const items = o.items ?? 1;
  X.save(); X.beginPath(); X.ellipse(0, -20, 210, 70, 0, Math.PI, TAU); X.closePath(); X.clip();
  if (items > 0) {
    const its = [[-120, -40, 'cap', '#e2483a'], [-60, -60, 'button', '#3b7bd5'], [10, -46, 'spoon', '#d8dde6'], [70, -62, 'cap', '#46b04a'], [130, -40, 'button', '#ffd23a'], [-20, -78, 'cap', '#ff9ad0']];
    its.forEach(([ix, iy, k, c], i) => {
      const pk = o.pop ? o.pop(i) : 1; if (pk <= 0) return;
      X.save(); X.translate(ix, iy + (1 - E.back(pk)) * 40); X.rotate((i % 2 ? .3 : -.25)); X.scale(1.1, 1.1);
      if (k === 'cap') { X.beginPath(); for (let j = 0; j < 16; j++) { const a = j / 16 * TAU, rr2 = j % 2 ? 22 : 26; X.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2 * .55); } X.closePath(); X.fillStyle = c; X.fill(); X.lineWidth = 2; X.strokeStyle = HO; X.stroke(); X.beginPath(); X.ellipse(0, -2, 15, 8, 0, 0, TAU); X.fillStyle = mixC(c, '#ffffff', .35); X.fill(); }
      else if (k === 'button') { circ(0, 0, 22, c, HO, 2); for (const [bx, by] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) circ(bx, by, 3.5, mixC(c, '#000', .4)); }
      else { X.rotate(-.9); rr(-4, -10, 8, 60, 4, c, HO, 2); X.beginPath(); X.ellipse(0, -24, 14, 20, 0, 0, TAU); X.fillStyle = c; X.fill(); X.lineWidth = 2; X.strokeStyle = HO; X.stroke(); X.globalAlpha = .6; X.beginPath(); X.ellipse(-4, -28, 4, 9, 0, 0, TAU); X.fillStyle = '#fff'; X.fill(); }
      X.restore();
      if (o.glint) sparkle(ix + 14, iy - 16, .6, Math.max(0, Math.sin(t * 4 + i * 1.7)) * .8);
    });
  }
  X.restore();
  const r = rng(3);
  X.save(); X.lineCap = 'round';
  for (let i = 0; i < 70; i++) { const a = Math.PI * (.02 + r() * .96), rx = 200 + r() * 30, ry2 = 60 + r() * 30, x0 = -Math.cos(a) * rx, y0 = -20 + Math.sin(a) * ry2 * .4 + 10, L = 50 + r() * 70, an = (r() - .5) * 1.2; X.strokeStyle = ['#6a4424', '#8a5a30', '#4e3018', '#a07040'][i % 4]; X.lineWidth = 6 + r() * 5; X.beginPath(); X.moveTo(x0 - Math.cos(an) * L / 2, y0 - Math.sin(an) * L / 2); X.lineTo(x0 + Math.cos(an) * L / 2, y0 + Math.sin(an) * L / 2); X.stroke(); }
  X.restore();
  X.restore();
}
function pearl(x, y, r, t, o = {}) {
  const u = o.u ?? 9, ux = o.vert ? 0 : u, uy = o.vert ? u : 0;
  X.save(); X.translate(x, y);
  if (o.glow !== false) glow(0, 0, r * 2.6, r * 2.6, '#e8f0ff', .35);
  X.beginPath(); X.arc(0, 0, r, 0, TAU);
  const g = X.createRadialGradient(-r * .35, -r * .4, r * .05, 0, 0, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#eef0ff'); g.addColorStop(.85, '#d6d0f0'); g.addColorStop(1, '#bfc8e8');
  X.fillStyle = g; X.fill();
  X.save(); X.clip();
  X.globalAlpha = .25; X.beginPath(); X.ellipse(r * .2, r * .3, r * .6, r * .3, -.5, 0, TAU); X.fillStyle = '#ffd6f0'; X.fill(); X.globalAlpha = 1;
  if (u < 5) { const ug = X.createRadialGradient(ux * r, uy * r, r * 1.4, ux * r, uy * r, r * 2.2); ug.addColorStop(0, 'rgba(30,22,40,.82)'); ug.addColorStop(.88, 'rgba(30,22,40,.78)'); ug.addColorStop(1, 'rgba(30,22,40,0)'); X.fillStyle = ug; X.fillRect(-r, -r, r * 2, r * 2); }
  X.restore();
  circ(-r * .35, -r * .4, r * .22, 'rgba(255,255,255,.9)');
  X.restore();
}
function magnifier(x, y, s, a = 1, o = {}) {
  if (a <= 0) return;
  X.save(); X.globalAlpha *= a; X.translate(x, y); X.scale(s, s); X.rotate(o.rot ?? -.6);
  rr(-9, 40, 18, 70, 8, '#7a4a26', '#2a1a0c', 3);
  circ(0, 0, 44, null, '#c99a3a', 12); circ(0, 0, 44, null, '#2a1a0c', 2);
  X.globalAlpha *= .25; circ(0, 0, 38, '#cfe8ff'); X.globalAlpha /= .25;
  X.beginPath(); X.arc(0, 0, 30, 3.6, 4.4); X.strokeStyle = 'rgba(255,255,255,.8)'; X.lineWidth = 5; X.lineCap = 'round'; X.stroke();
  X.restore();
}
function detHat(k) {
  if (k <= 0) return;
  X.save(); X.translate(0, -44 - (1 - E.back(k)) * 80); X.globalAlpha *= Math.min(1, k * 2);
  X.beginPath(); X.ellipse(0, 0, 66, 14, -.05, 0, TAU); X.fillStyle = '#6a4a2c'; X.fill();
  X.beginPath(); X.ellipse(0, -10, 46, 34, 0, Math.PI, TAU); X.closePath(); X.fillStyle = '#8a6440'; X.fill(); X.lineWidth = 3; X.strokeStyle = '#3a2414'; X.stroke();
  rr(-44, -14, 88, 9, 4, '#3a2414');
  X.save(); X.beginPath(); X.ellipse(0, -10, 46, 34, 0, Math.PI, TAU); X.clip(); X.globalAlpha *= .3; for (let i = -40; i <= 40; i += 12) line(i, -46, i + 10, 0, '#3a2414', 2); X.restore();
  X.restore();
}
function tailKnot(k) {
  if (k <= 0) return;
  X.save(); X.translate(-90, -82); X.scale(k, k); X.strokeStyle = '#d99b97'; X.lineWidth = 7; X.lineCap = 'round';
  X.beginPath(); X.arc(0, -14, 13, .6, TAU + .2); X.stroke();
  X.beginPath(); X.moveTo(10, -6); X.quadraticCurveTo(22, 4, 14, 16); X.stroke();
  X.restore();
}
const CROWD = [[260, 960, 'bunny', '#efe7dc', .5, 1], [420, 985, 'hedge', 0, .55, 1], [1380, 975, 'squirrel', 0, .6, -1], [1560, 990, 'bunny', '#d9c2a8', .52, -1], [1790, 965, 'hedge', 0, .5, -1], [120, 1000, 'squirrel', 0, .6, 1]];
function crowd(t, o = {}) {
  const look = o.look || 0;
  CROWD.forEach(([x, y, k, c, s, d], i) => {
    const dir = o.face != null ? Math.sign(o.face - x) || d : d, hop = o.hop ? o.hop : 0;
    if (k === 'bunny') bunny(x, y, s, t + i, { c, dir, look: [.4, look], hop });
    else if (k === 'hedge') hedgehog(x, y, s, t + i, { dir, hop });
    else squirrel(x, y, s, t + i, { dir, hop });
  });
}
function festWorld(t, o = {}) {
  const u = o.u ?? 9, red = redK(u);
  const P = o.P || pal('fest', 'eclipse', red * .9);
  sky(P, t, { stars: 1, cloudA: .5 });
  drawMoon(MOON.x, MOON.y, MOON.r, u);
  farRidge(P, t);
  hills(P, 0, t);
  roccoTower(1840, nearHillY(1840) + 26, .55, t, { P });
  oak(P, 0, t, {});
  stage(t, P, o.screen || {});
  stall(t, P);
  cheeseTable(t, P, o.cheese || cheeseNow(t));
  lanternString(t, P);
  groundBits(P, t);
  tufts(P, 0, t);
  return P;
}
const CX = 1210;
function festLights(t, u, extra = []) {
  const red = redK(u), dk = darkK(u);
  const L = LANT.map(([x, y, c]) => ({ x, y: y + 20, r: 300, c: mixC(c, '#ffd9a0', .6), a: .55 }));
  L.push({ x: 680, y: GY - 200, r: 420, c: '#ffe2a8', a: .5 }, { x: 1650, y: GY - 200, r: 320, c: '#ffc87a', a: .55 }, { x: 560, y: 430, r: 240, c: '#ffc45a', a: .5 }, { x: CX, y: GY - 160, r: 360, c: '#ffd9a0', a: .35 });
  return L.concat(extra);
}
function festAmb(u) { const red = redK(u), dk = darkK(u); return mixC(mixC('#aab4ec', '#7a7cb8', dk), '#8a5a72', red * .8); }
function fest(t, K, o, fn) {
  const u = o.u ?? 9;
  X.save(); camMove(t, K);
  const P = festWorld(t, o);
  if (fn) fn(P);
  if (o.fg !== false) fgLayer(P, t, 0);
  lightPass(festLights(t, u, o.lights || []), festAmb(u));
  if (o.crit !== false) critters(P, t);
  X.restore();
  return P;
}

function moonBadge(t, u, a = 1) {
  if (a <= 0) return;
  const red = redK(u), cov = clamp((UMB + 1 - Math.abs(u)) / 2);
  const txt = Math.abs(u) > UMB + 1.05 ? (u > 0 ? 'MOON IS BACK!' : 'FULL MOON') : Math.abs(u) < 1.7 ? 'MOON: GONE?!' : 'MOON: BITTEN!';
  const hot = Math.abs(u) < UMB + 1.05 && u < 1.7 ? 1 : 0;
  const w = tw(txt, 'fr7', 34) + 130;
  X.save(); X.globalAlpha *= a; X.translate(SW - 40 - w, 40);
  const sh = hot ? Math.sin(t * 26) * 2 : 0; X.translate(sh, 0);
  rr(0, 0, w, 84, 42, mixC('#1e2550', '#7a2236', red * .8), '#ffffff', 5);
  drawMoon(56, 42, 26, u, { halo: .4 });
  gl(txt, { f: 'fr7', s: 34, x: 100 + (w - 130) / 2, y: 42, c: '#ffffff' });
  X.restore();
}
function clueBar(t, n, a = 1, o = {}) {
  if (a <= 0) return;
  X.save(); X.globalAlpha *= a; X.translate(40, 40);
  rr(0, 0, 330, 84, 42, 'rgba(255,250,240,.94)', '#2a1a2e', 5);
  gl('CLUES', { f: 'fr7', s: 30, x: 76, y: 44, c: '#2a1a2e' });
  for (let i = 0; i < 3; i++) {
    const cx = 170 + i * 56, k = o.k && o.k[i] != null ? o.k[i] : 1, on = i < n;
    circ(cx, 42, 24, on ? '#ffe7a0' : '#ece6da');
    X.save(); X.globalAlpha *= on ? 1 : .3; magnifier(cx - 2, 38, .3 * (on ? .8 + .2 * E.back(k) : 1), 1, {}); X.restore();
  }
  X.restore();
}
const SUS = [['BO', 'B'], ['PIP', 'P'], ['ROCCO', 'C'], ['MOMO', 'M']];
function suspectCard(i, x, y, t, st, k = 1) {
  if (k <= 0) return;
  const [nm, who] = SUS[i];
  X.save(); X.translate(x, y + (1 - E.back(k)) * 60); X.rotate([-.05, .04, -.03, .05][i]); X.globalAlpha *= Math.min(1, k * 2);
  rr(-150, -190, 300, 380, 10, '#fffaf0', '#2a1a2e', 4);
  rr(-130, -170, 260, 260, 6, ['#ffe2b8', '#d8f0ff', '#e6dcff', '#ffd8d8'][i]);
  X.save(); X.beginPath(); X.rect(-130, -170, 260, 260); X.clip();
  if (who === 'B') bo(-50, 70, 1.4, t, { look: [.4, 0], talk: 0 });
  else if (who === 'P') pip(-10, 60, 2.1, t, { talk: 0 });
  else if (who === 'C') rocco(-40, 170, 1.15, t, { talk: 0, mood: st.mood || 'smug', noShadow: true });
  else momo(-30, 200, 1.05, t, { talk: 0, mood: st.mood || 'happy', noShadow: true, look: [.3, 0] });
  X.restore();
  gl(nm, { f: 'fr7', s: 46, x: 0, y: 150, c: '#2a1a2e' });
  circ(0, -196, 14, '#e2483a', '#7a1a12', 3);
  if (st.x) { const q = E.back(st.x); X.save(); X.globalAlpha *= Math.min(1, st.x * 2); X.scale(q, q); line(-110, -150, 110, 70, '#e2483a', 22); line(110, -150, -110, 70, '#e2483a', 22); X.restore(); }
  if (st.q) { X.save(); X.globalAlpha *= st.q; gl('?', { f: 'fr7', s: 200, x: 0, y: -30, c: '#e2483a', stroke: 16, sc: '#ffffff' }); X.restore(); }
  if (st.ok) { const q = E.back(st.ok); X.save(); X.globalAlpha *= Math.min(1, st.ok * 2); X.rotate(-.18); X.scale(q, q); rr(-140, -70, 280, 84, 12, null, '#2fa84a', 10); gl('INNOCENT', { f: 'fr7', s: 46, x: 0, y: -26, c: '#2fa84a' }); X.restore(); }
  X.restore();
}
function cork() {
  bg('#a8784a');
  const r = rng(9); X.save(); X.globalAlpha = .25;
  for (let i = 0; i < 500; i++) { circ(r() * SW, r() * SH, 2 + r() * 4, r() > .5 ? '#7a5030' : '#d8a878'); }
  X.restore();
  rr(-20, -20, SW + 40, 50, 0, '#6a4424'); rr(-20, SH - 30, SW + 40, 50, 0, '#6a4424');
}
function oneHour(t, t0) {
  bg('#1b2350');
  X.save(); X.translate(960, 560); X.rotate(-t * .2); X.globalAlpha *= .12; X.fillStyle = '#ffffff'; for (let i = 0; i < 16; i++) { X.rotate(TAU / 16); X.beginPath(); X.moveTo(0, 0); X.lineTo(-90, 1400); X.lineTo(90, 1400); X.fill(); } X.restore();
  const k = pop(t, t0, .45);
  X.save(); X.translate(960, 420); X.scale(k, k);
  circ(0, 0, 170, '#fffaf0', '#2a1a2e', 12);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(Math.cos(a) * 140, Math.sin(a) * 140, Math.cos(a) * 156, Math.sin(a) * 156, '#2a1a2e', 7); }
  const sp = -(t - t0) * 9;
  X.save(); X.rotate(sp); line(0, 0, 0, -120, '#e2483a', 12); X.restore();
  X.save(); X.rotate(sp / 12); line(0, 0, 0, -80, '#2a1a2e', 16); X.restore();
  circ(0, 0, 14, '#2a1a2e');
  X.restore();
  const k2 = pop(t, t0 + .3, .45);
  label('ONE HOUR EARLIER...', 960, 760, 110 * k2, '#ffd23a', Math.min(1, k2), { rot: -2 });
}
function scratchLines(t, a) {
  if (a <= 0) return;
  X.save(); X.globalAlpha *= a; for (let i = 0; i < 6; i++) { const r = rng(i + Math.floor(t * 24)); line(r() * SW, 0, r() * SW + (r() - .5) * 40, SH, 'rgba(255,255,255,.5)', 1.5); } X.restore();
}
