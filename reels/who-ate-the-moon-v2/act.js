const ACT = { st: {}, gt: -1, idx: {}, lift: 0 };
const ACTAMP = { hype: 1.5, shock: 1.4, determined: 1.2, happy: 1.1, serious: .8, warm: .8, calm: .7, mystery: .7, sad: .6 };
function actLine(spk, t) {
  for (const l of SPK[spk] || []) {
    if (t < l.start - .3 || t > l.start + l.dur + .4) continue;
    let w = null;
    for (const q of l.words) { if (q.start <= t + .02) w = q; else break; }
    return { l, w };
  }
  return null;
}
function actStartle(spk, t) {
  let k = 0;
  for (const l of VO) {
    if (l.spk === spk || l.mood !== 'shock') continue;
    const d = t - l.start - .08;
    if (d > 0 && d < .45) k = Math.max(k, Math.sin(d / .45 * Math.PI));
  }
  return k;
}
function actRig(name, spk, fn) {
  return function (x, y, s, t, o = {}) {
    if (o.noAct) return fn(x, y, s, t, o);
    if (ACT.gt !== GT) { ACT.gt = GT; ACT.idx = {}; }
    const n = ACT.idx[name] = (ACT.idx[name] || 0) + 1, key = name + n;
    const S = ACT.st[key] || (ACT.st[key] = { x, y, t, mv: 0, vx: 0, vy: 0, land: -9 });
    const dt = t - S.t;
    if (dt > 0 && dt < .25) {
      const vx = (x - S.x) / dt / s, vy = (y - S.y) / dt / s;
      S.mv = lerp(S.mv, clamp(Math.abs(vx) / 260, 0, 1), clamp(dt * 10, 0, 1));
      S.vx = lerp(S.vx, vx, clamp(dt * 10, 0, 1));
      if (S.vy > 500 && vy < 120) S.land = t;
      S.vy = vy;
    } else if (dt !== 0) { S.mv = 0; S.vx = 0; S.vy = 0; S.land = -9; }
    S.x = x; S.y = y; S.t = t;
    const sp = o.spk || spk, mute = o.talk === 0, dir = o.dir ?? 1;
    let sx = 1, sy = 1 + Math.sin(t * 2.6 + n * 1.7 + x * .01) * .012, rot = 0, ty = 0;
    if (sp && !mute) {
      const c = actLine(sp, t);
      if (c) {
        const l = c.l, A = ACTAMP[l.mood] ?? 1;
        const e = E.io(clamp((t - l.start + .25) / .3, 0, 1) * clamp((l.start + l.dur + .35 - t) / .35, 0, 1));
        rot += dir * .045 * e * (l.mood === 'shock' ? -1 : l.mood === 'sad' ? .6 : 1);
        if (l.mood === 'sad') sy *= 1 - .035 * e;
        if (l.mood === 'shock') { const k = Math.sin(clamp((t - l.start + .12) / .5, 0, 1) * Math.PI); sy *= 1 + .1 * k; sx *= 1 - .05 * k; ty -= 16 * k; }
        if (c.w) {
          const k = t - c.w.start, strong = /[!?]$/.test(c.w.w) || c.w.w.replace(/\W/g, '').length > 6 ? 1.5 : 1;
          const p = k < 0 ? 0 : Math.exp(-k * 7) * Math.min(1, k * 25);
          sy *= 1 + .05 * A * strong * p; sx *= 1 - .035 * A * strong * p; rot += dir * .03 * A * strong * p;
        }
      }
    }
    if (sp) {
      const k = actStartle(sp, t);
      if (k) { ty -= 14 * k; sy *= 1 + .08 * k; sx *= 1 - .05 * k; }
    }
    if (S.mv > .02) {
      const b = Math.abs(Math.sin(x / (70 * s) * Math.PI));
      ty -= b * 12 * S.mv; sy *= 1 + (b - .5) * .08 * S.mv; sx *= 1 - (b - .5) * .06 * S.mv;
      rot += Math.sign(S.vx) * .06 * S.mv;
    }
    const air = clamp(Math.abs(S.vy) / 1800, 0, .14) * (dt > 0 && dt < .25 ? 1 : 0);
    sy *= 1 + air; sx *= 1 - air * .6;
    const lk = t - S.land;
    if (lk >= 0 && lk < .3) { const q = Math.sin(lk / .3 * Math.PI) * (1 - lk / .3); sy *= 1 - .2 * q; sx *= 1 + .15 * q; }
    const m0 = X.getTransform(), prev = ACT.lift;
    ACT.lift = -ty * s * m0.d;
    X.save(); X.translate(x, y + ty * s); X.rotate(rot); X.scale(sx, sy); X.translate(-x, -y);
    const r = fn(x, y, s, t, o);
    X.restore();
    ACT.lift = prev;
    return r;
  };
}
{
  const g0 = gshadow;
  gshadow = function (w, a = .24) {
    if (!ACT.lift) return g0(w, a);
    const m = X.getTransform();
    X.save(); X.setTransform(m.a, m.b, m.c, m.d, m.e, m.f + ACT.lift); g0(w, a * clamp(1 - ACT.lift / 120, .5, 1)); X.restore();
  };
}
momo = actRig('momo', 'M', momo);
shell = actRig('shell', 'T', shell);
bo = actRig('bo', 'B', bo);
pip = actRig('pip', 'P', pip);
bunny = actRig('bunny', null, bunny);
rocco = actRig('rocco', 'C', rocco);
