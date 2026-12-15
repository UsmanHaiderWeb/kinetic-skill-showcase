import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const TYPES = [Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array];
const draco = new DRACOLoader();
draco.setDecoderPath(new URL('../vendor/three/addons/libs/draco/', import.meta.url).href);
draco.setWorkerLimit(1);
const cache = {};

export function loadBin(path) {
  if (cache[path]) return cache[path];
  cache[path] = fetch(path).then(r => r.arrayBuffer()).then(buf => {
    const td = new TextDecoder();
    const size = parseInt(td.decode(buf.slice(0, 10)));
    const head = JSON.parse(td.decode(buf.slice(10, 10 + size)));
    const body = buf.slice(10 + size);
    const ids = {}, types = {};
    head.attributes.forEach((a, i) => { ids[a[0]] = i; types[a[0]] = TYPES[a[1]].name; });
    return new Promise(res => draco.decodeDracoFile(body, g => { g.userData = Object.assign({ dracoType: head.type }, head.userData || {}); res(g); }, ids, types));
  });
  return cache[path];
}
