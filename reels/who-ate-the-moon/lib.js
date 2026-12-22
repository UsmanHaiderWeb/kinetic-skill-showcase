'use strict';
GR.halo = 0; GR.bloom = .22; GR.vig = .32; GR.con = 1.03; GR.sat = 1.08;
FS.fr4 = s => `400 ${s}px Fredoka`; FS.fr5 = s => `500 ${s}px Fredoka`; FS.fr6 = s => `600 ${s}px Fredoka`; FS.fr7 = s => `700 ${s}px Fredoka`;

const TAU = Math.PI * 2, GY = 880, HX = 1060, MX = 760;
const LS = k => VO[k] ? VO[k].start : 999;
const LE = k => VO[k] ? VO[k].start + VO[k].dur : 999;
const WF = (k, re, n = 0) => { const L = VO[k]; if (!L) return 999; const ws = L.words.filter(w => re.test(w.w.toLowerCase())); return ws[n] ? ws[n].start : L.start; };
const WE = (k, re, n = 0) => { const L = VO[k]; if (!L) return 999; const ws = L.words.filter(w => re.test(w.w.toLowerCase())); return ws[n] ? ws[n].end : L.start + L.dur; };
const SS = (t, name, fn, o = {}) => S(t, name, fn, Object.assign({ push: 0, punch: false, nocut: true }, o));

function hex2(c) { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mixC(a, b, k) { const A = hex2(a), B = hex2(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * clamp(k)).toString(16).padStart(2, '0')).join(''); }

const PAL = {
  day: { s0: '#5fb2f0', s1: '#d4f0fc', far: '#a3d69c', near: '#78c16c', ground: '#6cb55c', dirt: '#c99a62', trunk: '#7a5232', leaf: '#4c9a47', leaf2: '#66b458', river: '#86ccf2', cloud: '#ffffff', sun: 1, ink: '#2a2230' },
  grey: { s0: '#7b8ca3', s1: '#c4cdd8', far: '#93b294', near: '#6f9e6a', ground: '#619855', dirt: '#a98559', trunk: '#6a4a30', leaf: '#457d40', leaf2: '#55914e', river: '#93acc0', cloud: '#e3e8ee', sun: 0, ink: '#2a2230' },
  rain: { s0: '#56637a', s1: '#8e9bad', far: '#7a9580', near: '#5b8458', ground: '#4f7d47', dirt: '#7d6345', trunk: '#5a3e29', leaf: '#3b6c38', leaf2: '#4a7e45', river: '#7690a8', cloud: '#a9b3c0', sun: 0, ink: '#2a2230' },
  sunset: { s0: '#6a58b6', s1: '#ffc98a', far: '#c79c84', near: '#a58d56', ground: '#8b9a4a', dirt: '#c4875a', trunk: '#6e4128', leaf: '#64773a', leaf2: '#83903f', river: '#f4b089', cloud: '#ffd8c2', sun: 1, ink: '#2a2230' },
  night: { s0: '#070a1a', s1: '#1b2340', far: '#1e2943', near: '#182838', ground: '#142b1e', dirt: '#382b21', trunk: '#271b12', leaf: '#11291b', leaf2: '#183522', river: '#22324c', cloud: '#2b3550', sun: 0, ink: '#0d0a12' },
  dawn: { s0: '#8fc3f0', s1: '#ffe0b3', far: '#a6cf9d', near: '#84bc74', ground: '#76ae5f', dirt: '#c29566', trunk: '#7a5232', leaf: '#55a04a', leaf2: '#6ab65b', river: '#a6d6f2', cloud: '#fff4e6', sun: 1, ink: '#2a2230' },
};
function pal(a, b, k = 0) { if (!b || k <= 0) return PAL[a]; const A = PAL[a], B = PAL[b], o = {}; for (const key in A) o[key] = typeof A[key] === 'string' ? mixC(A[key], B[key], k) : lerp(A[key], B[key], k); return o; }

function cam(z, fx, fy) { CAMF = { z, x: fx, y: fy }; X.translate(SW / 2, SH / 2); X.scale(z, z); X.translate(-fx, -fy); }
function blinkAt(t, seed = 0) { const p = (t * .29 + seed * .37) % 1; return p < .035 ? Math.sin(p / .035 * Math.PI) : 0; }
const SPK = {};
VO.forEach(l => (SPK[l.spk] = SPK[l.spk] || []).push(l));
function talk(spk, t) {
  for (const l of SPK[spk] || []) {
    if (t < l.start - .05 || t > l.start + l.dur + .05) continue;
    for (const w of l.words) if (t >= w.start - .02 && t <= w.end + .04) return .45 + .55 * Math.abs(Math.sin((t - w.start) * 17));
    return 0;
  }
  return 0;
}

function puff(x, y, s, c, a = 1) {
  X.save(); X.globalAlpha *= a; X.fillStyle = c; X.beginPath();
  for (const [dx, dy, r] of [[-90, 10, 55], [-35, -22, 72], [40, -30, 80], [105, 5, 58], [10, 22, 70], [-140, 32, 38], [150, 30, 40]]) { X.moveTo(x + dx * s + r * s, y + dy * s); X.arc(x + dx * s, y + dy * s, r * s, 0, TAU); }
  X.fill();
  X.globalAlpha *= .25; X.fillStyle = '#ffffff'; X.beginPath(); X.arc(x - 20 * s, y - 50 * s, 46 * s, Math.PI, TAU); X.fill();
  X.restore();
}
function sky(P, t, o = {}) {
  const g = X.createLinearGradient(0, -300, 0, 780); g.addColorStop(0, P.s0); g.addColorStop(1, P.s1);
  X.fillStyle = g; X.fillRect(-1400, -700, SW + 2800, 1800);
  if (o.stars) { const r = rng(4); X.save(); X.fillStyle = '#fff'; for (let i = 0; i < 120; i++) { X.globalAlpha = o.stars * (.3 + .6 * r()) * (.6 + .4 * Math.sin(t * 2 + i)); X.fillRect(r() * SW * 1.2 - 100, r() * 600 - 200, 2.5, 2.5); } X.restore(); }
  const sun = o.sun ?? P.sun;
  if (sun > 0) { const sx = o.sx ?? 1560, sy = o.sy ?? 190; glow(sx, sy, 300, 300, '#fff1b0', .45 * sun); circ(sx, sy, 70, '#fff3b8', null, 0, sun); circ(sx, sy, 56, '#ffe27a', null, 0, sun); }
  const dr = t * 9;
  for (const [x, y, s, sp] of [[200, 160, 1, 1], [900, 110, .8, .7], [1300, 260, .7, .9], [1750, 130, .9, .6], [-300, 230, .75, .8]]) puff(((x + dr * sp + 400) % (SW + 800)) - 400, y, s, P.cloud, o.cloudA ?? .92);
}
let CAMF = { z: 1, x: 960, y: 540 };
PAL.day.lum = 0; PAL.grey.lum = .16; PAL.rain.lum = .3; PAL.sunset.lum = .1; PAL.night.lum = .7; PAL.dawn.lum = .03;
function tone(c, P, k = 1) { return mixC(c, '#17203a', (P.lum || 0) * k); }
function plx(k) { X.translate((CAMF.x - 960) * k, (CAMF.y - 540) * k * .4); }
function gshadow(w, a = .24) { X.save(); X.globalAlpha *= a; X.beginPath(); X.ellipse(0, 2, w, w * .15, 0, 0, TAU); X.fillStyle = '#16200e'; X.fill(); X.restore(); }
function mushHouse(x, y, s, c, P, t, sd) {
  X.save(); X.translate(x, y); X.scale(s, s);
  rr(-18, -46, 36, 46, 8, mixC('#f1e3c8', c, .55));
  X.beginPath(); X.ellipse(0, -46, 46, 34, 0, Math.PI, TAU); X.closePath(); X.fillStyle = c; X.fill();
  const nl = (P.lum || 0);
  rr(-6, -22, 12, 22, [6, 6, 0, 0], mixC('#6a4a3a', c, .3));
  circ(9, -32, 5, nl > .4 ? '#ffcf6a' : mixC('#bcd6e6', c, .4));
  if (nl > .4) glow(9, -32, 26, 26, '#ffc45a', .5 * nl);
  X.restore();
}
function windmill(x, y, s, c, P, t) {
  X.save(); X.translate(x, y); X.scale(s, s);
  X.fillStyle = c; X.beginPath(); X.moveTo(-26, 0); X.lineTo(-14, -120); X.lineTo(14, -120); X.lineTo(26, 0); X.fill();
  X.beginPath(); X.moveTo(-20, -118); X.lineTo(0, -140); X.lineTo(20, -118); X.fill();
  X.translate(0, -118); X.rotate(t * .8);
  for (let i = 0; i < 4; i++) { X.rotate(TAU / 4); rr(-5, 4, 10, 74, 3, c); rr(3, 16, 16, 58, 2, mixC(c, '#ffffff', .18)); }
  circ(0, 0, 7, mixC(c, '#000', .2));
  X.restore();
}
function farRidge(P, t) {
  X.save(); plx(.55);
  const c = mixC(P.far, P.s1, .5), cd = mixC(c, P.s0, .18);
  X.fillStyle = c; X.beginPath(); X.moveTo(-1100, 700);
  for (let x = -1100; x <= SW + 1100; x += 40) X.lineTo(x, 540 - 40 * Math.sin(x * .0032 + .4) - 22 * Math.sin(x * .009 + 2));
  X.lineTo(SW + 1100, 800); X.lineTo(-1100, 800); X.fill();
  const ry = x => 540 - 40 * Math.sin(x * .0032 + .4) - 22 * Math.sin(x * .009 + 2);
  for (const [x, s, k] of [[90, .62, 0], [170, .44, 1], [560, .5, 2], [640, .7, 0], [1000, .46, 1], [1700, .58, 2], [1790, .42, 0], [2050, .6, 1]]) mushHouse(x, ry(x) + 6, s, mixC(['#d0705e', '#c9925a', '#b8807a'][k], cd, .55), P, t, x);
  windmill(1180, ry(1180) + 8, .62, mixC('#c9b89c', cd, .5), P, t);
  for (const x of [330, 860, 1450]) { X.save(); X.translate(x, ry(x) + 4); X.fillStyle = mixC('#4f7d4a', cd, .5); for (const [dx, r] of [[-14, 18], [6, 26], [24, 16]]) { X.beginPath(); X.arc(dx, -r * .8, r, 0, TAU); X.fill(); } X.restore(); }
  X.restore();
}
function birds(t, P) {
  if (P.lum > .4) return;
  X.save(); X.strokeStyle = tone('#3a3550', P); X.lineWidth = 3; X.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const p = ((t * .035 + i * .07) % 1), x = -200 + p * 2400 + i * 30, y = 240 + i * 18 + Math.sin(t + i) * 10, f = Math.sin(t * 9 + i * 2) * 6; X.beginPath(); X.moveTo(x - 12, y - f); X.quadraticCurveTo(x - 5, y - 6, x, y); X.quadraticCurveTo(x + 5, y - 6, x + 12, y - f); X.stroke(); }
  X.restore();
}
function hills(P, sway, t = 0) {
  X.save(); plx(.32);
  X.fillStyle = P.far; X.beginPath(); X.moveTo(-1100, 720);
  for (let x = -1100; x <= SW + 1100; x += 40) X.lineTo(x, 600 - 60 * Math.sin(x * .004 + 1.2) - 30 * Math.sin(x * .011));
  X.lineTo(SW + 1100, 900); X.lineTo(-1100, 900); X.fill();
  const fy = x => 600 - 60 * Math.sin(x * .004 + 1.2) - 30 * Math.sin(x * .011);
  for (const [x, r] of [[60, 60], [140, 44], [480, 52], [1020, 40], [1080, 56], [1880, 50]]) { X.fillStyle = mixC(P.leaf, P.far, .45); X.beginPath(); X.arc(x, fy(x) + 10, r, Math.PI, TAU); X.fill(); X.fillStyle = mixC(P.leaf2, P.far, .45); X.beginPath(); X.arc(x - r * .3, fy(x) - r * .2, r * .5, 0, TAU); X.fill(); }
  X.restore();
  X.save(); plx(.18);
  X.strokeStyle = P.river; X.lineWidth = 46; X.lineCap = 'round'; X.beginPath(); X.moveTo(1380, 640); X.bezierCurveTo(1560, 690, 1500, 740, 1740, 770); X.lineTo(2300, 790); X.stroke();
  X.strokeStyle = mixC(P.river, P.near, .5); X.lineWidth = 6; X.beginPath(); X.moveTo(1380, 664); X.bezierCurveTo(1560, 714, 1500, 764, 1740, 794); X.lineTo(2300, 814); X.stroke();
  X.globalAlpha = .35; X.strokeStyle = '#ffffff'; X.lineWidth = 4; X.setLineDash([30, 40]); X.lineDashOffset = -GT * 30; X.beginPath(); X.moveTo(1390, 640); X.bezierCurveTo(1560, 690, 1500, 740, 1740, 770); X.lineTo(2300, 790); X.stroke(); X.setLineDash([]);
  X.globalAlpha = 1;
  X.save(); X.translate(1600, 716); X.rotate(.24); rr(-70, -8, 140, 16, 4, tone('#9a6a3c', P), tone('#5a3a1e', P), 2); for (let i = -60; i <= 60; i += 20) line(i, -8, i, 8, tone('#6a4422', P), 2); rr(-70, -22, 6, 16, 2, tone('#6a4422', P)); rr(64, -22, 6, 16, 2, tone('#6a4422', P)); X.restore();
  X.restore();
  X.fillStyle = P.near; X.beginPath(); X.moveTo(-1100, 760);
  for (let x = -1100; x <= SW + 1100; x += 40) X.lineTo(x, 700 - 40 * Math.sin(x * .003 + 3) - 14 * Math.sin(x * .013));
  X.lineTo(SW + 1100, 1000); X.lineTo(-1100, 1000); X.fill();
  const g = X.createLinearGradient(0, 760, 0, 1300); g.addColorStop(0, P.ground); g.addColorStop(1, mixC(P.ground, '#1c2a14', .35));
  X.fillStyle = g; X.beginPath(); X.moveTo(-1100, 800); X.quadraticCurveTo(960, 740, SW + 1100, 800); X.lineTo(SW + 1100, 1500); X.lineTo(-1100, 1500); X.fill();
  X.save(); X.globalAlpha *= .22; const r = rng(77); X.fillStyle = mixC(P.ground, '#ffffff', .25);
  for (let i = 0; i < 70; i++) { const x = r() * 2600 - 340, y = 820 + r() * 360; X.beginPath(); X.ellipse(x, y, 40 + r() * 60, 6 + r() * 5, 0, 0, TAU); X.fill(); }
  X.restore();
}
function nearHillY(x) { return 700 - 40 * Math.sin(x * .003 + 3) - 14 * Math.sin(x * .013); }
function path(P) {
  X.save(); X.fillStyle = mixC(P.dirt, P.ground, .35);
  X.beginPath(); X.moveTo(HX - 170, GY + 40); X.bezierCurveTo(820, 900, 560, 820, 470, 780); X.bezierCurveTo(400, 760, 330, 742, 250, 730); X.lineTo(262, 724); X.bezierCurveTo(360, 736, 440, 752, 500, 770); X.bezierCurveTo(640, 806, 860, 860, HX - 120, GY + 4); X.fill();
  X.globalAlpha *= .5; X.fillStyle = mixC(P.dirt, '#ffffff', .2); const r = rng(5);
  for (let i = 0; i < 16; i++) { const k = r(), x = lerp(HX - 160, 300, k), y = lerp(GY + 24, 734, Math.pow(k, .8)); X.beginPath(); X.ellipse(x + (r() - .5) * 30, y, 7 * (1.2 - k), 3.5 * (1.2 - k), 0, 0, TAU); X.fill(); }
  X.restore();
}
function fence(P, t, x0 = 1300, x1 = 1640, y = 800) {
  X.save();
  const wood = tone('#b88a56', P), dk = tone('#7a5532', P);
  const n = Math.round((x1 - x0) / 85);
  for (const ry of [-46, -22]) { X.save(); X.lineCap = 'round'; X.strokeStyle = dk; X.lineWidth = 12; X.beginPath(); X.moveTo(x0, y + ry + 2); X.lineTo(x1, y + ry - 4); X.stroke(); X.strokeStyle = wood; X.lineWidth = 8; X.beginPath(); X.moveTo(x0, y + ry); X.lineTo(x1, y + ry - 6); X.stroke(); X.restore(); }
  for (let i = 0; i <= n; i++) { const x = x0 + i * (x1 - x0) / n, a = (i % 2 ? .03 : -.04); X.save(); X.translate(x, y); X.rotate(a); rr(-9, -68, 18, 72, 4, wood, dk, 3); X.fillStyle = dk; X.beginPath(); X.moveTo(-9, -68); X.lineTo(0, -80); X.lineTo(9, -68); X.fill(); line(-3, -60, -3, -10, mixC(wood, '#000', .15), 2); X.restore(); }
  X.restore();
}
const GD = (() => { const r = rng(55), a = []; for (let i = 0; i < 120; i++) { const x = r() * 2400 - 240, y = 800 + r() * 380; if (y < 930 && x > 520 && x < 1560) continue; a.push({ x, y, k: r(), s: .6 + r() * .7, sd: i }); } return a.sort((p, q) => p.y - q.y); })();
function groundBits(P, t) {
  for (const g of GD) {
    X.save(); X.translate(g.x, g.y); X.scale(g.s, g.s);
    if (g.k < .22) { stone(0, 0, 34, 18, g.sd, tone(SCOL[g.sd % 4], P), .1); }
    else if (g.k < .4) { X.fillStyle = tone(mixC(P.leaf2, '#9ad86a', .3), P); for (const [dx, dy] of [[-8, -6], [8, -6], [0, -14]]) { X.beginPath(); X.arc(dx, dy, 8, 0, TAU); X.fill(); } line(0, 0, 0, -8, tone(P.leaf, P), 3); }
    else if (g.k < .5) { line(0, 0, 0, -22, tone('#e8dcc0', P), 6); X.beginPath(); X.ellipse(0, -24, 20, 13, 0, Math.PI, TAU); X.fillStyle = tone('#d8463a', P); X.fill(); circ(-7, -30, 3.5, tone('#fff4e6', P)); circ(6, -28, 2.6, tone('#fff4e6', P)); circ(0, -35, 2.2, tone('#fff4e6', P)); }
    else if (g.k < .62 && P.sun) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; X.beginPath(); X.ellipse(Math.cos(a) * 8, -18 + Math.sin(a) * 8, 6, 3.4, a, 0, TAU); X.fillStyle = '#fffaf0'; X.fill(); } circ(0, -18, 4.5, '#ffcf3a'); line(0, 0, 0, -12, P.leaf, 2.5); }
    else if (g.k < .75) { X.strokeStyle = tone(P.leaf, P); X.lineWidth = 3; X.lineCap = 'round'; for (const a of [-.9, -.4, .1, .6]) { X.beginPath(); X.moveTo(0, 0); X.quadraticCurveTo(Math.sin(a) * 20, -24, Math.sin(a) * 36, -30 - Math.cos(a) * 6); X.stroke(); } }
    X.restore();
  }
}
const TUFT = (() => { const r = rng(21), a = []; for (let i = 0; i < 110; i++) a.push([r() * 2800 - 440, 800 + r() * 420, .6 + r() * .8, r()]); return a.sort((p, q) => p[1] - q[1]); })();
function tufts(P, wind, t) {
  X.save(); X.lineCap = 'round';
  for (const [x, y, s, ph] of TUFT) {
    if (Math.abs(x - HX) < 230 && Math.abs(y - GY) < 40) continue;
    const bend = (Math.sin(t * 2 + ph * 9) * .15 + wind * (.7 + .3 * Math.sin(t * 9 + ph * 20))) * 22 * s;
    X.strokeStyle = mixC(P.leaf2, P.ground, ph * .5); X.lineWidth = 4 * s;
    for (const dx of [-8, 0, 8]) { X.beginPath(); X.moveTo(x + dx * s, y); X.quadraticCurveTo(x + dx * s * 1.5, y - 14 * s, x + dx * s * 2 + bend, y - (24 + Math.abs(dx)) * s); X.stroke(); }
    if (ph > .82 && P.sun) { circ(x + bend * .8, y - 30 * s, 6 * s, ph > .9 ? '#ffe36b' : '#ff9fb8'); circ(x + bend * .8, y - 30 * s, 2.4 * s, '#fff6d8'); }
  }
  X.restore();
}
function leafBall(x, y, r, P, sd) {
  circ(x, y, r, mixC(P.leaf, '#10200e', .18));
  const q = rng(sd); X.save();
  circ(x - r * .06, y - r * .08, r * .92, P.leaf);
  for (let i = 0; i < 4; i++) circ(x + (q() - .6) * r * .9, y + (q() - .75) * r * .7, r * (.3 + q() * .22), P.leaf2);
  X.globalAlpha *= .5; for (let i = 0; i < 6; i++) { const a = -2.6 + q() * 2.2, d = r * (.6 + q() * .3); X.beginPath(); X.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, 9, 5, a, 0, TAU); X.fillStyle = mixC(P.leaf2, '#ffffff', .22); X.fill(); }
  X.restore();
}
function oak(P, wind, t, o = {}) {
  const sw = Math.sin(t * 1.3) * 4 + wind * 26 * (.8 + .2 * Math.sin(t * 7));
  X.save();
  const tk = P.trunk, td = mixC(tk, '#000000', .35);
  X.fillStyle = td; for (const [x0, x1, x2] of [[150, 90, 200], [400, 470, 350], [250, 230, 300]]) { X.beginPath(); X.moveTo(x0 - 10, 860); X.quadraticCurveTo(x1, 890, x1 + (x1 > x0 ? 20 : -20), 905); X.lineTo(x2, 880); X.fill(); }
  const g = X.createLinearGradient(160, 0, 360, 0); g.addColorStop(0, mixC(tk, '#000000', .25)); g.addColorStop(.5, tk); g.addColorStop(1, mixC(tk, '#000000', .35));
  X.fillStyle = g; X.beginPath(); X.moveTo(150, 900); X.quadraticCurveTo(220, 620, 210, 330); X.lineTo(330, 330); X.quadraticCurveTo(320, 620, 400, 900); X.fill();
  X.save(); X.strokeStyle = mixC(tk, '#000', .4); X.lineWidth = 4; X.lineCap = 'round'; for (const [x, y0, y1, b] of [[232, 380, 560, 8], [262, 460, 700, -6], [300, 400, 620, 10], [250, 720, 860, -8], [330, 700, 850, 8]]) { X.beginPath(); X.moveTo(x, y0); X.quadraticCurveTo(x + b, (y0 + y1) / 2, x - b * .5, y1); X.stroke(); } X.restore();
  X.beginPath(); X.ellipse(286, 640, 22, 30, 0, 0, TAU); X.fillStyle = mixC(tk, '#000', .55); X.fill(); X.lineWidth = 6; X.strokeStyle = mixC(tk, '#fff', .12); X.stroke();
  if (!o.noBranch) {
    X.strokeStyle = tk; X.lineCap = 'round'; X.lineWidth = 34; X.beginPath(); X.moveTo(300, 420); X.quadraticCurveTo(560, 330 + sw * .3, 780 + sw * .5, 360 + sw * .4); X.stroke(); X.lineWidth = 16; X.beginPath(); X.moveTo(640, 360 + sw * .3); X.quadraticCurveTo(700, 300, 740 + sw * .5, 270 + sw * .3); X.stroke();
    const lx = 560 + sw * .35, ly = 352 + sw * .3, la = Math.sin(t * 2) * .08 + wind * .3;
    X.save(); X.translate(lx, ly); X.rotate(la); line(0, 0, 0, 60, '#3a2a1e', 2); rr(-13, 60, 26, 34, 6, '#3a3a44', '#22222a', 2); rr(-9, 66, 18, 22, 4, P.lum > .4 ? '#ffd36a' : '#e9e2c8'); rr(-15, 56, 30, 7, 3, '#22222a'); if (P.lum > .4) glow(0, 78, 70, 60, '#ffc45a', .55); X.restore();
    leafBall(760 + sw * .6, 320 + sw * .4, 95, P, 31); leafBall(700 + sw * .5, 260, 70, P, 32);
  }
  const cx = 270 + sw;
  for (const [dx, dy, r, sd] of [[-120, -80, 150, 1], [80, -120, 170, 2], [0, -230, 160, 3], [-170, 40, 110, 4], [140, 10, 120, 5], [10, -20, 140, 6]]) leafBall(cx + dx, 300 + dy, r, P, sd);
  for (const [x, s] of [[118, .8], [150, 1], [430, .9]]) { X.save(); X.translate(x, 900); X.scale(s, s); line(0, 0, 0, -26, tone('#ece0c4', P), 8); X.beginPath(); X.ellipse(0, -28, 24, 16, 0, Math.PI, TAU); X.fillStyle = tone('#d8463a', P); X.fill(); circ(-8, -34, 4, tone('#fff4e6', P)); circ(8, -32, 3, tone('#fff4e6', P)); X.restore(); }
  X.restore();
}
function critters(P, t) {
  if (P.lum < .4 && P.sun) {
    for (let i = 0; i < 2; i++) { const x = 620 + i * 640 + Math.sin(t * .7 + i * 3) * 260, y = 640 + i * 60 + Math.sin(t * 1.9 + i) * 70, f = Math.abs(Math.sin(t * 14 + i)); X.save(); X.translate(x, y); X.rotate(Math.sin(t * 2 + i) * .3); const c = i ? '#ffb347' : '#8fb8ff'; for (const sx of [-1, 1]) { X.save(); X.scale(sx * (.25 + .75 * f), 1); X.beginPath(); X.ellipse(10, -6, 12, 9, -.4, 0, TAU); X.fillStyle = c; X.fill(); X.beginPath(); X.ellipse(8, 7, 8, 6, .4, 0, TAU); X.fillStyle = mixC(c, '#ffffff', .3); X.fill(); X.restore(); } rr(-2, -9, 4, 18, 2, '#2a1a2e'); X.restore(); }
  } else if (P.lum > .5) {
    for (let i = 0; i < 10; i++) { const r = rng(i + 600), x = r() * SW + Math.sin(t * .6 + i) * 60, y = 560 + r() * 340 + Math.cos(t * .8 + i) * 40, a = .5 + .5 * Math.sin(t * 3 + i * 2); glow(x, y, 22, 22, '#d8ff6a', .5 * a); circ(x, y, 3, '#f4ffb0', null, 0, a); }
  }
}
function fgLayer(P, t, wind = 0) {
  X.save(); plx(-.28);
  const c = mixC(P.ground, '#0c1408', .45);
  X.fillStyle = c; X.strokeStyle = c; X.lineCap = 'round';
  for (const [bx, by, sc, f] of [[-120, 1150, 1.4, 1], [60, 1190, 1.1, 1], [1880, 1170, 1.3, -1], [2050, 1150, 1.5, -1]]) {
    X.save(); X.translate(bx, by); X.scale(sc * f, sc);
    for (let i = 0; i < 7; i++) { const a = -1.2 + i * .35, h = 170 + (i % 3) * 60, bd = (Math.sin(t * 1.5 + i) * .05 + wind * .3) * h; X.beginPath(); X.moveTo(i * 14 - 40, 0); X.quadraticCurveTo(i * 14 - 40 + Math.sin(a) * h * .3, -h * .6, i * 14 - 40 + Math.sin(a) * h * .6 + bd, -h); X.quadraticCurveTo(i * 14 - 30 + Math.sin(a) * h * .3, -h * .55, i * 14 - 22, 0); X.fill(); }
    X.restore();
  }
  if (P.sun && P.lum < .3) { X.save(); X.translate(1760, 1060); X.rotate(Math.sin(t * 1.3) * .05 + wind * .2); line(0, 60, 0, -120, c, 7); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; X.beginPath(); X.ellipse(Math.cos(a) * 30, -130 + Math.sin(a) * 30, 22, 13, a, 0, TAU); X.fillStyle = mixC('#ff9fb8', c, .35); X.fill(); } circ(0, -130, 16, mixC('#ffcf3a', c, .3)); X.restore(); }
  X.restore();
}
function world(t, o = {}) {
  const P = o.P || PAL.day, wind = o.wind || 0;
  sky(P, t, o);
  birds(t, P);
  if (o.storm) stormClouds(t, o.storm, o.stormX ?? 0);
  farRidge(P, t);
  hills(P, wind, t);
  if (o.tower !== false) roccoTower(1650, nearHillY(1650) + 26, .6, t, Object.assign({ P, wind }, o.towerO || {}));
  path(P);
  oak(P, wind, t, o);
  fence(P, t);
  site(P, o);
  groundBits(P, t);
  tufts(P, wind, t);
  critters(P, t);
  return P;
}
function scene(t, K, o, fn) {
  X.save(); camMove(t, K);
  const P = world(t, o);
  if (fn) fn(P);
  if (o.fg !== false) fgLayer(P, t, o.wind || 0);
  X.restore();
  return P;
}
function camMove(t, K) { if (typeof K[0] === 'number') { cam(K[0], K[1], K[2]); return; } cam(KC(K, t, 1), KC(K, t, 2), KC(K, t, 3)); }

const TWR = (() => { const r = rng(808), a = []; let y = 0, w = 170; for (let i = 0; i < 10; i++) { const h = 84 + r() * 30; a.push({ y, h, w, dx: (r() - .5) * 26, sd: i, trink: Math.floor(r() * 4) }); y -= h; w = Math.max(70, w * (.86 + r() * .1)); } return a; })();
function roccoTower(x, y, s, t, o = {}) {
  const P = o.P || PAL.day, sway = (o.sway || 0) + (o.wind || 0) * .3, col = o.collapse || 0;
  if (col >= 1 && !o.stub) return;
  X.save(); X.translate(x, y); X.scale(s, s);
  gshadow(140, .3);
  const wood = tone('#9a6a3c', P), dk = tone('#5e3c1e', P), li = tone('#c08a52', P);
  TWR.forEach((b, i) => {
    const hk = i / TWR.length, off = Math.sin(t * 2.4 + i * .3) * sway * 120 * hk * hk;
    const ci = clamp(col * 1.7 - (TWR.length - 1 - i) * .07);
    if (o.stub && i > 0) return;
    X.save(); X.translate(b.dx + off + ci * 1100, b.y - b.h / 2 - ci * 300 + ci * ci * 900); X.rotate(off * .002 + ci * 4 + (b.sd % 2 ? .02 : -.02));
    X.globalAlpha *= 1 - ci * .8;
    rr(-b.w / 2, -b.h / 2, b.w, b.h, 14, wood, dk, 4);
    X.save(); X.beginPath(); X.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, 14); X.clip(); const r = rng(b.sd + 9);
    for (let j = 0; j < 6; j++) { const yy = -b.h / 2 + 8 + j * (b.h / 6), a = (r() - .5) * .25; X.save(); X.translate(0, yy); X.rotate(a); line(-b.w / 2 - 10, 0, b.w / 2 + 10, 0, j % 2 ? dk : li, 5); X.restore(); }
    X.restore();
    for (const sx of [-1, 1]) line(sx * b.w / 2 - sx * 6, -b.h * .2, sx * (b.w / 2 + 26), -b.h * .2 - 14, dk, 5);
    const tx = (b.sd % 2 ? .25 : -.25) * b.w;
    if (b.trink === 0) { circ(tx, 4, 13, tone('#ffd23a', P), tone('#b8860b', P), 3); circ(tx - 4, 0, 4, '#fffbe0'); }
    else if (b.trink === 1) { circ(tx, 4, 12, tone('#e2483a', P), tone('#8a1f18', P), 3); for (let k = 0; k < 4; k++) circ(tx + Math.cos(k * 1.57 + .8) * 5, 4 + Math.sin(k * 1.57 + .8) * 5, 1.8, '#fff'); }
    else if (b.trink === 2) { X.save(); X.translate(tx, 6); X.rotate(.6); rr(-3, -16, 6, 26, 3, tone('#d8dde6', P)); X.beginPath(); X.ellipse(0, -18, 7, 9, 0, 0, TAU); X.fillStyle = tone('#eef2f8', P); X.fill(); X.restore(); }
    if (i === 3) { X.save(); X.translate(b.w / 2 + 6, 10); rr(-6, -4, 52, 10, 3, dk); X.beginPath(); X.moveTo(6, -4); X.lineTo(36, -4); X.lineTo(32, -28); X.lineTo(10, -28); X.closePath(); X.fillStyle = tone('#ffffff', P); X.fill(); X.lineWidth = 3; X.strokeStyle = tone('#3a7bd5', P); X.stroke(); X.beginPath(); X.arc(38, -18, 7, -1.2, 1.2); X.stroke(); X.restore(); }
    if (i === TWR.length - 1) {
      rr(-24, -30, 48, 40, [24, 24, 4, 4], tone('#2a1a12', P));
      if (P.lum > .4) { rr(-20, -26, 40, 34, [20, 20, 3, 3], '#ffcf6a'); glow(0, -10, 90, 80, '#ffc45a', .5); }
      line(0, -b.h / 2, 0, -b.h / 2 - 120, dk, 6);
      X.save(); X.translate(0, -b.h / 2 - 116); X.fillStyle = tone('#e2483a', P); X.beginPath(); X.moveTo(0, 0); for (let k = 0; k <= 8; k++) X.lineTo(k * 12, 18 + Math.sin(t * 8 - k * .9) * (6 + (o.wind || 0) * 8) - k * 1.2); X.lineTo(0, 40); X.fill(); X.restore();
    }
    X.restore();
  });
  X.restore();
}
function towerTop(x, y, s) { const b = TWR[TWR.length - 1]; return [x + b.dx * s, y + (b.y - b.h / 2 - 10) * s]; }

function site(P, o) {
  X.save(); X.fillStyle = mixC(P.dirt, P.ground, .25); X.beginPath(); X.ellipse(HX, GY + 8, 230, 34, 0, 0, TAU); X.fill(); X.restore();
  if (o.mud) { X.save(); X.globalAlpha *= o.mud; X.fillStyle = mixC(P.dirt, '#3a2a1c', .45); X.beginPath(); X.ellipse(HX - 40, GY + 14, 260, 40, 0, 0, TAU); X.fill(); X.fillStyle = 'rgba(200,220,255,.35)'; X.beginPath(); X.ellipse(HX - 120, GY + 16, 70, 10, 0, 0, TAU); X.ellipse(HX + 90, GY + 22, 50, 8, 0, 0, TAU); X.fill(); X.restore(); }
}
function stormClouds(t, k, dx = 0) {
  X.save(); X.globalAlpha *= k;
  for (let i = 0; i < 7; i++) { const x = 1300 + dx + i * 120 - Math.sin(t * .4 + i) * 30, y = 200 + (i % 3) * 50; puff(x, y, 1.1 + (i % 2) * .3, i % 2 ? '#3d4660' : '#4a5470'); }
  X.restore();
}
function storm(t, cx, cy, s, a = 1, o = {}) {
  X.save(); X.globalAlpha *= a; X.translate(cx, cy); X.scale(s, s); X.rotate(Math.sin(t * .8) * .04);
  for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + t * .25; puff(Math.cos(an) * 150, Math.sin(an) * 70, .95, i % 2 ? '#39425e' : '#4b5675'); }
  puff(0, -20, 1.4, '#55607f'); puff(-30, 30, 1.1, '#434d6b');
  if (o.bolt) bolt(-20, 90, 260, o.bolt);
  for (let i = 0; i < 26; i++) { const r = rng(i + 3), x = (r() - .5) * 420, ph = (t * 1.6 + r()) % 1; line(x - ph * 20, 100 + ph * 260, x - ph * 20 - 8, 100 + ph * 260 + 26, '#a9c4ff', 3, .7 * (1 - ph)); }
  X.restore();
}
function bolt(x, y, h, a) {
  if (a <= 0) return;
  X.save(); X.globalAlpha *= a; X.fillStyle = '#fff3a0'; X.shadowColor = '#ffe45a'; X.shadowBlur = 30 * R.res;
  X.beginPath(); X.moveTo(x, y); X.lineTo(x + h * .25, y); X.lineTo(x + h * .08, y + h * .42); X.lineTo(x + h * .28, y + h * .42); X.lineTo(x - h * .1, y + h); X.lineTo(x + h * .02, y + h * .55); X.lineTo(x - h * .16, y + h * .55); X.closePath(); X.fill(); X.restore();
}

function eye(x, y, rx, ry, look, bl, o = {}) {
  X.save(); X.translate(x + look[0] * rx * .25, y + look[1] * ry * .2); X.scale(1, Math.max(.08, 1 - bl));
  X.beginPath(); X.ellipse(0, 0, rx, ry, 0, 0, TAU); X.fillStyle = o.c || '#1d1620'; X.fill();
  circ(-rx * .3 + look[0] * 2, -ry * .35, rx * .38, '#ffffff'); circ(rx * .3, ry * .3, rx * .17, '#ffffff');
  X.restore();
}
function brow(x, y, w, ang, c) { X.save(); X.translate(x, y); X.rotate(ang); line(-w / 2, 0, w / 2, 0, c, 5); X.restore(); }
function mouth(x, y, s, o) {
  const tk = o.talk || 0, md = o.mood || 'happy';
  X.save(); X.translate(x, y); X.scale(s, s);
  if (tk > .05 || md === 'shock') {
    const h = md === 'shock' ? 13 : 4 + tk * 11, w = md === 'shock' ? 9 : 10 + tk * 3;
    X.beginPath(); X.ellipse(0, h * .5, w, h, 0, 0, TAU); X.fillStyle = '#5a1f2c'; X.fill();
    X.save(); X.clip(); circ(0, h * 1.3, w * .8, '#ff8a9a'); X.restore();
  } else if (md === 'sad') { X.beginPath(); X.arc(0, 10, 9, Math.PI * 1.15, Math.PI * 1.85); X.strokeStyle = '#3a2430'; X.lineWidth = 3.4; X.lineCap = 'round'; X.stroke(); }
  else if (md === 'grin') { X.beginPath(); X.arc(0, -2, 12, Math.PI * .08, Math.PI * .92); X.closePath(); X.fillStyle = '#5a1f2c'; X.fill(); X.save(); X.clip(); circ(0, 12, 8, '#ff8a9a'); X.restore(); }
  else { X.beginPath(); X.arc(0, -3, 9, Math.PI * .15, Math.PI * .85); X.strokeStyle = '#3a2430'; X.lineWidth = 3.4; X.lineCap = 'round'; X.stroke(); }
  X.restore();
}
const ARM = { down: [[-40, -38], [44, -40]], up: [[-58, -128], [62, -130]], out: [[-80, -92], [84, -94]], hold: [[34, -78], [58, -84]], hip: [[-46, -62], [48, -62]], point: [[-40, -38], [92, -120]], wave: [[-40, -38], [66, -132]], fist: [[-40, -38], [40, -112]], hug: [[-20, -64], [26, -66]], hammer: [[-40, -38], [74, -110]] };
function momo(x, y, s, t, o = {}) {
  const dir = o.dir ?? 1, tk = o.talk ?? talk('M', t), md = o.mood || 'happy', look = o.look || [.4, 0];
  const bob = (o.bounce ?? 1) * (Math.abs(Math.sin(t * 3)) * 3 + tk * 4), wet = o.wet || 0, wind = o.wind || 0;
  X.save(); X.translate(x, y); if (!o.noShadow) gshadow(52 * s); X.scale(s * dir, s);
  const fur = mixC('#a8998f', '#6f6a70', wet), furH = mixC('#b6a79c', '#7b7680', wet), belly = mixC('#f1e4d6', '#b9b4b8', wet);
  X.save(); X.strokeStyle = '#d99b97'; X.lineWidth = 7; X.lineCap = 'round'; X.beginPath(); X.moveTo(-34, -30); X.bezierCurveTo(-90, -10, -110, -60, -86 + Math.sin(t * 3) * 6, -80); X.stroke(); X.restore();
  tailKnot(o.knot || 0);
  const sit = o.sit || 0;
  X.translate(0, sit * 26);
  for (const sx of [-1, 1]) { X.beginPath(); X.ellipse(sx * 20 + sit * 26, -2, 20, 9, 0, 0, TAU); X.fillStyle = '#f0a9a6'; X.fill(); }
  X.translate(0, -bob);
  X.beginPath(); X.ellipse(0, -56, 44, 54, 0, 0, TAU); X.fillStyle = fur; X.fill();
  X.beginPath(); X.ellipse(8, -48, 28, 37, 0, 0, TAU); X.fillStyle = belly; X.fill();
  const arms = ARM[o.arms || 'down'].map(p => p.slice());
  if (o.arms === 'wave') arms[1] = [66 + Math.sin(t * 14) * 14, -132 + Math.cos(t * 14) * 6];
  if (o.arms === 'hammer') { const k = Math.abs(Math.sin(t * 9)); arms[1] = [74, -110 + k * 46]; }
  if (o.armK != null) { const A = ARM[o.armFrom || 'down']; for (let i = 0; i < 2; i++) arms[i] = [lerp(A[i][0], arms[i][0], o.armK), lerp(A[i][1], arms[i][1], o.armK)]; }
  X.save(); X.lineCap = 'round'; X.strokeStyle = furH; X.lineWidth = 15;
  [[-30, -82], [30, -84]].forEach(([sx, sy], i) => { const [hx, hy] = arms[i]; X.beginPath(); X.moveTo(sx, sy); X.quadraticCurveTo((sx + hx) / 2 + (i ? 8 : -8), (sy + hy) / 2 + 8, hx, hy); X.stroke(); circ(hx, hy, 9, '#f0b0ad'); });
  X.restore();
  if (o.holding) o.holding(arms[1][0], arms[1][1]);
  const sf = wind * (1 + .3 * Math.sin(t * 22));
  X.save(); X.fillStyle = '#e8473a'; X.beginPath(); X.moveTo(-20, -100); X.quadraticCurveTo(-60 - sf * 40, -96 + Math.sin(t * 10) * 6, -84 - sf * 70, -76 + Math.sin(t * 13) * 8 - sf * 14); X.lineTo(-70 - sf * 64, -64 - sf * 10); X.quadraticCurveTo(-48, -82, -16, -86); X.fill();
  rr(-38, -110, 76, 22, 11, '#e8473a'); rr(-38, -110, 76, 8, 4, '#ff6b5c'); X.restore();
  X.translate(4, -150 + (o.droop || 0) * 8);
  X.rotate((o.tilt || 0) + Math.sin(t * 2.2) * .03);
  for (const [ex, ey] of [[-42, -46], [42, -50]]) { const fl = Math.sin(t * 5 + ex) * .04 - wind * .25; X.save(); X.translate(ex, ey); X.rotate(fl * Math.sign(ex) - (o.droop || 0) * .5 * Math.sign(ex)); circ(0, 0, 36, furH); circ(2, 2, 24, '#f5b2b6'); X.restore(); }
  circ(0, 0, 56, furH);
  X.beginPath(); X.ellipse(34, 16, 30, 22, 0, 0, TAU); X.fillStyle = belly; X.fill();
  circ(-12, 22, 9, 'rgba(255,128,150,.45)'); circ(56, 26, 8, 'rgba(255,128,150,.45)');
  const bl = o.blink ?? blinkAt(t, x * .01);
  if (md === 'happyEyes') { X.save(); X.strokeStyle = '#1d1620'; X.lineWidth = 5; X.lineCap = 'round'; for (const [ex, ey] of [[10, -6], [42, -8]]) { X.beginPath(); X.arc(ex, ey + 4, 9, Math.PI * 1.15, Math.PI * 1.85); X.stroke(); } X.restore(); }
  else { eye(10, -8, 10, 14, look, bl); eye(42, -10, 9.5, 13.5, look, bl); }
  if (md === 'sad') { brow(8, -32, 20, .35, '#5a4a50'); brow(44, -34, 18, -.35, '#5a4a50'); }
  else if (md === 'determined') { brow(8, -30, 22, -.35, '#4a3a40'); brow(44, -32, 20, .35, '#4a3a40'); }
  else if (md === 'shock') { brow(8, -38, 20, -.2, '#5a4a50'); brow(44, -40, 18, .2, '#5a4a50'); }
  circ(62, 8, 10, '#f07b8c'); circ(59, 5, 3, '#ffd0d8');
  X.save(); X.strokeStyle = 'rgba(70,50,60,.55)'; X.lineWidth = 2; for (const [a, b] of [[-6, -14], [2, 0], [8, 14]]) { X.beginPath(); X.moveTo(56, 16 + a * .2); X.lineTo(96, 12 + b); X.stroke(); } X.restore();
  mouth(42, 32, 1, { talk: tk, mood: md === 'happyEyes' ? 'grin' : md });
  detHat(o.hat || 0);
  if (o.crumbs) for (const [cx, cy, cr] of [[64, 42, 4], [30, 46, 3], [52, 52, 3.5], [70, 30, 2.5]]) circ(cx, cy, cr, '#ffd23a', '#b8781a', 1, o.crumbs);
  if (wet > .3) for (const [dx, dy] of [[-40, -50], [30, -60]]) { X.save(); X.globalAlpha *= wet; X.fillStyle = '#9fd0ff'; X.beginPath(); X.ellipse(dx, dy + ((t * 60) % 30), 5, 8, 0, 0, TAU); X.fill(); X.restore(); }
  X.restore();
}

function shell(x, y, s, t, o = {}) {
  const dir = o.dir ?? 1, tk = o.talk ?? talk('T', t), walk = o.walk || 0;
  X.save(); X.translate(x, y); X.scale(s * dir, s);
  gshadow(120, .26);
  const step = Math.sin(t * 5) * walk;
  const tuck = o.tuck || 0;
  if (tuck < .5) for (const [lx, ph] of [[-62, 0], [-24, 1], [26, 0], [62, 1]]) rr(lx - 15 + (ph ? step : -step) * 6, -36 + tuck * 50, 30, 38 - tuck * 50, 12, '#8fb05a');
  X.save(); X.translate(0, -Math.abs(step) * 3);
  X.beginPath(); X.ellipse(0, -36, 104, 20, 0, 0, TAU); X.fillStyle = '#c9a25a'; X.fill();
  X.beginPath(); X.ellipse(0, -40, 96, 86, 0, Math.PI, TAU); X.fillStyle = '#5e8d3f'; X.fill();
  X.save(); X.beginPath(); X.ellipse(0, -40, 96, 86, 0, Math.PI, TAU); X.clip();
  X.fillStyle = '#76a64e'; for (const [hx, hy, r] of [[0, -86, 30], [-56, -60, 26], [56, -60, 26], [-28, -122, 0], [-86, -40, 18], [86, -40, 18]]) if (r) { X.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; X.lineTo(hx + Math.cos(a) * r, hy + Math.sin(a) * r * .8); } X.closePath(); X.fill(); }
  X.restore();
  if (o.after) o.after();
  if (tuck >= 1) { X.restore(); X.restore(); return; }
  X.fillStyle = '#8fb05a'; X.beginPath(); X.moveTo(-100, -44); X.lineTo(-126, -36); X.lineTo(-100, -30); X.fill();
  X.translate(tuck * -60, tuck * 40); X.scale(1 - tuck * .6, 1 - tuck * .6);
  X.strokeStyle = '#8fb05a'; X.lineWidth = 30; X.lineCap = 'round'; X.beginPath(); X.moveTo(80, -46); X.quadraticCurveTo(116, -60, 124, -88 + Math.sin(t * 2) * 3); X.stroke();
  X.translate(132, -100 + Math.sin(t * 2) * 3);
  circ(0, 0, 36, '#9cbb63');
  eye(-2, -8, 7, 9, o.look || [.4, 0], o.blink ?? blinkAt(t, 3)); eye(20, -9, 6.5, 8.5, o.look || [.4, 0], o.blink ?? blinkAt(t, 3));
  circ(-2, -8, 13, null, '#4a3424', 3.4); circ(20, -9, 12, null, '#4a3424', 3.4); line(9, -9, 11, -9, '#4a3424', 3);
  brow(-2, -26, 18, -.15, '#ffffff'); brow(21, -27, 16, .15, '#ffffff');
  X.fillStyle = '#f4f1ea'; X.beginPath(); X.moveTo(-6, 18); X.quadraticCurveTo(10, 50 + Math.sin(t * 3) * 2, 26, 16); X.quadraticCurveTo(10, 24, -6, 18); X.fill();
  mouth(12, 12, .9, { talk: tk, mood: o.mood });
  X.restore(); X.restore();
}
function bo(x, y, s, t, o = {}) {
  const dir = o.dir ?? 1, tk = o.talk ?? talk('B', t), walk = o.walk || 0;
  X.save(); X.translate(x, y); X.scale(s * dir, s);
  gshadow(64, .26);
  X.save(); X.strokeStyle = '#1b1f3a'; X.lineWidth = 6; X.lineCap = 'round';
  for (const [lx, ph] of [[-30, 0], [0, 1], [30, 0]]) { const k = Math.sin(t * 12 + ph * 3) * walk * 8; X.beginPath(); X.moveTo(lx, -20); X.lineTo(lx - 10 + k, 0); X.stroke(); }
  X.restore();
  const by = -Math.abs(Math.sin(t * 12)) * walk * 4;
  X.translate(0, by);
  const g = X.createRadialGradient(-14, -64, 6, 0, -40, 70); g.addColorStop(0, '#5a74e8'); g.addColorStop(.6, '#2d3f9e'); g.addColorStop(1, '#1b2566');
  X.beginPath(); X.ellipse(0, -40, 52, 40, 0, 0, TAU); X.fillStyle = g; X.fill();
  line(0, -78, 0, -4, '#141a48', 3);
  X.save(); X.globalAlpha = .6; X.beginPath(); X.ellipse(-20, -60, 14, 7, -.4, 0, TAU); X.fillStyle = '#ffffff'; X.fill(); X.restore();
  if (o.carry) { X.save(); X.strokeStyle = '#1b1f3a'; X.lineWidth = 7; X.lineCap = 'round'; X.beginPath(); X.moveTo(40, -50); X.lineTo(30, -110); X.moveTo(58, -40); X.lineTo(62, -108); X.stroke(); X.restore(); stone(46, -130, 40, 30, 7); }
  X.translate(56, -36);
  circ(0, 0, 26, '#222a63');
  X.save(); X.strokeStyle = '#141a48'; X.lineWidth = 4; X.lineCap = 'round'; X.beginPath(); X.moveTo(-4, -22); X.quadraticCurveTo(-10, -50, -24, -56); X.moveTo(8, -22); X.quadraticCurveTo(14, -52, 4, -62); X.stroke(); X.restore();
  circ(-24, -56, 5, '#ffcf4a'); circ(4, -62, 5, '#ffcf4a');
  circ(-1, -6, 11, '#ffffff'); circ(17, -7, 10, '#ffffff');
  eye(1, -5, 6, 7.5, o.look || [.4, 0], o.blink ?? blinkAt(t, 5)); eye(18, -6, 5.5, 7, o.look || [.4, 0], o.blink ?? blinkAt(t, 5));
  X.save(); X.translate(10, 10); mouth(0, 0, .8, { talk: tk, mood: o.mood }); X.restore();
  X.restore();
}
function pip(x, y, s, t, o = {}) {
  const dir = o.dir ?? 1, tk = o.talk ?? talk('P', t), fly = o.fly ?? 0;
  X.save(); X.translate(x, y - Math.sin(t * 4) * 6 * fly); X.scale(s * dir, s);
  if (!fly) { gshadow(30, .24); line(-8, -4, -10, 0, '#e08a3a', 3); line(8, -4, 10, 0, '#e08a3a', 3); }
  if (o.carry) { circ(0, 12, 16, '#a86a42'); circ(-5, 7, 5, '#c58a5e'); }
  X.fillStyle = '#c96f2e'; X.beginPath(); X.moveTo(-28, -30); X.lineTo(-56, -40); X.lineTo(-52, -24); X.lineTo(-30, -20); X.fill();
  circ(0, -32, 32, '#f4a640');
  X.beginPath(); X.ellipse(8, -22, 20, 18, 0, 0, TAU); X.fillStyle = '#fff1d8'; X.fill();
  const fl = fly ? Math.sin(t * 26) : .15;
  X.save(); X.translate(-8, -34); X.rotate(-.3 - fl * .9); X.beginPath(); X.ellipse(-12, 0, 26, 13, 0, 0, TAU); X.fillStyle = '#d9862e'; X.fill(); X.restore();
  eye(14, -42, 6, 7.5, o.look || [.5, 0], o.blink ?? blinkAt(t, 7));
  circ(22, -30, 5, 'rgba(255,120,140,.5)');
  X.fillStyle = '#ff9a2a'; X.beginPath(); X.moveTo(28, -40 - tk * 3); X.lineTo(46, -35); X.lineTo(28, -30); X.fill();
  X.beginPath(); X.moveTo(28, -32); X.lineTo(42, -30 + tk * 6); X.lineTo(28, -27 + tk * 3); X.fillStyle = '#e07a1a'; X.fill();
  X.restore();
}
function bunny(x, y, s, t, o = {}) {
  const dir = o.dir ?? 1, tk = o.talk ?? (o.spk ? talk(o.spk, t) : 0), wet = o.wet || 0;
  X.save(); X.translate(x, y - Math.abs(Math.sin(t * 6 + x)) * (o.hop || 0) * 30); X.scale(s * dir, s);
  const c = mixC(o.c || '#efe7dc', '#a7a9b8', wet * .6);
  gshadow(44, .24);
  X.beginPath(); X.ellipse(0, -42, 36, 42, 0, 0, TAU); X.fillStyle = c; X.fill();
  circ(-34, -24, 12, c);
  for (const [ex, r] of [[-6, -.15], [16, .12]]) { X.save(); X.translate(ex, -112); X.rotate(r + Math.sin(t * 3 + ex) * .05 + (o.droop ? (ex < 0 ? -.8 : .8) : 0)); X.beginPath(); X.ellipse(0, -36, 11, 38, 0, 0, TAU); X.fillStyle = c; X.fill(); X.beginPath(); X.ellipse(0, -34, 5, 28, 0, 0, TAU); X.fillStyle = '#f5b6bf'; X.fill(); X.restore(); }
  circ(8, -98, 32, c);
  if (o.flower) { X.save(); X.translate(-20, -128); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; circ(Math.cos(a) * 11, Math.sin(a) * 11, 8, '#ff7aa8'); } circ(0, 0, 7, '#ffd23a'); X.restore(); rr(-28, -60, 64, 50, 14, '#9ad0ff', null, 0, .9); }
  eye(2, -104, 6, 8, o.look || [.4, 0], blinkAt(t, x)); eye(22, -105, 5.5, 7.5, o.look || [.4, 0], blinkAt(t, x));
  if (o.mood === 'sad') { brow(2, -120, 12, .4, '#8a7a80'); brow(22, -121, 11, -.4, '#8a7a80'); }
  circ(36, -94, 5, '#f07b8c');
  mouth(28, -82, .7, { talk: tk, mood: o.mood });
  X.restore();
}
function hedgehog(x, y, s, t, o = {}) {
  X.save(); X.translate(x, y - Math.abs(Math.sin(t * 7 + x)) * (o.hop || 0) * 16); X.scale(s * (o.dir ?? 1), s);
  X.fillStyle = '#7a5a3e'; X.beginPath(); for (let i = 0; i <= 14; i++) { const a = Math.PI + i / 14 * Math.PI, r = i % 2 ? 50 : 66; X.lineTo(Math.cos(a) * r * 1.2, -10 + Math.sin(a) * r); } X.fill();
  X.beginPath(); X.ellipse(44, -22, 28, 22, 0, 0, TAU); X.fillStyle = '#e6c9a2'; X.fill();
  circ(70, -24, 6, '#2a1d14'); eye(44, -30, 5, 6.5, [.5, 0], blinkAt(t, 9));
  X.restore();
}
function squirrel(x, y, s, t, o = {}) {
  X.save(); X.translate(x, y - Math.abs(Math.sin(t * 7 + x)) * (o.hop || 0) * 20); X.scale(s * (o.dir ?? 1), s);
  X.fillStyle = '#d97a32'; X.beginPath(); X.moveTo(-20, -10); X.bezierCurveTo(-90, -20, -90, -140, -30, -130); X.bezierCurveTo(-60, -100, -40, -50, -10, -40); X.fill();
  X.beginPath(); X.ellipse(0, -36, 24, 34, 0, 0, TAU); X.fill();
  circ(6, -80, 24, '#e2873c'); X.beginPath(); X.moveTo(-6, -98); X.lineTo(-2, -120); X.lineTo(8, -100); X.fill();
  X.beginPath(); X.ellipse(6, -30, 13, 22, 0, 0, TAU); X.fillStyle = '#f7dcc0'; X.fill();
  eye(10, -84, 5, 6.5, [.5, 0], blinkAt(t, 11)); circ(28, -78, 4, '#5a2a14');
  X.restore();
}

function rocco(x, y, s, t, o = {}) {
  const dir = o.dir ?? 1, tk = o.talk ?? talk('C', t), md = o.mood || 'smug', wet = o.wet || 0, fly = o.fly || 0, look = o.look || [.5, 0];
  const laugh = o.laugh ? Math.abs(Math.sin(t * 15)) : 0;
  X.save(); X.translate(x, y);
  if (!fly && !o.noShadow) gshadow(58 * s);
  X.scale(s * dir, s);
  X.translate(0, -(o.hop ? Math.abs(Math.sin(t * 8)) * 16 : 0) - (fly ? Math.sin(t * 6) * 10 : 0) - laugh * 6);
  X.rotate((o.tilt || 0) + laugh * .06);
  const B0 = mixC('#3b4170', '#2a2d44', wet), B1 = mixC('#1d2040', '#191a2a', wet), SH = mixC('#7a6cd8', '#4a4a66', wet);
  if (!fly) { X.save(); X.strokeStyle = '#f0a030'; X.lineWidth = 6; X.lineCap = 'round'; for (const lx of [-12, 14]) { X.beginPath(); X.moveTo(lx, -40); X.lineTo(lx - 2, -2); X.moveTo(lx - 12, 0); X.lineTo(lx + 12, 0); X.moveTo(lx - 2, 0); X.lineTo(lx + 4, -6); X.stroke(); } X.restore(); }
  X.fillStyle = B1; X.beginPath(); X.moveTo(-44, -84); X.lineTo(-116, -72 - (o.droop ? -20 : 0)); X.lineTo(-104, -58); X.lineTo(-122, -50); X.lineTo(-100, -42); X.lineTo(-40, -58); X.fill();
  const g = X.createRadialGradient(-10, -110, 8, 0, -84, 70); g.addColorStop(0, B0); g.addColorStop(1, B1);
  X.beginPath(); X.ellipse(0, -84, 56, 50, 0, 0, TAU); X.fillStyle = g; X.fill();
  X.save(); X.globalAlpha *= .45; X.beginPath(); X.ellipse(-14, -108, 26, 10, -.4, 0, TAU); X.fillStyle = SH; X.fill(); X.restore();
  X.save(); X.translate(26, -92); line(-6, -40, 0, -6, '#d9a520', 4); line(22, -36, 0, -6, '#d9a520', 4); circ(0, 8, 17, '#ffd23a', '#b8860b', 3); circ(-5, 3, 5, '#fff6c0'); gl('1', { f: 'fr7', s: 20, x: 1, y: 10, c: '#8a5a00' }); X.restore();
  const fl = fly ? Math.sin(t * 22) : laugh ? -.6 - laugh * .5 : (o.wingUp ? -1.6 : 0);
  X.save(); X.translate(-14, -96); X.rotate(-.25 + fl * .9); X.beginPath(); X.moveTo(0, 0); X.quadraticCurveTo(-40, -6, -72, 30); X.lineTo(-58, 34); X.lineTo(-64, 46); X.lineTo(-46, 46); X.quadraticCurveTo(-20, 40, 6, 20); X.closePath(); X.fillStyle = B1; X.fill(); X.restore();
  X.translate(40, -146 + (o.droop ? 10 : 0)); X.rotate(Math.sin(t * 2.6) * .04 + (o.droop ? .15 : 0));
  for (const [cx, cr, h] of [[-26, -.5, 30], [-12, -.15, 38], [4, .2, 30]]) { X.save(); X.translate(cx, -36); X.rotate(cr + (o.droop || wet > .5 ? (cr - .9) : 0)); X.beginPath(); X.ellipse(0, -h / 2, 7, h / 2, 0, 0, TAU); X.fillStyle = B1; X.fill(); X.restore(); }
  circ(0, 0, 46, B0); X.save(); X.globalAlpha *= .35; X.beginPath(); X.ellipse(-16, -22, 16, 8, -.5, 0, TAU); X.fillStyle = SH; X.fill(); X.restore();
  const bl = o.blink ?? blinkAt(t, 13);
  for (const [ex, ey, rx, ry] of [[6, -8, 15, 18], [32, -10, 13, 16]]) {
    X.beginPath(); X.ellipse(ex, ey, rx, ry, 0, 0, TAU); X.fillStyle = '#ffffff'; X.fill();
    X.save(); X.beginPath(); X.ellipse(ex, ey, rx, ry, 0, 0, TAU); X.clip();
    eye(ex + 3, ey + 2, rx * .48, ry * .5, look, bl);
    const lid = md === 'smug' ? .5 : md === 'sad' ? .35 : laugh ? .7 : 0;
    if (lid > 0) { X.fillStyle = B0; X.fillRect(ex - rx - 2, ey - ry - 2, rx * 2 + 4, ry * 2 * lid + 2); line(ex - rx, ey - ry + ry * 2 * lid, ex + rx, ey - ry + ry * 2 * lid + (md === 'sad' ? -4 : 3), B1, 4); }
    X.restore();
  }
  if (md === 'shock') { brow(6, -34, 18, -.25, B1); brow(32, -34, 16, .25, B1); }
  if (md === 'sad') { brow(6, -30, 18, .35, B1); brow(32, -32, 16, -.35, B1); }
  if (md === 'smug') { brow(6, -30, 18, -.2, B1); brow(32, -34, 16, -.45, B1); }
  const op = Math.max(tk, laugh, md === 'shock' ? .7 : 0);
  X.save(); X.translate(40, 8);
  X.fillStyle = '#d98a1a'; X.beginPath(); X.moveTo(-6, 6); X.quadraticCurveTo(30, 10 + op * 14, 40, 14 + op * 22); X.quadraticCurveTo(14, 18 + op * 14, -6, 16 + op * 6); X.fill();
  if (op > .1) { X.fillStyle = '#7a1f2c'; X.beginPath(); X.moveTo(-4, 6); X.lineTo(32, 10 + op * 10); X.lineTo(-4, 12 + op * 8); X.fill(); }
  X.fillStyle = '#ffb02a'; X.beginPath(); X.moveTo(-8, -8); X.quadraticCurveTo(30, -10, 52, 6); X.quadraticCurveTo(26, 10, -6, 8); X.fill();
  circ(4, -2, 2.5, '#8a5a10');
  X.restore();
  if (wet > .3) for (const [dx, dy] of [[-30, -10], [20, 30]]) { X.save(); X.globalAlpha *= wet; X.fillStyle = '#9fd0ff'; X.beginPath(); X.ellipse(dx, dy + ((t * 60) % 30), 5, 8, 0, 0, TAU); X.fill(); X.restore(); }
  X.restore();
}
function bulb(x, y, s, a, t) {
  if (a <= 0) return;
  X.save(); X.globalAlpha *= Math.min(1, a); X.translate(x, y); X.scale(s * E.back(clamp(a)), s * E.back(clamp(a)));
  glow(0, -10, 110, 110, '#fff1a0', .6);
  for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + t; line(Math.cos(an) * 62, -10 + Math.sin(an) * 62, Math.cos(an) * 84, -10 + Math.sin(an) * 84, '#ffd23a', 7); }
  circ(0, -14, 40, '#ffe45a', '#2a1a2e', 6);
  rr(-20, 22, 40, 26, 6, '#b9c6d6', '#2a1a2e', 5); line(-18, 32, 18, 32, '#2a1a2e', 3);
  X.beginPath(); X.ellipse(-12, -28, 9, 14, -.4, 0, TAU); X.fillStyle = '#fffbe0'; X.fill();
  X.restore();
}
function interior(t, o = {}) {
  const g = X.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, '#0b0f24'); g.addColorStop(1, '#1b2340'); X.fillStyle = g; X.fillRect(-400, -400, SW + 800, SH + 800);
  rr(-400, GY, SW + 800, 600, 0, '#142b1e');
  const draft = o.draft || 0, fl = (.8 + .2 * Math.sin(t * 13) * Math.sin(t * 7)) * (1 - draft * .55 * (.6 + .4 * Math.sin(t * 31)));
  X.save(); X.translate(960, GY); X.scale(1.6, 1.6);
  X.beginPath(); X.ellipse(0, 0, 300, 300, 0, Math.PI, TAU); X.fillStyle = '#8c6340'; X.fill(); X.lineWidth = 4; X.strokeStyle = HO; X.stroke();
  for (let j = 0; j <= 13; j++) { const a = Math.PI + j / 13 * Math.PI; X.save(); X.translate(Math.cos(a) * 281, Math.sin(a) * 281); X.rotate(a + Math.PI / 2); stone(0, 0, 66, 34, 30 + j, mixC(SCOL[j % 4], '#5c6676', .3), .1); X.restore(); }
  X.beginPath(); X.ellipse(0, 0, 262, 262, 0, Math.PI, TAU); const ig = X.createRadialGradient(0, -60, 10, 0, -60, 280); ig.addColorStop(0, mixC('#ffd58a', '#9a8a8a', draft * .4)); ig.addColorStop(1, '#c98a4a'); X.fillStyle = ig; X.fill();
  X.save(); X.beginPath(); X.ellipse(0, 0, 262, 262, 0, Math.PI, TAU); X.clip();
  X.globalAlpha *= .22; for (let j = 0; j < 5; j++) for (let i = -6; i <= 6; i++) { const sx = i * 44 + (j % 2) * 22, sy = -30 - j * 40; X.beginPath(); X.ellipse(sx, sy, 20, 14, 0, 0, TAU); X.fillStyle = '#6a4a2a'; X.fill(); }
  X.restore();
  rr(150, -120, 60, 8, 3, '#5a3a22'); circ(165, -132, 10, '#e2483a'); circ(190, -134, 9, '#7fbf4a');
  rr(-210, -90, 40, 30, 4, '#5a3a22'); X.beginPath(); X.ellipse(-190, -94, 30, 10, 0, Math.PI, TAU); X.fillStyle = '#a86a42'; X.fill();
  rr(-40, -40, 80, 40, 10, '#5a3a22');
  X.save(); X.translate(0, -40); X.rotate(draft * .35 * Math.sin(t * 9)); X.fillStyle = '#ff9a3a'; X.beginPath(); X.moveTo(-26, 0); X.quadraticCurveTo(0, -60 * fl, 26, 0); X.fill(); X.fillStyle = '#ffe27a'; X.beginPath(); X.moveTo(-12, 0); X.quadraticCurveTo(0, -32 * fl, 12, 0); X.fill(); X.restore();
  glow(0, -60, 200, 160, '#ffb45a', .5 * fl);
  if (o.crack != null) {
    const cx = 236, cy = -120;
    X.save(); X.translate(cx, cy); X.rotate(-.5); rr(-6, -26, 12, 52, 5, '#0b0f24'); X.restore();
    if (draft > 0) { X.save(); X.globalAlpha *= draft; X.strokeStyle = '#cfe3ff'; X.lineWidth = 4; X.lineCap = 'round'; for (let i = 0; i < 5; i++) { const p = (t * 1.6 + i * .2) % 1; X.beginPath(); X.moveTo(cx - p * 260, cy + (i - 2) * 14 + Math.sin(t * 9 + i) * 6); X.lineTo(cx - p * 260 - 60, cy + (i - 2) * 16 + Math.sin(t * 9 + i + 1) * 8); X.stroke(); } X.restore(); }
    if (o.plug > 0) { X.save(); X.translate(cx - 4, cy); X.rotate(-.5); X.scale(o.plug, o.plug); for (let k = -3; k <= 3; k++) { X.save(); X.rotate(k * .2); X.beginPath(); X.ellipse(0, -10, 6, 26, 0, 0, TAU); X.fillStyle = k % 2 ? '#8fcf5a' : '#73b84a'; X.fill(); X.restore(); } X.restore(); }
  }
  if (o.door != null) {
    const sh = (o.rattle || 0) * Math.sin(t * 40) * 3;
    X.save(); X.translate(-118 + sh, 0);
    X.beginPath(); X.moveTo(-44, 0); X.lineTo(-44, -84); X.arc(0, -84, 44, Math.PI, 0); X.lineTo(44, 0); X.closePath(); X.fillStyle = '#6a4424'; X.fill(); X.lineWidth = 4; X.strokeStyle = '#3a2210'; X.stroke();
    for (const dx of [-22, 0, 22]) line(dx, -120, dx, -2, '#4e3018', 3);
    circ(30, -54, 5, '#ffcf5a');
    if (o.bar > 0) { X.save(); X.globalAlpha *= Math.min(1, o.bar * 2); for (const [yy, a] of [[-70, -.12], [-36, .1]]) { X.save(); X.translate(0, yy - (1 - E.o3(o.bar)) * 60); X.rotate(a); rr(-64, -8, 128, 16, 7, '#9a6a3c', '#4e3018', 3); circ(-58, 0, 6, '#c08a52'); circ(58, 0, 6, '#c08a52'); X.restore(); } X.restore(); }
    X.restore();
  }
  stoneRoof(t, 1, 1);
  X.restore();
}

const HO = 'rgba(52,30,14,.62)';
function hShade(c, k) { return mixC(c, '#1c140c', k); }
function hTint(c, k) { return mixC(c, '#ffffff', k); }
function vgrad(y0, y1, c0, c1) { const g = X.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; }
function cshadow(w, a = .28, dy = 2) { X.save(); X.globalAlpha *= a; X.beginPath(); X.ellipse(0, dy, w, w * .1, 0, 0, TAU); X.fillStyle = '#1a2410'; X.fill(); X.globalAlpha *= .6; X.beginPath(); X.ellipse(0, dy, w * .7, w * .06, 0, 0, TAU); X.fill(); X.restore(); }
function pathPts(p, ox = 0, oy = 0) { X.beginPath(); p.forEach(([a, b], i) => i ? X.lineTo(a + ox, b + oy) : X.moveTo(a + ox, b + oy)); X.closePath(); }
function stone(x, y, w, h, sd, c, dk = 0) {
  const r = rng(sd), base = hShade(c || ['#aca69c', '#9e9d98', '#b6ac9d', '#979a9c'][sd % 4], dk), p = [];
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, k = .92 + r() * .1, cx = Math.cos(a), cy = Math.sin(a); p.push([Math.sign(cx) * Math.pow(Math.abs(cx), .5) * w / 2 * k, Math.sign(cy) * Math.pow(Math.abs(cy), .5) * h / 2 * k]); }
  X.save(); X.translate(x, y);
  pathPts(p, 2, 5); X.fillStyle = hShade(base, .45); X.fill();
  pathPts(p); X.fillStyle = vgrad(-h / 2, h / 2, hTint(base, .22), hShade(base, .14)); X.fill(); X.lineWidth = 2.5; X.strokeStyle = HO; X.stroke();
  X.globalAlpha *= .32; X.beginPath(); X.ellipse(-w * .16, -h * .2, w * .2, h * .12, -.25, 0, TAU); X.fillStyle = '#ffffff'; X.fill();
  X.globalAlpha *= .6; circ(w * .18 * (r() - .3), h * .15, 2.5, '#3a3530');
  X.restore();
}
function acorn(x, y, s, t, o = {}) {
  const lit = o.lit ?? 0;
  X.save(); X.translate(x, y); X.scale(s, s); X.rotate(o.rot || 0);
  cshadow(74, .3);
  X.beginPath(); X.moveTo(-62, -72); X.bezierCurveTo(-68, -24, -34, 4, 0, 4); X.bezierCurveTo(34, 4, 68, -24, 62, -72); X.closePath();
  const g = X.createLinearGradient(-62, -72, 50, 4); g.addColorStop(0, '#eaa868'); g.addColorStop(.5, '#cc7f3e'); g.addColorStop(1, '#8c4b1e'); X.fillStyle = g; X.fill();
  X.save(); X.clip(); X.beginPath(); X.ellipse(44, -28, 44, 70, -.15, 0, TAU); X.fillStyle = 'rgba(80,32,6,.22)'; X.fill(); X.beginPath(); X.ellipse(-36, -50, 11, 22, .3, 0, TAU); X.fillStyle = 'rgba(255,240,214,.3)'; X.fill(); X.restore();
  X.beginPath(); X.moveTo(-62, -72); X.bezierCurveTo(-68, -24, -34, 4, 0, 4); X.bezierCurveTo(34, 4, 68, -24, 62, -72); X.closePath(); X.lineWidth = 4; X.strokeStyle = HO; X.stroke();
  if (!o.plain) {
    X.beginPath(); X.moveTo(-36, 0); X.lineTo(-36, -30); X.arc(-18, -30, 18, Math.PI, 0); X.lineTo(0, 0); X.closePath(); X.fillStyle = '#3a200c'; X.fill(); X.lineWidth = 6; X.strokeStyle = '#6a3a18'; X.stroke();
    circ(-6, -18, 3, '#ffcf5a');
    rr(-44, -4, 52, 9, 4, '#8f8a80', HO, 2);
    circ(28, -40, 16, '#6a3a18', HO, 3); circ(28, -40, 11, mixC('#ffcf7a', '#fff0b8', lit));
    line(17, -40, 39, -40, '#6a3a18', 3); line(28, -51, 28, -29, '#6a3a18', 3);
    if (lit > 0) glow(28, -40, 46, 46, '#ffc45a', .55 * lit);
  }
  X.beginPath(); X.moveTo(-76, -70); X.bezierCurveTo(-80, -120, -42, -136, 0, -136); X.bezierCurveTo(42, -136, 80, -120, 76, -70); X.quadraticCurveTo(0, -56, -76, -70); X.closePath();
  X.fillStyle = vgrad(-136, -60, '#8e6442', '#5a391f'); X.fill();
  X.save(); X.clip();
  for (let j = 0; j < 6; j++) for (let i = -6; i <= 6; i++) { const sx = i * 15 + (j % 2) * 7.5, sy = -128 + j * 12, d = clamp((sx / 80 + 1) / 2) * .25; X.beginPath(); X.ellipse(sx, sy, 9, 7.5, 0, 0, Math.PI); X.fillStyle = hShade(j % 2 ? '#a77c55' : '#9a6f4a', d); X.fill(); X.lineWidth = 2; X.strokeStyle = 'rgba(40,22,8,.45)'; X.stroke(); }
  X.globalAlpha *= .25; X.beginPath(); X.ellipse(-30, -118, 34, 9, -.2, 0, TAU); X.fillStyle = '#fff'; X.fill();
  X.restore();
  X.beginPath(); X.moveTo(-76, -70); X.bezierCurveTo(-80, -120, -42, -136, 0, -136); X.bezierCurveTo(42, -136, 80, -120, 76, -70); X.quadraticCurveTo(0, -56, -76, -70); X.closePath(); X.lineWidth = 4; X.strokeStyle = HO; X.stroke();
  X.beginPath(); X.moveTo(-76, -70); X.quadraticCurveTo(0, -56, 76, -70); X.lineWidth = 7; X.strokeStyle = '#4a2c14'; X.stroke();
  X.lineCap = 'round'; X.beginPath(); X.moveTo(0, -134); X.quadraticCurveTo(2, -150, 12, -160); X.lineWidth = 11; X.strokeStyle = '#4e321c'; X.stroke();
  X.save(); X.translate(20, -156); X.rotate(-.5); X.beginPath(); X.ellipse(12, 0, 16, 7, 0, 0, TAU); X.fillStyle = '#7fbf4a'; X.fill(); X.lineWidth = 2.5; X.strokeStyle = '#3f6e25'; X.stroke(); line(-2, 0, 24, 0, '#4f8a30', 2); X.restore();
  X.restore();
}
const GB = (() => { const r = rng(41), a = []; for (let row = 0; row < 8; row++) { const yb = -row * 34, hw = 172 * (1 - Math.pow(row / 8, 1.8)) + 18, n = Math.max(2, Math.round(hw * 2 / 46)), cw = hw * 2 / n; for (let i = 0; i < n; i++) a.push({ x: -hw + (i + .5) * cw, y: yb, w: cw * 1.14, h: 58, row, r: r(), a: (r() - .5) * .06 }); } return a; })();
function thatch(w, h, sh) {
  const c0 = hShade('#a2dc66', sh), c1 = hShade('#5a9634', sh), ln = hShade('#3d7022', sh);
  X.beginPath(); X.moveTo(-w / 2, -h + w * .35); X.quadraticCurveTo(-w / 2, -h, 0, -h); X.quadraticCurveTo(w / 2, -h, w / 2, -h + w * .35); X.lineTo(w / 2, -8); X.quadraticCurveTo(w * .46, 7, 0, 8); X.quadraticCurveTo(-w * .46, 7, -w / 2, -8); X.closePath();
  X.fillStyle = vgrad(-h, 8, c1, c0); X.fill(); X.lineWidth = 3; X.strokeStyle = ln; X.stroke();
  X.save(); X.globalAlpha *= .5; X.lineWidth = 2.5; X.strokeStyle = ln; X.lineCap = 'round';
  for (let k = -2; k <= 2; k++) { X.beginPath(); X.moveTo(k * w * .14, -h * .62); X.lineTo(k * w * .19, 2); X.stroke(); }
  X.globalAlpha = .55; X.strokeStyle = '#eaffc4'; X.lineWidth = 2; for (const k of [-1, 1]) { X.beginPath(); X.moveTo(k * w * .26, -14); X.lineTo(k * w * .29, 0); X.stroke(); }
  X.restore();
}
function grassHouse(x, y, s, t, o = {}) {
  const build = o.build ?? 1, blow = o.blow || 0, wob = o.wobble || 0;
  X.save(); X.translate(x, y); X.scale(s, s);
  X.save(); X.globalAlpha *= clamp(build * 3) * (1 - pr(blow, .3, .9) * .7); cshadow(190, .3); X.restore();
  X.rotate(Math.sin(t * 9) * .02 * wob);
  const nb = GB.length;
  GB.forEach((b, i) => {
    const appear = clamp(build * nb * 1.08 - i), lk = clamp(blow * 1.6 - (1 - b.row / 7) * .6 - b.r * .25);
    if (appear <= 0) return;
    X.save();
    const fx = lk * (900 + b.r * 600), fy = -lk * (260 + b.r * 300) + lk * lk * 120;
    X.translate(b.x + fx, b.y + fy - (1 - E.back(appear)) * 60); X.rotate(b.a + lk * (4 + b.r * 6) + Math.sin(t * 7 + i) * .04 * wob);
    X.globalAlpha *= Math.min(1, appear * 2) * (1 - pr(lk, .7, 1));
    thatch(b.w, b.h, .3 * Math.pow(clamp((b.x / 176 + 1) / 2), 1.4) + b.r * .05);
    X.restore();
  });
  const dk = pr(build, .55, .75) * (1 - pr(blow, 0, .18));
  if (dk > 0) {
    X.save(); X.globalAlpha *= dk;
    X.beginPath(); X.moveTo(-32, 4); X.lineTo(-32, -46); X.arc(0, -46, 32, Math.PI, 0); X.lineTo(32, 4); X.closePath(); X.fillStyle = vgrad(-78, 4, '#1e160a', '#3a2c14'); X.fill();
    X.lineWidth = 11; X.strokeStyle = '#d9c26c'; X.stroke(); X.setLineDash([7, 6]); X.lineWidth = 4; X.strokeStyle = '#a88c3c'; X.stroke(); X.setLineDash([]);
    circ(74, -112, 19, '#d9c26c', HO, 3); circ(74, -112, 12, '#2a200e'); line(62, -112, 86, -112, '#a88c3c', 3); line(74, -124, 74, -100, '#a88c3c', 3);
    X.restore();
  }
  const tk = pr(build, .9, 1), tl = clamp(blow * 1.6 - .05);
  if (tk > 0 && tl < 1) {
    X.save(); X.translate(tl * 1100, -282 - tl * 420 + tl * tl * 200 - (1 - E.back(tk)) * 50); X.rotate(tl * 7 + Math.sin(t * 5) * .03 * (1 + wob));
    X.globalAlpha *= Math.min(1, tk * 2) * (1 - pr(tl, .7, 1));
    for (let k = -4; k <= 4; k++) { X.save(); X.rotate(k * .16); X.beginPath(); X.ellipse(0, -34, 8, 36, 0, 0, TAU); X.fillStyle = k % 2 ? '#8fcf5a' : '#6fb446'; X.fill(); X.lineWidth = 2.5; X.strokeStyle = '#3d7022'; X.stroke(); X.restore(); }
    rr(-15, -14, 30, 12, 5, '#e2483a', '#8a2018', 2.5);
    X.restore();
  }
  X.restore();
}
function logBar(L, H, sd, wood) {
  const r = rng(sd);
  rr(-L, -H / 2, L * 2, H, H / 2, vgrad(-H / 2, H / 2, wood('#b9824b'), wood('#6c4222')), HO, 3);
  X.save(); X.globalAlpha *= .35; X.strokeStyle = '#3a2210'; X.lineWidth = 2.5; X.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const bx = -L + 30 + r() * (L * 2 - 60), by = (r() - .5) * H * .5; X.beginPath(); X.moveTo(bx, by); X.lineTo(bx + 18 + r() * 22, by + (r() - .5) * 3); X.stroke(); }
  X.globalAlpha = .28; line(-L + 16, -H / 2 + 6, L - 16, -H / 2 + 6, '#fff2dc', 3);
  X.restore();
  for (const sx of [-1, 1]) { circ(sx * L, 0, H / 2, wood('#e2b37a'), HO, 3); circ(sx * L, 0, H / 2 - 6, null, wood('#b4804a'), 2); circ(sx * L, 0, 3, wood('#9a6634')); }
}
function stickHouse(x, y, s, t, o = {}) {
  const build = o.build ?? 1, soak = o.soak || 0, splat = o.splat || 0;
  X.save(); X.translate(x, y); X.scale(s, s);
  X.save(); X.globalAlpha *= clamp(build * 3); cshadow(210 * (1 + splat * .3), .3); X.restore();
  const wood = (c, k = 0) => hShade(mixC(c, '#4a3524', soak * .6), k);
  const wallK = clamp(build * 1.6), roofK = clamp(build * 2.2 - 1.2);
  X.save(); X.scale(1 + splat * .25, 1 - splat * .55);
  const NL = 5, LH = 32;
  for (let i = 0; i < NL; i++) {
    const k = clamp(wallK * NL - i); if (k <= 0) continue;
    const droop = soak * Math.sin(i * 1.7) * .04 + splat * (i % 2 ? .22 : -.22);
    X.save(); X.translate(i % 2 ? 8 : -8, -i * (LH - 3) - LH / 2 - (1 - E.back(k)) * 220); X.rotate(droop); X.globalAlpha *= Math.min(1, k * 3);
    logBar(152, LH, 60 + i, wood); X.restore();
  }
  if (wallK > .55) {
    X.save(); X.globalAlpha *= pr(wallK, .55, .8) * (1 - splat);
    X.beginPath(); X.moveTo(-34, 0); X.lineTo(-34, -70); X.arc(0, -70, 34, Math.PI, 0); X.lineTo(34, 0); X.closePath();
    X.fillStyle = vgrad(-104, 0, wood('#9a6236'), wood('#6a3f1e')); X.fill(); X.lineWidth = 8; X.strokeStyle = wood('#4a2a12'); X.stroke();
    X.save(); X.clip(); for (const dx of [-12, 12]) line(dx, -110, dx, 0, wood('#4a2a12'), 3, .6); X.restore();
    line(-30, -78, 30, -78, wood('#3a2210'), 5, .7); line(-30, -26, 30, -26, wood('#3a2210'), 5, .7);
    circ(20, -46, 5.5, '#e3b04a', '#8a5a12', 2);
    rr(76, -112, 58, 50, 6, wood('#2c3a4a', .1), wood('#4a2a12'), 7); line(105, -112, 105, -62, wood('#4a2a12'), 5); line(76, -87, 134, -87, wood('#4a2a12'), 5);
    rr(70, -64, 70, 12, 5, wood('#8a5a2e'), HO, 2.5);
    X.restore();
  }
  if (roofK > 0) {
    X.save(); X.translate(0, -(1 - E.back(roofK)) * 160 + splat * 120); X.rotate(splat * .3); X.globalAlpha *= Math.min(1, roofK * 3);
    const sag = soak * .1;
    rr(78, -262, 34, 84, 6, wood('#7a4a26'), HO, 3); rr(72, -270, 46, 14, 5, wood('#5a3519'), HO, 2.5);
    X.beginPath(); X.moveTo(-150, -146); X.lineTo(0, -272); X.lineTo(150, -146); X.closePath(); X.fillStyle = vgrad(-272, -146, wood('#8a5530'), wood('#a96d3e')); X.fill();
    X.save(); X.clip(); for (let u = -150; u <= 150; u += 26) line(u, -280, u, -140, wood('#4a2a12'), 2.5, .5); X.restore();
    X.beginPath(); X.moveTo(-150, -146); X.lineTo(0, -272); X.lineTo(150, -146); X.closePath(); X.lineWidth = 3; X.strokeStyle = HO; X.stroke();
    circ(0, -196, 17, wood('#4a2a12'), HO, 3); circ(0, -196, 11, mixC('#2a2030', '#ffcf6a', .15));
    const L = 262, ang = Math.atan2(164, 206);
    for (const sx of [-1, 1]) {
      X.save(); X.translate(0, -294); X.scale(sx, 1); X.rotate(ang + sag);
      rr(-8, -19, L + 14, 38, 12, vgrad(-19, 19, wood('#a86c3a'), wood('#5c381a')), HO, 3.5);
      for (let u = 30; u < L; u += 34) line(u, -17, u, 17, wood('#3a2210'), 2.5, .45);
      line(8, -12, L - 6, -12, '#fff0d8', 3, .25);
      X.restore();
    }
    circ(0, -294, 21, wood('#e2b37a'), HO, 3); circ(0, -294, 14, null, wood('#b4804a'), 2); circ(0, -294, 3.5, wood('#9a6634'));
    X.restore();
  }
  X.restore();
  X.restore();
}
const SB = (() => { const r = rng(73), a = []; for (let row = 0; row < 6; row++) { const yy = -row * 42 - 21, rw = Math.sqrt(Math.max(0, 1 - Math.pow((row * 42 + 21) / 290, 2))) * 262, n = Math.max(3, Math.round(rw * 2 / 64)); for (let i = 0; i < n; i++) { const x = -rw + (i + .5 + (row % 2) * .5) * (rw * 2 / (n + (row % 2) * .5)); if (Math.abs(x) > rw - 10) continue; if (row < 3 && Math.abs(x + 10) < 74) continue; a.push({ x, y: yy, w: rw * 2 / n * .97, h: 40 + r() * 5, sd: Math.floor(r() * 99), row }); } } return a; })();
const SCOL = ['#aca69c', '#9e9d98', '#b6ac9d', '#979a9c'];
function stoneRoof(t, lit, wet) {
  const wc = c => wet ? mixC(c, '#5c6676', wet * .5) : c;
  if (lit > 0) for (let i = 0; i < 4; i++) { const ph = (t * .32 + i / 4) % 1; circ(150 + Math.sin(ph * 6 + i) * 16, -410 - ph * 150, 14 + ph * 26, 'rgba(236,236,244,1)', null, 0, .4 * (1 - ph) * lit); }
  rr(124, -398, 52, 110, 8, vgrad(-398, -288, wc('#b1aba0'), wc('#7e7a74')), HO, 3); rr(116, -408, 68, 18, 6, wc('#8f8a82'), HO, 3);
  const roofP = () => { X.beginPath(); X.moveTo(-308, -214); X.bezierCurveTo(-302, -330, -152, -354, 0, -354); X.bezierCurveTo(152, -354, 302, -330, 308, -214); X.quadraticCurveTo(0, -194, -308, -214); X.closePath(); };
  const bk = c => mixC(c, '#3d2818', wet * .5);
  roofP(); X.fillStyle = vgrad(-354, -200, bk('#8a542c'), bk('#5c3418')); X.fill();
  X.save(); X.clip();
  for (let j = 0; j < 7; j++) {
    const yr = -206 - j * 24;
    for (let xs = -330 + (j % 2) * 18; xs <= 330; xs += 36) {
      const d = .26 * Math.pow(clamp((xs / 300 + 1) / 2), 1.3);
      X.beginPath(); X.moveTo(xs - 18, yr - 30); X.lineTo(xs - 18, yr - 6); X.quadraticCurveTo(xs - 18, yr + 10, xs, yr + 10); X.quadraticCurveTo(xs + 18, yr + 10, xs + 18, yr - 6); X.lineTo(xs + 18, yr - 30); X.closePath();
      X.fillStyle = vgrad(yr - 30, yr + 10, hShade(bk('#7a4824'), d + .1), hShade(bk('#b77a44'), d)); X.fill(); X.lineWidth = 2.5; X.strokeStyle = 'rgba(40,20,6,.55)'; X.stroke();
    }
  }
  X.globalAlpha *= .13; X.beginPath(); X.ellipse(-110, -318, 120, 24, -.14, 0, TAU); X.fillStyle = '#ffffff'; X.fill();
  X.restore();
  X.beginPath(); X.moveTo(-308, -214); X.quadraticCurveTo(0, -194, 308, -214); X.lineTo(302, -200); X.quadraticCurveTo(0, -178, -302, -200); X.closePath(); X.fillStyle = bk('#4a2a12'); X.fill(); X.lineWidth = 3; X.strokeStyle = HO; X.stroke();
  roofP(); X.lineWidth = 5; X.strokeStyle = HO; X.stroke();
  rr(-9, -378, 18, 28, 7, bk('#5a3a22'), HO, 2.5);
}
function stoneHouse(x, y, s, t, o = {}) {
  const build = o.build ?? 1, roof = o.roof ?? 1, lit = o.lit || 0, clay = o.clay ?? 1, wet = o.wet || 0;
  X.save(); X.translate(x, y); X.scale(s, s);
  X.save(); X.globalAlpha *= clamp(build * 4); cshadow(330, .32); X.restore();
  const wc = c => wet ? mixC(c, '#5c6676', wet * .5) : c;
  if (clay > 0) { X.save(); X.globalAlpha *= clay; X.beginPath(); X.ellipse(0, 0, 270, 270 * clamp(build * 1.15), 0, Math.PI, TAU); X.closePath(); X.fillStyle = vgrad(-270, 0, wc('#c4956a'), wc('#8c6340')); X.fill(); X.lineWidth = 4; X.strokeStyle = HO; X.stroke(); X.restore(); }
  const n = SB.length;
  SB.forEach((b, i) => {
    const k = clamp(build * n * 1.05 - i); if (k <= 0) return;
    X.save(); X.translate(0, -(1 - E.back(k)) * 140); stone(b.x, b.y, b.w, b.h, b.sd, wc(SCOL[b.sd % 4]), .22 * Math.pow(clamp((b.x / 262 + 1) / 2), 1.4)); X.restore();
  });
  if (build > .3) {
    const dk = pr(build, .3, .5);
    X.save(); X.globalAlpha *= dk;
    for (let j = 0; j <= 7; j++) { const a = Math.PI + j / 7 * Math.PI; X.save(); X.translate(-10 + Math.cos(a) * 70, -4 + Math.sin(a) * 100); X.rotate(a + Math.PI / 2); stone(0, 0, 40, 30, 11 + j, wc(j === 0 || j === 7 ? '#9e9d98' : SCOL[(j + 1) % 4]), .05); X.restore(); }
    X.beginPath(); X.ellipse(-10, -2, 52, 80, 0, Math.PI, TAU); X.lineTo(42, 0); X.lineTo(-62, 0); X.closePath();
    X.fillStyle = vgrad(-82, 0, '#8a5a32', '#5e3a1e'); X.fill(); X.lineWidth = 5; X.strokeStyle = '#3a2210'; X.stroke();
    X.save(); X.clip(); for (const dx of [-36, -10, 16]) line(dx, -90, dx, 0, '#3a2414', 3, .7); line(-64, -58, 44, -58, '#2a1a0c', 6, .8); line(-64, -22, 44, -22, '#2a1a0c', 6, .8); X.restore();
    circ(22, -38, 6, '#e3b04a', '#8a5a12', 2);
    rr(-80, -6, 140, 14, 7, wc('#8f8a82'), HO, 2.5);
    X.restore();
  }
  if (build > .55) {
    const wk = pr(build, .55, .7);
    X.save(); X.globalAlpha *= wk;
    circ(130, -120, 46, wc('#8f8b84'), HO, 3); circ(130, -120, 36, '#5a3519', HO, 2.5);
    const gl = X.createRadialGradient(124, -128, 4, 130, -120, 30); gl.addColorStop(0, mixC('#3a4256', '#fff0b0', lit)); gl.addColorStop(1, mixC('#232a3a', '#ffb84a', lit));
    circ(130, -120, 29, gl);
    if (lit > 0) { glow(130, -120, 130, 130, '#ffc45a', .6 * lit); if (o.faces) o.faces(130, -120); }
    line(101, -120, 159, -120, '#5a3519', 5); line(130, -149, 130, -91, '#5a3519', 5);
    rr(82, -76, 96, 14, 6, wc('#8f8a82'), HO, 2.5);
    for (const [fx, fc] of [[100, '#ff6b7a'], [124, '#ffd23a'], [150, '#ff9ad0']]) { line(fx, -78, fx, -92, '#4f8a30', 3); circ(fx, -95, 6, fc, HO, 1.5); }
    X.restore();
  }
  if (roof > .5) { X.save(); X.globalAlpha *= pr(roof, .5, 1) * .45; X.beginPath(); X.ellipse(0, 0, 270, 270, 0, Math.PI, TAU); X.closePath(); X.clip(); X.fillStyle = vgrad(-262, -170, 'rgba(30,16,6,1)', 'rgba(30,16,6,0)'); X.fillRect(-280, -262, 560, 92); X.restore(); }
  if (roof > 0) {
    X.save(); X.translate(0, -(1 - E.back(roof)) * 260); X.globalAlpha *= Math.min(1, roof * 3);
    stoneRoof(t, lit, wet);
    X.restore();
  }
  X.restore();
}
const WS = (() => { const r = rng(91), a = []; for (let i = 0; i < 40; i++) a.push([r(), r() * 1000 - 50, .5 + r(), r()]); return a; })();
function windFX(t, k, leaves = true) {
  if (k <= 0) return;
  X.save(); X.lineCap = 'round';
  for (const [ph, y, sp, c] of WS) {
    const p = (t * .9 * sp + ph) % 1, x = -300 + p * (SW + 600), yy = y + Math.sin(t * 2 + ph * 9) * 30;
    X.globalAlpha = k * .55 * Math.sin(p * Math.PI);
    X.strokeStyle = '#ffffff'; X.lineWidth = 3 + c * 3;
    X.beginPath(); X.moveTo(x, yy); X.quadraticCurveTo(x + 90, yy - 18 * Math.sin(t * 3 + c * 7), x + 220 * sp, yy); X.stroke();
  }
  X.restore();
  if (leaves) for (let i = 0; i < 14; i++) {
    const r = rng(i + 50), p = (t * (.45 + r() * .4) + r()) % 1, x = -100 + p * (SW + 200), y = 200 + r() * 650 + Math.sin(t * 4 + i) * 50;
    X.save(); X.globalAlpha *= k * Math.sin(p * Math.PI); X.translate(x, y); X.rotate(t * 6 + i); X.beginPath(); X.ellipse(0, 0, 14, 7, 0, 0, TAU); X.fillStyle = i % 3 ? '#6ab34e' : '#e0a33c'; X.fill(); X.restore();
  }
}
function rainFX(t, k, ang = .18) {
  if (k <= 0) return;
  X.save(); X.lineCap = 'round'; X.strokeStyle = '#d4e6ff';
  const n = Math.floor(260 * k);
  for (let i = 0; i < n; i++) {
    const r = rng(i * 7 + 3), sp = 1.6 + r(), p = (t * sp + r()) % 1, x = r() * (SW + 500) - 250 - p * 300 * ang * 3, y = -100 + p * 1300, L = 30 + r() * 30;
    X.globalAlpha = (.25 + .4 * r()) * Math.min(1, k * 1.5); X.lineWidth = 2 + r() * 1.6;
    X.beginPath(); X.moveTo(x, y); X.lineTo(x - L * ang, y + L); X.stroke();
  }
  X.restore();
  X.save(); X.globalAlpha *= k * .5; X.fillStyle = 'rgba(210,228,255,.7)';
  for (let i = 0; i < 30; i++) { const r = rng(i * 13 + 1), p = (t * 3 + r()) % 1, x = r() * SW, y = 870 + r() * 200; X.beginPath(); X.ellipse(x, y, 4 + p * 16, (4 + p * 16) * .3, 0, 0, TAU); X.globalAlpha = k * .6 * (1 - p); X.fill(); }
  X.restore();
}
function sparkle(x, y, s, a, c = '#fff6c8') { if (a <= 0) return; X.save(); X.globalAlpha *= a; X.translate(x, y); X.scale(s, s); X.fillStyle = c; X.beginPath(); X.moveTo(0, -20); X.quadraticCurveTo(2, -2, 20, 0); X.quadraticCurveTo(2, 2, 0, 20); X.quadraticCurveTo(-2, 2, -20, 0); X.quadraticCurveTo(-2, -2, 0, -20); X.fill(); X.restore(); }
function sparkles(x, y, t, t0, r = 140, n = 6, c) { for (let i = 0; i < n; i++) { const a = i / n * TAU + .4, k = pr(t, t0 + i * .05, t0 + i * .05 + .5); sparkle(x + Math.cos(a) * r * (.5 + k * .5), y + Math.sin(a) * r * .7 * (.5 + k * .5), .7 + .5 * Math.sin(k * Math.PI), Math.sin(k * Math.PI), c); } }
function pop(t, t0, d = .35) { return E.back(pr(t, t0, t0 + d)); }
function bubble(x, y, w, h, a, fn) {
  if (a <= 0) return;
  X.save(); X.globalAlpha *= Math.min(1, a); X.translate(x, y); X.scale(a, a);
  circ(-w * .42, h * .62, 12, '#ffffff'); circ(-w * .5, h * .78, 7, '#ffffff');
  X.fillStyle = '#ffffff'; X.beginPath();
  for (let i = 0; i < 9; i++) { const an = i / 9 * TAU, px = Math.cos(an) * w * .42, py = Math.sin(an) * h * .38; X.moveTo(px + h * .3, py); X.arc(px, py, h * .3, 0, TAU); }
  X.fill(); X.beginPath(); X.ellipse(0, 0, w * .44, h * .4, 0, 0, TAU); X.fill();
  if (fn) fn();
  X.restore();
}

function label(str, x, y, s, c, a = 1, o = {}) {
  if (a <= 0) return;
  gl(str, Object.assign({ f: 'fr7', s, x, y, c, a, stroke: s * .22, sc: o.sc || '#2a1a2e', sx: o.sx, sy: o.sy, rot: o.rot }, o));
}
const KEYC = { momo: '#ffd23a', storm: '#ff6b5c', grass: '#8fdc5a', sticks: '#e0a35a', stick: '#e0a35a', stone: '#b9c6d6', stones: '#b9c6d6', clay: '#e3a070', bark: '#d39a62', bo: '#8fa4ff', pip: '#ffb347', together: '#ffd23a', splat: '#c48a5a', bonk: '#ffd23a', crack: '#fff3a0', round: '#ffd23a', low: '#ffd23a', three: '#ff8a5c', ten: '#ffd23a', twice: '#ffd23a', house: '#ffe8a8', alone: '#a9b8d8' };
const SPKNAME = { M: ['Momo', '#e8473a'], T: ['Grandpa Shell', '#5e8d3f'], B: ['Bo', '#2d3f9e'], P: ['Pip', '#e08a2a'], R: ['Mrs. Hop', '#c77a92'], C: ['Rocco', '#3b4170'] };
function caption(k, t, a = 1) {
  const L = VO[k]; if (!L || a <= 0) return;
  const f = 'fr6', s = 50, sp = tw(' ', f, s), maxW = 1500;
  const ws = L.words.map(w => ({ w, str: w.w, wd: tw(w.w, f, s) }));
  const lines = [[]]; let cur = 0;
  for (const q of ws) { if (cur + q.wd > maxW && lines[lines.length - 1].length) { lines.push([]); cur = 0; } lines[lines.length - 1].push(q); cur += q.wd + sp; }
  const y0 = 1000 - (lines.length - 1) * s * 1.2;
  X.save(); X.globalAlpha *= a;
  if (SPKNAME[L.spk]) { const [nm, c] = SPKNAME[L.spk], w = tw(nm, 'fr7', 30) + 40; rr(960 - w / 2, y0 - 82, w, 46, 23, c); gl(nm, { f: 'fr7', s: 30, x: 960, y: y0 - 59, c: '#ffffff' }); }
  lines.forEach((ln, li) => {
    const tot = ln.reduce((q, w) => q + w.wd, 0) + sp * (ln.length - 1);
    let x = 960 - tot / 2; const yy = y0 + li * s * 1.2;
    for (const q of ln) {
      const ts = q.w.start - .08, e = E.back(pr(t, ts, ts + .28));
      if (t >= ts) {
        const key = q.str.toLowerCase().replace(/[^a-z]/g, ''), c = KEYC[key] || '#fffaf0';
        gl(q.str, { f, s, x: x + q.wd / 2, y: yy + (1 - Math.min(1, e)) * 14, c, a: Math.min(1, pr(t, ts, ts + .12) * 1.2), sx: .8 + .2 * e, sy: .8 + .2 * e, stroke: 9, sc: '#231a2a' });
      }
      x += q.wd + sp;
    }
  });
  X.restore();
}
function capA(k, t, endT) { const e = endT ?? (VO[k + 1] ? Math.min(LS(k + 1) - .05, LE(k) + 1.2) : LE(k) + 1.2); return Math.min(E.o3(pr(t, LS(k) - .15, LS(k) + .05)), 1 - E.i3(pr(t, e - .25, e))); }
function caps(t) { for (let k = 0; k < VO.length; k++) { if (t < LS(k) - .2) break; const a = capA(k, t); if (a > 0) caption(k, t, a); } }

const ICON = {
  acorn: (x, y, s) => acorn(x, y + 30 * s, s * .45, 0, { plain: true }),
  grass: (x, y, s) => { X.save(); X.translate(x, y + 26 * s); X.scale(s, s); for (let k = -3; k <= 3; k++) { X.save(); X.rotate(k * .16); X.beginPath(); X.ellipse(0, -30, 7, 32, 0, 0, TAU); X.fillStyle = k % 2 ? '#8fcf5a' : '#73b84a'; X.fill(); X.restore(); } X.restore(); },
  sticks: (x, y, s) => { X.save(); X.translate(x, y); X.scale(s, s); for (const [a, c] of [[-.5, '#9a6a3c'], [0, '#86592f'], [.5, '#a8743f']]) { X.save(); X.rotate(a); rr(-6, -36, 12, 72, 5, c); X.restore(); } X.restore(); },
  stone: (x, y, s) => { X.save(); X.translate(x, y); X.scale(s, s); stone(-14, 12, 40, 28, 1); stone(16, 14, 36, 26, 2); stone(0, -12, 42, 30, 3); X.restore(); },
};
function tracker(t, st, a = 1, o = {}) {
  if (a <= 0) return;
  X.save(); X.globalAlpha *= a; X.translate(o.x ?? 40, o.y ?? 34);
  rr(0, 0, 404, 104, 28, 'rgba(255,250,240,.92)', '#2a1a2e', 5);
  ['acorn', 'grass', 'sticks', 'stone'].forEach((k, i) => {
    const cx = 56 + i * 98, cy = 52, s = st[i] || '';
    if (o.hi === i) circ(cx, cy, 44, 'rgba(255,210,58,.45)');
    circ(cx, cy, 38, s === 'x' ? '#f3d6d2' : s === 'v' ? '#d9f2cf' : '#f1ece2');
    X.save(); X.globalAlpha *= s === '?' ? .35 : 1; ICON[k](cx, cy, .9); X.restore();
    if (s === '?') gl('?', { f: 'fr7', s: 46, x: cx, y: cy, c: '#2a1a2e' });
    if (s === 'x') { const k2 = o.xk && o.xk[i] != null ? o.xk[i] : 1; X.save(); X.globalAlpha *= Math.min(1, k2 * 2); X.translate(cx, cy); X.scale(.5 + .5 * E.back(k2), .5 + .5 * E.back(k2)); line(-24, -24, 24, 24, '#e2483a', 10); line(24, -24, -24, 24, '#e2483a', 10); X.restore(); }
    if (s === 'v') { const k2 = o.vk && o.vk[i] != null ? o.vk[i] : 1; X.save(); X.globalAlpha *= Math.min(1, k2 * 2); X.translate(cx + 22, cy + 20); X.scale(E.back(k2), E.back(k2)); circ(0, 0, 18, '#46b04a'); X.strokeStyle = '#fff'; X.lineWidth = 6; X.lineCap = 'round'; X.beginPath(); X.moveTo(-8, 0); X.lineTo(-2, 7); X.lineTo(9, -7); X.stroke(); X.restore(); }
  });
  X.restore();
}
function badge(t, txt, a = 1, o = {}) {
  if (a <= 0) return;
  const hot = o.hot || 0, w = tw(txt, 'fr7', 34) + 130;
  X.save(); X.globalAlpha *= a; X.translate(SW - 40 - w, 40 + (o.dy || 0));
  const sh = hot ? Math.sin(t * 30) * 3 * hot : 0; X.translate(sh, 0);
  rr(0, 0, w, 84, 42, mixC('#2c3550', '#c8322a', hot), '#ffffff', 5);
  X.save(); X.translate(56, 40); puff(0, 0, .2, '#dfe6f2'); bolt(-6, 4, 34, 1); X.restore();
  gl(txt, { f: 'fr7', s: 34, x: 100 + (w - 130) / 2, y: 42, c: '#ffffff' });
  X.restore();
}
function dayCard(t, t0, n, item, a = 1) {
  if (a <= 0) return;
  const k = pr(t, t0, t0 + .5);
  X.save(); X.globalAlpha *= a;
  const C = ['#ffcf4a', '#7fc8f8', '#ff9a6b'][n - 1];
  bg(C);
  X.save(); X.translate(960, 540); X.rotate(t * .1); X.globalAlpha *= .18; X.fillStyle = '#ffffff'; for (let i = 0; i < 16; i++) { X.rotate(TAU / 16); X.beginPath(); X.moveTo(0, 0); X.lineTo(-90, 1400); X.lineTo(90, 1400); X.fill(); } X.restore();
  const e = pop(t, t0, .45);
  label('DAY ' + n, 960, 430, 220 * e, '#ffffff', Math.min(1, e), { sc: '#2a1a2e', rot: Math.sin(t * 3) * 2 });
  const e2 = pop(t, t0 + .35, .4);
  if (e2 > 0) { X.save(); X.translate(960, 690); X.scale(e2, e2); circ(0, 0, 92, '#ffffff', '#2a1a2e', 6); ICON[item](0, 0, 1.6); X.restore(); }
  const e3 = pop(t, t0 + .6, .4);
  label({ grass: 'GRASS?', sticks: 'STICKS?', stone: 'STONES!' }[item], 960, 850, 70 * e3, '#2a1a2e', Math.min(1, e3), { sc: '#ffffff', stroke: 12 });
  X.restore();
}
