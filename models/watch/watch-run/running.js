const TAU = 2 * Math.PI, smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export const clockwork = ({ beat, escape, swing = 270, lift = 26, lever = 10 }) => {
  const perSecond = beat / 3600, open = Math.asin(lift / swing) / Math.PI, back = 2 * Math.PI * (escape.rate * escape.teeth * 2 / beat - 1);
  if (Math.abs(back) > 1e-6) throw new Error(`beat ${beat} does not fit the train: ${escape.teeth} teeth at ${escape.rate} turns an hour give ${escape.teeth * escape.rate * 2}`);
  return t => { const n = t * perSecond, k = Math.round(n), s = k - 1 + smooth((n - k + open) / (2 * open)), sign = k % 2 ? 1 : -1, hours = s / beat;
    return { hours, balance: swing * Math.sin(Math.PI * n) * TAU / 360, lever: sign * (smooth((n - k + open) / (2 * open)) - .5) * lever * TAU / 360, angle: w => w.dir * w.rate * hours * TAU }; };
};
export const checkTrain = (wheels, meshes) => meshes.map(([a, ta, b, tb]) => { const A = wheels[a], B = wheels[b], l = ta * A.rate, r = tb * B.rate; return { mesh: `${a} ${ta} : ${b} ${tb}`, ok: Math.abs(l - r) < 1e-6 * Math.max(l, r) && A.dir === -B.dir, teethPerHour: [l, r] }; });
export const falseMotion = (degPerSecond, spokes, fps = 60) => { const step = degPerSecond / fps, pitch = 360 / spokes; return { step, pitch, blur: step > pitch / 4 }; };
export const handsAt = (h, m, s) => { const q = h % 12 * 3600 + m * 60 + s; return { hour: q / 43200 * 360, minute: q % 3600 / 3600 * 360, second: q % 60 * 6 }; };
