'use strict';
(async () => {
  const HAS_PHONE = typeof renderPhone === 'function';
  await loadFonts();
  await loadClips();
  const q = new URLSearchParams(location.search);
  const TEND = typeof REEL_END !== 'undefined' ? REEL_END : END, WT = typeof warpT === 'function' ? warpT : (x => x), WR = typeof warpRate === 'function' ? warpRate : (() => 1);

  if (q.has('export')) {
    setupScreen(+(q.get('res') || 1));
    if (HAS_PHONE) setupPhone(+(q.get('pres') || 1.5));
    window.exportFrame = async (f, N) => {
      await syncClips(f / FPS);
      const t = f / FPS, scr = renderScreen(t, N);
      const s = scr.toDataURL('image/jpeg', .95);
      const p = HAS_PHONE ? renderPhone(scr, t).toDataURL('image/jpeg', .95) : null;
      return [s, p];
    };
    window.sheet = async (times, N, mode) => {
      const cols = 6, tw = 320, th = mode === 'phone' ? 568 : 180, lab = 16;
      const c = mk(cols * tw, Math.ceil(times.length / cols) * (th + lab)), g = c.getContext('2d');
      g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < times.length; i++) {
        const t = times[i];
        await syncClips(t);
        const scr = renderScreen(t, N);
        const img = mode === 'phone' && HAS_PHONE ? renderPhone(scr, t) : scr;
        const x = (i % cols) * tw, y = Math.floor(i / cols) * (th + lab);
        g.drawImage(img, x, y + lab, tw, th);
        g.fillStyle = '#ff0'; g.font = '12px monospace'; g.fillText(t.toFixed(2) + ' ' + SHOTS[shotIndex(WT(t))].name, x + 3, y + 12);
      }
      return c.toDataURL('image/jpeg', .9);
    };
    window.still = async (t, N, mode) => {
      await syncClips(t);
      const scr = renderScreen(t, N);
      return (mode === 'phone' && HAS_PHONE ? renderPhone(scr, t) : scr).toDataURL('image/jpeg', .92);
    };
    window.__ready = true;
    return;
  }

  const view = document.getElementById('view'), vx = view.getContext('2d');
  const audio = document.getElementById('audio');
  const scrub = document.getElementById('scrub'), time = document.getElementById('time'), list = document.getElementById('shots');
  const btnPlay = document.getElementById('play'), selView = document.getElementById('mode'), selQ = document.getElementById('quality');
  const A = clamp(+(q.get('from') || 0), 0, TEND), B = clamp(+(q.get('to') || TEND), A + .1, TEND);
  let t = A, playing = false, mode = q.get('view') === 'phone' && HAS_PHONE ? 'phone' : 'screen', N = 1, fpsAvg = 30, last = performance.now();
  if (!HAS_PHONE) selView.querySelector('option[value=phone]').remove();
  selView.value = mode;
  const audOk = () => audio.readyState >= 2 && !audio.error;
  { const u = await blobURL(audio.getAttribute('src')); if (u !== audio.getAttribute('src')) { audio.src = u; await new Promise(r => { audio.addEventListener('loadeddata', r, { once: true }); audio.addEventListener('error', r, { once: true }); setTimeout(r, 8000); }); } }
  let clk = { t0: 0, base: 0 }, lastFr = -1;
  const SFX_ON = q.get('sfx') !== '0' && typeof SFX !== 'undefined';
  let AC = null, MG = null, NB = null, sfxLast = 0;
  function acInit() {
    if (!SFX_ON) return;
    if (!AC) {
      AC = new AudioContext(); MG = AC.createGain(); MG.gain.value = .55;
      const cmp = AC.createDynamicsCompressor(); MG.connect(cmp); cmp.connect(AC.destination);
      NB = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (AC.state === 'suspended') AC.resume();
  }
  function env(g, t0, a, peak, dec) { g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(peak, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + dec); }
  function noise(t0, dur, filt, f0, f1, q, peak, a = .005) {
    const src = AC.createBufferSource(); src.buffer = NB; src.loop = true;
    const bf = AC.createBiquadFilter(); bf.type = filt; bf.Q.value = q; bf.frequency.setValueAtTime(f0, t0); if (f1) bf.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    const g = AC.createGain(); env(g, t0, a, peak, dur); src.connect(bf); bf.connect(g); g.connect(MG); src.start(t0, Math.random()); src.stop(t0 + a + dur + .05);
    return bf;
  }
  function tone(t0, dur, type, f0, f1, peak, a = .004) {
    const o = AC.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t0); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    const g = AC.createGain(); env(g, t0, a, peak, dur); o.connect(g); g.connect(MG); o.start(t0); o.stop(t0 + a + dur + .05);
  }
  function sfx(type, k, d) {
    const n = AC.currentTime + .01;
    if (type === 'key') { noise(n, .035, 'bandpass', 3800, 0, 1.2, .5 * k); tone(n, .05, 'sine', 190, 80, .45 * k); }
    else if (type === 'type') noise(n, .018, 'highpass', 2600 + Math.random() * 1800, 0, .7, .22 * k);
    else if (type === 'whoosh') { const s0 = AC.createBufferSource(); s0.buffer = NB; s0.loop = true; const bf = AC.createBiquadFilter(); bf.type = 'bandpass'; bf.Q.value = 1.1; bf.frequency.setValueAtTime(260, n); bf.frequency.exponentialRampToValueAtTime(2600, n + .22); bf.frequency.exponentialRampToValueAtTime(500, n + .55); const g = AC.createGain(); g.gain.setValueAtTime(.0001, n); g.gain.linearRampToValueAtTime(.42 * k, n + .2); g.gain.exponentialRampToValueAtTime(.0001, n + .6); s0.connect(bf); bf.connect(g); g.connect(MG); s0.start(n, Math.random()); s0.stop(n + .7); }
    else if (type === 'riser') { const s0 = AC.createBufferSource(); s0.buffer = NB; s0.loop = true; const bf = AC.createBiquadFilter(); bf.type = 'bandpass'; bf.Q.value = 2; bf.frequency.setValueAtTime(220, n); bf.frequency.exponentialRampToValueAtTime(5200, n + d); const g = AC.createGain(); g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(.4 * k, n + d); g.gain.linearRampToValueAtTime(0, n + d + .06); s0.connect(bf); bf.connect(g); g.connect(MG); s0.start(n); s0.stop(n + d + .1); tone(n, d, 'sawtooth', 90, 420, .05 * k, d * .9); }
    else if (type === 'impact') { tone(n, .55, 'sine', 95, 32, .95 * k); noise(n, .18, 'lowpass', 1400, 200, .7, .55 * k); }
    else if (type === 'glitch') { const steps = Math.max(3, Math.round(d / .03)); for (let i = 0; i < steps; i++) { if (Math.random() < .3) continue; tone(n + i * .03, .025, 'square', 200 + Math.random() * 2400, 0, .07 * k, .002); } noise(n, d, 'highpass', 5000, 0, .5, .12 * k); }
    else if (type === 'tick') { tone(n, .03, 'sine', 1900, 0, .25 * k); noise(n, .012, 'highpass', 6000, 0, .5, .15 * k); }
    else if (type === 'roll') { let tt = 0, iv = .028; while (tt < d) { tone(n + tt, .02, 'sine', 1500 + Math.random() * 300, 0, .14 * k); tt += iv; iv = .028 + .16 * Math.pow(tt / d, 2.4); } }
    else if (type === 'pop') tone(n, .08, 'sine', 520, 1250, .35 * k);
    else if (type === 'chime') { tone(n, 1.4, 'sine', 880, 0, .22 * k, .01); tone(n + .06, 1.6, 'sine', 1318.5, 0, .16 * k, .01); tone(n, .9, 'triangle', 440, 0, .08 * k, .01); }
  }
  function sfxRun(tt) {
    if (!AC || tt < sfxLast) { sfxLast = tt; return; }
    for (const c of SFX) { if (c[0] > sfxLast && c[0] <= tt && tt - c[0] < .25) sfx(c[1], c[2], c[3] || .3); if (c[0] > tt) break; }
    sfxLast = tt;
  }
  R.live = true;

  function applyQuality() {
    const v = selQ.value;
    if (v === 'draft') { setupScreen(.6); N = 1; }
    else if (v === 'good') { setupScreen(1); N = 1; }
    else { setupScreen(1); N = 6; }
    if (HAS_PHONE) setupPhone(1);
    draw();
  }
  function fit() {
    const st = document.getElementById('stage'), cs = getComputedStyle(st);
    const bw = st.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), bh = st.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const ar = mode === 'phone' ? PW / PH : SW / SH;
    let w = Math.floor(bw), h = w / ar;
    if (h > bh) { h = Math.floor(bh); w = h * ar; }
    view.style.width = w + 'px'; view.style.height = h + 'px';
    view.width = Math.round(w * devicePixelRatio); view.height = Math.round(h * devicePixelRatio);
    draw();
  }
  const CUTS = [];
  for (let f = 0; f <= Math.round(TEND * FPS); f++) { const tt = f / FPS, i = shotIndex(WT(tt)); if (!CUTS.length || CUTS[CUTS.length - 1][1] !== i) CUTS.push([tt, i]); }
  const cutAt = tt => { let k = 0; for (let j = 0; j < CUTS.length; j++) if (CUTS[j][0] <= tt + 1e-6) k = j; return k; };
  CUTS.forEach(([ct, i], k) => {
    const li = document.createElement('li');
    li.textContent = `${ct.toFixed(2)}  ${SHOTS[i].name}`; li.dataset.i = k;
    if ((CUTS[k + 1] ? CUTS[k + 1][0] : TEND) <= A || ct >= B) li.classList.add('out');
    li.onclick = () => seek(ct + .001);
    list.appendChild(li);
  });
  const marks = document.getElementById('marks');
  CUTS.forEach(([ct]) => { if (ct < A || ct > B) return; const m = document.createElement('i'); m.style.left = ((ct - A) / (B - A) * 100) + '%'; marks.appendChild(m); });

  function clipsPreview() {
    for (const c of Object.values(CLIPS)) {
      const tw = WT(t), v = c.v, tt = clipT(c, tw), on = clipOn(c, tw, .05);
      if (!on) { if (!v.paused) v.pause(); continue; }
      if (playing && tw >= c.t0) {
        v.playbackRate = c.rate * WR(t);
        if (v.paused) { v.currentTime = tt; v.play().catch(() => {}); }
        else if (Math.abs(v.currentTime - tt) > .2) v.currentTime = tt;
      } else {
        if (!v.paused) v.pause();
        if (Math.abs(v.currentTime - tt) > .03 && !v.seeking) { v.currentTime = tt; v.onseeked = () => { v.onseeked = null; if (!playing) draw(); }; }
      }
    }
  }
  function draw() {
    clipsPreview();
    const scr = renderScreen(t, playing ? 1 : N);
    const img = mode === 'phone' ? renderPhone(scr, t) : scr;
    vx.drawImage(img, 0, 0, view.width, view.height);
    scrub.value = t;
    const ck = cutAt(t), i = CUTS[ck][1];
    time.textContent = `[${A}–${B}s loop]  ${t.toFixed(2)}s  ·  frame ${Math.round(t * FPS)}  ·  ${SHOTS[i].name}  ·  ${Math.round(fpsAvg)} fps`;
    [...list.children].forEach((li, k) => li.classList.toggle('on', k === ck));
  }
  function seek(v) { t = clamp(v, A, B - 1e-3); audio.currentTime = t; clk = { t0: performance.now(), base: t }; sfxLast = t; draw(); }
  function loop() {
    if (!playing) return;
    const now = performance.now(); fpsAvg = fpsAvg * .9 + (1000 / Math.max(1, now - last)) * .1; last = now;
    t = audOk() ? audio.currentTime : clk.base + (now - clk.t0) / 1000;
    if (t >= B - .02) { t = A; audio.currentTime = A; clk = { t0: now, base: A }; }
    sfxRun(t);
    const fr = Math.round(t * FPS);
    if (fr !== lastFr) { lastFr = fr; draw(); }
    requestAnimationFrame(loop);
  }
  function toggle() {
    playing = !playing;
    if (playing) { acInit(); if (t >= B - .05) seek(A); sfxLast = t; audio.currentTime = t; audio.play().catch(() => {}); last = performance.now(); clk = { t0: last, base: t }; requestAnimationFrame(loop); btnPlay.textContent = '❚❚ Pause'; }
    else { audio.pause(); btnPlay.textContent = '▶ Play'; draw(); }
  }
  btnPlay.onclick = toggle;
  scrub.oninput = () => seek(+scrub.value);
  selView.onchange = () => { mode = selView.value; fit(); };
  selQ.onchange = applyQuality;
  addEventListener('resize', fit);
  addEventListener('keydown', e => {
    if (e.code === 'Space') { e.preventDefault(); toggle(); }
    else if (e.code === 'ArrowRight') seek(t + (e.shiftKey ? 1 : 1 / FPS));
    else if (e.code === 'ArrowLeft') seek(t - (e.shiftKey ? 1 : 1 / FPS));
    else if (e.key === ']') { const k = cutAt(t); if (CUTS[k + 1]) seek(CUTS[k + 1][0] + .001); }
    else if (e.key === '[') { const k = cutAt(t); seek(CUTS[Math.max(0, k - (t - CUTS[k][0] < .2 ? 1 : 0))][0] + .001); }
  });
  scrub.min = A; scrub.max = B;
  audio.currentTime = A;
  applyQuality(); fit();
  document.getElementById('loading').remove();
})();
