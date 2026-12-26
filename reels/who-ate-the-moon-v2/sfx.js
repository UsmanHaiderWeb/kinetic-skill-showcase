'use strict';
const SFXK = {
  nb(ac) {
    if (ac.__nb) return ac.__nb;
    const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = nb.getChannelData(0), r = rng(97);
    for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
    return ac.__nb = nb;
  },
  env(ac, g, t0, a, peak, dec) { g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(peak, t0 + a); g.gain.exponentialRampToValueAtTime(.0001, t0 + a + dec); },
  noise(ac, out, t0, dur, filt, f0, f1, q, peak, a = .005) {
    const s = ac.createBufferSource(); s.buffer = SFXK.nb(ac); s.loop = true;
    const bf = ac.createBiquadFilter(); bf.type = filt; bf.Q.value = q; bf.frequency.setValueAtTime(f0, t0); if (f1) bf.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    const g = ac.createGain(); SFXK.env(ac, g, t0, a, peak, dur); s.connect(bf); bf.connect(g); g.connect(out);
    s.start(t0, (t0 * 7.31) % 1.5); s.stop(t0 + a + dur + .05);
  },
  tone(ac, out, t0, dur, type, f0, f1, peak, a = .004) {
    const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t0); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    const g = ac.createGain(); SFXK.env(ac, g, t0, a, peak, dur); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + a + dur + .05);
  },
  sweep(ac, out, t0, dur, pts, q, peak, attack) {
    const s = ac.createBufferSource(); s.buffer = SFXK.nb(ac); s.loop = true;
    const bf = ac.createBiquadFilter(); bf.type = 'bandpass'; bf.Q.value = q;
    bf.frequency.setValueAtTime(pts[0][1], t0); pts.slice(1).forEach(([k, f]) => bf.frequency.exponentialRampToValueAtTime(f, t0 + k * dur));
    const g = ac.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(peak, t0 + attack * dur); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    s.connect(bf); bf.connect(g); g.connect(out); s.start(t0, (t0 * 3.7) % 1.5); s.stop(t0 + dur + .05);
  },
};
const SOUNDS = {
  key: (ac, o, t, k) => { SFXK.noise(ac, o, t, .035, 'bandpass', 3800, 0, 1.2, .5 * k); SFXK.tone(ac, o, t, .05, 'sine', 190, 80, .45 * k); },
  type: (ac, o, t, k) => SFXK.noise(ac, o, t, .018, 'highpass', 2600 + (t * 977 % 1) * 1800, 0, .7, .22 * k),
  whoosh: (ac, o, t, k, d) => SFXK.sweep(ac, o, t, d || .6, [[0, 260], [.37, 2600], [1, 500]], 1.1, .42 * k, .33),
  riser: (ac, o, t, k, d) => { d = d || 1.5; SFXK.sweep(ac, o, t, d, [[0, 220], [1, 5200]], 2, .4 * k, .97); SFXK.tone(ac, o, t, d, 'sawtooth', 90, 420, .05 * k, d * .9); },
  impact: (ac, o, t, k) => { SFXK.tone(ac, o, t, .55, 'sine', 95, 32, .95 * k); SFXK.noise(ac, o, t, .18, 'lowpass', 1400, 200, .7, .55 * k); },
  glitch: (ac, o, t, k, d) => { d = d || .25; const r = rng(Math.floor(t * 1000)); for (let i = 0; i < Math.max(3, Math.round(d / .03)); i++) { if (r() < .3) continue; SFXK.tone(ac, o, t + i * .03, .025, 'square', 200 + r() * 2400, 0, .07 * k, .002); } SFXK.noise(ac, o, t, d, 'highpass', 5000, 0, .5, .12 * k); },
  tick: (ac, o, t, k) => { SFXK.tone(ac, o, t, .03, 'sine', 1900, 0, .25 * k); SFXK.noise(ac, o, t, .012, 'highpass', 6000, 0, .5, .15 * k); },
  roll: (ac, o, t, k, d) => { d = d || 1; let tt = 0, iv = .028; while (tt < d) { SFXK.tone(ac, o, t + tt, .02, 'sine', 1500 + (tt * 1e3 % 300), 0, .14 * k); tt += iv; iv = .028 + .16 * Math.pow(tt / d, 2.4); } },
  pop: (ac, o, t, k) => SFXK.tone(ac, o, t, .08, 'sine', 520, 1250, .35 * k),
  rustle: (ac, o, t, k) => { SFXK.noise(ac, o, t, .22, 'bandpass', 2600, 4800, 1.4, .3 * k, .02); SFXK.noise(ac, o, t + .06, .16, 'bandpass', 3800, 2200, 1.6, .2 * k, .02); },
  thunder: (ac, o, t, k) => { SFXK.noise(ac, o, t, 2.4, 'lowpass', 500, 90, .7, .9 * k, .03); SFXK.noise(ac, o, t + .05, .5, 'lowpass', 1800, 300, .8, .5 * k, .005); SFXK.tone(ac, o, t, 1.2, 'sine', 55, 32, .5 * k, .02); },
  knock: (ac, o, t, k) => { SFXK.tone(ac, o, t, .09, 'sine', 240, 150, .8 * k, .002); SFXK.noise(ac, o, t, .05, 'bandpass', 1400, 0, 2.5, .5 * k, .001); },
  drip: (ac, o, t, k) => { SFXK.tone(ac, o, t, .12, 'sine', 900, 2400, .45 * k, .002); },
  splat: (ac, o, t, k) => { SFXK.noise(ac, o, t, .35, 'lowpass', 1600, 220, .9, .9 * k, .003); SFXK.tone(ac, o, t, .25, 'sine', 160, 60, .6 * k, .003); },
  buzz: (ac, o, t, k) => { SFXK.tone(ac, o, t, .32, 'square', 130, 120, .12 * k, .005); SFXK.tone(ac, o, t, .32, 'square', 134, 124, .1 * k, .005); },
  crack: (ac, o, t, k) => { SFXK.noise(ac, o, t, .3, 'highpass', 1800, 0, .7, 1 * k, .001); SFXK.noise(ac, o, t + .04, .5, 'bandpass', 900, 300, 1.2, .6 * k, .001); },
  bonk: (ac, o, t, k) => { SFXK.tone(ac, o, t, .5, 'sine', 180, 520, .7 * k, .003); SFXK.tone(ac, o, t + .12, .5, 'sine', 520, 260, .4 * k, .003); SFXK.noise(ac, o, t, .1, 'bandpass', 900, 0, 2, .6 * k, .001); },
  chomp: (ac, o, t, k) => { SFXK.noise(ac, o, t, .07, 'bandpass', 1800, 900, 1.8, .9 * k, .001); SFXK.tone(ac, o, t, .09, 'sine', 210, 90, .7 * k, .002); SFXK.noise(ac, o, t + .1, .06, 'bandpass', 2400, 1200, 2, .5 * k, .001); SFXK.noise(ac, o, t + .19, .05, 'bandpass', 2200, 1100, 2, .35 * k, .001); },
  scratch: (ac, o, t, k) => { for (let i = 0; i < 3; i++) SFXK.noise(ac, o, t + i * .09, .07, 'bandpass', 3200 + i * 500, 1600, 3, .35 * k, .004); },
  boing: (ac, o, t, k) => { SFXK.tone(ac, o, t, .45, 'sine', 140, 420, .55 * k, .003); SFXK.tone(ac, o, t + .05, .4, 'triangle', 280, 760, .12 * k, .003); },
  chime: (ac, o, t, k) => { SFXK.tone(ac, o, t, 1.4, 'sine', 880, 0, .22 * k, .01); SFXK.tone(ac, o, t + .06, 1.6, 'sine', 1318.5, 0, .16 * k, .01); SFXK.tone(ac, o, t, .9, 'triangle', 440, 0, .08 * k, .01); },
};
const SFXMIX = { gain: .55 };
function sfxBus(ac) {
  const g = ac.createGain(); g.gain.value = SFXMIX.gain;
  const c = ac.createDynamicsCompressor(); g.connect(c); c.connect(ac.destination);
  return g;
}
function sfxPlay(ac, out, c, at) { const f = SOUNDS[c[1]]; if (f) f(ac, out, at, c[2], c[3]); }
async function sfxRender(from, to) {
  const sr = 44100, len = Math.max(1, Math.ceil((to - from + 2) * sr));
  const ac = new OfflineAudioContext(2, len, sr), out = sfxBus(ac);
  SFX.filter(c => c[0] >= from && c[0] < to).forEach(c => sfxPlay(ac, out, c, c[0] - from));
  const buf = await ac.startRendering();
  const n = buf.length, ch = [buf.getChannelData(0), buf.getChannelData(1)], dv = new DataView(new ArrayBuffer(44 + n * 4));
  const w = (o, s) => [...s].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); dv.setUint32(4, 36 + n * 4, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true);
  dv.setUint32(24, sr, true); dv.setUint32(28, sr * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 4, true);
  for (let i = 0, o = 44; i < n; i++) for (let c = 0; c < 2; c++, o += 2) dv.setInt16(o, Math.max(-1, Math.min(1, ch[c][i])) * 32767, true);
  const bytes = new Uint8Array(dv.buffer); let s = '';
  for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
  return btoa(s);
}
