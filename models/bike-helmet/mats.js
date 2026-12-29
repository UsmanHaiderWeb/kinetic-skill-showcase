import * as T from 'three';
import { foam, strap, web, cloth, pebble, emboss } from './skins.js';
const P = o => new T.MeshPhysicalMaterial(o), N = k => new T.Vector2(k, k);
export const materials = () => {
  const f = foam(), s = strap(), w = web(), c = cloth(), pb = pebble(), em = emboss(), L = new T.TextureLoader(), al = n => { const t = L.load(n); t.anisotropy = 8; return t; }; for (const q of [s, w]) for (const t of [q.map, q.normalMap]) t.repeat.set(...q.rep); em.wrapS = em.wrapT = T.ClampToEdgeWrapping;
  const M = {
    paint: P({ color: '#b33b18', roughness: .6, ior: 1.6, specularColor: '#fff0cc' }), disc: P({ color: '#a93517', roughness: .6, ior: 1.6, specularColor: '#fff0cc' }), foam: P({ color: '#d2cdca', roughness: .6, map: f.map, normalMap: f.normalMap, normalScale: N(.7) }), trim: P({ color: '#efeae3', emissive: '#f3e9dc', emissiveIntensity: .1, roughness: .5, specularIntensity: .5 }), steel: P({ color: '#d9d6d0', metalness: 1, roughness: .12 }),
    leather: P({ color: '#bd6238', roughness: .55, specularIntensity: .5, map: s.map, normalMap: s.normalMap, normalScale: N(.8) }), web: P({ color: '#c97040', roughness: .75, map: w.map, normalMap: w.normalMap, normalScale: N(.8) }),
    plastic: P({ color: '#29292c', roughness: .45, normalMap: pb, normalScale: N(.25) }), emb: P({ color: '#29292c', roughness: .45, normalMap: em, normalScale: N(1) }), cloth: P({ color: '#36363c', roughness: .92, map: c.map, normalMap: c.normalMap, normalScale: N(.6) }), cord: P({ color: '#121213', roughness: .6 }),
    mark: P({ emissive: '#fff4ea', emissiveIntensity: .12, color: '#ffffff', roughness: .5, alphaMap: al('tex/lock.png'), transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), word: P({ emissive: '#fff4ea', emissiveIntensity: .12, color: '#ffffff', roughness: .5, alphaMap: al('tex/word.png'), transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
  };
  for (const k in M) M[k].name = k; return M;
};
