import * as T from 'three';
import { RoundedBoxGeometry } from './vendor/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from './vendor/addons/utils/BufferGeometryUtils.js';
import * as X from './textures.js';
const V = (x, y, z) => new T.Vector3(x, y, z), P2 = (x, y) => new T.Vector2(x, y);
export function build() {
  const grain = X.grain(), smudge = X.smudge(), braid = X.braid(); braid.repeat.set(90, 2); grain.repeat.set(3, 3);
  const std = o => new T.MeshStandardMaterial(o), phy = o => new T.MeshPhysicalMaterial(o);
  const wear = X.wear(); wear.repeat.set(.45, .45);
  const M = {
    body: phy({ name: 'body', color: '#ffa000', map: wear, roughness: .46, roughnessMap: smudge, bumpMap: grain, bumpScale: .35, clearcoat: .12, clearcoatRoughness: .35 }),
    black: phy({ name: 'black', color: '#0b0c0e', roughness: .24, roughnessMap: smudge, clearcoat: .6, clearcoatRoughness: .2 }),
    rubber: std({ name: 'rubber', color: '#0a0a0b', roughness: .5, bumpMap: grain, bumpScale: .5 }),
    plug: phy({ name: 'plug', color: '#3a3634', roughness: .36, roughnessMap: smudge, clearcoat: .3 }),
    cable: std({ name: 'cable', color: '#08090a', roughness: .8, bumpMap: braid, bumpScale: .3 }),
    smooth: std({ name: 'smoothCable', color: '#0b0c0d', roughness: .45 }),
    metal: std({ name: 'metal', color: '#c9ccd2', roughness: .24, roughnessMap: smudge, metalness: 1 }),
    bronze: std({ name: 'bronze', color: '#8d6743', roughness: .3, metalness: 1 }),
    dark: std({ name: 'darkMetal', color: '#5a4334', roughness: .28, metalness: .95 }),
    jack: std({ name: 'jackMetal', color: '#57524f', roughness: .3, metalness: 1 }),
    brass: std({ name: 'brass', color: '#3b352f', roughness: .32, metalness: .9 }),
    copper: std({ name: 'copperScrew', color: '#a5542a', roughness: .35, metalness: .9 }),
    void: std({ name: 'void', color: '#050505', roughness: .95 }),
    pad: std({ name: 'pad', color: '#4c5874', roughness: .5, bumpMap: grain, bumpScale: .5 }),
    btn: std({ name: 'button', color: '#3f2528', roughness: .45, bumpMap: grain, bumpScale: .3 }),
    slot: std({ name: 'slot', color: '#b98f86', roughness: .5 }),
    groove: std({ name: 'groove', color: '#6b3204', roughness: .7 }),
    recess: phy({ name: 'recess', color: '#c06a00', roughness: .6 }),
    knobA: std({ name: 'knobA', color: '#121a24', roughness: .42 }), knobB: std({ name: 'knobB', color: '#3b3335', roughness: .42 }),
    white: std({ name: 'white', color: '#b3aca0', roughness: .5 }),
    red: std({ name: 'fader', color: '#7d3a1b', roughness: .5, roughnessMap: smudge }),
    pcb: std({ name: 'pcb', map: X.pcb(), roughness: .4 }),
    chip: std({ name: 'chip', color: '#101012', roughness: .45 }),
    case: std({ name: 'case', color: '#1a1718', roughness: .55, bumpMap: grain, bumpScale: 1.2 }),
    front: std({ name: 'mixerFront', map: X.front(), color: '#c6c6c6', roughness: .5 }), top: std({ name: 'mixerTop', map: X.top(), color: '#a4a4a4', roughness: .5, roughnessMap: smudge }),
    screen: phy({ name: 'screen', map: X.screen(), color: '#b0b0b0', emissive: '#ffffff', roughness: .3, clearcoat: .6, clearcoatRoughness: .12 }),
    glass: std({ name: 'glass', map: X.glass(), transparent: true, depthWrite: false, roughness: .25 }),
    marks: std({ name: 'marks', map: X.marks(), transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2 }),
    wifi: std({ name: 'wifi', map: X.wifi(), transparent: true, roughness: .6 }),
    wood: std({ name: 'wood', map: X.wood(), color: '#dcd0c2', roughness: .62, roughnessMap: smudge }), woodSide: std({ name: 'woodSide', color: '#2c1d13', roughness: .75, bumpMap: grain, bumpScale: 1 }),
    tape: std({ name: 'tape', color: '#2fc02a', roughness: .8 }),
  };
  M.top.map.center.set(.5, .5); M.top.map.rotation = Math.PI;
  M.screen.emissiveMap = M.screen.map; M.screen.emissiveIntensity = .1;
  const root = new T.Group(); root.name = 'ConsoleBot';
  const grp = (name, parent = root) => { const g = new T.Group(); g.name = name; parent.add(g); return g; };
  const add = (p, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { if (!geo.index && !geo.userData.m) { const k = mergeVertices(geo, 1e-4); geo.copy(k); geo.userData.m = 1; } const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const rb = (w, h, d, r = .03) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
  const cyl = (r, h, r2 = r, s = 40) => new T.CylinderGeometry(r2, r, h, s);
  const lathe = (pts, s = 56) => new T.LatheGeometry(pts.map(p => P2(...p)), s);
  const rr = (w, h, r, cx = 0, cy = 0, K = T.Shape) => { const s = new K(), x = cx - w / 2, y = cy - h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const circ = (x, y, r) => { const p = new T.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p; };
  const pill = (x, y, l, r, a, K = T.Path) => { const p = new K(), c = Math.cos(a), s = Math.sin(a); p.absarc(x + c * l / 2, y + s * l / 2, r, a - Math.PI / 2, a + Math.PI / 2); p.absarc(x - c * l / 2, y - s * l / 2, r, a + Math.PI / 2, a + Math.PI * 1.5); p.closePath(); return p; };
  const tidy = a => { const o = a.filter((p, i) => !i || p.distanceTo(a[i - 1]) > 1e-4); while (o.length > 1 && o[0].distanceTo(o[o.length - 1]) < 1e-4) o.pop(); return o; };
  const clean = s => { const e = s.extractPoints(14), n = new T.Shape(tidy(e.shape)); n.holes = e.holes.map(h => new T.Path(tidy(h))); return n; };
  const ext = (s, d, b = .03, n = 3) => new T.ExtrudeGeometry(clean(s), { depth: d - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: n, curveSegments: 28 }).translate(0, 0, b);
  const planar = (geo, w, h, x0, y0) => { const p = geo.attributes.position, u = geo.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) - x0) / w, (p.getY(i) - y0) / h); return geo; };
  const rod = (p, a, b, r, m) => { const d = b.clone().sub(a), g = new T.Mesh(cyl(r, d.length()), m); g.position.copy(a).addScaledVector(d, .5); g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.castShadow = g.receiveShadow = true; p.add(g); return g; };
  const frame = (p, a, b, up, name) => { const g = grp(name, p), z = b.clone().sub(a).normalize(), x = up.clone().cross(z).normalize(), y = z.clone().cross(x); g.position.copy(a); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); return g; };
  const screw = (p, x, y, z, r = .032, rx = 0, ry = 0, m = M.dark) => { const g = grp('screw', p); g.position.set(x, y, z); g.rotation.set(rx, ry, 0); add(g, cyl(r, .02), m, 0, 0, 0, Math.PI / 2); add(g, rb(r * 1.5, .008, .008, .002), M.void, 0, 0, .009, 0, 0, .6); };
  const cable = (pts, r = .039, m = M.cable, n = 260) => add(root, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal'), n, r, 12), m);

  const body = grp('Body');
  const poly = (w, h, c, t) => [[-w / 2 + c, 0], [w / 2 - c, 0], [w / 2, c], [w / 2, h - t], [w / 2 - t * .3, h - t * .3], [w / 2 - t, h], [-w / 2 + t, h], [-w / 2 + t * .3, h - t * .3], [-w / 2, h - t], [-w / 2, c]].map(p => P2(...p));
  const B = .055, slab = ext(new T.Shape(poly(2.14, 3.68, .15, .07)), .48, B, 5).translate(0, 0, .135); { const p = slab.attributes.position, u = slab.attributes.uv, n = slab.attributes.normal, P = [], U = [], N = []; for (let i = 0; i < p.count; i += 3) { if ([0, 1, 2].every(k => p.getZ(i + k) > .6149)) continue; for (let k = 0; k < 3; k++) { P.push(p.getX(i + k), p.getY(i + k), p.getZ(i + k)); N.push(n.getX(i + k), n.getY(i + k), n.getZ(i + k)); U.push(u.getX(i + k), u.getY(i + k)); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); add(body, g, M.body); }
  const lowB = new T.Shape(poly(2.14, 1.9, .15, .02)); add(body, ext(lowB, .752, .04, 4).translate(0, 0, -.615), M.body);
  add(body, ext(new T.Shape([[-.137, 1.86], [-.137, 2.14], [.1, 1.86]].map(p => P2(...p))), 2.12, .01).translate(0, 0, -1.06), M.body, 0, 0, 0, 0, Math.PI / 2);
  const holes = [circ(-.46, 1.06, .33), pill(.485, .86, .46, .24, Math.PI / 4), pill(0, 1.36, .24, .02, 0), pill(.52, .25, .17, .055, Math.PI / 4), pill(.74, .25, .17, .055, Math.PI / 4)];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) holes.push(circ(-.93 + c * .09 + (r % 2) * .045, .16 + r * .062, .017));
  const face = new T.Shape(poly(2.14 - 2 * B, 3.68 - 2 * B, .15 - .586 * B, .07 - .586 * B).map(p => p.add(P2(0, B)))); face.holes.push(...holes); const fc = clean(face), DP = .075;
  add(body, new T.ShapeGeometry(fc), M.body, 0, 0, .615);
  for (const h of fc.holes) { const q = h.getPoints(), P = [], U = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], A = [a.x, a.y, .615], C = [b.x, b.y, .615], D = [a.x, a.y, .615 - DP], E = [b.x, b.y, .615 - DP]; for (const v of [A, C, E, A, E, D, A, E, C, A, D, E]) { P.push(...v); U.push(v[0], v[2]); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); add(body, g, M.body); }
  add(body, new T.PlaneGeometry(1.9, 1.5), M.body, 0, .85, .615 - DP + .002);
  add(body, planar(new T.ShapeGeometry(rr(2.0, 1.484, .05, 0, .808)), 2, 1.484, -1, .066), M.marks, 0, 0, .619);
  add(body, new T.PlaneGeometry(.5, .34), M.void, -.73, .25, .545);
  add(body, new T.PlaneGeometry(.32, .06), M.void, 0, 1.36, .55); add(body, cyl(.022, .06), M.dark, -.1, 1.36, .6, Math.PI / 2);
  const dp = grp('DPad', body); dp.position.set(-.46, 1.06, .545);
  add(dp, cyl(.318, .07), M.pad, 0, 0, .035, Math.PI / 2); add(dp, new T.TorusGeometry(.312, .012, 10, 64), M.pad, 0, 0, .07);
  const cr = .128, ce = .285, cross = new T.Shape([[-cr, ce], [cr, ce], [cr, cr], [ce, cr], [ce, -cr], [cr, -cr], [cr, -ce], [-cr, -ce], [-cr, -cr], [-ce, -cr], [-ce, cr], [-cr, cr]].map(p => P2(...p)));
  add(dp, ext(cross, .085, .02), M.pad, 0, 0, .05); for (const a of [1, -1]) add(dp, rb(.36, .012, .01, .003), M.void, 0, 0, .1345, 0, 0, a * Math.PI / 4);
  M.arrow = std({ name: 'arrow', color: '#7c879f', roughness: .6 });
  for (let i = 0; i < 4; i++) { const g = grp('arrow', dp); g.rotation.z = i * Math.PI / 2; const tri = new T.Shape([P2(-.05, .165), P2(.05, .165), P2(0, .245)]); tri.holes.push(new T.Path([P2(-.03, .177), P2(0, .224), P2(.03, .177)])); add(g, new T.ShapeGeometry(tri), M.arrow, 0, 0, .1365); }
  for (const [x, y] of [[.32, .7], [.65, 1.02]]) add(body, lathe([[.165, 0], [.165, .12], [.158, .145], [.135, .158], [.05, .15], [0, .149]]), M.btn, x, y, .54, Math.PI / 2);
  for (const x of [.52, .74]) add(body, ext(pill(0, 0, .17, .05, Math.PI / 4, T.Shape), .1, .025), M.slot, x, .25, .55);
  for (const x of [-.97, .97]) screw(body, x, 3.56, .617, .028, 0, 0, M.copper);
  for (const y of [3.35, 2.62]) screw(body, -.97, y, .617, .024, 0, 0, M.copper);
  add(body, rb(.012, .004, .3, .001), M.groove, -.35, 3.681, .4); add(body, rb(.004, .3, .012, .001), M.groove, -1.071, .5, -.25); add(body, rb(.004, .1, .012, .001), M.groove, -1.071, .35, .25);
  for (const s of [-1, 1]) add(body, new T.TorusGeometry(.29, .035, 14, 56), M.body, s * 1.065, 1.15, -.1, 0, Math.PI / 2);
  const door = grp('BackDoor', body); add(door, rb(1.38, 1.2, .03, .02), M.body, 0, 1.0, -.62); add(door, rb(.26, .12, .04, .015), M.recess, 0, 1.62, -.625);
  for (const y of [1.36, 1.04]) { add(door, new T.TorusGeometry(.09, .03, 12, 32), M.black, -.4, y, -.64); add(door, cyl(.08, .03), M.void, -.4, y, -.64, Math.PI / 2); }

  const lid = grp('Lid'); lid.position.set(.06, 1.67, .84); lid.rotation.x = .245;
  const lf = rr(2.25, 1.9, .13, 0, 1.11); lf.holes.push(rr(1.86, 1.5, .07, 0, 1.12, T.Path)); add(lid, ext(lf, .3, .045, 4), M.body, 0, 0, -.13);
  add(lid, ext(rr(2.2, 1.86, .12, 0, 1.11), .08, .03), M.body, 0, 0, -.17);
  add(lid, planar(new T.ShapeGeometry(rr(1.84, 1.48, .06, 0, 1.12)), 1.84, 1.48, -.92, .38), M.screen, 0, 0, .06);
  add(lid, planar(new T.ShapeGeometry(rr(1.84, 1.48, .06, 0, 1.12)), 1.84, 1.48, -.92, .38), M.glass, 0, 0, .085);
  const bez = rr(1.88, 1.52, .07, 0, 1.12); bez.holes.push(rr(1.815, 1.455, .05, 0, 1.12, T.Path)); add(lid, new T.ShapeGeometry(bez), M.void, 0, 0, .066);
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) add(lid, rb(.05, .024, .285, .01), M.groove, s * 1.108, 1.83 - i * .135, .02); add(lid, rb(.012, .42, .045, .005), M.void, s * 1.124, .66, .02); add(lid, rb(.09, .2, .1, .025), M.black, s * 1.14, .84, .02); for (let i = 0; i < 4; i++) add(lid, rb(.1, .016, .11, .006), M.black, s * 1.145, .77 + i * .045, .02); add(lid, new T.PlaneGeometry(.15, .15), M.wifi, s * 1.1265, .32, .02, 0, s * Math.PI / 2); }
  const hinge = grp('Hinge'); hinge.position.set(.03, 1.68, .82);
  for (const [x, w] of [[-.82, .5], [.82, .5]]) { add(hinge, cyl(.16, w), M.body, x, 0, 0, 0, 0, Math.PI / 2); add(hinge, rb(w, .2, .2, .03), M.body, x, 0, -.12); }
  add(hinge, cyl(.155, 1.12), M.body, 0, 0, 0, 0, 0, Math.PI / 2); add(lid, rb(1.14, .36, .28, .05), M.body, 0, .1, .01); add(hinge, cyl(.12, 2.17), M.recess, 0, 0, 0, 0, 0, Math.PI / 2);

  const back = grp('BackShell'); back.position.set(0, 1.9, -.6); back.rotation.x = -.72;
  const bf = rr(2.2, 1.85, .14, 0, .92); bf.holes.push(rr(2.06, 1.71, .09, 0, .92, T.Path)); add(back, ext(bf, .55, .03), M.body); add(back, ext(rr(2.18, 1.83, .13, 0, .92), .06, .02), M.body);
  add(back, rb(.34, .06, .14, .02), M.body, -.35, 1.86, .47);
  for (const s of [-1, 1]) { add(back, rb(.07, .24, .17, .025), M.body, s * 1.1, 1.5, .36); add(back, rb(.02, .12, .07, .008), M.groove, s * 1.133, 1.5, .36); screw(back, s * 1.102, .16, .3, .045, 0, s * Math.PI / 2, M.body); }
  for (let i = 0; i < 6; i++) add(back, new T.TorusGeometry(.32 + i * .05, .008, 6, 50), M.dark, 0, .75, .07);

  const pcb = grp('Circuit');
  const ps = new T.Shape([[-1.1, 2.2], [.95, 2.2], [.95, 3.86], [-.18, 3.86], [-.18, 3.76], [-.3, 3.76], [-.3, 3.86], [-.9, 3.86], [-.9, 3.68], [-1.1, 3.68]].map(p => P2(...p)));
  add(pcb, planar(ext(ps, .05, .006, 1), 2.11, 1.66, -1.16, 2.2), M.pcb, 0, 0, -.02);
  add(pcb, rb(.44, .4, .22, .03), M.chip, -.72, 3.78, -.14); add(pcb, rb(.8, .04, .1, .01), M.chip, .42, 3.88, .0); for (let i = 0; i < 30; i++) add(pcb, new T.BoxGeometry(.012, .03, .012), M.metal, -.82 + i * .057, 3.7 + (i > 11 ? .1 : 0), .035);
  const led = (n, c, e, i) => std({ name: n, color: c, emissive: e, emissiveIntensity: i, roughness: .08 }), shell = (n, c) => phy({ name: n, color: c, emissive: c, emissiveIntensity: .55, transparent: true, opacity: .5, roughness: .04, clearcoat: 1, depthWrite: false });
  [[.12, led('ledW', '#fff', '#fff6e4', 3), shell('ledWs', '#fffdf4')], [.35, led('ledG', '#cfc', '#d4ffc4', 1.6), shell('ledGs', '#7fd07a')], [.74, led('ledR', '#fdc', '#ffd8b8', 2), shell('ledRs', '#e8895a')]].forEach(([x, m, o]) => { add(pcb, cyl(.082, .025), o, x, 3.915, 0); add(pcb, lathe([[.068, 0], [.068, .15], [.052, .2], [.025, .222], [0, .228]], 28), o, x, 3.92, 0); add(pcb, lathe([[.036, 0], [.042, .11], [.03, .165], [0, .18]], 20), m, x, 3.935, 0); for (const d of [-.02, .02]) add(pcb, cyl(.006, .08), M.metal, x + d, 3.89, 0); });
  for (const [x, y, r] of [[-1.0, 3.45, .08], [-1.0, 3.22, .08], [.6, 2.6, .1], [.35, 2.55, .1]]) add(pcb, cyl(r, .26), M.chip, x, y, -.16, Math.PI / 2);
  for (const y of [3.45, 3.22]) add(pcb, cyl(.07, .18), M.chip, -1.2, y, -.08, 0, 0, Math.PI / 2);
  const chip = (x, y, w, h) => { add(pcb, rb(w, h, .08, .01), M.chip, x, y, -.07); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) add(pcb, new T.BoxGeometry(.03, .018, .03), M.metal, x + s * (w / 2 + .012), y - h / 2 + (i + .5) * h / 9, -.04); };
  chip(0, 3.2, .55, .5); chip(.6, 3.3, .35, .4); chip(-.45, 2.65, .5, .35);
  const wc = ['#d22', '#e8b400', '#2a9d3a', '#28a6d8', '#e87a1a'].map(c => std({ name: 'wire' + c, color: c, roughness: .5 }));
  for (let i = 0; i < 26; i++) add(pcb, i % 2 ? cyl(.022, .09, .022, 10) : rb(.08, .04, .04, .01), i % 5 ? M.chip : wc[i % 5], -1.05 + X.rnd() * 1.9, 2.3 + X.rnd() * 1.4, -.05, 0, 0, i % 2 ? Math.PI / 2 : 0);
  wc.forEach((m, i) => cable([[-.9 + i * .05, 3.0, -.06], [-.95 + i * .05, 2.7, -.28], [-.6 + i * .05, 2.4, -.3], [-.2 + i * .05, 2.35, -.06]], .014, m, 40));
  wc.forEach((m, i) => cable([[-.35 + i * .03, 3.84, -.02], [-.42 + i * .02, 4.02, -.12 - i * .02], [-.55 + i * .05, 4.05, -.25]], .008, m, 24));

  const plug = grp('PowerPlug'); plug.position.set(.72, 3.68, .37); plug.scale.set(.84, .74, .84);
  add(plug, rb(.6, .05, .4, .02), M.plug, 0, .02, 0); add(plug, ext(new T.Shape([[-.27, 0], [.27, 0], [.27, .36], [.2, .46], [.14, .5], [.12, .62], [-.12, .62], [-.14, .5], [-.2, .46], [-.27, .36]].map(p => P2(...p))), .34, .05), M.plug, 0, 0, -.17);
  const arch = new T.Shape([P2(-.16, .03), P2(.16, .03), P2(.16, .2)]); arch.absarc(0, .2, .16, 0, Math.PI); add(plug, ext(arch, .04, .014), M.plug, 0, 0, .155);
  for (let i = 0; i < 4; i++) add(plug, rb(.02, .035, .24, .008), M.plug, -.265, .06 + i * .06, 0);
  add(plug, cyl(.09, .16, .06), M.plug, 0, .62, 0);

  const jack = (p, a, d, s = 1, ring) => { const g = frame(p, V(...a), V(...a).add(V(...d)), Math.abs(d[1]) > .9 ? V(0, 0, 1) : V(0, 1, 0), 'plug'); const q = Math.PI / 2; add(g, lathe([[0, 0], [.09, 0], [.1, .02], [.1, .17], [.075, .2], [.07, .3], [.055, .42], [.045, .42], [0, .42]].map(([r, y]) => [r * s, y * s]), 32), M.rubber, 0, 0, 0, q); for (let i = 0; i < 4; i++) add(g, new T.TorusGeometry((.076 - i * .005) * s, .012 * s, 8, 28), M.rubber, 0, 0, (.22 + i * .045) * s); if (ring) add(g, new T.TorusGeometry(.1 * s, .012, 8, 28), ring, 0, 0, .1 * s); return g; };
  add(body, new T.TorusGeometry(.13, .03, 12, 32), M.black, -1.075, 1.75, 0, 0, Math.PI / 2); jack(root, [-1.07, 1.75, 0], [-1, -.1, .05], .92);

  const limb = (p, r, L, name, arm) => { const g = grp(name, p), e = arm ? .86 : .97, q = Math.PI / 2; add(g, lathe(arm ? [[0, 0], [r * .72, 0], [r * .8, .02], [r * .99, .11], [r, .13], [r, L - .19], [r * .985, L - .17], [r * e, L - .015], [r * (e - .03), L], [r * (e - .1), L], [r * (e - .11), L - .02]] : [[0, 0], [r * .62, 0], [r * .8, .025], [r * .94, .09], [r, .19], [r, L - .03], [r * .975, L], [r * .88, L], [r * .87, L - .02]]), M.body, 0, 0, 0, q); add(g, lathe([[r * (e - .1), L - .01], [r * (e - .12), L * .62], [0, L * .6]]), arm ? M.black : M.void, 0, 0, 0, q); for (const s of [-1, 1]) add(g, rb(.012, .014, L - .34, .004), M.groove, s * r * .997, 0, L * .5); return g; };
  const ball = (p, v, r) => { add(p, new T.SphereGeometry(r, 48, 32), M.black, v.x, v.y, v.z); };
  const hand = p => { const h = grp('Hand', p), q = Math.PI / 2; add(h, rb(.22, .05, .5, .015), M.bronze, 0, .03, .0); add(h, rb(.16, .07, .44, .02), M.dark, 0, -.03, -.02); add(h, rb(.27, .05, .1, .015), M.metal, 0, .035, .24); add(h, cyl(.028, .27), M.metal, 0, -.01, .28, 0, 0, q);
    [[-.095, .75, .75], [.0, .95, .6]].forEach(([x, a, b]) => { const f = grp('finger', h); f.position.set(x, 0, .28); f.rotation.x = a; add(f, rb(.078, .07, .19, .014), M.metal, 0, 0, .09); add(f, cyl(.034, .09), M.dark, 0, 0, .18, 0, 0, q); for (const s of [-1, 1]) add(f, cyl(.016, .014), M.void, s * .04, 0, .1, 0, 0, q); const t = grp('tip', f); t.position.z = .18; t.rotation.x = b; add(t, rb(.066, .06, .17, .014), M.metal, 0, 0, .085); add(t, rb(.05, .025, .05, .01), M.dark, 0, -.032, .14); });
    const th = grp('thumb', h); th.position.set(.12, .0, .27); th.rotation.set(.25, .5, 0); add(th, rb(.075, .065, .17, .014), M.metal, 0, 0, .08); add(th, cyl(.032, .085), M.dark, 0, 0, .17, 0, 0, q); const t = grp('tip', th); t.position.z = .17; t.rotation.set(.75, -.35, 0); add(t, rb(.062, .055, .15, .012), M.metal, 0, 0, .075); return h; };
  const arm = (sh, el, wr, s, name) => {
    const g = grp(name); ball(g, V(sh.x + s * .02, sh.y, sh.z), .285); add(g, cyl(.27, .12), M.black, sh.x - s * .1, sh.y, sh.z, 0, 0, Math.PI / 2);
    { const n = V(-.62, .42, .66).normalize(), c = grp('pin', g); c.position.set(sh.x + s * .02, sh.y, sh.z).addScaledVector(V(s * .62, .42, .66).normalize(), .282); c.quaternion.setFromUnitVectors(V(0, 0, 1), V(s * .62, .42, .66).normalize()); add(c, new T.TorusGeometry(.034, .008, 8, 24), M.black); add(c, cyl(.03, .01), M.void, 0, 0, 0, Math.PI / 2); }
    rod(g, sh, el, .052, M.dark); rod(g, sh.clone().lerp(el, .28), sh.clone().lerp(el, .52), .066, M.dark); rod(g, sh.clone().lerp(el, .8), sh.clone().lerp(el, .97), .085, M.black);
    const r = s < 0 ? .27 : .25, L = el.distanceTo(wr), f = frame(g, el, wr, V(0, 1, 0), 'Forearm'); add(f, new T.SphereGeometry(.15, 40, 28), M.black, 0, 0, -.03); add(f, cyl(.17, .06), M.black, 0, 0, -.01, Math.PI / 2);
    const b = limb(f, r, L, 'Barrel', true); b.rotation.z = s < 0 ? .5 : .2;
    for (const a of [0, Math.PI]) { const c = grp('clip', b); c.rotation.z = a; for (const k of [-1, 1]) add(c, rb(.05, .06, .3, .024), M.body, r * .985, k * .055, L * .5); }
    const h = hand(f); h.position.z = L - .02; h.rotation.z = s < 0 ? -.15 : -.3; return g;
  };
  arm(V(-1.24, 1.15, -.1), V(-1.46, .78, 1.1), V(-.95, .74, 1.96), -1, 'ArmLeft');
  arm(V(1.24, 1.15, -.1), V(1.75, 1.05, .67), V(1.08, .87, 1.6), 1, 'ArmRight');
  const leg = (hip, a, b, up, s, name, k) => {
    const g = grp(name); for (let i = 0; i < 5; i++) add(g, cyl(.38, .15, .38, 48), M.black, s * (.42 + i * .17), .0, 0, 0, 0, Math.PI / 2); add(g, cyl(.3, .85), M.void, s * .76, 0, 0, 0, 0, Math.PI / 2); ball(g, hip, .19);
    rod(g, hip, k, .062, M.dark); { const d = a.clone().sub(b).normalize(), n = d.clone().cross(up).normalize(), c = grp('Knee', g); c.position.copy(k); c.quaternion.setFromUnitVectors(V(1, 0, 0), n); add(c, new T.SphereGeometry(.185, 44, 30), M.black); for (const x of [-.05, .05]) add(c, new T.TorusGeometry(.178, .012, 10, 48), M.void, x, 0, 0, 0, Math.PI / 2); add(c, cyl(.188, .06, .188, 48), M.dark, 0, 0, 0, 0, 0, Math.PI / 2); rod(g, k, a.clone().lerp(b, .06), .13, M.black); }
    const f = frame(g, a, b, up, 'Shin'), L = a.distanceTo(b); limb(f, .39, L, 'Barrel'); add(f, cyl(.335, .02), M.void, 0, 0, L - .07, Math.PI / 2);
    for (const sx of [-1, 1]) for (const z of [.38, .8]) add(f, rb(.07, .11, .27, .032), M.body, sx * .39, 0, L * z);
    add(f, rb(.055, .03, .3, .012), M.void, 0, .388, L * .6);
    const nS = 14, P = [], ix = [], ring = t => { const z = L * .68 + t * (L * .3 + .03), o = .405 + .23 * Math.pow(t, 1.6), i = .34 + .05 * t, w = .14 + .08 * t, e = .025; return [[-w, i, z], [-w, o - e, z], [-w + e, o, z], [w - e, o, z], [w, o - e, z], [w, i, z]]; };
    for (let i = 0; i <= nS; i++) ring(i / nS).forEach(v => P.push(...v)); for (let i = 0; i < nS; i++) for (let k = 0; k < 6; k++) { const a = i * 6 + k, b = i * 6 + (k + 1) % 6; ix.push(a, a + 6, b, b, a + 6, b + 6); } for (const o of [0, nS * 6]) for (let k = 1; k < 5; k++) ix.push(...(o ? [o, o + k, o + k + 1] : [o, o + k + 1, o + k]));
    { const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); tg.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2).map((_, i) => i * .13 % 1), 2)); tg.setIndex(ix); const n = tg.toNonIndexed(); n.computeVertexNormals(); add(f, n, M.toe ??= phy({ name: 'toe', color: '#101113', roughness: .42, clearcoat: .25, side: T.DoubleSide })); }
    for (let i = 0; i < 11; i++) add(f, rb(.022, .11, .03, .006), M.black, -.19 + i * .038, .56, L + .0);
    add(f, rb(.46, .07, .2, .02), M.black, 0, -.36, L + .02); return g;
  };
  leg(V(-1.32, .02, .05), V(-2.47, 1.0, 1.6), V(-2.27, -.12, 2.04), V(-.8, .45, .5), -1, 'LegLeft', V(-2.36, 1.12, 1.36));
  leg(V(1.32, .02, .05), V(1.95, 1.09, 1.13), V(2.05, -.02, 1.83), V(.85, .45, .55), 1, 'LegRight', V(1.93, 1.09, .98));

  const K = X.MX, mix = grp('Mixer'), H = K.top + .4, FZ = K.d / 2; mix.position.set(K.x, 0, K.z); mix.rotation.y = K.yaw;
  add(mix, rb(K.w - .01, H - .02, K.d - .03, .1), M.case, 0, K.top - H / 2 - .01, -.02);
  add(mix, planar(ext(rr(K.w, H, .1), .05, .012), K.w, H, -K.w / 2, -H / 2), M.front, 0, K.top - H / 2, FZ - .05);
  { const g = ext(rr(K.w - .1, K.d - .06, .05), .035, .008); planar(g, K.w, K.d, -K.w / 2, -K.d / 2); add(mix, g, M.top, 0, K.top - .018, -.01, -Math.PI / 2); }
  const TY = K.top + .018; for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { screw(mix, x * 1.15, TY, z * .85, .028, -Math.PI / 2, 0, M.jack); screw(mix, x * 1.15, K.top - H / 2 + z * .33, FZ + .002, .03, 0, 0, M.metal); }
  add(mix, rb(.055, .008, 1.26, .003), M.void, .7, TY, -.08); add(mix, rb(.3, .1, .2, .02), M.red, .7, TY + .07, .4); add(mix, rb(.3, .07, .05, .015), M.red, .7, TY + .13, .32); add(mix, rb(.3, .05, .04, .012), M.red, .7, TY + .13, .47); add(mix, rb(.03, .08, .06, .005), M.metal, .7, TY + .01, .4);
  const ks = new T.Shape(); for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2, r = .115 + .007 * Math.cos(a * 18); i ? ks.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ks.moveTo(r, 0); }
  const kg = new T.ExtrudeGeometry(ks, { depth: .25, bevelEnabled: false, steps: 1 }); { const p = kg.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) > .1) { p.setX(i, p.getX(i) * .78); p.setY(i, p.getY(i) * .78); } kg.computeVertexNormals(); }
  X.KN.forEach(([x, z], i) => { const k = grp('Knob' + i, mix); k.position.set(x, TY, z); k.rotation.y = i * .7; k.scale.set(.72, .92, .72); add(k, cyl(.13, .025), M.void, 0, .012, 0); add(k, kg, i % 3 === 2 ? M.knobB : M.knobA, 0, .02, 0, -Math.PI / 2); add(k, cyl(.076, .012), M.white, 0, .274, 0); add(k, new T.TorusGeometry(.066, .007, 8, 32), M.bronze, 0, .281, 0, Math.PI / 2); add(k, rb(.012, .006, .07, .002), M.void, 0, .282, -.035); });
  add(mix, rb(.2, .06, .06, .015), M.black, .17, K.top - .19, FZ + .015);
  const C = c => std({ name: 'rca' + c, color: c, roughness: .45 }), rc = { r: C('#c33316'), y: C('#d9a514'), k: C('#222'), g: C('#2f5a33'), b: C('#27409a') };
  const PX = (x, y) => [x / 2048 * K.w - K.w / 2, K.top - y / 660 * H];
  const rca = (x, y, m) => { const g = grp('RCA', mix); g.position.set(x, y, FZ); const q = Math.PI / 2; add(g, lathe([[.07, 0], [.092, 0], [.092, .03], [.075, .035], [.075, .1], [.055, .1], [.055, .02]], 36), M.jack, 0, 0, 0, q); add(g, new T.RingGeometry(.024, .056, 32), m, 0, 0, .085); add(g, cyl(.024, .02), M.void, 0, 0, .07, q); };
  [[190, 245, 'g'], [390, 245, 'b'], [640, 245, 'r'], [840, 245, 'y'], [190, 485, 'k'], [390, 485, 'y'], [640, 485, 'r'], [840, 485, 'y'], [1650, 285, 'r'], [1830, 285, 'y']].forEach(([x, y, c]) => rca(...PX(x, y), rc[c]));
  for (const x of [1190, 1440, 1730]) { const [a, b] = PX(x, 480), g = grp('Jack', mix); g.position.set(a, b, FZ); add(g, cyl(.115, .05, .115, 6), M.brass, 0, 0, .025, Math.PI / 2); add(g, lathe([[.05, .02], [.05, .12], [.08, .12], [.085, .05]], 36), M.jack, 0, 0, 0, Math.PI / 2); add(g, cyl(.05, .01), M.void, 0, 0, .04, Math.PI / 2); }
  { const [a, b] = PX(1190, 270); add(mix, lathe([[.1, 0], [.14, 0], [.14, .05], [.115, .06], [.105, .06], [.1, .01]], 48), M.brass, a, b, FZ, Math.PI / 2); add(mix, cyl(.1, .02), M.void, a, b, FZ + .01, Math.PI / 2); }

  const J = (x, y) => [...PX(x, y), FZ + .03], j = [J(190, 245), J(390, 245), J(840, 245), J(1190, 270)]; root.updateMatrixWorld(true);
  const D = [[0, -.12, 1], [0, -.12, 1], [.12, -.2, 1], [.16, -.14, 1]], Sz = [.74, .74, .74, 1.0]; j.forEach((p, i) => jack(mix, p, D[i], Sz[i]));
  const E = i => { const d = V(...D[i]).normalize().multiplyScalar(.4 * Sz[i]); return mix.localToWorld(V(...j[i]).add(d)).toArray(); }, f = -.36;
  cable([[-1.4, 1.71, .02], [-1.66, 1.64, .03], [-1.9, 1.36, .04], [-2.1, .74, .09], [-2.36, .13, .11], [-2.56, -.24, .2], [-2.74, f, .54], [-2.95, f, 1.0], [-3.19, f, 1.46], [-3.34, f, 1.9], [-3.38, f, 2.4], [-3.28, f, 2.8], [-3.12, f, 3.12], [-3.0, f, 3.48], [-2.76, f, 3.65], [-2.56, f, 3.8], [-2.48, f, 4.12], [-2.22, f, 4.32], [-1.8, f, 4.42], [-1.36, f, 4.46], [-1.01, -.32, 4.31], [-.86, -.18, 4.2], [-.82, .02, 4.04], E(1)]);
  cable([[-2.1, -.02, 2.02], [-1.8, -.28, 2.02], [-1.7, f, 2.2], [-1.86, f, 2.43], [-2.19, f, 2.74], [-2.56, f, 2.86], [-2.87, f, 2.98], [-3.09, f, 3.21], [-3.2, f, 3.52], [-3.1, f + .06, 3.84], [-2.85, f + .06, 4.02], [-2.62, f, 4.3], [-2.31, f, 4.55], [-1.83, f, 4.56], [-1.45, f, 4.55], [-1.22, f, 4.42], [-1.09, -.3, 4.27], [-1.07, -.08, 4.1], E(0)]);
  cable([E(3), [.12, .02, 4.0], [.17, -.18, 4.15], [.23, f, 4.27], [.45, f, 4.32], [.8, f, 4.32], [1.23, f, 4.2], [1.69, f, 3.93], [1.97, f, 3.64], [2.15, f, 3.24], [2.21, f, 2.82], [2.13, f, 2.44], [1.9, f, 2.08], [1.5, f, 1.7], [1.42, f, 1.25], [1.6, f, .96], [1.82, f, .87], [2.02, f, .87], [2.25, f, 1.0], [2.3, -.2, 1.4], [2.0, .05, 1.75]], .043);
  cable([E(2), [-.33, .12, 3.86], [-.22, .02, 4.02]]);
  const fray = (a, d) => wc.forEach((m, i) => { const o = V(...d).add(V((i - 2) * .035, (i % 3 - 1) * .05, (i % 2 - .5) * .1)); cable([a, V(...a).addScaledVector(o, .5).add(V(0, .015, 0)).toArray(), V(...a).add(o).add(V(0, -.03 * (i % 3), 0)).toArray()], .008, m, 14); });
  fray([-.22, .02, 4.02], [.04, -.2, .16]); { const [a, b] = PX(1730, 480); fray(mix.localToWorld(V(a, b, FZ + .06)).toArray(), [.14, -.02, .24]); }
  cable([[-.4, 1.04, -.66], [-.42, .9, -1.0], [-.7, .68, -.98], [-1.1, .5, -.84], [-1.45, .33, -.74], [-1.75, .12, -.64], [-2.0, -.1, -.54], [-2.24, -.27, -.34], [-2.4, f, -.02], [-2.48, f, .35], [-2.43, f, .67], [-2.2, f, .98], [-1.8, f, 1.4], [-1.45, f, 2.0], [-1.2, f, 2.4]]);
  cable([[.72, 4.2, .37], [.8, 4.36, .37], [.89, 4.53, .37], [1.09, 4.62, .37], [1.31, 4.51, .37], [1.41, 4.28, .36], [1.44, 3.9, .34], [1.46, 3.3, .25], [1.46, 2.4, 0], [1.42, 1.3, -.4], [1.5, .3, -.45], [1.72, f + .03, .05], [2.12, f, .6], [2.32, f, 1.0], [2.3, f + .1, 1.45], [2.05, .05, 1.75]], .045, M.smooth);
  { const fe = grp('Ferrite'); fe.position.set(1.425, 4.02, .345); fe.rotation.z = .06; fe.scale.setScalar(.95); add(fe, lathe([[.045, -.2], [.075, -.18], [.095, -.12], [.095, .12], [.075, .18], [.045, .2]], 28), M.plug); for (let i = 0; i < 4; i++) add(fe, new T.TorusGeometry(.095, .012, 8, 28), M.plug, 0, -.09 + i * .06, 0, Math.PI / 2); }

  const base = grp('Base'); base.position.set(-.436, 0, 2.097);
  const R = 3.131, disc = new T.CircleGeometry(R - .02, 128); add(base, disc, M.wood, 0, -.4, 0, -Math.PI / 2);
  add(base, lathe([[0, -.8], [R - .06, -.8], [R - .03, -.78], [R - .03, -.63], [R - .06, -.62], [R - .06, -.6], [R, -.59], [R, -.43], [R - .02, -.4005]], 128), M.woodSide);
  for (const [x, z, a, l] of [[-1.98, -.37, -.52, .36], [-3.02, 1.9, -.08, .4], [-2.28, 4.1, -.92, .4], [-.21, 4.78, -1.5, .44], [1.88, 3.58, -.86, .36], [2.38, 1.36, 0, .36]]) add(base, rb(l, .008, .18, .003), M.tape, x + .436, -.394, z - 2.097, 0, a, 0);
  return { root, M, lid, back };
}
