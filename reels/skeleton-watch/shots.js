const lerp = (a, b, k) => a + (b - a) * k, mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), pr = (t, a, b) => cl((t - a) / (b - a)), io = k => k * k * (3 - 2 * k), out = k => 1 - (1 - k) ** 3;
const B = 2 / 3, S = B / 4;
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 100003; return k => { const v = Math.sin(h * 12.9898 + k * 78.233) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; }; };

const LAY = [
  [/^(screws|screwwalls|screwfloor|screwhole\d)$/, 62, 27], [/^crystal$/, 56, 26], [/^blackring$/, 50, 24], [/^minutehand$/, 45, 22], [/^hourhand$/, 41, 21], [/^secondhand$/, 37, 20], [/^dialseat$/, 30, 18],
  [/^(case|white|oring|seat|band|gap|tube|tubering|Group)$/, 18, 16], [/^(hourwheel|cannon|cover|zplate|zarm|frontscrews|frontscrewsslot|minutewheel|settinglever|shockfront|shockjewel|shockpivot|chaton|chatonring|jewelsfront)$/, 8, 12],
  [/^(barrel|wall|holder|winding|setting|yoke|yokebase|wirespring|rivets|dowels|guessbrass|guesspin|lowpost|pillars)$/, -6, 2], [/^(centrewheel|palletcock|lever|smallscrews|smallscrewsslot)$/, -13, 4], [/^(thirdwheel|fourthwheel|escapewheel|jewelseats|jewelcups)$/, -18, 5],
  [/^(balance|balGroup)$/, -24, 6], [/^(barrelbridge|trainbridge|balancecock)$/, -31, 8], [/^(ratchet|crownwheel|regulator|regulatorpin|regcut|shockback|balancejewel|jewelsback|pivots|studpins)$/, -38, 10], [/^(backscrews|backscrewsslot|casescrews|casescrewsslot)$/, -45, 11],
  [/^(ring|ringin|well|notch\d|backglass)$/, -54, 14],
];
const memo = {}, lay = n => memo[n] ??= LAY.find(l => l[0].test(n)) || [0, 0, 0];
const fall = (t, hit, d = .42) => 1 - pr(t, hit - d, hit) ** 3;
const STACK0 = 10 * B, stackHit = n => STACK0 + 2.5 * B + lay(n)[2] * S * .62;
const stack = t => n => { const z = lay(n)[1]; if (n === 'strap12' || n === 'strap6') return { hide: true }; return { off: [0, 0, z * 1.05 * fall(t, stackHit(n), .5) * out(pr(t, STACK0 - .5, STACK0 + 1.1))], rot: [0, 0, 1, z * .006 * fall(t, stackHit(n), .5)] }; };
const field = (t, sp = 1) => n => { const h = hash(n); if (/^strap|^(holder|wall|well|gap|seat|mainplate|dialseat|case|white|blackring|oring|band|ring|ringin|backglass)$/.test(n)) return { hide: true }; const r = 15 * sp; return { off: [h(1) * r, Math.abs(h(2)) * r * 1.9 - 7, h(3) * r * 1.7 + t * 1.2], rot: [h(4), h(5), h(6), h(7) * 2.6 + t * (.25 + .3 * h(8))] }; };
const drop = (t, hits, show) => n => { for (const [re, hit, z, turn] of hits) if (re.test(n)) { const e = fall(t, hit); return { off: [0, 0, z * e], rot: turn ? [0, 0, 1, turn * e] : null }; } return show && !show.test(n) ? { hide: true } : null; };

const BASE = /^(mainplate|lever|palletcock|escapewheel|balance|balGroup|chaton|chatonring|jewelseats|wall|dowels|smallscrews|smallscrewsslot|arcbridge|barrel)$/, BASE2 = /^(mainplate|lever|palletcock|escapewheel|balance|balGroup|chaton|jewelseats|wall|dowels|arcbridge|smallscrews|smallscrewsslot)$/;
const GEARS = [[/^barrel$/, 7.25 * B, [26, 18, -12], [.4, .8, 1], 5], [/^centrewheel$/, 7.5 * B, [-24, 10, -20], [1, .3, .6], -6], [/^thirdwheel$/, 7.75 * B, [22, -14, -16], [.3, 1, .7], 7], [/^fourthwheel$/, 8 * B, [-12, -20, -18], [.8, -.4, 1], -7]];
const BRIDGES = [[/^(barrelbridge|ratchet|crownwheel)$/, 8.5 * B, [24, 16, -14], [.6, 1, .2], 2.4], [/^(balancecock|regulator|regulatorpin|regcut|shockback|balancejewel|studpins)$/, 8.75 * B, [-26, 8, -15], [.3, -1, .4], 2.6], [/^trainbridge$/, 9 * B, [4, -24, -17], [1, .2, .3], -2.6], [/^(jewelsback|jewelcups|pivots)$/, 9.12 * B, [0, 0, -18], [0, 0, 1], 5]];
const SCREWS = [[/^backscrews/, 9.55 * B, [0, 0, -13], [0, 0, 1], 9], [/^casescrews/, 9.8 * B, [0, 0, -15], [0, 0, 1], -7]];
const fly = (t, L, show, hide) => n => { for (const [re, hit, f, ax, turn] of L) if (re.test(n)) { const k = pr(t, hit - .62, hit), e = 1 - k ** 2.4, w = Math.sin(Math.PI * Math.min(1, k)) * .28; if (t < hit - .62) return { hide: true }; return { off: [f[0] * e - f[1] * w, f[1] * e + f[0] * w, f[2] * Math.min(1, e * 1.25)], rot: [...ax, turn * e] }; } return show && !show.test(n) || hide && hide.test(n) ? { hide: true } : null; };
const RINGS = /^(case|white|oring|seat|band|gap|tube|tubering|Group|blackring|dialseat|ring|ringin|well|notch\d|backglass)$/;
const gyro = (t, sp, tilt) => n => {
  const [, z, i] = lay(n); if (/^strap/.test(n)) return { hide: true };
  const e = 1 - pr(t, stackHit(n) - .8, stackHit(n)) ** 2.6, sgn = i % 2 ? 1 : -1, off = [0, 0, z * 1.05 * sp * e]; if (!z) return { off };
  if (RINGS.test(n)) return { off, about: [0, 0, 0], rot: [Math.cos(i), Math.sin(i), .25, sgn * tilt * e * (1.15 + .8 * Math.sin(t * 1.5 + i))] };
  const a = (i * 1.3 + t * 1.5) * sgn, r = 11 * e * tilt; return { off: [Math.cos(a) * r, Math.sin(a) * r, off[2]], rot: [Math.cos(i * 2), Math.sin(i * 2), .8, sgn * tilt * e * (2 + t * 1.2)] };
};
const LN = [2, 4, 5, 6, 8, 10, 11, 12, 14, 16, 18, 20, 21, 22, 24, 26, 27];
export const HITS = [
  [5.5 * B, .9, [-7.7, -1.4, -4.3], 11, 7], [7.25 * B, .5, [2.3, 7.2, -4], 13, 6], [7.5 * B, .6, [0, 0, -4.9], 13, 4], [7.75 * B, .7, [2.3, -4.5, -4.3], 13, 3], [8 * B, .9, [0, -7.8, -3.5], 15, 3],
  [8.5 * B, .6, [4.4, 2.4, -6], 15, 10], [8.75 * B, .6, [-10.8, 3.7, -6], 15, 6], [9 * B, 1, [-1.8, -10, -6], 17, 9], [9.55 * B, .5, [.2, .6, -6.2], 13, 11], [9.8 * B, .8, [4.4, .1, -6.2], 13, 13],
  ...LN.map(i => [STACK0 + 2.5 * B + i * S * .62, i === 27 ? 1.9 : i === 16 ? 1.2 : .28 + .012 * i, [0, 0, i < 12 ? -5 : 0], i === 27 ? 90 : 38, i < 12 ? 13 : 19]),
];
const BLACK = { back: 1, glow: '#1a2228', sun: [.5, .55, .5], fog: 0, far: 600, env: 'knife', sat: .9 }, MACRO = { ...BLACK, glow: '#0c1114', ap: .03, mx: .02 };
const BACKUP = [0, 1, 0], FIN = { ...BLACK, strap: 1, glass: 1, dustR: 60 };
const NOSTACK = /^(ring|ringin|well|notch\d|backglass|case|white|oring|seat|band|gap|tube|tubering|Group|strap12|strap6|screws|screwwalls|screwfloor|screwhole\d|blackring|dialseat|minutehand|hourhand|secondhand)$/;
const inMove = f => n => NOSTACK.test(n) ? { hide: true } : f(n);

export const SHOTS = [
  { t: 0, n: 'field', f: (u, d, k) => ({ ...MACRO, strap: 1, glass: 1, pos: [lerp(-7, 5, k), lerp(-34, -27, k), lerp(-18, -12, k)], to: [0, 0, -4], up: [0, 0, 1], fov: 46, near: 1, ap: .016, mx: .014, focus: 27, lum: lerp(.25, 1.1, io(pr(u, 0, .8))), sweep: lerp(-1.2, .5, k), dustR: 30, clock: 5, rig: field(u) }) },
  { t: 4 * B, n: 'balance', f: (u, d, k) => ({ ...MACRO, strap: 1, glass: 1, pos: mix([-25, -17, -17], [-19, -19, -12], k * k), to: [-7.4, -1.6, -4.6], fov: 36, near: 1, ap: .03, lum: 1.15, sweep: lerp(-.7, .9, k), dustR: 20, clock: u < 1.5 * B ? 5 : 5 + (u - 1.5 * B), rig: inMove(drop(u, [[/^balance$|^balGroup$/, 1.5 * B, -15, 1.6]], BASE)) }) },
  { t: 6 * B, n: 'pulse', f: (u, d, k) => ({ ...MACRO, strap: 1, glass: 1, pos: mix([-17, -15, -17], [-9, -18, -14], k), to: mix([-6.6, -3.6, -3.4], [-5, -5, -3], k), fov: 27, near: .5, ap: .03, lum: 1.25, sweep: lerp(.9, -.7, k), dustR: 12, clock: 5.35 + u, rig: inMove(n => /^(mainplate|lever|escapewheel|balance|balGroup|chaton|chatonring|jewelseats|dowels|arcbridge|barrel)$/.test(n) ? null : { hide: true }) }) },
  { t: 7 * B, n: 'wheels', f: (u, d, k) => { const a = lerp(.95, -.1, io(k)); return { ...MACRO, strap: 1, glass: 1, pos: [Math.sin(a) * 27, -4 - Math.cos(a) * 25, lerp(-20, -12, k)], to: [0, -3.5, lerp(-6, -4, k)], fov: 38, near: 1, lum: 1.2, ap: .024, sweep: lerp(1, -.9, k), dustR: 20, clock: 6.5 + u, rig: inMove(fly(u + 7 * B, GEARS, BASE2)) }; } },
  { t: 8.25 * B, n: 'bridge', f: (u, d, k) => { const a = lerp(-.75, .1, out(k)); return { ...MACRO, strap: 1, glass: 1, pos: [Math.sin(a) * 30, -3 - Math.cos(a) * 27, lerp(-27, -21, k)], to: [-.5, -3.5, -5.6], fov: 38, near: 1, ap: .022, lum: 1, sweep: lerp(-1, .8, k), dustR: 20, clock: 7.6 + u, rig: inMove(fly(u + 8.25 * B, BRIDGES, null, /screws/)) }; } },
  { t: 9.2 * B, n: 'screws', f: (u, d, k) => { const a = lerp(.5, -.25, k); return { ...MACRO, strap: 1, glass: 1, pos: [-2 + Math.sin(a) * 17, -6 - Math.cos(a) * 15, lerp(-24, -18, k)], to: [-1.5, -5.5, -6.2], fov: 42, near: .5, ap: .022, lum: .62, roll: lerp(-.25, .12, k), sweep: lerp(-.9, .9, k), dustR: 16, clock: 8.4 + u, rig: inMove(fly(u + 9.2 * B, SCREWS)) }; } },
  { t: STACK0, n: 'through', f: (u, d, k) => { const e = lerp(k, k * k, .55), z = lerp(126, 19, e), a = lerp(0, .9, k); return { ...BLACK, strap: 0, glass: 1, pos: [Math.cos(a) * lerp(9, 6.5, e), Math.sin(a) * lerp(9, 6.5, e), z], to: [lerp(2, 0, e), lerp(2, -1, e), z - 40], up: [Math.sin(a * 1.4), Math.cos(a * 1.4), 0], fov: 74, near: .4, far: 400, focus: 22, ap: .014, mx: .016, lum: 1, sweep: lerp(-1.2, 1.4, k), dustR: 46, clock: 9 + u, rig: gyro(u + STACK0, 2.1, .35) }; } },
  { t: 12.5 * B, n: 'gyro', f: (u, d, k) => { const a = lerp(-1.1, .75, k), D = lerp(190, 138, io(k)), e = lerp(.16, .5, k); return { ...BLACK, strap: 0, glass: 1, pos: [Math.sin(a) * D * Math.cos(e), -Math.cos(a) * D * Math.cos(e), Math.sin(e) * D], to: [0, 0, lerp(-4, 5, k)], up: [0, 0, 1], fov: 38, near: 20, ap: .03, mx: .008, lum: .85, sweep: lerp(-1.3, 1.3, k), dustR: 110, clock: 10.6 + u, rig: gyro(u + 12.5 * B, 1, 1) }; } },
  { t: 15 * B, n: 'slam', f: (u, d, k) => { const a = lerp(.5, -.35, k); return { ...BLACK, strap: 0, glass: 1, glow: '#10161a', pos: [Math.sin(a) * 46, -Math.cos(a) * 42, lerp(25, 31, k)], to: [0, -1, lerp(4, 0, out(k))], up: [0, 0, 1], fov: 46, near: 2, ap: .03, mx: .012, lum: .85, sweep: lerp(1.1, -.8, k), dustR: 50, clock: 12.2 + u, rig: gyro(u + 15 * B, .9, .5) }; } },
  { t: 16.2 * B, n: 'lock', f: (u, d, k) => { const h = .48 * B, q = pr(u, h, d), a = lerp(.35, .95, k), D = u < h ? lerp(108, 96, u / h) : lerp(96, 142, out(q)), e = lerp(.72, .6, k); return { ...BLACK, strap: 0, glass: 1, pos: [Math.sin(a) * D * Math.cos(e), -Math.cos(a) * D * Math.cos(e), Math.sin(e) * D], to: [0, 0, -3], up: [0, 0, 1], fov: 34, near: 20, ap: .03, mx: .007, lum: .72, sweep: lerp(-.6, 1, k), dustR: 100, clock: 13 + u, rig: gyro(u + 16.2 * B, .8, .3) }; } },
  { t: 18 * B, n: 'dark', f: (u, d, k) => ({ ...FIN, glow: '#000000', pos: [-34, -70, 92], to: [0, -2, -5], up: BACKUP, fov: 36, near: 20, ap: .02, mx: .008, env: 'line', bloom: .1, lum: .9 * Math.max(0, Math.sin(Math.PI * pr(u, .25, d))) ** .6, sweep: lerp(-1.7, 1.5, io(pr(u, .2, d))), clock: 12 + u }) },
  { t: 22 * B, n: 'hands', f: (u, d, k) => ({ ...FIN, ...MACRO, dustR: 14, pos: mix([7, -20, 9], [4, -21, 7.6], out(k)), to: [.2, -6.6, -.4], up: BACKUP, fov: 34, near: 1, ap: .02, lum: .7, sweep: lerp(-.8, .5, k), clock: 20 + u }) },
  { t: 23.5 * B, n: 'crown', f: (u, d, k) => ({ ...FIN, ...MACRO, dustR: 20, pos: mix([44, -19, 15], [41, -14, 18], out(k)), to: [18, 0, -2.6], up: BACKUP, fov: 32, near: 2, ap: .03, mx: .012, lum: .42, sweep: lerp(-1.1, .1, k), clock: 21 + u }) },
  { t: 25 * B, n: 'edge', f: (u, d, k) => ({ ...FIN, ...MACRO, dustR: 20, pos: mix([-36, -32, 20], [-29, -37, 18], out(k)), to: [-6, -8, 0], up: [0, 0, 1], fov: 34, near: 2, ap: .018, mx: .012, lum: .7, sweep: lerp(.9, -.5, k), clock: 22 + u }) },
  { t: 26.5 * B, n: 'back', f: (u, d, k) => ({ ...FIN, ...MACRO, strap: 0, dustR: 18, pos: mix([13, -24, -25], [7, -26, -23], out(k)), to: [-1.5, -1, -6], up: BACKUP, fov: 38, near: 2, ap: .022, mx: .014, lum: .75, sweep: lerp(-.9, .7, k), clock: 23 + u }) },
  { t: 28 * B, n: 'hero', f: (u, d, k) => { const a = lerp(.75, -.3, out(pr(u, 0, d))), D = lerp(118, 134, out(k)); return { ...FIN, env: 'show', glow: '#222c33', sun: [.5, .55, .42], pos: [Math.sin(a) * D, lerp(-34, -16, out(k)), Math.cos(a) * D - 6], to: [0, lerp(-8, -15, k), -7], up: BACKUP, fov: 41, near: 30, ap: .02, mx: .01, lum: 1, sweep: lerp(-1.5, .1, out(k)), dustR: 90, clock: 30 + u, ex: io(pr(u, 0, .12)) * (1 - io(pr(u, d - .7, d - .1))) }; } },
];
export const END = 36 * B;

const line = (x, s, Y, t, a, b, w, z, tr, al) => { const k = io(pr(t, a, a + .9)) * (1 - io(pr(t, b - .5, b))); if (k <= 0) return; x.save(); x.font = `${w} ${z}px Mont`; x.letterSpacing = `${tr + (1 - out(pr(t, a, a + 2))) * 10}px`; x.textAlign = 'center'; x.globalAlpha = k * al; x.fillStyle = '#eef0f0'; x.fillText(s, 540 + tr / 2, Y); x.restore(); };
export const drawType = (x, t) => {
  const e = 28 * B; line(x, 'ARTEMIS', 1650, t, e + 1.2, END - .3, 500, 74, 34, 1); line(x, 'TITANIUM', 1714, t, e + 1.6, END - .3, 400, 30, 20, .75);
  line(x, 'Unofficial concept film. Watch design: Zelos.', 1812, t, e + 2, END - .3, 400, 21, 1, .5); line(x, 'Escapement parts adapted from C. Yamahata, CC BY 4.0', 1844, t, e + 2, END - .3, 400, 21, 1, .5);
};
