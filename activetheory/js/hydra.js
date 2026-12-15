import * as THREE from 'three';
import G from './glsl.js';

export const shared = {
  time: { value: 0 },
  resolution: { value: new THREE.Vector2(1, 1) },
  HZ: { value: 1 },
  DPR: { value: 1 }
};

const SKIP = new Set(['lighting.vs', 'lighting.fs', 'shadows.fs', 'instance.vs', 'skinning.glsl']);

function resolve(src, seen) {
  return src.replace(/#require\(([^)]+)\)/g, (m, name) => {
    name = name.trim();
    if (seen.has(name) || SKIP.has(name)) return '';
    seen.add(name);
    const chunk = G[name];
    if (chunk == null) return '';
    return resolve(chunk, seen);
  });
}

const TESTS = { '!window.Metal': true, '!!window.Metal': false, '!Device.mobile': true, 'Device.mobile': false };
function dedupe(src) {
  const seen = new Set();
  return src.split('\n').filter(l => {
    const m = l.match(/^\s*(?:varying|uniform)\s+(?:highp\s+|mediump\s+|lowp\s+)?\w+\s+(\w+)\s*;/);
    if (!m) return true;
    if (seen.has(m[1])) return false;
    seen.add(m[1]);
    return true;
  }).join('\n');
}

export function tests(src) {
  return src.replace(/#test\s+([^\n]+)\n([\s\S]*?)#endtest/g, (m, expr, body) => (TESTS[expr.trim()] ? body : ''));
}

function drawbuffers(src, target) {
  return src.replace(/#drawbuffer\s+(\w+)\s+([^\n]*)/g, (m, name, code) => (name === target ? code : ''));
}

export function split(name) {
  const src = G[name];
  if (!src) throw new Error('no shader ' + name);
  const sec = { attributes: '', uniforms: '', varyings: '', vertex: '', fragment: '' };
  let cur = null;
  for (const line of src.split('\n')) {
    const t = line.trim();
    if (t.startsWith('#!ATTRIBUTES')) { cur = 'attributes'; continue; }
    if (t.startsWith('#!UNIFORMS')) { cur = 'uniforms'; continue; }
    if (t.startsWith('#!VARYINGS')) { cur = 'varyings'; continue; }
    if (t.startsWith('#!SHADER')) { cur = /frag|\.fs/i.test(t) ? 'fragment' : 'vertex'; continue; }
    if (cur) sec[cur] += line + '\n';
  }
  return sec;
}

const HEAD = 'uniform float time;\nuniform vec2 resolution;\nuniform float HZ;\n';

export function build(name, opts = {}) {
  let vs, fs;
  if (name.endsWith('.glsl')) {
    const s = split(name);
    const seenV = new Set(), seenF = new Set();
    vs = HEAD + s.attributes + s.uniforms + s.varyings + resolve(s.vertex, seenV);
    fs = HEAD + s.uniforms + s.varyings + resolve(s.fragment, seenF);
  } else {
    vs = opts.vertex || 'varying vec2 vUv;\nvoid main(){ vUv = uv; gl_Position = vec4(position, 1.0); }';
    const body = resolve(G[name], new Set());
    fs = HEAD + (/varying\s+vec2\s+vUv\s*;/.test(body) ? '' : 'varying vec2 vUv;\n') + (/uniform\s+sampler2D\s+tDiffuse\s*;/.test(body) ? '' : 'uniform sampler2D tDiffuse;\n') + body;
  }
  if (opts.defines) { const d = Object.entries(opts.defines).map(([k, v]) => `#define ${k} ${v}`).join('\n') + '\n'; vs = d + vs; fs = d + fs; }
  vs = vs.replace(/^\s*attribute vec3 position;\s*$/gm, '').replace(/^\s*attribute vec2 uv;\s*$/gm, '').replace(/^\s*attribute vec3 normal;\s*$/gm, '');
  vs = dedupe(tests(vs)); fs = dedupe(tests(fs));
  fs = drawbuffers(fs, opts.drawbuffer || 'Color');
  vs = drawbuffers(vs, opts.drawbuffer || 'Color');
  if (opts.patchVS) vs = opts.patchVS(vs);
  if (opts.patchFS) fs = opts.patchFS(fs);
  return { vertexShader: vs, fragmentShader: fs };
}

export function material(name, uniforms = {}, opts = {}) {
  const { vertexShader, fragmentShader } = build(name, opts);
  const u = Object.assign({}, uniforms, { time: shared.time, resolution: shared.resolution, HZ: shared.HZ });
  const m = new THREE.ShaderMaterial({
    vertexShader, fragmentShader, uniforms: u,
    transparent: !!opts.transparent,
    depthWrite: opts.depthWrite !== undefined ? opts.depthWrite : true,
    depthTest: opts.depthTest !== undefined ? opts.depthTest : true,
    blending: opts.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    side: opts.side || THREE.FrontSide
  });
  if (opts.additive) { m.blending = THREE.CustomBlending; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneFactor; }
  m.extensions = { derivatives: true };
  return m;
}

export const H = {
  lerp(target, value, a, dt) { const k = 1 - Math.pow(1 - Math.min(1, Math.max(0, a)), (dt || 1 / 60) * 60); return value + (target - value) * k; },
  range(v, a, b, c, d, clamp) { const n = (v - a) * (d - c) / (b - a) + c; return clamp ? Math.min(Math.max(c, d), Math.max(Math.min(c, d), n)) : n; },
  smooth(a, b, v) { const x = Math.max(0, Math.min(1, (v - a) / (b - a))); return x * x * (3 - 2 * x); },
  clamp(v, a = 0, b = 1) { return Math.min(b, Math.max(a, v)); },
  rad(d) { return d * Math.PI / 180; }
};

export const ease = {
  linear: t => t,
  easeOutSine: t => Math.sin(t * Math.PI / 2),
  easeInOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
  easeInCubic: t => t * t * t,
  easeOutCubic: t => 1 - Math.pow(1 - t, 3),
  workInOut: t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  easeOutQuart: t => 1 - Math.pow(1 - t, 4),
  easeInOutCubic: t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
};

const tweens = [];
export function tween(obj, key, to, ms, e = 'linear', delay = 0) {
  return new Promise(res => {
    for (let i = tweens.length - 1; i >= 0; i--) if (tweens[i].obj === obj && tweens[i].key === key) tweens.splice(i, 1);
    tweens.push({ obj, key, from: null, to, ms, e: ease[e] || ease.linear, delay, t: 0, res });
  });
}
export function updateTweens(dtms) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    if (tw.delay > 0) { tw.delay -= dtms; continue; }
    if (tw.from === null) tw.from = tw.obj[tw.key];
    tw.t += dtms;
    const k = Math.min(1, tw.t / tw.ms);
    tw.obj[tw.key] = tw.from + (tw.to - tw.from) * tw.e(k);
    if (k >= 1) { tweens.splice(i, 1); tw.res(); }
  }
}
