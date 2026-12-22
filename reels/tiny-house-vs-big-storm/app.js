'use strict';
(async () => {
  const HAS_PHONE = typeof renderPhone === 'function';
  await loadFonts();
  await loadClips();
  const q = new URLSearchParams(location.search);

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
        g.fillStyle = '#ff0'; g.font = '12px monospace'; g.fillText(t.toFixed(2) + ' ' + SHOTS[shotIndex(t)].name, x + 3, y + 12);
      }
      return c.toDataURL('image/jpeg', .9);
    };
    window.still = async (t, N, mode) => {
      await syncClips(t);
      const scr = renderScreen(t, N);
      return (mode === 'phone' && HAS_PHONE ? renderPhone(scr, t) : scr).toDataURL('image/jpeg', .92);
    };
    window.sfxWav = async (from, to) => typeof SFX !== 'undefined' && SFX.length && typeof sfxRender === 'function' ? await sfxRender(from, to) : null;
    window.__ready = true;
    return;
  }

  const view = document.getElementById('view'), vx = view.getContext('2d');
  const audio = document.getElementById('audio');
  const scrub = document.getElementById('scrub'), time = document.getElementById('time'), list = document.getElementById('shots');
  const btnPlay = document.getElementById('play'), selView = document.getElementById('mode'), selQ = document.getElementById('quality');
  const A = clamp(+(q.get('from') || 0), 0, END), B = clamp(+(q.get('to') || END), A + .1, END);
  let t = A, playing = false, mode = q.get('view') === 'phone' && HAS_PHONE ? 'phone' : 'screen', N = 1, fpsAvg = 30, last = performance.now();
  if (!HAS_PHONE) selView.querySelector('option[value=phone]').remove();
  selView.value = mode;
  const audOk = () => audio.readyState >= 2 && !audio.error;
  { const u = await blobURL(audio.getAttribute('src')); if (u !== audio.getAttribute('src')) { audio.src = u; await new Promise(r => { audio.addEventListener('loadeddata', r, { once: true }); audio.addEventListener('error', r, { once: true }); setTimeout(r, 8000); }); } }
  let clk = { t0: 0, base: 0 }, lastFr = -1;
  const SFX_ON = q.get('sfx') !== '0' && typeof SFX !== 'undefined' && typeof SOUNDS !== 'undefined';
  let AC = null, BUS = null, sfxLast = 0;
  function acInit() {
    if (!SFX_ON) return;
    if (!AC) { AC = new AudioContext(); BUS = sfxBus(AC); SFX.sort((x, y) => x[0] - y[0]); }
    if (AC.state === 'suspended') AC.resume();
  }
  function sfxRun(tt) {
    if (!AC || tt < sfxLast) { sfxLast = tt; return; }
    for (const c of SFX) { if (c[0] > sfxLast && c[0] <= tt && tt - c[0] < .25) sfxPlay(AC, BUS, c, AC.currentTime + .01); if (c[0] > tt) break; }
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
  SHOTS.forEach((s, i) => {
    const li = document.createElement('li');
    li.textContent = `${s.t.toFixed(2)}  ${s.name}`; li.dataset.i = i;
    if (shotEnd(i) <= A || s.t >= B) li.classList.add('out');
    li.onclick = () => seek(s.t + .001);
    list.appendChild(li);
  });
  const marks = document.getElementById('marks');
  SHOTS.forEach(s => { if (s.t < A || s.t > B) return; const m = document.createElement('i'); m.style.left = ((s.t - A) / (B - A) * 100) + '%'; marks.appendChild(m); });

  function clipsPreview() {
    for (const c of Object.values(CLIPS)) {
      const v = c.v, tt = clipT(c, t), on = clipOn(c, t, .05);
      if (!on) { if (!v.paused) v.pause(); continue; }
      if (playing && t >= c.t0) {
        v.playbackRate = c.rate;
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
    const i = shotIndex(t);
    time.textContent = `[${A}–${B}s loop]  ${t.toFixed(2)}s  ·  frame ${Math.round(t * FPS)}  ·  ${SHOTS[i].name}  ·  ${Math.round(fpsAvg)} fps`;
    [...list.children].forEach((li, k) => li.classList.toggle('on', k === i));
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
  view.onclick = toggle;
  scrub.oninput = () => seek(+scrub.value);
  selView.onchange = () => { mode = selView.value; fit(); };
  selQ.onchange = applyQuality;
  addEventListener('resize', fit);
  addEventListener('keydown', e => {
    if (e.code === 'Space') { e.preventDefault(); toggle(); }
    else if (e.code === 'ArrowRight') seek(t + (e.shiftKey ? 1 : 1 / FPS));
    else if (e.code === 'ArrowLeft') seek(t - (e.shiftKey ? 1 : 1 / FPS));
    else if (e.key === ']') { const i = shotIndex(t); if (SHOTS[i + 1]) seek(SHOTS[i + 1].t + .001); }
    else if (e.key === '[') { const i = shotIndex(t); seek(SHOTS[Math.max(0, i - (t - SHOTS[i].t < .2 ? 1 : 0))].t + .001); }
  });
  scrub.min = A; scrub.max = B;
  audio.currentTime = A;
  applyQuality(); fit();
  document.getElementById('loading').remove();
})();
