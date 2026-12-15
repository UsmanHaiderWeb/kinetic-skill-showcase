import * as THREE from 'three';
import { material } from './hydra.js';

const fonts = {};
export function loadFont(name) {
  if (!fonts[name]) {
    fonts[name] = Promise.all([
      fetch(`assets/fonts/${name}.json`).then(r => r.json()),
      new Promise(res => new THREE.TextureLoader().load(`assets/fonts/${name}.png`, t => { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.colorSpace = THREE.NoColorSpace; res(t); }))
    ]).then(([json, tex]) => { const glyphs = {}; json.chars.forEach(c => glyphs[c.char] = c); return { json, tex, glyphs }; });
  }
  return fonts[name];
}

export function layout(font, text, { size = 1, lineHeight = 1.4, align = 'left', width = Infinity, letterSpacing = 0 } = {}) {
  const { json, glyphs } = font;
  const scale = size / json.common.base;
  const lh = size * lineHeight;
  const sw = json.common.scaleW, sh = json.common.scaleH;
  const lines = [];
  for (const para of text.split('\n')) {
    if (para === '') { lines.push([]); continue; }
    const words = para.split(' ');
    let line = [], w = 0;
    const adv = s => [...s].reduce((a, c) => a + ((glyphs[c] || glyphs[' '] || { xadvance: 20 }).xadvance * scale + letterSpacing * size), 0);
    const space = adv(' ');
    for (const word of words) {
      const ww = adv(word);
      if (line.length && w + space + ww > width) { lines.push(line); line = []; w = 0; }
      if (line.length) { line.push(' '); w += space; }
      line.push(word); w += ww;
    }
    lines.push(line);
  }
  const pos = [], uv = [], anim = [], idx = [];
  let y = 0, n = 0, letter = 0, wordI = 0, maxW = 0;
  const lineWidths = lines.map(l => [...l.join('')].reduce((a, c) => a + ((glyphs[c] || glyphs[' ']).xadvance * scale + letterSpacing * size), 0));
  lines.forEach((l, li) => {
    const str = l.join('');
    let x = align === 'center' ? -lineWidths[li] / 2 : align === 'right' ? -lineWidths[li] : 0;
    maxW = Math.max(maxW, lineWidths[li]);
    for (const c of str) {
      const g = glyphs[c];
      if (c === ' ') { wordI++; }
      if (!g) { x += 0.5 * size; continue; }
      if (c !== ' ') {
        const x0 = x + g.xoffset * scale, y0 = y - g.yoffset * scale, w = g.width * scale, h = g.height * scale;
        pos.push(x0, y0 - h, 0, x0 + w, y0 - h, 0, x0 + w, y0, 0, x0, y0, 0);
        const u0 = g.x / sw, v1 = 1 - g.y / sh, u1 = (g.x + g.width) / sw, v0 = 1 - (g.y + g.height) / sh;
        uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
        for (let k = 0; k < 4; k++) anim.push(letter, wordI, li);
        idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
        n += 4; letter++;
      }
      x += g.xadvance * scale + letterSpacing * size;
    }
    wordI++;
    y -= lh;
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('animation', new THREE.Float32BufferAttribute(anim, 3));
  geo.setIndex(idx);
  geo.translate(0, lines.length * lh * 0.5, 0);
  geo.computeBoundingBox();
  geo.userData = { letters: letter, words: wordI, lines: lines.length, width: maxW, height: lines.length * lh };
  return geo;
}

export async function text3d(fontName, text, opts = {}, uniforms = {}) {
  const font = await loadFont(fontName);
  const geo = layout(font, text, opts);
  const bb = geo.boundingBox;
  const mat = material('Text3D.glsl', Object.assign({
    tMap: { value: font.tex },
    uColor: { value: new THREE.Color(opts.color || '#ffffff') },
    uAlpha: { value: 1 }, uOpacity: { value: 1 },
    uTranslate: { value: new THREE.Vector3() }, uRotate: { value: new THREE.Vector3() },
    uTransition: { value: 1 }, uWordCount: { value: geo.userData.words }, uLineCount: { value: geo.userData.lines }, uLetterCount: { value: geo.userData.letters },
    uByWord: { value: 0 }, uByLine: { value: 0 }, uPadding: { value: 0.5 },
    uBoundingMin: { value: bb.min.clone() }, uBoundingMax: { value: bb.max.clone() },
    uScrollDelta: { value: 0 }, uMouse: { value: new THREE.Vector2() },
    tFluid: { value: null }, tFluidMask: { value: null }
  }, uniforms), { transparent: true, depthWrite: false, additive: !!opts.additive });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = opts.renderOrder || 10;
  return mesh;
}
