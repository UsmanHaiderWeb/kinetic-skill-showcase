import * as T from 'three';
import { canvasTex } from './kit.js';
const Y = '#ffbe1c';
const slg = (w, h) => (X, Yy) => { const u = (X - 60) / 1587; return [u * w, (Yy - (485 - 20 * u)) / (216 - 5 * u) * h]; };
const fill = (g, m, s, c) => { g.fillStyle = c; g.beginPath(); for (const part of s.split('|')) { const t = part.trim().split(/\s+/).map(Number); for (let i = 0; i < t.length; i += 2) { const p = m(t[i], t[i + 1]); i ? g.lineTo(...p) : g.moveTo(...p); } g.closePath(); } g.fill('evenodd'); };
export const xr = () => canvasTex(1536, 208, (g, w, h) => {
  const m = slg(w, h); g.clearRect(0, 0, w, h); g.fillStyle = '#17171a'; g.beginPath(); g.roundRect(1, 1, w - 2, h - 2, 26); g.fill();
  fill(g, m, '232 517 380 512 397 524 397 578 385 590 275 592 275 620 397 618 397 652 234 655 233 576 246 563 357 561 357 546 232 549', '#e9eaec');
  fill(g, m, '425 512 566 511 577 522 577 640 565 652 424 653 412 642 413 524 | 455 548 456 615 533 614 533 547', '#e9eaec');
  fill(g, m, '597 566 625 565 650 620 676 564 706 564 668 648 634 649', '#e9eaec');
  fill(g, m, '593 550 595 522 607 522 618 538 629 521 641 521 642 550 631 550 630 536 619 549 616 549 604 536 604 550', '#e08a1e');
  fill(g, m, '645 550 660 521 671 521 686 549 674 549 670 543 659 543 656 550 | 662 537 668 537 665 530', '#e08a1e');
  fill(g, m, '676 521 688 521 693 529 699 520 708 520 699 535 708 549 695 549 691 542 685 549 675 549 685 535', '#e08a1e');
  g.save(); g.beginPath(); g.roundRect(1, 1, w - 2, h - 2, 26); g.clip();
  fill(g, m, '955 465 1046 465 1110 528 1172 462 1450 456 1466 472 1466 580 1450 602 1420 610 1476 690 1390 692 1335 618 1262 617 1230 578 1232 560 1397 558 1397 504 1222 507 1160 575 1276 696 1184 696 1110 620 1040 698 942 698 1062 576', Y); g.restore();
});
const GL = { B: [[0, 0, 0, 1], [0, 0, .75, 0, .9, .12, .9, .38, .78, .5, 0, .5], [.78, .5, 1, .62, 1, .88, .85, 1, 0, 1]], R: [[0, 1, 0, 0, .85, 0, 1, .12, 1, .42, .85, .55, .1, .55], [.55, .55, 1, 1]], U: [[0, 0, 0, .85, .15, 1, .85, 1, 1, .85, 1, 0]], S: [[1, 0, .12, 0, 0, .12, 0, .38, .12, .5, .88, .5, 1, .62, 1, .88, .88, 1, 0, 1]], H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, .5, 1, .5]], L: [[0, 0, 0, .85, .15, 1, 1, 1]], E: [[1, 0, 0, 0, 0, 1, 1, 1], [0, .5, .9, .5]] };
export const brush = (left, rect) => canvasTex(512, 1200, (g, w, h) => {
  g.clearRect(0, 0, w, h); const k = w / 580, p = (X, Yy) => [(X - 60) * k, (Yy - 60) * h / 1340]; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#1a1712'; g.lineWidth = 27 * k;
  [...'BRUSHLESS'].forEach((c, i) => { const [x, y] = p(174 + 40.4 * i, 189 + 121.6 * i); g.save(); if (left) { g.translate(w - x, y); g.rotate(108.3 * Math.PI / 180); } else { g.translate(x, y); g.rotate(71.7 * Math.PI / 180); } const W = (c === 'L' ? 70 : 74) * k, H = 82 * k; for (const s of GL[c]) { g.beginPath(); for (let j = 0; j < s.length; j += 2) g[j ? 'lineTo' : 'moveTo']((s[j] - .5) * W, (s[j + 1] - .5) * H); g.stroke(); } g.restore(); });
});
export const gridLines = (left, normalOf) => {
  const rows = []; for (let i = 0; i < 21; i++) { const y = 119 + i * 36.6; let a = i < 10 ? 562 - i * 45 : 120, b = i === 0 ? 830 : i < 17 ? 886 : i === 17 ? 845 : i === 18 ? 665 : i === 19 ? 620 : 560; if (i === 19) a = 125; if (i === 20) a = 168; rows.push([y, a, b]); }
  const f = (x, y) => { const X = 100 + (left ? 1 - x : x) * 800, Yy = 90 + y * 790; let v = 0; for (const [q, a, b] of rows) { const d = Math.abs(Yy - q); if (d < 15 && X > a - 8 && X < b + 8) v = Math.max(v, Math.min(1, (15 - d) / 5) * Math.min(1, (X - a + 8) / 10, (b + 8 - X) / 10)); } return v; };
  const alpha = canvasTex(512, 512, (g, w, h) => { const d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = 4 * (y * w + x), v = f(x / w, y / h), u = f(x / w, y / h - .019) * (1 - v), t = Math.max(v, u); d.data[i] = d.data[i + 1] = d.data[i + 2] = u > v ? 74 : 4; d.data[i + 3] = u > v ? 150 * u : 245 * v; } g.putImageData(d, 0, 0); });
  return alpha;
};
export const LETTERS = ['36 96 205 94 262 104 300 140 324 190 330 240 320 300 292 350 255 380 205 396 44 396|144 180 148 304 185 300 208 285 218 252 216 222 203 196 175 180', '352 160 512 154 514 210 438 214 438 240 504 240 504 298 438 298 438 330 516 330 516 386 352 390', '520 88 622 88 656 222 696 88 780 88 818 220 848 84 952 84 876 384 788 386 736 236 694 388 604 390', '1014 86 1138 82 1238 376 1134 380 1116 338 1054 340 1040 382 930 386|1080 192 1062 270 1102 270', '1252 80 1358 80 1360 290 1456 290 1456 372 1254 380', '1420 80 1658 74 1660 156 1600 158 1596 372 1492 374 1484 158 1420 158', '34 46 1658 22 1660 48 36 74', '38 416 1664 394 1664 418 40 440'].join('|');
export const emboss = (dark, light, edge = 9) => canvasTex(1024, 288, (g, w, h) => {
  const m = (dx, dy) => (X, Yy) => { const u = (X - 34) / 1630; return [16 + u * (w - 32) + dx, 10 + (Yy - 44 + 22 * u) / 396 * (h - 20) + dy]; }; g.clearRect(0, 0, w, h);
  fill(g, m(edge * .35, edge * .35), LETTERS, light); fill(g, m(-edge * .35, -edge * .35), LETTERS, dark); g.globalCompositeOperation = 'destination-out'; if (edge > 8) fill(g, m(0, 0), LETTERS, 'rgba(0,0,0,.55)');
});
const DG = { 1: [[.25, .22, .62, 0, .62, 1]], 5: [[.95, 0, .08, 0, .08, .42, .8, .42, .92, .52, .92, .88, .8, 1, .02, 1]], 3: [[.05, 0, .82, 0, .92, .1, .92, .38, .82, .48, .3, .48], [.82, .48, .95, .6, .95, .88, .82, 1, .02, 1]], 9: [[.92, .52, .15, .52, .08, .42, .08, .1, .18, 0, .82, 0, .92, .1, .92, .9, .82, 1, .1, 1]], 7: [[.05, 0, .95, 0, .95, .15, .4, 1]] };
export const collar = grain => canvasTex(4096, 352, (g, w, h) => {
  g.fillStyle = '#cfd1d3'; g.fillRect(0, 0, w, h); if (grain) flakes(g, w, h, 7000, 1.6);
  const mm = w / (2 * Math.PI * 27.05), Z = z => h - (z + 6.4) / 14.4 * h; g.strokeStyle = g.fillStyle = '#0c0c0e'; g.lineCap = 'butt'; g.lineJoin = 'round';
  const at = (deg, f) => { for (const o of [0, w, -w]) { g.save(); g.translate(((deg + 90 + 720) % 360) / 360 * w + o, Z(-1.3)); f(); g.restore(); } };
  const digits = (t, deg) => at(deg, () => { const H = 4.2 * mm, W = 3.8 * mm, gap = 1.7 * mm, n = t.length, ws = [...t].map(c => c === '1' ? 1.9 * mm : W + 1.2 * mm), tot = ws.reduce((a, b) => a + b, 0); let x = -tot / 2; g.lineWidth = 1.12 * mm; [...t].forEach((c, i) => { const wd = c === '1' ? 1.2 * mm : W; if (c === '1') { g.beginPath(); g.moveTo(x - .25 * mm, -H / 2 + .1 * mm); g.lineTo(x + .55 * mm, -H / 2); g.lineTo(x + .55 * mm, H / 2 + .5 * mm); g.stroke(); } else for (const s of DG[c]) { g.beginPath(); for (let j = 0; j < s.length; j += 2) g[j ? 'lineTo' : 'moveTo'](x + .4 * mm + s[j] * wd, (s[j + 1] - .5) * H); g.stroke(); } x += ws[i]; }); });
  for (let i = 0; i < 8; i++) { digits(String(15 - 2 * i), 17.1 - 35 * i); if (i < 7) at(17.1 - 17.5 - 35 * i, () => g.fillRect(-.5 * mm, .55 * mm, .95 * mm, 1.95 * mm)); }
  at(83, () => { g.scale(.62, .62); g.fillRect(-2.6 * mm, -1.6 * mm, 3.4 * mm, 1.5 * mm); g.fillRect(-1.2 * mm, -.3 * mm, 1.1 * mm, 2 * mm); for (let k = 0; k < 4; k++) g.fillRect((1 + k * .5) * mm, -1.3 * mm, .3 * mm, .9 * mm); });
});
export function flakes(g, w, h, n, k = 1) { let s = 77; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const v = r(); g.fillStyle = v > .35 ? `rgba(255,255,255,${.25 + .75 * r()})` : `rgba(70,74,80,${.1 + .22 * r()})`; const q = (1 + r() * 2.2) * k; g.fillRect(r() * w, r() * h, q, q); } }
export const lens = () => canvasTex(1024, 384, (g, w, h) => {
  const lg = g.createLinearGradient(0, 0, w, 0); lg.addColorStop(0, '#4a443e'); lg.addColorStop(.3, '#6e675f'); lg.addColorStop(.7, '#57514a'); lg.addColorStop(1, '#6a635b'); g.fillStyle = lg; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(20,18,16,.55)'; g.fillRect(0, 0, w, 60); g.fillRect(0, 0, 46, h); g.fillRect(w - 40, 0, 40, h);
  g.fillStyle = '#7c766e'; g.fillRect(70, 90, 210, 190); g.fillRect(740, 90, 210, 190); g.strokeStyle = 'rgba(235,235,235,.8)'; g.lineWidth = 5; for (const x of [40, 720]) { g.beginPath(); g.moveTo(x, 292); g.lineTo(x + 24, 306); g.lineTo(x + 262, 306); g.stroke(); g.fillStyle = '#26231f'; g.fillRect(x + 20, 312, 240, 22); }
  g.fillStyle = '#8d867b'; g.beginPath(); g.arc(w / 2 + 14, h / 2, 176, 0, 7); g.fill(); const rg = g.createRadialGradient(w / 2 - 20, h / 2 + 10, 10, w / 2, h / 2, 165); rg.addColorStop(0, '#f1ecdb'); rg.addColorStop(.25, '#a79c84'); rg.addColorStop(.6, '#4b463e'); rg.addColorStop(1, '#8b857a'); g.fillStyle = rg; g.beginPath(); g.arc(w / 2, h / 2, 160, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(w / 2, h / 2, 158, 0, 7); g.clip(); for (let y = 0; y < h; y += 13) for (let x = (y / 13 % 2) * 7; x < w; x += 14) { g.fillStyle = 'rgba(245,243,235,.75)'; g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); g.fillStyle = 'rgba(20,18,15,.35)'; g.fillRect(x + 5, y + 4, 4, 4); } g.fillStyle = '#e0982c'; g.fillRect(w / 2 - 34, h / 2 - 26, 46, 52); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(w / 2 + 26, h / 2 - 20, 34, 50); g.restore();
});
export const modes = () => canvasTex(768, 192, (g, w, h) => { g.clearRect(0, 0, w, h); fill(g, (x, y) => [x, y], '50 6 718 6 764 186 4 186', '#4c3f35'); g.strokeStyle = g.fillStyle = '#e09a2e'; g.lineWidth = 7; for (const x of [262, 506]) { g.beginPath(); g.moveTo(x, 34); g.lineTo(x, 158); g.stroke(); } const hx = (x, r) => { g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + r * 1.25 * Math.cos(i * Math.PI / 3), 98 + r * Math.sin(i * Math.PI / 3)); g.closePath(); }; hx(634, 40); g.stroke(); for (const [x, k] of [[384, 2], [142, 4]]) { hx(x, 50); g.fill(); g.strokeStyle = '#4c3f35'; for (let i = 0; i < k; i++) { g.beginPath(); g.moveTo(x - 60, 98 + (i - (k - 1) / 2) * 22 + 14); g.lineTo(x + 60, 98 + (i - (k - 1) / 2) * 22 - 14); g.stroke(); } g.strokeStyle = '#e09a2e'; } });
export const arrow = () => canvasTex(256, 128, g => { g.clearRect(0, 0, 256, 128); g.strokeStyle = 'rgba(105,108,112,.75)'; g.lineWidth = 4; g.beginPath(); g.moveTo(30, 58); g.lineTo(150, 58); g.lineTo(150, 40); g.lineTo(226, 64); g.lineTo(150, 88); g.lineTo(150, 74); g.lineTo(30, 74); g.closePath(); g.stroke(); });
export const tiny = () => canvasTex(128, 128, g => { g.clearRect(0, 0, 128, 128); g.strokeStyle = '#d9d9d6'; g.lineWidth = 26; g.beginPath(); g.moveTo(20, 34); g.lineTo(64, 34); g.lineTo(64, 100); g.moveTo(34, 34); g.lineTo(34, 34); g.stroke(); });
export const flakeTex = () => canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#cfd1d3'; g.fillRect(0, 0, w, h); flakes(g, w, h, 26000); });
