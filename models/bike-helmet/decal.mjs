import { drop } from './body.mjs';
export const patch = (F, w, h, nu, nv, out = 0) => { const P = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = (i / nu - .5) * w, v = (.5 - j / nv) * h; P.push(drop(...F.c.map((c, k) => c + F.u[k] * u + F.v[k] * v), typeof out === 'function' ? out(u, v) : out)); } return P; };
