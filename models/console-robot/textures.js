import * as T from 'three';
const mk = (w, h, fn, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; };
let seed = 7;
export const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const F = '"Segoe UI",Arial,sans-serif';
export const grain = () => { const t = mk(256, 256, (g, w, h) => { const d = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = 150 + rnd() * 90; d.data.set([v, v, v, 255], i * 4); } g.putImageData(d, 0, 0); }, false); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
export const smudge = () => { const t = mk(512, 512, (g, w, h) => { g.fillStyle = '#b4b4b4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, r = 10 + rnd() * 60, v = rnd() > .5 ? 255 : 90, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${v},${v},${v},.12)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }, false); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
export const braid = () => { const t = mk(64, 64, (g) => { g.fillStyle = '#777'; g.fillRect(0, 0, 64, 64); g.lineWidth = 7; for (let i = -64; i < 128; i += 16) { g.strokeStyle = '#eee'; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); g.strokeStyle = '#333'; g.beginPath(); g.moveTo(i + 64, 0); g.lineTo(i, 64); g.stroke(); } }, false); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
export const wood = () => mk(2048, 2048, (g, w, h) => {
  g.fillStyle = '#775840'; g.fillRect(0, 0, w, h);
  for (let p = 0; p < 5; p++) { g.fillStyle = `rgba(${rnd() > .5 ? '40,24,14' : '170,130,95'},${.08 + rnd() * .14})`; g.fillRect(0, p * h / 5, w, h / 5); }
  for (let i = 0; i < 9000; i++) { const y = rnd() * h, x = rnd() * w * 1.2 - w * .1, l = 60 + rnd() * 620, k = rnd(); g.strokeStyle = k > .55 ? `rgba(38,20,10,${.1 + rnd() * .35})` : `rgba(214,172,128,${.05 + rnd() * .24})`; g.lineWidth = .5 + rnd() * rnd() * 7; const d = rnd() * 14 - 7; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l / 3, y + d, x + l * .6, y - d, x + l, y + d * .5); g.stroke(); }
  for (let i = 0; i < 90; i++) { const x = rnd() * w, y = rnd() * h, r = 40 + rnd() * 240, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(25,15,10,${.1 + rnd() * .3})`); q.addColorStop(1, 'rgba(25,15,10,0)'); g.fillStyle = q; g.save(); g.translate(0, y * .6); g.scale(1, .4); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
  for (let p = 1; p < 5; p++) { g.fillStyle = 'rgba(20,10,5,.55)'; g.fillRect(0, p * h / 5 - 1.5, w, 3); }
  const cx = w * .562, cy = h * .444, R = w * .355; g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); g.fillStyle = 'rgba(170,166,162,.94)'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { const a = rnd() * 7, d = Math.sqrt(rnd()) * R; g.fillStyle = `rgba(${rnd() > .45 ? '95,80,68' : '225,218,208'},${rnd() * .22})`; g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, .8 + rnd() * rnd() * 26, 0, 7); g.fill(); }
  g.restore(); for (let i = 0; i < 220; i++) { const x = rnd() * w, y = rnd() * h, a = rnd() * 7, l = 20 + rnd() * 160; g.strokeStyle = `rgba(230,205,175,${rnd() * .3})`; g.lineWidth = .6 + rnd(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
});
export const wear = () => { const t = mk(1024, 1024, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const x = rnd() * w, y = rnd() * h, r = 15 + rnd() * 110, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(170,100,30,${rnd() * .07})`); q.addColorStop(1, 'rgba(150,92,30,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, a = rnd() * 7, l = rnd() * rnd() * 70; g.strokeStyle = `rgba(90,45,8,${rnd() * .3})`; g.lineWidth = .5 + rnd() * .8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(80,42,10,${rnd() * .3})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, .4 + rnd() * 1.3, 0, 7); g.fill(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
export const glass = () => mk(1024, 832, (g, w, h) => {
  g.clearRect(0, 0, w, h); const poly = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h)); g.fill(); };
  g.filter = 'blur(5px)'; poly('rgba(205,225,150,.13)', [.0, .0], [.33, .0], [.2, .36], [.0, .5]); poly('rgba(205,225,150,.12)', [.1, 1], [.3, .55], [.44, .6], [.4, 1]); poly('rgba(205,225,150,.09)', [.42, 0], [1, 0], [1, .3], [.62, .4]);
  poly('rgba(190,110,30,.34)', [.36, 1], [.5, .6], [.97, .8], [.97, 1]); poly('rgba(235,170,90,.42)', [.5, .59], [.97, .79], [.965, .84], [.52, .65]);
  g.filter = 'blur(2px)'; poly('rgba(245,250,235,.75)', [.08, .34], [.22, .43], [.36, .6], [.33, .64], [.18, .46]); poly('rgba(240,245,235,.32)', [.79, .4], [.97, .5], [.95, .66]); poly('rgba(90,105,60,.75)', [.82, .45], [.94, .52], [.93, .61]);
});
export const screen = () => mk(1024, 832, (g, w, h) => {
  const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#5f6d24'); q.addColorStop(.5, '#6a7a26'); q.addColorStop(1, '#53601c'); g.fillStyle = q; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(20,28,4,.09)'; for (let y = 0; y < h; y += 5) g.fillRect(0, y, w, 1.5); for (let x = 0; x < w; x += 5) g.fillRect(x, 0, 1, h);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const t = (s, x, y, f, sx) => { g.save(); g.translate(x, y); g.scale(sx, 1); g.font = f; g.fillStyle = 'rgba(30,38,8,.3)'; g.fillText(s, 9, 11); g.fillStyle = '#1b2110'; g.fillText(s, 0, 0); g.restore(); };
  t('8', w * .19, h * .43, '700 250px "Segoe UI",Arial,sans-serif', 1); t('ビット', w * .61, h * .37, '600 250px "Yu Gothic","Meiryo","MS Gothic",sans-serif', .86); t('GAME BOX', w * .5, h * .7, 'italic 900 165px "Arial Black","Segoe UI",sans-serif', .92);
});
export const front = () => mk(2048, 660, (g, w, h) => {
  g.fillStyle = '#7391a3'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '30,45,55' : '190,205,215'},${rnd() * .07})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 10 + rnd() * 70, 0, 7); g.fill(); }
  g.strokeStyle = g.fillStyle = '#e9edee'; g.lineWidth = 9; g.textAlign = 'center';
  g.beginPath(); g.roundRect(80, 130, 890, 440, 60); g.stroke(); g.beginPath(); g.moveTo(520, 130); g.lineTo(520, 570); g.stroke(); g.lineWidth = 22; g.beginPath(); g.moveTo(80, 362); g.lineTo(970, 362); g.stroke(); g.lineWidth = 9;
  const t = (s, x, y, z, a = 'center') => { g.font = `700 ${z}px ${F}`; g.textAlign = a; g.fillText(s, x, y); };
  t('MULTI CH INPUT', 520, 100, 58); t('FRONT', 105, 340, 28, 'left'); t('SURROUND', 105, 412, 28, 'left'); t('SUR. BACK', 545, 340, 28, 'left'); t('SUBWOOFER', 545, 412, 28, 'left');
  t('POWER', 1165, 72, 48); t('AUDIO', 1390, 250, 46); g.beginPath(); g.moveTo(1310, 300); g.lineTo(1355, 270); g.lineTo(1355, 288); g.lineTo(1450, 288); g.lineTo(1450, 312); g.lineTo(1355, 312); g.lineTo(1355, 330); g.fill();
  g.beginPath(); g.roundRect(1540, 185, 400, 200, 70); g.stroke(); t('L', 1580, 125, 50); t('AUDIO', 1740, 105, 50); t('R', 1900, 125, 50); g.beginPath(); g.moveTo(1650, 185); g.lineTo(1650, 130); g.lineTo(1830, 130); g.lineTo(1830, 185); g.stroke();
  t('1', 1310, 490, 62); t('2', 1560, 490, 62); t('VIDEO', 1925, 490, 40); g.beginPath(); g.roundRect(1130, 575, 120, 50, 10); g.fill(); g.beginPath(); g.roundRect(1380, 575, 120, 50, 10); g.fill(); g.fillStyle = '#7391a3'; t('CH1', 1190, 612, 36); t('CH2', 1440, 612, 36);
  g.fillStyle = '#e9edee'; t('Professional – 3 channel mixing console', 100, 622, 32, 'left');
});
export const MX = { x: -.372, z: 2.747, w: 2.478, d: 1.872, top: .43, yaw: .105 };
export const KN = [0, 1, 2].flatMap(i => [0, 1, 2].map(j => [-.925 + i * .433, -.456 + j * .433]));
export const top = () => mk(2048, 1536, (g, w, h) => {
  const S = w / MX.w, X = x => (MX.w / 2 - x) * S, Z = z => (MX.d / 2 - z) * h / MX.d;
  g.fillStyle = '#3f8a26'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) { const x = rnd() * w, y = rnd() * h, r = 20 + rnd() * 130, q = g.createRadialGradient(x, y, 0, x, y, r), c = rnd() > .5 ? '12,44,8' : '120,190,80'; q.addColorStop(0, `rgba(${c},${rnd() * .16})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.strokeStyle = g.fillStyle = '#dfeadb'; g.lineWidth = 5; const box = (x0, x1, z0, z1) => { g.beginPath(); g.roundRect(X(x1), Z(z1), (x1 - x0) * S, (z1 - z0) * h / MX.d, 34); g.stroke(); };
  box(-1.13, .2, -.7, .2); box(-1.13, .2, .235, .62); g.beginPath(); g.moveTo(X(-.27), Z(.235)); g.lineTo(X(-.27), Z(.62)); g.stroke();
  const L = ['HIGH', 'MID', 'LOW', 'AUX', 'PAN', 'GAIN', 'FX', 'MIX', 'LEVEL'];
  KN.forEach(([x, z], i) => { for (let a = 0; a < 25; a++) { const q = Math.PI * (.75 + a / 24 * 1.5), c = Math.cos(q), s = Math.sin(q); g.lineWidth = a % 6 ? 3 : 6; g.beginPath(); g.moveTo(X(x) + c * .125 * S, Z(z) + s * .125 * S); g.lineTo(X(x) + c * .15 * S, Z(z) + s * .15 * S); g.stroke(); } g.font = `700 32px ${F}`; g.textAlign = 'center'; g.fillText(L[i], X(x - .12), Z(z) + .165 * S); });
  g.font = `800 84px ${F}`; g.textAlign = 'center'; g.fillText('AMP', X(-.05), Z(-.8)); g.font = `700 32px ${F}`; g.fillText('Professional', X(-.75), Z(.72)); g.fillText('ROBO-MIX 124', X(-.85), Z(.82)); g.fillText('stereo processor', X(.12), Z(.72)); g.font = `600 26px ${F}`; g.fillText('SIGNAL  ·  INPUT', X(-.85), Z(-.76));
  g.fillStyle = '#78899c'; g.fillRect(X(1.0), Z(.8), .6 * S, 1.66 * h / MX.d); g.strokeStyle = '#e2e8ef'; g.lineWidth = 4;
  for (let i = 0; i < 45; i++) { const z = Z(-.66 + i * .029), l = i % 5 ? 45 : 80; g.beginPath(); g.moveTo(X(.96), z); g.lineTo(X(.96) + l, z); g.moveTo(X(.44), z); g.lineTo(X(.44) - l, z); g.stroke(); }
  g.fillStyle = '#e2e8ef'; g.font = `800 60px ${F}`; g.textAlign = 'center'; g.fillText('124 kHz', X(.7), Z(-.76)); g.font = `600 24px ${F}`; g.fillText('MASTER', X(.7), Z(.74));
});
export const pcb = () => mk(1024, 1024, (g, w, h) => {
  g.fillStyle = '#1d4a1a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { let x = Math.round(rnd() * 85) * 12, y = Math.round(rnd() * 85) * 12; g.lineWidth = 3; g.strokeStyle = rnd() > .3 ? '#3d7a2c' : '#a88a3c'; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { if (rnd() > .5) x += (rnd() > .5 ? 1 : -1) * 12 * Math.ceil(rnd() * 7); else y += (rnd() > .5 ? 1 : -1) * 12 * Math.ceil(rnd() * 7); g.lineTo(x, y); } g.stroke(); }
  for (let r = 0; r < 46; r++) { const x = Math.round(rnd() * 70) * 12, y = r < 16 ? 30 + rnd() * 130 : Math.round(rnd() * 85) * 12, n = 6 + rnd() * 16; for (let i = 0; i < n; i++) { g.fillStyle = '#dcc27a'; g.beginPath(); g.arc(x + i * 15, y, 4.5, 0, 7); g.fill(); g.fillStyle = '#14200f'; g.beginPath(); g.arc(x + i * 15, y, 1.8, 0, 7); g.fill(); } }
  g.strokeStyle = 'rgba(230,240,225,.75)'; g.lineWidth = 2; g.fillStyle = 'rgba(230,240,225,.8)'; g.font = '600 17px Arial'; for (let i = 0; i < 40; i++) { const x = rnd() * w, y = rnd() * h; g.strokeRect(x, y, 22 + rnd() * 40, 14 + rnd() * 14); g.fillText(['R', 'C', 'U', 'Q'][i % 4] + (i + 10), x, y - 4); }
  for (const [x, y] of [[80, 150], [420, 60], [640, 40], [970, 50], [40, 700], [970, 960]]) { g.fillStyle = '#d8b660'; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); g.fillStyle = '#5a3f1c'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
});
export const marks = () => mk(1024, 760, (g, w, h) => {
  g.clearRect(0, 0, w, h); const X = x => (x + 1) / 2 * w, Y = y => (1.55 - y) / 1.484 * h; g.fillStyle = g.strokeStyle = '#f7e6c4'; g.lineWidth = 7; g.textAlign = 'center';
  g.font = `700 60px ${F}`; g.fillText('POWER', X(0), Y(1.45)); g.fillText('1', X(.02), Y(.86)); g.fillText('2', X(.36), Y(1.27));
  g.beginPath(); g.moveTo(X(.14), Y(.76)); g.lineTo(X(.09), Y(.84)); g.lineTo(X(.42), Y(1.2)); g.lineTo(X(.5), Y(1.14)); g.stroke();
});

export const wifi = () => mk(128, 128, g => { g.strokeStyle = g.fillStyle = '#f7e2b8'; g.lineWidth = 10; g.lineCap = 'round'; g.translate(64, 96); for (const r of [28, 50, 72]) { g.beginPath(); g.arc(0, 0, r, -2.3, -.84); g.stroke(); } g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); });
