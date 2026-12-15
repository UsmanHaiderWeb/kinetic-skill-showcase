'use strict';
const PW = 720, PH = 1280, SCR = { x: 12, y: 497, w: 700, h: 394 };
let PCAP, PHC, PHX, POUT, POX, PBASE, PDOCK, PKL, PKLB, PKE, PKEG, PTP, WALLS, TINY, TINYX, SPILL, SPX, PRES = 1;
const LUMC = new Map();
const WY = [20, 80, 140, 200, 260, 320, 380, 420, 450, 465];
const WALL_BN = [
  [[91, 76, 64], [92, 75, 61], [78, 60, 49]], [[107, 87, 74], [102, 84, 71], [84, 66, 53]], [[120, 100, 84], [115, 97, 78], [92, 73, 60]],
  [[137, 118, 99], [127, 108, 88], [102, 84, 68]], [[154, 133, 113], [141, 121, 101], [112, 93, 79]], [[170, 148, 126], [153, 133, 112], [119, 100, 81]],
  [[189, 166, 142], [167, 143, 123], [123, 104, 85]], [[209, 183, 158], [174, 151, 128], [125, 106, 87]], [[223, 197, 172], [180, 157, 134], [126, 107, 88]],
  [[230, 205, 181], [183, 159, 135], [127, 108, 89]]];
const WALL_MW = [
  [[49, 29, 10], [44, 23, 3], [32, 13, 0]], [[61, 38, 16], [56, 33, 11], [42, 21, 1]], [[76, 48, 23], [70, 42, 19], [49, 26, 6]],
  [[92, 61, 27], [82, 51, 22], [58, 33, 12]], [[108, 75, 34], [96, 65, 28], [65, 39, 16]], [[132, 94, 47], [108, 75, 33], [73, 45, 19]],
  [[149, 108, 56], [123, 86, 41], [77, 48, 22]], [[163, 122, 65], [131, 94, 47], [78, 48, 20]], [[182, 137, 77], [140, 100, 51], [77, 48, 21]],
  [[191, 146, 88], [146, 104, 54], [77, 47, 19]]];
const WALL_DW = [
  [[37, 18, 4], [33, 13, 0], [22, 7, 0]], [[51, 29, 9], [42, 21, 2], [27, 10, 0]], [[69, 42, 15], [60, 34, 7], [32, 13, 0]],
  [[87, 55, 19], [74, 43, 12], [42, 20, 1]], [[103, 66, 23], [89, 56, 18], [55, 29, 6]], [[118, 81, 32], [103, 67, 22], [59, 33, 8]],
  [[134, 95, 37], [113, 76, 27], [65, 37, 11]], [[146, 106, 44], [121, 81, 30], [64, 38, 10]], [[163, 120, 54], [126, 85, 31], [65, 37, 9]],
  [[171, 127, 57], [126, 86, 33], [62, 35, 9]]];
const LIDK = [[0, 469], [.6, 475], [.8, 476], [1.2, 469], [1.4, 466], [1.6, 472], [3, 474], [6, 476], [7, 478], [9, 479], [9.6, 482], [13, 484], [15, 486], [80, 486]];
const SCK = [[0, .945], [.6, .947], [.8, .955], [1.0, .98], [1.2, .995], [1.6, 1], [80, 1]];
function keyed(K, t) {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i], f = (t - a) / (b - a), s = f * f * (3 - 2 * f); return va + (vb - va) * s; }
  return K[K.length - 1][1];
}
function sampleY(tab, y, c) {
  if (y <= WY[0]) { const k = Math.max(.72, 1 - (WY[0] - y) / 420); return tab[0][c].map(v => v * k); }
  for (let i = 1; i < WY.length; i++) if (y <= WY[i]) { const f = (y - WY[i - 1]) / (WY[i] - WY[i - 1]); return tab[i - 1][c].map((v, q) => v + (tab[i][c][q] - v) * f); }
  const k = (1 + Math.min(y - WY[WY.length - 1], 60) / 700) * (c === 0 ? 1 : Math.max(.22, 1 - Math.max(0, y - 525) / 480));
  return tab[WY.length - 1][c].map(v => v * k);
}
function wallCanvas(tab, pw = 1) {
  const k = .5, x0 = -100, y0 = -100, w = 920, h = 1160, c = mk(Math.round(w * k), Math.round(h * k)), g = c.getContext('2d'), id = g.createImageData(c.width, c.height), Rn = rng(5);
  for (let j = 0; j < c.height; j++) {
    const y = y0 + j / k, C = sampleY(tab, y, 0), M = sampleY(tab, y, 1), Ed = sampleY(tab, y, 2);
    for (let i = 0; i < c.width; i++) {
      const x = x0 + i / k, d = Math.abs(x - 360);
      let r;
      if (d < 190) { const f = d / 190, s = f * f * (3 - 2 * f); r = C.map((v, q) => v + (M[q] - v) * s); }
      else { const f = Math.min(1.35, (d - 190) / 155); r = M.map((v, q) => Math.max(0, v + (Ed[q] - v) * f)); }
      if (pw !== 1) r = r.map(v => 255 * (1 - Math.pow(1 - clamp(v / 255), pw)));
      const n = (Rn() - .5) * 3, o = (j * c.width + i) * 4;
      id.data[o] = r[0] + n; id.data[o + 1] = r[1] + n; id.data[o + 2] = r[2] + n; id.data[o + 3] = 255;
    }
  }
  g.putImageData(id, 0, 0);
  c.ox = x0; c.oy = y0; c.lw = w; c.lh = h;
  return c;
}

function setupPhone(res) {
  PRES = res;
  const w = Math.round(PW * res), h = Math.round(PH * res);
  PHC = mk(w, h); PHX = PHC.getContext('2d'); POUT = mk(w, h); POX = POUT.getContext('2d');
  PBASE = mk(w, h); const g = PBASE.getContext('2d'); g.scale(res, res); drawLaptopBase(g);
  PDOCK = mk(w, h); const gd = PDOCK.getContext('2d'); gd.scale(res, res); drawDock(gd);
  PKL = mk(w, h); const kl = PKL.getContext('2d'); kl.scale(res, res);
  PKE = mk(w, h); const ke = PKE.getContext('2d'); ke.scale(res, res);
  drawKeyboard(kl, ke);
  PKLB = mk(w, h); const kb = PKLB.getContext('2d'); kb.drawImage(PKL, 0, 0); kb.globalCompositeOperation = 'source-in'; kb.fillStyle = '#b9c8ff'; kb.fillRect(0, 0, w, h);
  PKEG = mk(w, h); const kg = PKEG.getContext('2d'); kg.filter = `blur(${(2.2 * res).toFixed(1)}px)`; kg.drawImage(PKE, 0, 0); kg.drawImage(PKL, 0, 0); kg.filter = 'none';
  PTP = mk(w, h); const tp = PTP.getContext('2d'); tp.scale(res, res);
  tp.beginPath(); tp.moveTo(140, 1300); tp.lineTo(163, 1168); tp.arcTo(165, 1156, 180, 1156, 12); tp.lineTo(548, 1156); tp.arcTo(563, 1156, 565, 1168, 12); tp.lineTo(588, 1300); tp.closePath();
  const tg = tp.createLinearGradient(0, 1156, 0, 1300); tg.addColorStop(0, 'rgba(255,255,255,.22)'); tg.addColorStop(1, 'rgba(255,255,255,.12)'); tp.fillStyle = tg; tp.fill();
  tp.strokeStyle = 'rgba(255,255,255,.35)'; tp.lineWidth = 1; tp.stroke();
  PCAP = mk(w, h); const cp = PCAP.getContext('2d'); cp.scale(res, res); cp.fillStyle = '#000';
  KCAPS.forEach(P => { cp.beginPath(); cp.moveTo(P[0][0], P[0][1]); P.forEach(p => cp.lineTo(p[0], p[1])); cp.closePath(); cp.fill(); });
  if (!WALLS) WALLS = { bn: wallCanvas(WALL_BN), mw: wallCanvas(WALL_MW), dw: wallCanvas(WALL_DW), bw: wallCanvas(WALL_MW, 1.55) };
  TINY = mk(16, 9); TINYX = TINY.getContext('2d', { willReadFrequently: true });
  SPILL = mk(Math.round(PW / 4), Math.round(PH / 4)); SPX = SPILL.getContext('2d');
}

function dockIcon(g, i, x, y, s) {
  const R = s * .23;
  const grad = (a, b) => { const gr = g.createLinearGradient(0, y, 0, y + s); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
  const sq = (fill) => { g.beginPath(); g.roundRect(x, y, s, s, R); g.fillStyle = fill; g.fill(); };
  const cx = x + s / 2, cy = y + s / 2;
  const dot = (dx, dy, r, c) => { g.beginPath(); g.arc(cx + dx, cy + dy, r, 0, 7); g.fillStyle = c; g.fill(); };
  switch (i) {
    case 0: sq(grad('#7fd0ff', '#1d7cf2')); g.fillStyle = '#e9f4ff'; g.fillRect(cx, y + 2, s / 2 - 2, s - 4); dot(-3, -2, 1, '#123'); dot(3, -2, 1, '#123'); break;
    case 1: sq('#f4f4f4'); g.strokeStyle = '#111'; g.lineWidth = 1.4; g.beginPath(); g.arc(cx, cy, s * .26, 0, 7); g.stroke(); break;
    case 2: sq(grad('#f2f2f6', '#c9c9d2')); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) dot(-4 + a * 4, -4 + b * 4, 1.1, ['#ff5a5a', '#3cc46a', '#3b8cff'][(a + b) % 3]); break;
    case 3: sq(grad('#5ef58a', '#1fb94b')); dot(0, -1, s * .28, '#fff'); dot(0, -1, s * .2, '#2bd160'); break;
    case 4: sq(grad('#f7f7fa', '#d6d6dc')); dot(0, 0, s * .36, '#1e8cf3'); g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - 3, cy + 3); g.lineTo(cx + 3, cy - 3); g.stroke(); break;
    case 5: sq('#f6f6f6'); dot(0, 0, s * .36, '#e8453c'); g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, s * .36, 2.1, 4.2); g.fillStyle = '#3aa757'; g.fill(); g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, s * .36, 4.2, 6.3); g.fillStyle = '#fbbc05'; g.fill(); dot(0, 0, s * .16, '#fff'); dot(0, 0, s * .12, '#4285f4'); break;
    case 6: sq(grad('#ff7a4a', '#e0482a')); g.strokeStyle = '#fff2e8'; g.lineWidth = 1.3; for (let a = 0; a < 6; a++) { g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a * 1.047) * s * .3, cy + Math.sin(a * 1.047) * s * .3); g.stroke(); } break;
    case 7: sq('#fafafa'); ['#f9c02f', '#f68b2a', '#ec4b5b', '#b05ad8', '#3f86f5', '#36c26b'].forEach((c, a) => dot(Math.cos(a * 1.047) * s * .17, Math.sin(a * 1.047) * s * .17, s * .14, c)); break;
    case 8: sq(grad('#6bf28f', '#2cc455')); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(cx - 5, cy - 3, 7, 6, 1.5); g.fill(); g.beginPath(); g.moveTo(cx + 2, cy - 1); g.lineTo(cx + 5, cy - 3); g.lineTo(cx + 5, cy + 3); g.lineTo(cx + 2, cy + 1); g.fill(); break;
    case 9: sq(grad('#fffbe8', '#f1eccf')); g.fillStyle = '#f6c945'; g.fillRect(x + 1, y + 1, s - 2, s * .28); g.fillStyle = '#c9c4ad'; for (let a = 0; a < 3; a++) g.fillRect(x + 3, y + s * .45 + a * 3, s - 6, .7); break;
    case 10: sq(grad('#ffb14a', '#f28a1c')); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 4, y + s - 4); g.lineTo(x + s - 4, y + 4); g.stroke(); break;
    case 11: sq(grad('#4aa8ff', '#1462e0')); g.fillStyle = '#e8f2ff'; g.fillRect(x + 3, y + 4, s - 6, s - 8); g.fillStyle = '#1462e0'; g.fillRect(x + 3, y + 4, s - 6, 2); break;
    case 12: sq(grad('#38b6ff', '#0a6cf0')); g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx - 4, cy + 4); g.lineTo(cx, cy - 5); g.lineTo(cx + 4, cy + 4); g.moveTo(cx - 3, cy + 1); g.lineTo(cx + 3, cy + 1); g.stroke(); break;
    case 13: sq(grad('#6bf28f', '#2cc455')); dot(0, 0, s * .27, '#fff'); dot(0, 0, s * .19, '#34cc5e'); break;
    case 14: sq(grad('#b8b8c0', '#7f7f88')); g.strokeStyle = '#3b3b42'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, s * .28, 0, 7); g.stroke(); dot(0, 0, s * .1, '#3b3b42'); break;
    case 15: sq(grad('#5b5b62', '#2f2f35')); g.fillStyle = '#ff9f0a'; g.fillRect(x + s - 7, y + 6, 4, s - 9); g.fillStyle = '#a5a5ad'; for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) g.fillRect(x + 3 + a * 5, y + 6 + b * 4, 3.5, 2.6); g.fillStyle = '#d8d8dc'; g.fillRect(x + 3, y + 2, s - 6, 3); break;
    case 16: sq(grad('#1e2b4f', '#0f1730')); g.strokeStyle = '#5aa8ff'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx - 3, cy - 4); g.lineTo(cx + 2, cy); g.lineTo(cx - 3, cy + 4); g.stroke(); break;
    case 17: sq(grad('#ff5f7a', '#f2293f')); g.fillStyle = '#fff'; g.fillRect(cx, cy - 5, 1.4, 8); dot(-1.5, 3, 2, '#fff'); break;
    case 18: sq(grad('#d8ecff', '#9fc6f0')); dot(0, 0, s * .3, '#1a6fe0'); dot(0, 0, s * .18, '#d8ecff'); g.fillStyle = '#1a6fe0'; g.fillRect(cx + 2, cy + 2, 4, 1.6); break;
    case 19: g.beginPath(); g.roundRect(x + 3, y + 3, s - 6, s - 3, 2); g.fillStyle = grad('rgba(235,238,245,.85)', 'rgba(170,175,188,.85)'); g.fill(); g.strokeStyle = 'rgba(120,124,136,.8)'; g.lineWidth = .6; for (let a = 1; a < 4; a++) { g.beginPath(); g.moveTo(x + 3 + a * (s - 6) / 4, y + 5); g.lineTo(x + 3 + a * (s - 6) / 4, y + s - 2); g.stroke(); } break;
  }
}

function drawLaptopBase(g) {
  g.beginPath(); g.roundRect(-8, 476, PW + 16, 500, [24, 24, 0, 0]); g.fillStyle = '#060607'; g.fill();
  g.fillStyle = '#020203'; g.fillRect(4, 484, PW - 8, 446);
  g.fillStyle = '#000'; g.fillRect(-10, 930, PW + 20, PH - 920);
}
function drawMenubar(g) {
  g.fillStyle = 'rgba(16,16,20,.92)'; g.fillRect(4, 484, PW - 8, 13);
  g.font = '700 7.4px Inter'; g.fillStyle = 'rgba(232,232,238,.92)'; g.textBaseline = 'middle';
  g.beginPath(); g.arc(17, 491, 2.6, 0, 7); g.fill();
  g.fillText('QuickTime Player', 26, 491);
  g.font = '500 7.4px Inter'; let x = 92;
  for (const m of ['File', 'Edit', 'View', 'Window', 'Help']) { g.fillText(m, x, 491); x += g.measureText(m).width + 11; }
  g.textAlign = 'right'; g.fillText('Tue 9 Dec  11:53 AM', PW - 12, 491); g.textAlign = 'left';
  for (let i = 0; i < 6; i++) { g.beginPath(); g.roundRect(PW - 168 + i * 13, 488, 8, 6, 1.5); g.fillStyle = 'rgba(225,225,232,.8)'; g.fill(); }
  g.textBaseline = 'alphabetic';
  g.beginPath(); g.roundRect(328, 480, 64, 17, [0, 0, 8, 8]); g.fillStyle = '#000'; g.fill();
}
function drawDock(g) {
  drawMenubar(g);
  g.fillStyle = 'rgba(120,122,132,.28)'; g.fillRect(58, 884, 18, 40);
  g.strokeStyle = 'rgba(200,200,210,.25)'; g.lineWidth = 1; g.strokeRect(58.5, 884.5, 17, 39);
  g.save(); g.beginPath(); g.roundRect(130, 895, 471, 28, 9); g.fillStyle = 'rgba(62,62,70,.6)'; g.fill();
  g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1; g.stroke(); g.restore();
  for (let i = 0; i < 20; i++) {
    const xx = 135 + i * 22.9 + (i === 19 ? 6 : 0);
    dockIcon(g, i, xx, 899, 19);
    if ([0, 1, 4, 5, 6, 8, 17, 18].includes(i)) { g.beginPath(); g.arc(xx + 9.5, 920.5, .9, 0, 7); g.fillStyle = 'rgba(230,230,235,.8)'; g.fill(); }
  }
  g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(135 + 19 * 22.9 + 1, 900, .8, 18);
}

const KX = .7, KY = 1, KCAPS = [];
const KROWS = [
  { y: 996.5, hb: 12, ht: 9, tl: .0023, keys: [['esc', 92, 62, 'esc'], ...Array.from({ length: 12 }, (_, i) => ['F' + (i + 1), 151 + i * 39.6, 35, 'fk' + i]), ['', 634, 36, 'tid']] },
  { y: 1020.5, hb: 14.5, ht: 11.5, tl: .005, keys: [['~\x60', 83.5, 37], ['!1', 123.5, 38], ['@2', 164, 38], ['#3', 204, 38], ['$4', 245, 38], ['%5', 286, 38], ['^6', 327, 38], ['&7', 367.5, 38], ['*8', 408.5, 38], ['(9', 449.5, 38], [')0', 491, 38], ['_-', 532, 38], ['+=', 573.5, 38], ['delete', 625, 60, 'r', 22, 5.6]] },
  { y: 1048, hb: 15.5, ht: 12, tl: .0053, keys: [['tab', 83.5, 61, 'l', 12, 4.5], ['Q', 135.5, 40], ['W', 178.5, 40], ['E', 219.5, 40], ['R', 262, 40], ['T', 303.5, 40], ['Y', 346, 40], ['U', 388, 40], ['I', 430.5, 40], ['O', 473.5, 40], ['P', 516, 40], ['{[', 558.5, 40], ['}]', 601.5, 40], ['|\\', 645, 40]] },
  { y: 1077, hb: 16.5, ht: 13, tl: .0086, keys: [['caps lock', 79.5, 74, 'cl', 35, 6.5], ['A', 138.5, 41], ['S', 182, 41], ['D', 225.5, 41], ['F', 269, 41], ['G', 312.5, 41], ['H', 355.5, 41], ['J', 399, 41], ['K', 444, 41], ['L', 487.5, 41], [':;', 531.5, 41], ['"\'', 575, 41], ['return', 636, 76, 'r', 23, 5]] },
  { y: 1108, hb: 17, ht: 13.5, tl: .0093, keys: [['shift', 81, 98, 'l', 17, 6], ['Z', 152.5, 43], ['X', 197.5, 43], ['C', 242.5, 43], ['V', 287.5, 43], ['B', 333, 43], ['N', 377.5, 43], ['M', 423, 43], ['<,', 468.5, 43], ['>.', 514, 43], ['?/', 559.5, 43], ['shift', 633.5, 101, 'r', 19, 5]] },
  { y: 1140, hb: 19, ht: 15, tl: .010, keys: [['fn', 41, 42, 'fn'], ['control', 84.5, 44, 'mod^', 28], ['option', 132.5, 46, 'mod⌥', 26], ['command', 183.5, 56, 'mod⌘', 40], ['', 330, 228, 'sp'], ['command', 478.5, 56, 'modr⌘', 40], ['option', 531.5, 46, 'modr⌥', 26], ['', 580.5, 44, 'al'], ['', 627, 44, 'aud'], ['', 676, 44, 'ar']] },
];
function drawKeyboard(kl, ke) {
  const F = (px, wgt = 600) => `${wgt} ${px}px Inter, "Segoe UI Symbol"`;
  const fit = (txt, w, y, x, al) => { kl.font = F(10); const k = 10 * w / kl.measureText(txt).width; kl.font = F(k); kl.textAlign = al; kl.fillText(txt, x, y); };
  const cap = (txt, px, x, y, wgt = 600) => { kl.font = F(px, wgt); kl.textAlign = 'center'; kl.fillText(txt, x, y + px * .36); };
  kl.fillStyle = '#ffffff'; kl.strokeStyle = '#ffffff'; kl.textBaseline = 'alphabetic';
  KROWS.forEach(row => {
    const Y = (x, d) => row.y + KY + (x - 360) * row.tl + d;
    row.keys.forEach(([lab, cx0, w, kind, tw, ty]) => {
      const cx = cx0 + KX, xl = cx - w / 2 + 1.5, xr = cx + w / 2 - 1.5, pt = .985;
      const xlt = cx - (w / 2 - 1.5) * pt, xrt = cx + (w / 2 - 1.5) * pt;
      if (kind !== 'tid') {
        const rr = 3.4, P = [[xlt, Y(xlt, -row.ht)], [xrt, Y(xrt, -row.ht)], [xr, Y(xr, row.hb)], [xl, Y(xl, row.hb)]];
        ke.lineJoin = 'round'; ke.lineCap = 'round';
        ke.beginPath(); ke.moveTo((P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2);
        for (let q = 1; q <= 4; q++) ke.arcTo(P[q % 4][0], P[q % 4][1], P[(q + 1) % 4][0], P[(q + 1) % 4][1], rr);
        ke.closePath(); ke.strokeStyle = 'rgba(255,255,255,.1)'; ke.lineWidth = .9; ke.stroke();
        KCAPS.push(P);
        const yb0 = Math.min(P[0][1], P[1][1]), yb1 = Math.max(P[2][1], P[3][1]), sg = ke.createLinearGradient(0, yb0, 0, yb1);
        sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.45, 'rgba(255,255,255,.35)'); sg.addColorStop(1, 'rgba(255,255,255,.95)');
        ke.strokeStyle = sg; ke.lineWidth = 1.2;
        ke.beginPath(); ke.moveTo(P[0][0] + .2, P[0][1] + rr); ke.lineTo(P[3][0], P[3][1] - rr); ke.arcTo(P[3][0], P[3][1], P[3][0] + rr, P[3][1], rr); ke.lineTo(P[2][0] - rr, P[2][1]); ke.arcTo(P[2][0], P[2][1], P[2][0], P[2][1] - rr, rr); ke.lineTo(P[1][0] - .2, P[1][1] + rr); ke.stroke();
        ke.strokeStyle = 'rgba(255,255,255,.85)'; ke.lineWidth = 1.5; ke.beginPath(); ke.moveTo(P[3][0] + rr, P[3][1]); ke.lineTo(P[2][0] - rr, P[2][1]); ke.stroke();
      }
      if (kind === 'esc') fit('esc', 11, Y(84, 4) + 2, 84 + KX, 'center');
      else if (kind && kind.startsWith('fk')) {
        const i = +kind.slice(2), yi = Y(cx, -4.5), yl = Y(cx, 4.5);
        fit('F' + (i + 1), i < 9 ? 5.5 : 7.5, yl + 1.6, cx, 'center');
        kl.beginPath();
        if (i < 2) { for (let a = 0; a < 8; a++) { kl.fillRect(cx + Math.cos(a * .785) * 3.2 - .45, yi + Math.sin(a * .785) * 3.2 - .45, .9, .9); } kl.arc(cx, yi, 1.4 + i * .3, 0, 7); kl.fill(); }
        else if (i === 2) { kl.fillRect(cx - 4, yi - 2.4, 3.4, 2); kl.fillRect(cx + .6, yi - 2.4, 3.4, 2); kl.fillRect(cx - 4, yi + .4, 3.4, 2); kl.fillRect(cx + .6, yi + .4, 3.4, 2); }
        else if (i === 3) { kl.lineWidth = .9; kl.arc(cx - .5, yi - .4, 1.9, 0, 7); kl.stroke(); kl.beginPath(); kl.moveTo(cx + .9, yi + 1); kl.lineTo(cx + 2.4, yi + 2.5); kl.stroke(); }
        else if (i === 4) { kl.fillRect(cx - 1, yi - 2.6, 2, 3.4); kl.beginPath(); kl.arc(cx, yi + 1.2, 2.2, 0, 3.2); kl.lineWidth = .8; kl.stroke(); }
        else if (i === 5) { kl.arc(cx, yi, 2.3, .7, 5.6); kl.fill(); }
        else if (i < 9) cap(['◀◀', '▶❙❙', '▶▶'][i - 6], 4.6, cx, yi, 700);
        else cap(['◁', '◁)', '◁))'][i - 9], 5, cx, yi, 700);
      }
      else if (kind === 'tid' || kind === 'sp') { }
      else if (kind === 'r') fit(lab, tw, Y(xr, ty) + 2.4, xr - 4.5, 'right');
      else if (kind === 'l') fit(lab, tw, Y(xl, ty) + 2.4, xl + 5, 'left');
      else if (kind === 'cl') { fit(lab, tw, Y(xl, ty) + 2.4, xl + 5, 'left'); kl.beginPath(); kl.arc(xl + 12, Y(xl, -7), 1.1, 0, 7); kl.fill(); }
      else if (kind === 'fn') { fit('fn', 8, Y(53, -8) + 2.4, 53.5 + KX, 'center'); kl.lineWidth = .9; kl.beginPath(); kl.arc(31 + KX, Y(31, 6.6), 3.8, 0, 7); kl.stroke(); kl.beginPath(); kl.ellipse(31 + KX, Y(31, 6.6), 1.6, 3.8, 0, 0, 7); kl.moveTo(27.2 + KX, Y(31, 6.6)); kl.lineTo(34.8 + KX, Y(31, 6.6)); kl.lineWidth = .6; kl.stroke(); }
      else if (kind && kind.startsWith('mod')) {
        const right = kind[3] === 'r', sym = kind.slice(right ? 4 : 3), xa = right ? xl + 10 : xr - 9;
        cap(sym, 9, xa, Y(xa, -7.4));
        fit(lab, tw, Y(cx, 7.6) + 2.4, cx, 'center');
      }
      else if (kind === 'al' || kind === 'ar') cap(kind === 'al' ? '◀' : '▶', 5.6, cx, Y(cx, 7.2), 700);
      else if (kind === 'aud') { cap('▲', 5.2, cx - 1.5, Y(cx, -8), 700); cap('▼', 5.2, cx + 1.5, Y(cx, 7.8), 700); }
      else if (lab.length === 2) { const d = row.y < 1030 ? 4.6 : 5.4; cap(lab[0], 7.4, cx, Y(cx, -d)); cap(lab[1], row.y < 1030 ? 9 : 8.6, cx, Y(cx, d)); }
      else cap(lab, 9.7, cx, Y(cx, 0));
    });
  });
  kl.textAlign = 'left'; kl.textBaseline = 'alphabetic';
}

function trkAt(t) {
  const x = Math.max(0, t * TRK_FPS), i = Math.min(TRK.length - 2, Math.floor(x)), f = clamp(x - i), a = TRK[i], b = TRK[i + 1];
  return a.map((v, q) => v + (b[q] - v) * f);
}
const WKEYS = ['dw', 'mw', 'bw', 'bn'];
function wallPix(k, x, y) {
  const tab = k === 'dw' ? WALL_DW : k === 'bn' ? WALL_BN : WALL_MW;
  const C = sampleY(tab, y, 0), M = sampleY(tab, y, 1), Ed = sampleY(tab, y, 2), d = Math.abs(x - 360);
  let r;
  if (d < 190) { const f = d / 190, s = f * f * (3 - 2 * f); r = C.map((v, q) => v + (M[q] - v) * s); }
  else { const f = Math.min(1.35, (d - 190) / 155); r = M.map((v, q) => Math.max(0, v + (Ed[q] - v) * f)); }
  if (k === 'bw') r = r.map(v => 255 * (1 - Math.pow(1 - clamp(v / 255), 1.55)));
  return r;
}
function solveLS(M, v) {
  const n = v.length, A = M.map((r, i) => [...r, v[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-9) return null;
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const k = A[r][c] / A[c][c]; for (let q = c; q <= n; q++) A[r][q] -= k * A[c][q]; }
  }
  return A.map((r, i) => r[n] / r[i]);
}
function wallWeights(Cm, Em, s, lid) {
  const inv = (x, y) => [(x - 360) / s + 360, (y - lid) / s + 476];
  const [xc, yc] = inv(360, 400), [xe, ye] = inv(15, 400);
  const A = WKEYS.map(k => [...wallPix(k, xc, yc), ...wallPix(k, xe, ye)]), b = [...Cm, ...Em];
  const dot = (u, v) => u.reduce((a, x, q) => a + x * v[q], 0);
  let best = null;
  for (let m = 1; m < 16; m++) {
    const id = [0, 1, 2, 3].filter(i => m >> i & 1);
    const w = solveLS(id.map(i => id.map(j => dot(A[i], A[j]) + (i === j ? 40 : 0))), id.map(i => dot(A[i], b)));
    if (!w || w.some(x => x < 0)) continue;
    const full = [0, 0, 0, 0]; id.forEach((i, q) => full[i] = w[q]);
    let r = 0; for (let q = 0; q < 6; q++) { let p = 0; for (let i = 0; i < 4; i++) p += full[i] * A[i][q]; r += (p - b[q]) ** 2; }
    if (!best || r < best.r) best = { r, w: full };
  }
  return best ? best.w : [0, 1, 0, 0];
}
function drawHand(g, t) {
  if (t > .62) return;
  const k = t < .4 ? 0 : Math.pow((t - .4) / .22, 2), dy = k * 280 + Math.sin(t * 7) * 2 + t * 6, dx = -k * 60 + Math.sin(t * 5) * 1.5;
  g.save(); g.translate(dx, dy);
  g.filter = 'blur(5px)'; g.fillStyle = 'rgb(5,3,11)';
  g.beginPath(); g.moveTo(95, 1300); g.lineTo(112, 1185); g.quadraticCurveTo(210, 1140, 312, 1170); g.lineTo(350, 1300); g.closePath(); g.fill();
  const Fg = [[140, 1215, 164, 1094, 26, .7], [205, 1190, 287, 1079, 30, 1], [246, 1200, 334, 1101, 30, 1], [280, 1216, 357, 1124, 27, .9]];
  g.filter = 'blur(2.2px)'; g.lineCap = 'round';
  Fg.forEach(([x0, y0, x1, y1, w, b]) => {
    const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, gr = g.createLinearGradient(x1 + ux * w * .5, y1 + uy * w * .5, x0, y0);
    gr.addColorStop(0, `rgb(${50 * b | 0},${50 * b | 0},${105 * b | 0})`); gr.addColorStop(.1, 'rgb(30,28,62)'); gr.addColorStop(.35, 'rgb(13,11,27)'); gr.addColorStop(1, 'rgb(6,4,12)');
    g.strokeStyle = gr; g.lineWidth = w;
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 - uy * 6, (y0 + y1) / 2 + ux * 6, x1, y1); g.stroke();
  });
  g.restore();
}

function renderPhone(screen, t) {
  const g = PHX, f = Math.round(t * FPS);
  const T = trkAt(t), Cm = T.slice(0, 3), Em = T.slice(3, 6), k99 = T[6], k90 = T[7], D = T.slice(8, 11), S = T.slice(11, 14);
  const Cl = Cm[0] * .3 + Cm[1] * .59 + Cm[2] * .11, warm = clamp((.74 - Cm[2] / Math.max(1, Cm[0])) / .3);
  const s = keyed(SCK, t), lid = keyed(LIDK, t);
  const jx = .5 * Math.sin(t * 2.3) + .35 * Math.sin(t * 5.1 + 1), jy = .45 * Math.sin(t * 1.9 + 2) + .3 * Math.sin(t * 4.4);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
  g.fillStyle = '#000'; g.fillRect(0, 0, PHC.width, PHC.height);
  g.setTransform(PRES, 0, 0, PRES, 0, 0);
  g.translate(360 + jx, lid + jy); g.scale(s, s); g.translate(-360, -476);
  const W = wallWeights(Cm, Em, s, lid);
  g.globalCompositeOperation = 'lighter';
  WKEYS.forEach((k, i) => { let w = W[i]; const c = WALLS[k]; while (w > .002) { g.globalAlpha = Math.min(1, w); g.drawImage(c, c.ox, c.oy, c.lw, c.lh); w -= 1; } });
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.drawImage(PBASE, 0, 0, PW, PH);
  g.strokeStyle = `rgba(${Cm.map(v => Math.round(v * .5)).join(',')},.9)`; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(16, 476.6); g.lineTo(PW - 16, 476.6); g.stroke();
  const G = clamp(Math.pow(Cl / 120, 2.2), .45, 3.4);
  g.filter = `brightness(${G.toFixed(3)}) saturate(${clamp(1.6 - .45 * G, .3, 1).toFixed(2)})`; g.drawImage(PDOCK, 0, 0, PW, PH);
  g.filter = 'saturate(1.03) blur(0.3px)';
  g.drawImage(screen, SCR.x, SCR.y, SCR.w, SCR.h); g.filter = 'none';
  g.strokeStyle = 'rgba(210,210,220,.18)'; g.lineWidth = .8; g.strokeRect(SCR.x - .5, SCR.y - .5, SCR.w + 1, SCR.h + 1);
  g.globalCompositeOperation = 'lighter';
  const rgb = (c, k, a) => `rgba(${c.map(v => Math.round(Math.min(255, v * k))).join(',')},${a})`;
  g.save(); g.beginPath(); g.rect(-50, 961, PW + 100, 400); g.clip(); g.translate(360, 1170); g.scale(1.25, .62);
  const rg = g.createRadialGradient(0, 0, 0, 0, 0, 520);
  rg.addColorStop(0, rgb(D, 1.25, 1)); rg.addColorStop(.45, rgb(D, .95, 1)); rg.addColorStop(.8, rgb(D, .35, 1)); rg.addColorStop(1, rgb(D, 0, 1));
  g.fillStyle = rg; g.fillRect(-600, -420, 1200, 840); g.restore();
  const Dl = D[0] * .3 + D[1] * .59 + D[2] * .11;
  if (Dl > 2) { g.globalAlpha = clamp(Dl / 45); g.drawImage(PTP, 0, 0, PW, PH); g.globalCompositeOperation = 'source-over'; g.globalAlpha = .55; g.drawImage(PCAP, 0, 0, PW, PH); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; }
  const sg = g.createLinearGradient(30, 0, 690, 0);
  sg.addColorStop(0, rgb(S, 0, 1)); sg.addColorStop(.12, rgb(S, 1.1, 1)); sg.addColorStop(.5, rgb(S, 1.25, 1)); sg.addColorStop(.88, rgb(S, 1.1, 1)); sg.addColorStop(1, rgb(S, 0, 1));
  g.filter = 'blur(2.5px)'; g.fillStyle = sg; g.fillRect(30, 941, 660, 19); g.filter = 'none';
  const ea = clamp((k90 - 7) / 70);
  g.globalAlpha = .06 + .7 * ea; g.drawImage(PKE, 0, 0, PW, PH);
  g.globalAlpha = .4 * ea; g.drawImage(PKEG, 0, 0, PW, PH);
  const la = clamp(k99 / 196, 0, 1.15);
  g.globalAlpha = Math.min(1, la * (1 - warm)); g.drawImage(PKLB, 0, 0, PW, PH);
  g.globalAlpha = Math.min(1, la * warm); g.drawImage(PKL, 0, 0, PW, PH);
  if (la > 1) { g.globalAlpha = (la - 1) * 2; g.drawImage(PKEG, 0, 0, PW, PH); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  drawHand(g, t);
  SPX.setTransform(1, 0, 0, 1, 0, 0); SPX.globalCompositeOperation = 'copy'; SPX.fillStyle = '#000'; SPX.fillRect(0, 0, SPILL.width, SPILL.height);
  SPX.globalCompositeOperation = 'source-over'; SPX.filter = 'blur(5px)';
  SPX.drawImage(screen, SCR.x / 4, SCR.y / 4, SCR.w / 4, SCR.h / 4); SPX.filter = 'none';
  g.globalCompositeOperation = 'screen'; g.globalAlpha = .1; g.drawImage(SPILL, 0, 0, PW, PH);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.setTransform(PRES, 0, 0, PRES, 0, 0);
  g.font = '700 46px Inter, "Segoe UI Emoji"'; g.letterSpacing = '-1.6px'; g.textAlign = 'center';
  g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 6 * PRES; g.shadowOffsetY = 1.5 * PRES;
  g.fillStyle = '#ffffff'; g.fillText('New Claude opus 5.5 \u{1F92F}', PW / 2, 241);
  g.shadowBlur = 0; g.shadowOffsetY = 0; g.letterSpacing = '0px'; g.textAlign = 'left';
  g.setTransform(1, 0, 0, 1, 0, 0);
  POX.setTransform(1, 0, 0, 1, 0, 0); POX.globalAlpha = 1; POX.globalCompositeOperation = 'copy';
  POX.filter = `blur(${(.45 * PRES).toFixed(2)}px)`; POX.drawImage(PHC, 0, 0); POX.filter = 'none';
  POX.globalCompositeOperation = 'overlay'; POX.globalAlpha = .1;
  POX.drawImage(NOISE[(f + 3) % NOISE.length], 0, 0, POUT.width, POUT.height);
  POX.globalCompositeOperation = 'source-over'; POX.globalAlpha = 1;
  return POUT;
}
