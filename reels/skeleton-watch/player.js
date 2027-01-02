const F = window.film, r = window.app.r, $ = id => document.getElementById(id), app = $('app'), gl = r.getContext(), cv = r.domElement, B = 2 / 3;
const PARTS = [[0, 'Loose parts'], [4 * B, 'First beat'], [7 * B, 'Gears and screws'], [10 * B, 'Through the watch'], [12.5 * B, 'Coming together'], [18 * B, 'In the dark'], [22 * B, 'Close-ups'], [28 * B, 'The watch']];
const svg = s => `<svg viewBox="0 0 24 24" aria-hidden="true">${s}</svg>`, IC = { play: svg('<path class="f" d="M7 4.5v15l12-7.500z"/>'), pause: svg('<path class="f" d="M7 5h3v14H7zM14 5h3v14h-3z"/>'), again: svg('<path d="M4 4v6h6M4.600 10A8 8 0 1 1 4 14"/>'), on: svg('<path class="f" d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'), off: svg('<path class="f" d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>'), loop: svg('<path d="M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4"/>'), full: svg('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'), small: svg('<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>') };
const nap = () => new Promise(f => setTimeout(f)), px = new Uint8Array(4), fin = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px), step = v => { $('fill').style.width = v + '%'; };
const SIZES = [[540, 960], [450, 800], [405, 720], [360, 640], [288, 512]], HQ = { w: 540, h: 960, fps: 30, n: 3 };
const actx = new AudioContext({ latencyHint: 'playback' }), gain = actx.createGain(); gain.connect(actx.destination);
const sound = await fetch(new URL('audio/film.m4a', import.meta.url)).then(x => x.arrayBuffer()).then(x => actx.decodeAudioData(x));
let lv = 1, pos = 0, src = null, at0 = 0, on = false, last = -1, late = 0, seen = 0, shot = -1, shots = null, hq = false, busy = false, moved = 0, rate = 1, again = true, vol = 1, mute = false, drag = false, was = false, touch = false;
$('stage').prepend(cv); const live = () => { F.aa(2); F.taps(16); F.size(...SIZES[lv]); last = -1; };
live();
for (let i = 0; i < F.SHOTS.length; i++) { step(62 + 30 * i / F.SHOTS.length); await nap(); const a = F.SHOTS[i].t, b = F.SHOTS[i + 1]?.t ?? F.END; for (const k of [.02, .5, .9]) { F.frame(a + (b - a) * k); fin(); await nap(); } }
const cost = () => { let m = 0; for (const t of [5.3, 7.5, 11.2, 20]) { F.frame(t); fin(); const s = performance.now(); for (let i = 0; i < 3; i++) { F.frame(t + i / 24); fin(); } m = Math.max(m, (performance.now() - s) / 3); } return m; };
for (lv = 0; lv < SIZES.length - 1; lv++) { live(); step(93 + lv * 2); await nap(); if (cost() < 43) break; }
live();

const now = () => on ? Math.min(F.END, Math.max(0, pos + (actx.currentTime - at0 - (actx.outputLatency || 0)) * rate)) : pos;
const two = document.createElement('canvas'), c2 = two.getContext('2d', { alpha: false }); two.width = HQ.w; two.height = HQ.h; two.hidden = true; cv.after(two);
const ring = new Map(), want = k => { for (let i = k; i < Math.min(k + 14, shots.length); i++) if (!ring.has(i)) { const tag = {}; ring.set(i, tag); createImageBitmap(shots[i]).then(b => ring.get(i) === tag ? ring.set(i, b) : b.close()); } for (const [i, b] of ring) if (i < k || i >= k + 20) { b.close?.(); ring.delete(i); } };
const draw = t => {
  if (hq) { const k = Math.min(shots.length - 1, Math.floor(t * HQ.fps + .001)); want(k); const b = ring.get(k); if (k !== last && b?.close) { c2.drawImage(b, 0, 0); last = k; } return; }
  const fps = 24 / rate, k = Math.floor(t * fps + .001); if (k === last) return;
  if (on && last >= 0) { seen++; if (k > last + 1) late += k - last - 1; }
  const s = F.shotAt(k / fps); if (on && s !== shot && seen > 30 && late / (seen + late) > .15 && lv < SIZES.length - 1) { lv++; late = seen = 0; live(); } shot = s;
  F.frame(Math.min(k / fps, F.END - .002)); last = k;
};
const face = () => { const l = on || drag && was; $('play').innerHTML = l ? IC.pause : IC.play; $('play').ariaLabel = l ? 'Pause' : 'Play'; $('big').hidden = l || busy || drag; };
const cut = () => { if (src) { src.onended = null; try { src.stop(); } catch {} src = null; } };
const stop = () => { if (on) { pos = now(); on = false; } cut(); face(); };
let turn = 0;
const start = async () => {
  if (busy || on) return; const me = ++turn; $('poster').classList.add('off'); if (pos > F.END - .05) pos = 0; if (hq) want(Math.floor(pos * HQ.fps));
  await actx.resume(); if (hq) await new Promise(f => setTimeout(f, 200)); if (me !== turn || on || busy || drag) return;
  cut(); src = actx.createBufferSource(); src.buffer = sound; src.playbackRate.value = rate; src.connect(gain); at0 = actx.currentTime + .06; src.start(at0, pos); on = true; last = -1; late = seen = 0; face();
};
const flip = () => { if (on) { turn++; stop(); } else start(); };
const seek = t => { const w = on; turn++; stop(); pos = Math.min(F.END - .01, Math.max(0, t)); $('poster').classList.add('off'); if (w) start(); };
const speed = v => { const w = on; turn++; stop(); rate = v; last = -1; $('slow').textContent = v === 1 ? '1×' : v === .5 ? '½×' : '¼×'; $('slow').ariaPressed = String(v !== 1); if (w) start(); };
const loud = () => { gain.gain.value = mute ? 0 : vol * vol; $('mute').innerHTML = mute || !vol ? IC.off : IC.on; $('mute').ariaLabel = mute || !vol ? 'Turn the sound on' : 'Mute'; $('vol').value = mute ? 0 : vol; };
const wide = () => document.fullscreenElement ? document.exitFullscreen() : app.requestFullscreen?.().catch(() => {});

const line = $('line'), segs = PARTS.map(([t], i) => { const e = PARTS[i + 1]?.[0] ?? F.END, d = document.createElement('div'); d.className = 'seg'; d.style.left = `${t / F.END * 100}%`; d.style.width = `calc(${(e - t) / F.END * 100}% - ${i < PARTS.length - 1 ? 3 : 0}px)`; d.innerHTML = '<b></b>'; line.prepend(d); return [d.firstChild, t, e]; });
const part = t => PARTS.findLast(p => t >= p[0] - .001)[1], clock = t => `0:${String(Math.floor(t)).padStart(2, '0')}`;
const at = e => { const b = line.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)) * F.END; };
const tip = t => { const b = line.getBoundingClientRect(), i = Math.min(47, Math.floor(t * 2)), x = Math.min(b.width - 60, Math.max(60, t / F.END * b.width)); $('tip').hidden = false; $('tip').style.left = x + 'px'; $('tip').firstElementChild.style.backgroundPosition = `${-(i % 12) * 108}px ${-Math.floor(i / 12) * 192}px`; $('tip').lastElementChild.textContent = `${clock(t)} ${part(t)}`; };
line.onpointerdown = e => { if (busy) return; line.setPointerCapture(e.pointerId); was = on; drag = true; turn++; stop(); pos = Math.min(F.END - .01, at(e)); $('poster').classList.add('off'); tip(pos); face(); };
line.onpointermove = e => { const t = at(e); tip(t); if (drag) pos = Math.min(F.END - .01, t); };
line.onpointerup = line.onpointercancel = e => { if (!drag) return; drag = false; if (e.pointerType !== 'mouse') $('tip').hidden = true; if (was) start(); else face(); };
line.onpointerleave = () => { if (!drag) $('tip').hidden = true; };

const loop = () => {
  requestAnimationFrame(loop); if (busy) return;
  let t = now(); if (on && t >= F.END - .005) { stop(); pos = again ? 0 : F.END - .9; t = pos; if (again) start(); }
  draw(t); for (const [b, s, e] of segs) b.style.width = `${Math.min(1, Math.max(0, (t - s) / (e - s))) * 100}%`;
  $('knob').style.left = `${t / F.END * 100}%`; const c = `${clock(t)} / ${clock(F.END)}`, p = part(t); if ($('time').textContent !== c) { $('time').textContent = c; line.ariaValueNow = t.toFixed(0); line.ariaValueText = `${Math.floor(t)} seconds, ${p}`; } if ($('name').textContent !== p) $('name').textContent = p;
  app.classList.toggle('quiet', on && performance.now() - moved > 2200 && !$('info').open);
};
const show = v => { hq = v; last = -1; cv.hidden = v; two.hidden = !v; $('sharp').ariaPressed = String(v); $('sharp').textContent = v ? 'Sharper: on' : 'Sharper'; if (!v) live(); };
const sharpen = async () => {
  if (busy) { busy = false; return; } const w = on, keep = now(); turn++; stop();
  if (shots) { show(!hq); pos = keep; if (w) start(); return; }
  busy = true; face(); $('poster').classList.add('off'); F.aa(4); F.taps(48); F.size(HQ.w, HQ.h); const N = Math.floor(F.END * HQ.fps), a = [], s = performance.now(); $('sharp').textContent = 'Stop, 0%';
  for (let i = 0; i < N && busy; i++) { F.frame(i / HQ.fps, HQ.n, .55 / HQ.fps); a.push(await new Promise(f => cv.toBlob(f, 'image/jpeg', .93))); if (i % 5 === 4) { const m = (performance.now() - s) / (i + 1) * (N - i - 1) / 6e4; $('sharp').textContent = `Stop, ${Math.round(i / N * 100)}%, ${m < 1 ? 'under 1' : Math.ceil(m)} min left`; } }
  const done = a.length === N; busy = false; if (done) { shots = a; show(true); pos = 0; want(0); } else show(false); face();
};
for (const [id, k] of [['again', 'again'], ['loop', 'loop'], ['full', 'full'], ['big', 'play']]) $(id).innerHTML = IC[k];
$('play').onclick = flip; $('again').onclick = () => { seek(0); start(); }; $('mute').onclick = () => { mute = !mute; if (!mute && !vol) vol = 1; loud(); }; $('vol').oninput = e => { vol = +e.target.value; mute = false; loud(); };
$('slow').onclick = () => speed(rate === 1 ? .5 : rate === .5 ? .25 : 1); $('loop').onclick = () => { again = !again; $('loop').ariaPressed = String(again); }; $('sharp').onclick = sharpen; $('full').onclick = wide; if (!app.requestFullscreen) $('full').hidden = true;
$('big').onclick = e => { e.stopPropagation(); start(); }; $('stage').onclick = e => { if (!e.target.closest('#info')) { if ($('info').open) $('info').open = false; else if (!busy) { if (touch && on && app.classList.contains('quiet')) return; flip(); } } }; $('stage').ondblclick = e => { if (!e.target.closest('#info,#big')) wide(); };
document.onfullscreenchange = () => { const f = !!document.fullscreenElement; $('full').innerHTML = f ? IC.small : IC.full; $('full').ariaLabel = f ? 'Leave full screen' : 'Full screen'; };
addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; }, true); for (const n of ['pointermove', 'pointerup', 'keydown']) addEventListener(n, () => { moved = performance.now(); });
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || busy) return; const k = e.key.toLowerCase(), tag = e.target.tagName; if (k === ' ' && /BUTTON|SUMMARY|A/.test(tag) || tag === 'INPUT' && k.startsWith('arrow')) return;
  const f = { ' ': flip, k: flip, arrowright: () => seek(now() + 1), arrowleft: () => seek(now() - 1), '.': () => { stop(); seek(pos + 1 / 24); }, ',': () => { stop(); seek(pos - 1 / 24); }, arrowup: () => { vol = Math.min(1, vol + .1); mute = false; loud(); }, arrowdown: () => { vol = Math.max(0, vol - .1); mute = false; loud(); }, m: () => $('mute').click(), l: () => $('loop').click(), s: () => $('slow').click(), f: wide, 0: () => seek(0), home: () => seek(0) }[k]; if (f) { e.preventDefault(); f(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && !busy) { turn++; stop(); } });
loud(); face(); step(100); $('load').hidden = true; app.classList.remove('wait'); loop();
window.player = { start, stop, seek, speed, get info() { return { size: SIZES[lv], late, seen, t: now(), on, hq, rate, again, gain: gain.gain.value }; } };
