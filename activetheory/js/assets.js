import * as THREE from 'three';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';

let ktx2 = null;
const cache = {};
const tl = new THREE.TextureLoader();

export function initAssets(renderer) {
  ktx2 = new KTX2Loader();
  ktx2.setTranscoderPath('vendor/three/addons/libs/basis/');
  ktx2.setWorkerLimit(1);
  ktx2.detectSupport(renderer);
}

export const progress = { total: 0, done: 0, listeners: [] };
function track(p) {
  progress.total++;
  p.then(() => { progress.done++; progress.listeners.forEach(f => f(progress.done / progress.total)); });
  return p;
}

export function tex(path, { repeat = true, srgb = false } = {}) {
  const key = path + (repeat ? 'r' : 'c');
  if (cache[key]) return cache[key];
  const t = path.endsWith('.ktx2')
    ? new Promise(res => ktx2.load(path, res, null, () => res(new THREE.Texture())))
    : new Promise(res => tl.load(path, res, null, () => res(new THREE.Texture())));
  cache[key] = track(t.then(x => {
    x.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    if (repeat) { x.wrapS = x.wrapT = THREE.RepeatWrapping; }
    x.needsUpdate = true;
    return x;
  }));
  return cache[key];
}

export function watch(p) { return track(p); }
